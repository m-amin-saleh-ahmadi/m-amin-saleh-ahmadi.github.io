import unittest
try:
 import torch
except ImportError:
 torch=None
from engine.learning_fabric import diffusion_residual, elasticity_residual, euler_bernoulli_residual, PhysicsInformedMLP, hybrid_loss, terzaghi_consolidation_residual, darcy_seepage_residual, wave_equation_residual, arrhenius_cure_residual, evaluate_physics_residual, train_physics_informed_step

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
  metrics=train_physics_informed_step(model,opt,loss)
  self.assertFalse(torch.equal(before,next(model.parameters()).detach()))
  self.assertTrue(torch.isfinite(loss["total"]).item())
  self.assertIn("total",metrics)

 def test_plugin_dispatcher_routes_registered_equations(self):
  c=self.coords();x,t=c[:,0:1],c[:,1:2]
  u=x*x+2*t
  self.assertTrue(torch.allclose(evaluate_physics_residual("heat_diffusion_1d",field=u,coordinates=c,diffusivity=1.0),torch.zeros_like(u),atol=1e-5))
  self.assertTrue(torch.allclose(evaluate_physics_residual("fick_diffusion_1d",field=u,coordinates=c,diffusivity=1.0),torch.zeros_like(u),atol=1e-5))
  self.assertTrue(torch.allclose(evaluate_physics_residual("terzaghi_consolidation_1d",excess_pore_pressure=u,coordinates=c,coefficient_of_consolidation=1.0),torch.zeros_like(u),atol=1e-5))
  with self.assertRaises(KeyError): evaluate_physics_residual("unknown-plugin")

 def test_geotechnical_consolidation_and_darcy_manufactured_solutions(self):
  c=self.coords(); x,z=c[:,0:1],c[:,1:2]
  pore=x*x+2*z
  r=terzaghi_consolidation_residual(pore,c,coefficient_of_consolidation=1.0)
  self.assertTrue(torch.allclose(r,torch.zeros_like(r),atol=1e-5))
  head=x*x-z*z
  seepage=darcy_seepage_residual(head,c,conductivity_x=1.0,conductivity_z=1.0)
  self.assertTrue(torch.allclose(seepage,torch.zeros_like(seepage),atol=1e-5))

 def test_wave_equation_manufactured_solution(self):
  c=self.coords();x,t=c[:,0:1],c[:,1:2];speed=2.0;k=1.3;omega=speed*k
  u=torch.sin(k*x-omega*t)
  r=wave_equation_residual(u,c,wave_speed=speed)
  self.assertTrue(torch.allclose(r,torch.zeros_like(r),atol=1e-5))

 def test_arrhenius_cure_kinetics_manufactured_solution(self):
  t=torch.linspace(.1,.9,8).reshape(-1,1).requires_grad_(True)
  temp=300.0;pre=2.0;activation=1000.0;gas=8.314462618
  rate=pre*torch.exp(torch.tensor(-activation/(gas*temp)))
  alpha=1.0-torch.exp(-rate*t)
  r=arrhenius_cure_residual(alpha,t,temp,pre,activation,1.0,gas)
  self.assertTrue(torch.allclose(r,torch.zeros_like(r),atol=1e-5))

if __name__=="__main__": unittest.main()

