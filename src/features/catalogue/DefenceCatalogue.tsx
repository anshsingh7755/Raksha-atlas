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

const visualReferences: Array<{ match: RegExp; src: string; alt: string }> = [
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


type SourceAircraftObservation = {
  id: string; operator: string; category: string; platform: string; origin: string;
  activeCount: number | null; yearOverYearChange: number | null; orderedCount: number | null;
};
function SourceSnapshotPanel() {
  const [items, setItems] = useState<SourceAircraftObservation[]>([]);
  const [operator, setOperator] = useState("Indian Air Force");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<{ name: string; url: string; updatedAt: string } | null>(null);
  const [summary, setSummary] = useState<{ reportedTotalAircraft: number; reportedOnOrder: number; reportedAircraftTypes: number } | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiGet<{ items?: SourceAircraftObservation[]; source?: typeof source; summary?: typeof summary }>("/api/source-observations/aircraft")
      .then((data) => { setItems(data.items ?? []); setSource(data.source ?? null); setSummary(data.summary ?? null); })
      .catch(() => setItems([])).finally(() => setLoading(false));
  }, []);
  const visible = items.filter((item) =>
    (operator === "All operators" || item.operator === operator) &&
    [item.platform, item.category, item.origin].join(" ").toLowerCase().includes(query.toLowerCase())
  );
  return (
    <details className="source-snapshot">
      <summary>
        <span><strong>External source snapshot</strong><small>GlobalMilitary.net · source-reported aircraft rows · not merged into verified inventory</small></span>
        <span className="source-snapshot-count">{loading ? "Loading…" : `${items.length} rows`}</span>
      </summary>
      <div className="source-snapshot-body">
        <div className="source-snapshot-meta">
          <span>{summary ? `${summary.reportedTotalAircraft.toLocaleString("en-IN")} aircraft reported` : "Source totals unavailable"}</span>
          <span>{summary ? `+${summary.reportedOnOrder.toLocaleString("en-IN")} on order` : ""}</span>
          <span>{summary ? `${summary.reportedAircraftTypes} types` : ""}</span>
          {source && <a href={source.url} target="_blank" rel="noreferrer">Source · updated {source.updatedAt} <ArrowUpRight size={12}/></a>}
        </div>
        <div className="source-snapshot-filters">
          <select value={operator} onChange={(event) => setOperator(event.target.value)} aria-label="Filter source observations by operator">
            <option>Indian Air Force</option><option>Indian Army Aviation</option><option>Indian Navy</option><option>All operators</option>
          </select>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search aircraft or origin" aria-label="Search source observations"/>
          <span>{visible.length} results</span>
        </div>
        <div className="source-snapshot-table-wrap">
          <table className="source-snapshot-table">
            <thead><tr><th>Platform</th><th>Operator</th><th>Type</th><th>Origin</th><th>Active</th><th>YoY</th><th>Ordered</th></tr></thead>
            <tbody>{visible.map((item) => <tr key={item.id}>
              <td>{item.platform}</td><td>{item.operator}</td><td>{item.category}</td><td>{item.origin}</td>
              <td>{item.activeCount ?? "—"}</td><td>{item.yearOverYearChange == null ? "—" : item.yearOverYearChange > 0 ? `+${item.yearOverYearChange}` : item.yearOverYearChange}</td><td>{item.orderedCount ?? "—"}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p className="source-snapshot-note">Third-party reference only. Blank values are unknown, not zero. Operator rows may overlap; do not add them into a national total. Verify against official releases before changing the canonical inventory.</p>
      </div>
    </details>
  );
}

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

    <section className="catalogue-aerospace-feature" aria-label="Featured Indian aerospace programmes">
      <div className="aerospace-feature-heading">
        <span className="catalogue-eyebrow">FEATURED / INDIGENOUS AEROSPACE</span>
        <h2>India’s next chapter <em>takes flight.</em></h2>
        <p>Explore current platforms and future programme concepts. Images are illustrative and do not imply operational service.</p>
      </div>
      <div className="aerospace-feature-grid">
        <a className="aerospace-feature-card tejas-feature" href="https://www.ddpmod.gov.in/en/resources/products/lca-tejas" target="_blank" rel="noreferrer">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/HAL_Tejas_%28LA-5018%29_of_Squadron_18_Flying_Bullets.jpg/1280px-HAL_Tejas_%28LA-5018%29_of_Squadron_18_Flying_Bullets.jpg" alt="HAL Tejas light combat aircraft in flight" loading="lazy"/>
          <span className="aerospace-feature-meta">IN SERVICE / LIGHT COMBAT AIRCRAFT</span><strong>TEJAS</strong><small>Explore official platform details ↗</small>
        </a>
        <a className="aerospace-feature-card amca-feature" href="https://www.drdo.gov.in/" target="_blank" rel="noreferrer">
          <img src="https://static.langimg.com/nbt/thumb/121518500/advanced-medium-combat-aircraft.jpg?height=1200&imgsize=169622&resizemode=75&width=1920" alt="AMCA programme aircraft concept display" loading="lazy"/>
          <span className="aerospace-feature-meta">DEVELOPMENT PROGRAMME / STEALTH FIGHTER</span><strong>AMCA</strong><small>Programme concept imagery · DRDO ↗</small>
        </a>
        <a className="aerospace-feature-card imrh-feature" href="https://www.safran-group.com/pressroom/safran-hal-vont-creer-coentreprise-concevoir-produire-inde-moteurs-helicoptere-nouvelle-generation-2023-07-14" target="_blank" rel="noreferrer">
          <img src="https://www.safran-group.com/sites/default/files/crops/highlight_news/public/node/2177529/2023-02/IMRH%C2%A9HAL.jpg?itok=BXw1Uyt6" alt="HAL Indian Multi Role Helicopter programme concept" loading="lazy"/>
          <span className="aerospace-feature-meta">DEVELOPMENT PROGRAMME / MULTI-ROLE HELICOPTER</span><strong>IMRH</strong><small>HAL concept image · Safran ↗</small>
        </a>
      </div>
    </section>

    <div className="catalogue-statline">
      <div><span>CATALOGUE RECORDS</span><strong>{loading ? "—" : inventory.length.toLocaleString("en-IN")}</strong><small>Equipment entries</small></div>
      <div><span>ACQUISITION TRACKER</span><strong>{loading ? "—" : procurement.length.toLocaleString("en-IN")}</strong><small>Procurement entries</small></div>
      <div><span>FORCE COVERAGE</span><strong>03</strong><small>Army · Navy · Air Force</small></div>
      <div><span>DATA STANDARD</span><strong>OPEN</strong><small>Public sources only</small></div>
    </div>

    <SourceSnapshotPanel />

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
          {imageForPlatform(item) ? <img src={imageForPlatform(item)} alt={item.platform} loading="lazy" referrerPolicy="no-referrer"/> : <div className="platform-card-placeholder"><Crosshair size={38}/><span>{item.category}</span></div>}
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
