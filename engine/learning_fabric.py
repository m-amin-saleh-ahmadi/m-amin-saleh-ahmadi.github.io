"""Shared statistical-learning and physics-informed learning primitives.

This is a research framework, not a trained or field-validated engineering model.
Domain plugins must supply governing equations, units, boundary/initial conditions,
and independent validation data before any model can be promoted.
"""
from __future__ import annotations
from dataclasses import dataclass
from math import exp, log, sqrt
from typing import Callable, Iterable, Mapping, Sequence


def _finite(values: Iterable[float], name: str) -> list[float]:
    out = [float(v) for v in values]
    if not out or any(not (v == v and abs(v) != float("inf")) for v in out):
        raise ValueError(f"{name} must contain finite values")
    return out


def regression_metrics(y_true: Sequence[float], y_pred: Sequence[float]) -> dict:
    y, p = _finite(y_true, "y_true"), _finite(y_pred, "y_pred")
    if len(y) != len(p):
        raise ValueError("y_true and y_pred lengths must match")
    n = len(y)
    errors = [b-a for a, b in zip(y, p)]
    mae = sum(abs(e) for e in errors) / n
    rmse = sqrt(sum(e*e for e in errors) / n)
    bias = sum(errors) / n
    mean = sum(y) / n
    ss_tot = sum((v-mean)**2 for v in y)
    r2 = 1.0 - sum(e*e for e in errors) / ss_tot if ss_tot else None
    return {"n": n, "bias": bias, "mae": mae, "rmse": rmse, "r2": r2}


def gaussian_nll(y_true: Sequence[float], mean: Sequence[float], variance: Sequence[float]) -> float:
    y, mu, var = _finite(y_true, "y_true"), _finite(mean, "mean"), _finite(variance, "variance")
    if not (len(y) == len(mu) == len(var)):
        raise ValueError("y_true, mean and variance lengths must match")
    if any(v <= 0 for v in var):
        raise ValueError("variance must be strictly positive")
    return sum(0.5*(log(2*3.141592653589793*v)+(a-b)**2/v) for a,b,v in zip(y,mu,var))/len(y)


def interval_coverage(y_true: Sequence[float], lower: Sequence[float], upper: Sequence[float]) -> dict:
    y, lo, hi = _finite(y_true, "y_true"), _finite(lower, "lower"), _finite(upper, "upper")
    if not (len(y) == len(lo) == len(hi)):
        raise ValueError("interval arrays must have equal lengths")
    if any(a > b for a,b in zip(lo,hi)):
        raise ValueError("lower bounds cannot exceed upper bounds")
    covered = sum(a <= v <= b for v,a,b in zip(y,lo,hi))
    return {"coverage": covered/len(y), "covered": covered, "n": len(y)}


def conformal_radius(calibration_residuals: Sequence[float], alpha: float = 0.1) -> float:
    residuals = sorted(abs(v) for v in _finite(calibration_residuals, "calibration_residuals"))
    if not 0 < alpha < 1:
        raise ValueError("alpha must be between 0 and 1")
    rank = min(len(residuals), max(1, int((len(residuals)+1)*(1-alpha)+0.999999)))
    return residuals[rank-1]


def ewma(values: Sequence[float], alpha: float = 0.2) -> list[float]:
    """Exponentially weighted moving average for process and time-series monitoring."""
    data = _finite(values, "values")
    if not 0 < alpha <= 1:
        raise ValueError("alpha must be in (0, 1]")
    result, state = [], data[0]
    for index, value in enumerate(data):
        if index:
            state = alpha * value + (1 - alpha) * state
        result.append(state)
    return result


def zscore_outliers(values: Sequence[float], threshold: float = 3.0) -> list[dict]:
    """Population-z-score screening; use robust/seasonal alternatives when assumptions fail."""
    data = _finite(values, "values")
    if len(data) < 2 or threshold <= 0:
        raise ValueError("at least two values and a positive threshold are required")
    mean = sum(data) / len(data)
    sd = sqrt(sum((value - mean) ** 2 for value in data) / len(data))
    return [{"index": i, "value": value,
             "z_score": (value - mean) / sd if sd else 0.0,
             "outlier": abs((value - mean) / sd) >= threshold if sd else False}
            for i, value in enumerate(data)]


def rolling_mean_forecast(values: Sequence[float], window: int = 3, horizon: int = 1) -> list[float]:
    """Transparent baseline forecast; not a substitute for seasonal/state-space models."""
    data = _finite(values, "values")
    if window < 1 or horizon < 1 or len(data) < window:
        raise ValueError("insufficient values or invalid window/horizon")
    mean = sum(data[-window:]) / window
    return [mean] * horizon


def assert_disjoint_ids(train_ids: Sequence[str], evaluation_ids: Sequence[str]) -> None:
    overlap = set(train_ids).intersection(evaluation_ids)
    if overlap:
        raise ValueError("Data leakage: train/evaluation IDs overlap: " + ", ".join(sorted(overlap)[:5]))


def fit_ridge(features: Sequence[Sequence[float]], targets: Sequence[float], alpha: float = 1e-3,
              learning_rate: float = 0.02, steps: int = 2000) -> dict:
    """Small deterministic batch-gradient ridge baseline; features must be pre-scaled."""
    x = [[1.0] + [float(v) for v in row] for row in features]
    y = _finite(targets, "targets")
    if not x or len(x) != len(y) or any(len(row) != len(x[0]) for row in x):
        raise ValueError("features must be a non-empty rectangular matrix matching targets")
    if alpha < 0 or learning_rate <= 0 or steps < 1:
        raise ValueError("invalid ridge optimizer settings")
    beta = [0.0] * len(x[0])
    n = len(y)
    for _ in range(steps):
        grad = [0.0] * len(beta)
        for row, target in zip(x, y):
            error = sum(a*b for a,b in zip(row,beta))-target
            for j, value in enumerate(row):
                grad[j] += 2.0*error*value/n
        for j in range(1,len(beta)):
            grad[j] += 2.0*alpha*beta[j]
        beta = [b-learning_rate*g for b,g in zip(beta,grad)]
    return {"coefficients": beta, "alpha": alpha, "steps": steps,
            "predict": lambda rows: [beta[0]+sum(a*b for a,b in zip(row,beta[1:])) for row in rows]}


def fit_logistic(features: Sequence[Sequence[float]], targets: Sequence[int], alpha: float = 1e-3,
                 learning_rate: float = 0.05, steps: int = 2000) -> dict:
    """Binary logistic baseline with L2 regularization and a stable sigmoid."""
    x = [[1.0] + [float(v) for v in row] for row in features]
    y = [int(v) for v in targets]
    if not x or len(x) != len(y) or any(v not in (0,1) for v in y):
        raise ValueError("binary targets and a matching feature matrix are required")
    if any(len(row) != len(x[0]) for row in x) or alpha < 0 or learning_rate <= 0 or steps < 1:
        raise ValueError("invalid logistic input or optimizer settings")
    beta = [0.0] * len(x[0]); n = len(y)
    for _ in range(steps):
        grad = [0.0] * len(beta)
        for row,target in zip(x,y):
            z = max(-40.0,min(40.0,sum(a*b for a,b in zip(row,beta))))
            probability = 1.0/(1.0+exp(-z))
            for j,value in enumerate(row):
                grad[j] += (probability-target)*value/n
        for j in range(1,len(beta)):
            grad[j] += alpha*beta[j]
        beta = [b-learning_rate*g for b,g in zip(beta,grad)]
    def predict_proba(rows):
        result=[]
        for row in rows:
            z=max(-40.0,min(40.0,beta[0]+sum(a*b for a,b in zip(row,beta[1:]))))
            result.append(1.0/(1.0+exp(-z)))
        return result
    return {"coefficients": beta, "alpha": alpha, "steps": steps, "predict_proba": predict_proba}


@dataclass(frozen=True)
class PhysicsPlugin:
    plugin_id: str
    domain: str
    equation: str
    fields: tuple[str, ...]
    status: str
    assumptions: tuple[str, ...]


PHYSICS_PLUGINS = {
    "shallow_water_2d": PhysicsPlugin("shallow_water_2d","hydrology",
        "depth-averaged mass and conservative momentum balance",("h","u","v"),"implemented",
        ("depth-averaged flow","hydrostatic pressure","Manning friction","wet/dry regularization required")),
    "heat_diffusion_1d": PhysicsPlugin("heat_diffusion_1d","thermal",
        "∂T/∂t − α∂²T/∂x² − q = 0",("temperature",),"implemented",
        ("continuum conduction","known or calibrated diffusivity","boundary conditions required")),
    "fick_diffusion_1d": PhysicsPlugin("fick_diffusion_1d","coatings-corrosion",
        "∂C/∂t − D∂²C/∂x² − s = 0",("concentration",),"implemented",
        ("Fickian diffusion approximation","effective diffusivity","exposure and boundary history required")),
    "elasticity_1d": PhysicsPlugin("elasticity_1d","structural",
        "ρ∂²u/∂t² − ∂(E∂u/∂x)/∂x − b = 0",("displacement",),"implemented",
        ("small strain","linear elastic material","one-dimensional continuum")),
    "euler_bernoulli_beam_1d": PhysicsPlugin("euler_bernoulli_beam_1d","structural-civil",
        "EI∂⁴w/∂x⁴ − q = 0",("deflection",),"implemented",
        ("slender beam","small deflection","Euler-Bernoulli kinematics")),
    "terzaghi_consolidation_1d": PhysicsPlugin("terzaghi_consolidation_1d","geotechnical",
        "∂u/∂t − c_v ∂²u/∂z² = 0",("excess_pore_pressure",),"implemented",
        ("one-dimensional vertical consolidation","saturated soil","constant calibrated coefficient of consolidation")),
    "darcy_seepage_2d": PhysicsPlugin("darcy_seepage_2d","geotechnical-hydraulics",
        "∇·(K∇h) = 0",("hydraulic_head",),"implemented",
        ("steady saturated seepage","known conductivity tensor","continuum Darcy flow")),
    "wave_equation_1d": PhysicsPlugin("wave_equation_1d","seismic-structural",
        "u_tt − c²u_xx − s = 0",("displacement",),"implemented",
        ("one-dimensional wave propagation","known or calibrated wave speed","linear continuum approximation")),
    "arrhenius_cure_kinetics": PhysicsPlugin("arrhenius_cure_kinetics","coatings-materials",
        "dα/dt − A exp(−E_a/(RT))(1−α)^n = 0",("degree_of_cure",),"implemented",
        ("lumped cure kinetics","absolute temperature in kelvin","calibrated kinetic parameters")),
}


def _torch():
    try:
        import torch
        return torch
    except ImportError as exc:
        raise RuntimeError("PyTorch is required for physics residual evaluation") from exc


def _grad(torch, value, coordinates):
    return torch.autograd.grad(value, coordinates, grad_outputs=torch.ones_like(value),
        create_graph=True, retain_graph=True)[0]


def diffusion_residual(field, coordinates, diffusivity, source=0.0):
    """Residual for ∂field/∂t - diffusivity·∂²field/∂x² - source; coords=[x,t]."""
    torch = _torch()
    grad = _grad(torch, field, coordinates)
    second = _grad(torch, grad[:,0:1], coordinates)
    return grad[:,1:2] - diffusivity*second[:,0:1] - source


def elasticity_residual(displacement, coordinates, young_modulus, density=0.0, body_force=0.0):
    """1-D linear momentum residual; density=0 gives quasi-static equilibrium."""
    torch = _torch()
    grad = _grad(torch, displacement, coordinates)
    stress = young_modulus*grad[:,0:1]
    stress_grad = _grad(torch, stress, coordinates)
    acceleration = _grad(torch, grad[:,1:2], coordinates)[:,1:2]
    return density*acceleration - stress_grad[:,0:1] - body_force


def euler_bernoulli_residual(deflection, coordinates, flexural_rigidity, load=0.0):
    """Euler-Bernoulli beam residual EI·w'''' - q; coordinates contain x in column 0."""
    torch = _torch()
    d1 = _grad(torch, deflection, coordinates)[:,0:1]
    d2 = _grad(torch, d1, coordinates)[:,0:1]
    d3 = _grad(torch, d2, coordinates)[:,0:1]
    d4 = _grad(torch, d3, coordinates)[:,0:1]
    return flexural_rigidity*d4 - load


def terzaghi_consolidation_residual(excess_pore_pressure, coordinates, coefficient_of_consolidation):
    """Terzaghi 1-D consolidation residual; coordinates=[depth, time]."""
    return diffusion_residual(excess_pore_pressure, coordinates, coefficient_of_consolidation, source=0.0)


def darcy_seepage_residual(hydraulic_head, coordinates, conductivity_x, conductivity_z):
    """Steady 2-D anisotropic Darcy residual div(K grad(h)) on coordinates=[x,z]."""
    torch = _torch()
    grad = _grad(torch, hydraulic_head, coordinates)
    flux_x = conductivity_x * grad[:, 0:1]
    flux_z = conductivity_z * grad[:, 1:2]
    div_x = _grad(torch, flux_x, coordinates)[:, 0:1]
    div_z = _grad(torch, flux_z, coordinates)[:, 1:2]
    return div_x + div_z


def wave_equation_residual(displacement, coordinates, wave_speed, source=0.0):
    """1-D wave residual u_tt - c^2 u_xx - source; coordinates=[x,time]."""
    torch = _torch()
    grad = _grad(torch, displacement, coordinates)
    u_xx = _grad(torch, grad[:, 0:1], coordinates)[:, 0:1]
    u_tt = _grad(torch, grad[:, 1:2], coordinates)[:, 1:2]
    return u_tt - wave_speed ** 2 * u_xx - source


def arrhenius_cure_residual(degree_of_cure, coordinates, temperature_kelvin,
                            pre_exponential, activation_energy, reaction_order=1.0,
                            gas_constant=8.314462618):
    """Lumped Arrhenius cure-kinetics residual; coordinates contain time in seconds."""
    torch = _torch()
    dadt = _grad(torch, degree_of_cure, coordinates)[:, 0:1]
    temp = temperature_kelvin if torch.is_tensor(temperature_kelvin) else torch.full_like(degree_of_cure, float(temperature_kelvin))
    temp = torch.clamp(temp, min=1e-6)
    rate = pre_exponential * torch.exp(-activation_energy / (gas_constant * temp))
    remaining = torch.clamp(1.0 - degree_of_cure, min=0.0)
    return dadt - rate * remaining.pow(reaction_order)


def evaluate_physics_residual(plugin_id: str, **kwargs):
    """Dispatch a registered domain physics residual by stable plugin ID.

    Each caller remains responsible for SI units, coordinate conventions,
    material/constitutive parameters, initial/boundary conditions and scaling.
    """
    if plugin_id in ("heat_diffusion_1d", "fick_diffusion_1d"):
        return diffusion_residual(kwargs["field"], kwargs["coordinates"],
                                  kwargs["diffusivity"], kwargs.get("source", 0.0))
    if plugin_id == "terzaghi_consolidation_1d":
        return terzaghi_consolidation_residual(kwargs["excess_pore_pressure"],
            kwargs["coordinates"], kwargs["coefficient_of_consolidation"])
    if plugin_id == "darcy_seepage_2d":
        return darcy_seepage_residual(kwargs["hydraulic_head"], kwargs["coordinates"],
            kwargs["conductivity_x"], kwargs["conductivity_z"])
    if plugin_id == "elasticity_1d":
        return elasticity_residual(kwargs["displacement"], kwargs["coordinates"],
            kwargs["young_modulus"], kwargs.get("density", 0.0), kwargs.get("body_force", 0.0))
    if plugin_id == "euler_bernoulli_beam_1d":
        return euler_bernoulli_residual(kwargs["deflection"], kwargs["coordinates"],
            kwargs["flexural_rigidity"], kwargs.get("load", 0.0))
    if plugin_id == "wave_equation_1d":
        return wave_equation_residual(kwargs["displacement"], kwargs["coordinates"],
            kwargs["wave_speed"], kwargs.get("source", 0.0))
    if plugin_id == "arrhenius_cure_kinetics":
        return arrhenius_cure_residual(kwargs["degree_of_cure"], kwargs["coordinates"],
            kwargs["temperature_kelvin"], kwargs["pre_exponential"],
            kwargs["activation_energy"], kwargs.get("reaction_order", 1.0),
            kwargs.get("gas_constant", 8.314462618))
    if plugin_id == "shallow_water_2d":
        model = kwargs["model"]
        return model.physics_residuals(kwargs["coordinates"], kwargs["bed_gradient"],
            kwargs["roughness"], kwargs.get("rainfall"), kwargs.get("infiltration"),
            kwargs.get("source"))
    raise KeyError("Unknown physics plugin: " + str(plugin_id))


def train_physics_informed_step(model, optimizer, loss_terms, max_grad_norm: float = 1.0):
    """One reproducible optimizer step for any model using the shared hybrid loss contract."""
    torch = _torch()
    if "total" not in loss_terms or not torch.isfinite(loss_terms["total"]).item():
        raise ValueError("loss_terms must contain a finite total loss")
    if max_grad_norm <= 0:
        raise ValueError("max_grad_norm must be positive")
    optimizer.zero_grad(set_to_none=True)
    loss_terms["total"].backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=max_grad_norm)
    optimizer.step()
    return {name: float(value.detach().cpu()) for name, value in loss_terms.items()}


def hybrid_loss(observation_mean, observation_log_variance, observations,
                physics_residuals=(), initial_residuals=(), boundary_residuals=(),
                weights: Mapping[str,float] | None = None) -> dict:
    """Combine heteroscedastic Gaussian data loss with PDE/initial/boundary residuals."""
    torch = _torch()
    w = {"data":1.0,"physics":1.0,"initial":1.0,"boundary":1.0,**(weights or {})}
    variance = torch.exp(torch.clamp(observation_log_variance,-20,20)) + 1e-8
    data = 0.5*(torch.log(2*torch.pi*variance)+(observations-observation_mean)**2/variance).mean()
    zero = data.new_zeros(())
    reduce = lambda values: torch.cat([v.reshape(-1) for v in values]).pow(2).mean() if values else zero
    physics, initial, boundary = reduce(physics_residuals), reduce(initial_residuals), reduce(boundary_residuals)
    total = w["data"]*data+w["physics"]*physics+w["initial"]*initial+w["boundary"]*boundary
    return {"data":data,"physics":physics,"initial":initial,"boundary":boundary,"total":total}


class PhysicsInformedMLP:
    """Factory wrapper to keep torch optional for statistical-only consumers."""
    def __new__(cls, input_dim: int, output_dim: int, width: int = 64, depth: int = 4,
                uncertainty_head: bool = True):
        torch = _torch()
        from torch import nn
        if min(input_dim,output_dim,width,depth) < 1:
            raise ValueError("network dimensions must be positive")
        layers=[]; current=input_dim
        for _ in range(depth):
            layers.extend((nn.Linear(current,width),nn.Tanh())); current=width
        layers.append(nn.Linear(current,output_dim*(2 if uncertainty_head else 1)))
        class Network(nn.Module):
            def __init__(self):
                super().__init__()
                self.net=nn.Sequential(*layers)
                self.uncertainty_head=uncertainty_head
            def forward(self, coordinates):
                raw=self.net(coordinates)
                if self.uncertainty_head:
                    mean,logvar=raw.chunk(2,dim=-1)
                    return {"mean":mean,"log_variance":logvar.clamp(-20,20)}
                return {"mean":raw,"log_variance":torch.zeros_like(raw)}
        return Network()
