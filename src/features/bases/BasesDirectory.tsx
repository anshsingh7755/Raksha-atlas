import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../../services/api";
import "./bases-directory.css";
import { Plane, Ship, Search, ArrowUpRight, MapPin } from "lucide-react";

type BaseRecord = { name:string; service:"Air Force"|"Navy"; city:string; state:string; role:string; command:string; sourceUrl:string; sourceName:string; dataLimitations:string };

export default function BasesDirectory(){
 const [service,setService]=useState<"All"|"Air Force"|"Navy">("All"); const [query,setQuery]=useState(""); const [records,setRecords]=useState<BaseRecord[]>([]); const [loading,setLoading]=useState(true);
 useEffect(()=>{let alive=true;apiGet<{items?:BaseRecord[]}>("/api/bases").then(data=>{if(alive)setRecords(data.items??[])}).catch(()=>{if(alive)setRecords([])}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false}},[]);
 const visible=useMemo(()=>records.filter(x=>(service==="All"||x.service===service)&&[x.name,x.city,x.state,x.role,x.command].join(" ").toLowerCase().includes(query.toLowerCase())),[service,query]);
 return <section className="page-section bases-directory">
  <div className="page-hero"><span className="section-kicker">INSTALLATIONS / PUBLIC REFERENCE DIRECTORY</span><h1>Air & naval <em>bases.</em></h1><p>Publicly identified service stations, naval bases and command headquarters. This is a reference directory—not a live deployment, readiness or security map.</p></div>
  <div className="bases-toolbar"><div className="bases-tabs">{(["All","Air Force","Navy"] as const).map(x=><button key={x} className={service===x?"active":""} onClick={()=>setService(x)}>{x}</button>)}</div><label><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search base, city or command"/></label><strong>{loading?"Loading…":visible.length+" locations"}</strong></div>
  <div className="bases-grid">{visible.map(x=><article className="base-card" key={x.name}><div className="base-card-top">{x.service==="Navy"?<Ship/>:<Plane/>}<span>{x.service}</span><small>{x.command}</small></div><h2>{x.name}</h2><div className="base-location"><MapPin size={14}/>{x.city}, {x.state}</div><p>{x.role}</p><div className="base-note">{x.dataLimitations}</div><a href={x.sourceUrl} target="_blank" rel="noreferrer">{x.sourceName} <ArrowUpRight size={13}/></a></article>)}</div>
  <p className="bases-disclaimer">Coverage is selective, not exhaustive. Additions require a public source confirming the facility name and service association. Exact coordinates, unit deployments, force readiness and security-sensitive details are deliberately excluded.</p>
 </section>;
}