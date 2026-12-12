import { useEffect, useMemo, useRef, useState, type DragEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Anchor, ArrowUpRight, Eye, EyeOff, Info, LocateFixed, MapPin, Save, Shield, Trash2, X } from "lucide-react";
import { apiGet } from "../services/api";
import { rangeTypeLabels, theatreEquipmentRanges, type EquipmentCategory } from "../features/theatre/theatre-equipment-ranges";
import { mapNavalSpaceInventory, type InventoryRecord } from "../features/theatre/naval-space-atlas";

type Place = {
  id:string; name:string; country:string; kind:string; status:string; detail:string;
  source:string; sourceLabel:string; lat:number; lng:number; group:"india"|"partner"; evidenceStatus?:string; lastReviewed?:string; coordinatePrecision?:string;
};
type LeafletMap = any;
type EquipmentPlacement = { id: string; catalogueId: string; lat: number; lng: number; visible: boolean; manualRangeKm?: number; groupId?: string; groupRole?: string };
type SavedScenario = { name: string; placements: EquipmentPlacement[]; savedAt: string };
type PalettePointerDrag = { catalogueId: string; startX: number; startY: number; dragging: boolean };
type ApiList<T> = { items?: T[]; asOf?: string };
type ProcurementItem = {
 id:string; service:string; system:string; quantityText?:string; stage:string; stageDate?:string;
 deliveryWindow?:string; verificationStatus?:string; sourceUrl?:string; notes?:string;
};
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
const platformProfiles = [
 { id:"rafale", name:"Dassault Rafale", service:"AIR FORCE", range:"Air superiority / strike", summary:"A 36-aircraft Indian Air Force programme. Public references associate the fleet with Ambala and Hashimara; this map does not depict individual aircraft or current movements.", locations:"Ambala · Hashimara", capacity:"36 contracted" },
 { id:"p8i", name:"Boeing P-8I", service:"NAVY", range:"Long-range maritime patrol", summary:"Indian Navy maritime patrol aircraft with public references to fleet operations from naval air stations on both coasts. Location markers are intentionally city-level.", locations:"Goa · Tamil Nadu · Andaman", capacity:"Public fleet > 12" },
 { id:"c17", name:"Boeing C-17", service:"AIR FORCE", range:"Strategic airlift", summary:"Heavy-lift transport aircraft operated by the Indian Air Force. The public profile is a capability view, not a live fleet-position tracker.", locations:"Hindon · Panagarh", capacity:"11 in fleet" },
 { id:"s400", name:"S-400 Triumf", service:"AIR DEFENCE", range:"Reported engagement coverage up to 400 km", summary:"Long-range surface-to-air missile system. Specific unit locations and readiness are not shown. The range is a system capability, not a live defended-zone map.", locations:"North · west · east reporting", capacity:"Programme deliveries" },
 { id:"warships", name:"Surface fleet", service:"NAVY", range:"Coastal and blue-water operations", summary:"Browse destroyers, frigates, corvettes and carriers through the defence catalogue. The map remains a command and region reference rather than a fleet deployment view.", locations:"Mumbai · Visakhapatnam · Kochi", capacity:"See catalogue" },
];
const layers=["All locations","Indian commands","Indian infrastructure","Partner access, ports & exclusions"];

type RegionCommand={service:string;command:string;headquarters:string;note:string;source:string};
const regionCommands:Record<string,RegionCommand[]> = {
 "Gujarat":[
  {service:"ARMY",command:"Southern Command",headquarters:"Pune",note:"Broad western-sector association; command boundaries are not identical to state borders.",source:"https://indianarmy.nic.in/"},
  {service:"AIR FORCE",command:"South Western Air Command",headquarters:"Gandhinagar",note:"Operational air command headquartered within Gujarat.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands/operational"},
  {service:"NAVY",command:"Western Naval Command",headquarters:"Mumbai",note:"Western seaboard command; public headquarters reference.",source:"https://www.joinindiannavy.gov.in/"}
 ],
 "Rajasthan":[
  {service:"ARMY",command:"South Western Command",headquarters:"Jaipur",note:"Army regional command headquartered in Jaipur.",source:"https://www.cavalier.in/defence-gk/indian-army/commands"},
  {service:"AIR FORCE",command:"South Western Air Command",headquarters:"Gandhinagar",note:"Broad western air-command association; not a state-level operational boundary.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands/operational"}
 ],
 "Maharashtra":[
  {service:"ARMY",command:"Southern Command",headquarters:"Pune",note:"Army command headquarters is located in Pune.",source:"https://www.cavalier.in/defence-gk/indian-army/commands"},
  {service:"NAVY",command:"Western Naval Command",headquarters:"Mumbai",note:"Western Naval Command headquarters is located in Mumbai.",source:"https://www.joinindiannavy.gov.in/"}
 ],
 "Uttar Pradesh":[
  {service:"ARMY",command:"Central Command",headquarters:"Lucknow",note:"Army regional command headquarters in Lucknow.",source:"https://www.cavalier.in/defence-gk/indian-army/commands"},
  {service:"AIR FORCE",command:"Central Air Command",headquarters:"Prayagraj",note:"Operational air command headquartered at Prayagraj.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands"}
 ],
 "Jammu and Kashmir":[
  {service:"ARMY",command:"Northern Command",headquarters:"Udhampur",note:"Broad northern-sector Army command association.",source:"https://www.cavalier.in/defence-gk/indian-army/commands"},
  {service:"AIR FORCE",command:"Western Air Command",headquarters:"New Delhi",note:"Public command structure reference; operational areas are not published as state polygons.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands/operational"}
 ],
 "Ladakh":[
  {service:"ARMY",command:"Northern Command",headquarters:"Udhampur",note:"Publicly documented Army command association for the northern sector.",source:"https://www.cavalier.in/defence-gk/indian-army/commands"},
  {service:"AIR FORCE",command:"Western Air Command",headquarters:"New Delhi",note:"Broad northern-sector reference; no specific units or deployments are implied.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands/operational"}
 ],
 "Punjab":[
  {service:"ARMY",command:"Western Command",headquarters:"Chandimandir",note:"Army command headquarters for the western sector.",source:"https://www.cavalier.in/defence-gk/indian-army/commands"},
  {service:"AIR FORCE",command:"Western Air Command",headquarters:"New Delhi",note:"Operational air command reference for the northern-western sector.",source:"https://www.cavalier.in/defence-gk/indian-air-force/commands/operational"}
 ],
 "Andaman and Nicobar":[
  {service:"JOINT",command:"Andaman & Nicobar Command",headquarters:"Port Blair",note:"India’s only geographically organised tri-service command.",source:"https://www.joinindiannavy.gov.in/"}
 ]
};
const commandDirectory = [
 {service:"INDIAN ARMY",type:"6 operational · 1 training",commands:[["Northern Command","Udhampur"],["Western Command","Chandimandir"],["Eastern Command","Kolkata"],["Central Command","Lucknow"],["Southern Command","Pune"],["South Western Command","Jaipur"],["Army Training Command (ARTRAC)","Shimla"]],chain:"Army Headquarters → Command (GOC-in-C) → Corps → Division → Brigade → Battalion / unit",detail:"Operational commands coordinate formations, readiness, logistics and administration across broad theatres. ARTRAC is the functional training command."},
 {service:"INDIAN AIR FORCE",type:"5 operational · 2 functional",commands:[["Western Air Command","New Delhi"],["Eastern Air Command","Shillong"],["Central Air Command","Prayagraj"],["South Western Air Command","Gandhinagar"],["Southern Air Command","Thiruvananthapuram"],["Training Command","Bengaluru"],["Maintenance Command","Nagpur"]],chain:"Air Headquarters → Air Command (AOC-in-C) → Stations / Wings → Squadrons / units",detail:"Five operational commands coordinate air operations by broad region. Training Command and Maintenance Command are functional commands, not geographic combat theatres."},
 {service:"INDIAN NAVY",type:"2 operational · 1 training",commands:[["Western Naval Command","Mumbai"],["Eastern Naval Command","Visakhapatnam"],["Southern Naval Command","Kochi"]],chain:"Naval Headquarters → Naval Command (FOC-in-C) → Fleets / flotillas / establishments",detail:"Western and Eastern Naval Commands are operational. Southern Naval Command is primarily the Navy’s training command."},
 {service:"JOINT / TRI-SERVICE",type:"Joint commands",commands:[["Andaman & Nicobar Command","Port Blair"],["Strategic Forces Command","New Delhi"]],chain:"Integrated command arrangements under the national higher defence organisation",detail:"Andaman & Nicobar Command is a geographically organised tri-service command. Strategic Forces Command is responsible for strategic forces; it is not a conventional regional theatre command."}
];
const normaliseRegion=(value:string)=>{const name=value.replace(/\\s+/g," ").trim();const aliases:Record<string,string>={"Uttaranchal":"Uttarakhand","Orissa":"Odisha","Andaman and Nicobar Islands":"Andaman and Nicobar"};return aliases[name]||name;};
const markerIcon=(L:any,group:string,active:boolean)=>L.divIcon({className:"raksha-map-marker-wrap",html:`<span class="raksha-map-marker ${group} ${active?"active":""}"></span>`,iconSize:[24,24],iconAnchor:[12,12]});
const equipmentColors: Record<EquipmentCategory, string> = {
 "Air defence & BMD":"#f07d68","Artillery & rockets":"#edb75c","Airborne platforms & sensors":"#6db4f4",
 "Radars & ground sensors":"#79d7b0","Missiles":"#d58df0","Networks & electronic warfare":"#f08db0",
 "Space surveillance":"#a8a0ff","Counter-UAS & directed energy":"#e4d76f",
 "Surface ships":"#66c5be","Submarines":"#5784ad","Naval aviation":"#79aef3",
 "Naval weapons & sensors":"#d28ce8","Naval support systems":"#d6a86e","Space systems":"#a89cff"
};
const placementStorageKey="raksha-theatre-equipment-placements";
const scenarioStorageKey="raksha-theatre-equipment-scenarios";
export default function TheatreAtlas(){
 const [places,setPlaces]=useState<Place[]>(fallbackPlaces);
 const [layer,setLayer]=useState(layers[0]);const [query,setQuery]=useState("");const [selected,setSelected]=useState("anc");const [mapError,setMapError]=useState("");const [mapReady,setMapReady]=useState(false);
 const [registerAsOf,setRegisterAsOf]=useState<string|null>(null);
 const [registerPolicy,setRegisterPolicy]=useState("");
 const [selectedRegion,setSelectedRegion]=useState("Gujarat");
 const [selectedPlatform,setSelectedPlatform]=useState(platformProfiles[0].id);
 const [placements,setPlacements]=useState<EquipmentPlacement[]>([]);
 const [placementsLoaded,setPlacementsLoaded]=useState(false);
 const [savedScenarios,setSavedScenarios]=useState<SavedScenario[]>([]);
 const [scenarioName,setScenarioName]=useState("My theatre scenario");
 const [selectedScenario,setSelectedScenario]=useState("");
 const [paletteOpen,setPaletteOpen]=useState(true);
 const [equipmentQuery,setEquipmentQuery]=useState("");
 const [equipmentCategory,setEquipmentCategory]=useState<EquipmentCategory|"All categories">("All categories");
 const [armedEquipmentId,setArmedEquipmentId]=useState("");
 const [selectedPlacementId,setSelectedPlacementId]=useState("");
 const [navalSpaceProfiles,setNavalSpaceProfiles]=useState<ReturnType<typeof mapNavalSpaceInventory>>([]);
 const [navalProcurement,setNavalProcurement]=useState<ProcurementItem[]>([]);
 const [navalDataLoaded,setNavalDataLoaded]=useState(false);
 const [navalDataError,setNavalDataError]=useState("");
 const [carrierGroupArmed,setCarrierGroupArmed]=useState(false);
 const [carrierGroupError,setCarrierGroupError]=useState("");
 const [carrierGroupCounts,setCarrierGroupCounts]=useState({destroyers:2,frigates:2,support:1});
 const equipmentCatalogue=useMemo(()=>[...theatreEquipmentRanges,...navalSpaceProfiles],[navalSpaceProfiles]);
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
 useEffect(()=>{
  let active=true;
  const request=<T,>(path:string)=>apiGet<ApiList<T>>(path).then(
   value=>({value,error:""}),
   error=>({value:null,error:error instanceof Error?error.message:"request failed"})
  );
  Promise.all([
   request<InventoryRecord>("/api/inventory?service=Navy"),
   request<InventoryRecord>("/api/inventory?service=Space"),
   request<ProcurementItem>("/api/future-procurement?service=Navy"),
   request<ProcurementItem>("/api/future-procurement?service=Space")
  ]).then(([navy,space,navalOrders,spaceOrders])=>{
   if(!active)return;
   const inventory=[...(navy.value?.items||[]),...(space.value?.items||[])];
   setNavalSpaceProfiles(mapNavalSpaceInventory(inventory));
   setNavalProcurement([...(navalOrders.value?.items||[]),...(spaceOrders.value?.items||[])]);
   const failed=[navy,space,navalOrders,spaceOrders].filter(result=>result.error);
   if(failed.length)setNavalDataError(`Some naval/space records could not be loaded (${failed.length} request${failed.length===1?"":"s"} failed). ${failed[0].error}`);
   setNavalDataLoaded(true);
  });
  return()=>{active=false;};
 },[]);
 const mapNode=useRef<HTMLDivElement|null>(null);const mapRef=useRef<LeafletMap|null>(null);const markerRefs=useRef<Record<string,any>>({});const equipmentLayerRef=useRef<any>(null);const regionLayerRef=useRef<any>(null);const armedEquipmentRef=useRef("");const armedGroupRef=useRef(false);const palettePointerDragRef=useRef<PalettePointerDrag|null>(null);const placeEquipmentAtRef=useRef<((catalogueId:string,lat:number,lng:number)=>void)|null>(null);const placeCarrierGroupAtRef=useRef<((lat:number,lng:number)=>void)|null>(null);
 const selectedRange=useMemo(()=>equipmentCatalogue.find(item=>item.id===placements.find(p=>p.id===selectedPlacementId)?.catalogueId),[equipmentCatalogue,placements,selectedPlacementId]);
 const selectedPlacement=placements.find(item=>item.id===selectedPlacementId);
 const categories=useMemo(()=>Array.from(new Set(equipmentCatalogue.map(item=>item.category))),[equipmentCatalogue]);
 const filteredEquipment=useMemo(()=>equipmentCatalogue.filter(item=>(equipmentCategory==="All categories"||item.category===equipmentCategory)&&`${item.name} ${item.variant} ${item.category} ${item.rangeType}`.toLowerCase().includes(equipmentQuery.toLowerCase())),[equipmentCatalogue,equipmentCategory,equipmentQuery]);
 const armedEquipment=equipmentCatalogue.find(item=>item.id===armedEquipmentId);
 const savedScenarioNames=useMemo(()=>savedScenarios.map(item=>item.name),[savedScenarios]);
 useEffect(()=>{armedEquipmentRef.current=armedEquipmentId;},[armedEquipmentId]);
 useEffect(()=>{
  if(!navalDataLoaded)return;
  try{
   const raw=window.localStorage.getItem(placementStorageKey);
   if(raw){
    const saved=JSON.parse(raw) as EquipmentPlacement[];
    if(Array.isArray(saved))setPlacements(saved.filter(item=>equipmentCatalogue.some(range=>range.id===item.catalogueId)&&Number.isFinite(item.lat)&&Number.isFinite(item.lng)));
   }
   const scenarioRaw=window.localStorage.getItem(scenarioStorageKey);
   if(scenarioRaw){const saved=JSON.parse(scenarioRaw) as SavedScenario[];if(Array.isArray(saved))setSavedScenarios(saved);}
  }catch(error){setMapError(`Saved map data could not be loaded: ${error instanceof Error?error.message:"invalid browser storage"}`);}
  finally{setPlacementsLoaded(true);}
 },[equipmentCatalogue,navalDataLoaded]);
 useEffect(()=>{
  if(!placementsLoaded)return;
  try{window.localStorage.setItem(placementStorageKey,JSON.stringify(placements));}
  catch(error){setMapError(`Map placements could not be saved: ${error instanceof Error?error.message:"browser storage unavailable"}`);}
 },[placements,placementsLoaded]);
 useEffect(()=>{
  if(!placementsLoaded)return;
  try{window.localStorage.setItem(scenarioStorageKey,JSON.stringify(savedScenarios));}
  catch(error){setMapError(`Saved scenarios could not be stored: ${error instanceof Error?error.message:"browser storage unavailable"}`);}
 },[savedScenarios,placementsLoaded]);
 const placeEquipmentAt=(catalogueId:string,lat:number,lng:number)=>{
  const record=equipmentCatalogue.find(item=>item.id===catalogueId);
  if(!record)return;
  const placement:EquipmentPlacement={id:`placement-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,catalogueId,lat,lng,visible:true};
  setPlacements(current=>[...current,placement]);
  setSelectedPlacementId(placement.id);
  armedGroupRef.current=false;
  setCarrierGroupArmed(false);
  armedEquipmentRef.current="";
  setArmedEquipmentId("");
 };
 placeEquipmentAtRef.current=placeEquipmentAt;
 const placeCarrierGroupAt=(lat:number,lng:number)=>{
  const findInventoryCategory=(category:string)=>equipmentCatalogue.find(item=>item.details?.inventoryCategory===category);
  const carrier=findInventoryCategory("Aircraft carrier");
  const destroyer=findInventoryCategory("Destroyer");
  const frigate=findInventoryCategory("Frigate");
  const support=findInventoryCategory("Fleet replenishment ship");
  if(!carrier||(carrierGroupCounts.destroyers>0&&!destroyer)||(carrierGroupCounts.frigates>0&&!frigate)||(carrierGroupCounts.support>0&&!support)){
   setCarrierGroupError("Carrier-group roles are unavailable in the loaded inventory.");
   return;
  }
  const members:Array<{record:typeof carrier;role:string;latOffset:number;lngOffset:number}>=[{record:carrier,role:"Carrier",latOffset:0,lngOffset:0}];
  const escortOffsets=[[.32,.52],[.32,-.52],[-.32,.52],[-.32,-.52],[.7,0]];
  for(let index=0;index<carrierGroupCounts.destroyers;index++)members.push({record:destroyer!,role:`Destroyer ${index+1}`,latOffset:escortOffsets[index%escortOffsets.length][0],lngOffset:escortOffsets[index%escortOffsets.length][1]});
  for(let index=0;index<carrierGroupCounts.frigates;index++)members.push({record:frigate!,role:`Frigate ${index+1}`,latOffset:escortOffsets[(index+2)%escortOffsets.length][0],lngOffset:escortOffsets[(index+2)%escortOffsets.length][1]});
  for(let index=0;index<carrierGroupCounts.support;index++)members.push({record:support!,role:`Support ship ${index+1}`,latOffset:-.7-(index*.2),lngOffset:0});
  const groupId=`carrier-group-${Date.now()}`;
  const groupPlacements=members.map((member,index):EquipmentPlacement=>({
   id:`placement-${groupId}-${index}`,catalogueId:member.record.id,
   lat:lat+member.latOffset,lng:lng+member.lngOffset,visible:true,groupId,groupRole:member.role
  }));
  setPlacements(current=>[...current,...groupPlacements]);
  setSelectedPlacementId(groupPlacements[0].id);
  setCarrierGroupError("");
  armedGroupRef.current=false;
  setCarrierGroupArmed(false);
 };
 placeCarrierGroupAtRef.current=placeCarrierGroupAt;
 const startPaletteDrag=(event:ReactPointerEvent<HTMLButtonElement>,catalogueId:string)=>{
  if(event.button!==0)return;
  palettePointerDragRef.current={catalogueId,startX:event.clientX,startY:event.clientY,dragging:false};
 };
 useEffect(()=>{
  const onPointerMove=(event:PointerEvent)=>{
   const drag=palettePointerDragRef.current;
   if(!drag)return;
   if(!drag.dragging&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>8){
    drag.dragging=true;
    armedEquipmentRef.current=drag.catalogueId;
    setArmedEquipmentId(drag.catalogueId);
   }
  };
  const onPointerUp=(event:PointerEvent)=>{
   const drag=palettePointerDragRef.current;
   palettePointerDragRef.current=null;
   const mapElement=mapNode.current;const map=mapRef.current;
   if(!drag?.dragging||!mapElement||!map)return;
   const bounds=mapElement.getBoundingClientRect();
   if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom){armedEquipmentRef.current="";setArmedEquipmentId("");return;}
   const point=map.containerPointToLatLng([event.clientY-bounds.top,event.clientX-bounds.left]);
   placeEquipmentAtRef.current?.(drag.catalogueId,point.lat,point.lng);
  };
  window.addEventListener("pointermove",onPointerMove);
  window.addEventListener("pointerup",onPointerUp);
  return()=>{window.removeEventListener("pointermove",onPointerMove);window.removeEventListener("pointerup",onPointerUp);};
 },[]);
 const visible=useMemo(()=>places.filter(p=>(layer==="All locations"||(layer==="Indian commands"&&p.id==="anc")||(layer==="Indian infrastructure"&&p.group==="india"&&p.id!=="anc")||(layer==="Partner access, ports & exclusions"&&p.group==="partner"))&&[p.name,p.country,p.kind,p.status].join(" ").toLowerCase().includes(query.toLowerCase())),[layer,query]);
 const active=places.find(p=>p.id===selected);
 useEffect(()=>{
  let disposed=false;
  let resizeObserver:ResizeObserver|null=null;
  loadLeaflet().then(L=>{
   if(disposed||!mapNode.current)return;
   const mapInstance:LeafletMap=L.map(mapNode.current,{center:[23.5,82.5],zoom:4,scrollWheelZoom:true,worldCopyJump:false,zoomControl:true,minZoom:2,maxZoom:9,maxBounds:[[-30,10],[75,150]],maxBoundsViscosity:.7});
   const baseLayer=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',crossOrigin:true});
   baseLayer.on("tileerror",()=>setMapError("Some basemap tiles could not be loaded"));
   baseLayer.addTo(mapInstance);
   mapRef.current=mapInstance;equipmentLayerRef.current=L.layerGroup().addTo(mapInstance);setMapReady(true);
   mapInstance.on("click",(event:any)=>{
    if(armedGroupRef.current){placeCarrierGroupAtRef.current?.(event.latlng.lat,event.latlng.lng);return;}
    const catalogueId=armedEquipmentRef.current;
    if(catalogueId)placeEquipmentAtRef.current?.(catalogueId,event.latlng.lat,event.latlng.lng);
   });
   if(mapNode.current&&typeof ResizeObserver!=="undefined"){
    resizeObserver=new ResizeObserver(()=>mapInstance.invalidateSize({pan:false}));
    resizeObserver.observe(mapNode.current);
   }
   requestAnimationFrame(()=>mapInstance.invalidateSize());
   fetch("/data/india-states-simplified.geojson").then(response=>{if(!response.ok)throw new Error("State boundaries unavailable");return response.json();}).then(data=>{if(disposed||!mapRef.current)return;const regionLayer=L.geoJSON(data,{style:()=>({color:"#f0c16c",weight:1.25,opacity:.92,fillColor:"#1c4b92",fillOpacity:.12}),onEachFeature:(feature:any,layer:any)=>{const props=feature.properties||{};const name=normaliseRegion(String(props.NAME_1||props.st_nm||props.ST_NM||props.name||props.NAME||""));if(!name)return;layer.bindTooltip(name,{sticky:true,direction:"top"});layer.on("mouseover",()=>layer.setStyle({weight:2.6,color:"#ffd17d",fillColor:"#3979d5",fillOpacity:.34}));layer.on("mouseout",()=>regionLayer.resetStyle(layer));layer.on("click",()=>{setSelectedRegion(name);mapRef.current?.fitBounds(layer.getBounds(),{padding:[36,36],maxZoom:6});});}}).addTo(mapRef.current);regionLayerRef.current=regionLayer;}).catch(error=>{if(!disposed)setMapError(`State boundary layer could not be loaded: ${error instanceof Error?error.message:"unknown error"}`);});
  }).catch(e=>{if(!disposed)setMapError(e instanceof Error?e.message:"Unable to load map");});
  return()=>{disposed=true;resizeObserver?.disconnect();if(mapRef.current){mapRef.current.remove();mapRef.current=null;}markerRefs.current={};equipmentLayerRef.current=null;regionLayerRef.current=null;setMapReady(false);};
 },[]);
 useEffect(()=>{
  const group=equipmentLayerRef.current;const L=window.L;
  if(!group||!L)return;
  group.clearLayers();
  placements.forEach(placement=>{
   const record=equipmentCatalogue.find(item=>item.id===placement.catalogueId);
   if(!record||!placement.visible)return;
   const color=equipmentColors[record.category];
   const radiusKm=placement.manualRangeKm??record.maxKm;
   const interval=record.minKm<record.maxKm&&!placement.manualRangeKm;
   const proxy=record.evidence==="visualization-proxy";
   const pointOnly=record.mapVisual==="point-only";
   const displayedRange=pointOnly?record.rangeLabel||"No geographic footprint modeled":placement.manualRangeKm?`${placement.manualRangeKm} km · adjusted`:record.minKm===record.maxKm?`${record.maxKm} km`:`${record.minKm}–${record.maxKm} km`;
   if(!pointOnly){
    L.circle([placement.lat,placement.lng],{
     radius:radiusKm*1000,color,weight:placement.id===selectedPlacementId?2.7:1.6,
     opacity:.92,fillColor:color,fillOpacity:proxy ? .018 : .045,
     dashArray:proxy?"3 7":record.evidence==="projected"?"8 6":undefined,
     className:proxy?"theatre-range-proxy":"theatre-range-envelope",interactive:false
    }).addTo(group);
    if(interval)L.circle([placement.lat,placement.lng],{radius:record.minKm*1000,color,weight:1,dashArray:"4 6",fill:false,opacity:.75,interactive:false}).addTo(group);
   }
   const icon=L.divIcon({
    className:"theatre-equipment-marker-wrap",
    html:`<span class="theatre-equipment-marker${placement.id===selectedPlacementId?" selected":""}" style="--equipment-color:${color}"></span>`,
    iconSize:[26,26],iconAnchor:[13,13]
   });
   const marker=L.marker([placement.lat,placement.lng],{icon,draggable:true,title:`${record.name} · ${record.variant}`}).addTo(group);
   marker.bindTooltip(`${record.name} · ${record.variant} · ${displayedRange}${proxy&&!pointOnly?" · visualization proxy":""}`,{direction:"top",offset:[0,-10]});
   marker.on("click",()=>setSelectedPlacementId(placement.id));
   marker.on("dragend",(event:any)=>{
    const position=event.target.getLatLng();
    const deltaLat=position.lat-placement.lat;const deltaLng=position.lng-placement.lng;
    setPlacements(current=>current.map(item=>item.id===placement.id||placement.groupId&&item.groupId===placement.groupId?{...item,lat:item.lat+deltaLat,lng:item.lng+deltaLng}:item));
    setSelectedPlacementId(placement.id);
   });
  });
 },[mapReady,placements,selectedPlacementId]);
 useEffect(()=>{
  const map=mapRef.current;if(!map||!window.L)return;
  const L=window.L;Object.values(markerRefs.current).forEach(marker=>marker.remove());markerRefs.current={};
  visible.forEach(place=>{
   const marker=L.marker([place.lat,place.lng],{icon:markerIcon(L,place.group,place.id===selected),title:place.name,alt:place.name}).addTo(map);
   marker.bindTooltip(place.name,{direction:"top",offset:[0,-9]});
   marker.on("click",()=>setSelected(place.id));markerRefs.current[place.id]=marker;
  });
  // Keep the strategic map framed on India; filters must not zoom out to partner locations.
 },[visible,selected,mapReady]);
 const focus=(p:Place)=>{setSelected(p.id);const map=mapRef.current;if(map)map.flyTo([p.lat,p.lng],Math.max(map.getZoom(),6),{duration:.7});};
 const handleMapDrop=(event:DragEvent<HTMLDivElement>)=>{
  event.preventDefault();
  const catalogueId=event.dataTransfer.getData("text/plain")||armedEquipmentRef.current;
  const map=mapRef.current;
  const bounds=event.currentTarget.getBoundingClientRect();
  if(!catalogueId||!map)return;
  const point=map.containerPointToLatLng([event.clientY-bounds.top,event.clientX-bounds.left]);
  placeEquipmentAt(catalogueId,point.lat,point.lng);
 };
 const saveScenario=()=>{
  const name=scenarioName.trim()||`Scenario ${savedScenarios.length+1}`;
  const scenario:SavedScenario={name,placements:placements.map(item=>({...item})),savedAt:new Date().toISOString()};
  setSavedScenarios(current=>[scenario,...current.filter(item=>item.name!==name)]);
  setSelectedScenario(name);
 };
 const loadScenario=(name:string)=>{
  const scenario=savedScenarios.find(item=>item.name===name);
  setSelectedScenario(name);
  if(scenario){setPlacements(scenario.placements);setSelectedPlacementId(scenario.placements[0]?.id||"");}
 };
 const focusEquipment=(placement:EquipmentPlacement)=>{
  setSelectedPlacementId(placement.id);
  if(mapRef.current)mapRef.current.flyTo([placement.lat,placement.lng],Math.max(mapRef.current.getZoom(),5),{duration:.6});
 };
 const selectedProfiles=selectedRange?equipmentCatalogue.filter(item=>item.systemId===selectedRange.systemId):[];
 const selectedTechnicalProfile=Object.entries(selectedRange?.details?.technicalProfile||{}).filter(([,value])=>value!==null&&value!==undefined&&value!=="").slice(0,10);
 const matchingProcurement=navalProcurement.filter(item=>`${item.system} ${item.stage} ${item.service}`.toLowerCase().includes(equipmentQuery.toLowerCase()));
 return <section className="page-section theatre-atlas-page">
  <div className="section-heading"><div><span className="section-kicker">GEOGRAPHY / COMMANDS / MARITIME ACCESS</span><h2>India & the Indian Ocean</h2><p>Explore public command and infrastructure references, then place equipment profiles on the same geographic map to compare their stated ranges.</p></div></div>
  <div className="theatre-atlas-toolbar">
   <label className="theatre-search"><MapPin size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search command, place or country"/></label>
   <div className="theatre-layer-tabs">{layers.map(x=><button key={x} className={layer===x?"active":""} onClick={()=>setLayer(x)}>{x}</button>)}</div>
  </div>
  <section className="theatre-equipment-palette">
   <header className="theatre-equipment-palette-header">
    <div><span className="section-kicker">LIVE THEATRE MAP / EQUIPMENT PALETTE</span><strong>{equipmentCatalogue.length} selectable equipment profiles</strong></div>
    <button className="theatre-palette-toggle" onClick={()=>setPaletteOpen(value=>!value)} aria-expanded={paletteOpen}>{paletteOpen?"Collapse":"Expand"} <span>{paletteOpen?"−":"+"}</span></button>
   </header>
   {paletteOpen&&<div className="theatre-equipment-palette-body">
    <div className="theatre-equipment-filters">
     <label><MapPin size={14}/><input value={equipmentQuery} onChange={event=>setEquipmentQuery(event.target.value)} placeholder="Search equipment, variant or range type"/></label>
     <select value={equipmentCategory} onChange={event=>setEquipmentCategory(event.target.value as EquipmentCategory|"All categories")} aria-label="Filter equipment category">
      <option>All categories</option>{categories.map(category=><option key={category}>{category}</option>)}
     </select>
    </div>
    <p className="theatre-equipment-instructions">{carrierGroupArmed?"Tap an ocean location to place the schematic carrier group.":armedEquipment?`Tap the map to place ${armedEquipment.name} · ${armedEquipment.variant}.`:"Drag a profile onto the map, or tap a profile then tap the map. Profiles without a defensible circular range are shown as point markers, not false coverage circles."}</p>
    {navalDataError&&<p className="theatre-map-error"><Info size={14}/>{navalDataError}</p>}
    {!navalDataLoaded&&<p className="theatre-equipment-empty">Loading Navy and Space inventory…</p>}
    <div className="theatre-equipment-cards">
     {filteredEquipment.map(record=><button
      className={`theatre-equipment-card${armedEquipmentId===record.id?" armed":""}`}
      key={record.id}
      onPointerDown={event=>startPaletteDrag(event,record.id)}
      onClick={()=>{armedGroupRef.current=false;setCarrierGroupArmed(false);armedEquipmentRef.current=record.id;setArmedEquipmentId(record.id);}}
     >
      <span className="theatre-equipment-card-title"><i style={{background:equipmentColors[record.category]}}/><strong>{record.name}</strong></span>
      <span>{record.variant}</span>
      <small>{rangeTypeLabels[record.rangeType]} · {record.mapVisual==="point-only"?record.rangeLabel||"No footprint modeled":record.minKm===record.maxKm?`${record.maxKm} km`:`${record.minKm}–${record.maxKm} km`} · {record.evidence.replace(/-/g," ")}</small>
     </button>)}
     {!filteredEquipment.length&&<p className="theatre-equipment-empty">No profiles match this search.</p>}
    </div>
   </div>}
  </section>
  {navalProcurement.length>0&&<section className="theatre-procurement-panel">
   <header><div><span className="section-kicker">NAVAL / SPACE PIPELINE</span><h3>Procurement & programme status</h3></div><span>{navalProcurement.length} records · stage labels preserved</span></header>
   <p>These are pipeline records, not active inventory. AoN, RFP, signed contracts, construction and reported proposals remain distinct; quantities and delivery windows are shown only as stated by the cited record.</p>
   <div className="theatre-procurement-grid">{matchingProcurement.map(item=><article key={item.id}>
    <small>{item.service}{item.stageDate?` · ${item.stageDate}`:""}</small><strong>{item.system}</strong>
    {item.quantityText&&<span>{item.quantityText}</span>}<b>{item.stage}</b>
    {item.deliveryWindow&&<p>{item.deliveryWindow}</p>}{item.notes&&<p>{item.notes}</p>}
    {item.sourceUrl&&<a href={item.sourceUrl} target="_blank" rel="noreferrer">Source · {item.verificationStatus||"status not specified"} <ArrowUpRight size={12}/></a>}
   </article>)}
   {!matchingProcurement.length&&<p className="theatre-equipment-empty">No naval or space procurement records match this search.</p>}</div>
  </section>}
  <div className="theatre-atlas-grid">
   <div className="theatre-map-card">
    <div className="theatre-map-legend"><span><i className="india-dot"/> Indian public command / location</span><span><i className="partner-dot"/> Partner / access</span><span><i style={{background:"#79d7b0"}}/> Geodesic equipment range</span><span className="map-live-indicator">{mapReady?"MAP READY":"LOADING MAP"}</span></div>
    <div className={`theatre-live-map${armedEquipmentId||carrierGroupArmed?" placement-armed":""}`} ref={mapNode} onDragOverCapture={event=>event.preventDefault()} onDropCapture={handleMapDrop} aria-label="Interactive India map for live equipment placement"/>
    {(armedEquipmentId||carrierGroupArmed)&&<div className="theatre-place-prompt"><MapPin size={14}/>{carrierGroupArmed?"Illustrative carrier group selected · click or tap an ocean location":`${armedEquipment?.name} selected · click or tap a map location to place`}</div>}
    {mapError&&<div className="theatre-map-error"><Info size={14}/>{mapError}</div>}
    <div className="theatre-map-controls"><button onClick={()=>mapRef.current?.fitBounds([[5.5,67],[37.5,98.5]],{padding:[24,24],animate:true})}><LocateFixed size={14}/> Reset view</button><button onClick={()=>mapRef.current?.zoomIn()} aria-label="Zoom in">+</button><button onClick={()=>mapRef.current?.zoomOut()} aria-label="Zoom out">−</button></div>
    <p className="theatre-map-disclaimer"><Info size={13}/> Place equipment by drag/drop or select a profile and tap the map; then drag markers to reposition. Circles are geodesic distance envelopes around user-selected coordinates, not deployment data or guaranteed operational coverage. Dashed rings are visualization proxies; range type, confidence and source appear in the detail panel. State polygons are simplified educational geometry; boundary data: <a href="https://github.com/AbhinavSwami28/india-official-geojson" target="_blank" rel="noreferrer">India official-boundary GeoJSON (MIT)</a>.</p>
   </div>
   <aside className="theatre-place-panel">
    <section className="theatre-equipment-scenario">
     <header className="theatre-equipment-scenario-heading"><div><span className="section-kicker">SCENARIO / MAP PLACEMENTS</span><strong>{placements.length} placed profile{placements.length===1?"":"s"}</strong></div><button onClick={()=>{setPlacements([]);setSelectedPlacementId("");}} disabled={!placements.length}>Clear all</button></header>
     <div className="theatre-scenario-save">
      <label htmlFor="theatre-scenario-name">Scenario name</label>
      <div><input id="theatre-scenario-name" value={scenarioName} onChange={event=>setScenarioName(event.target.value)} /><button onClick={saveScenario}><Save size={13}/> Save</button></div>
      {savedScenarios.length>0&&<div className="theatre-scenario-load"><select value={selectedScenario} onChange={event=>loadScenario(event.target.value)} aria-label="Load saved scenario"><option value="">Load saved scenario…</option>{savedScenarioNames.map(name=><option key={name}>{name}</option>)}</select>{selectedScenario&&<button aria-label="Delete saved scenario" onClick={()=>{setSavedScenarios(current=>current.filter(item=>item.name!==selectedScenario));setSelectedScenario("");}}><Trash2 size={13}/></button>}</div>}
     </div>
     <div className="theatre-carrier-group-builder">
      <span className="section-kicker">SCHEMATIC / NOT A DEPLOYMENT</span><strong>Illustrative carrier group</strong>
      <p>Places one carrier with selected escort and support-role records. Spacing is schematic, not to scale; this is not a reported formation or operational deployment.</p>
      <div className="theatre-carrier-group-counts">
       <label>Destroyers<input type="number" min="0" max="4" value={carrierGroupCounts.destroyers} onChange={event=>{const value=Number(event.target.value);if(Number.isInteger(value)&&value>=0&&value<=4)setCarrierGroupCounts(current=>({...current,destroyers:value}));}}/></label>
       <label>Frigates<input type="number" min="0" max="4" value={carrierGroupCounts.frigates} onChange={event=>{const value=Number(event.target.value);if(Number.isInteger(value)&&value>=0&&value<=4)setCarrierGroupCounts(current=>({...current,frigates:value}));}}/></label>
       <label>Support ships<input type="number" min="0" max="2" value={carrierGroupCounts.support} onChange={event=>{const value=Number(event.target.value);if(Number.isInteger(value)&&value>=0&&value<=2)setCarrierGroupCounts(current=>({...current,support:value}));}}/></label>
      </div>
      <button className="theatre-carrier-group-arm" disabled={!navalDataLoaded} onClick={()=>{const next=!carrierGroupArmed;armedGroupRef.current=next;setCarrierGroupArmed(next);setCarrierGroupError("");armedEquipmentRef.current="";setArmedEquipmentId("");}}>{carrierGroupArmed?"Cancel group placement":"Place group on map"}</button>
      {carrierGroupError&&<span className="theatre-carrier-group-error">{carrierGroupError}</span>}
     </div>
     {selectedPlacement&&selectedRange&&<article className="theatre-selected-equipment">
      <span className="section-kicker">SELECTED PROFILE</span>
      <h3>{selectedRange.name}</h3>
      <p className="theatre-equipment-variant">{selectedRange.variant} · {selectedRange.lifecycle}{selectedPlacement.groupRole?` · illustrative group role: ${selectedPlacement.groupRole}`:""}</p>
      {selectedProfiles.length>1&&<label className="theatre-profile-select">Variant / range profile<select value={selectedRange.id} onChange={event=>setPlacements(current=>current.map(item=>item.id===selectedPlacement.id?{...item,catalogueId:event.target.value,manualRangeKm:undefined}:item))}>{selectedProfiles.map(profile=><option key={profile.id} value={profile.id}>{profile.variant} — {rangeTypeLabels[profile.rangeType]}</option>)}</select></label>}
      <div className="theatre-range-summary"><strong>{selectedRange.mapVisual==="point-only"?"Point marker only":`${selectedPlacement.manualRangeKm??selectedRange.maxKm} km`}</strong><span>{selectedRange.mapVisual==="point-only"?selectedRange.rangeLabel||"No defensible circular footprint is available.":selectedPlacement.manualRangeKm?"user-adjusted":selectedRange.minKm===selectedRange.maxKm?`${selectedRange.minKm} km reference`:`${selectedRange.minKm}–${selectedRange.maxKm} km reference`} · {rangeTypeLabels[selectedRange.rangeType]}</span></div>
      {selectedRange.mapVisual!=="point-only"&&<label className="theatre-range-adjust">Adjust map envelope (km)<input type="number" min="1" max="20000" step="1" value={selectedPlacement.manualRangeKm??selectedRange.maxKm} onChange={event=>{const value=Number(event.target.value);if(Number.isFinite(value)&&value>=1&&value<=20000)setPlacements(current=>current.map(item=>item.id===selectedPlacement.id?{...item,manualRangeKm:value}:item));}}/><button onClick={()=>setPlacements(current=>current.map(item=>item.id===selectedPlacement.id?{...item,manualRangeKm:undefined}:item))}>Reset</button></label>}
      <p className="theatre-placement-coordinate">Location {selectedPlacement.lat.toFixed(4)}°, {selectedPlacement.lng.toFixed(4)}° · drag its map marker to reposition</p>
      <dl className="theatre-equipment-evidence"><div><dt>Evidence</dt><dd>{selectedRange.evidence.replace(/-/g," ")} · {selectedRange.confidence} confidence</dd></div><div><dt>Source date</dt><dd>{selectedRange.sourcePublicationDate}</dd></div><div><dt>Lifecycle</dt><dd>{selectedRange.lifecycle}</dd></div>{selectedRange.category==="Radars & ground sensors"&&<div><dt>Altitude</dt><dd>{selectedRange.altitudeCeilingKm?`Published ceiling reference: ${selectedRange.altitudeCeilingKm} km; horizontal range is not altitude-banded`:"Altitude-banded range not publicly disclosed; 2D envelope unchanged"}</dd></div>}
       {selectedRange.details&&<><div><dt>Service / category</dt><dd>{selectedRange.details.service} · {selectedRange.details.inventoryCategory}</dd></div>{selectedRange.details.quantity!==undefined&&<div><dt>Quantity / status</dt><dd>{selectedRange.details.quantity} · {selectedRange.details.quantityStatus||"status not stated"}</dd></div>}{selectedRange.details.manufacturer&&<div><dt>Manufacturer</dt><dd>{selectedRange.details.manufacturer}</dd></div>}{selectedRange.details.originCountry&&<div><dt>Origin</dt><dd>{selectedRange.details.originCountry}</dd></div>}{selectedRange.details.role&&<div><dt>Role</dt><dd>{selectedRange.details.role}</dd></div>}{selectedRange.details.verificationStatus&&<div><dt>Inventory verification</dt><dd>{selectedRange.details.verificationStatus}</dd></div>}</>}
      </dl>
      {selectedRange.details?.definition&&<p className="theatre-equipment-notes">{selectedRange.details.definition}</p>}
      {selectedRange.details?.capabilitySummary&&<p className="theatre-equipment-notes">{selectedRange.details.capabilitySummary}</p>}
      {selectedTechnicalProfile.length>0&&<dl className="theatre-equipment-evidence">{selectedTechnicalProfile.map(([key,value])=><div key={key}><dt>{key.replace(/([A-Z])/g," $1")}</dt><dd>{typeof value==="object"?JSON.stringify(value):String(value)}</dd></div>)}</dl>}
      <p className="theatre-equipment-notes">{selectedRange.notes}</p>
      <a className="theatre-equipment-source" href={selectedRange.sourceUrl} target="_blank" rel="noreferrer">{selectedRange.sourceName} <ArrowUpRight size={12}/></a>
     </article>}
     <div className="theatre-equipment-placement-list">
      {!placements.length&&<p>No equipment placed. Choose a palette profile, then click/tap the map or drag it to a location.</p>}
      {placements.map(placement=>{
       const record=equipmentCatalogue.find(item=>item.id===placement.catalogueId);
       if(!record)return null;
       return <article className={`theatre-placement-row${selectedPlacementId===placement.id?" selected":""}`} key={placement.id} onClick={()=>focusEquipment(placement)}>
        <span className="theatre-placement-color" style={{background:equipmentColors[record.category]}}/>
        <span className="theatre-placement-copy"><strong>{record.name}</strong><small>{placement.groupRole?`${placement.groupRole} · `:""}{record.variant} · {record.mapVisual==="point-only"?"point only":placement.manualRangeKm?`${placement.manualRangeKm} km adjusted`:record.minKm===record.maxKm?`${record.maxKm} km`:`${record.minKm}–${record.maxKm} km`} · {rangeTypeLabels[record.rangeType]}</small></span>
        <button aria-label={`${placement.visible?"Hide":"Show"} ${record.name}`} title={placement.visible?"Hide on map":"Show on map"} onClick={event=>{event.stopPropagation();setPlacements(current=>current.map(item=>item.id===placement.id?{...item,visible:!item.visible}:item));}}>{placement.visible?<Eye size={14}/>:<EyeOff size={14}/>}</button>
        <button aria-label={`Delete ${record.name}`} title="Delete placement" onClick={event=>{event.stopPropagation();setPlacements(current=>current.filter(item=>item.id!==placement.id));if(selectedPlacementId===placement.id)setSelectedPlacementId("");}}><Trash2 size={14}/></button>
       </article>;
      })}
     </div>
    </section>
    <div className="platform-map-panel">
     <span className="section-kicker">PLATFORM PROFILE / PUBLIC RECORD</span>
     <div className="platform-map-tabs">
      {platformProfiles.map(profile=><button key={profile.id} className={selectedPlatform===profile.id?"active":""} onClick={()=>setSelectedPlatform(profile.id)}>{profile.name}</button>)}
     </div>
     {platformProfiles.filter(profile=>profile.id===selectedPlatform).map(profile=><article className="platform-map-profile" key={profile.id}>
      <div><small>{profile.service}</small><strong>{profile.name}</strong></div>
      <p>{profile.summary}</p>
      <dl><div><dt>Range / role</dt><dd>{profile.range}</dd></div><div><dt>Public context</dt><dd>{profile.locations}</dd></div><div><dt>Stated profile</dt><dd>{profile.capacity}</dd></div></dl>
     </article>)}
    </div>
    <div className="theatre-region-profile"><span className="section-kicker">REGIONAL COMMAND REFERENCE</span><h3>{selectedRegion}</h3><p>Publicly documented command headquarters associated with this state/region. This is a reference association, not a live deployment or exact operational-area map.</p>{(regionCommands[selectedRegion]||[]).length?regionCommands[selectedRegion].map((item,index)=><article className="theatre-region-command" key={item.service+index}><small>{item.service}</small><strong>{item.command}</strong><span>HQ · {item.headquarters}</span><p>{item.note}</p><a href={item.source} target="_blank" rel="noreferrer">Reference source <ArrowUpRight size={12}/></a></article>):<p className="theatre-region-empty">No state-specific command mapping is published in this reference yet. Select another state or use the established command markers.</p>}</div><div className="theatre-place-list">{visible.map(p=><button key={p.id} className={selected===p.id?"selected":""} onClick={()=>focus(p)}><span className={p.group==="india"?"place-symbol india":"place-symbol partner"}>{p.group==="india"?<Shield size={14}/>:<Anchor size={14}/>}</span><span><strong>{p.name}</strong><small>{p.country} · {p.kind}</small></span></button>)}</div>
    {active&&<div className="theatre-place-detail"><button className="theatre-detail-close" onClick={()=>setSelected("")} aria-label="Close detail"><X size={14}/></button><span className="section-kicker">LOCATION PROFILE</span><h3>{active.name}</h3><p className="place-status">{active.status}</p><p>{active.detail}</p><p className="place-status">Evidence: {(active.evidenceStatus||"source-linked").replace(/_/g," ")} · {active.coordinatePrecision?.replace(/_/g," ")||"approximate public marker"}{active.lastReviewed?` · reviewed ${active.lastReviewed}`:""}</p><a href={active.source} target="_blank" rel="noreferrer">Source: {active.sourceLabel} <ArrowUpRight size={13}/></a></div>}
   </aside>
  </div>
  <section className="command-structure-directory"><div className="section-heading"><div><span className="section-kicker">DEFENCE ORGANISATION / PUBLIC REFERENCE</span><h2>Command structure <em>of India.</em></h2><p>Established service commands, their public headquarters and the organisational chain. Functional commands are distinguished from operational commands.</p></div></div><div className="command-structure-grid">{commandDirectory.map(group=><article className="command-structure-card" key={group.service}><header><span>{group.service}</span><small>{group.type}</small></header><div className="command-structure-list">{group.commands.map(([name,hq])=><div className="command-structure-row" key={name}><strong>{name}</strong><span>{hq}</span></div>)}</div><p className="command-chain">{group.chain}</p><p className="command-structure-detail">{group.detail}</p></article>)}</div><p className="command-structure-source">Reference basis: Indian Navy command organisation; Government of India / CGDA Air Force manuals; public Army command references. Command boundaries and unit deployments are not inferred from state selection.</p></section><div className="theatre-status-note"><Shield size={17}/><p><strong>Classification and location policy.</strong> India’s Andaman & Nicobar Command is an established tri-service command. Proposed theatre structures are not depicted as active commands. {registerPolicy} {registerAsOf&&<span> Register reviewed: {registerAsOf}.</span>}</p></div>
 </section>;
}
