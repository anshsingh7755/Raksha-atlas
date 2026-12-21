import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, PackageCheck, Search } from "lucide-react";
import { apiGet } from "../../services/api";

type RecordItem={id:string;service:string;system:string;quantityText?:string;stage:string;stageDate?:string;deliveryWindow?:string;verificationStatus?:string;sourceUrl?:string;notes?:string};
const tone=(value:string)=>/contract|ordered|signed/i.test(value)?"pipeline-green":/proposal|planned|reported|study/i.test(value)?"pipeline-blue":"pipeline-neutral";
export default function ProgrammePipeline(){
 const [items,setItems]=useState<RecordItem[]>([]);
 const [query,setQuery]=useState("");
 const [service,setService]=useState("All");
 const [loading,setLoading]=useState(true);
 useEffect(()=>{let alive=true;apiGet<{items?:RecordItem[]}>("/api/future-procurement").then(x=>{if(alive)setItems(x.items||[]);}).catch(()=>{if(alive)setItems([]);}).finally(()=>{if(alive)setLoading(false);});return()=>{alive=false;};},[]);
 const records=useMemo(()=>items.filter(x=>(service==="All"||x.service.toLowerCase()===service.toLowerCase())&&(!query||[x.system,x.service,x.stage,x.notes||"",x.deliveryWindow||""].join(" ").toLowerCase().includes(query.toLowerCase()))),[items,service,query]);
 return <section className="programme-pipeline-section"><header className="programme-pipeline-heading"><div><span className="section-kicker">PROCUREMENT / NAVAL & SPACE PIPELINE</span><h2>Acquisition <em>ledger.</em></h2><p>Naval and space procurement records live here, separate from active inventory and Theatre Atlas.</p></div><strong>{loading?"Loading…":records.length+" records"}</strong></header><div className="programme-pipeline-controls"><label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search programme, milestone or service"/></label><select value={service} onChange={e=>setService(e.target.value)}><option>All</option><option>Navy</option><option>Space</option></select></div><div className="programme-pipeline-grid">{records.map(item=><article key={item.id}><div className="programme-pipeline-top"><span>{item.service}{item.stageDate?" · "+item.stageDate:""}</span><b className={tone(item.stage)}>{item.stage}</b></div><PackageCheck size={22}/><h3>{item.system}</h3><p>{item.notes||"Refer to the linked source for the latest public milestone."}</p><dl><div><dt>Quantity</dt><dd>{item.quantityText||"Not stated"}</dd></div><div><dt>Delivery window</dt><dd>{item.deliveryWindow||"Not stated"}</dd></div></dl>{item.sourceUrl&&<a href={item.sourceUrl} target="_blank" rel="noreferrer">Source record <ArrowUpRight size={12}/></a>}</article>)}</div>{!loading&&!records.length&&<p className="catalogue-empty">No pipeline records match these filters.</p>}<p className="programme-pipeline-note">AoN, RFP, signed contracts, construction, delivery and reported proposals remain distinct. Pipeline quantities are not added to active inventory.</p></section>;
}
