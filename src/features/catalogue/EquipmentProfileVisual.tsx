import { Crosshair } from "lucide-react";

type Props = { name: string; category?: string; service?: string; imageUrl?: string };

function familyOf(value: string) {
  const text = value.toLowerCase();
  if (/helicopter|rotary|dhruv|rudra|prachand|apache|chinook|mi-17/.test(text)) return "helicopter";
  if (/aircraft|fighter|combat|trainer|bomber|tejas|rafale|su-30|mig-|mirage|amca|hawk|transport/.test(text)) return "aircraft";
  if (/tank|armou?r|mbt|arjun|t-72|t-90|bhishma|bmp|bradley/.test(text)) return "armour";
  if (/submarine|submersible|ari[h]?ant|kalvari|shishumar/.test(text)) return "submarine";
  if (/ship|frigate|destroyer|corvette|carrier|vessel|vikrant|vikramaditya|landing craft/.test(text)) return "ship";
  if (/missile|rocket|brahmos|akash|agni|astra|pralay|pinaka|launcher/.test(text)) return "missile";
  if (/radar|sensor|surveillance|array|awacs|early warning/.test(text)) return "radar";
  if (/artillery|howitzer|gun|mortar|dhanush|k9|m777/.test(text)) return "artillery";
  if (/drone|uav|ucav|loitering|lakshya|nishant|hermes/.test(text)) return "drone";
  if (/vehicle|truck|jeep|carrier|mobility|transport/.test(text)) return "vehicle";
  return "system";
}

function ProfileShape({ family }: { family: string }) {
  switch (family) {
    case "aircraft": return <g><path d="M65 118 L210 105 L300 42 L325 42 L285 108 L440 116 L470 130 L285 137 L235 181 L212 181 L225 137 L65 128Z"/><path d="M210 107 L228 77 L247 77 L238 108Z" opacity=".6"/></g>;
    case "helicopter": return <g><path d="M110 122 Q130 95 205 96 L276 105 L318 119 L305 137 L205 145 L140 139Z"/><path d="M270 111 L330 76 L342 80 L317 123Z"/><path d="M333 78 L395 76 L395 82 L333 84Z"/><path d="M175 94 L180 84 L188 84 L195 97Z"/><path d="M170 82 L265 78 L265 83 L170 87Z"/><path d="M211 145 L216 165 L222 165 L226 144Z"/></g>;
    case "armour": return <g><path d="M85 130 L110 102 L178 98 L205 79 L286 81 L318 99 L395 105 L428 128 L418 150 L105 150Z"/><path d="M178 98 L190 73 L286 73 L319 100Z"/><path d="M80 132 L55 124 L55 117 L176 116 L180 133Z"/><path d="M285 78 L292 57 L302 57 L304 80Z"/><path d="M296 60 L355 56 L355 62 L300 66Z"/>{[130,180,230,280,330,380].map(x=><circle key={x} cx={x} cy="147" r="17" fill="#172b35" stroke="#8aa5ad" strokeWidth="5"/>)}</g>;
    case "ship": return <g><path d="M55 128 L445 128 L400 158 L105 158Z"/><path d="M155 126 L165 96 L330 96 L350 127Z"/><path d="M225 96 L225 72 L260 72 L260 96Z"/><path d="M238 72 L238 55 L243 55 L243 72Z"/><path d="M120 158 Q250 177 430 158" fill="none" stroke="#8aa5ad" strokeWidth="4"/></g>;
    case "submarine": return <g><path d="M65 130 Q95 91 250 91 Q390 91 445 130 Q390 161 250 161 Q95 161 65 130Z"/><path d="M225 93 L238 69 L280 69 L294 94Z"/><path d="M247 69 L247 54 L253 54 L253 69Z"/></g>;
    case "missile": return <g><path d="M80 125 L350 125 L430 130 L350 135 L80 135 L50 130Z"/><path d="M170 125 L205 91 L220 91 L208 125Z"/><path d="M170 135 L205 169 L220 169 L208 135Z"/><path d="M350 125 L385 105 L395 105 L382 130Z"/><path d="M350 135 L385 155 L395 155 L382 130Z"/></g>;
    case "radar": return <g><path d="M245 70 L255 70 L285 155 L275 155Z"/><path d="M205 95 Q250 45 295 95 L285 104 Q250 67 215 104Z"/><path d="M185 80 Q250 15 315 80 L305 89 Q250 39 195 89Z"/><path d="M190 157 L310 157 L326 170 L174 170Z"/></g>;
    case "artillery": return <g><path d="M115 132 L360 132 L390 151 L95 151Z"/><path d="M205 124 L250 96 L270 96 L244 132Z"/><path d="M252 98 L420 61 L424 68 L264 108Z"/><circle cx="150" cy="151" r="16" fill="#172b35" stroke="#8aa5ad" strokeWidth="5"/><circle cx="340" cy="151" r="16" fill="#172b35" stroke="#8aa5ad" strokeWidth="5"/></g>;
    case "drone": return <g><path d="M80 128 L235 112 L270 95 L305 112 L430 128 L305 140 L270 154 L235 140Z"/><path d="M265 111 L280 56 L290 56 L284 114Z"/><path d="M275 57 L385 53 L385 59 L278 63Z"/></g>;
    case "vehicle": return <g><path d="M90 125 L130 91 L325 91 L375 125 L405 132 L405 151 L90 151Z"/><path d="M150 94 L170 70 L280 70 L310 94Z"/><circle cx="160" cy="150" r="17" fill="#172b35" stroke="#8aa5ad" strokeWidth="5"/><circle cx="340" cy="150" r="17" fill="#172b35" stroke="#8aa5ad" strokeWidth="5"/></g>;
    default: return <g><path d="M250 48 L290 90 L290 130 L250 170 L210 130 L210 90Z"/><circle cx="250" cy="109" r="23" fill="none" stroke="#8aa5ad" strokeWidth="5"/><path d="M250 25 V48 M250 170 V193 M166 109 H210 M290 109 H334" stroke="#8aa5ad" strokeWidth="5"/></g>;
  }
}

export default function EquipmentProfileVisual({ name, category = "", service = "", imageUrl }: Props) {
  const family = familyOf([name, category].join(" "));
  return <div className={`equipment-profile equipment-profile--${family}`} role="img" aria-label={`${name} representative profile illustration`}>
    {imageUrl ? <img className="equipment-profile-photo" src={imageUrl} alt={`${name} reference photograph`} loading="lazy" referrerPolicy="no-referrer"/> :
      <svg viewBox="0 0 500 210" aria-hidden="true">
        <defs><pattern id="profile-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="1"/></pattern><linearGradient id="profile-metal" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b6c4c6"/><stop offset=".48" stopColor="#647d84"/><stop offset="1" stopColor="#263d47"/></linearGradient></defs>
        <rect width="500" height="210" fill="url(#profile-grid)"/>
        <g fill="url(#profile-metal)" stroke="#c1d0d1" strokeOpacity=".7" strokeWidth="2"><ProfileShape family={family}/></g>
        <path d="M35 184 H465" stroke="#80b8c8" strokeOpacity=".45" strokeDasharray="4 5"/>
      </svg>}
    <span className="equipment-profile-caption">{family.toUpperCase()} / PROFILE VIEW</span>
    <span className="equipment-profile-service">{service || category}</span>
  </div>;
}
