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
