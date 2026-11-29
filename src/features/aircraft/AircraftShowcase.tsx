import { useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import "./aircraft-showcase.css";

type Aircraft = { id:string; name:string; className:string; role:string; status:string; description:string; specs:[string,string][]; silhouette:string };
const aircraft:Aircraft[] = [
 {id:"mk1a",name:"TEJAS Mk1A",className:"LIGHT COMBAT AIRCRAFT",role:"Multi-role · Single engine",status:"IN PRODUCTION / DELIVERY",description:"An upgraded Tejas variant intended to strengthen the IAF's light-fighter capability with modern avionics, radar and electronic-warfare improvements.",specs:[["ROLE","Light multirole fighter"],["POWERPLANT","GE F404 family"],["PROGRAMME","Mk1A production"],["STATUS","Contracted / deliveries"],],silhouette:"mk1"},
 {id:"mk2",name:"TEJAS Mk2",className:"MEDIUM WEIGHT FIGHTER",role:"Medium-weight · Single engine",status:"DEVELOPMENT PROGRAMME",description:"A larger, more capable indigenous fighter under development. Performance figures and induction dates remain subject to testing and programme decisions.",specs:[["ROLE","Medium-weight multirole"],["POWERPLANT","GE F414 planned"],["PROGRAMME","Prototype development"],["STATUS","Development"],],silhouette:"mk2"},
 {id:"amca",name:"AMCA",className:"ADVANCED MEDIUM COMBAT AIRCRAFT",role:"Stealth · Fifth-generation programme",status:"DEVELOPMENT / DESIGN",description:"India's planned fifth-generation stealth fighter programme. The aircraft shown here is a conceptual illustration, not a production configuration.",specs:[["ROLE","Stealth multirole fighter"],["CONFIGURATION","Twin-engine concept"],["PROGRAMME","Design & development"],["STATUS","Pre-prototype"],],silhouette:"amca"}
];



export default function AircraftShowcase(){
 const [selected,setSelected]=useState("amca");
 const current=aircraft.find(a=>a.id===selected)??aircraft[0];
 return <section className="airshow-section" aria-labelledby="airshow-title">
  <div className="airshow-topline"><span><i/> RAKSHA ATLAS / AEROSPACE SHOWCASE</span><span>INDIGENOUS COMBAT AIRCRAFT PROGRAMMES · 01—03</span></div>
  <div className="airshow-hero">
   <div className="airshow-copy">
    <span className="airshow-kicker">THE FUTURE OF INDIAN AIR POWER</span>
    <h2 id="airshow-title">DESIGNED TO<br/><em>DEFEND THE SKIES.</em></h2>
    <p>Explore India's indigenous fighter aircraft programmes through an exhibition-style aircraft gallery, programme context and technical snapshots.</p>
    <a href="#aircraft-detail">EXPLORE AIRCRAFT <ArrowDownRight size={16}/></a>
    <div className="airshow-index"><b>01</b><span>INDIGENOUS AEROSPACE / INDIA</span></div>
   </div>
   <div className="airshow-stage">
    <div className="stage-grid"/><div className="stage-orbit orbit-one"/><div className="stage-orbit orbit-two"/>
    <div className="stage-label stage-label-top">HAL / ADA <span>PUBLIC PROGRAMME VISUAL</span></div>
    <div className="aircraft-render aircraft-photo"><img src="/images/raksha-aerospace-bg.webp" alt="Illustrative Indian stealth-fighter concept for the AMCA programme; not an official aircraft rendering" /></div>
    <div className="stage-label stage-label-bottom"><span>CONCEPTUAL VISUAL / NOT TO SCALE</span><b>{current.name}</b></div>
   </div>
  </div>
  <div className="airshow-tabs" role="tablist" aria-label="Select aircraft programme">
   {aircraft.map((item,i)=><button key={item.id} role="tab" aria-selected={selected===item.id} className={selected===item.id?"active":""} onClick={()=>setSelected(item.id)}><span>0{i+1}</span><b>{item.name}</b><small>{item.className}</small><ArrowUpRight size={15}/></button>)}
  </div>
  <div className="airshow-detail" id="aircraft-detail">
   <div><span className="airshow-kicker">PROGRAMME PROFILE / {current.id.toUpperCase()}</span><h3>{current.name}</h3><p>{current.description}</p><span className="airshow-status">{current.status}</span></div>
   <div className="airshow-specs">{current.specs.map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
  </div>
  <p className="airshow-disclaimer">The AMCA visual is an illustrative stealth-fighter concept for educational presentation, not an official HAL/ADA rendering or confirmed final configuration. Programme status and specifications should be checked against cited official sources.</p>
 </section>;
}
