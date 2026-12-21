import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { apiGet } from "../../services/api";
import "./army-equipment-register.css";

type ArmyRecord = {
  id: string; service: string; category: string; platform: string;
  quantity: number | null; quantityStatus: string; originCountry?: string;
  procurementYear?: number | null; inductedYear?: number | null; role?: string;
  definition?: string; confidence?: string; verificationStatus?: string;
  sourceId?: string; sourceUrl?: string; imageUrl?: string;
  imageAttribution?: string; imageAttributionUrl?: string;
  technicalProfile?: Record<string,string>; dataLimitations?: string;
  asOfDate?: string; rollupTreatment?: string; rollupReason?: string;
};

const landSystemsPattern = /tank|armou?red|infantry fighting|\bifv\b|\bapc\b|personnel carrier|artillery|howitzer|rocket|missile|air defence|air defense|radar|counter-uas|counter-drone|electronic warfare|loitering munition|uncrewed ground|unmanned ground|ugv|mobility vehicle|utility vehicle|protected mobility|mine-resistant|recovery vehicle|bridge laying|engineering vehicle|mortar carrier|tank destroyer|gun system|helicopter|light combat helicopter|utility helicopter|drone|aerial system|small arms|rifle|machine gun|ammunition|weapon sight|personal protective|helmet|body armour/i;
const statusLabel = (value: string) => value.replace(/_/g," ").replace(/\b\w/g, c => c.toUpperCase());
const statusClass = (value: string) => /service/i.test(value) ? "current" : /order|production|contract/i.test(value) ? "ordered" : /planned|pipeline|development|aon|tender/i.test(value) ? "future" : "reported";

export default function ArmyEquipmentRegister() {
  const [records,setRecords] = useState<ArmyRecord[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [query,setQuery] = useState("");
  const [status,setStatus] = useState("All stages");
  const [selected,setSelected] = useState<ArmyRecord|null>(null);

  useEffect(() => {
    let active = true;
    apiGet<{items?:ArmyRecord[]}>("/api/inventory?service=Army")
      .then(result => { if(active) setRecords(result.items ?? []); })
      .catch(reason => { if(active) setError(reason instanceof Error ? reason.message : "Army equipment register unavailable."); })
      .finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  },[]);

  const equipmentRecords = useMemo(() => records.filter(item =>
    landSystemsPattern.test([item.category,item.platform,item.role || ""].join(" "))
  ),[records]);
  const visible = useMemo(() => equipmentRecords.filter(item =>
    (status === "All stages" || (status === "Operational" ? /in_service/i.test(item.quantityStatus) :
      status === "Ordered / production" ? /ordered|production/i.test(item.quantityStatus) :
      /planned|pipeline|development|aon|tender/i.test(item.quantityStatus))) &&
    [item.platform,item.category,item.role,item.originCountry,item.definition,item.sourceId].join(" ").toLowerCase().includes(query.toLowerCase())
  ).sort((a,b) => a.platform.localeCompare(b.platform)),[equipmentRecords,status,query]);

  const totals = useMemo(() => ({
    operational: equipmentRecords.filter(x => /in_service/i.test(x.quantityStatus)).length,
    contracted: equipmentRecords.filter(x => /ordered|production/i.test(x.quantityStatus)).length,
    pipeline: equipmentRecords.filter(x => /planned|pipeline|development|aon|tender/i.test(x.quantityStatus)).length,
  }),[equipmentRecords]);

  return <section className="army-register-section">
    <div className="army-register-heading">
      <div><span className="army-register-kicker">INDIAN ARMY / PUBLIC REGISTER</span><h3>Land systems & <em>equipment</em></h3>
      <p>Source-driven Army inventory covering armour, mechanised infantry, artillery, missiles, air defence, mobility, engineering, uncrewed ground systems and Army aviation. Serviceable, ordered, planned and historical entries remain separate.</p></div>
      <div className="army-register-count"><b>{loading ? "—" : equipmentRecords.length}</b><span>source records</span></div>
    </div>
    <div className="army-register-stats">
      <div><b>{loading ? "—" : totals.operational}</b><span>Operational records</span></div>
      <div><b>{loading ? "—" : totals.contracted}</b><span>Ordered / production</span></div>
      <div><b>{loading ? "—" : totals.pipeline}</b><span>Pipeline records</span></div>
    </div>
    <div className="army-register-toolbar">
      <label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search platform, category, role, source…" /></label>
      <select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter Army equipment lifecycle"><option>All stages</option><option>Operational</option><option>Ordered / production</option><option>Planned / pipeline</option></select>
      <span>{visible.length} records</span>
    </div>
    {error && <p className="army-register-error">{error}</p>}
    {loading ? <p className="army-register-empty">Loading Army equipment records…</p> : <div className="army-register-list">
      {visible.map(item => <button type="button" className="army-register-row" key={item.id} onClick={()=>setSelected(item)}>
        <span className="army-register-row-main"><b>{item.platform}</b><small>{item.category} · {item.role || "Role not stated"}</small></span>
        <span className={"army-register-status "+statusClass(item.quantityStatus)}>{statusLabel(item.quantityStatus)}</span>
        <span className="army-register-quantity"><b>{item.quantity ?? "—"}</b><small>{item.quantity == null ? "not stated" : "source quantity"}</small></span>
        <ArrowUpRight size={15}/>
      </button>)}
      {!visible.length && <p className="army-register-empty">No Army equipment records match these filters.</p>}
    </div>}
    {selected && <div className="army-register-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}>
      <section className="army-register-dossier" role="dialog" aria-modal="true" aria-labelledby="maritime-dossier-title">
        <button className="army-register-close" type="button" onClick={()=>setSelected(null)} aria-label="Close naval platform dossier"><X size={19}/></button>
        {selected.imageUrl && <div className="army-register-image"><img src={selected.imageUrl} alt={selected.platform}/></div>}
        <div className="army-register-dossier-body">
          <span className="army-register-kicker">ARMY EQUIPMENT DOSSIER / {selected.id}</span><h3 id="maritime-dossier-title">{selected.platform}</h3>
          <p>{selected.definition || "No descriptive source note is available for this record."}</p>
          <div className="army-register-dossier-facts">
            <div><span>Lifecycle</span><b>{statusLabel(selected.quantityStatus)}</b></div>
            <div><span>Quantity</span><b>{selected.quantity ?? "Not stated"}</b></div>
            <div><span>Category</span><b>{selected.category}</b></div>
            <div><span>Origin</span><b>{selected.originCountry || "Not stated"}</b></div>
            <div><span>Procurement year</span><b>{selected.procurementYear ?? "Not stated"}</b></div>
            <div><span>Induction year</span><b>{selected.inductedYear ?? "Not stated"}</b></div>
            <div><span>Verification</span><b>{statusLabel(selected.verificationStatus || "not stated")}</b></div>
            <div><span>Confidence</span><b>{statusLabel(selected.confidence || "not stated")}</b></div>
            <div><span>As of</span><b>{selected.asOfDate || "Not stated"}</b></div>
            <div><span>Source ID</span><b>{selected.sourceId || "Not assigned"}</b></div>
          </div>
          {selected.technicalProfile && <div className="army-register-technical"><h4>Technical profile</h4><div>{Object.entries(selected.technicalProfile).map(([key,value])=><div key={key}><span>{statusLabel(key)}</span><b>{value}</b></div>)}</div></div>}
          {selected.dataLimitations && <p className="army-register-limitation"><b>Data limitation:</b> {selected.dataLimitations}</p>}
          {selected.rollupReason && <p className="army-register-limitation"><b>Roll-up treatment:</b> {selected.rollupReason}</p>}
          <div className="army-register-source-links">
            {selected.sourceUrl && <a href={selected.sourceUrl} target="_blank" rel="noreferrer">OPEN PRIMARY / REGISTER SOURCE <ArrowUpRight size={13}/></a>}
            {selected.imageAttributionUrl && <a href={selected.imageAttributionUrl} target="_blank" rel="noreferrer">IMAGE CREDIT: {selected.imageAttribution || "Attribution record"} <ArrowUpRight size={13}/></a>}
          </div>
        </div>
      </section>
    </div>}
  </section>;
}
