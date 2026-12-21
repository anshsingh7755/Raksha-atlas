-- Raksha Atlas public defence data model: canonical platforms, variants, evidence and lifecycle accounting.
-- Additive only: preserves the active JSON-backed application and existing inventory/base records.
-- Apply through the approved migration runner after checking the target DB's migration history and backup.

CREATE TABLE IF NOT EXISTS defence_services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  short_name TEXT NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS equipment_categories (
  id TEXT PRIMARY KEY,
  service_id TEXT REFERENCES defence_services(id),
  parent_id TEXT REFERENCES equipment_categories(id),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  description TEXT
);

CREATE TABLE IF NOT EXISTS equipment_platforms (
  id TEXT PRIMARY KEY,
  canonical_name TEXT NOT NULL,
  manufacturer TEXT,
  origin_country TEXT,
  platform_class TEXT NOT NULL,
  development_agency TEXT,
  description TEXT,
  media JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS equipment_variants (
  id TEXT PRIMARY KEY,
  platform_id TEXT NOT NULL REFERENCES equipment_platforms(id) ON DELETE CASCADE,
  variant_name TEXT NOT NULL,
  category_id TEXT REFERENCES equipment_categories(id),
  service_id TEXT REFERENCES defence_services(id),
  lifecycle_status TEXT NOT NULL CHECK (lifecycle_status IN (
    'in_service','ordered','under_induction','under_production','under_development',
    'proposed','retired','unknown'
  )),
  first_flight_or_commissioned DATE,
  specifications JSONB NOT NULL DEFAULT '{}'::jsonb,
  capability_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  data_limitations TEXT,
  UNIQUE(platform_id, variant_name, service_id)
);

CREATE TABLE IF NOT EXISTS defence_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  publisher_type TEXT NOT NULL DEFAULT 'secondary',
  publisher TEXT,
  reliability_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(url)
);

CREATE TABLE IF NOT EXISTS defence_evidence (
  id BIGSERIAL PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES defence_sources(id),
  record_type TEXT NOT NULL,
  record_id TEXT NOT NULL,
  claim_key TEXT NOT NULL,
  claim_value JSONB NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN (
    'verified','reported','estimated','disputed','unverified','withdrawn'
  )),
  confidence TEXT NOT NULL DEFAULT 'unknown' CHECK (confidence IN ('high','medium','low','unknown')),
  source_published_at DATE,
  collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_verified_at DATE,
  analyst_note TEXT,
  UNIQUE(source_id, record_type, record_id, claim_key, claim_value)
);

CREATE TABLE IF NOT EXISTS inventory_ledger_events (
  id TEXT PRIMARY KEY,
  variant_id TEXT NOT NULL REFERENCES equipment_variants(id),
  service_id TEXT NOT NULL REFERENCES defence_services(id),
  event_type TEXT NOT NULL CHECK (event_type IN (
    'active_operational','delivered','ordered','pending_delivery','under_production',
    'under_development','proposed','retired','loss','transfer_in','transfer_out'
  )),
  quantity INTEGER CHECK (quantity IS NULL OR quantity >= 0),
  quantity_is_lower_bound BOOLEAN NOT NULL DEFAULT FALSE,
  as_of_date DATE,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN (
    'verified','reported','estimated','disputed','unverified'
  )),
  source_evidence_id BIGINT REFERENCES defence_evidence(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS defence_programmes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id TEXT REFERENCES equipment_categories(id),
  lead_agency TEXT,
  developer TEXT,
  service_id TEXT REFERENCES defence_services(id),
  lifecycle_status TEXT NOT NULL DEFAULT 'unknown',
  summary TEXT,
  target_date DATE,
  target_date_type TEXT CHECK (target_date_type IN ('official_target','reported_target','analyst_estimate')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS programme_milestones (
  id TEXT PRIMARY KEY,
  programme_id TEXT NOT NULL REFERENCES defence_programmes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  milestone_date DATE,
  date_type TEXT NOT NULL DEFAULT 'actual' CHECK (date_type IN ('actual','official_target','reported_target','estimate')),
  status TEXT NOT NULL DEFAULT 'reported',
  evidence_id BIGINT REFERENCES defence_evidence(id),
  notes TEXT
);

CREATE TABLE IF NOT EXISTS defence_engines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  developer TEXT,
  engine_class TEXT,
  lifecycle_status TEXT NOT NULL DEFAULT 'unknown',
  dry_thrust TEXT,
  afterburning_thrust TEXT,
  intended_applications JSONB NOT NULL DEFAULT '[]'::jsonb,
  technical_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS defence_installations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  service_id TEXT REFERENCES defence_services(id),
  installation_type TEXT NOT NULL,
  city TEXT,
  region TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  command_reference TEXT,
  public_role TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  confidence TEXT NOT NULL DEFAULT 'unknown',
  public_location_precision TEXT NOT NULL DEFAULT 'city_only'
    CHECK (public_location_precision IN ('city_only','region_only','not_mapped')),
  data_limitations TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS defence_installation_evidence (
  installation_id TEXT NOT NULL REFERENCES defence_installations(id) ON DELETE CASCADE,
  evidence_id BIGINT NOT NULL REFERENCES defence_evidence(id) ON DELETE CASCADE,
  PRIMARY KEY (installation_id, evidence_id)
);

CREATE INDEX IF NOT EXISTS equipment_variants_service_category_idx
  ON equipment_variants(service_id, category_id, lifecycle_status);
CREATE INDEX IF NOT EXISTS inventory_ledger_variant_event_date_idx
  ON inventory_ledger_events(variant_id, event_type, as_of_date DESC);
CREATE INDEX IF NOT EXISTS defence_evidence_record_idx
  ON defence_evidence(record_type, record_id, verification_status);
CREATE INDEX IF NOT EXISTS programme_milestones_programme_date_idx
  ON programme_milestones(programme_id, milestone_date);
CREATE INDEX IF NOT EXISTS defence_installations_service_type_idx
  ON defence_installations(service_id, installation_type);

INSERT INTO defence_services(id,name,short_name) VALUES
  ('army','Indian Army','IA'),
  ('air-force','Indian Air Force','IAF'),
  ('navy','Indian Navy','IN'),
  ('joint','Joint / Tri-service','JOINT'),
  ('coast-guard','Indian Coast Guard','ICG'),
  ('space','Space / Strategic','SPACE')
ON CONFLICT (id) DO NOTHING;

-- Idempotency and data-accounting rules:
-- 1) Never sum event types across lifecycle states as a single inventory total.
-- 2) Active totals use active_operational only; delivered, ordered and projected are separate.
-- 3) Evidence rows preserve competing claims; do not overwrite a conflicting source claim.
-- 4) Installation coordinates and unit-level dispositions are intentionally not represented.
