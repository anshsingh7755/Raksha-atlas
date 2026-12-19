import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Crosshair, Search, Ship, Plane, Shield, ChevronDown, PackageCheck } from "lucide-react";
import { apiGet } from "../../services/api";
import "./catalogue.css";
import EquipmentProfile from "./EquipmentProfile";
import EquipmentProfileVisual from "./EquipmentProfileVisual";

type InventoryItem = {
  id: string; service: string; category: string; platform: string; quantity: number | null;
  quantityStatus: string; definition: string; confidence: string; verificationStatus: string;
  sourceId: string; sourceUrl?: string; originCountry: string; procurementYear: number | null;
  inductedYear: number | null; role: string; variant?: string; manufacturer?: string;
  capabilitySummary?: string; dataLimitations?: string; imageUrl?: string;
  technicalProfile?: Record<string, string | number>;
  technicalProfileSources?: Array<{ name: string; url: string; note?: string; checkedAt?: string }>;
};
type ProcurementItem = {
  id: string; service: string; system: string; quantityText: string; quantity: number | null;
  stage: string; stageDate: string; deliveryWindow: string; verificationStatus: string;
  sourceUrl: string; notes: string;
};
type Service = "All" | "Army" | "Navy" | "Air Force";
type Mode = "inventory" | "procurement";
type InventoryLayout = "list" | "cards";

const services: Array<{ name: Service; code: string; detail: string; icon: typeof Shield }> = [
  { name: "Army", code: "IA", detail: "Land systems · Mobility · Fires · Air defence", icon: Shield },
  { name: "Navy", code: "IN", detail: "Surface fleet · Submarines · Naval aviation", icon: Ship },
  { name: "Air Force", code: "IAF", detail: "Combat aircraft · Support fleet · Air defence", icon: Plane },
  { name: "All", code: "TRI-SERVICE", detail: "Cross-service catalogue", icon: Crosshair },
];

const label = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const statusTone = (value: string) => /service|inducted|active/i.test(value) ? "current" : /ordered|contract/i.test(value) ? "ordered" : /planned|development|prototype/i.test(value) ? "planned" : "reported";
const equipmentDomain = (item: InventoryItem) => {
  const value = `${item.category} ${item.platform} ${item.role}`.toLowerCase();
  if (/torpedo|naval mine|sea mine/.test(value)) return "Naval weapons & anti-submarine warfare";
  if (/submarine|submersible/.test(value)) return "Submarine forces";
  if (/frigate|destroyer|corvette|aircraft carrier|landing ship|landing craft|patrol vessel|surface vessel|shipborne|warship|naval mine|uncrewed surface|unmanned surface/.test(value)) return "Surface fleet & naval systems";
  if (/fighter trainer|fighter aircraft|combat aircraft|trainer aircraft|trainer|transport aircraft|helicopter|aircraft|aerial refuell|maritime patrol aircraft|awacs|ae\s*&\s*c|uav|ucav|drone|remotely piloted|pseudo-satellite|rpas/.test(value)) return "Aviation & uncrewed air systems";
  if (/artillery|howitzer|rocket artillery|mortar|gun system|naval gun/.test(value)) return "Artillery & fires";
  if (/missile|rocket|air defence|anti-tank guided|torpedo|loitering munition|munition|counter-uas|mine/.test(value)) return "Missiles & air defence";
  if (/tank|armou?r|vehicle|mobility|ifv|apc|tracked|all-terrain|atv|bridge|recovery|logistics|truck|pickup/.test(value)) return "Land vehicles & armour";
  if (/radar|sensor|electronic warfare|communications|intelligence|satellite|space|surveillance|elint|fire-control|acoustic/.test(value)) return "Sensors, networks & space";
  return "Support & specialist systems";
};

export default function DefenceCatalogue() {
  const [mode, setMode] = useState<Mode>("inventory");
  const [layout, setLayout] = useState<InventoryLayout>("list");
  const [service, setService] = useState<Service>("All");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState("All statuses");
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [procurement, setProcurement] = useState<ProcurementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProfile, setSelectedProfile] = useState<InventoryItem | null>(null);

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
  const groupedInventory = useMemo(() => {
    const groups = new Map<string, InventoryItem[]>();
    const sorted = [...visibleInventory].sort((a, b) =>
      a.service.localeCompare(b.service) || a.category.localeCompare(b.category) || a.platform.localeCompare(b.platform)
    );
    for (const item of sorted) {
      const key = `${item.service} · ${equipmentDomain(item)}`;
      const group = groups.get(key) ?? [];
      group.push(item);
      groups.set(key, group);
    }
    return Array.from(groups, ([title, items]) => ({ title, items }));
  }, [visibleInventory]);
  const overviewStats = useMemo(() => {
    const scoped = service === "All" ? inventory : inventory.filter(item => item.service.toLowerCase() === service.toLowerCase());
    const technical = scoped.filter(item => item.technicalProfile && Object.keys(item.technicalProfile).length > 0).length;
    const sourced = scoped.filter(item => Boolean(item.sourceUrl || item.sourceId)).length;
    const quantities = scoped.filter(item => item.quantity !== null && item.quantity !== undefined).length;
    const domainCounts = new Map<string, number>();
    for (const item of scoped) { const domain = equipmentDomain(item); domainCounts.set(domain, (domainCounts.get(domain) ?? 0) + 1); }
    const topCategories = Array.from(domainCounts, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8);
    return { total: scoped.length, technical, sourced, quantities, domains: domainCounts.size, topCategories };
  }, [inventory, service]);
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

    <div className="catalogue-section-heading">
      <div><span className="catalogue-eyebrow">01 / SERVICE DIRECTORY</span><h2>Choose a <em>service.</em></h2></div>
      <p>Browse by force first. Equipment, lifecycle and acquisition details appear inside each catalogue entry.</p>
    </div>
    <div className="catalogue-service-grid">
      {services.map(item => { const Icon = item.icon; return <button key={item.name} className={service === item.name ? "catalogue-service-card active" : "catalogue-service-card"} onClick={() => { setService(item.name); setCategory("All categories"); }}>
        <span className="service-card-code">{item.code}</span><Icon size={25}/><strong>{item.name === "All" ? "All services" : "Indian " + item.name}</strong><small>{item.detail}</small><span className="service-card-count">{serviceCount(item.name)} entries <ArrowUpRight size={13}/></span>
      </button>; })}
    </div>

    <section className="inventory-overview" aria-label="Inventory data coverage overview">
      <div className="inventory-overview-heading">
        <div><span className="catalogue-eyebrow">PUBLIC INVENTORY REGISTER / DATA COVERAGE</span><h2>{service === "All" ? "All-services" : "Indian " + service} <em>inventory.</em></h2></div>
        <span className="inventory-overview-asof">CURRENT DATASET · RECORD COUNTS, NOT FLEET STRENGTH</span>
      </div>
      <div className="inventory-overview-metrics">
        <div><span>PLATFORM RECORDS</span><strong>{overviewStats.total.toLocaleString("en-IN")}</strong><small>Equipment and system entries</small></div>
        <div><span>TECHNICAL PROFILES</span><strong>{overviewStats.technical.toLocaleString("en-IN")}</strong><small>Records with specifications</small></div>
        <div><span>SOURCE-LINKED RECORDS</span><strong>{overviewStats.sourced.toLocaleString("en-IN")}</strong><small>At least one source reference</small></div>
        <div><span>QUANTITY FIELDS</span><strong>{overviewStats.quantities.toLocaleString("en-IN")}</strong><small>Reported quantity values present</small></div>
      </div>
      <div className="inventory-overview-lower">
        <div><span className="inventory-overview-subtitle">EQUIPMENT DOMAINS</span><strong>{overviewStats.domains} domains</strong><small>In the current {service === "All" ? "tri-service and joint" : service} register</small></div>
        <div className="inventory-category-bars">{overviewStats.topCategories.map(category => <div className="inventory-category-bar" key={category.name}><span>{category.name}</span><i><b style={{width: (category.count / Math.max(1, overviewStats.topCategories[0]?.count ?? 1) * 100) + "%"}}/></i><strong>{category.count}</strong></div>)}</div>
      </div>
      <p className="inventory-overview-note">These figures describe catalogue coverage only. Records, equipment types, class members and orders are not equivalent to active fleet totals, readiness or deployable strength. Domain groups are navigation categories; original item classifications remain on each record. Unknown values remain unreported.</p>
    </section>


    <div className="catalogue-section-heading catalogue-results-heading">
      <div><span className="catalogue-eyebrow">02 / {mode === "inventory" ? "EQUIPMENT DIRECTORY" : "ACQUISITION PIPELINE"}</span><h2>{mode === "inventory" ? "Explore the" : "What comes"} <em>{mode === "inventory" ? "platforms." : "next."}</em></h2></div>
      <div className="catalogue-mode-switch"><button className={mode === "inventory" ? "active" : ""} onClick={() => setMode("inventory")}>In-service & reference</button><button className={mode === "procurement" ? "active" : ""} onClick={() => setMode("procurement")}>Procurement & future</button></div>
    </div>
    <div className="catalogue-filterbar">
      <label className="catalogue-search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search platform, class, manufacturer or role…"/>{query && <button onClick={() => setQuery("")}>Clear</button>}</label>
      {mode === "inventory" && <label className="catalogue-select"><span>Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={13}/></label>}
      {mode === "inventory" && <label className="catalogue-select"><span>Lifecycle</span><select value={status} onChange={e => setStatus(e.target.value)}>{statuses.map(value => <option key={value} value={value}>{label(value)}</option>)}</select><ChevronDown size={13}/></label>}
      {mode === "inventory" && <div className="inventory-view-toggle" aria-label="Inventory display mode"><button className={layout === "list" ? "active" : ""} onClick={() => setLayout("list")}>List</button><button className={layout === "cards" ? "active" : ""} onClick={() => setLayout("cards")}>Cards</button></div>}
      <strong>{loading ? "Loading catalogue…" : mode === "inventory" ? visibleInventory.length + " platforms" : visibleProcurement.length + " programmes"}</strong>
    </div>
    {error && <div className="catalogue-error" role="alert">{error} Check that the API is running.</div>}
    {mode === "inventory" ? (layout === "list" ? <div className="inventory-table-wrap"><table className="inventory-table">
      <thead><tr><th>Equipment</th><th>Origin</th><th>Inducted</th><th>Reported quantity</th><th>Lifecycle</th><th>Evidence</th><th/></tr></thead>
      {groupedInventory.map(group => <tbody key={group.title}>
        <tr className="inventory-table-group"><th colSpan={7}>{group.title}<span>{group.items.length} records</span></th></tr>
        {group.items.map(item => <tr key={item.id}>
          <td><div className="inventory-table-equipment"><div className="inventory-table-thumb"><EquipmentProfileVisual name={item.platform} category={item.category} service={item.service} imageUrl={item.imageUrl}/></div><div><button className="inventory-table-name" type="button" onClick={() => setSelectedProfile(item)}>{item.platform}</button><small>{item.category}{item.variant ? " · " + item.variant : ""}</small><em>{item.service}</em></div></div></td>
          <td>{item.originCountry || "—"}</td>
          <td>{item.inductedYear || "—"}</td>
          <td><strong>{item.quantity == null ? "—" : item.quantity.toLocaleString("en-IN")}</strong><small>{item.quantity == null ? "Not stated" : label(item.quantityStatus)}</small></td>
          <td><span className={"catalogue-verification " + statusTone(item.verificationStatus)}>{label(item.verificationStatus)}</span></td>
          <td>{item.sourceUrl ? <a href={item.sourceUrl} target="_blank" rel="noreferrer">Source <ArrowUpRight size={12}/></a> : "—"}</td>
          <td><button className="inventory-table-open" type="button" onClick={() => setSelectedProfile(item)} aria-label={"Open " + item.platform + " profile"}><ArrowUpRight size={15}/></button></td>
        </tr>)}
      </tbody>)}
    </table></div> : <div className="catalogue-card-grid">
      {visibleInventory.map(item => <article className="catalogue-platform-card" key={item.id}>
        <div className="platform-card-visual">
          <EquipmentProfileVisual name={item.platform} category={item.category} service={item.service} imageUrl={item.imageUrl}/>
          <span className="platform-lifecycle">{label(item.quantityStatus)}</span>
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
          <button className="platform-profile-open" type="button" onClick={() => setSelectedProfile(item)}>Open equipment profile <ArrowUpRight size={14}/></button>
          {(item.role || item.technicalProfile || item.dataLimitations) && <details className="platform-more"><summary>Role & technical details</summary><p><b>Role:</b> {item.role || "Not stated"}</p>{item.technicalProfile && <div>{Object.entries(item.technicalProfile).map(([key,value]) => <span key={key}><b>{label(key)}:</b> {value}</span>)}</div>}{item.dataLimitations && <p>{item.dataLimitations}</p>}</details>}
        </div>
      </article>)}
    </div>) : <div className="catalogue-procurement-grid">
      {visibleProcurement.map(item => <article className="catalogue-programme-card" key={item.id}>
        <div className="programme-card-top"><span>{item.service}</span><span className={"catalogue-verification " + statusTone(item.stage)}>{label(item.stage)}</span></div>
        <PackageCheck size={26}/><h3>{item.system}</h3><p>{item.notes || "Publicly reported acquisition entry. Refer to the linked source for the latest milestone."}</p>
        <div className="programme-card-facts"><div><span>Quantity</span><strong>{item.quantityText || "Not stated"}</strong></div><div><span>Milestone date</span><strong>{item.stageDate || "Not stated"}</strong></div><div><span>Delivery window</span><strong>{item.deliveryWindow || "Not stated"}</strong></div></div>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={13}/></a>
      </article>)}
    </div>}
    {!loading && mode === "inventory" && visibleInventory.length === 0 && <div className="catalogue-empty">No equipment matches these filters. Try another service or category.</div>}
    {selectedProfile && <EquipmentProfile item={selectedProfile} onClose={() => setSelectedProfile(null)} />}
    {!loading && mode === "procurement" && visibleProcurement.length === 0 && <div className="catalogue-empty">No acquisition records match these filters.</div>}
    <div className="catalogue-data-note"><strong>How to read this catalogue</strong><p>Inventory entries describe publicly documented platforms; procurement entries describe acquisition milestones. Contract quantities are not delivered quantities, planned systems are not in-service fleets, and unknown figures remain unreported. Each entry retains a link to its source. Articles and news remain in their separate section.</p></div>
  </section>;
}
