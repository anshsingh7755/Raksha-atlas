import { useEffect } from "react";
import EquipmentProfileVisual from "./EquipmentProfileVisual";
import { getEquipmentProfileSchema } from "./profile-schema";
import { ArrowUpRight, X, ShieldCheck, CalendarDays, Globe2, Factory, Crosshair, Info } from "lucide-react";

type InventoryItem = {
  id: string; service: string; category: string; platform: string; quantity: number | null;
  quantityStatus: string; definition: string; confidence: string; verificationStatus: string;
  sourceId: string; sourceUrl?: string; originCountry: string; procurementYear: number | null;
  inductedYear: number | null; role: string; variant?: string; manufacturer?: string;
  capabilitySummary?: string; dataLimitations?: string; imageUrl?: string;
  technicalProfile?: Record<string, string | number>;
  technicalProfileSources?: Array<{ name: string; url: string; note?: string; checkedAt?: string }>;
};

type Props = { item: InventoryItem; onClose: () => void };
const humanize = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
const display = (value: string | number | null | undefined) => value === null || value === undefined || value === "" ? "Not publicly stated" : String(value);

export default function EquipmentProfile({ item, onClose }: Props) {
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
  const profileSchema = getEquipmentProfileSchema(item);
  const mappedTechnicalKeys = new Set(profileSchema.fields.map(field => field.matchedKey).filter((key): key is string => Boolean(key)));
  const additionalTechnical = Object.entries(item.technicalProfile || {}).filter(([key, value]) => key !== "manufacturer" && Boolean(value) && !mappedTechnicalKeys.has(key));
  const specGroups = Array.from(new Set(profileSchema.fields.map(field => field.group))).map(group => ({ group, fields: profileSchema.fields.filter(field => field.group === group) }));
  const quantityLabel = item.quantityStatus === "in_service" ? "Publicly listed quantity" : "Quantity attached to this record";

  return <div className="equipment-dossier-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="equipment-dossier" role="dialog" aria-modal="true" aria-labelledby="equipment-dossier-title">
      <header className="equipment-dossier-toolbar">
        <span>RAKSHA ATLAS / EQUIPMENT DOSSIER</span>
        <button type="button" onClick={onClose} aria-label="Close equipment profile"><X size={19}/></button>
      </header>
      <div className="equipment-dossier-hero">
        <EquipmentProfileVisual name={item.platform} category={item.category} service={item.service} imageUrl={item.imageUrl} />
        <div className="equipment-dossier-hero-shade"/>
        <div className="equipment-dossier-title">
          <span>{item.service.toUpperCase()} / {item.category.toUpperCase()}</span>
          <h2 id="equipment-dossier-title">{item.platform}</h2>
          {item.variant && <p>{item.variant}</p>}
          <div className="equipment-dossier-tags"><b>{humanize(item.quantityStatus)}</b><span>{humanize(item.verificationStatus)}</span><span>{item.confidence} confidence</span></div>
        </div>
      </div>
      <div className="equipment-dossier-metrics">
        <div><span>{quantityLabel}</span><strong>{item.quantity == null ? "—" : item.quantity.toLocaleString("en-IN")}</strong><small>{item.quantity == null ? "No reliable quantity in this record" : "Record quantity · not readiness"}</small></div>
        <div><span>ROLE</span><strong>{display(item.role)}</strong><small>Publicly described function</small></div>
        <div><span>INDUCTED</span><strong>{display(item.inductedYear)}</strong><small>Entry into service, where known</small></div>
        <div><span>ORIGIN</span><strong>{display(item.originCountry)}</strong><small>Origin / acquisition context</small></div>
      </div>
      <div className="equipment-dossier-body">
        <section className="equipment-dossier-section equipment-dossier-overview">
          <div className="equipment-dossier-section-heading"><span>01 / OVERVIEW</span><h3>What this equipment is</h3></div>
          <p>{display(item.capabilitySummary || item.definition)}</p>
          <div className="equipment-dossier-role"><b>Primary role</b><span>{display(item.role)}</span></div>
        </section>
        <section className="equipment-dossier-section">
          <div className="equipment-dossier-section-heading"><span>02 / IDENTIFICATION</span><h3>Platform details</h3></div>
          <div className="equipment-dossier-fact-grid">
            {facts.map(([name, value, Icon]) => <div className="equipment-dossier-fact" key={name}><Icon size={16}/><span>{name}</span><strong>{display(value)}</strong></div>)}
            <div className="equipment-dossier-fact"><Info size={16}/><span>Record identifier</span><strong>{item.id}</strong></div>
          </div>
        </section>
        <section className="equipment-dossier-section">
          <div className="equipment-dossier-section-heading"><span>03 / TECHNICAL DATA</span><h3>Specifications</h3></div>
          <div className="equipment-dossier-schema-intro">
            <strong>{profileSchema.label}</strong>
            <span>{profileSchema.coverageText}</span>
          </div>
          <p className="equipment-dossier-schema-summary">{profileSchema.summary}</p>
          {specGroups.map(group => <div className="equipment-dossier-spec-group" key={group.group}>
            <h4>{group.group}</h4>
            <div className="equipment-dossier-spec-list">
              {group.fields.map(spec => <div className={spec.present ? "is-recorded" : "is-unpopulated"} key={spec.label}>
                <span>{spec.label}{spec.unit && <small>{spec.unit}</small>}</span>
                {spec.present ? <strong>{spec.value}</strong> : <em>Not yet populated</em>}
              </div>)}
            </div>
          </div>)}
          {additionalTechnical.length > 0 && <div className="equipment-dossier-extra-specs">
            <h4>Additional recorded fields</h4>
            <div className="equipment-dossier-spec-list">{additionalTechnical.map(([key,value]) => <div key={key}><span>{humanize(key)}</span><strong>{value}</strong></div>)}</div>
          </div>}
          <p className="equipment-dossier-caveat">An unpopulated field is a data-collection gap, not a claim that the capability does not exist or is undisclosed. Values are added only after source review; speed, range, payload and operating figures must retain their original definitions.</p>
        </section>
        <section className="equipment-dossier-section">
          <div className="equipment-dossier-section-heading"><span>04 / SERVICE & LIFECYCLE</span><h3>Acquisition and service history</h3></div>
          <div className="equipment-dossier-timeline">
            <div><i/><span>Procurement / contract reference</span><strong>{display(item.procurementYear)}</strong></div>
            <div><i/><span>Induction / entry into service</span><strong>{display(item.inductedYear)}</strong></div>
            <div><i/><span>Current record status</span><strong>{humanize(item.quantityStatus)}</strong></div>
          </div>
          <p className="equipment-dossier-caveat">These dates describe only milestones recorded in the current dataset. They are not a complete service history, and an order or programme total must not be read as delivered or operational quantity.</p>
        </section>
        <section className="equipment-dossier-section">
          <div className="equipment-dossier-section-heading"><span>05 / DATA QUALITY</span><h3>Evidence and limitations</h3></div>
          <div className="equipment-dossier-evidence">
            <div><span>Verification</span><strong>{humanize(item.verificationStatus)}</strong></div>
            <div><span>Confidence label</span><strong>{humanize(item.confidence)}</strong></div>
            <div><span>Source reference</span><strong>{display(item.sourceId)}</strong></div>
          </div>
          <p>{display(item.dataLimitations || "No additional limitation note is attached. Check the source directly before using this record as a definitive fleet or readiness figure.")}</p>
          {item.sourceUrl && <a className="equipment-dossier-source" href={item.sourceUrl} target="_blank" rel="noreferrer">Open primary record / cited source <ArrowUpRight size={15}/></a>}
          {item.technicalProfileSources && item.technicalProfileSources.length > 0 && <div className="equipment-dossier-technical-sources">
            <h4>Technical specification references</h4>
            {item.technicalProfileSources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
              <span>{source.name}</span><ArrowUpRight size={13}/>{source.checkedAt && <small>Checked {source.checkedAt}</small>}
              {source.note && <em>{source.note}</em>}
            </a>)}
          </div>}
        </section>
      </div>
      <footer className="equipment-dossier-footer"><span>PUBLIC INFORMATION ONLY · NO CLASSIFIED OR READINESS ASSESSMENTS</span><button type="button" onClick={onClose}>Close dossier</button></footer>
    </section>
  </div>;
}
