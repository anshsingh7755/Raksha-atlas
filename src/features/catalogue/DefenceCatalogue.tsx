import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Crosshair, Search, Ship, Plane, Shield, ChevronDown, PackageCheck, Grid3X3, List, RotateCcw } from "lucide-react";
import { apiGet } from "../../services/api";
import "./catalogue.css";
import AircraftFleetRegister from "../aircraft/AircraftFleetRegister";
import MaritimeFleetRegister from "../navy/MaritimeFleetRegister";
import ArmyEquipmentRegister from "../army/ArmyEquipmentRegister";
import StrategicSystemsRegister from "../strategic/StrategicSystemsRegister";

type InventoryItem = {
  id: string; service: string; category: string; platform: string; quantity: number | null;
  quantityStatus: string; definition: string; confidence: string; verificationStatus: string;
  sourceId: string; sourceUrl?: string; originCountry: string; procurementYear: number | null;
  inductedYear: number | null; role: string; variant?: string; manufacturer?: string;
  capabilitySummary?: string; dataLimitations?: string; imageUrl?: string; asOfDate?: string;
  technicalProfile?: Record<string, string>;
  imageAttribution?: string;
  imageAttributionUrl?: string;
  rollupTreatment?: "exclude" | "include";
  rollupReason?: string;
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

const label = (value: string) => value.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const statusTone = (value: string) => /service|inducted|active/i.test(value) ? "current" : /ordered|contract/i.test(value) ? "ordered" : /planned|development|prototype/i.test(value) ? "planned" : "reported";

const visualReferences: Array<{ match: RegExp; src: string; alt: string }> = [
  { match: /rafale/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Indian_Air_Force_Rafale.jpg?width=1600", alt: "Indian Air Force Rafale fighter" },
  { match: /su-30|sukhoi/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Sukhoi_Su_30_MKI.jpg?width=1600", alt: "Indian Air Force Su-30MKI fighter" },
  { match: /tejas|lca/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL_Tejas_of_India_Air_Force_Squadron_18_Flying_Bullets.jpg?width=1600", alt: "Indian Air Force HAL Tejas" },
  { match: /netra|aew&c/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/NetraAwacs.jpg?width=1600", alt: "DRDO Netra AEW&C aircraft" },
  { match: /c-17|globemaster/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Boeing_C-17_Globemaster_III,_Indian_Air_Force.jpg?width=1600", alt: "Indian Air Force C-17 Globemaster III" },
  { match: /c-295/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/C-295_Indian_Air_Force.jpg?width=1600", alt: "Indian Air Force C-295" },
  { match: /prachand|light combat helicopter|lch/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL_Prachand_during_a_flight.jpg?width=1600", alt: "HAL Prachand light combat helicopter" },
];
const imageForPlatform = (item: InventoryItem) =>
  item.imageUrl || visualReferences.find(({ match }) => match.test([item.platform,item.category,item.role,item.variant || ""].join(" ")))?.src;

const canonicalCategory = (raw: string) => {
  const value = raw.toLowerCase();
  if (/procurement|programme|program|upgrade|overhaul|modernization|modernisation|development/.test(value)) return "Programmes & upgrades";
  if (/fighter|multirole fighter|light combat aircraft|strike aircraft/.test(value)) return "Combat aircraft";
  if (/trainer aircraft|trainer$|transport aircraft|tanker|refuelling|aerial refuelling|aew|early warning|awacs|maritime patrol|reconnaissance aircraft|vip transport/.test(value)) return "Support & surveillance aircraft";
  if (/helicopter/.test(value)) return "Helicopters";
  if (/uav|ucav|uncrewed|unmanned|rpas|loitering munition|high-altitude pseudo-satellite/.test(value)) return "Uncrewed systems";
  if (/submarine|midget submarine/.test(value)) return "Submarines";
  if (/carrier|destroyer|frigate|corvette|anti-submarine warfare craft|fast attack craft|interceptor craft/.test(value)) return "Naval combatants";
  if (/vessel|ship|craft|tug|landing craft|amphibious|survey|replenishment|mine countermeasure|diving support/.test(value)) return "Naval support & auxiliary";
  if (/tank|armour|armored|armoured|infantry fighting|ifv|personnel carrier|mobility vehicle|utility vehicle|logistics vehicle|mine-clearing|mine-laying|bridging vehicle|recovery vehicle|ambulance|motorcycle|pickup|staff transport|minibus/.test(value)) return "Land vehicles & armour";
  if (/artillery|howitzer|rocket launcher|rocket artillery|mortar|guided rocket/.test(value)) return "Artillery & fires";
  if (/missile|torpedo|mine|munition|ammunition|weapon|naval gun|precision guidance/.test(value)) return "Weapons & munitions";
  if (/air defence|air defense|radar|counter-uas|electronic warfare|electronic intelligence|acoustic|surveillance|fire-control|weapon sight|cbrn/.test(value)) return "Air defence, sensors & EW";
  if (/satellite|space/.test(value)) return "Space systems";
  if (/communications|command|capability|infrastructure|test infrastructure|simulator|training|power generation|propulsion|engine|safety system|protective equipment|bridging equipment/.test(value)) return "Support, C4ISR & infrastructure";
  return "Other equipment";
};
const canonicalCategoryOrder = [
  "Combat aircraft","Support & surveillance aircraft","Helicopters","Uncrewed systems",
  "Naval combatants","Submarines","Naval support & auxiliary",
  "Land vehicles & armour","Artillery & fires","Weapons & munitions",
  "Air defence, sensors & EW","Space systems","Support, C4ISR & infrastructure",
  "Programmes & upgrades","Other equipment"
];
const categoryRank = (value: string) => {
  const index = canonicalCategoryOrder.indexOf(value);
  return index < 0 ? 999 : index;
};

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
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [layout, setLayout] = useState<"grid" | "list">("list");
  const [collapsedCategories, setCollapsedCategories] = useState<string[]>([]);
  useEffect(() => { if (!selectedItem) return; const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setSelectedItem(null); }; window.addEventListener("keydown", closeOnEscape); return () => window.removeEventListener("keydown", closeOnEscape); }, [selectedItem]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const [catalogResult, pipelineResult] = await Promise.allSettled([
        apiGet<{ items?: InventoryItem[] }>("/api/inventory"),
        apiGet<{ items?: ProcurementItem[] }>("/api/future-procurement"),
      ]);
      if (!alive) return;
      const errors: string[] = [];
      if (catalogResult.status === "fulfilled") setInventory(catalogResult.value.items ?? []);
      else errors.push("Inventory: " + (catalogResult.reason instanceof Error ? catalogResult.reason.message : "unavailable"));
      if (pipelineResult.status === "fulfilled") setProcurement(pipelineResult.value.items ?? []);
      else errors.push("Procurement: " + (pipelineResult.reason instanceof Error ? pipelineResult.reason.message : "unavailable"));
      setError(errors.join(" · "));
      setLoading(false);
    };
    void load();
    return () => { alive = false; };
  }, []);

  const categories = useMemo(() => [
    "All categories",
    ...new Set(inventory
      .filter(item => service === "All" || item.service.toLowerCase() === service.toLowerCase())
      .map(item => canonicalCategory(item.category)))
  ].sort((a,b) => a === "All categories" ? -1 : b === "All categories" ? 1 : categoryRank(a)-categoryRank(b) || a.localeCompare(b)), [inventory, service]);
  const statuses = useMemo(() => ["All statuses", ...new Set(inventory.map(x => x.quantityStatus).filter(Boolean).sort())], [inventory]);
  const visibleInventory = useMemo(() => inventory.filter(item =>
    (service === "All" || item.service.toLowerCase() === service.toLowerCase()) &&
    (category === "All categories" || canonicalCategory(item.category) === category) &&
    (status === "All statuses" || item.quantityStatus === status) &&
    (!query || [item.platform,item.category,item.service,item.role,item.variant || "",item.manufacturer || "",item.originCountry,item.capabilitySummary || ""].join(" ").toLowerCase().includes(query.toLowerCase()))
  ).sort((a,b) => categoryRank(canonicalCategory(a.category))-categoryRank(canonicalCategory(b.category)) || a.platform.localeCompare(b.platform)), [inventory, service, category, status, query]);
  const inventoryGroups = useMemo(() => {
    const grouped = new Map<string, InventoryItem[]>();
    for (const item of visibleInventory) { const name = canonicalCategory(item.category); grouped.set(name, [...(grouped.get(name) ?? []), item]); }
    return [...grouped.entries()].sort(([a],[b]) => categoryRank(a)-categoryRank(b) || a.localeCompare(b)).map(([name,items]) => ({name,items}));
  }, [visibleInventory]);
  const summarizeRows = (rows: InventoryItem[]) => {
    const eligible = rows.filter(item => item.rollupTreatment !== "exclude" && Number.isFinite(item.quantity));
    const currentRows = eligible.filter(item => /^(in_service|active|operational)$/i.test(item.quantityStatus));
    const orderedRows = eligible.filter(item => /^(ordered|contracted|contract_signed|in_production)$/i.test(item.quantityStatus));
    const isOfficial = (item: InventoryItem) => /^(official|verified)$/i.test(item.verificationStatus);
    const sum = (list: InventoryItem[]) => list.reduce((total,item) => total + Number(item.quantity),0);
    return {
      currentOfficial: sum(currentRows.filter(isOfficial)),
      currentReported: sum(currentRows.filter(item => !isOfficial(item))),
      orderedOfficial: sum(orderedRows.filter(isOfficial)),
      orderedReported: sum(orderedRows.filter(item => !isOfficial(item))),
      numeric: eligible.length,
      excluded: rows.filter(item => item.rollupTreatment === "exclude").length,
      unknown: rows.filter(item => item.quantity == null && item.rollupTreatment !== "exclude").length
    };
  };
  const serviceCount = (name: Service) => inventory.filter(item => name === "All" || item.service.toLowerCase() === name.toLowerCase()).length;
  const serviceTotals = useMemo(() => summarizeRows(inventory.filter(item => service === "All" || item.service.toLowerCase() === service.toLowerCase())), [inventory, service]);

  const visibleProcurement = useMemo(() => procurement.filter(item =>
    (service === "All" || item.service.toLowerCase() === service.toLowerCase()) &&
    (!query || [item.system,item.service,item.stage,item.notes,item.deliveryWindow].join(" ").toLowerCase().includes(query.toLowerCase()))
  ), [procurement, service, query]);

  return <section className="defence-catalogue">
    {service === "Air Force" && mode === "inventory" && <AircraftFleetRegister />}
    {service === "Navy" && mode === "inventory" && <MaritimeFleetRegister />}
    {service === "Army" && mode === "inventory" && <ArmyEquipmentRegister />}
    {service === "All" && mode === "inventory" && <StrategicSystemsRegister />}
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

    <div className="catalogue-section-heading catalogue-results-heading">
      <div><span className="catalogue-eyebrow">02 / {mode === "inventory" ? "EQUIPMENT DIRECTORY" : "ACQUISITION PIPELINE"}</span><h2>{mode === "inventory" ? "Explore the" : "What comes"} <em>{mode === "inventory" ? "platforms." : "next."}</em></h2></div>
      <div className="catalogue-mode-switch"><button className={mode === "inventory" ? "active" : ""} onClick={() => setMode("inventory")}>In-service & reference</button><button className={mode === "procurement" ? "active" : ""} onClick={() => setMode("procurement")}>Procurement & future</button></div>
    </div>

    <div className="catalogue-filterbar">
      <label className="catalogue-search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search platform, class, manufacturer or role…"/>{query && <button onClick={() => setQuery("")}>Clear</button>}</label>
      {mode === "inventory" && <label className="catalogue-select"><span>Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={13}/></label>}
      {mode === "inventory" && <label className="catalogue-select"><span>Lifecycle</span><select value={status} onChange={e => setStatus(e.target.value)}>{statuses.map(value => <option key={value} value={value}>{label(value)}</option>)}</select><ChevronDown size={13}/></label>}
      {mode === "inventory" && <div className="catalogue-layout-switch" role="group" aria-label="Catalogue layout"><button type="button" className={layout === "grid" ? "active" : ""} onClick={() => setLayout("grid")} aria-pressed={layout === "grid"} title="Grid view"><Grid3X3 size={15}/><span>Cards</span></button><button type="button" className={layout === "list" ? "active" : ""} onClick={() => setLayout("list")} aria-pressed={layout === "list"} title="List view"><List size={15}/><span>List</span></button></div>}
      {(query || category !== "All categories" || status !== "All statuses") && <button type="button" className="catalogue-reset-filters" onClick={() => { setQuery(""); setCategory("All categories"); setStatus("All statuses"); }}><RotateCcw size={13}/> Reset filters</button>}
      <strong>{loading ? "Loading catalogue…" : mode === "inventory" ? visibleInventory.length + " platforms" : visibleProcurement.length + " programmes"}</strong>
    </div>
    {error && <div className="catalogue-error" role="alert">{error} Check that the API is running.</div>}
    {mode === "inventory" ? <><div className="catalogue-inventory-groups">
      {inventoryGroups.map((group,index) => { const totals = summarizeRows(group.items); const collapsed = collapsedCategories.includes(group.name); return <section className="catalogue-category-section" key={group.name}>
        <header className="catalogue-category-heading"><button type="button" className="catalogue-category-toggle" aria-expanded={!collapsed} onClick={() => setCollapsedCategories(current => collapsed ? current.filter(name => name !== group.name) : [...current, group.name])}><span className="catalogue-eyebrow">PHASE {String(index+1).padStart(2,"0")} / EQUIPMENT CATEGORY</span><h3>{label(group.name)}</h3><small>{group.items.length} equipment records</small></button><div className="catalogue-category-actions"><div className="catalogue-category-totals"><span><b>{totals.currentOfficial.toLocaleString("en-IN")}</b> official current</span><span><b>{totals.currentReported.toLocaleString("en-IN")}</b> reported current</span><span><b>{totals.orderedOfficial.toLocaleString("en-IN")}</b> official ordered</span><span><b>{totals.orderedReported.toLocaleString("en-IN")}</b> reported ordered</span></div><button type="button" className="catalogue-collapse-button" onClick={() => setCollapsedCategories(current => collapsed ? current.filter(name => name !== group.name) : [...current, group.name])}><ChevronDown size={15}/><span>{collapsed ? "Expand" : "Collapse"}</span></button></div></header>
        {!collapsed && <div className={layout === "grid" ? "catalogue-card-grid" : "catalogue-card-grid catalogue-card-list"}>
        {group.items.map(item => <article className="catalogue-platform-card catalogue-platform-card-clickable" key={item.id} role="button" tabIndex={0} aria-label={`Open ${item.platform} profile`} onClick={() => setSelectedItem(item)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedItem(item); } }}>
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
            <div className="platform-card-bottom"><span className={"catalogue-verification " + statusTone(item.verificationStatus)}>{label(item.verificationStatus)}</span><span>{item.confidence} confidence</span>{item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" onClick={event => event.stopPropagation()}>Evidence <ArrowUpRight size={12}/></a>}</div>
            <span className="platform-open-profile">Open full profile <ArrowUpRight size={13}/></span>
          </div>
        </article>)}
        </div>}
      </section>; })}
    </div>
        {mode === "inventory" && <div className="catalogue-service-totals"><div><span>OFFICIAL / VERIFIED · IN SERVICE</span><strong>{serviceTotals.currentOfficial.toLocaleString("en-IN")}</strong><small>Officially sourced numeric quantities.</small></div><div><span>REPORTED · IN SERVICE</span><strong>{serviceTotals.currentReported.toLocaleString("en-IN")}</strong><small>Secondary estimates; not an official readiness count.</small></div><div><span>OFFICIAL / VERIFIED · ORDERED</span><strong>{serviceTotals.orderedOfficial.toLocaleString("en-IN")}</strong><small>Contract quantities with official evidence.</small></div><div><span>REPORTED · ORDERED</span><strong>{serviceTotals.orderedReported.toLocaleString("en-IN")}</strong><small>Secondary-source contract quantities.</small></div><div><span>DATA COVERAGE</span><strong>{serviceTotals.numeric.toLocaleString("en-IN")}</strong><small>Numeric records · {serviceTotals.unknown} undisclosed · {serviceTotals.excluded} duplicate rows excluded.</small></div></div>}
    <p className="catalogue-summary-note">Totals are register sums for the selected service. They separate official evidence from reported estimates, exclude identified duplicate cohorts, and are not measures of readiness or deployable strength. Different equipment types are not directly comparable.</p>
    </> : <div className="catalogue-procurement-grid">
      {visibleProcurement.map(item => <article className="catalogue-programme-card" key={item.id}>
        <div className="programme-card-top"><span>{item.service}</span><span className={"catalogue-verification " + statusTone(item.stage)}>{label(item.stage)}</span></div>
        <PackageCheck size={26}/><h3>{item.system}</h3><p>{item.notes || "Publicly reported acquisition entry. Refer to the linked source for the latest milestone."}</p>
        <div className="programme-card-facts"><div><span>Quantity</span><strong>{item.quantityText || "Not stated"}</strong></div><div><span>Milestone date</span><strong>{item.stageDate || "Not stated"}</strong></div><div><span>Delivery window</span><strong>{item.deliveryWindow || "Not stated"}</strong></div></div>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={13}/></a>
      </article>)}
    </div>}
    {!loading && mode === "inventory" && visibleInventory.length === 0 && <div className="catalogue-empty">No equipment matches these filters. Try another service or category.</div>}
    {!loading && mode === "procurement" && visibleProcurement.length === 0 && <div className="catalogue-empty">No acquisition records match these filters.</div>}
    {selectedItem && <div className="platform-profile-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedItem(null); }}>
      <section className="platform-profile-modal" role="dialog" aria-modal="true" aria-labelledby="platform-profile-title">
        <button type="button" className="platform-profile-close" onClick={() => setSelectedItem(null)} aria-label="Close platform profile">×</button>
        <div className="platform-profile-visual">{imageForPlatform(selectedItem) ? <img src={imageForPlatform(selectedItem)} alt={selectedItem.platform} referrerPolicy="no-referrer"/> : <Crosshair size={54}/>}<span>{selectedItem.service} / {selectedItem.category}</span></div>
        <div className="platform-profile-body"><span className="catalogue-eyebrow">PLATFORM PROFILE / PUBLIC RECORD</span><span className="platform-profile-category">{canonicalCategory(selectedItem.category)} · {selectedItem.category}</span><h2 id="platform-profile-title">{selectedItem.platform}</h2>
          <p>{selectedItem.capabilitySummary || selectedItem.definition || "Public platform record."}</p>{selectedItem.rollupReason && <p className="platform-profile-limitation">Excluded from roll-up: {selectedItem.rollupReason}</p>}
          <div className="platform-profile-stats"><div><span>Listed quantity</span><strong>{selectedItem.quantity == null ? "Not stated" : selectedItem.quantity.toLocaleString("en-IN")}</strong></div><div><span>Lifecycle</span><strong>{label(selectedItem.quantityStatus)}</strong></div><div><span>Inducted</span><strong>{selectedItem.inductedYear || "Not stated"}</strong></div><div><span>Origin</span><strong>{selectedItem.originCountry || "Not stated"}</strong></div><div><span>Procurement year</span><strong>{selectedItem.procurementYear || "Not stated"}</strong></div><div><span>Variant</span><strong>{selectedItem.variant || "Not stated"}</strong></div><div><span>Manufacturer</span><strong>{selectedItem.manufacturer || selectedItem.technicalProfile?.manufacturer || "Not stated"}</strong></div><div><span>Role</span><strong>{selectedItem.role || "Not stated"}</strong></div></div>
          {selectedItem.technicalProfile && <><h3>Technical profile</h3><div className="platform-profile-tech">{Object.entries(selectedItem.technicalProfile).map(([key,value]) => <div key={key}><span>{label(key)}</span><strong>{String(value)}</strong></div>)}</div></>}
          <div className="platform-profile-evidence"><span className={"catalogue-verification " + statusTone(selectedItem.verificationStatus)}>{label(selectedItem.verificationStatus)} · {selectedItem.confidence} confidence</span><span>As of {selectedItem.asOfDate || "date not stated"}</span><span>Source ID: {selectedItem.sourceId || "Not assigned"}</span>{selectedItem.sourceUrl && <a href={selectedItem.sourceUrl} target="_blank" rel="noreferrer">Open primary evidence <ArrowUpRight size={13}/></a>}{selectedItem.imageAttribution && <span className="platform-image-credit">Image: {selectedItem.imageAttribution}{selectedItem.imageAttributionUrl && <> · <a href={selectedItem.imageAttributionUrl} target="_blank" rel="noreferrer">Credit / licence</a></>}</span>}</div>
          {selectedItem.dataLimitations && <p className="platform-profile-limitation">{selectedItem.dataLimitations}</p>}
        </div>
      </section>
    </div>}
    <div className="catalogue-data-note"><strong>How to read this catalogue</strong><p>Inventory entries describe publicly documented platforms; procurement entries describe acquisition milestones. Contract quantities are not delivered quantities, planned systems are not in-service fleets, and unknown figures remain unreported. Each entry retains a link to its source. Articles and news remain in their separate section.</p></div>
  </section>;
}
