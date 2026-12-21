import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildInventoryTaxonomyAudit, classifyInventoryRecord } from "./audit-inventory-taxonomy.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("separates physical platform groups from procurement and capability records", () => {
  assert.equal(classifyInventoryRecord({ category: "Fighter aircraft", platform: "Rafale" }), "aviation_or_uncrewed");
  assert.equal(classifyInventoryRecord({ category: "Destroyer", platform: "Visakhapatnam class" }), "naval_platform");
  assert.equal(classifyInventoryRecord({ category: "Main battle tank", platform: "Arjun" }), "land_platform_or_vehicle");
  assert.equal(classifyInventoryRecord({ category: "Fighter aircraft procurement", platform: "Future fighter acquisition" }), "procurement_or_modernisation");
  assert.equal(classifyInventoryRecord({ category: "Command / capability", platform: "Joint command" }), "capability_or_non_platform");
});

test("audit preserves every input row and never modifies the source register", () => {
  const file = path.join(root, "server/inventory.json");
  const before = fs.readFileSync(file, "utf8");
  const records = JSON.parse(before);
  const report = buildInventoryTaxonomyAudit(records);
  const after = fs.readFileSync(file, "utf8");
  assert.equal(after, before);
  assert.equal(report.mode, "read_only_audit");
  assert.equal(report.totalRecords, records.length);
  assert.equal(Object.values(report.categoryCounts).reduce((sum, n) => sum + n, 0), records.length);
  assert.ok(report.reviewRows.every((row) => row.id && row.reason));
  assert.ok(report.reviewRows.every((row) => row.proposedGroup !== "aviation_or_uncrewed"));
});

test("taxonomy audit flags records requiring human category decisions", () => {
  const report = buildInventoryTaxonomyAudit([
    { id: "cap-1", service: "Joint", category: "Command / capability", platform: "Command" },
    { id: "buy-1", service: "Air Force", category: "Fighter aircraft procurement", platform: "Future fighter" },
    { id: "odd-1", service: "Army", category: "Unmapped class", platform: "Unknown system" }
  ]);
  assert.equal(report.reviewRows.length, 3);
  assert.deepEqual(report.reviewRows.map((row) => row.proposedGroup), [
    "capability_or_non_platform", "procurement_or_modernisation", "manual_classification_review"
  ]);
});
