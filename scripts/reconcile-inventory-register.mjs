import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const normalize = (value) => String(value ?? "")
  .normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "")
  .toLowerCase()
  .replace(/^ins\\s+/, "")
  .replace(/\\s+class$/, "")
  .replace(/[^a-z0-9]+/g, " ").trim().replace(/\\s+/g, " ");

const SERVICE_ALIASES = {
  "Army Aviation": "Army",
  "Navy aviation": "Navy",
  "Air Force": "Air Force",
  Army: "Army",
  Navy: "Navy",
};

export function buildReconciliation(inventory, platforms) {
  const registerByKey = new Map();
  for (const record of platforms) {
    const service = SERVICE_ALIASES[record.service] ?? record.service;
    const key = service + "|" + normalize(record.className);
    const list = registerByKey.get(key) ?? [];
    list.push(record);
    registerByKey.set(key, list);
  }

  const seenIds = new Set();
  const rows = inventory.map((record) => {
    const issues = [];
    if (!record.id) issues.push("missing_inventory_id");
    else if (seenIds.has(record.id)) issues.push("duplicate_inventory_id");
    if (record.id) seenIds.add(record.id);

    const service = SERVICE_ALIASES[record.service] ?? record.service;
    const key = service + "|" + normalize(record.platform);
    const candidates = registerByKey.get(key) ?? [];
    let matchStatus = "unmatched";
    let matchedRegisterId = null;
    if (candidates.length === 1) {
      matchStatus = "exact_normalized_name";
      matchedRegisterId = candidates[0].id ?? candidates[0].className;
    } else if (candidates.length > 1) {
      matchStatus = "ambiguous";
      issues.push("multiple_platform_register_candidates");
    }

    if (!record.sourceId && !record.sourceUrl) issues.push("missing_source_reference");
    if (record.quantity !== null && record.quantity !== undefined
      && (!Number.isInteger(record.quantity) || record.quantity < 0)) {
      issues.push("invalid_quantity");
    }

    return {
      inventoryId: record.id ?? null,
      service: record.service ?? null,
      platform: record.platform ?? null,
      normalizedKey: key,
      quantity: Number.isInteger(record.quantity) ? record.quantity : null,
      quantityStatus: record.quantityStatus ?? "unknown",
      confidence: record.confidence ?? "unknown",
      verificationStatus: record.verificationStatus ?? "unverified",
      sourceId: record.sourceId ?? null,
      asOfDate: record.asOfDate ?? null,
      matchStatus,
      matchedRegisterId,
      candidateCount: candidates.length,
      issues,
    };
  });

  const byService = {};
  for (const row of rows) {
    const key = row.service ?? "unknown";
    byService[key] ??= { total: 0, exactMatches: 0, unmatched: 0, ambiguous: 0, issues: 0 };
    byService[key].total += 1;
    if (row.matchStatus === "exact_normalized_name") byService[key].exactMatches += 1;
    if (row.matchStatus === "unmatched") byService[key].unmatched += 1;
    if (row.matchStatus === "ambiguous") byService[key].ambiguous += 1;
    if (row.issues.length) byService[key].issues += 1;
  }

  return {
    mode: "report_only",
    inventoryRecords: inventory.length,
    platformRegisterRecords: platforms.length,
    exactMatches: rows.filter((row) => row.matchStatus === "exact_normalized_name").length,
    unmatched: rows.filter((row) => row.matchStatus === "unmatched").length,
    ambiguous: rows.filter((row) => row.matchStatus === "ambiguous").length,
    recordsWithIssues: rows.filter((row) => row.issues.length).length,
    byService,
    rows,
    safeguards: [
      "No database connection or writes are performed.",
      "Only exact normalized service + platform/class names are matched.",
      "Unmatched and ambiguous records are retained for manual review.",
      "Quantities, lifecycle states, confidence and source references are preserved, not summed or upgraded.",
    ],
  };
}

async function main() {
  const [inventory, platforms] = await Promise.all([
    fs.readFile(path.join(root, "server/inventory.json"), "utf8").then(JSON.parse),
    fs.readFile(path.join(root, "server/platform-register.json"), "utf8").then(JSON.parse),
  ]);
  const report = buildReconciliation(inventory, platforms);
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
