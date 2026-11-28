import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Crosshair, Search, Ship, Plane, Shield, ChevronDown, PackageCheck } from "lucide-react";
import { apiGet } from "../../services/api";
import "./catalogue.css";

type InventoryItem = {
  id: string; service: string; category: string; platform: string; quantity: number | null;
  quantityStatus: string; definition: string; confidence: string; verificationStatus: string;
  sourceId: string; sourceUrl?: string; originCountry: string; procurementYear: number | null;
  inductedYear: number | null; role: string; variant?: string; manufacturer?: string;
  capabilitySummary?: string; dataLimitations?: string; imageUrl?: string;
  technicalProfile?: Record<string, string>;
};
type ProcurementItem = {
  id: string; service: string; system: string; quantityText: string; quantity: number | null;
  stage: string; stageDate: string; deliveryWindow: string; verificationStatus: string;
  sourceUrl: string; notes: string;
};
type Service = "All" | "Army" | "Navy" | "Air Force";
type Mode = "inventory" | "procurement";

const services: Array<{ name: Service; code: string; detail: string; icon: typeof Shield }> = [
  { name: "Army", code: "IA", detail: "Land systems · Mobility · Fires · Air defence", icon: Shield },
  { name: "Navy", code: "IN", detail: "Surface fleet · Submarines · Naval aviation", icon: Ship },
  { name: "Air Force", code: "IAF", detail: "Combat aircraft · Support fleet · Air defence", icon: Plane },
  { name: "All", code: "TRI-SERVICE", detail: "Cross-service catalogue", icon: Crosshair },
];

const label = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const statusTone = (value: string) => /service|inducted|active/i.test(value) ? "current" : /ordered|contract/i.test(value) ? "ordered" : /planned|development|prototype/i.test(value) ? "planned" : "reported";

export default function DefenceCatalogue() {
  const [mode, setMode] = useState<Mode>("inventory");
  const [service, setService] = useState<Service>("All");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState("All statuses");
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [procurement, setProcurement] = useState<ProcurementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([
      apiGet<{ items?: InventoryItem[] }>("/api/inventory"),
      apiGet<{ items?: ProcurementItem[] }>("/api/future-procurement"),
    ]).then(([catalog, pipeline]) => {
      if (!alive) return;
      setInventory(catalog.items ?? []);
      setProcurement(pipeline.items ?? []);
    }).catch((reason: unknown) => {
      if (!alive) return;
      setError(reason instanceof Error ? reason.message : "Catalogue data is unavailable.");
    }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const categories = useMemo(() => ["All categories", ...new Set(inventory.filter(x => service === "All" || x.service.toLowerCase() === service.toLowerCase()).map(x => x.category).filter(Boolean).sort())], [inventory, service]);
  const statuses = useMemo(() => ["All statuses", ...new Set(inventory.map(x => x.quantityStatus).filter(Boolean).sort())], [inventory]);
  const visibleInventory = useMemo(() => inventory.filter(item =>
    (service === "All" || item.service.toLowerCase() === service.toLowerCase()) &&
    (category === "All categories" || item.category === category) &&
    (status === "All statuses" || item.quantityStatus === status) &&
    (!query || [item.platform,item.category,item.service,item.role,item.variant || "",item.manufacturer || "",item.originCountry,item.capabilitySummary || ""].join(" ").toLowerCase().includes(query.toLowerCase()))
  ), [inventory, service, category, status, query]);
  const visibleProcurement = useMemo(() => procurement.filter(item =>
    (service === "All" || item.service.toLowerCase() === service.toLowerCase()) &&
    (!query || [item.system,item.service,item.stage,item.notes,item.deliveryWindow].join(" ").toLowerCase().includes(query.toLowerCase()))
  ), [procurement, service, query]);
  const serviceCount = (name: Service) => inventory.filter(item => name === "All" || item.service.toLowerCase() === name.toLowerCase()).length;

  return <section className="defence-catalogue">
    <div className="catalogue-masthead">
      <div className="catalogue-masthead-copy">
        <span className="catalogue-eyebrow"><i/> RAKSHA ATLAS · DEFENCE INDUSTRY & CAPABILITY DIRECTORY</span>
        <h1>India’s defence<br/><em>capability catalogue.</em></h1>
        <p>Explore the equipment in service, the systems being built, and the programmes shaping the next generation of India’s armed forces.</p>
        <div className="catalogue-hero-actions">
          <button className={mode === "inventory" ? "selected" : ""} onClick={() => setMode("inventory")}>Explore inventory <ArrowUpRight size={15}/></button>
          <button className={mode === "procurement" ? "selected" : ""} onClick={() => setMode("procurement")}>Future acquisitions <ArrowUpRight size={15}/></button>
        </div>
      </div>
      <div className="catalogue-hero-panel">
        <div className="catalogue-panel-top"><span>CAPABILITY DIRECTORY</span><span>IND / 2026</span></div>
        <div className="catalogue-emblem"><Crosshair size={56} strokeWidth={1}/></div>
        <strong>FROM INVENTORY<br/>TO INDUSTRIAL CAPABILITY</strong>
        <p>Platforms · Programmes · Procurement · Indigenous production</p>
        <div className="catalogue-tricolour"><i/><i/><i/></div>
      </div>
    </div>

    <div className="catalogue-statline">
      <div><span>CATALOGUE RECORDS</span><strong>{loading ? "—" : inventory.length.toLocaleString("en-IN")}</strong><small>Equipment entries</small></div>
      <div><span>ACQUISITION TRACKER</span><strong>{loading ? "—" : procurement.length.toLocaleString("en-IN")}</strong><small>Procurement entries</small></div>
      <div><span>FORCE COVERAGE</span><strong>03</strong><small>Army · Navy · Air Force</small></div>
      <div><span>DATA STANDARD</span><strong>OPEN</strong><small>Public sources only</small></div>
    </div>

    <div className="catalogue-section-heading">
      <div><span className="catalogue-eyebrow">01 / SERVICE DIRECTORY</span><h2>Choose a <em>service.</em></h2></div>
      <p>Browse by force first. Equipment, lifecycle and acquisition details appear inside each catalogue entry.</p>
    </div>
    <div className="catalogue-service-grid">
      {services.map(item => { const Icon = item.icon; return <button key={item.name} className={service === item.name ? "catalogue-service-card active" : "catalogue-service-card"} onClick={() => { setService(item.name); setCategory("All categories"); }}>
        <span className="service-card-code">{item.code}</span><Icon size={25}/><strong>{item.name === "All" ? "All services" : "Indian " + item.name}</strong><small>{item.detail}</small><span className="service-card-count">{serviceCount(item.name)} entries <ArrowUpRight size={13}/></span>
      </button>; })}
    </div>

    <div className="catalogue-section-heading catalogue-results-heading">
      <div><span className="catalogue-eyebrow">02 / {mode === "inventory" ? "EQUIPMENT DIRECTORY" : "ACQUISITION PIPELINE"}</span><h2>{mode === "inventory" ? "Explore the" : "What comes"} <em>{mode === "inventory" ? "platforms." : "next."}</em></h2></div>
      <div className="catalogue-mode-switch"><button className={mode === "inventory" ? "active" : ""} onClick={() => setMode("inventory")}>In-service & reference</button><button className={mode === "procurement" ? "active" : ""} onClick={() => setMode("procurement")}>Procurement & future</button></div>
    </div>
    <div className="catalogue-filterbar">
      <label className="catalogue-search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search platform, class, manufacturer or role…"/>{query && <button onClick={() => setQuery("")}>Clear</button>}</label>
      {mode === "inventory" && <label className="catalogue-select"><span>Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={13}/></label>}
      {mode === "inventory" && <label className="catalogue-select"><span>Lifecycle</span><select value={status} onChange={e => setStatus(e.target.value)}>{statuses.map(value => <option key={value} value={value}>{label(value)}</option>)}</select><ChevronDown size={13}/></label>}
      <strong>{loading ? "Loading catalogue…" : mode === "inventory" ? visibleInventory.length + " platforms" : visibleProcurement.length + " programmes"}</strong>
    </div>
    {error && <div className="catalogue-error" role="alert">{error} Check that the API is running.</div>}
    {mode === "inventory" ? <div className="catalogue-card-grid">
      {visibleInventory.map(item => <article className="catalogue-platform-card" key={item.id}>
        <div className="platform-card-visual">
          {item.imageUrl ? <img src={item.imageUrl} alt={item.platform} loading="lazy"/> : <div className="platform-card-placeholder"><Crosshair size={38}/><span>{item.category}</span></div>}
          <span className="platform-service">{item.service}</span><span className="platform-lifecycle">{label(item.quantityStatus)}</span>
        </div>
        <div className="platform-card-content">
          <span className="platform-category">{item.category}{item.variant ? " / " + item.variant : ""}</span>
          <h3>{item.platform}</h3>
          <p>{item.capabilitySummary || item.definition}</p>
          <div className="platform-facts">
            <div><span>Quantity stated</span><strong>{item.quantity == null ? "Not stated" : item.quantity.toLocaleString("en-IN")}</strong></div>
            <div><span>Origin</span><strong>{item.originCountry || "Not stated"}</strong></div>
            <div><span>Manufacturer</span><strong>{item.manufacturer || (item.technicalProfile && item.technicalProfile.manufacturer) || "Not stated"}</strong></div>
            <div><span>Inducted</span><strong>{item.inductedYear || "—"}</strong></div>
          </div>
          <div className="platform-card-bottom"><span className={"catalogue-verification " + statusTone(item.verificationStatus)}>{label(item.verificationStatus)}</span><span>{item.confidence} confidence</span>{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">Evidence <ArrowUpRight size={12}/></a>}</div>
          {(item.role || item.technicalProfile || item.dataLimitations) && <details className="platform-more"><summary>Role & technical details</summary><p><b>Role:</b> {item.role || "Not stated"}</p>{item.technicalProfile && <div>{Object.entries(item.technicalProfile).map(([key,value]) => <span key={key}><b>{label(key)}:</b> {value}</span>)}</div>}{item.dataLimitations && <p>{item.dataLimitations}</p>}</details>}
        </div>
      </article>)}
    </div> : <div className="catalogue-procurement-grid">
      {visibleProcurement.map(item => <article className="catalogue-programme-card" key={item.id}>
        <div className="programme-card-top"><span>{item.service}</span><span className={"catalogue-verification " + statusTone(item.stage)}>{label(item.stage)}</span></div>
        <PackageCheck size={26}/><h3>{item.system}</h3><p>{item.notes || "Publicly reported acquisition entry. Refer to the linked source for the latest milestone."}</p>
        <div className="programme-card-facts"><div><span>Quantity</span><strong>{item.quantityText || "Not stated"}</strong></div><div><span>Milestone date</span><strong>{item.stageDate || "Not stated"}</strong></div><div><span>Delivery window</span><strong>{item.deliveryWindow || "Not stated"}</strong></div></div>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={13}/></a>
      </article>)}
    </div>}
    {!loading && mode === "inventory" && visibleInventory.length === 0 && <div className="catalogue-empty">No equipment matches these filters. Try another service or category.</div>}
    {!loading && mode === "procurement" && visibleProcurement.length === 0 && <div className="catalogue-empty">No acquisition records match these filters.</div>}
    <div className="catalogue-data-note"><strong>How to read this catalogue</strong><p>Inventory entries describe publicly documented platforms; procurement entries describe acquisition milestones. Contract quantities are not delivered quantities, planned systems are not in-service fleets, and unknown figures remain unreported. Each entry retains a link to its source. Articles and news remain in their separate section.</p></div>
  </section>;
}
