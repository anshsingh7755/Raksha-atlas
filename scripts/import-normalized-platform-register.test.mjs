import test from "node:test";
import assert from "node:assert/strict";
import { buildPlan } from "./import-normalized-platform-register.mjs";

const categories = [
  { id: "navy-corvettes" },
  { id: "air-force-fighter-aircraft" },
];
const sources = [
  { id: "navy-official", url: "https://navy.example/", official: true, defaultStatus: "official" },
  { id: "air-force-reference", url: "https://reference.example/aircraft", official: false, defaultStatus: "reported" },
];

test("maps service, category, source and lifecycle without converting unknown quantities to zero", () => {
  const plan = buildPlan([
    {
      id: "kamorta-class", service: "Navy", category: "Corvettes",
      className: "Kamorta class", platform: "ASW corvette", status: "in_service",
      count: null, sourceUrl: "https://navy.example/ships/kamorta",
    },
    {
      id: "fighter-example", service: "Air Force", category: "Fighter aircraft",
      className: "Example fighter", platform: "Multirole fighter", status: "ordered",
      count: 12, sourceUrl: "https://reference.example/aircraft",
    },
  ], sources, categories);

  assert.equal(plan.inputRecords, 2);
  assert.equal(plan.readyRecords, 2);
  assert.equal(plan.blockedRecords, 0);
  assert.equal(plan.rows[0].serviceId, "navy");
  assert.equal(plan.rows[0].categoryId, "navy-corvettes");
  assert.equal(plan.rows[0].quantity, null);
  assert.equal(plan.rows[0].lifecycleEvent, "active_operational");
  assert.equal(plan.rows[1].lifecycleEvent, "ordered");
  assert.equal(plan.rows[1].quantity, 12);
  assert.equal(plan.quantityEvents, 1);
});

test("blocks ambiguous sources and unmapped categories instead of guessing", () => {
  const plan = buildPlan([{
    service: "Army", category: "Unmapped category",
    className: "Unknown system", platform: "Unknown", status: "in_service",
    count: 4, sourceUrl: "https://unregistered.example/source",
  }], sources, categories);

  assert.equal(plan.blockedRecords, 1);
  assert.ok(plan.rows[0].issues.some((issue) => issue.includes("No category mapping")));
  assert.ok(plan.rows[0].issues.some((issue) => issue.includes("does not resolve")));
});

test("rejects duplicate normalized platform records", () => {
  const base = {
    service: "Navy", category: "Corvettes", className: "Kamorta class",
    platform: "ASW corvette", status: "in_service",
    sourceUrl: "https://navy.example/ships/kamorta",
  };
  const plan = buildPlan([{ ...base, id: "one" }, { ...base, id: "two" }], sources, categories);
  assert.equal(plan.blockedRecords, 1);
  assert.ok(plan.rows[1].issues.some((issue) => issue.includes("Duplicate normalized")));
});
