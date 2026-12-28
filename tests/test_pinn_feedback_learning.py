import importlib.util
import tempfile
import unittest
from pathlib import Path

import numpy as np

MODULE = Path(__file__).parents[1] / "engine" / "pinn" / "feedback_learning.py"
SPEC = importlib.util.spec_from_file_location("pinn_feedback_learning", MODULE)
PINN = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(PINN)


class FeedbackDataTests(unittest.TestCase):
    def test_rejects_nonpositive_depth(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "bad.csv"
            path.write_text("x,y,t,h,u,v\n0,0,0,0,0,0\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "positive"):
                PINN.read_observations(str(path))

    def test_split_is_preserved(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "data.csv"
            path.write_text(
                "x,y,t,h,u,v,split\n"
                "0,0,0,1,0,0,train\n"
                "1,0,1,1.1,0.1,0,validation\n",
                encoding="utf-8",
            )
            data = PINN.read_observations(str(path))
            self.assertEqual(data["split"].tolist(), ["train", "validation"])
            self.assertEqual(int(np.sum(data["split"] == "validation")), 1)

    def test_conformal_requires_independent_sample_size(self):
        import torch
        with self.assertRaisesRegex(ValueError, "five"):
            PINN.conformal_multiplier(torch.zeros((4, 3)), torch.zeros((4, 3)),
                                      torch.ones((4, 3)))


if __name__ == "__main__":
    unittest.main()
