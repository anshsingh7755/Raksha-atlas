import { ArrowLeft, ArrowUpRight, Crosshair } from "lucide-react";
import type { InventoryItem } from "./DefenceCatalogue";
import { getEquipmentImage } from "../country/equipment-images";

const titleCase = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const statusText = (value: string) => titleCase(value || "not publicly stated");

export default function EquipmentDossier({ item, onBack }: { item: InventoryItem; onBack: () => void }) {
  const image = getEquipmentImage(item.platform);
  const imageUrl = image?.src ?? item.imageUrl;
  const specifications = Object.entries(item.technicalProfile ?? {});
  return <section className="equipment-dossier-page">
    <button className="equipment-dossier-back" onClick={onBack}><ArrowLeft size={15}/> Back to inventory</button>
    <div className="equipment-dossier-breadcrumb">INDIA / {item.service.toUpperCase()} / {item.category.toUpperCase()}</div>
    <header className="equipment-dossier-hero">
      <div className="equipment-dossier-copy">
        <span>{item.category} · {item.service}</span>
        <h1>{item.platform}</h1>
        <p>{item.capabilitySummary || item.definition}</p>
        <div className="equipment-dossier-status">{statusText(item.quantityStatus)} · {statusText(item.verificationStatus)}</div>
      </div>
      <div className="equipment-dossier-visual">
        {imageUrl ? <img src={imageUrl} alt={image?.alt ?? item.platform + " representative image"} /> : <div><Crosshair size={48}/><span>NO VERIFIED IMAGE AVAILABLE</span></div>}
      </div>
    </header>
    {image && <div className="equipment-dossier-credit">Image: {image.credit} · {image.licence} · <a href={image.sourcePage} target="_blank" rel="noreferrer">Source and reuse terms <ArrowUpRight size={12}/></a></div>}
    <div className="equipment-dossier-metrics">
      <article><span>QUANTITY</span><strong>{item.quantity == null ? "Not stated" : item.quantity.toLocaleString("en-IN")}</strong><small>As reported for this record</small></article>
      <article><span>ORIGIN</span><strong>{item.originCountry || "Not stated"}</strong><small>Country / industrial origin</small></article>
      <article><span>PROCUREMENT</span><strong>{item.procurementYear ?? "Not stated"}</strong><small>Year, where recorded</small></article>
      <article><span>INDUCTED</span><strong>{item.inductedYear ?? "Not stated"}</strong><small>Year, where recorded</small></article>
    </div>
    <div className="equipment-dossier-columns">
      <section className="equipment-dossier-panel">
        <span>PLATFORM PROFILE</span><h2>Identity & role</h2>
        <dl>
          <dt>Designation</dt><dd>{item.platform}</dd>
          <dt>Service</dt><dd>{item.service}</dd>
          <dt>Equipment category</dt><dd>{item.category}</dd>
          <dt>Variant</dt><dd>{item.variant || "Not stated"}</dd>
          <dt>Manufacturer</dt><dd>{item.manufacturer || "Not stated"}</dd>
          <dt>Primary role</dt><dd>{item.role || "Not stated"}</dd>
          <dt>Lifecycle</dt><dd>{statusText(item.quantityStatus)}</dd>
        </dl>
      </section>
      <section className="equipment-dossier-panel">
        <span>TECHNICAL DATA</span><h2>Specifications</h2>
        {specifications.length ? <dl>{specifications.map(([key, value]) => <div key={key}><dt>{titleCase(key)}</dt><dd>{value}</dd></div>)}</dl> : <p>Detailed technical specifications have not yet been added to this platform record. Only sourced, variant-specific values will be displayed here.</p>}
      </section>
    </div>
    <section className="equipment-dossier-panel equipment-dossier-evidence">
      <span>PROVENANCE / DATA QUALITY</span><h2>Sources & limitations</h2>
      <dl>
        <dt>Source identifier</dt><dd>{item.sourceId || "Not recorded"}</dd>
        <dt>Verification</dt><dd>{statusText(item.verificationStatus)}</dd>
        <dt>Confidence</dt><dd>{item.confidence || "Not stated"}</dd>
        <dt>As-of date</dt><dd>{item.asOfDate || "Not stated"}</dd>
        <dt>Record ID</dt><dd>{item.id}</dd>
      </dl>
      {item.dataLimitations && <p className="equipment-dossier-caveat">{item.dataLimitations}</p>}
      {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">Open primary record source <ArrowUpRight size={13}/></a>}
      {!item.sourceUrl && <p>Source URL is not attached to this record yet. Do not treat this record as independently verified.</p>}
      <p className="equipment-dossier-note">Quantity refers only to the scope described by this record. An order, programme total, class count or reported fleet estimate is not automatically an active operational count.</p>
    </section>
  </section>;
}
