import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Crosshair, Maximize2, RotateCcw } from "lucide-react";
import "./aircraft-showcase.css";

type Aircraft = { id:string; name:string; className:string; role:string; status:string; description:string; specs:[string,string][]; silhouette:string };
const aircraft:Aircraft[] = [
 {id:"mk1a",name:"TEJAS Mk1A",className:"LIGHT COMBAT AIRCRAFT",role:"Multi-role · Single engine",status:"IN PRODUCTION / DELIVERY",description:"An upgraded Tejas variant intended to strengthen the IAF's light-fighter capability with modern avionics, radar and electronic-warfare improvements.",specs:[["ROLE","Light multirole fighter"],["POWERPLANT","GE F404 family"],["PROGRAMME","Mk1A production"],["STATUS","Contracted / deliveries"],],silhouette:"mk1"},
 {id:"mk2",name:"TEJAS Mk2",className:"MEDIUM WEIGHT FIGHTER",role:"Medium-weight · Single engine",status:"DEVELOPMENT PROGRAMME",description:"A larger, more capable indigenous fighter under development. Performance figures and induction dates remain subject to testing and programme decisions.",specs:[["ROLE","Medium-weight multirole"],["POWERPLANT","GE F414 planned"],["PROGRAMME","Prototype development"],["STATUS","Development"],],silhouette:"mk2"},
 {id:"amca",name:"AMCA",className:"ADVANCED MEDIUM COMBAT AIRCRAFT",role:"Stealth · Fifth-generation programme",status:"DEVELOPMENT / DESIGN",description:"India's planned fifth-generation stealth fighter programme. The aircraft shown here is a conceptual illustration, not a production configuration.",specs:[["ROLE","Stealth multirole fighter"],["CONFIGURATION","Twin-engine concept"],["PROGRAMME","Design & development"],["STATUS","Pre-prototype"],],silhouette:"amca"}
];

function AircraftArt({variant}:{variant:string}) {
 return <svg className={"aircraft-art aircraft-"+variant} viewBox="0 0 900 430" role="img" aria-label={variant==="amca"?"Concept stealth fighter illustration":"Indigenous Indian fighter aircraft illustration"}>
  <defs><linearGradient id="fuselage" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#dce5e8"/><stop offset=".38" stopColor="#71818a"/><stop offset=".7" stopColor="#293944"/><stop offset="1" stopColor="#aebbc1"/></linearGradient><linearGradient id="wing" x1="0" x2="1"><stop stopColor="#9eabb1"/><stop offset=".55" stopColor="#465762"/><stop offset="1" stopColor="#172832"/></linearGradient><filter id="shadow"><feGaussianBlur stdDeviation="12"/></filter></defs>
  <ellipse cx="450" cy="340" rx="310" ry="24" fill="#000" opacity=".35" filter="url(#shadow)"/>
  <g className="aircraft-model" stroke="#dbe5e8" strokeOpacity=".25" strokeWidth="2">
   <path d={variant==="amca"?"M80 220 L360 192 L430 55 L490 52 L520 185 L820 220 L535 246 L480 355 L430 355 L370 246 Z":"M65 220 L355 195 L425 75 L470 75 L515 190 L835 220 L520 245 L475 345 L430 345 L365 245 Z"} fill="url(#wing)"/>
   <path d="M105 220 Q300 195 450 202 Q620 195 810 220 Q620 237 450 238 Q280 238 105 220Z" fill="url(#fuselage)"/>
   <path d="M430 205 L450 105 L473 205 L505 238 L450 252 L395 238Z" fill="#182b36"/>
   <path d="M420 207 Q450 175 480 207 L470 221 L430 221Z" fill="#152c3d"/>
   <path d="M455 202 L470 210 L455 217 L440 210Z" fill="#91b9cb"/>
   <path d="M110 220 L70 210 L85 228Z M800 220 L850 210 L830 229Z" fill="#182b36"/>
   <path d="M250 218 L320 215 M580 215 L660 218" stroke="#e9f0f2" strokeOpacity=".45" strokeDasharray="8 7"/>
   <path d="M445 238 L450 320 L458 238" fill="#1a2d38"/>
   <circle cx="450" cy="220" r="7" fill="#e6a85d" stroke="none"/>
   <path d="M450 224 L450 285" stroke="#e6a85d" strokeWidth="3" strokeDasharray="4 8"/>
  </g>
  <g transform="translate(435 225)"><circle r="13" fill="#f1f3ed"/><circle r="9" fill="#13865a"/><circle r="5" fill="#f28b32"/></g>
  <path d="M60 375 H840" stroke="#d8e3e5" strokeOpacity=".2" strokeDasharray="3 9"/>
 </svg>;
}

export default function AircraftShowcase(){
 const [selected,setSelected]=useState("mk1a");
 const [angle,setAngle]=useState(0);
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
    <div className="aircraft-render" style={{transform:"perspective(1100px) rotateY("+angle+"deg) rotateX(5deg)"}}><AircraftArt variant={current.silhouette}/></div>
    <div className="stage-label stage-label-bottom"><span>ILLUSTRATIVE VECTOR / NOT TO SCALE</span><b>{current.name}</b></div>
    <button className="stage-rotate" onClick={()=>setAngle(a=>a===0?22:a===22?-22:0)} aria-label="Rotate aircraft view"><RotateCcw size={15}/> ROTATE VIEW</button>
   </div>
  </div>
  <div className="airshow-tabs" role="tablist" aria-label="Select aircraft programme">
   {aircraft.map((item,i)=><button key={item.id} role="tab" aria-selected={selected===item.id} className={selected===item.id?"active":""} onClick={()=>{setSelected(item.id);setAngle(0)}}><span>0{i+1}</span><b>{item.name}</b><small>{item.className}</small><ArrowUpRight size={15}/></button>)}
  </div>
  <div className="airshow-detail" id="aircraft-detail">
   <div><span className="airshow-kicker">PROGRAMME PROFILE / {current.id.toUpperCase()}</span><h3>{current.name}</h3><p>{current.description}</p><span className="airshow-status">{current.status}</span></div>
   <div className="airshow-specs">{current.specs.map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
  </div>
  <p className="airshow-disclaimer">Visuals are original stylised illustrations for interface presentation, not official HAL/ADA imagery or verified aircraft geometry. Programme status and specifications should be checked against cited official sources.</p>
 </section>;
}
