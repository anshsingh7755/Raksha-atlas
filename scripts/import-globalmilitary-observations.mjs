import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import pg from "pg";

const { Pool } = pg;
const root = process.cwd();
const apply = process.argv.includes("--apply");
const file = path.join(root, "server/globalmilitary-india-aircraft.json");
const data = JSON.parse(await fs.readFile(file, "utf8"));
const records = data.aircraft ?? [];
const ids = new Set();
const duplicates = [];
for (const row of records) {
  if (!row.id || ids.has(row.id)) duplicates.push(row.id ?? "(missing id)");
  ids.add(row.id);
}
if (duplicates.length) throw new Error("Duplicate/missing observation IDs: " + duplicates.join(", "));
const report = {
  mode: apply ? "apply" : "dry-run",
  source: data.source?.url,
  inputRows: records.length,
  uniqueRows: ids.size,
  operators: [...new Set(records.map((row) => row.operator))],
  nullActiveCounts: records.filter((row) => row.activeCount == null).length,
  note: "Source observations are stored separately; this importer never updates inventory_items."
};
if (!apply) {
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  process.exit(0);
}
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required with --apply");
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined
});
try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS equipment_source_observations (
      id TEXT PRIMARY KEY, source_id TEXT NOT NULL, source_url TEXT NOT NULL,
      operator TEXT NOT NULL, category TEXT NOT NULL, platform TEXT NOT NULL,
      origin TEXT, model_year INTEGER,
      active_count INTEGER CHECK (active_count IS NULL OR active_count >= 0),
      year_over_year_change INTEGER,
      ordered_count INTEGER CHECK (ordered_count IS NULL OR ordered_count >= 0),
      count_unit TEXT NOT NULL DEFAULT 'units', source_updated_at DATE,
      source_snapshot_as_of DATE, captured_at DATE NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'third_party_reference',
      confidence TEXT NOT NULL DEFAULT 'unassessed', raw_record JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query("CREATE INDEX IF NOT EXISTS equipment_source_observations_platform_idx ON equipment_source_observations (platform, operator)");
  await pool.query("CREATE INDEX IF NOT EXISTS equipment_source_observations_source_idx ON equipment_source_observations (source_id, source_snapshot_as_of DESC)");
  await pool.query("CREATE INDEX IF NOT EXISTS equipment_source_observations_operator_idx ON equipment_source_observations (operator, category)");
  await pool.query("BEGIN");
  for (const row of records) {
    await pool.query(`
      INSERT INTO equipment_source_observations
      (id,source_id,source_url,operator,category,platform,origin,model_year,
       active_count,year_over_year_change,ordered_count,count_unit,source_updated_at,
       source_snapshot_as_of,captured_at,verification_status,confidence,raw_record)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::date,$14::date,$15::date,$16,$17,$18::jsonb)
      ON CONFLICT (id) DO UPDATE SET
        source_id=EXCLUDED.source_id,source_url=EXCLUDED.source_url,
        operator=EXCLUDED.operator,category=EXCLUDED.category,platform=EXCLUDED.platform,
        origin=EXCLUDED.origin,model_year=EXCLUDED.model_year,active_count=EXCLUDED.active_count,
        year_over_year_change=EXCLUDED.year_over_year_change,ordered_count=EXCLUDED.ordered_count,
        count_unit=EXCLUDED.count_unit,source_updated_at=EXCLUDED.source_updated_at,
        source_snapshot_as_of=EXCLUDED.source_snapshot_as_of,captured_at=EXCLUDED.captured_at,
        verification_status=EXCLUDED.verification_status,confidence=EXCLUDED.confidence,
        raw_record=EXCLUDED.raw_record,updated_at=NOW()
    `, [
      row.id,row.sourceId,row.sourceUrl,row.operator,row.category,row.platform,row.origin,
      row.modelYear,row.activeCount,row.yearOverYearChange,row.orderedCount,row.countUnit,
      data.source.updatedAt,data.source.inventoryBaselineDate,row.capturedAt,
      row.verificationStatus,row.confidence,JSON.stringify(row)
    ]);
  }
  await pool.query("COMMIT");
  report.imported = records.length;
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
} catch (error) {
  await pool.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  await pool.end();
}
