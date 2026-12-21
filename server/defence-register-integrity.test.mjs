import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
const rowsOf = (value) => Array.isArray(value) ? value : (Array.isArray(value?.records) ? value.records : (Array.isArray(value?.items) ? value.items : []));

function assertUniqueIds(records, label) {
  const ids = records.map((record) => record.id).filter(Boolean);
  assert.equal(ids.length, records.length, label + " must have an ID on every row");
  assert.equal(new Set(ids).size, ids.length, label + " must not contain duplicate IDs");
}

test("public defence registers have stable, unique row identifiers", () => {
  const registers = [
    ["server/inventory.json", rowsOf(readJson("server/inventory.json"))],
    ["server/equipment-catalog.json", rowsOf(readJson("server/equipment-catalog.json"))],
    ["server/programmes.json", rowsOf(readJson("server/programmes.json"))],
    ["server/sources.json", rowsOf(readJson("server/sources.json"))],
    ["server/bases.json", rowsOf(readJson("server/bases.json"))],
  ];
  for (const [name, rows] of registers) {
    assert.ok(rows.length > 0, name + " should contain records");
    assertUniqueIds(rows, name);
  }
});

test("base map points are explicitly approximate city references, never facility coordinates", () => {
  const register = readJson("server/bases.json");
  assert.match(register.coordinatePolicy, /approximate city-centre reference coordinates/i);
  assert.match(register.coordinatePolicy, /not the coordinates of an air station, naval base, runway, perimeter or facility/i);
  assert.equal(register.records.length, 18);

  const cityPositions = new Map();
  for (const base of register.records) {
    assert.equal(base.mapCoordinatePrecision, "city_approximate", base.id);
    assert.ok(Number.isFinite(base.mapLatitude) && base.mapLatitude >= 6 && base.mapLatitude <= 38, base.id + " latitude");
    assert.ok(Number.isFinite(base.mapLongitude) && base.mapLongitude >= 68 && base.mapLongitude <= 98, base.id + " longitude");
    const key = base.city.toLowerCase();
    const position = base.mapLatitude.toFixed(3) + ":" + base.mapLongitude.toFixed(3);
    if (cityPositions.has(key)) assert.equal(cityPositions.get(key), position, base.city + " must reuse its city marker");
    else cityPositions.set(key, position);
  }
});

test("Theatre Atlas layers use the base API and no longer embed profiles or procurement cards", () => {
  const atlas = fs.readFileSync(path.join(root, "src/components/TheatreAtlas.tsx"), "utf8");
  assert.match(atlas, /\/api\/bases/);
  assert.match(atlas, /Air Force bases/);
  assert.match(atlas, /Naval bases/);
  assert.doesNotMatch(atlas, /const platformProfiles\s*=/);
  assert.doesNotMatch(atlas, /theatre-procurement-panel/);
  assert.doesNotMatch(atlas, /platform-map-panel/);
});

test("naval and space procurement is presented in the Programmes section", () => {
  const programmes = fs.readFileSync(path.join(root, "src/features/programmes/ProgrammeDossierExplorer.tsx"), "utf8");
  assert.match(programmes, /future-procurement\?service=Navy/);
  assert.match(programmes, /future-procurement\?service=Space/);
  assert.match(programmes, /NAVAL \/ SPACE ACQUISITION PIPELINE/);
});

test("platform register never publishes an image flagged as mismatched", () => {
  const platforms = readJson("server/platform-register.json");
  const reviewed = platforms.filter((platform) => platform.imageReviewNote);
  assert.ok(reviewed.length >= 10, "known image mismatches should remain documented");
  for (const platform of reviewed) {
    assert.equal(platform.imageUrl, "", platform.className + " must not reuse a mismatched image");
    assert.match(platform.imageReviewNote, /prior image|image was/i);
  }
});

test("inventory directory exposes accessible grid/list and category collapse controls", () => {
  const catalogue = fs.readFileSync(path.join(root, "src/features/catalogue/DefenceCatalogue.tsx"), "utf8");
  assert.match(catalogue, /aria-label="Catalogue layout"/);
  assert.match(catalogue, /catalogue-card-list/);
  assert.match(catalogue, /aria-expanded=\{!collapsed\}/);
  assert.match(catalogue, /setSelectedItem\(item\)/);
  assert.match(catalogue, /platform-profile-modal/);
});


test("aircraft showcase uses distinct attributable programme imagery and opens a detailed profile", () => {
  const showcase = fs.readFileSync(path.join(root, "src/features/aircraft/AircraftShowcase.tsx"), "utf8");
  assert.match(showcase, /TejasMark1A\.jpg/);
  assert.match(showcase, /Tejas%20MKII\.jpg/);
  assert.match(showcase, /AMCA%20model%20at%20Aero%20India%202013\.jpg/);
  assert.match(showcase, /imageSourceUrl/);
  assert.match(showcase, /programmeSourceUrl/);
  assert.match(showcase, /role="dialog"/);
  assert.match(showcase, /aria-modal="true"/);
  assert.match(showcase, /setProfileOpen\(true\)/);
  assert.doesNotMatch(showcase, /raksha-aerospace-bg\.webp/);
});

test("equipment catalogue groups synonymous source categories into a canonical taxonomy and defaults to list view", () => {
  const catalogue = fs.readFileSync(path.join(root, "src/features/catalogue/DefenceCatalogue.tsx"), "utf8");
  assert.match(catalogue, /const canonicalCategory = \(raw: string\)/);
  for (const category of ["Combat aircraft","Support & surveillance aircraft","Helicopters","Uncrewed systems","Naval combatants","Submarines","Naval support & auxiliary","Land vehicles & armour","Artillery & fires","Weapons & munitions","Air defence, sensors & EW","Space systems"]) {
    assert.ok(catalogue.includes(category), "canonical group missing: " + category);
  }
  assert.match(catalogue, /useState<"grid" \| "list">\("list"\)/);
  assert.match(catalogue, /canonicalCategory\(item\.category\) === category/);
  assert.match(catalogue, /Promise\.allSettled\(/);
  assert.match(catalogue, /Source ID: \{selectedItem\.sourceId/);
});

test("Air Force aircraft register is source-driven and preserves lifecycle and evidence distinctions", () => {
  const register = fs.readFileSync(path.join(root, "src/features/aircraft/AircraftFleetRegister.tsx"), "utf8");
  const catalogue = fs.readFileSync(path.join(root, "src/features/catalogue/DefenceCatalogue.tsx"), "utf8");
  assert.match(register, /apiGet<\{items\?:AircraftRecord\[\]\}>\("\/api\/inventory\?service=Air%20Force"\)/);
  assert.match(register, /quantityStatus/);
  assert.match(register, /verificationStatus/);
  assert.match(register, /technicalProfile/);
  assert.match(register, /dataLimitations/);
  assert.match(register, /sourceUrl/);
  assert.match(register, /selected\.quantity \?\? "Not stated"/);
  assert.match(catalogue, /service === "Air Force" && mode === "inventory" && <AircraftFleetRegister \/>/);
});

test("Navy fleet register is sourced from the Navy inventory and exposes ship and submarine dossiers", () => {
  const register = fs.readFileSync(path.join(root, "src/features/navy/MaritimeFleetRegister.tsx"), "utf8");
  const catalogue = fs.readFileSync(path.join(root, "src/features/catalogue/DefenceCatalogue.tsx"), "utf8");
  assert.match(register, /apiGet<\{items\?:MaritimeRecord\[\]\}>\("\/api\/inventory\?service=Navy"\)/);
  assert.match(register, /carrier\|destroyer\|frigate\|corvette\|submarine/);
  assert.match(register, /technicalProfile/);
  assert.match(register, /verificationStatus/);
  assert.match(register, /sourceUrl/);
  assert.match(catalogue, /service === "Navy" && mode === "inventory" && <MaritimeFleetRegister \/>/);
});

test("Army equipment register is source-driven and exposes land-system dossiers", () => {
  const register = fs.readFileSync(path.join(root, "src/features/army/ArmyEquipmentRegister.tsx"), "utf8");
  const catalogue = fs.readFileSync(path.join(root, "src/features/catalogue/DefenceCatalogue.tsx"), "utf8");
  assert.match(register, /apiGet<\{items\?:ArmyRecord\[\]\}>\("\/api\/inventory\?service=Army"\)/);
  assert.match(register, /tank\|armou\?red\|infantry fighting/);
  assert.match(register, /artillery\|howitzer\|rocket\|missile/);
  assert.match(register, /air defence\|air defense\|radar/);
  assert.match(register, /technicalProfile/);
  assert.match(register, /verificationStatus/);
  assert.match(register, /dataLimitations/);
  assert.match(register, /sourceUrl/);
  assert.match(catalogue, /service === "Army" && mode === "inventory" && <ArmyEquipmentRegister \/>/);
});

test("Strategic systems register remains source-driven and distinguishes public lifecycle records", () => {
  const register = fs.readFileSync(path.join(root, "src/features/strategic/StrategicSystemsRegister.tsx"), "utf8");
  const catalogue = fs.readFileSync(path.join(root, "src/features/catalogue/DefenceCatalogue.tsx"), "utf8");
  assert.match(register, /apiGet<\{items\?:StrategicRecord\[\]\}>\("\/api\/inventory"\)/);
  assert.match(register, /ballistic missile\|cruise missile\|hypersonic/);
  assert.match(register, /verificationStatus/);
  assert.match(register, /dataLimitations/);
  assert.match(register, /sourceUrl/);
  assert.match(register, /nuclear role or current deployment/);
  assert.match(catalogue, /service === "All" && mode === "inventory" && <StrategicSystemsRegister \/>/);
});

test("Inventory quality audit documents source conflicts without silently merging records", () => {
  const audit = JSON.parse(fs.readFileSync(path.join(root, "server/inventory-quality-audit.json"), "utf8"));
  assert.equal(audit.summary.duplicateIds, 0);
  assert.equal(audit.summary.exactPlatformNameGroups, 4);
  assert.equal(audit.duplicateGroups.length, 4);
  assert.ok(audit.duplicateGroups.some(group => group.key === "tata-kestrel" && /Conflicting lifecycle/.test(group.classification)));
  assert.ok(audit.duplicateGroups.some(group => group.key === "mq9b-contract" && /excluded/.test(group.treatment)));
  assert.ok(audit.normalizationRules.some(rule => /Do not merge records solely/.test(rule)));
  assert.ok(audit.normalizationRules.some(rule => /Unknown values remain null/.test(rule)));
});

test("Primary-source submarine verification is linked to official source-register entries", () => {
  const inventory = JSON.parse(fs.readFileSync(path.join(root, "server/inventory.json"), "utf8"));
  const sources = JSON.parse(fs.readFileSync(path.join(root, "server/sources.json"), "utf8"));
  const audit = JSON.parse(fs.readFileSync(path.join(root, "server/inventory-quality-audit.json"), "utf8"));
  const verifiedIds = ["ins-kalvari","ins-khanderi","ins-karanj","ins-vela","ins-vagir","ins-vagsheer","ins-arighaat","ins-tushil"];
  for (const id of verifiedIds) {
    const record = inventory.find(item => item.id === id);
    assert.equal(record?.verificationStatus, "official");
    assert.ok(sources.some(source => source.id === record?.sourceId && source.official === true));
    assert.ok(record?.sourceUrl);
  }
  assert.equal(audit.primarySourceVerification.confirmedRecords.length, 8);
  assert.ok(audit.primarySourceVerification.notPromoted.includes("ins-aridhaman"));
});
