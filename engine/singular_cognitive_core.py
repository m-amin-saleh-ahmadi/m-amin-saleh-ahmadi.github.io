"""Central M.A.S.A. singular cognitive core for federated specialist engineering systems.

This module coordinates metadata and validated results; it never takes ownership of
specialist calculations or raw project datasets. It is an auditable orchestration
layer, not a claim of consciousness and not an operational engineering authority.
"""
from __future__ import annotations
from dataclasses import dataclass, field, asdict
from hashlib import sha256
from pathlib import Path
from typing import Any, Callable, Iterable
import json, math
from engine.learning_fabric import (
    regression_metrics as statistical_regression_metrics,
    gaussian_nll as statistical_gaussian_nll,
    interval_coverage as statistical_interval_coverage,
    conformal_radius as statistical_conformal_radius,
    assert_disjoint_ids as statistical_assert_disjoint_ids,
)
from engine.pinn_feedback import FeedbackController, residual_sampling_probabilities

@dataclass(frozen=True)
class Module:
    key: str
    site_id: str
    module_id: str
    dependencies: tuple[str, ...] = ()
    criticality: float = 1.0
    expected_impact: float = 1.0
    uncertainty: float = 0.5
    freshness: float = 1.0
    compute_cost: float = 1.0
    physics_plugins: tuple[str, ...] = ()

@dataclass
class ModuleOutcome:
    module_key: str
    status: str
    payload: dict[str, Any] = field(default_factory=dict)
    provenance: dict[str, Any] = field(default_factory=dict)
    units: dict[str, str] = field(default_factory=dict)
    uncertainty: dict[str, Any] = field(default_factory=dict)
    validation_status: str = "pending"
    warnings: list[str] = field(default_factory=list)

class HashChainLedger:
    """Append-only JSONL audit log. A hash chain makes edits detectable."""
    def __init__(self, path: str | Path | None = None):
        self.path = Path(path) if path else None
        self.events: list[dict[str, Any]] = []
        self.head = "0" * 64
        if self.path and self.path.exists():
            for line in self.path.read_text(encoding="utf-8").splitlines():
                if not line.strip(): continue
                event = json.loads(line)
                body = {k:v for k,v in event.items() if k != "hash"}
                if body.get("previous_hash") != self.head: raise ValueError("Audit chain predecessor mismatch")
                digest = sha256(json.dumps(body,sort_keys=True,separators=(",",":"),ensure_ascii=False).encode()).hexdigest()
                if digest != event.get("hash"): raise ValueError("Audit chain integrity failure")
                self.events.append(event); self.head = digest
    def append(self, kind: str, payload: dict[str, Any]) -> dict[str, Any]:
        body={"sequence":len(self.events)+1,"kind":kind,"payload":payload,"previous_hash":self.head}
        digest=sha256(json.dumps(body,sort_keys=True,separators=(",",":"),ensure_ascii=False).encode()).hexdigest()
        event={**body,"hash":digest}
        if self.path:
            self.path.parent.mkdir(parents=True,exist_ok=True)
            with self.path.open("a",encoding="utf-8") as f: f.write(json.dumps(event,sort_keys=True,ensure_ascii=False)+"\n")
        self.events.append(event); self.head=digest
        return event

class FederatedKnowledgeGraph:
    def __init__(self, document: dict[str, Any]):
        self.document=document
        self.nodes={n["id"]:n for n in document.get("nodes",[])}
        if len(self.nodes)!=len(document.get("nodes",[])): raise ValueError("Duplicate knowledge graph node")
        self.edges=list(document.get("edges",[]))
        for edge in self.edges:
            if edge.get("from") not in self.nodes or edge.get("to") not in self.nodes:
                raise ValueError("Knowledge graph edge references unknown node")
            if not edge.get("relation"): raise ValueError("Knowledge graph relation is required")
    def related(self, node_id: str, relation: str | None = None) -> list[dict[str, Any]]:
        if node_id not in self.nodes: raise KeyError(node_id)
        ids={e["to"] if e["from"]==node_id else e["from"] for e in self.edges
             if (e["from"]==node_id or e["to"]==node_id) and (relation is None or e["relation"]==relation)}
        return [self.nodes[k] for k in sorted(ids)]
    def validate_provenance(self, record: dict[str, Any]) -> None:
        p=record.get("provenance")
        if not isinstance(p,dict) or not p.get("source_refs"): raise ValueError("Knowledge facts require provenance.source_refs")
        if not record.get("source_site") or record["source_site"] not in {"main","rd","risk","mhrp","sde","qc","cee","fractal"}:
            raise ValueError("Unknown source_site")
        if not isinstance(record.get("units"),dict): raise ValueError("Knowledge facts require explicit units (use 'dimensionless' or 'not_applicable' where justified)")
        if not record.get("method"): raise ValueError("Knowledge facts require method metadata")

class FederatedModuleRegistry:
    def __init__(self, document: dict[str, Any]):
        self.document=document
        self.sites={s["id"]:s for s in document.get("sites",[])}
        if len(self.sites)!=len(document.get("sites",[])): raise ValueError("Duplicate site IDs")
        self.modules={}
        self.module_contracts=document.get("module_contracts",{})
        allowed_physics={item["id"] for item in document.get("learning",{}).get("physics_plugins",[])}
        for site in document["sites"]:
            for module_id in site["modules"]:
                key=f'{site["id"]}:{module_id}'
                if key in self.modules: raise ValueError("Duplicate module key")
                contract=self.module_contracts.get(key)
                if not isinstance(contract,dict): raise ValueError(f"Missing module learning contract: {key}")
                plugins=tuple(contract.get("physics",[]))
                unknown=set(plugins)-allowed_physics
                if unknown: raise ValueError(f"Unknown physics plugins for {key}: {sorted(unknown)}")
                self.modules[key]=Module(key,site["id"],module_id,physics_plugins=plugins)
        for parent,child in ((s["parent"],s["id"]) for s in document["sites"] if s.get("parent")):
            if parent not in self.sites: raise ValueError(f"Unknown parent site: {parent}")
        self.dependencies={key:set() for key in self.modules}
        for source,target in document.get("dependencies",[]):
            if source not in self.modules or target not in self.modules: raise ValueError(f"Unknown dependency: {source}->{target}")
            self.dependencies[target].add(source)
        self._topological(list(self.modules))
        self.transfers=list(document.get("transfers",[]))
        for t in self.transfers:
            if t.get("from") not in self.sites or t.get("to") not in self.sites: raise ValueError("Unknown transfer site")
            if not t.get("relation") or not t.get("data_class"): raise ValueError("Transfers must be typed and classified")
    @staticmethod
    def _topological(keys: Iterable[str], dependencies: dict[str,set[str]] | None = None) -> list[str]:
        deps=dependencies or {k:set() for k in keys}
        remaining=set(keys); result=[]
        while remaining:
            ready=sorted(k for k in remaining if deps.get(k,set()).isdisjoint(remaining))
            if not ready: raise ValueError("Module dependency cycle detected")
            result.extend(ready); remaining.difference_update(ready)
        return result
    def execution_order(self) -> list[str]:
        return self._topological(self.modules,self.dependencies)
    def transfer_allowed(self, source: str, target: str, data_class: str) -> bool:
        return any(t["from"]==source and t["to"]==target and t["data_class"]==data_class for t in self.transfers)

class AdaptiveScheduler:
    """Priority-aware topological scheduler; dependencies always dominate score."""
    def __init__(self, modules: dict[str, Module]): self.modules=modules
    @staticmethod
    def score(module: Module) -> float:
        values=(module.criticality,module.expected_impact,module.uncertainty,module.freshness,module.compute_cost)
        if any(not math.isfinite(float(v)) for v in values): raise ValueError("Scheduler inputs must be finite")
        if module.criticality<0 or module.expected_impact<0 or not 0<=module.uncertainty<=1 or not 0<=module.freshness<=1 or module.compute_cost<=0:
            raise ValueError("Invalid scheduler priority attributes")
        return module.criticality*module.expected_impact*(0.25+module.uncertainty)*(0.25+module.freshness)/module.compute_cost
    def schedule(self, dependencies: dict[str,set[str]]) -> list[dict[str, Any]]:
        remaining=set(self.modules); done=set(); ordered=[]
        while remaining:
            ready=[k for k in remaining if dependencies.get(k,set()).issubset(done)]
            if not ready: raise ValueError("Scheduler dependency cycle or missing dependency")
            ready.sort(key=lambda k:(-self.score(self.modules[k]),k))
            for key in ready:
                ordered.append({"module_key":key,"priority_score":self.score(self.modules[key])})
                done.add(key); remaining.remove(key)
        return ordered

class StatisticalEnsemble:
    """Exponentiated-gradient model weighting; only independently verified feedback."""
    def __init__(self, model_ids: Iterable[str], learning_rate: float=0.25):
        ids=tuple(model_ids)
        if not ids or len(ids)!=len(set(ids)): raise ValueError("Model IDs must be unique and non-empty")
        if not math.isfinite(learning_rate) or learning_rate<=0: raise ValueError("learning_rate must be positive")
        self.weights={k:1/len(ids) for k in ids}; self.learning_rate=learning_rate; self.updates=0
    def update(self, losses: dict[str,float], *, verified: bool, same_task: bool, compatible_units: bool) -> dict[str,float]:
        if not verified: raise PermissionError("Unverified feedback cannot update the ensemble")
        if not same_task or not compatible_units: raise ValueError("Cross-module feedback requires task and unit compatibility")
        if set(losses)!=set(self.weights): raise ValueError("Provide loss for each registered model")
        clean={k:float(v) for k,v in losses.items()}
        if any(not math.isfinite(v) or v<0 for v in clean.values()): raise ValueError("Losses must be finite and non-negative")
        logits={k:math.log(max(w,1e-300))-self.learning_rate*clean[k] for k,w in self.weights.items()}
        peak=max(logits.values()); raw={k:math.exp(v-peak) for k,v in logits.items()}; total=sum(raw.values())
        self.weights={k:v/total for k,v in raw.items()}; self.updates+=1
        return dict(self.weights)

class PhysicsResidualGate:
    def evaluate(self, residuals: dict[str,float], tolerances: dict[str,float]) -> dict[str,Any]:
        if not tolerances: raise ValueError("At least one physical residual tolerance is required")
        missing=sorted(set(tolerances)-set(residuals)); checks={}
        if missing: return {"passed":False,"status":"incomplete","missing":missing,"checks":{}}
        for name,tol in tolerances.items():
            value=float(residuals[name]); limit=float(tol)
            checks[name]={"residual":value,"tolerance":limit,"passed":math.isfinite(value) and math.isfinite(limit) and limit>=0 and abs(value)<=limit}
        passed=all(v["passed"] for v in checks.values())
        return {"passed":passed,"status":"passed" if passed else "failed","missing":[],"checks":checks}

class ModelGovernance:
    STATES={"draft","candidate","validated","approved","deprecated"}
    def __init__(self): self.models={}
    def register(self, model: dict[str,Any]) -> None:
        mid=model.get("model_id")
        if not isinstance(mid,str) or not mid.strip(): raise ValueError("model_id is required")
        if mid in self.models: raise ValueError("model_id already registered")
        if model.get("status","draft") not in self.STATES: raise ValueError("Unknown model status")
        self.models[mid]={**model,"status":"candidate"}
    def promote(self, model_id: str, target: str, evidence: dict[str,Any], *, human_approved: bool=False) -> dict[str,Any]:
        if target not in self.STATES: raise ValueError("Unknown target model state")
        model=self.models[model_id]
        if target=="validated":
            if model.get("status")!="candidate": raise ValueError("Only candidate models can enter validation")
            required=("train_data_hash","validation_data_hash","metrics","calibration_passed","leakage_check_passed","independent_validation_passed","reproducibility_record","model_card_url","artifact_sha256")
            missing=[k for k in required if not evidence.get(k)]
            if missing: raise ValueError("Validation evidence missing: "+", ".join(missing))
            digest=lambda value: isinstance(value,str) and len(value)==64 and all(ch in "0123456789abcdefABCDEF" for ch in value)
            if not digest(evidence["train_data_hash"]) or not digest(evidence["validation_data_hash"]) or not digest(evidence["artifact_sha256"]):
                raise ValueError("Dataset and artifact identifiers must be SHA-256 digests")
            if evidence["train_data_hash"]==evidence["validation_data_hash"]: raise ValueError("Training and validation data hashes must differ")
            if not isinstance(evidence["metrics"],dict) or not evidence["metrics"]: raise ValueError("Validation metrics must be a non-empty object")
            if not str(evidence["model_card_url"]).startswith("https://"): raise ValueError("Model card must use HTTPS")
            if evidence.get("physics_model") and evidence.get("physics_residuals_passed") is not True: raise ValueError("Physics residual validation is required")
        elif target=="approved":
            if model.get("status")!="validated" or not human_approved or len(str(evidence.get("approver","")).strip())<2:
                raise PermissionError("Approval requires a validated model, named approver and explicit human approval")
        elif target=="deprecated":
            if model.get("status") not in {"approved","validated","candidate"}: raise ValueError("Invalid deprecation transition")
        elif target=="candidate" and model.get("status") not in {"draft","candidate"}: raise ValueError("Cannot downgrade to candidate through promotion")
        else:
            if target=="draft": raise ValueError("Model lifecycle cannot move backwards to draft")
        model["status"]=target; model["governance_evidence"]=dict(evidence)
        return dict(model)

class SingularCognitiveCore:
    def __init__(self, registry: FederatedModuleRegistry, graph: FederatedKnowledgeGraph,
                 ledger: HashChainLedger | None=None):
        self.registry,self.graph=registry,graph
        self.ledger=ledger or HashChainLedger()
        self.scheduler=AdaptiveScheduler(registry.modules)
        self.statistical=StatisticalEnsemble(["statistical-baseline","physics-informed-hybrid","domain-specialist"])
        self.physics=PhysicsResidualGate()
        self.governance=ModelGovernance()
        self.physics_feedback: dict[str,FeedbackController]={}
        self.shared_memory={"verified_knowledge":[],"feedback":[],"decisions":[]}
        self.ledger.append("core_initialized",{"sites":sorted(registry.sites),"modules":len(registry.modules),"graph_nodes":len(graph.nodes)})
    def schedule(self, priorities: dict[str,dict[str,float]] | None=None) -> list[dict[str,Any]]:
        if priorities:
            allowed={"criticality","expected_impact","uncertainty","freshness","compute_cost"}
            for key,values in priorities.items():
                if key not in self.registry.modules: raise KeyError(key)
                if not isinstance(values,dict) or set(values)-allowed:
                    raise ValueError("Scheduler may update priority attributes only: "+", ".join(sorted(allowed)))
                current=self.registry.modules[key]
                self.registry.modules[key]=Module(**{**asdict(current),**values})
            self.scheduler=AdaptiveScheduler(self.registry.modules)
        plan=self.scheduler.schedule(self.registry.dependencies)
        self.ledger.append("execution_plan_created",{"plan":plan})
        return plan
    def add_knowledge(self, record: dict[str,Any], *, verified: bool) -> None:
        self.graph.validate_provenance(record)
        if not verified: raise PermissionError("Unverified facts cannot enter shared trusted knowledge")
        item=dict(record); item["verification_status"]="verified"
        self.shared_memory["verified_knowledge"].append(item)
        self.ledger.append("knowledge_verified",item)
    def transfer(self, record: dict[str,Any], target_site: str) -> dict[str,Any]:
        source=record.get("source_site"); data_class=record.get("data_class")
        if not self.registry.transfer_allowed(source,target_site,data_class):
            raise PermissionError("No matching typed transfer permission")
        required=next(t["requirements"] for t in self.registry.transfers if t["from"]==source and t["to"]==target_site and t["data_class"]==data_class)
        missing=[k for k in required if record.get(k) is None]
        if missing: raise ValueError("Transfer record missing required fields: "+", ".join(missing))
        result={**record,"target_site":target_site,"transfer_status":"accepted-for-domain-review"}
        self.ledger.append("typed_knowledge_transfer",result)
        return result
    def learn(self, feedback: dict[str,Any], *, verified: bool, same_task: bool, compatible_units: bool) -> dict[str,float]:
        weights=self.statistical.update(feedback["model_losses"],verified=verified,same_task=same_task,compatible_units=compatible_units)
        item={"feedback":feedback,"weights":weights,"verification_status":"verified"}
        self.shared_memory["feedback"].append(item); self.ledger.append("verified_learning_feedback",item)
        return weights
    def evaluate_physics(self, module_key: str, plugin_id: str, residuals: dict[str,float], tolerances: dict[str,float]) -> dict[str,Any]:
        module=self.registry.modules.get(module_key)
        if module is None: raise KeyError(module_key)
        if plugin_id not in module.physics_plugins:
            raise PermissionError(f"Physics plugin {plugin_id} is not registered for {module_key}")
        result=self.physics.evaluate(residuals,tolerances)
        result.update({"module_key":module_key,"physics_plugin":plugin_id})
        self.ledger.append("physics_gate_evaluated",result)
        return result
    def evaluate_regression(self, y_true: Iterable[float], y_pred: Iterable[float], *, module_key: str) -> dict[str,Any]:
        if module_key not in self.registry.modules: raise KeyError(module_key)
        metrics=statistical_regression_metrics(list(y_true),list(y_pred))
        result={"module_key":module_key,"metrics":metrics}
        self.ledger.append("statistical_metrics_evaluated",result)
        return result

    def evaluate_uncertainty(self, y_true: Iterable[float], mean: Iterable[float], variance: Iterable[float],
                             lower: Iterable[float], upper: Iterable[float], calibration_residuals: Iterable[float],
                             *, module_key: str, alpha: float=0.1) -> dict[str,Any]:
        if module_key not in self.registry.modules: raise KeyError(module_key)
        actual, predicted, var = list(y_true), list(mean), list(variance)
        result={"module_key":module_key,
                "gaussian_nll":statistical_gaussian_nll(actual,predicted,var),
                "interval":statistical_interval_coverage(actual,list(lower),list(upper)),
                "conformal_radius":statistical_conformal_radius(list(calibration_residuals),alpha)}
        self.ledger.append("uncertainty_calibration_evaluated",result)
        return result

    def assert_no_data_leakage(self, train_ids: Iterable[str], evaluation_ids: Iterable[str]) -> None:
        statistical_assert_disjoint_ids(list(train_ids),list(evaluation_ids))

    def update_physics_loss_weights(self, module_key: str, plugin_id: str, losses: dict[str,float],
                                    *, verified: bool) -> dict[str,float]:
        module=self.registry.modules.get(module_key)
        if module is None: raise KeyError(module_key)
        if plugin_id not in module.physics_plugins:
            raise PermissionError(f"Physics plugin {plugin_id} is not registered for {module_key}")
        if not verified: raise PermissionError("PINN loss reweighting requires independently verified feedback")
        controller=self.physics_feedback.setdefault(module_key,FeedbackController())
        weights=controller.update(losses)
        self.ledger.append("physics_loss_weights_updated",{"module_key":module_key,"plugin_id":plugin_id,"weights":weights,"verified":True})
        return weights

    @staticmethod
    def residual_sampling_plan(residuals: Iterable[float], *, power: float=1.0, uniform_fraction: float=0.1) -> list[float]:
        return residual_sampling_probabilities(list(residuals),power,uniform_fraction)

    def run_cycle(self, handlers: dict[str,Callable[[dict[str,Any]],ModuleOutcome]], priorities=None) -> dict[str,Any]:
        plan=self.schedule(priorities); results={}
        context={"registry":self.registry,"graph":self.graph,"memory":self.shared_memory,"results":results}
        for item in plan:
            key=item["module_key"]; handler=handlers.get(key)
            if handler is None:
                outcome=ModuleOutcome(key,"blocked_no_handler",warnings=["Specialist adapter is not connected"])
            else:
                outcome=handler(context)
                if not isinstance(outcome,ModuleOutcome) or outcome.module_key!=key: raise TypeError("Handler returned an invalid module outcome")
            results[key]=asdict(outcome); self.ledger.append("module_outcome",results[key])
        report={"plan":plan,"results":results,"connected_modules":sum(v["status"]=="completed" for v in results.values()),
                "registered_modules":len(self.registry.modules),"operational_decision":"screening-only"}
        self.ledger.append("cycle_completed",report); return report

def load_core(root: str | Path | None=None, ledger_path: str | Path | None=None) -> SingularCognitiveCore:
    base=Path(root) if root else Path(__file__).resolve().parents[1]
    registry=json.loads((base/"data/singular-cognitive-registry.json").read_text(encoding="utf-8"))
    graph=json.loads((base/"data/knowledge-graph.json").read_text(encoding="utf-8"))
    return SingularCognitiveCore(FederatedModuleRegistry(registry),FederatedKnowledgeGraph(graph),HashChainLedger(ledger_path))
