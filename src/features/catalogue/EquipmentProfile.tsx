import { useEffect } from "react";
import { ArrowUpRight, X, ShieldCheck, CalendarDays, Globe2, Factory, Crosshair, Info } from "lucide-react";

type InventoryItem = {
  id: string; service: string; category: string; platform: string; quantity: number | null;
  quantityStatus: string; definition: string; confidence: string; verificationStatus: string;
  sourceId: string; sourceUrl?: string; originCountry: string; procurementYear: number | null;
  inductedYear: number | null; role: string; variant?: string; manufacturer?: string;
  capabilitySummary?: string; dataLimitations?: string; imageUrl?: string;
  technicalProfile?: Record<string, string | number>;
};

type Props = { item: InventoryItem; image?: string; onClose: () => void };
const humanize = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
const display = (value: string | number | null | undefined) => value === null || value === undefined || value === "" ? "Not publicly stated" : String(value);

export default function EquipmentProfile({ item, image, onClose }: Props) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const facts = [
    ["Operating service", item.service, ShieldCheck],
    ["Equipment category", item.category, Crosshair],
    ["Country of origin", item.originCountry, Globe2],
    ["Manufacturer", item.manufacturer || item.technicalProfile?.manufacturer, Factory],
    ["Procurement year", item.procurementYear, CalendarDays],
    ["Induction year", item.inductedYear, CalendarDays],
  ] as const;
  const specifications = Object.entries(item.technicalProfile || {}).filter(([key, value]) => key !== "manufacturer" && Boolean(value));
  const quantityLabel = item.quantityStatus === "in_service" ? "Publicly listed quantity" : "Quantity attached to this record";

  return <div className="equipment-profile-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="equipment-profile" role="dialog" aria-modal="true" aria-labelledby="equipment-profile-title">
      <header className="equipment-profile-toolbar">
        <span>RAKSHA ATLAS / EQUIPMENT DOSSIER</span>
        <button type="button" onClick={onClose} aria-label="Close equipment profile"><X size={19}/></button>
      </header>
      <div className="equipment-profile-hero">
        {image ? <img src={image} alt={item.platform + " reference view"} referrerPolicy="no-referrer"/> : <div className="equipment-profile-no-image"><Crosshair size={54}/><span>NO VERIFIED IMAGE AVAILABLE</span></div>}
        <div className="equipment-profile-hero-shade"/>
        <div className="equipment-profile-title">
          <span>{item.service.toUpperCase()} / {item.category.toUpperCase()}</span>
          <h2 id="equipment-profile-title">{item.platform}</h2>
          {item.variant && <p>{item.variant}</p>}
          <div className="equipment-profile-tags"><b>{humanize(item.quantityStatus)}</b><span>{humanize(item.verificationStatus)}</span><span>{item.confidence} confidence</span></div>
        </div>
        <span className="equipment-profile-image-caption">REFERENCE IMAGE · SUBJECT MATCH SHOULD BE CHECKED AGAINST SOURCE</span>
      </div>
      <div className="equipment-profile-metrics">
        <div><span>{quantityLabel}</span><strong>{item.quantity == null ? "—" : item.quantity.toLocaleString("en-IN")}</strong><small>{item.quantity == null ? "No reliable quantity in this record" : "Record quantity · not readiness"}</small></div>
        <div><span>ROLE</span><strong>{display(item.role)}</strong><small>Publicly described function</small></div>
        <div><span>INDUCTED</span><strong>{display(item.inductedYear)}</strong><small>Entry into service, where known</small></div>
        <div><span>ORIGIN</span><strong>{display(item.originCountry)}</strong><small>Origin / acquisition context</small></div>
      </div>
      <div className="equipment-profile-body">
        <section className="equipment-profile-section equipment-profile-overview">
          <div className="equipment-profile-section-heading"><span>01 / OVERVIEW</span><h3>What this equipment is</h3></div>
          <p>{display(item.capabilitySummary || item.definition)}</p>
          <div className="equipment-profile-role"><b>Primary role</b><span>{display(item.role)}</span></div>
        </section>
        <section className="equipment-profile-section">
          <div className="equipment-profile-section-heading"><span>02 / IDENTIFICATION</span><h3>Platform details</h3></div>
          <div className="equipment-profile-fact-grid">
            {facts.map(([name, value, Icon]) => <div className="equipment-profile-fact" key={name}><Icon size={16}/><span>{name}</span><strong>{display(value)}</strong></div>)}
            <div className="equipment-profile-fact"><Info size={16}/><span>Record identifier</span><strong>{item.id}</strong></div>
          </div>
        </section>
        <section className="equipment-profile-section">
          <div className="equipment-profile-section-heading"><span>03 / TECHNICAL DATA</span><h3>Specifications</h3></div>
          {specifications.length ? <div className="equipment-profile-spec-list">{specifications.map(([key,value]) => <div key={key}><span>{humanize(key)}</span><strong>{value}</strong></div>)}</div> : <p className="equipment-profile-caveat">Detailed technical specifications have not yet been added to this record. This section will only show values backed by a cited public source; no performance figures are inferred.</p>}
        </section>
        <section className="equipment-profile-section">
          <div className="equipment-profile-section-heading"><span>04 / SERVICE & LIFECYCLE</span><h3>Acquisition and service history</h3></div>
          <div className="equipment-profile-timeline">
            <div><i/><span>Procurement / contract reference</span><strong>{display(item.procurementYear)}</strong></div>
            <div><i/><span>Induction / entry into service</span><strong>{display(item.inductedYear)}</strong></div>
            <div><i/><span>Current record status</span><strong>{humanize(item.quantityStatus)}</strong></div>
          </div>
          <p className="equipment-profile-caveat">These dates describe only milestones recorded in the current dataset. They are not a complete service history, and an order or programme total must not be read as delivered or operational quantity.</p>
        </section>
        <section className="equipment-profile-section">
          <div className="equipment-profile-section-heading"><span>05 / DATA QUALITY</span><h3>Evidence and limitations</h3></div>
          <div className="equipment-profile-evidence">
            <div><span>Verification</span><strong>{humanize(item.verificationStatus)}</strong></div>
            <div><span>Confidence label</span><strong>{humanize(item.confidence)}</strong></div>
            <div><span>Source reference</span><strong>{display(item.sourceId)}</strong></div>
          </div>
          <p>{display(item.dataLimitations || "No additional limitation note is attached. Check the source directly before using this record as a definitive fleet or readiness figure.")}</p>
          {item.sourceUrl && <a className="equipment-profile-source" href={item.sourceUrl} target="_blank" rel="noreferrer">Open primary record / cited source <ArrowUpRight size={15}/></a>}
        </section>
      </div>
      <footer className="equipment-profile-footer"><span>PUBLIC INFORMATION ONLY · NO CLASSIFIED OR READINESS ASSESSMENTS</span><button type="button" onClick={onClose}>Close dossier</button></footer>
    </section>
  </div>;
}
