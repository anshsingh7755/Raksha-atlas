import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Crosshair, Search, Ship, Plane, Shield, ChevronDown, PackageCheck } from "lucide-react";
import { apiGet } from "../../services/api";
import "./catalogue.css";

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
  { match: /netra|phalcon|awacs|aew&c/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/NetraAwacs.jpg?width=1600", alt: "DRDO Netra AEW&C aircraft" },
  { match: /c-17|globemaster/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Boeing_C-17_Globemaster_III,_Indian_Air_Force.jpg?width=1600", alt: "Indian Air Force C-17 Globemaster III" },
  { match: /c-295/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/C-295_Indian_Air_Force.jpg?width=1600", alt: "Indian Air Force C-295" },
  { match: /prachand|light combat helicopter|lch/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL_Prachand_during_a_flight.jpg?width=1600", alt: "HAL Prachand light combat helicopter" },
  { match: /amca|advanced medium combat/i, src: "https://www.drdo.gov.in/", alt: "AMCA programme reference" },
  { match: /imrh/i, src: "https://www.safran-group.com/sites/default/files/crops/highlight_news/public/node/2177529/2023-02/IMRH%C2%A9HAL.jpg?itok=BXw1Uyt6", alt: "HAL IMRH helicopter concept" },
  { match: /carrier|vikrant|vikramaditya/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Vikrant_(R11)_at_sea.jpg?width=1600", alt: "Indian aircraft carrier" },
  { match: /submarine|kalvari|ari[h]?ant|shishumar|sindhughosh/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Kalvari_(S21)_at_sea.jpg?width=1600", alt: "Indian Navy submarine" },
  { match: /destroyer|frigate|corvette|warship|naval|ship/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Indian_Navy_ship_at_sea.jpg?width=1600", alt: "Indian Navy surface combatant" },
  { match: /arjun|t-90|bhishma|tank|armou?r|mbt/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Arjun_MK1A_field_trials.jpg?width=1600", alt: "Indian Army armoured vehicle" },
  { match: /pinaka|rocket artillery|launcher/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/Pinaka_Multiple_Barrel_Rocket_Launcher.jpg?width=1600", alt: "Indian rocket artillery system" },
  { match: /brahmos|missile|akash|agni|astra|pralay|qrsam|ngarm|helina/i, src: "https://commons.wikimedia.org/wiki/Special:FilePath/BrahMos_missile.jpg?width=1600", alt: "Indian missile system" },
];
const imageForPlatform = (item: InventoryItem) =>
  item.imageUrl || visualReferences.find(({ match }) => match.test([item.platform,item.category,item.role,item.variant || ""].join(" ")))?.src;  const categoryOrder = [
    "Fighter aircraft","Multirole fighter","Light combat aircraft","Strike aircraft","Fighter aircraft procurement","Multirole fighter procurement",
    "AEW&C / AWACS","AEW&C aircraft","Airborne early warning and control aircraft","Aerial refuelling","Aerial refuelling aircraft","Tanker / refueller",
    "Transport aircraft","Strategic transport aircraft","Tactical transport aircraft","Light transport aircraft","VIP transport aircraft",
    "Trainer aircraft","Basic trainer aircraft","Fighter trainer","Maritime patrol aircraft","Reconnaissance aircraft","Attack helicopter","Light combat helicopter","Utility helicopter","Transport helicopter","Naval helicopter","Light utility helicopter","UAV","UCAV","Remotely piloted aircraft","Uncrewed aerial system",
    "Aircraft carrier","Destroyer","Frigate","Corvette","Submarine","Attack submarine","Diesel-electric attack submarine","Ballistic missile submarine","Nuclear ballistic missile submarine","Nuclear-powered attack submarine","Amphibious assault ship","Amphibious transport dock","Landing ship tank","Fleet replenishment ship","Patrol vessel","Shallow water vessel","Survey vessel","Mine countermeasure vessel",
    "Tank","Main battle tank","Light tank","Tracked IFV","Tracked infantry fighting vehicle","Wheeled IFV","Armoured personnel carrier","Armoured vehicle","Artillery","Self-propelled artillery","Towed artillery","Ultra-light howitzer","Rocket artillery","Multiple rocket launcher",
    "Air defence system","Air defence missile system","Air defence missile","Air defence radar","Air surveillance radar","Radar system","Missile","Anti-ship missile","Air-to-air missile","Anti-tank guided missile","Surface-to-surface missile","Heavyweight torpedo","Small arms"
  ];
  const categoryRank = (value: string) => { const i = categoryOrder.findIndex(x => x.toLowerCase() === value.toLowerCase()); return i < 0 ? 999 : i; };
  const categories = useMemo(() => ["All categories", ...new Set(inventory.filter(x => service === "All" || x.service.toLowerCase() === service.toLowerCase()).map(x => x.category).filter(Boolean))].sort((a,b) => a === "All categories" ? -1 : b === "All categories" ? 1 : categoryRank(a)-categoryRank(b) || a.localeCompare(b)), [inventory, service]);
  const statuses = useMemo(() => ["All statuses", ...new Set(inventory.map(x => x.quantityStatus).filter(Boolean).sort())], [inventory]);
  const visibleInventory = useMemo(() => inventory.filter(item =>
    (service === "All" || item.service.toLowerCase() === service.toLowerCase()) &&
    (category === "All categories" || item.category === category) &&
    (status === "All statuses" || item.quantityStatus === status) &&
    (!query || [item.platform,item.category,item.service,item.role,item.variant || "",item.manufacturer || "",item.originCountry,item.capabilitySummary || ""].join(" ").toLowerCase().includes(query.toLowerCase()))
  ).sort((a,b) => categoryRank(a.category)-categoryRank(b.category) || a.platform.localeCompare(b.platform)), [inventory, service, category, status, query]);
  const inventoryGroups = useMemo(() => {
    const grouped = new Map<string, InventoryItem[]>();
    for (const item of visibleInventory) grouped.set(item.category, [...(grouped.get(item.category) ?? []), item]);
    return [...grouped.entries()].sort(([a],[b]) => categoryRank(a)-categoryRank(b) || a.localeCompare(b)).map(([name,items]) => ({name,items}));
  }, [visibleInventory]);
  const summarizeRows = (rows: InventoryItem[]) => {
    const eligible = rows.filter(item => item.rollupTreatment !== "exclude" && Number.isFinite(item.quantity));
    const sum = (pattern: RegExp) => eligible.reduce((total,item) => total + (pattern.test(item.quantityStatus) ? Number(item.quantity) : 0),0);
    return {
      current: sum(/^(in_service|active|operational)$/i),
      ordered: sum(/^(ordered|contracted|in_production)$/i),
      numeric: eligible.length,
      excluded: rows.filter(item => item.rollupTreatment === "exclude").length,
      unknown: rows.filter(item => item.quantity == null && item.rollupTreatment !== "exclude").length
    };
  };
  const serviceCount = (name: Service) => inventory.filter(item => name === "All" || item.service.toLowerCase() === name.toLowerCase()).length;
  const serviceTotals = useMemo(() => summarizeRows(inventory.filter(item => service === "All" || item.service.toLowerCase() === service.toLowerCase())), [inventory, service]);
    {mode === "inventory" ? <div className="catalogue-inventory-groups">
      {inventoryGroups.map((group,index) => { const totals = summarizeRows(group.items); return <section className="catalogue-category-section" key={group.name}>
        <header className="catalogue-category-heading"><div><span className="catalogue-eyebrow">PHASE {String(index+1).padStart(2,"0")} / EQUIPMENT CATEGORY</span><h3>{label(group.name)}</h3><small>{group.items.length} catalogue records</small></div><div className="catalogue-category-totals"><span><b>{totals.current.toLocaleString("en-IN")}</b> listed in service</span><span><b>{totals.ordered.toLocaleString("en-IN")}</b> ordered / in production</span></div></header>
        <div className="catalogue-card-grid">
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
        </div>
      </section>; })}
    </div> : <div className="catalogue-procurement-grid">
      {visibleProcurement.map(item => <article className="catalogue-programme-card" key={item.id}>
        <div className="programme-card-top"><span>{item.service}</span><span className={"catalogue-verification " + statusTone(item.stage)}>{label(item.stage)}</span></div>
        <PackageCheck size={26}/><h3>{item.system}</h3><p>{item.notes || "Publicly reported acquisition entry. Refer to the linked source for the latest milestone."}</p>
        <div className="programme-card-facts"><div><span>Quantity</span><strong>{item.quantityText || "Not stated"}</strong></div><div><span>Milestone date</span><strong>{item.stageDate || "Not stated"}</strong></div><div><span>Delivery window</span><strong>{item.deliveryWindow || "Not stated"}</strong></div></div>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open source record <ArrowUpRight size={13}/></a>
      </article>)}
    </div>}

