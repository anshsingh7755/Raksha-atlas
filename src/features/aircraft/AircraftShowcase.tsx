import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, X } from "lucide-react";
import "./aircraft-showcase.css";

type Aircraft = {
  id: string;
  name: string;
  className: string;
  role: string;
  status: string;
  description: string;
  specs: [string, string][];
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  imageSourceUrl: string;
  imageSourceName: string;
  programmeSourceUrl: string;
};

const aircraft: Aircraft[] = [
  {
    id: "mk1a",
    name: "TEJAS Mk1A",
    className: "LIGHT COMBAT AIRCRAFT",
    role: "Light multirole fighter · Single engine",
    status: "SERIES PRODUCTION / DELIVERY",
    description:
      "The Mk1A is an improved Tejas variant for the Indian Air Force. The upgrade includes an AESA radar, electronic-warfare improvements and maintainability changes. Contracted aircraft and delivered aircraft must be counted separately.",
    specs: [
      ["ROLE", "Light multirole fighter"],
      ["POWERPLANT", "GE F404-IN20 family"],
      ["AIRFRAME", "Single-engine delta wing"],
      ["STATUS", "Series production / deliveries"],
    ],
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/TejasMark1A.jpg",
    imageAlt: "HAL Tejas Mk1A aircraft LA5033, the first aircraft of the Mk1A series",
    imageCaption: "Tejas Mk1A first series aircraft · 28 March 2024",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:TejasMark1A.jpg",
    imageSourceName: "HAL / Wikimedia Commons · GODL-India",
    programmeSourceUrl: "https://hal-india.co.in/backend/wp-content/uploads/2022/12/LCA.pdf",
  },
  {
    id: "mk2",
    name: "TEJAS Mk2",
    className: "MEDIUM WEIGHT FIGHTER",
    role: "Medium-weight multirole · Single engine",
    status: "DEVELOPMENT PROGRAMME",
    description:
      "The Tejas Mk2, also called the Medium Weight Fighter, is a larger follow-on design with canards, a more powerful engine and increased payload capacity. It remains a development programme; projected performance and induction dates should not be presented as in-service facts.",
    specs: [
      ["ROLE", "Medium-weight multirole fighter"],
      ["POWERPLANT", "GE F414-INS6 planned"],
      ["CONFIGURATION", "Canard-delta, single engine"],
      ["STATUS", "Design / development"],
    ],
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Tejas%20MKII.jpg",
    imageAlt: "Government of India Tejas Mk2 concept illustration",
    imageCaption: "Tejas Mk2 concept image · Government of India",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Tejas_MKII.jpg",
    imageSourceName: "DRDO / Wikimedia Commons · GODL-India",
    programmeSourceUrl: "https://hal-india.co.in/backend/wp-content/uploads/2022/12/LCA.pdf",
  },
  {
    id: "amca",
    name: "AMCA",
    className: "ADVANCED MEDIUM COMBAT AIRCRAFT",
    role: "Stealth multirole · Twin engine",
    status: "PROTOTYPE DEVELOPMENT PHASE",
    description:
      "The Advanced Medium Combat Aircraft is India's planned fifth-generation stealth fighter programme, led by the Aeronautical Development Agency. The displayed image is an early programme model, not a flying prototype or a confirmed final production configuration.",
    specs: [
      ["ROLE", "Planned stealth multirole fighter"],
      ["DESIGNER", "Aeronautical Development Agency"],
      ["CONFIGURATION", "Single-seat, twin-engine plan"],
      ["STATUS", "Prototype development phase"],
    ],
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/AMCA%20model%20at%20Aero%20India%202013.jpg",
    imageAlt: "Advanced Medium Combat Aircraft model displayed by ADA at Aero India 2013",
    imageCaption: "AMCA programme model · Aero India 2013",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:AMCA_model_at_Aero_India_2013.jpg",
    imageSourceName: "ADA / Wikimedia Commons · GODL-India",
    programmeSourceUrl: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2131974",
  },
];

export default function AircraftShowcase() {
  const [selected, setSelected] = useState("amca");
  const [profileOpen, setProfileOpen] = useState(false);
  const current = aircraft.find((item) => item.id === selected) ?? aircraft[0];

  return (
    <section className="airshow-section" aria-labelledby="airshow-title">
      <div className="airshow-topline">
        <span><i /> RAKSHA ATLAS / AEROSPACE SHOWCASE</span>
        <span>INDIGENOUS COMBAT AIRCRAFT PROGRAMMES · 01—03</span>
      </div>
      <div className="airshow-hero">
        <div className="airshow-copy">
          <span className="airshow-kicker">THE FUTURE OF INDIAN AIR POWER</span>
          <h2 id="airshow-title">DESIGNED TO<br /><em>DEFEND THE SKIES.</em></h2>
          <p>Explore India's indigenous fighter aircraft programmes through attributable imagery, programme context and technical snapshots.</p>
          <a href="#aircraft-detail">EXPLORE AIRCRAFT <ArrowDownRight size={16} /></a>
          <div className="airshow-index"><b>01</b><span>INDIGENOUS AEROSPACE / INDIA</span></div>
        </div>
        <div className="airshow-stage">
          <div className="stage-grid" />
          <div className="stage-orbit orbit-one" />
          <div className="stage-orbit orbit-two" />
          <div className="stage-label stage-label-top"><span>PROGRAMME IMAGE</span><span>IMAGE CREDIT: {current.imageSourceName}</span></div>
          <button className="aircraft-render aircraft-photo" type="button" onClick={() => setProfileOpen(true)} aria-label={"Open " + current.name + " profile"}>
            <img src={current.imageUrl} alt={current.imageAlt} />
          </button>
          <div className="stage-label stage-label-bottom"><span>{current.imageCaption}</span><b>{current.name}</b></div>
          <button className="stage-open-profile" type="button" onClick={() => setProfileOpen(true)}>OPEN FULL PROFILE <ArrowUpRight size={14} /></button>
        </div>
      </div>
      <div className="airshow-tabs" role="tablist" aria-label="Select aircraft programme">
        {aircraft.map((item, index) => (
          <button key={item.id} role="tab" aria-selected={selected === item.id} className={selected === item.id ? "active" : ""} onClick={() => setSelected(item.id)}>
            <span>0{index + 1}</span><b>{item.name}</b><small>{item.className}</small><ArrowUpRight size={15} />
          </button>
        ))}
      </div>
      <div className="airshow-detail" id="aircraft-detail">
        <div>
          <span className="airshow-kicker">PROGRAMME PROFILE / {current.id.toUpperCase()}</span>
          <h3>{current.name}</h3>
          <p>{current.description}</p>
          <span className="airshow-status">{current.status}</span>
        </div>
        <div className="airshow-specs">{current.specs.map(([key, value]) => <div key={key}><span>{key}</span><b>{value}</b></div>)}</div>
      </div>
      <div className="airshow-sources">
        <span>IMAGE: <a href={current.imageSourceUrl} target="_blank" rel="noreferrer">{current.imageSourceName}</a></span>
        <span>PROGRAMME REFERENCE: <a href={current.programmeSourceUrl} target="_blank" rel="noreferrer">Open source material <ArrowUpRight size={12} /></a></span>
      </div>
      <p className="airshow-disclaimer">Images are identified as photographs or programme models and are not interchangeable with operational aircraft. Programme status and specifications are kept separate from projected capabilities. Verify current status against the linked official source.</p>

      {profileOpen && (
        <div className="aircraft-profile-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProfileOpen(false); }}>
          <section className="aircraft-profile-modal" role="dialog" aria-modal="true" aria-labelledby="aircraft-profile-title">
            <button className="aircraft-profile-close" type="button" onClick={() => setProfileOpen(false)} aria-label="Close aircraft profile"><X size={20} /></button>
            <div className="aircraft-profile-image"><img src={current.imageUrl} alt={current.imageAlt} /></div>
            <div className="aircraft-profile-content">
              <span className="airshow-kicker">RAKSHA ATLAS / AIRCRAFT DOSSIER</span>
              <h3 id="aircraft-profile-title">{current.name}</h3>
              <span className="aircraft-profile-role">{current.role}</span>
              <p>{current.description}</p>
              <div className="aircraft-profile-specs">{current.specs.map(([key, value]) => <div key={key}><span>{key}</span><b>{value}</b></div>)}</div>
              <div className="aircraft-profile-links">
                <a href={current.imageSourceUrl} target="_blank" rel="noreferrer">IMAGE CREDIT <ArrowUpRight size={13} /></a>
                <a href={current.programmeSourceUrl} target="_blank" rel="noreferrer">PROGRAMME SOURCE <ArrowUpRight size={13} /></a>
              </div>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
