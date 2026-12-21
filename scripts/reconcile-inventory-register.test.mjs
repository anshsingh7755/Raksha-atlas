import test from "node:test";
import assert from "node:assert/strict";
import { buildReconciliation } from "./reconcile-inventory-register.mjs";

const platform = [{
  id: "kamorta-register", service: "Navy", className: "Kamorta class",
}];

test("matches only exact normalized service and platform names", () => {
  const report = buildReconciliation([{
    id: "kamorta-inventory", service: "Navy", platform: "Kamorta",
    quantity: 4, quantityStatus: "in_service", confidence: "medium",
    verificationStatus: "reported", sourceId: "source-a",
  }], platform);
  assert.equal(report.exactMatches, 1);
  assert.equal(report.rows[0].matchedRegisterId, "kamorta-register");
  assert.equal(report.rows[0].quantity, 4);
  assert.equal(report.rows[0].verificationStatus, "reported");
});

test("keeps unmatched records for review and does not fuzzy-match", () => {
  const report = buildReconciliation([{
    id: "fighter-a", service: "Air Force", platform: "Su-30 MKI",
    quantity: null, quantityStatus: "in_service", sourceId: "source-b",
  }], platform);
  assert.equal(report.unmatched, 1);
  assert.equal(report.rows[0].matchedRegisterId, null);
  assert.equal(report.rows[0].quantity, null);
});

test("flags duplicate inventory IDs and preserves service-level breakdown", () => {
  const record = {
    id: "duplicate", service: "Army", platform: "Unlisted platform",
    quantity: 0, quantityStatus: "ordered", sourceId: "source-c",
  };
  const report = buildReconciliation([record, record], platform);
  assert.equal(report.recordsWithIssues, 1);
  assert.ok(report.rows[1].issues.includes("duplicate_inventory_id"));
  assert.equal(report.byService.Army.total, 2);
});

test("does not silently resolve ambiguous platform register keys", () => {
  const duplicates = [
    { service: "Navy", className: "Kamorta class", id: "one" },
    { service: "Navy", className: "Kamorta class", id: "two" },
  ];
  const report = buildReconciliation([{
    id: "kamorta", service: "Navy", platform: "Kamorta",
    quantity: 4, sourceId: "source-a",
  }], duplicates);
  assert.equal(report.ambiguous, 1);
  assert.equal(report.rows[0].matchedRegisterId, null);
});

test("normalizes INS prefixes and class suffixes without collapsing model variants", () => {
  const register = [
    { id: "visakhapatnam", service: "Navy", className: "Visakhapatnam class" },
    { id: "tejas-mk1a", service: "Air Force", className: "Tejas Mk1A" },
  ];
  const report = buildReconciliation([
    { id: "ship", service: "Navy", platform: "INS Visakhapatnam", sourceId: "s1" },
    { id: "fighter", service: "Air Force", platform: "Tejas Mk1A", sourceId: "s2" },
  ], register);
  assert.equal(report.exactMatches, 1);
  assert.equal(report.individualToClassCandidates, 1);
  assert.equal(report.rows[0].matchStatus, "individual_to_class_candidate");
  assert.equal(report.rows[0].matchedRegisterId, null);
  assert.equal(report.rows[0].candidateRegisterId, "visakhapatnam");
  assert.equal(report.rows[1].matchedRegisterId, "tejas-mk1a");
});

test("flags quantity and lifecycle conflicts without overwriting either register", () => {
  const report = buildReconciliation([{
    id: "m777", service: "Army", platform: "M777",
    quantity: 145, quantityStatus: "in_service", sourceId: "s3",
  }], [{
    id: "m777-register", service: "Army", className: "M777",
    count: 145, status: "ordered",
  }]);
  assert.equal(report.exactMatches, 1);
  assert.ok(report.rows[0].issues.includes("lifecycle_conflict"));
  assert.ok(!report.rows[0].issues.includes("quantity_conflict"));
  assert.equal(report.rows[0].quantityStatus, "in_service");
});

test("flags quantity disagreement while retaining the candidate register ID", () => {
  const report = buildReconciliation([{
    id: "ship-class", service: "Navy", platform: "Kamorta",
    quantity: 3, quantityStatus: "in_service", sourceId: "s4",
  }], [{ id: "kamorta-register", service: "Navy", className: "Kamorta class", count: 4, status: "in_service" }]);
  assert.ok(report.rows[0].issues.includes("quantity_conflict"));
  assert.equal(report.rows[0].matchedRegisterId, "kamorta-register");
  assert.equal(report.rows[0].quantity, 3);
});
