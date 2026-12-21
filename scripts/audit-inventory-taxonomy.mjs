import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const registerPath = path.join(root, "server/inventory.json");

export function classifyInventoryRecord(record) {
  const category = String(record.category ?? "").toLowerCase();
  const platform = String(record.platform ?? "").toLowerCase();
  const text = category + " " + platform;
  if (/command \/ capability|capability/.test(text)) return "capability_or_non_platform";
  if (/procurement|development|programme|upgrade|overhaul|moderni[sz]ation/.test(text)) return "procurement_or_modernisation";
  if (/satellite|spacecraft/.test(text)) return "space_asset";
  if (/missile|torpedo|mine|munition|rocket|weapon|gunshot|small arm|fire-control/.test(text)) return "weapon_or_missile_system";
  if (/radar|surveillance|reconnaissance|electronic intelligence|electronic warfare|counter-uas|communications|sensor|sight/.test(text)) return "sensor_or_electronics";
  if (/aircraft|fighter|helicopter|uav|ucav|rpas|remotely piloted|pseudo-satellite/.test(text)) return "aviation_or_uncrewed";
  if (/submarine|destroyer|frigate|corvette|carrier|ship|vessel|craft|torpedo|naval/.test(text)) return "naval_platform";
  if (/tank|armou?red|ifv|artillery|howitzer|vehicle|mortar|bridging|mobility|launcher/.test(text)) return "land_platform_or_vehicle";
  if (/equipment|simulator|infrastructure|power generation|propulsion|diving support/.test(text)) return "support_equipment";
  return "manual_classification_review";
}

export function buildInventoryTaxonomyAudit(records) {
  const groups = new Map();
  const serviceGroups = new Map();
  const reviewRows = [];
  for (const record of records) {
    const group = classifyInventoryRecord(record);
    const categoryKey = String(record.category ?? "(missing)");
    const serviceKey = String(record.service ?? "(missing)");
    const key = serviceKey + " :: " + categoryKey;
    groups.set(key, (groups.get(key) ?? 0) + 1);
    const serviceGroupKey = serviceKey + " :: " + group;
    serviceGroups.set(serviceGroupKey, (serviceGroups.get(serviceGroupKey) ?? 0) + 1);
    if (group === "manual_classification_review" || group === "capability_or_non_platform" || group === "procurement_or_modernisation") {
      reviewRows.push({
        id: record.id,
        service: record.service,
        category: record.category,
        platform: record.platform,
        quantityStatus: record.quantityStatus ?? null,
        proposedGroup: group,
        reason: group === "manual_classification_review"
          ? "No deterministic category rule matched; manual taxonomy decision required."
          : group === "capability_or_non_platform"
            ? "Record may describe a capability rather than a physical equipment inventory item."
            : "Record describes a procurement or modernisation activity; keep it separate from current holdings."
      });
    }
  }
  const groupCounts = {};
  for (const [key, count] of serviceGroups) groupCounts[key] = count;
  const categoryCounts = {};
  for (const [key, count] of groups) categoryCounts[key] = count;
  return {
    generatedAt: new Date().toISOString(),
    mode: "read_only_audit",
    totalRecords: records.length,
    distinctServiceCategoryPairs: groups.size,
    categoryCounts,
    serviceGroupCounts: groupCounts,
    reviewRows,
    policy: [
      "This report does not rewrite source records or assign canonical database category IDs.",
      "Procurement, development, upgrade and overhaul records must not be counted as current operational holdings.",
      "Capability records and uncertain categories require human review before taxonomy migration.",
      "Classification is a review aid, not a source verification or quantity validation."
    ]
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const records = JSON.parse(fs.readFileSync(registerPath, "utf8"));
  const report = buildInventoryTaxonomyAudit(records);
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
}
