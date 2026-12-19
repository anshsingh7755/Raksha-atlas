import { useId, useState } from "react";

type Props = { name: string; category?: string; service?: string; imageUrl?: string };

type PhotoReference = {
  url: string;
  page: string;
  credit: string;
  licence: string;
  note: string;
};

// Exact-name matches only. These are reference photographs, not generic category matches.
const verifiedPhotos: Array<{ match: RegExp; photo: PhotoReference }> = [
  { match: /^(INS )?Vikrant$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/IAC1_Vikrant_with_INS_Kolkata_%28D63%29_during_sea_trial.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:IAC1_Vikrant_with_INS_Kolkata_(D63)_during_sea_trial.jpg", credit: "Ministry of Defence, Government of India", licence: "Government Open Data License – India", note: "INS Vikrant during sea trials; INS Kolkata is also visible." } },
  { match: /^(INS )?Kalvari( \(S21\))?$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Kalvari_%28S21%29_at_sea.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:INS_Kalvari_(S21)_at_sea.jpg", credit: "Indian Navy", licence: "CC BY 2.5 India", note: "INS Kalvari (S21), Project 75." } },
  { match: /^(Project 75 \/ )?Kalvari class$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Kalvari_%28S21%29_at_sea.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:INS_Kalvari_(S21)_at_sea.jpg", credit: "Indian Navy", licence: "CC BY 2.5 India", note: "Lead boat shown as a class reference." } },
  { match: /^(INS )?Satpura( \(F48\))?$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Satpura_-_Side_View.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:INS_Satpura_-_Side_View.jpg", credit: "Rhk111", licence: "CC BY-SA 4.0", note: "INS Satpura, Shivalik-class frigate." } },
  { match: /^Shivalik class$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Satpura_-_Side_View.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:INS_Satpura_-_Side_View.jpg", credit: "Rhk111", licence: "CC BY-SA 4.0", note: "INS Satpura shown as a Shivalik-class reference." } },
  { match: /^(INS )?Kamorta( \(P28\))?$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Kamorta_%28P28%29_corvette_at_sea.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:INS_Kamorta_(P28)_corvette_at_sea.jpg", credit: "Ministry of Defence, Government of India", licence: "Government Open Data License – India", note: "INS Kamorta, Project 28 anti-submarine warfare corvette." } },
  { match: /^Kamorta class$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/INS_Kamorta_%28P28%29_corvette_at_sea.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:INS_Kamorta_(P28)_corvette_at_sea.jpg", credit: "Ministry of Defence, Government of India", licence: "Government Open Data License – India", note: "Lead ship shown as a class reference." } },
  { match: /^Su-30MKI$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Sukhoi_Su_30_MKI.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:Sukhoi_Su_30_MKI.jpg", credit: "Sanil Nath", licence: "CC BY 4.0", note: "Indian Air Force Su-30MKI at Aero India 2025." } },
  { match: /^Sukhoi Su-30MKI \(source table entry\)$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Sukhoi_Su_30_MKI.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:Sukhoi_Su_30_MKI.jpg", credit: "Sanil Nath", licence: "CC BY 4.0", note: "Indian Air Force Su-30MKI at Aero India 2025." } },
  { match: /^HAL Tejas Mk 1$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL_Tejas_%28LA-5018%29_of_Squadron_18_Flying_Bullets.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:HAL_Tejas_(LA-5018)_of_Squadron_18_Flying_Bullets.jpg", credit: "Ministry of Defence, Government of India", licence: "Government Open Data License – India", note: "HAL Tejas LA-5018; this is a Mk1-era reference, not a Mk1A photograph." } },
  { match: /^Arjun Main Battle Tank$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Arjun_Tank.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:Arjun_Tank.jpg", credit: "Hemantphoto79", licence: "CC BY-SA 3.0", note: "Indian Army Arjun tank; photograph does not distinguish Mk 1 from Mk 1A." } },
  { match: /^K9 Vajra-T$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/K9_Vajra-T_in_2022.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:K9_Vajra-T_in_2022.jpg", credit: "Indian Army Southern Command", licence: "Government Open Data License – India", note: "K9 Vajra-T during Exercise TOPCHI." } },
  { match: /^C-17 Globemaster III$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Boeing_C-17_Globemaster_III%2C_Indian_Air_Force.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:Boeing_C-17_Globemaster_III,_Indian_Air_Force.jpg", credit: "Indian Air Force", licence: "Government Open Data License – India", note: "C-17 Globemaster III in Indian Air Force service." } },
  { match: /^HAL Advanced Light Helicopter Dhruv Mk III$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL_Dhruv%2C_Indian_Army.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:HAL_Dhruv,_Indian_Army.jpg", credit: "Akshay Daniel", licence: "CC BY-SA 4.0", note: "HAL Dhruv in Indian Army service." } },
  { match: /^HAL Dhruv Mk I\/III$/i, photo: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/HAL_Dhruv%2C_Indian_Army.jpg?width=1100", page: "https://commons.wikimedia.org/wiki/File:HAL_Dhruv,_Indian_Army.jpg", credit: "Akshay Daniel", licence: "CC BY-SA 4.0", note: "HAL Dhruv in Indian Army service." } },
];

type Family = "fighter" | "transport-aircraft" | "helicopter" | "carrier" | "warship" | "submarine" | "tank" | "tracked-vehicle" | "wheeled-vehicle" | "artillery" | "missile" | "drone" | "radar" | "satellite" | "torpedo" | "robot" | "small-craft" | "support-system" | "generic";

function familyOf(name: string, category: string): Family {
  const c = category.toLowerCase();
  const n = name.toLowerCase();
  // Classify from the catalogue's explicit category first; name is only a fallback.
  if (/carrier/.test(c) && /aircraft/.test(c)) return "carrier";
  if (/submarine|submersible/.test(c) || /submarine|ins ari|ins arigh|ins aridhaman/.test(n)) return "submarine";
  if (/frigate|destroyer|corvette|warship|landing ship|amphibious|fleet replenishment|survey vessel|diving support|patrol vessel|harbour tug|heritage vessel/.test(c)) return "warship";
  if (/landing craft|fast attack craft|interceptor craft|shallow water vessel|uncrewed surface vessel|unmanned surface vessel|mine countermeasure vessel/.test(c)) return "small-craft";
  if (/fighter|combat aircraft|strike aircraft/.test(c) || /fighter|tejas|rafale|su-30|mig-|mirage|jaguar|amca/.test(n)) return "fighter";
  if (/transport aircraft|tanker|refueller|reconnaissance aircraft|maritime patrol|trainer aircraft|vip transport|aerial refuelling|awacs|ae&w|early warning|light transport|strategic transport|tactical transport/.test(c)) return "transport-aircraft";
  if (/helicopter|rotary/.test(c) || /helicopter|dhruv|rudra|prachand|apache|chinook|mi-17|chetak|cheetah/.test(n)) return "helicopter";
  if (/tank|mbt|light tank/.test(c) || /arjun|t-72|t-90|bhishma|zorawar|vijayanta/.test(n)) return "tank";
  if (/ifv|infantry fighting|armoured personnel|apc|tank destroyer|mortar carrier|mine-laying vehicle|mine-clearing vehicle|armoured recovery|bridging vehicle|tracked air defence|tracked anti-tank/.test(c)) return "tracked-vehicle";
  if (/vehicle|mobility|all-terrain|atv|truck|pickup|motorcycle|ambulance|logistics|protected mobility/.test(c)) return "wheeled-vehicle";
  if (/artillery|howitzer|rocket artillery|naval gun|gun system|mortar/.test(c) || /pinaka|dhanush|atags|m777|k9 vajra|smerch|suryastra/.test(n)) return "artillery";
  if (/torpedo/.test(c)) return "torpedo";
  if (/missile|rocket|air defence system|anti-tank guided|air-to-air|mine|loitering munition|munition|precision guidance/.test(c) || /brahmos|akash|agni|astra|pralay|nag missile|vshorads/.test(n)) return "missile";
  if (/drone|uav|ucav|uncrewed aerial|remotely piloted|pseudo-satellite|rpas/.test(c)) return "drone";
  if (/radar|sensor|surveillance radar|electronic intelligence|elint|awacs|jamming|electronic warfare/.test(c)) return "radar";
  if (/satellite|spacecraft/.test(c)) return "satellite";
  if (/torpedo/.test(c)) return "torpedo";
  if (/unmanned ground|robot|robotic/.test(c)) return "robot";
  if (/command|capability|communications|protective equipment|weapon sight|test infrastructure|engine|powerpack|propulsion|power generation|simulator|fire-control|aviation safety|acoustic/.test(c)) return "support-system";
  if (/ship|vessel|ins /.test(n)) return "warship";
  return "generic";
}

function ProfileShape({ family }: { family: Family }) {
  switch (family) {
    case "fighter": return <g><path d="M54 108 L190 101 L247 38 L268 38 L245 102 L421 111 L456 124 L245 132 L207 176 L190 176 L202 132 L54 119Z"/><path d="M205 102 L221 75 L237 76 L230 104Z" opacity=".55"/><path d="M63 108 L30 99 L30 105 L56 116Z"/><path d="M255 105 L274 86 L284 87 L273 109Z"/></g>;
    case "transport-aircraft": return <g><path d="M45 110 Q58 98 92 101 L387 106 Q422 108 454 119 L454 128 L88 132 Q53 130 45 121Z"/><path d="M183 108 L238 42 L260 42 L242 109Z"/><path d="M184 128 L238 178 L259 178 L242 129Z"/><path d="M83 105 L112 70 L127 70 L119 106Z"/><path d="M385 108 L414 82 L424 83 L416 112Z"/></g>;
    case "helicopter": return <g><path d="M91 117 Q111 89 187 91 L278 99 L318 116 L309 137 L193 145 L120 137Z"/><path d="M273 105 L342 67 L352 73 L319 123Z"/><path d="M343 69 L426 66 L426 72 L343 76Z"/><path d="M166 90 L178 74 L194 75 L204 94Z"/><path d="M151 73 L289 69 L289 74 L151 79Z"/><path d="M190 143 L194 166 L202 166 L207 144Z"/><path d="M283 135 L299 156 L307 156 L300 132Z"/></g>;
    case "carrier": return <g><path d="M35 119 L457 119 L423 151 L84 151Z"/><path d="M164 117 L175 92 L308 92 L330 119Z"/><path d="M225 91 L226 65 L259 65 L259 91Z"/><path d="M237 65 L238 51 L244 51 L244 65Z"/><path d="M80 151 Q245 172 428 151" fill="none" stroke="#9bb8c2" strokeWidth="4"/><path d="M70 114 L448 114" stroke="#e3c58b" strokeWidth="2"/></g>;
    case "warship": return <g><path d="M38 124 L460 124 L417 155 L89 155Z"/><path d="M146 122 L161 93 L336 93 L353 124Z"/><path d="M211 93 L211 69 L268 69 L268 93Z"/><path d="M231 69 L235 49 L240 49 L244 69Z"/><path d="M293 92 L304 72 L311 72 L307 94Z"/><path d="M89 155 Q249 174 417 155" fill="none" stroke="#9bb8c2" strokeWidth="4"/><path d="M176 92 L180 79 L199 79 L199 93Z"/></g>;
    case "submarine": return <g><path d="M48 128 Q84 89 248 89 Q405 89 452 128 Q400 164 248 164 Q84 164 48 128Z"/><path d="M218 92 L231 66 L275 66 L292 93Z"/><path d="M248 66 L249 50 L255 50 L255 66Z"/><path d="M251 49 L278 42 L278 46 L255 53Z"/></g>;
    case "tank": return <g><path d="M67 133 L100 105 L173 102 L203 78 L292 78 L328 101 L407 108 L440 132 L431 153 L83 153Z"/><path d="M177 103 L190 75 L293 75 L328 104Z"/><path d="M79 124 L47 117 L47 111 L184 112 L187 131Z"/><path d="M288 77 L296 52 L308 52 L310 80Z"/><path d="M302 55 L435 51 L435 57 L306 62Z"/>{[115,164,213,262,311,360,409].map(x=><circle key={x} cx={x} cy="150" r="17" fill="#172b35" stroke="#a9bbc0" strokeWidth="5"/>)}</g>;
    case "tracked-vehicle": return <g><path d="M75 117 L115 91 L355 91 L421 120 L430 149 L77 149Z"/><path d="M160 93 L184 70 L298 70 L325 94Z"/><path d="M235 70 L245 48 L258 48 L263 72Z"/><path d="M255 51 L380 48 L380 54 L258 57Z"/>{[118,170,222,274,326,378].map(x=><circle key={x} cx={x} cy="146" r="16" fill="#172b35" stroke="#a9bbc0" strokeWidth="5"/>)}</g>;
    case "wheeled-vehicle": return <g><path d="M73 127 L111 94 L340 94 L389 123 L425 131 L425 153 L73 153Z"/><path d="M151 96 L178 69 L287 69 L317 96Z"/>{[142,345].map(x=><circle key={x} cx={x} cy="151" r="20" fill="#172b35" stroke="#a9bbc0" strokeWidth="6"/>)}</g>;
    case "artillery": return <g><path d="M100 132 L351 132 L385 153 L78 153Z"/><path d="M194 124 L235 91 L258 91 L239 133Z"/><path d="M247 95 L437 52 L441 60 L261 106Z"/><circle cx="139" cy="151" r="17" fill="#172b35" stroke="#a9bbc0" strokeWidth="5"/><circle cx="340" cy="151" r="17" fill="#172b35" stroke="#a9bbc0" strokeWidth="5"/></g>;
    case "missile": return <g><path d="M54 124 L371 124 L448 130 L371 136 L54 136 L28 130Z"/><path d="M174 124 L208 87 L225 87 L210 124Z"/><path d="M174 136 L208 173 L225 173 L210 136Z"/><path d="M350 124 L388 102 L402 102 L380 130Z"/><path d="M350 136 L388 158 L402 158 L380 130Z"/></g>;
    case "drone": return <g><path d="M65 126 L208 113 L256 96 L302 113 L435 126 L302 140 L256 156 L208 140Z"/><path d="M255 110 L273 52 L285 52 L278 113Z"/><path d="M269 54 L399 50 L399 56 L273 60Z"/><path d="M206 113 L183 92 L191 88 L226 112Z"/></g>;
    case "radar": return <g><path d="M245 69 L256 69 L288 157 L275 157Z"/><path d="M201 93 Q250 42 299 93 L287 104 Q250 68 213 104Z"/><path d="M177 77 Q250 5 323 77 L311 89 Q250 35 189 89Z"/><path d="M190 157 L310 157 L329 173 L171 173Z"/></g>;
    case "satellite": return <g><rect x="213" y="74" width="74" height="64" rx="8"/><path d="M213 85 L130 59 L130 150 L213 126Z M287 85 L370 59 L370 150 L287 126Z"/><path d="M250 74 V42 M235 42 H265 M250 138 V165 M230 165 H270"/></g>;
    case "torpedo": return <g><path d="M65 119 Q83 102 112 102 L386 102 L440 125 L386 148 L112 148 Q83 148 65 131Z"/><path d="M384 102 L420 81 L427 85 L411 122Z M384 148 L420 169 L427 165 L411 128Z"/></g>;
    case "robot": return <g><rect x="143" y="83" width="213" height="64" rx="18"/><path d="M170 83 L184 58 L314 58 L332 83Z"/><circle cx="197" cy="116" r="12"/><circle cx="302" cy="116" r="12"/><path d="M160 148 L145 163 M339 148 L354 163 M249 83 V53"/></g>;
    case "small-craft": return <g><path d="M70 125 L435 125 L399 157 L111 157Z"/><path d="M178 123 L193 99 L282 99 L300 125Z"/><path d="M225 98 L225 80 L244 80 L244 98Z"/></g>;
    case "support-system": return <g><rect x="178" y="72" width="144" height="91" rx="8"/><path d="M197 92 H303 M197 111 H303 M197 130 H270"/><circle cx="250" cy="46" r="18" fill="none" stroke="#a9bbc0" strokeWidth="5"/><path d="M250 64 V72 M160 163 H340"/></g>;
    default: return <g><path d="M250 42 L300 91 L300 139 L250 181 L200 139 L200 91Z"/><circle cx="250" cy="112" r="24" fill="none" stroke="#a9bbc0" strokeWidth="5"/><path d="M250 20 V42 M250 181 V199 M178 112 H200 M300 112 H322"/></g>;
  }
}

export default function EquipmentProfileVisual({ name, category = "", service = "", imageUrl }: Props) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const visualId = useId().replace(/:/g, "");
  const family = familyOf(name, category);
  const exactPhoto = verifiedPhotos.find((entry) => entry.match.test(name))?.photo;
  const selectedPhoto = imageUrl ? { url: imageUrl, page: imageUrl, credit: "Source supplied with inventory record", licence: "See source record", note: "Image supplied by the platform record." } : exactPhoto;
  const showPhoto = Boolean(selectedPhoto && !photoFailed);
  return <div className={`equipment-profile equipment-profile--${family}`} role="group" aria-label={`${name}, ${category || family} visual reference`}>
    {showPhoto && selectedPhoto ? <img className="equipment-profile-photo" src={selectedPhoto.url} alt={`${name} reference photograph`} title={selectedPhoto.note} loading="lazy" referrerPolicy="no-referrer" onError={() => setPhotoFailed(true)}/> :
      <svg viewBox="0 0 500 210" role="img" aria-label={`Representative ${category || family} side profile; not a scale drawing`}>
        <defs><pattern id={`equipment-profile-grid-${visualId}`} width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="1"/></pattern><linearGradient id={`equipment-profile-metal-${visualId}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c0cccb"/><stop offset=".48" stopColor="#71868a"/><stop offset="1" stopColor="#304650"/></linearGradient></defs>
        <rect width="500" height="210" fill={`url(#equipment-profile-grid-${visualId})`}/>
        <g fill={`url(#equipment-profile-metal-${visualId})`} stroke="#d1dcda" strokeOpacity=".78" strokeWidth="2"><ProfileShape family={family}/></g>
        <path d="M35 184 H465" stroke="#80b8c8" strokeOpacity=".45" strokeDasharray="4 5"/>
      </svg>}
    <span className="equipment-profile-caption">{showPhoto ? "REFERENCE PHOTOGRAPH" : "REPRESENTATIVE PROFILE · NOT TO SCALE"}</span>
    <span className="equipment-profile-service">{category || family} · {service || "Defence"}</span>
    {showPhoto && selectedPhoto && <a className="equipment-profile-credit" href={selectedPhoto.page} target="_blank" rel="noreferrer" aria-label={`Image credit and licence: ${selectedPhoto.credit}, ${selectedPhoto.licence}`}>Image: {selectedPhoto.credit} · {selectedPhoto.licence} ↗</a>}
    {!showPhoto && <span className="equipment-profile-model-note">{name}</span>}
  </div>;
}
