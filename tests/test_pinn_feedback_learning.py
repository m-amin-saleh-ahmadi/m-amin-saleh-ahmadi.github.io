import importlib.util
import tempfile
import unittest
from pathlib import Path

import numpy as np
import torch

MODULE = Path(__file__).parents[1] / "engine" / "pinn" / "feedback_learning.py"
SPEC = importlib.util.spec_from_file_location("pinn_feedback_learning", MODULE)
PINN = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(PINN)


class FeedbackDataTests(unittest.TestCase):
    def write_csv(self, path, rows):
        path.write_text(
            "x,y,t,h,u,v,split,is_initial,is_boundary,sample_id\n" + rows,
            encoding="utf-8",
        )

    def test_rejects_nonpositive_depth(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "bad.csv"
            self.write_csv(path, "0,0,0,0,0,0,train,0,0,bad-1\n")
            with self.assertRaisesRegex(ValueError, "positive"):
                PINN.read_observations(str(path))

    def test_split_is_preserved(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "data.csv"
            self.write_csv(path, "0,0,0,1,0,0,train,0,0,a\n1,0,1,1.1,0.1,0,validation,0,0,b\n")
            data = PINN.read_observations(str(path))
            self.assertEqual(data["split"].tolist(), ["train", "validation"])

    def test_feedback_appends_train_and_preserves_holdout(self):
        with tempfile.TemporaryDirectory() as tmp:
            base, feedback = Path(tmp) / "base.csv", Path(tmp) / "feedback.csv"
            self.write_csv(base, "0,0,0,1,0,0,train,0,0,a\n1,0,1,1.1,0.1,0,validation,0,0,b\n")
            self.write_csv(feedback, "2,0,2,1.2,0.1,0,train,0,1,c\n")
            merged = PINN.combine_feedback(str(base), str(feedback))
            self.assertEqual(merged["split"].tolist(), ["train", "validation", "train"])
            self.assertEqual(merged["sample_id"].tolist(), ["a", "b", "c"])

    def test_feedback_rejects_duplicate_ids_and_validation_rows(self):
        with tempfile.TemporaryDirectory() as tmp:
            base, feedback = Path(tmp) / "base.csv", Path(tmp) / "feedback.csv"
            self.write_csv(base, "0,0,0,1,0,0,train,0,0,a\n1,0,1,1.1,0.1,0,validation,0,0,b\n")
            self.write_csv(feedback, "2,0,2,1.2,0.1,0,train,0,1,a\n")
            with self.assertRaisesRegex(ValueError, "non-duplicated"):
                PINN.combine_feedback(str(base), str(feedback))
            self.write_csv(feedback, "2,0,2,1.2,0.1,0,validation,0,1,c\n")
            with self.assertRaisesRegex(ValueError, "training rows only"):
                PINN.combine_feedback(str(base), str(feedback))

    def test_conformal_requires_independent_sample_size(self):
        with self.assertRaisesRegex(ValueError, "five"):
            PINN.conformal_multiplier(torch.zeros((4, 3)), torch.zeros((4, 3)),
                                      torch.ones((4, 3)))

    def test_flat_still_water_satisfies_pde_residual(self):
        class StillWater(torch.nn.Module):
            def forward(self, coordinates):
                zero = coordinates[:, 0:1] * 0.0
                state = torch.cat((zero + 1.0, zero, zero), dim=1)
                return state, torch.zeros_like(state)
        config = {
            "g": 9.80665, "manning_n": 0.035, "rainfall": 0.0,
            "infiltration": 0.0, "bed_slope_x": 0.0, "bed_slope_y": 0.0,
            "wet_dry_epsilon": 1e-4, "residual_scales": [1.0, 1.0, 1.0],
        }
        loss = PINN.PhysicsLoss(StillWater(), config)
        points = torch.rand((16, 3), requires_grad=True)
        self.assertLess(float(loss(points).detach()), 1e-10)


if __name__ == "__main__":
    unittest.main()
