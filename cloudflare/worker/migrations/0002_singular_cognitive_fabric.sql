-- M.A.S.A. singular cognitive fabric: persistent, typed and auditable federation stores.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS cognitive_nodes (
  node_id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  module_id TEXT,
  node_type TEXT NOT NULL,
  label TEXT NOT NULL,
  repository TEXT,
  canonical_url TEXT,
  parent_node_id TEXT REFERENCES cognitive_nodes(node_id) ON DELETE SET NULL,
  contract_version TEXT NOT NULL DEFAULT '1.0.0',
  status TEXT NOT NULL DEFAULT 'registered' CHECK(status IN ('registered','active','paused','retired')),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_cognitive_nodes_site ON cognitive_nodes(site_id, status);

CREATE TABLE IF NOT EXISTS cognitive_edges (
  edge_id TEXT PRIMARY KEY,
  from_node_id TEXT NOT NULL REFERENCES cognitive_nodes(node_id) ON DELETE CASCADE,
  to_node_id TEXT NOT NULL REFERENCES cognitive_nodes(node_id) ON DELETE CASCADE,
  relation TEXT NOT NULL,
  data_class TEXT NOT NULL DEFAULT 'metadata-only',
  contract_version TEXT NOT NULL DEFAULT '1.0.0',
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(from_node_id,to_node_id,relation,data_class)
);
CREATE INDEX IF NOT EXISTS idx_cognitive_edges_from ON cognitive_edges(from_node_id,relation);
CREATE INDEX IF NOT EXISTS idx_cognitive_edges_to ON cognitive_edges(to_node_id,relation);

CREATE TABLE IF NOT EXISTS cognitive_events (
  event_id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  module_id TEXT,
  event_type TEXT NOT NULL,
  artifact_id TEXT,
  schema_version TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  provenance_json TEXT NOT NULL,
  validation_status TEXT NOT NULL DEFAULT 'pending' CHECK(validation_status IN ('pending','validated','rejected')),
  previous_hash TEXT NOT NULL,
  event_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(site_id,module_id,event_type,artifact_id,event_hash)
);
CREATE INDEX IF NOT EXISTS idx_cognitive_events_site ON cognitive_events(site_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cognitive_events_artifact ON cognitive_events(artifact_id,created_at DESC);

CREATE TABLE IF NOT EXISTS cognitive_models (
  model_id TEXT PRIMARY KEY,
  owner_site TEXT NOT NULL,
  domain TEXT NOT NULL,
  model_type TEXT NOT NULL,
  framework TEXT,
  version TEXT NOT NULL,
  lifecycle_status TEXT NOT NULL DEFAULT 'candidate' CHECK(lifecycle_status IN ('candidate','validated','approved','deprecated')),
  model_card_url TEXT,
  artifact_sha256 TEXT,
  metrics_json TEXT NOT NULL DEFAULT '{}',
  validation_json TEXT NOT NULL DEFAULT '{}',
  physics_constraints_json TEXT NOT NULL DEFAULT '{}',
  data_lineage_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_cognitive_models_owner ON cognitive_models(owner_site,lifecycle_status);

CREATE TABLE IF NOT EXISTS cognitive_feedback (
  feedback_id TEXT PRIMARY KEY,
  model_id TEXT NOT NULL REFERENCES cognitive_models(model_id) ON DELETE CASCADE,
  source_site TEXT NOT NULL,
  task_domain TEXT NOT NULL,
  metric_name TEXT NOT NULL,
  metric_value REAL NOT NULL,
  units TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK(verification_status IN ('pending','verified','rejected')),
  verifier TEXT,
  evidence_event_id TEXT REFERENCES cognitive_events(event_id) ON DELETE SET NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_cognitive_feedback_model ON cognitive_feedback(model_id,verification_status,created_at DESC);

CREATE TABLE IF NOT EXISTS cognitive_audit_log (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  actor_site TEXT,
  artifact_id TEXT,
  payload_json TEXT NOT NULL,
  previous_hash TEXT NOT NULL,
  event_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed canonical site and module identity; records are metadata only.
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main','main','site','MAIN','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/',NULL,'1.0.0','registered','{"role":"central-control-plane"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd','rd','site','RD','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','main','1.0.0','registered','{"role":"research-geospatial-physical-modelling"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk','risk','site','RISK','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','main','1.0.0','registered','{"role":"probabilistic-risk-decision-support"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp','mhrp','site','MHRP','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','main','1.0.0','registered','{"role":"multi-hazard-resilience-planning"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde','sde','site','SDE','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','mhrp','1.0.0','registered','{"role":"structural-engineering-child-module"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc','qc','site','QC','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','main','1.0.0','registered','{"role":"coatings-materials-inspection"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee','cee','site','CEE','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','main','1.0.0','registered','{"role":"civil-engineering-exam-learning"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('fractal','fractal','site','FRACTAL','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/Fractal/','main','1.0.0','registered','{"role":"recursive-systems-engineering"}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:fractal-orchestration','main','fractal-orchestration','specialist-module','fractal-orchestration','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:research-intelligence','main','research-intelligence','specialist-module','research-intelligence','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:geospatial-data-hub','main','geospatial-data-hub','specialist-module','geospatial-data-hub','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:systems-planning','main','systems-planning','specialist-module','systems-planning','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('main:federation-observability','main','federation-observability','specialist-module','federation-observability','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/','main','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:hydrology-flood','rd','hydrology-flood','specialist-module','hydrology-flood','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:geospatial-earth-observation','rd','geospatial-earth-observation','specialist-module','geospatial-earth-observation','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:site-investigation','rd','site-investigation','specialist-module','site-investigation','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:structural-material-response','rd','structural-material-response','specialist-module','structural-material-response','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('rd:research-reproducibility','rd','research-reproducibility','specialist-module','research-reproducibility','m-amin-saleh-ahmadi/R-D','https://m-amin-saleh-ahmadi.github.io/R-D/','rd','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:hazard-frequency','risk','hazard-frequency','specialist-module','hazard-frequency','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:fragility-vulnerability','risk','fragility-vulnerability','specialist-module','fragility-vulnerability','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:loss-and-uncertainty','risk','loss-and-uncertainty','specialist-module','loss-and-uncertainty','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:cascading-risk','risk','cascading-risk','specialist-module','cascading-risk','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('risk:mitigation-decision','risk','mitigation-decision','specialist-module','mitigation-decision','m-amin-saleh-ahmadi/Risk','https://m-amin-saleh-ahmadi.github.io/Risk/','risk','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:multi-hazard-synthesis','mhrp','multi-hazard-synthesis','specialist-module','multi-hazard-synthesis','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:resilience-pathways','mhrp','resilience-pathways','specialist-module','resilience-pathways','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:recovery-and-resource','mhrp','recovery-and-resource','specialist-module','recovery-and-resource','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:knowledge-intelligence','mhrp','knowledge-intelligence','specialist-module','knowledge-intelligence','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:structural-resilience-and-recovery','mhrp','structural-resilience-and-recovery','specialist-module','structural-resilience-and-recovery','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('mhrp:probabilistic-futures-and-decisions','mhrp','probabilistic-futures-and-decisions','specialist-module','probabilistic-futures-and-decisions','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/','mhrp','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:structural-performance','sde','structural-performance','specialist-module','structural-performance','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:structural-retrofit','sde','structural-retrofit','specialist-module','structural-retrofit','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('sde:structural-verification','sde','structural-verification','specialist-module','structural-verification','m-amin-saleh-ahmadi/MHRP','https://m-amin-saleh-ahmadi.github.io/MHRP/sde/','sde','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:coating-inspection','qc','coating-inspection','specialist-module','coating-inspection','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:corrosion-diffusion','qc','corrosion-diffusion','specialist-module','corrosion-diffusion','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:thermal-cure','qc','thermal-cure','specialist-module','thermal-cure','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:material-and-structural-response','qc','material-and-structural-response','specialist-module','material-and-structural-response','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('qc:abrasive-and-coating-selection','qc','abrasive-and-coating-selection','specialist-module','abrasive-and-coating-selection','m-amin-saleh-ahmadi/QC','https://m-amin-saleh-ahmadi.github.io/QC/','qc','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:adaptive-exam','cee','adaptive-exam','specialist-module','adaptive-exam','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:structural-analysis','cee','structural-analysis','specialist-module','structural-analysis','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:hydraulics','cee','hydraulics','specialist-module','hydraulics','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:geotechnical','cee','geotechnical','specialist-module','geotechnical','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('cee:construction-execution','cee','construction-execution','specialist-module','construction-execution','m-amin-saleh-ahmadi/CEE','https://m-amin-saleh-ahmadi.github.io/CEE/','cee','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('fractal:recursive-decomposition','fractal','recursive-decomposition','specialist-module','recursive-decomposition','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/Fractal/','fractal','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_nodes (node_id,site_id,module_id,node_type,label,repository,canonical_url,parent_node_id,contract_version,status,metadata_json) VALUES ('fractal:dependency-scheduling','fractal','dependency-scheduling','specialist-module','dependency-scheduling','m-amin-saleh-ahmadi/m-amin-saleh-ahmadi.github.io','https://m-amin-saleh-ahmadi.github.io/Fractal/','fractal','1.0.0','registered','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:rd','main','rd','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:risk','main','risk','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:mhrp','main','mhrp','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:mhrp:sde','mhrp','sde','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:qc','main','qc','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:cee','main','cee','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:owns:main:fractal','main','fractal','owns-child','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:main:fractal-orchestration:main:federation-observability','main:fractal-orchestration','main:federation-observability','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:rd:hydrology-flood:mhrp:multi-hazard-synthesis','rd:hydrology-flood','mhrp:multi-hazard-synthesis','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:rd:geospatial-earth-observation:mhrp:multi-hazard-synthesis','rd:geospatial-earth-observation','mhrp:multi-hazard-synthesis','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:hazard-frequency:risk:loss-and-uncertainty','risk:hazard-frequency','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:fragility-vulnerability:risk:loss-and-uncertainty','risk:fragility-vulnerability','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:loss-and-uncertainty:mhrp:probabilistic-futures-and-decisions','risk:loss-and-uncertainty','mhrp:probabilistic-futures-and-decisions','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:risk:cascading-risk:mhrp:multi-hazard-synthesis','risk:cascading-risk','mhrp:multi-hazard-synthesis','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:mhrp:multi-hazard-synthesis:mhrp:resilience-pathways','mhrp:multi-hazard-synthesis','mhrp:resilience-pathways','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:mhrp:structural-resilience-and-recovery:sde:structural-performance','mhrp:structural-resilience-and-recovery','sde:structural-performance','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:sde:structural-performance:sde:structural-verification','sde:structural-performance','sde:structural-verification','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:qc:corrosion-diffusion:risk:loss-and-uncertainty','qc:corrosion-diffusion','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:qc:coating-inspection:risk:loss-and-uncertainty','qc:coating-inspection','risk:loss-and-uncertainty','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:cee:structural-analysis:sde:structural-performance','cee:structural-analysis','sde:structural-performance','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:depends:fractal:recursive-decomposition:main:fractal-orchestration','fractal:recursive-decomposition','main:fractal-orchestration','execution-dependency','metadata-only','1.0.0','{}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:rd:mhrp:validated-hazard-evidence','rd','mhrp','validated-hazard-evidence','derived-results-only','1.0.0','{"requirements":["provenance","units","crs-or-explicit-null","uncertainty","validation_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:risk:mhrp:probabilistic-risk-and-loss','risk','mhrp','probabilistic-risk-and-loss','derived-results-only','1.0.0','{"requirements":["scenario_id","probability_basis","units","uncertainty","validation_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:mhrp:sde:structural-risk-and-performance-brief','mhrp','sde','structural-risk-and-performance-brief','project-scoped-authorized','1.0.0','{"requirements":["asset_id","hazard_context","performance_objectives","approval_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:sde:mhrp:verified-structural-option-and-residual-risk','sde','mhrp','verified-structural-option-and-residual-risk','project-scoped-authorized','1.0.0','{"requirements":["model_version","load_cases","units","verification_status","limitations"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:qc:risk:industrial-asset-integrity-indicators','qc','risk','industrial-asset-integrity-indicators','aggregated-deidentified-only','1.0.0','{"requirements":["inspection_method","units","calibration_status","sampling_scope","validation_status"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:qc:cee:generic-coatings-methodology','qc','cee','generic-coatings-methodology','public-generic-methods-only','1.0.0','{"requirements":["public_source","method_version","no-project-identifiers"]}');
INSERT OR IGNORE INTO cognitive_edges (edge_id,from_node_id,to_node_id,relation,data_class,contract_version,metadata_json) VALUES ('edge:transfer:cee:sde:educational-structural-method-reference','cee','sde','educational-structural-method-reference','public-educational-methods-only','1.0.0','{"requirements":["source_reference","edition","jurisdiction","not-project-design-approval"]}');
