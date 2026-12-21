import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import pg from "pg";
import { pathToFileURL } from "node:url";

const { Pool } = pg;
const root = process.cwd();

const SERVICE_IDS = {
  Army: "army",
  "Air Force": "air-force",
  Navy: "navy",
  Space: "space",
  "Joint / Tri-service": "joint",
  "Coast Guard": "coast-guard",
};
const CATEGORY_ALIASES = {
  "Air Force|Fighter aircraft": "air-force-fighter-aircraft",
  "Air Force|Trainer aircraft": "air-force-trainer-aircraft",
  "Navy|Corvettes": "navy-corvettes",
  "Navy|Destroyers": "navy-destroyers",
  "Army|Tanks": "army-main-battle-tanks",
  "Army|Artillery": "army-artillery-systems",
};
const LIFECYCLE = new Set([
  "in_service", "ordered", "under_induction", "under_production",
  "under_development", "proposed", "retired", "unknown",
]);

const slug = (value) => String(value ?? "")
  .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function resolveSource(url, sources) {
  if (!url) return null;
  let requested;
  try { requested = new URL(url); } catch { return null; }
  const normalizeHost = (value) => value.hostname.toLowerCase().replace(/^www\\./, "");
  const exact = sources.filter((source) => source.url === url);
  if (exact.length === 1) return exact[0];

  const hostMatches = sources.filter((source) => {
    try {
      const candidate = new URL(source.url);
      return normalizeHost(candidate) === normalizeHost(requested);
    } catch { return false; }
  });
  if (hostMatches.length === 1) return hostMatches[0];

  // When a claim links to a specific article but the registry stores only
  // the publisher homepage, use that homepage only if it is unique.
  const roots = hostMatches.filter((source) => {
    try {
      const candidate = new URL(source.url);
      return candidate.pathname === "/" && !candidate.search && !candidate.hash;
    } catch { return false; }
  });
  return roots.length === 1 ? roots[0] : null;
}

export function buildPlan(platforms, sources, categories) {
  const categoryIds = new Set(categories.map((category) => category.id));
  const rows = [];
  const issues = [];
  const seen = new Set();

  for (const [index, record] of platforms.entries()) {
    const serviceId = SERVICE_IDS[record.service];
    const platformId = `platform-${slug(record.service)}-${slug(record.className)}`;
    const variantId = record.id || `variant-${slug(record.service)}-${slug(record.className)}`;
    const categoryId = CATEGORY_ALIASES[`${record.service}|${record.category}`]
      || [...categoryIds].find((id) => id === `${slug(serviceId)}-${slug(record.category)}`)
      || null;
    const source = resolveSource(record.sourceUrl, sources);
    const duplicateKey = platformId;
    const rowIssues = [];

    if (!serviceId) rowIssues.push(`Unknown service: ${record.service}`);
    if (!record.className || !record.platform) rowIssues.push("Missing className or platform description");
    if (!categoryId || !categoryIds.has(categoryId)) rowIssues.push(`No category mapping: ${record.service} / ${record.category}`);
    if (!source) rowIssues.push(`Source URL does not resolve to exactly one registered source: ${record.sourceUrl || "(missing)"}`);
    if (!LIFECYCLE.has(record.status)) rowIssues.push(`Unsupported lifecycle status: ${record.status}`);
    if (seen.has(duplicateKey)) rowIssues.push(`Duplicate normalized platform/variant key: ${duplicateKey}`);
    seen.add(duplicateKey);

    const supportingSources = (record.supportingSourceUrls ?? []).map((url) => ({
      url, source: resolveSource(url, sources),
    }));
    for (const supporting of supportingSources) {
      if (!supporting.source) rowIssues.push(`Supporting source URL is ambiguous or unregistered: ${supporting.url}`);
    }

    const verification = source?.official
      ? "verified"
      : source?.defaultStatus === "reported" ? "reported" : "unverified";
    const confidence = verification === "verified" ? "high"
      : verification === "reported" ? "medium" : "unknown";
    const quantity = Number.isInteger(record.count) && record.count >= 0 ? record.count : null;
    const lifecycleEvent = record.status === "in_service" ? "active_operational"
      : record.status === "ordered" ? "ordered"
      : record.status === "retired" ? "retired"
      : record.status === "under_production" ? "under_production"
      : record.status === "under_development" ? "under_development"
      : record.status === "proposed" ? "proposed"
      : null;

    const row = {
      index, sourceRecordId: record.id ?? null, platformId, variantId, serviceId,
      categoryId, canonicalName: record.className, variantName: record.className,
      manufacturer: null, originCountry: record.origin ?? null,
      platformClass: record.platform, lifecycleStatus: record.status,
      inductedYear: Number.isInteger(record.inductedYear) ? record.inductedYear : null,
      role: record.role ?? null, quantity, lifecycleEvent,
      sourceId: source?.id ?? null, sourceUrl: record.sourceUrl ?? null,
      verification, confidence, supportingSources: supportingSources.map((item) => ({
        sourceId: item.source.id, url: item.url,
      })),
      issues: rowIssues,
    };
    rows.push(row);
    for (const issue of rowIssues) issues.push({ record: record.className || index, issue });
  }

  return {
    inputRecords: platforms.length,
    readyRecords: rows.filter((row) => row.issues.length === 0).length,
    blockedRecords: rows.filter((row) => row.issues.length > 0).length,
    platformCount: new Set(rows.map((row) => row.platformId)).size,
    variantCount: rows.length,
    quantityEvents: rows.filter((row) => row.quantity !== null && row.lifecycleEvent).length,
    rows,
    issues,
  };
}

async function applyPlan(pool, plan) {
  if (plan.blockedRecords) {
    throw new Error(`Refusing --apply: ${plan.blockedRecords} records have unresolved mappings. Fix the report first.`);
  }
  const client = await pool.connect();
  let inserted = 0;
  try {
    await client.query("BEGIN");
    for (const row of plan.rows) {
      await client.query(
        `INSERT INTO equipment_platforms
          (id, canonical_name, origin_country, platform_class, description)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (id) DO UPDATE SET
          canonical_name=EXCLUDED.canonical_name,
          origin_country=EXCLUDED.origin_country,
          platform_class=EXCLUDED.platform_class,
          description=EXCLUDED.description,
          updated_at=NOW()`,
        [row.platformId, row.canonicalName, row.originCountry, row.platformClass, row.role],
      );
      await client.query(
        `INSERT INTO equipment_variants
          (id, platform_id, variant_name, category_id, service_id, lifecycle_status,
           first_induction_or_commissioned, capability_profile, data_limitations)
         VALUES ($1,$2,$3,$4,$5,$6,$7::date,$8::jsonb,$9)
         ON CONFLICT (id) DO UPDATE SET
          platform_id=EXCLUDED.platform_id, variant_name=EXCLUDED.variant_name,
          category_id=EXCLUDED.category_id, service_id=EXCLUDED.service_id,
          lifecycle_status=EXCLUDED.lifecycle_status,
          first_induction_or_commissioned=EXCLUDED.first_induction_or_commissioned,
          capability_profile=EXCLUDED.capability_profile,
          data_limitations=EXCLUDED.data_limitations, updated_at=NOW()`,
        [row.variantId, row.platformId, row.variantName, row.categoryId, row.serviceId,
          row.lifecycleStatus, null,
          JSON.stringify({ role: row.role, sourceRecordId: row.sourceRecordId, inductedYear: row.inductedYear }),
          "Counts are source-reported class-level figures; no readiness or deployment inference."],
      );

      const claimValue = {
        quantity: row.quantity, lifecycleStatus: row.lifecycleStatus,
        originCountry: row.originCountry, platformClass: row.platformClass,
        sourceUrl: row.sourceUrl, supportingSources: row.supportingSources,
      };
      const signature = JSON.stringify(claimValue);
      await client.query(
        `INSERT INTO defence_evidence
          (source_id, record_type, record_id, claim_key, claim_signature, claim_value,
           verification_status, confidence, analyst_note)
         VALUES ($1,'equipment_variant',$2,'platform_register', $3,$4::jsonb,$5,$6,$7)
         ON CONFLICT (source_id,record_type,record_id,claim_key,claim_signature) DO NOTHING`,
        [row.sourceId, row.variantId, signature, JSON.stringify(claimValue),
          row.verification, row.confidence, "Imported from server/platform-register.json; source claims remain attributable."],
      );
      const evidence = await client.query(
        `SELECT id FROM defence_evidence
         WHERE source_id=$1 AND record_type='equipment_variant' AND record_id=$2
           AND claim_key='platform_register' AND claim_signature=$3`,
        [row.sourceId, row.variantId, signature],
      );

      if (row.quantity !== null && row.lifecycleEvent) {
        await client.query(
          `INSERT INTO inventory_ledger_events
            (id, variant_id, service_id, event_type, quantity, as_of_date,
             verification_status, source_evidence_id, notes)
           VALUES ($1,$2,$3,$4,$5,NULL,$6,$7,$8)
           ON CONFLICT (id) DO UPDATE SET quantity=EXCLUDED.quantity,
            event_type=EXCLUDED.event_type, verification_status=EXCLUDED.verification_status,
            source_evidence_id=EXCLUDED.source_evidence_id, notes=EXCLUDED.notes`,
          [`register-${row.variantId}`, row.variantId, row.serviceId, row.lifecycleEvent,
            row.quantity, row.verification, evidence.rows[0]?.id ?? null,
            "Source-register quantity only; not an availability, readiness or deployed-strength figure."],
        );
      }
      inserted += 1;
    }
    await client.query("COMMIT");
    return { committed: true, processed: inserted };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  const apply = process.argv.includes("--apply");
  const [platforms, sources] = await Promise.all([
    fs.readFile(path.join(root, "server/platform-register.json"), "utf8").then(JSON.parse),
    fs.readFile(path.join(root, "server/sources.json"), "utf8").then(JSON.parse),
  ]);
  let categories;
  if (apply) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required with --apply");
    const pool = new Pool({ connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined });
    try {
      const result = await pool.query("SELECT id FROM equipment_categories");
      categories = result.rows;
      const plan = buildPlan(platforms, sources, categories);
      process.stdout.write(JSON.stringify({ mode: "apply-preflight", ...plan, rows: plan.rows.map(({ issues, ...row }) => ({ ...row, issues })) }, null, 2) + "\n");
      const sourceIds = [...new Set(plan.rows.map((row) => row.sourceId).filter(Boolean))];
      const dbSources = await pool.query("SELECT id FROM sources WHERE id = ANY($1::text[])", [sourceIds]);
      const dbSourceIds = new Set(dbSources.rows.map((row) => row.id));
      for (const row of plan.rows) {
        if (row.sourceId && !dbSourceIds.has(row.sourceId)) row.issues.push("Source missing from database: " + row.sourceId);
      }
      plan.blockedRecords = plan.rows.filter((row) => row.issues.length > 0).length;
      plan.readyRecords = plan.rows.length - plan.blockedRecords;
      plan.issues = plan.rows.flatMap((row) => row.issues.map((issue) => ({ record: row.canonicalName, issue })));
      const applied = await applyPlan(pool, plan);
      process.stdout.write(JSON.stringify({ mode: "apply", ...applied }, null, 2) + "\n");
    } finally { await pool.end(); }
    return;
  }

  const migration = await fs.readFile(path.join(root, "backend/src/main/resources/db/migration/V5__defence_intelligence_model.sql"), "utf8");
  categories = [...migration.matchAll(/'([a-z0-9-]+)','(?:army|air-force|navy|joint|space|coast-guard)','[^']+','[^']+'/g)]
    .map((match) => ({ id: match[1] }));
  const plan = buildPlan(platforms, sources, categories);
  process.stdout.write(JSON.stringify({
    mode: "dry-run",
    ...plan,
    rows: plan.rows.map(({ issues, ...row }) => ({ ...row, issues })),
  }, null, 2) + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
