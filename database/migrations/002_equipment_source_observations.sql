-- Source-attributed external equipment observations. Kept separate from canonical inventory.
CREATE TABLE IF NOT EXISTS equipment_source_observations (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  source_url TEXT NOT NULL,
  operator TEXT NOT NULL,
  category TEXT NOT NULL,
  platform TEXT NOT NULL,
  origin TEXT,
  model_year INTEGER,
  active_count INTEGER CHECK (active_count IS NULL OR active_count >= 0),
  year_over_year_change INTEGER,
  ordered_count INTEGER CHECK (ordered_count IS NULL OR ordered_count >= 0),
  count_unit TEXT NOT NULL DEFAULT 'units',
  source_updated_at DATE,
  source_snapshot_as_of DATE,
  captured_at DATE NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'third_party_reference',
  confidence TEXT NOT NULL DEFAULT 'unassessed',
  raw_record JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS equipment_source_observations_platform_idx
  ON equipment_source_observations (platform, operator);
CREATE INDEX IF NOT EXISTS equipment_source_observations_source_idx
  ON equipment_source_observations (source_id, source_snapshot_as_of DESC);
CREATE INDEX IF NOT EXISTS equipment_source_observations_operator_idx
  ON equipment_source_observations (operator, category);
