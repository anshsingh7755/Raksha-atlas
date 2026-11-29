import { useEffect, useMemo, useRef, useState } from "react";
import { Anchor, ArrowUpRight, Info, MapPin, Shield, X, LocateFixed } from "lucide-react";
import { apiGet } from "../services/api";

type Place = {
  id:string; name:string; country:string; kind:string; status:string; detail:string;
  source:string; sourceLabel:string; lat:number; lng:number; group:"india"|"partner"; evidenceStatus?:string; lastReviewed?:string; coordinatePrecision?:string;
};
type LeafletMap = any;
declare global { interface Window { L?: any } }
let leafletPromise:Promise<any>|null=null;
function loadLeaflet(){
 if(window.L)return Promise.resolve(window.L);
 if(!leafletPromise){
  leafletPromise=new Promise((resolve,reject)=>{
   if(!document.getElementById("raksha-leaflet-css")){
    const link=document.createElement("link");link.id="raksha-leaflet-css";link.rel="stylesheet";link.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(link);
   }
   const existing=document.getElementById("raksha-leaflet-js") as HTMLScriptElement|null;
   if(existing){existing.addEventListener("load",()=>resolve(window.L));existing.addEventListener("error",()=>reject(new Error("Map library failed to load")));if(window.L)resolve(window.L);return;}
   const script=document.createElement("script");script.id="raksha-leaflet-js";script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";script.crossOrigin="";script.onload=()=>window.L?resolve(window.L):reject(new Error("Map library did not initialise"));script.onerror=()=>reject(new Error("Map library failed to load"));document.body.appendChild(script);
  });
 }
 return leafletPromise;
}
const fallbackPlaces:Place[] = [
 {id:"anc",name:"Andaman & Nicobar Command",country:"Port Blair, India",kind:"Established tri-service command",status:"Established",detail:"India's only geographically organised tri-service command. Marker indicates the public city-level location, not a facility perimeter.",source:"https://www.indiannavy.nic.in/",sourceLabel:"Indian Navy",lat:11.67,lng:92.75,group:"india"},
 {id:"varsha",name:"Project Varsha / NAOB",country:"Rambilli region, Andhra Pradesh, India",kind:"Naval infrastructure programme",status:"Under development / public reporting",detail:"Public parliamentary material identifies the project in the Rambilli region. Marker is deliberately approximate and does not identify installation boundaries or layouts.",source:"https://sansad.nic.in/getFile/debatestextmk/17/X/16.12.2022.pdf?source=loksabhadocs",sourceLabel:"Lok Sabha debate, 16 Dec 2022",lat:17.55,lng:83.08,group:"india"},
 {id:"port-blair",name:"Port Blair",country:"Andaman & Nicobar Islands, India",kind:"Joint logistics / command city",status:"Established",detail:"Publicly identified city associated with the Andaman and Nicobar Command and Joint Logistics Node. This is a city-level marker.",source:"https://eparlib.sansad.in/bitstream/123456789/3019267/1/18_Defence_19.pdf",sourceLabel:"Standing Committee on Defence 2025–26",lat:11.62,lng:92.73,group:"india"},
 {id:"duqm",name:"Duqm",country:"Oman",kind:"Logistics access / defence cooperation",status:"Access arrangement / cooperation",detail:"India–Oman defence and logistics cooperation. This is not an Indian sovereign overseas base.",source:"https://www.indemb-oman.gov.in/page/india-and-oman-bilateral-relations/",sourceLabel:"Embassy of India, Oman",lat:19.66,lng:57.70,group:"partner"},
 {id:"agalega",name:"Agalega",country:"Mauritius",kind:"Bilateral air / sea infrastructure",status:"Bilateral infrastructure cooperation",detail:"India-supported airstrip and jetty infrastructure at Agalega. This is not an Indian-owned military base.",source:"https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=1519147&lang=2&reg=3",sourceLabel:"PIB — bilateral agreements",lat:-10.40,lng:56.62,group:"partner"},
 {id:"sabang",name:"Sabang",country:"Indonesia",kind:"Maritime access / port cooperation",status:"Cooperation / access discussions",detail:"Publicly reported maritime cooperation and access discussions. Not represented as a permanently based Indian naval force.",source:"https://www.mea.gov.in/bilateral-documents.htm",sourceLabel:"Ministry of External Affairs",lat:5.89,lng:95.32,group:"partner"},
 {id:"seychelles",name:"Port Victoria",country:"Seychelles",kind:"Partner port / naval visits",status:"Port calls and maritime cooperation",detail:"Indian naval and Coast Guard deployments have made public port calls in Seychelles. A port call or EEZ mission is not a listening post or permanent base.",source:"https://www.pib.gov.in/PressReleasePage.aspx?PRID=2126198&lang=2&reg=48",sourceLabel:"PIB — IOS SAGAR, May 2025",lat:-4.62,lng:55.45,group:"partner"},
 {id:"bagram",name:"Bagram Air Base",country:"Afghanistan",kind:"External reference / not an Indian facility",status:"Not an Indian base",detail:"Shown only as an excluded external reference. It is not listed as an Indian overseas base.",source:"https://factcheck.afp.com/doc.afp.com.39VY2ZP",sourceLabel:"AFP Fact Check",lat:34.94,lng:69.26,group:"partner"}
];
const layers=["All locations","Indian commands","Indian infrastructure","Partner access, ports & exclusions"];

type RegionCommand={service:string;command:string;headquarters:string;note:string;source:string};
const regionCommands:Record<string,RegionCommand[]>={
"Gujarat":[{service:"AIR FORCE",command:"South Western Air Command",headquarters:"Gandhinagar",note:"Regional IAF command headquarters located in Gujarat.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands/operational"},{service:"NAVY",command:"Western Naval Command",headquarters:"Mumbai",note:"The Navy lists Gujarat formations under its western organisation.",source:"https://innavy.appentus.com/content/organisation-western-naval-command-mumbai"},{service:"ARMY",command:"Southern Command",headquarters:"Pune",note:"Public command-structure reference; no unit-level deployment is implied.",source:"https://testbook.com/defence/commands-in-indian-army"}],
"Rajasthan":[{service:"AIR FORCE",command:"South Western Air Command",headquarters:"Gandhinagar",note:"Broad regional reference; operational boundaries are not state borders.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands/operational"},{service:"ARMY",command:"South Western Command",headquarters:"Jaipur",note:"Public command headquarters reference.",source:"https://testbook.com/defence/commands-in-indian-army"}],
"Maharashtra":[{service:"NAVY",command:"Western Naval Command",headquarters:"Mumbai",note:"Western Naval Command headquarters.",source:"https://www.joinindiannavy.gov.in/"},{service:"ARMY",command:"Southern Command",headquarters:"Pune",note:"Southern Command headquarters.",source:"https://testbook.com/defence/commands-in-indian-army"}],
"Uttar Pradesh":[{service:"ARMY",command:"Central Command",headquarters:"Lucknow",note:"Central Command headquarters.",source:"https://indianarmy.nic.in/"}],
"Andaman and Nicobar Islands":[{service:"JOINT",command:"Andaman & Nicobar Command",headquarters:"Port Blair",note:"India’s only geographically organised tri-service command.",source:"https://www.indiannavy.nic.in/"}]
};
const normaliseRegion=(value:string)=>value.replace(/\\s+/g," ").trim();
const markerIcon=(L:any,group:string,active:boolean)=>L.divIcon({className:"raksha-map-marker-wrap",html:`<span class="raksha-map-marker ${group} ${active?"active":""}"></span>`,iconSize:[24,24],iconAnchor:[12,12]});
export default function TheatreAtlas(){
 const [places,setPlaces]=useState<Place[]>(fallbackPlaces);
 const [layer,setLayer]=useState(layers[0]);const [query,setQuery]=useState("");const [selected,setSelected]=useState("anc");const [mapError,setMapError]=useState("");const [mapReady,setMapReady]=useState(false);
 const [registerAsOf,setRegisterAsOf]=useState<string|null>(null);
 const [registerPolicy,setRegisterPolicy]=useState("");\n const [selectedRegion,setSelectedRegion]=useState("Gujarat");
 useEffect(()=>{
  const savedQuery=sessionStorage.getItem("raksha-search-query");
  const target=sessionStorage.getItem("raksha-search-target");
  const targetSection=sessionStorage.getItem("raksha-search-section");
  if(savedQuery){setQuery(savedQuery);sessionStorage.removeItem("raksha-search-query");}
  if(target&&targetSection==="Theatre Atlas"){setSelected(target);sessionStorage.removeItem("raksha-search-target");sessionStorage.removeItem("raksha-search-section");}
 },[]);
 useEffect(()=>{
  let active=true;
  apiGet<{ items?: Array<{ id: string; name: string; country: string; city?: string; locationType: string; status: string; description: string; sourceUrl: string; sourceName: string; latitude: number; longitude: number; evidenceStatus?: string; lastReviewed?: string; coordinatePrecision?: string }>; asOf?: string | null; policy?: string }>("/api/theatre-atlas").then(payload=>{
   if(!active||!Array.isArray(payload.items))return;
   const mapped:Place[]=payload.items.filter((item:any)=>Number.isFinite(item.latitude)&&Number.isFinite(item.longitude)).map((item:any)=>({
    id:item.id,name:item.name,country:item.city?item.city+", "+item.country:item.country,
    kind:item.locationType.replace(/_/g," "),status:item.status,detail:item.description,
    source:item.sourceUrl,sourceLabel:item.sourceName,lat:item.latitude,lng:item.longitude,
    group:item.country==="India"?"india":"partner"
   }));
   if(mapped.length){setPlaces(mapped);setSelected(current=>mapped.some(item=>item.id===current)?current:mapped[0].id);}
   setRegisterAsOf(payload.asOf??null);setRegisterPolicy(payload.policy??"");
  }).catch(()=>{if(active)setMapError("Using bundled fallback records because the location register could not be loaded");});
  return()=>{active=false;};
 },[]);
 const mapNode=useRef<HTMLDivElement|null>(null);const mapRef=useRef<LeafletMap|null>(null);const markerRefs=useRef<Record<string,any>>({});const regionLayerRef=useRef<any>(null);
 const visible=useMemo(()=>places.filter(p=>(layer==="All locations"||(layer==="Indian commands"&&p.id==="anc")||(layer==="Indian infrastructure"&&p.group==="india"&&p.id!=="anc")||(layer==="Partner access, ports & exclusions"&&p.group==="partner"))&&[p.name,p.country,p.kind,p.status].join(" ").toLowerCase().includes(query.toLowerCase())),[layer,query]);
 const active=places.find(p=>p.id===selected);
 useEffect(()=>{
  let disposed=false;
  loadLeaflet().then(L=>{
   if(disposed||!mapNode.current)return;
   const mapInstance:LeafletMap=L.map(mapNode.current,{center:[5,76],zoom:4,scrollWheelZoom:true,worldCopyJump:true,zoomControl:true});
   L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',crossOrigin:true}).addTo(mapInstance);
   mapRef.current=mapInstance;setMapReady(true);
   requestAnimationFrame(()=>mapInstance.invalidateSize());
   fetch("https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson").then(response=>{if(!response.ok)throw new Error("State boundaries unavailable");return response.json();}).then(data=>{if(disposed||!mapRef.current)return;const regionLayer=L.geoJSON(data,{style:()=>({color:"#8fb7f5",weight:1.15,opacity:.78,fillColor:"#2456a8",fillOpacity:.07}),onEachFeature:(feature:any,layer:any)=>{const props=feature.properties||{};const name=normaliseRegion(String(props.NAME_1||props.st_nm||props.ST_NM||props.name||props.NAME||""));if(!name)return;layer.bindTooltip(name,{sticky:true,direction:"top"});layer.on("mouseover",()=>layer.setStyle({weight:2.4,color:"#f1bd68",fillColor:"#3c79dc",fillOpacity:.25}));layer.on("mouseout",()=>regionLayer.resetStyle(layer));layer.on("click",()=>{setSelectedRegion(name);mapRef.current?.fitBounds(layer.getBounds(),{padding:[36,36],maxZoom:6});});}}).addTo(mapRef.current);regionLayerRef.current=regionLayer;}).catch(()=>{});
  }).catch(e=>{if(!disposed)setMapError(e instanceof Error?e.message:"Unable to load map");});
  return()=>{disposed=true;if(mapRef.current){mapRef.current.remove();mapRef.current=null;}markerRefs.current={};regionLayerRef.current=null;setMapReady(false);};
 },[]);
 useEffect(()=>{
  const map=mapRef.current;if(!map||!window.L)return;
  const L=window.L;Object.values(markerRefs.current).forEach(marker=>marker.remove());markerRefs.current={};
  visible.forEach(place=>{
   const marker=L.marker([place.lat,place.lng],{icon:markerIcon(L,place.group,place.id===selected),title:place.name,alt:place.name}).addTo(map);
   marker.bindTooltip(place.name,{direction:"top",offset:[0,-9]});
   marker.on("click",()=>setSelected(place.id));markerRefs.current[place.id]=marker;
  });
  if(visible.length>1){const bounds=L.latLngBounds(visible.map(p=>[p.lat,p.lng]));map.fitBounds(bounds.pad(.22),{maxZoom:5,animate:true});}
  else if(visible.length===1)map.setView([visible[0].lat,visible[0].lng],6,{animate:true});
 },[visible,selected,mapReady]);
 const focus=(p:Place)=>{setSelected(p.id);const map=mapRef.current;if(map)map.flyTo([p.lat,p.lng],Math.max(map.getZoom(),6),{duration:.7});};
 return <section className="page-section theatre-atlas-page">
  <div className="section-heading"><div><span className="section-kicker">GEOGRAPHY / COMMANDS / MARITIME ACCESS</span><h2>India & the Indian Ocean</h2><p>Explore established commands, publicly documented infrastructure and partner-port relationships on a live, zoomable geographic basemap.</p></div></div>
  <div className="theatre-atlas-toolbar">
   <label className="theatre-search"><MapPin size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search command, place or country"/></label>
   <div className="theatre-layer-tabs">{layers.map(x=><button key={x} className={layer===x?"active":""} onClick={()=>setLayer(x)}>{x}</button>)}</div>
  </div>
  <div className="theatre-atlas-grid">
   <div className="theatre-map-card">
    <div className="theatre-map-legend"><span><i className="india-dot"/> Indian public command / location</span><span><i className="partner-dot"/> Partner / access</span><span className="map-live-indicator">SELECT A STATE</span></div>
    <div className="theatre-live-map" ref={mapNode} aria-label="Interactive map of India and the Indian Ocean region"/>
    {mapError&&<div className="theatre-map-error"><Info size={14}/>{mapError}. Check your internet connection and refresh this page.</div>}
    <div className="theatre-map-controls"><button onClick={()=>mapRef.current?.setView([5,76],4,{animate:true})}><LocateFixed size={14}/> Reset view</button><button onClick={()=>mapRef.current?.zoomIn()} aria-label="Zoom in">+</button><button onClick={()=>mapRef.current?.zoomOut()} aria-label="Zoom out">−</button></div>
    <p className="theatre-map-disclaimer"><Info size={13}/> Select a state to view publicly documented service-command headquarters associated with that region. State outlines are illustrative; operational command boundaries do not necessarily follow state borders. India’s external boundary should follow the Survey of India official outline, which includes the full Indian claim in Jammu & Kashmir and Ladakh. The basemap itself is not an authoritative boundary source. Markers are approximate public city/region locations. <a href="https://surveyofindia.gov.in/documents/map-of-india-1.jpg" target="_blank" rel="noreferrer">Official Survey of India outline</a>.</p>
   </div>
   <aside className="theatre-place-panel">
    <div className="theatre-region-profile"><span className="section-kicker">REGIONAL COMMAND REFERENCE</span><h3>{selectedRegion}</h3><p>Publicly documented command headquarters associated with this state/region. This is a reference association, not a live deployment or exact operational-area map.</p>{(regionCommands[selectedRegion]||[]).length?regionCommands[selectedRegion].map((item,index)=><article className="theatre-region-command" key={item.service+index}><small>{item.service}</small><strong>{item.command}</strong><span>HQ · {item.headquarters}</span><p>{item.note}</p><a href={item.source} target="_blank" rel="noreferrer">Reference source <ArrowUpRight size={12}/></a></article>):<p className="theatre-region-empty">No state-specific command mapping is published in this reference yet. Select another state or use the established command markers.</p>}</div><div className="theatre-place-list">{visible.map(p=><button key={p.id} className={selected===p.id?"selected":""} onClick={()=>focus(p)}><span className={p.group==="india"?"place-symbol india":"place-symbol partner"}>{p.group==="india"?<Shield size={14}/>:<Anchor size={14}/>}</span><span><strong>{p.name}</strong><small>{p.country} · {p.kind}</small></span></button>)}</div>
    {active&&<div className="theatre-place-detail"><button className="theatre-detail-close" onClick={()=>setSelected("")} aria-label="Close detail"><X size={14}/></button><span className="section-kicker">LOCATION PROFILE</span><h3>{active.name}</h3><p className="place-status">{active.status}</p><p>{active.detail}</p><p className="place-status">Evidence: {(active.evidenceStatus||"source-linked").replace(/_/g," ")} · {active.coordinatePrecision?.replace(/_/g," ")||"approximate public marker"}{active.lastReviewed?` · reviewed ${active.lastReviewed}`:""}</p><a href={active.source} target="_blank" rel="noreferrer">Source: {active.sourceLabel} <ArrowUpRight size={13}/></a></div>}
   </aside>
  </div>
  <div className="theatre-status-note"><Shield size={17}/><p><strong>Classification and location policy.</strong> India’s Andaman & Nicobar Command is an established tri-service command. Proposed theatre structures are not depicted as active commands. {registerPolicy} {registerAsOf&&<span> Register reviewed: {registerAsOf}.</span>}</p></div>
 </section>;
}
