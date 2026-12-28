"""Autograd-level tests for the physical/statistical shallow-water PINN."""
import math
import unittest

try:
    import torch
except ImportError:  # The dedicated CI job installs the pinned CPU build.
    torch = None

from engine.pinn_feedback import ShallowWaterPINN, train_step
from engine.learning_fabric import evaluate_physics_residual


@unittest.skipIf(torch is None, "PyTorch is installed by the dedicated physics-autograd CI job")
class ShallowWaterPINNTests(unittest.TestCase):
    def setUp(self):
        torch.manual_seed(17)
        self.model = ShallowWaterPINN(width=16, depth=2)
        self.n = 8
        self.coordinates = torch.rand(self.n, 3, dtype=torch.float32, requires_grad=True)
        self.physics = {
            "bed_gradient": torch.zeros(self.n, 2),
            "roughness": torch.full((self.n, 1), 0.03),
            "rainfall": torch.zeros(self.n, 1),
            "infiltration": torch.zeros(self.n, 1),
            "source": torch.zeros(self.n, 2),
        }

    def test_positive_depth_and_finite_shallow_water_residuals(self):
        prediction = self.model(self.coordinates)
        self.assertEqual(tuple(prediction.shape), (self.n, 6))
        self.assertTrue(torch.all(prediction[:, 0] > 0).item())
        residuals = self.model.physics_residuals(
            self.coordinates, self.physics["bed_gradient"],
            self.physics["roughness"], self.physics["rainfall"],
            self.physics["infiltration"], self.physics["source"])
        self.assertEqual(tuple(residuals["continuity"].shape), (self.n, 1))
        self.assertEqual(tuple(residuals["momentum"].shape), (self.n, 2))
        self.assertTrue(torch.isfinite(residuals["continuity"]).all().item())
        self.assertTrue(torch.isfinite(residuals["momentum"]).all().item())

    def test_shared_dispatcher_calls_shallow_water_physics_operator(self):
        model = ShallowWaterPINN(width=16, depth=2)
        residuals = evaluate_physics_residual(
            "shallow_water_2d", model=model, coordinates=self.coordinates,
            bed_gradient=self.physics["bed_gradient"],
            roughness=self.physics["roughness"], rainfall=self.physics["rainfall"],
            infiltration=self.physics["infiltration"], source=self.physics["source"])
        self.assertEqual(set(residuals), {"continuity", "momentum"})
        self.assertTrue(torch.isfinite(residuals["continuity"]).all().item())
        self.assertTrue(torch.isfinite(residuals["momentum"]).all().item())

    def test_hybrid_physics_statistical_loss_backpropagates(self):
        observations = {"values": torch.rand(self.n, 3)}
        initial = {"coordinates": torch.rand(3, 3), "values": torch.rand(3, 3)}
        boundary = {"coordinates": torch.rand(3, 3), "values": torch.rand(3, 3)}
        losses = self.model.composite_loss(
            self.coordinates, observations=observations,
            physics=self.physics, initial=initial, boundary=boundary,
            weights={"data": 1.0, "continuity": 0.2, "momentum": 0.2,
                     "initial": 0.5, "boundary": 0.5})
        for name in ("data", "continuity", "momentum", "initial", "boundary", "total"):
            self.assertIn(name, losses)
            self.assertTrue(torch.isfinite(losses[name]).item(), name)
        optimizer = torch.optim.Adam(self.model.parameters(), lr=1e-3)
        before = next(self.model.parameters()).detach().clone()
        metrics = train_step(self.model, optimizer, losses)
        after = next(self.model.parameters()).detach()
        self.assertFalse(torch.equal(before, after), "optimizer did not update PINN parameters")
        self.assertTrue(all(math.isfinite(value) for value in metrics.values()))


if __name__ == "__main__":
    unittest.main()
