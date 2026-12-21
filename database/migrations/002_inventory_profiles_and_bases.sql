-- Expand the public inventory record without collapsing procurement into in-service totals.
ALTER TABLE inventory_items
  ADD COLUMN IF NOT EXISTS variant TEXT,
  ADD COLUMN IF NOT EXISTS manufacturer TEXT,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS image_attribution TEXT,
  ADD COLUMN IF NOT EXISTS technical_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS capability_summary TEXT,
  ADD COLUMN IF NOT EXISTS data_limitations TEXT,
  ADD COLUMN IF NOT EXISTS lifecycle_group TEXT,
  ADD COLUMN IF NOT EXISTS source_published_at DATE,
  ADD COLUMN IF NOT EXISTS last_verified_at DATE;

CREATE INDEX IF NOT EXISTS inventory_items_lifecycle_service_idx
  ON inventory_items (service, lifecycle_group, category);

-- Public station/command directory. Deliberately excludes coordinates, unit dispositions and readiness.
CREATE TABLE IF NOT EXISTS defence_bases (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  service TEXT NOT NULL CHECK (service IN ('Air Force','Navy','Army','Joint','Coast Guard')),
  city TEXT,
  state TEXT,
  role TEXT NOT NULL,
  command TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  confidence TEXT NOT NULL DEFAULT 'unknown',
  as_of_date DATE,
  data_limitations TEXT,
  record JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS defence_bases_service_city_idx ON defence_bases(service, city);

CREATE TABLE IF NOT EXISTS defence_base_sources (
  base_id TEXT NOT NULL REFERENCES defence_bases(id) ON DELETE CASCADE,
  source_url TEXT NOT NULL,
  source_name TEXT,
  source_published_at DATE,
  checked_at TIMESTAMPTZ,
  PRIMARY KEY (base_id, source_url)
);
