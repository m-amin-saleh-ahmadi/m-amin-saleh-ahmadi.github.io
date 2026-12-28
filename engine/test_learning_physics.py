import unittest
try:
 import torch
except ImportError:
 torch=None
from engine.learning_fabric import diffusion_residual, elasticity_residual, euler_bernoulli_residual, PhysicsInformedMLP, hybrid_loss

@unittest.skipIf(torch is None,"PyTorch is installed by the dedicated CI job")
class PhysicsPluginTests(unittest.TestCase):
 def coords(self):
  x=torch.linspace(.1,.9,8).reshape(-1,1)
  t=torch.linspace(.1,.9,8).reshape(-1,1)
  return torch.cat([x,t],dim=1).requires_grad_(True)
 def test_heat_and_fick_manufactured_solution(self):
  c=self.coords(); x,t=c[:,0:1],c[:,1:2]
  u=x*x+2*t
  r=diffusion_residual(u,c,1.0,source=0.0)
  self.assertTrue(torch.allclose(r,torch.zeros_like(r),atol=1e-5))
 def test_static_elasticity_manufactured_solution(self):
  c=self.coords(); x=c[:,0:1]
  u=x*x
  r=elasticity_residual(u,c,young_modulus=1.0,body_force=-2.0)
  self.assertTrue(torch.allclose(r,torch.zeros_like(r),atol=1e-5))
 def test_beam_manufactured_solution(self):
  c=self.coords(); x=c[:,0:1]
  w=x**4
  r=euler_bernoulli_residual(w,c,flexural_rigidity=1.0,load=24.0)
  self.assertTrue(torch.allclose(r,torch.zeros_like(r),atol=1e-4))
 def test_network_hybrid_loss_backprop(self):
  model=PhysicsInformedMLP(2,1,width=16,depth=2)
  c=self.coords(); out=model(c); target=torch.ones_like(out["mean"])
  loss=hybrid_loss(out["mean"],out["log_variance"],target,
      physics_residuals=[out["mean"]*0.1],initial_residuals=[out["mean"][:2]],
      boundary_residuals=[out["mean"][-2:]])
  opt=torch.optim.Adam(model.parameters(),lr=1e-3)
  before=next(model.parameters()).detach().clone()
  opt.zero_grad(); loss["total"].backward(); opt.step()
  self.assertFalse(torch.equal(before,next(model.parameters()).detach()))
  self.assertTrue(torch.isfinite(loss["total"]).item())

if __name__=="__main__": unittest.main()
