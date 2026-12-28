"""Hybrid physics/statistical feedback engine for a bounded 2-D shallow-water PINN."""
from __future__ import annotations
from dataclasses import dataclass, field
from math import exp, log, pi, sqrt
from typing import Dict, Mapping, Optional, Sequence, Tuple

def gaussian_nll(observed: Sequence[float], mean: Sequence[float], log_variance: Sequence[float]) -> float:
    if not (len(observed) == len(mean) == len(log_variance)) or not observed:
        raise ValueError("arrays must have equal non-zero length")
    terms=[]
    for y, mu, lv in zip(observed, mean, log_variance):
        lv=min(20.0,max(-20.0,float(lv)))
        terms.append(0.5*(log(2*pi)+lv+(float(y)-float(mu))**2*exp(-lv)))
    return sum(terms)/len(terms)

def regression_metrics(observed: Sequence[float], predicted: Sequence[float], sigma: Sequence[float], z: float=1.959963984540054) -> Dict[str,float]:
    if not (len(observed)==len(predicted)==len(sigma)) or not observed:
        raise ValueError("arrays must have equal non-zero length")
    errors=[float(p)-float(y) for y,p in zip(observed,predicted)]
    sig=[max(1e-12,abs(float(s))) for s in sigma]
    return {"bias":sum(errors)/len(errors),"mae":sum(abs(e) for e in errors)/len(errors),
            "rmse":sqrt(sum(e*e for e in errors)/len(errors)),
            "gaussian_nll":gaussian_nll(observed,predicted,[2*log(s) for s in sig]),
            "interval_coverage":sum(abs(e)<=z*s for e,s in zip(errors,sig))/len(errors),
            "nominal_coverage":0.954499736103642}

def residual_sampling_probabilities(residuals: Sequence[float], power: float=1.0, uniform_fraction: float=0.1):
    if not residuals or power<=0 or not 0<=uniform_fraction<=1:
        raise ValueError("invalid residuals, power, or uniform_fraction")
    scores=[max(1e-12,abs(float(r)))**power for r in residuals]
    total=sum(scores); n=len(scores)
    return [(1-uniform_fraction)*v/total+uniform_fraction/n for v in scores]

@dataclass
class FeedbackController:
    names: Tuple[str,...]=("data","continuity","momentum","initial","boundary")
    ema_rate: float=0.2
    min_weight: float=0.25
    max_weight: float=4.0
    target_coverage: float=0.95
    ema: Dict[str,float]=field(default_factory=dict)
    weights: Dict[str,float]=field(default_factory=dict)
    def update(self, losses: Mapping[str,float]) -> Dict[str,float]:
        present=[n for n in self.names if n in losses]
        if not present: raise ValueError("no recognized loss terms")
        for n in present:
            x=max(1e-12,float(losses[n]))
            self.ema[n]=x if n not in self.ema else self.ema_rate*x+(1-self.ema_rate)*self.ema[n]
        ref=sum(self.ema[n] for n in present)/len(present)
        raw={n:sqrt(ref/self.ema[n]) for n in present}; avg=sum(raw.values())/len(raw)
        self.weights={n:min(self.max_weight,max(self.min_weight,raw[n]/avg)) for n in present}
        return dict(self.weights)
    def validation_actions(self, metrics: Mapping[str,float], physics_residual_rms: float, residual_tolerance: float):
        actions=[]
        if float(metrics.get("interval_coverage",0))<self.target_coverage:
            actions.append("recalibrate_uncertainty_or_review_noise_model")
        if float(physics_residual_rms)>float(residual_tolerance):
            actions.append("increase_residual_sampling_and_review_pde_fit")
        if "rmse" in metrics: actions.append("retain_independent_holdout_and_compare_baseline")
        return actions

try:
    import torch
    from torch import nn
except ImportError:
    torch=None; nn=None

@dataclass
class ShallowWaterScales:
    g: float=9.80665
    min_depth: float=1e-4
    wet_dry_epsilon: float=1e-3
    depth_time_scale: float=1.0
    momentum_time_scale: float=1.0

if nn is not None:
    class ShallowWaterPINN(nn.Module):
        """Coordinate PINN with heteroscedastic Gaussian observation head."""
        def __init__(self,width: int=128,depth: int=6,scales: Optional[ShallowWaterScales]=None):
            super().__init__()
            if width<8 or depth<2: raise ValueError("width >= 8 and depth >= 2 required")
            self.scales=scales or ShallowWaterScales()
            layers=[nn.Linear(3,width),nn.Tanh()]
            for _ in range(depth-1): layers.extend([nn.Linear(width,width),nn.Tanh()])
            layers.append(nn.Linear(width,6)); self.network=nn.Sequential(*layers)
        def forward(self,coordinates):
            raw=self.network(coordinates)
            h=torch.nn.functional.softplus(raw[:,0:1])+self.scales.min_depth
            return torch.cat([h,raw[:,1:3],torch.clamp(raw[:,3:6],-12,8)],dim=1)
        @staticmethod
        def _d(value,coords,axis):
            return torch.autograd.grad(value,coords,grad_outputs=torch.ones_like(value),create_graph=True,retain_graph=True)[0][:,axis:axis+1]
        def physics_residuals(self,coordinates,bed_gradient,roughness,rainfall=None,infiltration=None,source=None):
            c=coordinates.requires_grad_(True); out=self(c)
            h,u,v=out[:,0:1],out[:,1:2],out[:,2:3]
            hu,hv=h*u,h*v
            cont=self._d(h,c,2)+self._d(hu,c,0)+self._d(hv,c,1)
            if rainfall is not None: cont=cont-rainfall
            if infiltration is not None: cont=cont+infiltration
            g=self.scales.g; eps=self.scales.wet_dry_epsilon
            speed=torch.sqrt(u*u+v*v+eps*eps); hs=torch.clamp(h,min=self.scales.min_depth)
            fx=h*u*u+0.5*g*h*h; fy=h*u*v
            gx=h*u*v; gy=h*v*v+0.5*g*h*h
            frx=g*roughness**2*speed*u/hs.pow(1/3)
            fry=g*roughness**2*speed*v/hs.pow(1/3)
            mx=self._d(hu,c,2)+self._d(fx,c,0)+self._d(fy,c,1)+g*h*bed_gradient[:,0:1]+frx
            my=self._d(hv,c,2)+self._d(gx,c,0)+self._d(gy,c,1)+g*h*bed_gradient[:,1:2]+fry
            if source is not None: mx=mx-source[:,0:1]; my=my-source[:,1:2]
            return {"continuity":cont/self.scales.depth_time_scale,
                    "momentum":torch.cat([mx,my],dim=1)/self.scales.momentum_time_scale}
        def composite_loss(self,coordinates,observations=None,physics=None,initial=None,boundary=None,weights=None):
            weights=weights or {}; terms={}
            if observations is not None:
                pred=self(coordinates); target=observations["values"]; lv=pred[:,3:6]
                terms["data"]=(0.5*(torch.log(2*torch.pi)+lv+(target-pred[:,:3])**2*torch.exp(-lv))).mean()
            if physics is not None:
                r=self.physics_residuals(coordinates,physics["bed_gradient"],physics["roughness"],
                    physics.get("rainfall"),physics.get("infiltration"),physics.get("source"))
                terms["continuity"]=(r["continuity"]**2).mean()
                terms["momentum"]=(r["momentum"]**2).mean()
            if initial is not None: terms["initial"]=((self(initial["coordinates"])[:,:3]-initial["values"])**2).mean()
            if boundary is not None: terms["boundary"]=((self(boundary["coordinates"])[:,:3]-boundary["values"])**2).mean()
            if not terms: raise ValueError("at least one loss component required")
            terms["total"]=sum(float(weights.get(k,1))*v for k,v in terms.items())
            return terms
else:
    class ShallowWaterPINN:
        def __init__(self,*args,**kwargs): raise RuntimeError("PyTorch is required; install torch in the research environment")

def train_step(model,optimizer,loss_terms):
    if torch is None: raise RuntimeError("PyTorch is required for training")
    optimizer.zero_grad(set_to_none=True); loss_terms["total"].backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(),max_norm=1.0); optimizer.step()
    return {k:float(v.detach().cpu()) for k,v in loss_terms.items()}
