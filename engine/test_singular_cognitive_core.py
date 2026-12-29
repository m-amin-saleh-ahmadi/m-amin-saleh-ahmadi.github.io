import json, tempfile, unittest
from pathlib import Path
from engine.singular_cognitive_core import (
    AdaptiveScheduler, FederatedKnowledgeGraph, FederatedModuleRegistry,
    HashChainLedger, ModelGovernance, Module, ModuleOutcome, PhysicsResidualGate,
    SingularCognitiveCore, StatisticalEnsemble, load_core
)

ROOT=Path(__file__).resolve().parents[1]

class SingularCognitiveCoreTests(unittest.TestCase):
    def setUp(self): self.core=load_core(ROOT)

    def test_registry_covers_specialist_nodes_and_sde_is_child_of_mhrp(self):
        r=self.core.registry
        self.assertEqual(set(r.sites),{"main","rd","risk","mhrp","sde","qc","cee","fractal"})
        self.assertEqual(r.sites["sde"]["parent"],"mhrp")
        self.assertGreaterEqual(len(r.modules),30)

    def test_module_contracts_route_only_registered_physics_plugins(self):
        qc=self.core.registry.modules["qc:corrosion-diffusion"]
        sde=self.core.registry.modules["sde:performance-response"]
        self.assertIn("fick_diffusion_1d",qc.physics_plugins)
        self.assertIn("elasticity_1d",sde.physics_plugins)
        self.assertEqual(self.core.registry.modules["cee:adaptive-exam"].physics_plugins,())

    def test_physics_gate_is_scoped_to_module_plugin(self):
        with self.assertRaises(PermissionError):
            self.core.evaluate_physics("cee:adaptive-exam","shallow_water_2d",{"mass":.01},{"mass":.1})
        result=self.core.evaluate_physics("rd:hydrology-flood","shallow_water_2d",{"mass":.01},{"mass":.1})
        self.assertTrue(result["passed"])
        self.assertEqual(result["module_key"],"rd:hydrology-flood")

    def test_dependency_graph_is_acyclic_and_scheduler_respects_dependencies(self):
        plan=self.core.schedule()
        positions={item["module_key"]:i for i,item in enumerate(plan)}
        for target, sources in self.core.registry.dependencies.items():
            for source in sources: self.assertLess(positions[source],positions[target])
        self.assertEqual(len(plan),len(self.core.registry.modules))

    def test_scheduler_rejects_non_priority_mutations(self):
        with self.assertRaises(ValueError):
            self.core.schedule({"qc:corrosion-diffusion":{"physics_plugins":[]}})
        with self.assertRaises(ValueError):
            self.core.schedule({"qc:corrosion-diffusion":{"uncertainty":1.5}})

    def test_scheduler_uses_priority_only_among_ready_nodes(self):
        modules={"a":Module("a","main","a",criticality=1),"b":Module("b","main","b",criticality=8)}
        schedule=AdaptiveScheduler(modules).schedule({"a":set(),"b":set()})
        self.assertEqual(schedule[0]["module_key"],"b")

    def test_knowledge_graph_has_typed_valid_edges(self):
        self.assertIn("qc", [n["id"] for n in self.core.graph.related("risk")])
        with self.assertRaises(ValueError):
            self.core.graph.validate_provenance({"source_site":"qc","units":{},"method":"inspection"})

    def test_only_verified_knowledge_enters_shared_memory(self):
        record={"source_site":"qc","units":{"dft":"micrometre"},"method":"ISO 19840 inspection","provenance":{"source_refs":["urn:qc:procedure:19840"]},"data":{"mean_dft":410}}
        with self.assertRaises(PermissionError): self.core.add_knowledge(record,verified=False)
        self.core.add_knowledge(record,verified=True)
        self.assertEqual(len(self.core.shared_memory["verified_knowledge"]),1)

    def test_transfer_policy_blocks_raw_qc_data_to_cee(self):
        self.assertFalse(self.core.registry.transfer_allowed("qc","cee","project-raw-inspection"))
        self.assertTrue(self.core.registry.transfer_allowed("qc","cee","public-generic-methods-only"))

    def test_transfer_requires_typed_metadata(self):
        record={"source_site":"rd","data_class":"derived-results-only","provenance":{}}
        with self.assertRaises(ValueError): self.core.transfer(record,"mhrp")

    def test_cross_module_learning_requires_verification_task_and_units(self):
        ensemble=StatisticalEnsemble(["a","b"])
        with self.assertRaises(PermissionError): ensemble.update({"a":.1,"b":.8},verified=False,same_task=True,compatible_units=True)
        with self.assertRaises(ValueError): ensemble.update({"a":.1,"b":.8},verified=True,same_task=False,compatible_units=True)
        weights=ensemble.update({"a":.1,"b":.8},verified=True,same_task=True,compatible_units=True)
        self.assertGreater(weights["a"],weights["b"])
        self.assertAlmostEqual(sum(weights.values()),1)

    def test_physics_gate_fails_closed(self):
        gate=PhysicsResidualGate()
        self.assertFalse(gate.evaluate({"mass":.01},{"mass":.1})["passed"])
        self.assertFalse(gate.evaluate({},{"mass":.1})["passed"])
        self.assertTrue(gate.evaluate({"mass":.01},{"mass":.1})["passed"])

    def test_model_governance_requires_evidence_and_human_approval(self):
        gov=ModelGovernance(); gov.register({"model_id":"flood-pinn","framework":"pytorch"})
        with self.assertRaises(ValueError): gov.promote("flood-pinn","validated",{})
        evidence={"train_data_hash":"a"*64,"validation_data_hash":"b"*64,"metrics":{"rmse":.1},"calibration_passed":True,
                  "leakage_check_passed":True,"independent_validation_passed":True,"reproducibility_record":"commit:abc",
                  "model_card_url":"https://example.org/model-card","artifact_sha256":"c"*64,"physics_model":True,"physics_residuals_passed":True,"approver":"Independent engineering reviewer"}
        self.assertEqual(gov.promote("flood-pinn","validated",evidence)["status"],"validated")
        with self.assertRaises(PermissionError): gov.promote("flood-pinn","approved",evidence,human_approved=False)
        self.assertEqual(gov.promote("flood-pinn","approved",evidence,human_approved=True)["status"],"approved")

    def test_shared_statistical_learning_primitives_are_exposed(self):
        result=self.core.evaluate_regression([1,2,3],[1,2,4],module_key="risk:loss-and-uncertainty")
        self.assertAlmostEqual(result["metrics"]["rmse"],(1/3)**0.5)
        self.core.assert_no_data_leakage(["train-1"],["test-1"])
        with self.assertRaises(ValueError): self.core.assert_no_data_leakage(["same"],["same"])
        uncertainty=self.core.evaluate_uncertainty([1,2],[1,2],[.5,.5],[0,1],[2,3],[.1,.2,.3],module_key="risk:loss-and-uncertainty")
        self.assertIn("gaussian_nll",uncertainty)
        self.assertIn("conformal_radius",uncertainty)

    def test_verified_physics_feedback_reweights_only_eligible_pinn_losses(self):
        with self.assertRaises(PermissionError):
            self.core.update_physics_loss_weights("rd:hydrology-flood","shallow_water_2d",
                {"data":1.0,"continuity":2.0,"momentum":3.0},verified=False)
        with self.assertRaises(PermissionError):
            self.core.update_physics_loss_weights("cee:adaptive-exam","shallow_water_2d",
                {"data":1.0,"continuity":2.0},verified=True)
        weights=self.core.update_physics_loss_weights("rd:hydrology-flood","shallow_water_2d",
            {"data":1.0,"continuity":2.0,"momentum":3.0},verified=True)
        self.assertEqual(set(weights),{"data","continuity","momentum"})

    def test_residual_sampling_is_a_probability_distribution(self):
        probabilities=self.core.residual_sampling_plan([.1,1.0,2.0],uniform_fraction=.2)
        self.assertAlmostEqual(sum(probabilities),1.0)
        self.assertTrue(all(x>0 for x in probabilities))

    def test_hash_chain_detects_tampering(self):
        with tempfile.TemporaryDirectory() as folder:
            p=Path(folder)/"events.jsonl"; ledger=HashChainLedger(p); ledger.append("event",{"x":1})
            self.assertEqual(HashChainLedger(p).head,ledger.head)
            row=json.loads(p.read_text().splitlines()[0]); row["payload"]["x"]=2; p.write_text(json.dumps(row)+"\n")
            with self.assertRaises(ValueError): HashChainLedger(p)

    def test_cycle_outputs_remain_screening_only(self):
        report=self.core.run_cycle({})
        self.assertEqual(report["operational_decision"],"screening-only")
        self.assertEqual(report["connected_modules"],0)

if __name__=="__main__": unittest.main()
