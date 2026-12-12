export type EquipmentCategory =
  | "Air defence & BMD"
  | "Artillery & rockets"
  | "Airborne platforms & sensors"
  | "Radars & ground sensors"
  | "Missiles"
  | "Networks & electronic warfare"
  | "Space surveillance"
  | "Counter-UAS & directed energy"
  | "Surface ships"
  | "Submarines"
  | "Naval aviation"
  | "Naval weapons & sensors"
  | "Naval support systems"
  | "Space systems";

export type RangeStatus =
  | "official-spec"
  | "reported-estimate"
  | "estimated"
  | "projected"
  | "visualization-proxy";

export type RangeType =
  | "detection"
  | "tracking"
  | "instrumented"
  | "sensor-coverage"
  | "combat-radius"
  | "mission-radius"
  | "ferry-range"
  | "operational-radius"
  | "engagement"
  | "firing"
  | "missile-range"
  | "network-proxy";

export type TheatreRangeRecord = {
  id: string;
  systemId: string;
  name: string;
  variant: string;
  category: EquipmentCategory;
  rangeType: RangeType;
  minKm: number;
  maxKm: number;
  evidence: RangeStatus;
  confidence: "high" | "medium" | "low";
  lifecycle: "operational" | "ordered" | "developmental" | "proposed" | "reported" | "reference";
  sourceName: string;
  sourceUrl: string;
  sourcePublicationDate: string;
  altitudeCeilingKm?: number;
  notes: string;
  mapVisual?: "range-envelope" | "point-only";
  rangeLabel?: string;
  details?: {
    service: string;
    inventoryCategory: string;
    quantity?: number | string;
    quantityStatus?: string;
    originCountry?: string;
    manufacturer?: string;
    role?: string;
    definition?: string;
    capabilitySummary?: string;
    dataLimitations?: string;
    verificationStatus?: string;
    sourceId?: string;
    technicalProfile?: Record<string, unknown>;
  };
};

type RangeRow = Omit<TheatreRangeRecord, "sourcePublicationDate"> & {
  sourcePublicationDate?: string;
};

const userEstimateNote =
  "Initial value supplied in the user brief; shown as an estimate pending independent source verification.";
const proxyNote =
  "Visualization-only proxy used because no dependable numeric range was established. It is not a capability specification.";

const wiki = (slug: string) => `https://en.wikipedia.org/wiki/${slug}`;

const airDefence: RangeRow[] = [
  { id: "s400-40n6", systemId: "s400", name: "S-400 Triumf", variant: "40N6", category: "Air defence & BMD", rangeType: "engagement", minKm: 400, maxKm: 400, evidence: "reported-estimate", confidence: "medium", lifecycle: "operational", sourceName: "Public reference · S-400 missile system", sourceUrl: wiki("S-400_missile_system"), notes: userEstimateNote },
  { id: "s400-48n6", systemId: "s400", name: "S-400 Triumf", variant: "48N6 family", category: "Air defence & BMD", rangeType: "engagement", minKm: 150, maxKm: 250, evidence: "reported-estimate", confidence: "medium", lifecycle: "operational", sourceName: "Public reference · S-400 missile system", sourceUrl: wiki("S-400_missile_system"), notes: "Variant and target dependent; upper and lower values are reported, not a guaranteed engagement envelope." },
  { id: "akash", systemId: "akash", name: "Akash", variant: "baseline", category: "Air defence & BMD", rangeType: "engagement", minKm: 25, maxKm: 30, evidence: "official-spec", confidence: "high", lifecycle: "operational", sourceName: "DRDO · Akash weapon system", sourceUrl: "https://www.drdo.gov.in/drdo/en/offerings/products/akash-weapon-system", sourcePublicationDate: "Not stated on linked product page", notes: "Published system reference; actual engagement depends on target and conditions." },
  { id: "akash-ng", systemId: "akash-ng", name: "Akash-NG", variant: "Next Generation", category: "Air defence & BMD", rangeType: "engagement", minKm: 70, maxKm: 80, evidence: "reported-estimate", confidence: "low", lifecycle: "developmental", sourceName: "Public reference · Akash-NG", sourceUrl: wiki("Akash-NG"), notes: userEstimateNote },
  { id: "qrsam", systemId: "qrsam", name: "QRSAM", variant: "Army", category: "Air defence & BMD", rangeType: "engagement", minKm: 5, maxKm: 30, evidence: "official-spec", confidence: "high", lifecycle: "ordered", sourceName: "DDPMoD · QRSAM", sourceUrl: "https://www.ddpmod.gov.in/en/resources/products/quick-reaction-surface-air-missile-qr-sam", sourcePublicationDate: "Not stated on linked product page", notes: "The linked Ministry product page gives 5–30 km; this corrects the narrower 25–30 km estimate in the request." },
  { id: "mrsam", systemId: "mrsam", name: "MRSAM", variant: "Army / Air Force family", category: "Air defence & BMD", rangeType: "engagement", minKm: 70, maxKm: 70, evidence: "official-spec", confidence: "high", lifecycle: "operational", sourceName: "BDL · MRSAM", sourceUrl: "https://bdl-india.in/MRSAM1", sourcePublicationDate: "Page updated 2025-01-23", notes: "BDL publishes a 70 km figure; variants and target conditions matter." },
  { id: "lrsam-barak8", systemId: "lrsam", name: "LRSAM / Barak-8", variant: "Naval / land family", category: "Air defence & BMD", rangeType: "engagement", minKm: 100, maxKm: 100, evidence: "reported-estimate", confidence: "medium", lifecycle: "operational", sourceName: "Public reference · Barak 8", sourceUrl: wiki("Barak_8"), notes: userEstimateNote },
  { id: "spyder", systemId: "spyder", name: "SPYDER", variant: "SR / MR family", category: "Air defence & BMD", rangeType: "engagement", minKm: 15, maxKm: 35, evidence: "reported-estimate", confidence: "medium", lifecycle: "operational", sourceName: "Public reference · SPYDER", sourceUrl: wiki("SPYDER"), notes: "Interceptor-dependent interval; values are not a single system-wide guaranteed range." },
  { id: "vshorads", systemId: "vshorads", name: "VSHORADS", variant: "Man-portable", category: "Air defence & BMD", rangeType: "engagement", minKm: 6, maxKm: 6, evidence: "reported-estimate", confidence: "low", lifecycle: "developmental", sourceName: "Public reference · VSHORADS", sourceUrl: wiki("VSHORADS"), notes: userEstimateNote },
  { id: "igla-s", systemId: "igla-s", name: "Igla-S", variant: "MANPADS", category: "Air defence & BMD", rangeType: "engagement", minKm: 5, maxKm: 6, evidence: "estimated", confidence: "low", lifecycle: "operational", sourceName: "Public reference · 9K38 Igla", sourceUrl: wiki("9K38_Igla"), notes: "Approximate public-reference value; missile and target conditions vary." },
  { id: "pechora", systemId: "pechora", name: "Pechora", variant: "S-125 family", category: "Air defence & BMD", rangeType: "engagement", minKm: 20, maxKm: 35, evidence: "reported-estimate", confidence: "low", lifecycle: "operational", sourceName: "Public reference · S-125 Neva/Pechora", sourceUrl: wiki("S-125_Neva/Pechora"), notes: "Variant and modernization dependent; public estimates differ." },
  { id: "kusha-m1", systemId: "kusha", name: "Project Kusha", variant: "M1 · planned estimate", category: "Air defence & BMD", rangeType: "engagement", minKm: 150, maxKm: 150, evidence: "projected", confidence: "low", lifecycle: "developmental", sourceName: "PIB · Kusha flight test", sourceUrl: "https://pib.gov.in/PressReleasePage.aspx?PRID=2288526&lang=1&reg=1", notes: "User-supplied planning estimate; not an officially published interceptor specification." },
  { id: "kusha-m2", systemId: "kusha", name: "Project Kusha", variant: "M2 · planned estimate", category: "Air defence & BMD", rangeType: "engagement", minKm: 250, maxKm: 250, evidence: "projected", confidence: "low", lifecycle: "developmental", sourceName: "PIB · Kusha flight test", sourceUrl: "https://pib.gov.in/PressReleasePage.aspx?PRID=2288526&lang=1&reg=1", notes: "User-supplied planning estimate; not an officially published interceptor specification." },
  { id: "kusha-m3", systemId: "kusha", name: "Project Kusha", variant: "M3 · planned estimate", category: "Air defence & BMD", rangeType: "engagement", minKm: 350, maxKm: 400, evidence: "projected", confidence: "low", lifecycle: "developmental", sourceName: "PIB · Kusha flight test", sourceUrl: "https://pib.gov.in/PressReleasePage.aspx?PRID=2288526&lang=1&reg=1", notes: "User-supplied planning estimate; not an officially published interceptor specification." },
  { id: "pad-bmd", systemId: "pad", name: "Prithvi Air Defence (PAD)", variant: "BMD interceptor", category: "Air defence & BMD", rangeType: "engagement", minKm: 80, maxKm: 80, evidence: "reported-estimate", confidence: "low", lifecycle: "developmental", sourceName: "Public reference · Indian Ballistic Missile Defence Programme", sourceUrl: wiki("Indian_Ballistic_Missile_Defence_Programme"), notes: "Illustrative reported estimate; BMD engagement depends on altitude, target trajectory and test configuration." },
  { id: "pdv-bmd", systemId: "pdv", name: "Prithvi Defence Vehicle (PDV)", variant: "BMD interceptor", category: "Air defence & BMD", rangeType: "engagement", minKm: 150, maxKm: 150, evidence: "reported-estimate", confidence: "low", lifecycle: "developmental", sourceName: "Public reference · Indian Ballistic Missile Defence Programme", sourceUrl: wiki("Indian_Ballistic_Missile_Defence_Programme"), notes: "Illustrative reported estimate; not an operational coverage radius." },
];

const radarSources: Record<string, { name: string; url: string; date: string }> = {
  rohini: { name: "DRDO · Rohini", url: "https://drdo.gov.in/drdo/index.php/hi/3dai-naigaraanai-raadaara-raohainai", date: "Not stated on linked page" },
  arudhra: { name: "BEL · Arudhra contract", url: "https://bel-india.in/news-bel/bel-wins-orders-worth-rs-4300-cr-from-indian-army-and-indian-navy/", date: "2023-03-24" },
  ashwini: { name: "PIB · Ashwini contract", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2110849&reg=48&lang=2", date: "2025-03-12" },
  swathi: { name: "DRDO · Weapon Locating Radar", url: "https://www.drdo.gov.in/drdo/offerings/products/weapon-locating-radar-wlr", date: "Not stated on linked page" },
  rajendra: { name: "DRDO · Akash weapon system", url: "https://www.drdo.gov.in/drdo/en/offerings/products/akash-weapon-system", date: "Not stated on linked page" },
  swordfish: { name: "Public reference · Indian BMD programme", url: wiki("Indian_Ballistic_Missile_Defence_Programme"), date: "Not stated on linked page" },
  thd: { name: "Public reference · THD-1955 radar", url: wiki("THD-1955"), date: "Not stated on linked page" },
  ashlesha: { name: "DRDO · Ashlesha radar", url: "https://www.drdo.gov.in/drdo/en/offerings/products/2d-low-level-light-weight-radar-ashlesha-mk-i", date: "Not stated on linked page" },
  bharani: { name: "DRDO · Bharani radar", url: "https://www.drdo.gov.in/drdo/en/offerings/products/2d-low-level-light-weight-radar-lllr-bharani-mk-i", date: "Not stated on linked page" },
  car3d: { name: "India Science & Technology · 3D-CAR", url: "https://www.indiascienceandtechnology.gov.in/innovations/industrial-innovations/3d-central-acquisition-radar?language=en", date: "2021-08-26" },
  indra: { name: "BEL · INDRA-II", url: "https://bel-india.in/product/low-flying-detection-radar-indra-ii/", date: "Not stated on linked page" },
  greenpine: { name: "IAI · Green Pine brochure", url: "https://www.iai.co.il/wp-content/uploads/2025/10/ELM2080C-GrennPine-09_new.pdf", date: "2025-10" },
  mfr: { name: "BEL · MFR-X", url: "https://bel-india.in/product/mfr-multi-function-radar-x-band/", date: "2026-10-12" },
};

const radarRows: Array<[string, string, string, RangeType, number, number, RangeStatus, "high" | "medium" | "low", string, string]> = [
  ["arudhra-detect", "Arudhra MPR", "2 m² target · detection", "detection", 300, 300, "reported-estimate", "medium", "arudhra", "Target RCS and propagation conditions materially affect detection."],
  ["arudhra-instrumented", "Arudhra MPR", "Instrumented range", "instrumented", 400, 400, "reported-estimate", "medium", "arudhra", "Instrumented range is not detection range."],
  ["ashwini-detect", "Ashwini LLTR", "0.2 m² target · detection", "detection", 50, 50, "reported-estimate", "medium", "ashwini", "RCS-specific estimate from the initial user brief; not a universal detection range."],
  ["ashwini-instrumented", "Ashwini LLTR", "Instrumented range", "instrumented", 200, 200, "reported-estimate", "medium", "ashwini", "Instrumented range is not detection range."],
  ["rohini-track", "Rohini", "Tracking reference", "tracking", 150, 150, "reported-estimate", "medium", "rohini", "BEL/DRDO public references vary. A 150 km tracking reference is shown separately from the 200 km instrumented value."],
  ["rohini-instrumented", "Rohini", "Instrumented range", "instrumented", 200, 200, "official-spec", "medium", "rohini", "DRDO Hindi product listing states 200 km; instrumented range is not a guaranteed detection footprint."],
  ["swathi-wlr", "Swathi WLR", "Weapon-location estimate", "detection", 50, 50, "reported-estimate", "low", "swathi", userEstimateNote],
  ["rajendra", "Rajendra", "Fire-control estimate", "tracking", 80, 80, "reported-estimate", "low", "rajendra", "Unverified public estimate; not an official published radar range."],
  ["swordfish", "Swordfish BMD radar", "Reported estimate", "detection", 600, 800, "reported-estimate", "low", "swordfish", "Reported estimate interval; no official numeric range is used here."],
  ["thd-1955", "THD-1955 / THD 2.0", "Reported range", "detection", 450, 500, "reported-estimate", "low", "thd", "450 km+ represented as a 450–500 km display interval; upper value is a visualization cap, not a specification."],
  ["ashlesha", "Ashlesha", "Best-available public estimate", "detection", 50, 50, "estimated", "low", "ashlesha", "Approximate reference only; product-level range and target conditions require verification."],
  ["bharani", "Bharani", "Best-available public estimate", "detection", 50, 50, "estimated", "low", "bharani", "Approximate reference only; DRDO product page does not publish a numeric range."],
  ["car3d", "3D-CAR", "Reported estimate", "detection", 200, 200, "reported-estimate", "low", "car3d", userEstimateNote],
  ["indra", "INDRA", "Reported estimate", "detection", 100, 150, "reported-estimate", "low", "indra", "INDRA-II reference interval; BEL's linked page does not publish a numeric range."],
  ["greenpine", "Green Pine / EL/M-2080", "Visualization proxy", "detection", 100, 100, "visualization-proxy", "low", "greenpine", proxyNote],
  ["mfr-taws", "MFR-X naval radar", "Instrumented · TAWS mode", "instrumented", 200, 200, "official-spec", "high", "mfr", "BEL-published instrumented range; not a detection-radius claim."],
  ["mfr-lrs", "MFR-X naval radar", "Instrumented · LRS mode", "instrumented", 300, 300, "official-spec", "high", "mfr", "BEL-published instrumented range; not a detection-radius claim."],
];

const radars: RangeRow[] = radarRows.map(([id, name, variant, rangeType, minKm, maxKm, evidence, confidence, sourceId, notes]) => ({
  id, systemId: id.split("-")[0], name, variant, category: "Radars & ground sensors",
  rangeType, minKm, maxKm, evidence, confidence, lifecycle: "reported",
  sourceName: radarSources[sourceId].name, sourceUrl: radarSources[sourceId].url,
  sourcePublicationDate: radarSources[sourceId].date,
  altitudeCeilingKm: sourceId === "rohini" ? 18 : undefined,
  notes,
}));

type AircraftRow = [string, string, string, string, number | null, number | null, RangeStatus, "high" | "medium" | "low", string, string];
const aircraft: AircraftRow[] = [
  ["su30mki", "Su-30MKI", "combat-radius", "Combat radius", 1500, 1500, "estimated", "low", "Sukhoi_Su-30MKI", userEstimateNote],
  ["rafale", "Rafale", "combat-radius", "Combat radius", 1000, 1000, "estimated", "low", "Dassault_Rafale", userEstimateNote],
  ["tejas-mk1", "Tejas Mk1", "mission-radius", "Mission radius", 500, 700, "estimated", "low", "HAL_Tejas", userEstimateNote],
  ["tejas-mk1a", "Tejas Mk1A", "mission-radius", "Mission radius", 500, 700, "estimated", "low", "HAL_Tejas", userEstimateNote],
  ["mirage-2000", "Mirage 2000", "combat-radius", "Combat radius", 700, 700, "estimated", "low", "Dassault_Mirage_2000", userEstimateNote],
  ["mig-29upg", "MiG-29UPG", "combat-radius", "Combat radius", 700, 700, "estimated", "low", "Mikoyan_MiG-29", userEstimateNote],
  ["jaguar", "SEPECAT Jaguar", "mission-radius", "Mission radius", 850, 850, "estimated", "low", "SEPECAT_Jaguar", userEstimateNote],
  ["netra-mk1", "Netra Mk-I", "sensor-coverage", "Sensor coverage", 400, 400, "reported-estimate", "low", "DRDO_AEW%26C", "Low-confidence estimate; DRDO does not publish a numeric sensor-coverage radius."],
  ["phalcon", "Phalcon AWACS", "sensor-coverage", "Sensor coverage", 400, 500, "reported-estimate", "low", "IAI_EL/W-2090", userEstimateNote],
  ["p8i", "P-8I", "mission-radius", "Mission radius", 2222, 2222, "reported-estimate", "medium", "Boeing_P-8_Poseidon", "1,200 nmi mission-radius reference for the P-8 baseline; not a P-8I sensor range."],
  ["heron", "Heron", "operational-radius", "Operational radius", 350, 350, "estimated", "low", "IAI_Heron", userEstimateNote],
  ["heron-tp", "Heron TP", "operational-radius", "Operational radius", 500, 500, "estimated", "low", "IAI_Heron", userEstimateNote],
  ["tapas", "TAPAS-BH-201", "operational-radius", "Operational-radius proxy", null, null, "visualization-proxy", "low", "DRDO_TAPAS_BH-201", proxyNote],
  ["mq9b", "MQ-9B", "ferry-range", "Ferry range", 1850, 1850, "reported-estimate", "medium", "General_Atomics_MQ-9B", "Ferry-range reference supplied in the user brief; not mission radius."],
  ["c17", "C-17 Globemaster III", "ferry-range", "Ferry-range proxy", null, null, "visualization-proxy", "low", "Boeing_C-17_Globemaster_III", proxyNote],
];

const aircraftProfileTypes: Array<{ key: string; label: string; rangeType: RangeType }> = [
  { key: "combat-radius", label: "Combat radius", rangeType: "combat-radius" },
  { key: "mission-radius", label: "Mission radius", rangeType: "mission-radius" },
  { key: "ferry-range", label: "Ferry range", rangeType: "ferry-range" },
  { key: "sensor-coverage", label: "Sensor coverage", rangeType: "sensor-coverage" },
];

const aircraftProfiles: RangeRow[] = aircraft.flatMap(([id, name, suppliedType, suppliedLabel, minKm, maxKm, evidence, confidence, slug, notes]) =>
  aircraftProfileTypes.map((profile) => {
    const supplied = profile.key === suppliedType;
    const proxy = !supplied || minKm === null || maxKm === null;
    const rangeMin = proxy ? 50 : minKm;
    const rangeMax = proxy ? 50 : maxKm;
    return {
      id: `${id}-${profile.key}`,
      systemId: id,
      name,
      variant: profile.label,
      category: "Airborne platforms & sensors",
      rangeType: profile.rangeType,
      minKm: rangeMin,
      maxKm: rangeMax,
      evidence: proxy ? "visualization-proxy" : evidence,
      confidence: proxy ? "low" : confidence,
      lifecycle: id === "tapas" ? "developmental" : id === "mq9b" ? "proposed" : "operational",
      sourceName: proxy ? "Visualization proxy · no profile-specific public range" : "Public reference · " + name,
      sourceUrl: wiki(slug),
      sourcePublicationDate: "Not stated on linked reference",
      notes: proxy ? `${profile.label}: ${proxyNote}` : `${suppliedLabel}. ${notes}`,
    };
  }),
);

const artilleryRows: Array<[string, string, string, number, number, RangeStatus, "high" | "medium" | "low", string, string]> = [
  ["pinaka-mk1", "Pinaka Mk-I", "Base rocket", 37.5, 45, "reported-estimate", "medium", "Pinaka_multi_barrel_rocket_launcher", userEstimateNote],
  ["pinaka-er", "Pinaka ER", "Extended range", 45, 75, "reported-estimate", "low", "Pinaka_multi_barrel_rocket_launcher", "Variant-dependent estimates; 45 km has an official test reference, upper value is reported."],
  ["pinaka-guided", "Pinaka guided", "Guided rocket", 75, 90, "reported-estimate", "low", "Pinaka_multi_barrel_rocket_launcher", userEstimateNote],
  ["pinaka-lrgr", "Pinaka LRGR", "Long-range guided rocket", 60, 60, "reported-estimate", "medium", "Pinaka_multi_barrel_rocket_launcher", "60 km is a minimum demonstrated test distance, not a published maximum. Circle is a minimum-range reference only."],
  ["smerch", "Smerch", "9K58", 90, 90, "reported-estimate", "medium", "BM-30_Smerch", userEstimateNote],
  ["grad", "Grad", "BM-21", 20, 20, "reported-estimate", "medium", "BM-21_Grad", userEstimateNote],
  ["atags", "ATAGS", "155 mm / 52 calibre", 48, 48, "reported-estimate", "medium", "Advanced_Towed_Artillery_Gun_System", "Ammunition-dependent public trial reference."],
  ["dhanush", "Dhanush", "155 mm / 45 calibre", 38, 38, "reported-estimate", "medium", "Dhanush_artillery_gun", userEstimateNote],
  ["k9-vajra", "K9 Vajra-T", "Ammunition-dependent", 40, 54, "reported-estimate", "medium", "K9_Thunder", "Range depends on ammunition; interval is not a universal maximum."],
  ["m777", "M777", "155 mm howitzer", 24, 30, "reported-estimate", "medium", "M777_howitzer", userEstimateNote],
  ["fh77b", "FH-77B Bofors", "155 mm howitzer", 30, 30, "reported-estimate", "medium", "FH77B", userEstimateNote],
  ["ifg105", "105 mm IFG", "Indian Field Gun", 17, 17, "reported-estimate", "low", "Indian_field_gun", userEstimateNote],
  ["m46-130", "130 mm M-46", "Field gun", 27, 27, "reported-estimate", "medium", "130_mm_towed_field_gun_M-46", userEstimateNote],
];
const artillery: RangeRow[] = artilleryRows.map(([id, name, variant, minKm, maxKm, evidence, confidence, slug, notes]) => ({
  id, systemId: id.startsWith("pinaka-") ? "pinaka" : id, name, variant, category: "Artillery & rockets", rangeType: "firing",
  minKm, maxKm, evidence, confidence, lifecycle: "operational", sourceName: `Public reference · ${name}`,
  sourceUrl: wiki(slug), notes,
}));

const missileRows: Array<[string, string, string, number, number, RangeStatus, "high" | "medium" | "low", string, string]> = [
  ["agni-i", "Agni-I", "SRBM", 700, 1200, "reported-estimate", "medium", "Agni-I", userEstimateNote],
  ["agni-ii", "Agni-II", "MRBM", 2000, 3000, "reported-estimate", "medium", "Agni-II", userEstimateNote],
  ["agni-iii", "Agni-III", "IRBM", 3000, 3500, "reported-estimate", "medium", "Agni-III", userEstimateNote],
  ["agni-iv", "Agni-IV", "IRBM", 3500, 4000, "reported-estimate", "medium", "Agni-IV", userEstimateNote],
  ["agni-v", "Agni-V", "ICBM class", 5000, 5500, "official-spec", "medium", "Agni-V", "PIB states range over 5,000 km. 5,500 km is a display cap for an open-ended lower-bound statement, not an asserted maximum."],
  ["agni-p", "Agni-P", "Canisterised missile", 1000, 2000, "reported-estimate", "low", "Agni-P", userEstimateNote],
  ["prithvi-ii", "Prithvi-II", "Short-range ballistic missile", 350, 350, "official-spec", "high", "Prithvi-II", "PIB public range reference."],
  ["pralay", "Pralay", "Quasi-ballistic missile", 150, 500, "official-spec", "high", "Pralay", "PIB states 150–500 km."],
  ["brahmos", "BrahMos", "Land / sea-launched family", 290, 450, "reported-estimate", "medium", "BrahMos", "Variants and export restrictions differ; interval is not one round's envelope."],
  ["brahmos-ng", "BrahMos-NG", "Projected", 290, 300, "projected", "low", "BrahMos-NG", "Projected planning estimate; developmental, not an in-service specification."],
  ["nirbhay-itcm", "Nirbhay / ITCM", "Subsonic cruise missile", 800, 1000, "reported-estimate", "medium", "Nirbhay", userEstimateNote],
  ["k15", "K-15 Sagarika", "Submarine-launched ballistic missile", 750, 750, "reported-estimate", "medium", "Sagarika_(missile)", userEstimateNote],
  ["k4", "K-4", "Submarine-launched ballistic missile", 3500, 3500, "reported-estimate", "medium", "K-4_(missile)", userEstimateNote],
  ["astra-mk1", "Astra Mk-I", "Beyond-visual-range air-to-air", 100, 110, "reported-estimate", "medium", "Astra_(missile)", userEstimateNote],
  ["astra-mk2", "Astra Mk-II", "Developmental", 160, 200, "reported-estimate", "low", "Astra_(missile)", "Reported developmental estimate, not a confirmed service specification."],
  ["astra-mk3", "Astra Mk-III / Gandiva", "Developmental", 200, 250, "projected", "low", "Astra_(missile)", "Projected visualization interval; not an official range specification."],
  ["rudram-1", "Rudram-1", "Air-launched anti-radiation missile", 100, 150, "reported-estimate", "medium", "Rudram-1", userEstimateNote],
  ["nag", "Nag", "Anti-tank guided missile", 4, 4, "reported-estimate", "medium", "Nag_(missile)", userEstimateNote],
  ["helina", "HELINA / Dhruvastra", "Air-launched anti-tank missile", 7, 8, "reported-estimate", "medium", "Helina_(missile)", userEstimateNote],
  ["mpatgm", "MPATGM", "Man-portable anti-tank guided missile", 2.5, 4, "reported-estimate", "low", "Man_Portable_Anti-Tank_Guided_Missile", userEstimateNote],
  ["scalp", "SCALP-EG", "Air-launched cruise missile", 250, 300, "reported-estimate", "medium", "Storm_Shadow", "250 km+ shown with a 300 km visualization cap; exported variants may be range-limited."],
  ["meteor", "Meteor", "Beyond-visual-range air-to-air", 200, 200, "reported-estimate", "medium", "Meteor_(missile)", userEstimateNote],
  ["mica", "MICA", "Air-to-air missile", 60, 80, "reported-estimate", "medium", "MICA_(missile)", userEstimateNote],
  ["bmd-ad1", "AD-1", "BMD interceptor", 150, 150, "reported-estimate", "low", "Indian_Ballistic_Missile_Defence_Programme", "Unverified public estimate; performance is interceptor and target dependent."],
  ["bmd-ad2", "AD-2", "BMD interceptor", 300, 300, "reported-estimate", "low", "Indian_Ballistic_Missile_Defence_Programme", "Unverified public estimate; performance is interceptor and target dependent."],
];
const missiles: RangeRow[] = missileRows.map(([id, name, variant, minKm, maxKm, evidence, confidence, slug, notes]) => ({
  id, systemId: name.startsWith("Agni") ? "agni" : name.startsWith("Astra") ? "astra" : name.startsWith("BrahMos") ? "brahmos-family" : id, name, variant, category: "Missiles", rangeType: "missile-range",
  minKm, maxKm, evidence, confidence,
  lifecycle: evidence === "projected" ? "developmental" : "reported",
  sourceName: name === "Agni-V" || name === "Prithvi-II" || name === "Pralay" ? "PIB · " + name : `Public reference · ${name}`,
  sourceUrl: name === "Agni-V" ? "https://pib.gov.in/newsite/printrelease.aspx?relid=155897" :
    name === "Prithvi-II" ? "https://pib.gov.in/newsite/PrintRelease.aspx?relid=97980" :
    name === "Pralay" ? "https://pib.gov.in/PressReleasePage.aspx?PRID=1784136" : wiki(slug),
  notes,
}));

const networkRows: Array<[string, string, EquipmentCategory, RangeType, RangeStatus, string, string]> = [
  ["iaccs", "IACCS", "Networks & electronic warfare", "network-proxy", "visualization-proxy", "https://indianairforce.nic.in/", "Network has no fixed weapon-style radius."],
  ["akashteer", "Akashteer", "Networks & electronic warfare", "network-proxy", "visualization-proxy", "https://pib.gov.in/PressReleasePage.aspx?PRID=2129132&reg=48&lang=2", "Network layer is not a sensor or interceptor range."],
  ["gbmes", "Ground Based Mobile ELINT System", "Networks & electronic warfare", "network-proxy", "visualization-proxy", "https://pib.gov.in/PressReleasePage.aspx?PRID=2276104&lang=1&reg=1", "No public numeric collection footprint located; display is a labelled visualization proxy."],
  ["akash-tarang", "Akash Tarang counter-UAS EW", "Counter-UAS & directed energy", "network-proxy", "visualization-proxy", "https://pib.gov.in/PressReleasePage.aspx?PRID=2280728&lang=1&reg=3", "No public numeric range stated in the cited approval; proxy is not an operational radius."],
  ["d4-counter-drone", "D4 anti-drone system", "Counter-UAS & directed energy", "network-proxy", "visualization-proxy", "https://drdo.gov.in/drdo/en/offerings/products/anti-drone-system", "Operational ranges vary by sensor and effector; proxy only."],
  ["dew", "DRDO directed-energy system", "Counter-UAS & directed energy", "network-proxy", "visualization-proxy", "https://www.drdo.gov.in/drdo/en/organisation/technology-cluster/electronics-and-communication-systems", "No public system-wide range; proxy only."],
  ["cartosat", "Cartosat / Earth-observation satellite", "Space surveillance", "sensor-coverage", "visualization-proxy", "https://www.isro.gov.in/Spacecraft.html", "A satellite ground-track/swath is not a fixed circular coverage area; proxy only."],
  ["risat", "RISAT / radar-imaging satellite", "Space surveillance", "sensor-coverage", "visualization-proxy", "https://www.isro.gov.in/Spacecraft.html", "A satellite ground-track/swath is not a fixed circular coverage area; proxy only."],
  ["sudarshan-bmd", "BMD sensor network", "Air defence & BMD", "network-proxy", "visualization-proxy", "https://www.drdo.gov.in/drdo/en/technology-cluster/missiles-and-strategic-systems", "A multi-sensor network has no single public circular range."],
];
const networks: RangeRow[] = networkRows.map(([id, name, category, rangeType, evidence, sourceUrl, notes]) => ({
  id, systemId: id, name, variant: "Network / visualization proxy", category, rangeType,
  minKm: 50, maxKm: 50, evidence, confidence: "low", lifecycle: "reported",
  sourceName: "Public programme reference · visualization-only radius", sourceUrl,
  mapVisual: "point-only",
  rangeLabel: "50 km UI placeholder · no network footprint modeled",
  notes: `${notes} ${proxyNote}`,
}));

const spaceDomainRows: RangeRow[] = [
  {
    id: "navic-constellation", systemId: "navic", name: "NavIC / IRNSS", variant: "Regional navigation constellation",
    category: "Space systems", rangeType: "sensor-coverage", minKm: 1500, maxKm: 1500,
    evidence: "official-spec", confidence: "high", lifecycle: "reported",
    sourceName: "ISRO · Satellite Navigation Services", sourceUrl: "https://www.isro.gov.in/ISRO_EN/SatelliteNavigationServices.html",
    sourcePublicationDate: "Not stated on linked ISRO page", mapVisual: "point-only",
    rangeLabel: "Coverage extends 1,500 km beyond India · not a radial envelope",
    details: {
      service: "Space", inventoryCategory: "Regional navigation satellite system",
      quantity: "7-satellite architecture", quantityStatus: "Service reference; current spacecraft health varies",
      originCountry: "India", verificationStatus: "official",
      technicalProfile: {
        geostationarySatellites: 3,
        inclinedGeosynchronousSatellites: 4,
        geoLongitudes: "32.5°E, 83°E, 129.5°E",
        gsoInclinationDegrees: 29,
        gsoCrossings: "55°E and 111.75°E",
        publishedCoverage: "Regional service area to 1,500 km beyond India",
        publishedAccuracy: "Better than 20 m",
        publishedTiming: "Better than 50 ns",
      },
    },
    notes: "ISRO describes regional NavIC service coverage extending 1,500 km beyond India. This is not a radius from a placed coordinate; the map therefore shows a point marker and no invented ground footprint or orbit track.",
  },
  {
    id: "cms-03", systemId: "cms-03", name: "CMS-03", variant: "Multiband communications satellite",
    category: "Space systems", rangeType: "sensor-coverage", minKm: 50, maxKm: 50,
    evidence: "visualization-proxy", confidence: "low", lifecycle: "reported",
    sourceName: "ISRO · CMS-03 mission", sourceUrl: "https://www.isro.gov.in/ISRO_EN/LVM3_M5_CMS_03_MISSION.html",
    sourcePublicationDate: "2025-11-02", mapVisual: "point-only",
    rangeLabel: "50 km UI placeholder · coverage footprint not modeled",
    details: {
      service: "Space", inventoryCategory: "Communications satellite", quantity: 1,
      quantityStatus: "Launched 2025-11-02; current orbital status not asserted here",
      originCountry: "India", verificationStatus: "official",
      capabilitySummary: "ISRO describes a multiband communications satellite serving a wide oceanic region including India.",
    },
    notes: "No numeric service footprint is represented here. The map uses a point marker only; the 50 km value is a UI placeholder, not satellite coverage.",
  },
  {
    id: "nvs-02", systemId: "nvs-02", name: "NVS-02", variant: "NavIC second-generation satellite",
    category: "Space systems", rangeType: "sensor-coverage", minKm: 50, maxKm: 50,
    evidence: "visualization-proxy", confidence: "low", lifecycle: "reported",
    sourceName: "ISRO · NVS-02 on-orbit observations", sourceUrl: "https://www.isro.gov.in/NVS-02-Spacecraft-On-Orbit-Observations.html",
    sourcePublicationDate: "2025-01-29", mapVisual: "point-only",
    rangeLabel: "50 km UI placeholder · no operational footprint modeled",
    details: {
      service: "Space", inventoryCategory: "Navigation satellite", quantity: 1,
      quantityStatus: "Orbit-raising anomaly reported by ISRO",
      originCountry: "India", verificationStatus: "official",
      technicalProfile: {
        launchDate: "2025-01-29",
        observedTransferOrbit: "170 × 37,785 km",
        observedInclinationDegrees: 20.8,
        orbitRaisingStatus: "Not completed",
      },
    },
    notes: "ISRO reported that the spacecraft remained in transfer orbit after an orbit-raising anomaly. This record is not presented as an operational navigation satellite; no ground coverage or orbit track is drawn.",
  },
];

export const theatreEquipmentRanges: TheatreRangeRecord[] = [
  ...airDefence,
  ...radars,
  ...aircraftProfiles,
  ...artillery,
  ...missiles,
  ...networks,
  ...spaceDomainRows,
].map((record) => ({
  ...record,
  sourcePublicationDate: record.sourcePublicationDate ?? "Not stated by linked reference",
}));

export const rangeTypeLabels: Record<RangeType, string> = {
  detection: "Detection range",
  tracking: "Tracking range",
  instrumented: "Instrumented range",
  "sensor-coverage": "Sensor coverage",
  "combat-radius": "Combat radius",
  "mission-radius": "Mission radius",
  "ferry-range": "Ferry range",
  "operational-radius": "Operational radius",
  engagement: "Engagement range",
  firing: "Firing range",
  "missile-range": "Missile range",
  "network-proxy": "Network visualization proxy",
};
