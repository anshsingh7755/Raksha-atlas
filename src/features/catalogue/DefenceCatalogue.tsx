import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Crosshair, Search, Ship, Plane, Shield, ChevronDown, PackageCheck } from "lucide-react";
import { apiGet } from "../../services/api";
import "./catalogue.css";
import BaseDirectory from "./BaseDirectory";

type InventoryItem = {
  id: string; service: string; category: string; platform: string; quantity: number | null;
  quantityStatus: string; definition: string; confidence: string; verificationStatus: string;
  sourceId: string; sourceUrl?: string; originCountry: string; procurementYear: number | null;
  inductedYear: number | null; role: string; variant?: string; manufacturer?: string;
  capabilitySummary?: string; dataLimitations?: string; imageUrl?: string;
  technicalProfile?: Record<string, string>; orderedQuantity?: number | null; retirementStatus?: string;
};
type ProcurementItem = {
  id: string; service: string; system: string; quantityText: string; quantity: number | null;
  stage: string; stageDate: string; deliveryWindow: string; verificationStatus: string;
  sourceUrl: string; notes: string;
};
type Service = "All" | "Army" | "Navy" | "Air Force";
type Mode = "inventory" | "procurement" | "bases";

const services: Array<{ name: Service; code: string; detail: string; icon: typeof Shield }> = [
  { name: "Army", code: "IA", detail: "Land systems · Mobility · Fires · Air defence", icon: Shield },
  { name: "Navy", code: "IN", detail: "Surface fleet · Submarines · Naval aviation", icon: Ship },
  { name: "Air Force", code: "IAF", detail: "Combat aircraft · Support fleet · Air defence", icon: Plane },
  { name: "All", code: "TRI-SERVICE", detail: "Cross-service catalogue", icon: Crosshair },
];

const label = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const statusTone = (value: string) => /service|inducted|active/i.test(value) ? "current" : /ordered|contract/i.test(value) ? "ordered" : /planned|development|prototype/i.test(value) ? "planned" : "reported";

const visualReferences: Array<{ match: RegExp; src: string; alt: string }> = [
  { match: /phalcon|awacs|aew&c|airborne early warning/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Beriev_A-50EI_Mainstay2009.jpg?width=1920", alt: "Indian Air Force Beriev A-50EI Phalcon AWACS" },
  { match: /tejas|lca|fighter|combat aircraft|su-30|rafale|mig-29|mirage/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL_Tejas_(LA-5018)_of_Squadron_18_Flying_Bullets.jpg?width=1920", alt: "HAL Tejas light combat aircraft" },
  { match: /amca|advanced medium combat/i, src: "https://imgeng.jagran.com/images/2025/06/19/article/image/Fighter-jet-1750343295680.webp", alt: "AMCA programme concept mock-up" },
  { match: /imrh|helicopter|prachand|rudra|dhruv|rotary/i, src: "https://www.safran-group.com/sites/default/files/crops/highlight_news/public/node/2177529/2023-02/IMRH%C2%A9HAL.jpg?itok=BXw1Uyt6", alt: "HAL IMRH helicopter concept" },
  { match: /carrier|vikrant|vikramaditya/i, src: "https://images.hindustantimes.com/img/2022/09/02/original/PTI08-25-2022-000224B-0_1662102535370_1662102535370.jpg", alt: "INS Vikrant aircraft carrier at sea" },
  { match: /submarine|kalvari|ari[h]?ant|shishumar|sindhughosh/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Kalvari_(S21)_at_sea.jpg?width=1920", alt: "INS Kalvari submarine at sea" },
  { match: /destroyer|frigate|corvette|warship|naval|ship/i, src: "https://laststandonzombieisland.com/wp-content/uploads/2024/01/indian-navy-destroyer-ins-kolkata-steams-during-malabar-2020.u.s.-navy-photo-by-drace-wilson.jpg?h=1146&w=1720", alt: "Indian Navy destroyer INS Kolkata" },
  { match: /arjun|t-90|bhishma|tank|armou?r|mbt/i, src: "https://www.defensenews.com/resizer/v2/M2FRXJJ74NHO7JVKACO3X47F6E.jpg?auth=b0daa412a7013f3eaa59734bf7d8347ca5000ab2ca8864e9b513767440515e68&height=1800&width=2700", alt: "Indian Army T-90 Bhishma main battle tank" },
  { match: /pinaka|rocket artillery|launcher/i, src: "https://www.globalsecurity.org/military/world/india/images/pinaka-image08.jpg", alt: "Pinaka multiple rocket launcher firing" },
  { match: /brahmos|missile|akash|agni|astra|pralay|qrsam|ngarm|helina/i, src: "https://www.thehawk.in/_next/image?q=75&url=https%3A%2F%2Fd2py10ayqu2jji.cloudfront.net%2F80ba9845-bb37-4bcd-a933-1b11c857e5cb%2F20260120326f-83fe6a15-0f6c-4c9c-810f-561740e460e8.jpg&w=1920", alt: "BrahMos mobile missile launcher" },
];
const imageForPlatform = (item: InventoryItem) =>
  item.imageUrl || visualReferences.find(({ match }) => match.test([item.platform,item.category,item.role,item.variant || ""].join(" ")))?.src;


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
          {(service === "Navy" || service === "Air Force") && <button className={mode === "bases" ? "selected" : ""} onClick={() => setMode("bases")}>Base directory <ArrowUpRight size={15}/></button>}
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
      {services.map(item => { const Icon = item.icon; return <button key={item.name} className={service === item.name ? "catalogue-service-card active" : "catalogue-service-card"} onClick={() => { setService(item.name); setCategory("All categories"); setMode("inventory"); }}>
        <span className="service-card-code">{item.code}</span><Icon size={25}/><strong>{item.name === "All" ? "All services" : "Indian " + item.name}</strong><small>{item.detail}</small><span className="service-card-count">{serviceCount(item.name)} entries <ArrowUpRight size={13}/></span>
      </button>; })}
    </div>

    <div className="catalogue-section-heading catalogue-results-heading">
      <div><span className="catalogue-eyebrow">02 / {mode === "inventory" ? "EQUIPMENT DIRECTORY" : mode === "bases" ? "BASE DIRECTORY" : "ACQUISITION PIPELINE"}</span><h2>{mode === "inventory" ? "Explore the" : mode === "bases" ? "Public infrastructure" : "What comes"} <em>{mode === "inventory" ? "platforms." : mode === "bases" ? "register." : "next."}</em></h2></div>
      <div className="catalogue-mode-switch"><button className={mode === "inventory" ? "active" : ""} onClick={() => setMode("inventory")}>In-service & reference</button><button className={mode === "procurement" ? "active" : ""} onClick={() => setMode("procurement")}>Procurement & future</button></div>
    </div>
    <div className="catalogue-filterbar">
      <label className="catalogue-search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search platform, class, manufacturer or role…"/>{query && <button onClick={() => setQuery("")}>Clear</button>}</label>
      {mode === "inventory" && <label className="catalogue-select"><span>Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={13}/></label>}
      {mode === "inventory" && <label className="catalogue-select"><span>Lifecycle</span><select value={status} onChange={e => setStatus(e.target.value)}>{statuses.map(value => <option key={value} value={value}>{label(value)}</option>)}</select><ChevronDown size={13}/></label>}
      <strong>{loading ? "Loading catalogue…" : mode === "inventory" ? visibleInventory.length + " platforms" : visibleProcurement.length + " programmes"}</strong>
    </div>
    {error && <div className="catalogue-error" role="alert">{error} Check that the API is running.</div>}
    {mode === "bases" ? <BaseDirectory service={service as "Navy" | "Air Force"} /> : mode === "inventory" ? <div className="inventory-table-wrap"><table className="inventory-modern-table"><thead><tr><th>Equipment / image</th><th>Service</th><th>Origin</th><th>Inducted</th><th>Listed quantity</th><th>Lifecycle</th><th>Evidence</th></tr></thead><tbody>
      {visibleInventory.map(item => { const retiring = /retir|phase.?out|withdraw/i.test(item.quantityStatus) || /retir|phase.?out|withdraw/i.test(item.retirementStatus || ""); const tone = retiring ? "retiring" : statusTone(item.quantityStatus); return <tr key={item.id}>
        <td><details className="inventory-row-detail"><summary><span className="inventory-thumb">{imageForPlatform(item) ? <img src={imageForPlatform(item)} alt="" loading="lazy"/> : <Crosshair size={20}/>}</span><span><strong>{item.platform}</strong><small>{item.category}{item.variant ? " · " + item.variant : ""}</small></span></summary>
          <div className="inventory-detail-panel"><p>{item.capabilitySummary || item.definition}</p><div className="inventory-detail-grid"><span><b>Role</b>{item.role || "Not stated"}</span><span><b>Manufacturer</b>{item.manufacturer || item.technicalProfile?.manufacturer || "Not stated"}</span><span><b>Procurement year</b>{item.procurementYear ?? "Not stated"}</span><span><b>Confidence</b>{item.confidence || "Not assessed"}</span><span><b>Range / endurance</b>{item.technicalProfile?.range || item.technicalProfile?.endurance || "Not publicly disclosed"}</span></div>{item.technicalProfile && <dl>{Object.entries(item.technicalProfile).map(([key,value]) => <div key={key}><dt>{label(key)}</dt><dd>{value}</dd></div>)}</dl>}{item.dataLimitations && <p className="inventory-caveat">{item.dataLimitations}</p>}{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={12}/></a>}</div>
        </details></td><td>{item.service}</td><td>{item.originCountry || "—"}</td><td>{item.inductedYear || "—"}</td><td><strong className={"inventory-quantity " + (/order|contract/i.test(item.quantityStatus) ? "ordered" : "")}>{item.quantity == null ? "—" : item.quantity.toLocaleString("en-IN")}</strong>{item.orderedQuantity != null && <small className="inventory-ordered">+{item.orderedQuantity.toLocaleString("en-IN")} ordered</small>}</td><td><span className={"inventory-status " + tone}>{retiring ? "Phasing out" : label(item.quantityStatus)}</span></td><td><span className={"catalogue-verification " + statusTone(item.verificationStatus)}>{label(item.verificationStatus)}</span>{item.sourceUrl && <a className="inventory-source-link" href={item.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>}</td>
      </tr>; })}
    </tbody></table></div> : <div className="catalogue-procurement-grid">{visibleProcurement.map(item => <article className="catalogue-programme-card" key={item.id}><div className="programme-card-top"><span>{item.service}</span><span className={"catalogue-verification " + statusTone(item.stage)}>{label(item.stage)}</span></div><PackageCheck size={24}/><h3>{item.system}</h3><p>{item.notes || "Public acquisition record. Open the source for the latest milestone."}</p><div className="programme-card-facts"><div><span>Quantity</span><strong>{item.quantityText || "Not stated"}</strong></div><div><span>Milestone</span><strong>{item.stageDate || "Not stated"}</strong></div><div><span>Delivery</span><strong>{item.deliveryWindow || "Not stated"}</strong></div></div>{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={12}/></a>}</article>)}</div>}
    {!loading && mode === "inventory" && visibleInventory.length === 0 && <div className="catalogue-empty">No equipment matches these filters. Try another service or category.</div>}
    {!loading && mode === "procurement" && visibleProcurement.length === 0 && <div className="catalogue-empty">No acquisition records match these filters.</div>}
    <div className="catalogue-data-note"><strong>How to read this catalogue</strong><p>Inventory entries describe publicly documented platforms; procurement entries describe acquisition milestones. Contract quantities are not delivered quantities, planned systems are not in-service fleets, and unknown figures remain unreported. Each entry retains a link to its source. Articles and news remain in their separate section.</p></div>
  </section>;
}
