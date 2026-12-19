import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronRight, Crosshair, Plane, Shield, Ship } from "lucide-react";
import { apiGet } from "../../services/api";
import "./india-country-profile.css";
import { getEquipmentImage } from "./equipment-images";

type Service = "Army" | "Navy" | "Air Force";
type InventoryItem = {
  id: string;
  service: string;
  category: string;
  platform: string;
  quantity: number | null;
  quantityStatus: string;
  definition: string;
  confidence: string;
  verificationStatus: string;
  sourceId: string;
  sourceUrl?: string;
  originCountry: string;
  procurementYear: number | null;
  inductedYear: number | null;
  role: string;
  variant?: string;
  manufacturer?: string;
  capabilitySummary?: string;
  dataLimitations?: string;
  imageUrl?: string;
  technicalProfile?: Record<string, string>;
  asOfDate?: string;
};
type ProcurementItem = {
  id: string;
  service: string;
  system: string;
  quantityText: string;
  stage: string;
  stageDate: string;
  deliveryWindow: string;
  verificationStatus: string;
  sourceUrl: string;
  notes: string;
};

const serviceMeta: Array<{ name: Service; code: string; detail: string; icon: typeof Shield }> = [
  { name: "Army", code: "IA", detail: "Armour · artillery · mobility · air defence", icon: Shield },
  { name: "Navy", code: "IN", detail: "Surface fleet · submarines · naval aviation", icon: Ship },
  { name: "Air Force", code: "IAF", detail: "Combat · transport · rotary · enablers", icon: Plane },
];
const titleCase = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const isCurrent = (value: string) => /in_service|active|inducted/i.test(value);
const isOrdered = (value: string) => /ordered|contract/i.test(value);

export default function IndiaCountryProfile({ onOpenInventory }: { onOpenInventory: (service: Service) => void }) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [procurement, setProcurement] = useState<ProcurementItem[]>([]);
  const [selectedService, setSelectedService] = useState<Service>("Air Force");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<{ items?: InventoryItem[] }>("/api/inventory"),
      apiGet<{ items?: ProcurementItem[] }>("/api/future-procurement"),
    ]).then(([catalogue, pipeline]) => {
      if (!active) return;
      setInventory(catalogue.items ?? []);
      setProcurement(pipeline.items ?? []);
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "India defence data is temporarily unavailable.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const serviceItems = useMemo(() => inventory.filter((item) => item.service.toLowerCase() === selectedService.toLowerCase()), [inventory, selectedService]);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    serviceItems.forEach((item) => counts.set(item.category || "Unclassified", (counts.get(item.category || "Unclassified") ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [serviceItems]);
  const currentCount = inventory.filter((item) => isCurrent(item.quantityStatus)).length;
  const orderedCount = inventory.filter((item) => isOrdered(item.quantityStatus)).length;
  const knownQuantityCount = inventory.filter((item) => item.quantity !== null).length;
  const serviceProcurement = procurement.filter((item) => item.service.toLowerCase() === selectedService.toLowerCase());
  const featured = serviceItems.slice(0, 6);

  return (
    <section className="india-profile">
      <div className="india-breadcrumb">COUNTRIES <ChevronRight size={12}/> INDIA <ChevronRight size={12}/> DEFENCE PROFILE</div>
      <header className="india-profile-header">
        <div>
          <span className="india-kicker"><i/> COUNTRY FILE / SOUTH ASIA</span>
          <h1>INDIA <em>MILITARY FORCES</em></h1>
          <p>India's armed forces — equipment, service composition and modernisation records, organised in one source-led reference.</p>
        </div>
        <div className="india-header-meta"><span>COUNTRY CODE</span><strong>IND</strong><small>Data-led profile · Public sources</small></div>
      </header>

      <div className="india-kpi-grid" aria-label="Raksha Atlas catalogue coverage">
        <article><span>PLATFORM RECORDS</span><strong>{loading ? "—" : inventory.length.toLocaleString("en-IN")}</strong><small>Across three services</small></article>
        <article><span>IN-SERVICE LABELLED</span><strong>{loading ? "—" : currentCount.toLocaleString("en-IN")}</strong><small>Records, not unit totals</small></article>
        <article><span>ORDER / CONTRACT LABELLED</span><strong>{loading ? "—" : orderedCount.toLocaleString("en-IN")}</strong><small>Kept separate from active</small></article>
        <article><span>QUANTITY DOCUMENTED</span><strong>{loading ? "—" : knownQuantityCount.toLocaleString("en-IN")}</strong><small>Records with a stated figure</small></article>
      </div>

      <div className="india-profile-section-head">
        <div><span className="india-kicker">01 / ARMED FORCES</span><h2>Explore by <em>service.</em></h2></div>
        <span className="india-data-note">Catalogue coverage · not a national force-strength estimate</span>
      </div>
      <div className="india-service-tabs" role="tablist" aria-label="Select armed service">
        {serviceMeta.map(({ name, code, detail, icon: Icon }) => {
          const count = inventory.filter((item) => item.service.toLowerCase() === name.toLowerCase()).length;
          return <button key={name} role="tab" aria-selected={selectedService === name} className={selectedService === name ? "active" : ""} onClick={() => setSelectedService(name)}>
            <span className="india-service-code">{code}</span><Icon size={22}/><strong>Indian {name}</strong><small>{detail}</small><b>{loading ? "—" : count + " records"} <ArrowUpRight size={13}/></b>
          </button>;
        })}
      </div>

      <div className="india-dashboard-grid">
        <section className="india-panel india-composition">
          <div className="india-panel-heading"><div><span>02 / FORCE COMPOSITION</span><h3>{selectedService} catalogue</h3></div><span>{serviceItems.length} records</span></div>
          {categories.length ? categories.slice(0, 10).map(([category, count]) => <div className="india-category-row" key={category}><span>{category}</span><div><i style={{ width: (count / Math.max(...categories.map((entry) => entry[1])) * 100) + "%" }}/></div><strong>{count}</strong></div>) : <p className="india-empty">{loading ? "Loading service records…" : "No catalogue records are available for this service yet."}</p>}
          <button className="india-text-link" onClick={() => onOpenInventory(selectedService)}>Open full {selectedService} inventory <ArrowUpRight size={14}/></button>
        </section>
        <section className="india-panel india-modernisation">
          <div className="india-panel-heading"><div><span>03 / MODERNISATION</span><h3>Acquisition tracker</h3></div><span>{serviceProcurement.length} entries</span></div>
          {serviceProcurement.slice(0, 5).map((item) => <article className="india-procurement-row" key={item.id}><div><strong>{item.system}</strong><small>{item.stageDate || "Date not stated"} · {item.deliveryWindow || "Delivery window not stated"}</small></div><span>{titleCase(item.stage)}</span>{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" aria-label={"Open source for " + item.system}><ArrowUpRight size={14}/></a>}</article>)}
          {!serviceProcurement.length && <p className="india-empty">{loading ? "Loading procurement…" : "No acquisition records are currently linked to this service."}</p>}
        </section>
      </div>

      <div className="india-profile-section-head india-equipment-heading">
        <div><span className="india-kicker">04 / EQUIPMENT DIRECTORY</span><h2>Platform <em>records.</em></h2></div>
        <button className="india-outline-button" onClick={() => onOpenInventory(selectedService)}>Full inventory <ArrowUpRight size={14}/></button>
      </div>
      {error && <p className="india-error" role="alert">{error}</p>}
      <div className="india-platform-grid">
        {featured.map((item) => {
          const image = getEquipmentImage(item.platform);
          const imageUrl = image?.src ?? item.imageUrl;
          return <article className="india-platform-card" key={item.id}>
          <div className="india-platform-image">
            {imageUrl ? <img src={imageUrl} alt={image?.alt ?? item.platform + " representative image"} loading="lazy" referrerPolicy="no-referrer"/> : <div className="india-image-placeholder"><Crosshair size={30}/><span>IMAGE NOT VERIFIED</span></div>}
            <span>{titleCase(item.quantityStatus)}</span>
          </div>
          {image && <div className="india-image-credit">Photo: {image.credit} · {image.licence} · <a href={image.sourcePage} target="_blank" rel="noreferrer">Image source</a></div>}
          <div className="india-platform-content">
            <small>{item.category}{item.variant ? " · " + item.variant : ""}</small>
            <h3>{item.platform}</h3>
            <p>{item.capabilitySummary || item.definition}</p>
            <div className="india-platform-facts"><span>Quantity <b>{item.quantity == null ? "Not stated" : item.quantity.toLocaleString("en-IN")}</b></span><span>Origin <b>{item.originCountry || "Not stated"}</b></span></div>
            <details><summary>Technical profile & evidence</summary>
              <p><b>Role:</b> {item.role || "Not stated"} · <b>Manufacturer:</b> {item.manufacturer || "Not stated"}</p>
              <p><b>Procurement:</b> {item.procurementYear ?? "Not stated"} · <b>Inducted:</b> {item.inductedYear ?? "Not stated"}</p>
              {item.technicalProfile && Object.entries(item.technicalProfile).map(([key, value]) => <p key={key}><b>{titleCase(key)}:</b> {value}</p>)}
              {item.dataLimitations && <p className="india-caveat">{item.dataLimitations}</p>}
              <p><b>Evidence:</b> {item.sourceId} · {item.confidence || "Confidence not stated"} · {item.asOfDate || "As-of date not stated"}</p>
              {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={13}/></a>}
            </details>
          </div>
        </article>;
        })}
      </div>
      <div className="india-integrity-note"><strong>How to read these figures</strong><p>These are catalogue-record counts, not total aircraft, ships, tanks or personnel. A platform quantity may be unknown, class-level or tied to a specific reporting date. Orders, planned systems and in-service equipment are not combined. Each platform record retains its own evidence and limitations.</p></div>
    </section>
  );
}
