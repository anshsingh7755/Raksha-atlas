import type { EquipmentCategory, TheatreRangeRecord } from "./theatre-equipment-ranges";

export type InventoryRecord = {
  id: string;
  service: string;
  category: string;
  platform: string;
  variant?: string;
  quantity?: number | string;
  quantityStatus?: string;
  originCountry?: string;
  manufacturer?: string;
  role?: string;
  asOfDate?: string;
  definition?: string;
  capabilitySummary?: string;
  technicalProfile?: Record<string, unknown>;
  dataLimitations?: string;
  confidence?: string;
  verificationStatus?: string;
  sourceId?: string;
  sourceUrl?: string;
};

const surfaceShipCategories = new Set([
  "Aircraft carrier",
  "Amphibious assault ship",
  "Amphibious transport dock",
  "Anti-submarine warfare craft",
  "Corvette",
  "Destroyer",
  "Diving support vessel",
  "Fast attack craft",
  "Fleet replenishment ship",
  "Frigate",
  "Harbour tug",
  "Interceptor craft",
  "Landing craft utility",
  "Landing ship tank",
  "Mine countermeasure vessel",
  "Multi-purpose vessel",
  "Patrol vessel programme",
  "Shallow water vessel",
  "Survey vessel",
  "Uncrewed surface vessel",
  "Unmanned surface vessel",
]);

function categoryFor(record: InventoryRecord): EquipmentCategory {
  const category = record.category.toLowerCase();
  if (record.service === "Space" || category.includes("satellite")) return "Space systems";
  if (category.includes("submarine")) return "Submarines";
  if (surfaceShipCategories.has(record.category)) return "Surface ships";
  if (/aircraft|helicopter|uncrewed aerial/.test(category)) return "Naval aviation";
  if (/missile|torpedo|gun|radar|sonar|fire-control|mine|electronic|communications/.test(category)) {
    return "Naval weapons & sensors";
  }
  return "Naval support systems";
}

function rangeTypeFor(record: InventoryRecord): TheatreRangeRecord["rangeType"] {
  const category = record.category.toLowerCase();
  if (record.service === "Space" || category.includes("satellite")) return "sensor-coverage";
  if (/radar|sonar|sensor/.test(category)) return "detection";
  if (/gun|artillery/.test(category)) return "firing";
  if (/missile|torpedo/.test(category)) return "missile-range";
  if (/aircraft|helicopter|uncrewed aerial/.test(category)) return "mission-radius";
  return "operational-radius";
}

function lifecycleFor(status = ""): TheatreRangeRecord["lifecycle"] {
  const value = status.toLowerCase().replace(/[_-]/g, " ");
  if (/active|in service|in-service|operational|commissioned|inducted/.test(value)) return "operational";
  if (/contract|ordered|delivery/.test(value)) return "ordered";
  if (/development|testing|trial|prototype/.test(value)) return "developmental";
  if (/proposed|planned|aon|rfp|approval/.test(value)) return "proposed";
  return "reported";
}

function knownRangeKm(profile?: Record<string, unknown>): number | null {
  if (!profile) return null;
  for (const key of ["operationalRangeKm", "operatingRangeKm", "missionRadiusKm", "sensorCoverageKm", "maximumRangeKm"]) {
    const value = profile[key];
    if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  }
  return null;
}

export function mapNavalSpaceInventory(records: InventoryRecord[]): TheatreRangeRecord[] {
  return records.map((record) => {
    const category = categoryFor(record);
    const publishedRangeKm = knownRangeKm(record.technicalProfile);
    const proxy = publishedRangeKm === null;
    const pointOnly = proxy;
    const fallbackUrl = record.service === "Space" ? "https://www.isro.gov.in/" : "https://www.indiannavy.nic.in/";
    const sourceUrl = record.sourceUrl || fallbackUrl;
    const limitation = record.dataLimitations?.trim();
    const rangeNote = proxy
      ? "No attributable numeric operating, engagement or sensor range is present in this inventory record. The 50 km value is a visualization-only placeholder, not a capability; no range circle is drawn for ships, submarines or space systems."
      : "Numeric range is taken from the inventory technical profile; operating conditions are not specified.";

    return {
      id: `inventory-${record.id}`,
      systemId: `inventory-${record.id}`,
      name: record.platform,
      variant: record.variant || record.category,
      category,
      rangeType: rangeTypeFor(record),
      minKm: publishedRangeKm ?? 50,
      maxKm: publishedRangeKm ?? 50,
      evidence: proxy ? "visualization-proxy" : "reported-estimate",
      confidence: proxy ? "low" : record.confidence === "high" ? "high" : record.confidence === "medium" ? "medium" : "low",
      lifecycle: lifecycleFor(record.quantityStatus),
      sourceName: record.sourceUrl
        ? record.sourceId ? `Inventory source: ${record.sourceId}` : "Indian Navy / ISRO public inventory"
        : "General official portal · record-specific URL unavailable",
      sourceUrl,
      sourcePublicationDate: record.asOfDate
        ? `Inventory as of ${record.asOfDate}; source publication date not stated`
        : "Source publication date not stated",
      notes: [
        rangeNote,
        !record.sourceUrl && record.sourceId ? `Inventory source identifier: ${record.sourceId}; the record has no direct source URL.` : "",
        limitation,
      ].filter(Boolean).join(" "),
      mapVisual: pointOnly ? "point-only" : "range-envelope",
      details: {
        service: record.service,
        inventoryCategory: record.category,
        quantity: record.quantity,
        quantityStatus: record.quantityStatus,
        originCountry: record.originCountry,
        manufacturer: record.manufacturer,
        role: record.role,
        definition: record.definition,
        capabilitySummary: record.capabilitySummary,
        dataLimitations: record.dataLimitations,
        verificationStatus: record.verificationStatus,
        sourceId: record.sourceId,
        technicalProfile: record.technicalProfile,
      },
    };
  });
}
