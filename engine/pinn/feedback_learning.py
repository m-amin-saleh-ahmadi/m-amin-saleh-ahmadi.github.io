"""Physics-informed and statistical feedback learning for 2-D shallow-water states.

Research implementation. No training or operational fitness is implied by source
availability. Coordinates are dimensional SI quantities; one consistent projected
CRS, vertical datum and time origin are mandatory.
"""
from __future__ import annotations

import argparse
import csv
import json
import math
from pathlib import Path
from typing import Dict, Iterable, Optional

import numpy as np
import torch
from torch import nn

REQUIRED = ("x", "y", "t", "h", "u", "v")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")


def read_observations(path: str) -> Dict[str, np.ndarray]:
    rows = []
    with open(path, newline="", encoding="utf-8-sig") as stream:
        reader = csv.DictReader(stream)
        missing = set(REQUIRED) - set(reader.fieldnames or [])
        if missing:
            raise ValueError(f"Missing required CSV columns: {sorted(missing)}")
        for line, row in enumerate(reader, start=2):
            values = {key: float(row[key]) for key in REQUIRED}
            if not all(math.isfinite(v) for v in values.values()):
                raise ValueError(f"Non-finite value at CSV line {line}")
            if values["h"] <= 0:
                raise ValueError(f"Observed depth must be positive at CSV line {line}")
            values["split"] = (row.get("split") or "train").strip().lower()
            if values["split"] not in ("train", "validation"):
                raise ValueError(f"split must be train or validation at line {line}")
            values["is_initial"] = int(float(row.get("is_initial") or 0))
            values["is_boundary"] = int(float(row.get("is_boundary") or 0))
            if values["is_initial"] not in (0, 1) or values["is_boundary"] not in (0, 1):
                raise ValueError(f"initial/boundary flags must be 0 or 1 at line {line}")
            values["sample_id"] = (row.get("sample_id") or f"{Path(path).stem}-line-{line}").strip()
            rows.append(values)
    if not rows:
        raise ValueError("CSV contains no observations")
    if len({r["sample_id"] for r in rows}) != len(rows):
        raise ValueError("Duplicate sample_id values are not allowed")
    return {
        "x": np.asarray([[r[k] for k in REQUIRED[:3]] for r in rows], dtype=np.float32),
        "y": np.asarray([[r[k] for k in REQUIRED[3:]] for r in rows], dtype=np.float32),
        "split": np.asarray([r["split"] for r in rows]),
        "initial": np.asarray([r["is_initial"] for r in rows], dtype=bool),
        "boundary": np.asarray([r["is_boundary"] for r in rows], dtype=bool),
        "sample_id": np.asarray([r["sample_id"] for r in rows]),
    }


class HeteroscedasticPINN(nn.Module):
    """Mean state plus log observation variance for h, u and v."""
    def __init__(self, x_scale: Iterable[float], y_scale: Iterable[float],
                 width: int = 128, depth: int = 5):
        super().__init__()
        self.register_buffer("x_scale", torch.tensor(list(x_scale), dtype=torch.float32))
        self.register_buffer("y_scale", torch.tensor(list(y_scale), dtype=torch.float32))
        layers = []
        in_features = 3
        for _ in range(depth):
            layers.extend((nn.Linear(in_features, width), nn.Tanh()))
            in_features = width
        self.backbone = nn.Sequential(*layers)
        self.head = nn.Linear(width, 6)

    def forward(self, coordinates: torch.Tensor):
        normalized = coordinates / self.x_scale
        raw = self.head(self.backbone(normalized))
        h = torch.nn.functional.softplus(raw[:, 0:1]) * self.y_scale[0]
        velocity = raw[:, 1:3] * self.y_scale[1]
        log_variance = torch.clamp(raw[:, 3:6], -12.0, 8.0)
        return torch.cat((h, velocity), dim=1), log_variance


class PhysicsLoss(nn.Module):
    def __init__(self, model, config):
        super().__init__()
        self.model = model
        self.cfg = config
        self.log_task_weights = nn.Parameter(torch.zeros(5, device=DEVICE))

    @staticmethod
    def derivative(value, coords, index):
        grad = torch.autograd.grad(value.sum(), coords, create_graph=True,
                                   retain_graph=True)[0]
        return grad[:, index:index + 1]

    def forward(self, coords, forcing=None):
        coords = coords.detach().clone().requires_grad_(True)
        state, _ = self.model(coords)
        h, u, v = state[:, 0:1], state[:, 1:2], state[:, 2:3]
        hu, hv = h * u, h * v
        g = float(self.cfg["g"])
        n = float(self.cfg["manning_n"])
        rain = float(self.cfg["rainfall"])
        infil = float(self.cfg["infiltration"])
        eps = float(self.cfg["wet_dry_epsilon"])
        speed = torch.sqrt(u.square() + v.square() + eps)
        safe_h = torch.clamp(h, min=eps)
        friction = g * n * n * speed / safe_h.pow(1.0 / 3.0)
        bed_x, bed_y = float(self.cfg["bed_slope_x"]), float(self.cfg["bed_slope_y"])

        continuity = self.derivative(h, coords, 2) + self.derivative(hu, coords, 0) + self.derivative(hv, coords, 1) - (rain - infil)
        flux_xx = h * u.square() + 0.5 * g * h.square()
        flux_xy = h * u * v
        flux_yy = h * v.square() + 0.5 * g * h.square()
        momentum_x = (self.derivative(hu, coords, 2) +
                      self.derivative(flux_xx, coords, 0) +
                      self.derivative(flux_xy, coords, 1) +
                      g * h * bed_x + friction * u)
        momentum_y = (self.derivative(hv, coords, 2) +
                      self.derivative(flux_xy, coords, 0) +
                      self.derivative(flux_yy, coords, 1) +
                      g * h * bed_y + friction * v)
        scales = self.cfg["residual_scales"]
        return torch.mean((continuity / scales[0]).square()) + \
               torch.mean((momentum_x / scales[1]).square()) + \
               torch.mean((momentum_y / scales[2]).square())


def gaussian_nll(prediction, log_variance, target):
    inverse_var = torch.exp(-log_variance)
    return 0.5 * torch.mean(inverse_var * (prediction - target).square() + log_variance)


def conformal_multiplier(prediction, log_variance, target, coverage=0.90):
    """Finite-sample split-conformal multiplier for standardized absolute residuals."""
    sigma = torch.exp(0.5 * log_variance).clamp_min(1e-6)
    # One calibration score per independent observation row: the maximum
    # standardized error across h/u/v yields a simultaneous state interval.
    scores = torch.max(torch.abs(prediction - target) / sigma, dim=1).values
    values = torch.sort(scores.reshape(-1)).values
    n = values.numel()
    if n < 5:
        raise ValueError("At least five independent validation observations are required")
    rank = min(n, math.ceil((n + 1) * coverage))
    return float(values[rank - 1].detach().cpu())


def build_config(args):
    return {
        "g": args.g, "manning_n": args.manning_n,
        "rainfall": args.rainfall, "infiltration": args.infiltration,
        "bed_slope_x": args.bed_slope_x, "bed_slope_y": args.bed_slope_y,
        "wet_dry_epsilon": args.wet_dry_epsilon,
        "residual_scales": [args.continuity_scale, args.momentum_scale, args.momentum_scale],
        "x_scale": [args.x_scale, args.y_scale, args.t_scale],
        "y_scale": [args.h_scale, args.u_scale, args.u_scale],
        "coverage": args.coverage,
    }


def fit(data, out_dir: str, config: dict, epochs: int, collocation: int,
        warm_start: Optional[str] = None):
    train = data["split"] == "train"
    valid = data["split"] == "validation"
    if train.sum() < 10 or valid.sum() < 5:
        raise ValueError("Need >=10 training and >=5 independent validation rows")
    x_train = torch.tensor(data["x"][train], device=DEVICE)
    y_train = torch.tensor(data["y"][train], device=DEVICE)
    x_valid = torch.tensor(data["x"][valid], device=DEVICE)
    y_valid = torch.tensor(data["y"][valid], device=DEVICE)
    model = HeteroscedasticPINN(config["x_scale"], config["y_scale"]).to(DEVICE)
    checkpoint = None
    if warm_start:
        checkpoint = torch.load(warm_start, map_location=DEVICE, weights_only=True)
        model.load_state_dict(checkpoint["model_state"])
    objective = PhysicsLoss(model, config).to(DEVICE)
    if checkpoint is not None and "task_log_weights" in checkpoint:
        with torch.no_grad():
            objective.log_task_weights.copy_(checkpoint["task_log_weights"].to(DEVICE))
    optimizer = torch.optim.Adam(objective.parameters(), lr=1e-3)
    lower = torch.tensor(data["x"][train].min(axis=0), device=DEVICE)
    upper = torch.tensor(data["x"][train].max(axis=0), device=DEVICE)
    history = []
    model.train()
    for epoch in range(epochs):
        optimizer.zero_grad(set_to_none=True)
        prediction, log_var = model(x_train)
        scale = torch.tensor(config["y_scale"], device=DEVICE).reshape(1, 3)
        data_loss = gaussian_nll(prediction / scale, log_var, y_train / scale)
        collocation_points = lower + torch.rand((collocation, 3), device=DEVICE) * (upper - lower)
        physics_loss = objective(collocation_points)
        initial_mask = torch.tensor(data["initial"][train], device=DEVICE)
        boundary_mask = torch.tensor(data["boundary"][train], device=DEVICE)
        initial_loss = (((prediction[initial_mask] - y_train[initial_mask]) / scale).square().mean()
                        if initial_mask.any() else torch.zeros((), device=DEVICE))
        boundary_loss = (((prediction[boundary_mask] - y_train[boundary_mask]) / scale).square().mean()
                         if boundary_mask.any() else torch.zeros((), device=DEVICE))
        tasks = torch.stack((data_loss, physics_loss, initial_loss, boundary_loss, log_var.square().mean()))
        # Homoscedastic task uncertainty balances normalized objectives without
        # allowing a task to be silently dropped; log weights are bounded.
        log_w = torch.clamp(objective.log_task_weights, -3.0, 3.0)
        total = torch.sum(torch.exp(-log_w) * tasks + log_w)
        total.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 10.0)
        optimizer.step()
        if epoch % max(1, epochs // 20) == 0 or epoch == epochs - 1:
            history.append({"epoch": epoch + 1, "total": float(total.detach().cpu()),
                            "data_nll": float(data_loss.detach().cpu()),
                            "physics": float(physics_loss.detach().cpu())})
    model.eval()
    with torch.no_grad():
        pred, log_var = model(x_valid)
        val_mae = torch.mean(torch.abs(pred - y_valid), dim=0).cpu().tolist()
        val_rmse = torch.sqrt(torch.mean((pred - y_valid).square(), dim=0)).cpu().tolist()
        scale = torch.tensor(config["y_scale"], device=DEVICE).reshape(1, 3)
        q = conformal_multiplier(pred / scale, log_var, y_valid / scale, config["coverage"])
        coverage = float((torch.max(torch.abs((pred - y_valid) / scale) / torch.exp(0.5 * log_var), dim=1).values <= q).float().mean().cpu())
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=False)
    torch.save({"model_state": model.state_dict(),
                "task_log_weights": objective.log_task_weights.detach().cpu(),
                "config": config}, out / "model.pt")
    manifest = {
        "status": "research-checkpoint-not-promoted",
        "learning": ["shallow-water-PDE-constraints", "heteroscedastic-Gaussian-observation-model",
                     "split-conformal-interval-calibration", "warm-start-feedback-assimilation"],
        "device": str(DEVICE), "epochs": epochs, "training_rows": int(train.sum()),
        "independent_validation_rows": int(valid.sum()), "validation_mae_h_u_v": val_mae,
        "validation_rmse_h_u_v": val_rmse, "conformal_multiplier": q,
        "empirical_interval_coverage": coverage, "nominal_coverage": config["coverage"],
        "history": history, "config": config,
        "promotion": "blocked-until-independent-solver/field benchmark, mass balance, OOD, provenance and expert review"
    }
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def combine_feedback(base_path: str, feedback_path: str) -> Dict[str, np.ndarray]:
    """Append only new training observations; preserve base holdout rows untouched."""
    base = read_observations(base_path)
    feedback = read_observations(feedback_path)
    if np.any(feedback["split"] != "train"):
        raise ValueError("Feedback CSV must contain training rows only; keep validation data separate")
    if set(base["sample_id"]) & set(feedback["sample_id"]):
        raise ValueError("Feedback sample_id values must be new and non-duplicated")
    return {
        "x": np.concatenate((base["x"], feedback["x"])),
        "y": np.concatenate((base["y"], feedback["y"])),
        "split": np.concatenate((base["split"], feedback["split"])),
        "initial": np.concatenate((base["initial"], feedback["initial"])),
        "boundary": np.concatenate((base["boundary"], feedback["boundary"])),
        "sample_id": np.concatenate((base["sample_id"], feedback["sample_id"])),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    for name in ("train", "assimilate"):
        p = sub.add_parser(name)
        p.add_argument("--csv" if name == "train" else "--feedback-csv", dest="csv", required=True)
        p.add_argument("--out", required=True)
        p.add_argument("--epochs", type=int, default=2000)
        p.add_argument("--collocation", type=int, default=2048)
        p.add_argument("--x-scale", type=float, default=1000)
        p.add_argument("--y-scale", type=float, default=1000)
        p.add_argument("--t-scale", type=float, default=3600)
        p.add_argument("--h-scale", type=float, default=5)
        p.add_argument("--u-scale", type=float, default=3)
        p.add_argument("--g", type=float, default=9.80665)
        p.add_argument("--manning-n", type=float, default=0.035)
        p.add_argument("--rainfall", type=float, default=0)
        p.add_argument("--infiltration", type=float, default=0)
        p.add_argument("--bed-slope-x", type=float, default=0)
        p.add_argument("--bed-slope-y", type=float, default=0)
        p.add_argument("--wet-dry-epsilon", type=float, default=1e-4)
        p.add_argument("--continuity-scale", type=float, default=0.01)
        p.add_argument("--momentum-scale", type=float, default=0.1)
        p.add_argument("--coverage", type=float, default=0.90)
        if name == "assimilate":
            p.add_argument("--checkpoint", required=True)
            p.add_argument("--manifest", required=True)
            p.add_argument("--base-csv", required=True, help="Original training plus untouched validation observations")
    args = parser.parse_args()
    if args.epochs < 1 or args.collocation < 1 or not (0.5 < args.coverage < 1):
        parser.error("epochs/collocation must be positive and coverage must be between 0.5 and 1")
    data = read_observations(args.csv) if args.command == "train" else combine_feedback(args.base_csv, args.csv)
    config = build_config(args)
    warm = None
    if args.command == "assimilate":
        previous = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
        if previous.get("status") != "research-checkpoint-not-promoted":
            raise ValueError("Refusing to warm-start from an unrecognized or promoted checkpoint")
        # combine_feedback appends only new training rows and preserves the
        # original independent validation partition unchanged.
        warm = args.checkpoint
    result = fit(data, args.out, config, args.epochs, args.collocation, warm)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
