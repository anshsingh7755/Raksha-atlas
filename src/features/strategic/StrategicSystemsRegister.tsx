import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { apiGet } from "../../services/api";
import "./strategic-systems-register.css";

type StrategicRecord = {
  id: string; service: string; category: string; platform: string;
  quantity: number | null; quantityStatus: string; originCountry?: string;
  procurementYear?: number | null; inductedYear?: number | null; role?: string;
  definition?: string; confidence?: string; verificationStatus?: string;
  sourceId?: string; sourceUrl?: string; imageUrl?: string;
  imageAttribution?: string; imageAttributionUrl?: string;
  technicalProfile?: Record<string,string>; dataLimitations?: string;
  asOfDate?: string; rollupTreatment?: string; rollupReason?: string;
};

const strategicSystemsPattern = /ballistic missile|cruise missile|hypersonic|strategic missile|surface-to-surface missile|air-to-surface missile|air-to-air missile|anti-ship missile|anti-tank guided missile|air defence missile|air defense missile|surface-to-air missile|guided rocket|rocket ammunition|nuclear-powered ballistic missile submarine|ballistic missile submarine|ssbn|agni|prithvi|brahmos|nirbhay|sha urya|shaurya|k-series|k-15|k-4|astra|rudram|nag missile|mpatgm|vshorads|mrsam|akash|pinaka/i;
const statusLabel = (value: string) => value.replace(/_/g," ").replace(/\b\w/g, c => c.toUpperCase());
const statusClass = (value: string) => /service/i.test(value) ? "current" : /order|production|contract/i.test(value) ? "ordered" : /planned|pipeline|development|aon|tender/i.test(value) ? "future" : "reported";

export default function StrategicSystemsRegister() {
  const [records,setRecords] = useState<StrategicRecord[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [query,setQuery] = useState("");
  const [status,setStatus] = useState("All stages");
  const [selected,setSelected] = useState<StrategicRecord|null>(null);

  useEffect(() => {
    let active = true;
    apiGet<{items?:StrategicRecord[]}>("/api/inventory")
      .then(result => { if(active) setRecords(result.items ?? []); })
      .catch(reason => { if(active) setError(reason instanceof Error ? reason.message : "Strategic systems register unavailable."); })
      .finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  },[]);

  const strategicRecords = useMemo(() => records.filter(item =>
    strategicSystemsPattern.test([item.category,item.platform,item.role || ""].join(" "))
  ),[records]);
  const visible = useMemo(() => strategicRecords.filter(item =>
    (status === "All stages" || (status === "Operational" ? /in_service/i.test(item.quantityStatus) :
      status === "Contracted / production" ? /ordered|production/i.test(item.quantityStatus) :
      /planned|pipeline|development|aon|tender/i.test(item.quantityStatus))) &&
    [item.platform,item.category,item.role,item.originCountry,item.definition,item.sourceId].join(" ").toLowerCase().includes(query.toLowerCase())
  ).sort((a,b) => a.platform.localeCompare(b.platform)),[strategicRecords,status,query]);

  const totals = useMemo(() => ({
    operational: strategicRecords.filter(x => /in_service/i.test(x.quantityStatus)).length,
    contracted: strategicRecords.filter(x => /ordered|production/i.test(x.quantityStatus)).length,
    pipeline: strategicRecords.filter(x => /planned|pipeline|development|aon|tender/i.test(x.quantityStatus)).length,
  }),[strategicRecords]);

  return <section className="strategic-register-section">
    <div className="strategic-register-heading">
      <div><span className="strategic-register-kicker">INDIA / STRATEGIC SYSTEMS REGISTER</span><h3>Missiles & <em>strategic systems</em></h3>
      <p>Cross-service public-source register of ballistic and cruise missiles, strategic delivery platforms, air-defence missiles, guided rockets and related programmes. Nuclear association does not establish a weapon's nuclear role or current deployment; conventional, nuclear-associated, operational, ordered and proposed records remain distinct.</p></div>
      <div className="strategic-register-count"><b>{loading ? "—" : strategicRecords.length}</b><span>source records</span></div>
    </div>
    <div className="strategic-register-stats">
      <div><b>{loading ? "—" : totals.operational}</b><span>In-service records</span></div>
      <div><b>{loading ? "—" : totals.contracted}</b><span>Ordered / production</span></div>
      <div><b>{loading ? "—" : totals.pipeline}</b><span>Pipeline records</span></div>
    </div>
    <div className="strategic-register-toolbar">
      <label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search system, variant, role, source…" /></label>
      <select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter System lifecycle"><option>All stages</option><option>Operational</option><option>Ordered / production</option><option>Planned / pipeline</option></select>
      <span>{visible.length} records</span>
    </div>
    {error && <p className="strategic-register-error">{error}</p>}
    {loading ? <p className="strategic-register-empty">Loading strategic-system records…</p> : <div className="strategic-register-list">
      {visible.map(item => <button type="button" className="strategic-register-row" key={item.id} onClick={()=>setSelected(item)}>
        <span className="strategic-register-row-main"><b>{item.platform}</b><small>{item.category} · {item.role || "Role not stated"}</small></span>
        <span className={"strategic-register-status "+statusClass(item.quantityStatus)}>{statusLabel(item.quantityStatus)}</span>
        <span className="strategic-register-quantity"><b>{item.quantity ?? "—"}</b><small>{item.quantity == null ? "not stated" : "source quantity"}</small></span>
        <ArrowUpRight size={15}/>
      </button>)}
      {!visible.length && <p className="strategic-register-empty">No strategic-system records match these filters.</p>}
    </div>}
    {selected && <div className="strategic-register-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}>
      <section className="strategic-register-dossier" role="dialog" aria-modal="true" aria-labelledby="strategic-dossier-title">
        <button className="strategic-register-close" type="button" onClick={()=>setSelected(null)} aria-label="Close strategic system dossier"><X size={19}/></button>
        {selected.imageUrl && <div className="strategic-register-image"><img src={selected.imageUrl} alt={selected.platform}/></div>}
        <div className="strategic-register-dossier-body">
          <span className="strategic-register-kicker">STRATEGIC SYSTEM DOSSIER / {selected.id}</span><h3 id="strategic-dossier-title">{selected.platform}</h3>
          <p>{selected.definition || "No descriptive source note is available for this record."}</p>
          <div className="strategic-register-dossier-facts">
            <div><span>Lifecycle</span><b>{statusLabel(selected.quantityStatus)}</b></div>
            <div><span>Reported quantity</span><b>{selected.quantity ?? "Not stated"}</b></div>
            <div><span>Category</span><b>{selected.category}</b></div>
            <div><span>Origin</span><b>{selected.originCountry || "Not stated"}</b></div>
            <div><span>Procurement year</span><b>{selected.procurementYear ?? "Not stated"}</b></div>
            <div><span>Induction year</span><b>{selected.inductedYear ?? "Not stated"}</b></div>
            <div><span>Verification</span><b>{statusLabel(selected.verificationStatus || "not stated")}</b></div>
            <div><span>Confidence</span><b>{statusLabel(selected.confidence || "not stated")}</b></div>
            <div><span>As of</span><b>{selected.asOfDate || "Not stated"}</b></div>
            <div><span>Source ID</span><b>{selected.sourceId || "Not assigned"}</b></div>
          </div>
          {selected.technicalProfile && <div className="strategic-register-technical"><h4>Technical profile</h4><div>{Object.entries(selected.technicalProfile).map(([key,value])=><div key={key}><span>{statusLabel(key)}</span><b>{value}</b></div>)}</div></div>}
          {selected.dataLimitations && <p className="strategic-register-limitation"><b>Data limitation:</b> {selected.dataLimitations}</p>}
          {selected.rollupReason && <p className="strategic-register-limitation"><b>Roll-up treatment:</b> {selected.rollupReason}</p>}
          <div className="strategic-register-source-links">
            {selected.sourceUrl && <a href={selected.sourceUrl} target="_blank" rel="noreferrer">OPEN PRIMARY / REGISTER SOURCE <ArrowUpRight size={13}/></a>}
            {selected.imageAttributionUrl && <a href={selected.imageAttributionUrl} target="_blank" rel="noreferrer">IMAGE CREDIT: {selected.imageAttribution || "Attribution record"} <ArrowUpRight size={13}/></a>}
          </div>
        </div>
      </section>
    </div>}
  </section>;
}
