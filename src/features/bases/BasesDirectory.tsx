import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../../services/api";
import "./bases-directory.css";
import { Plane, Ship, Search, ArrowUpRight, MapPin, ShieldCheck, Clock3 } from "lucide-react";

type BaseRecord = {
  id: string; name: string; service: "Air Force" | "Navy"; city: string; state: string;
  role: string; command: string; sourceUrl: string; sourceName: string; dataLimitations: string;
  verificationStatus?: string; confidence?: string; asOfDate?: string;
};
type SuppliedInstallation = {
  id: string; sequence: number; name: string; installationDomain: "aviation" | "naval";
  sourceDesignation?: string; sourceAssociatedAircraft?: string | null; sourceAssociatedVessels?: string | null;
  sourceRunwayCount?: number | null; sourceEstablishedYear?: number | null;
  sourceClassification?: string; installationType: string; city: string | null; state: string | null;
  operator?: string | null; command?: string | null; coordinates: null;
  verificationStatus: string; confidence: string; dataLimitations: string;
};

const statusLabel = (value = "reported") => value.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

export default function BasesDirectory() {
  const [service, setService] = useState<"All" | "Air Force" | "Navy">("All");
  const [query, setQuery] = useState("");
  const [recordType, setRecordType] = useState<"All" | "Aviation" | "Naval" | "Public directory">("All");
  const [verification, setVerification] = useState<"All" | "Verified" | "Unverified">("All");
  const [records, setRecords] = useState<BaseRecord[]>([]);
  const [supplied, setSupplied] = useState<SuppliedInstallation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const [directoryResult, sourceResult] = await Promise.allSettled([
        apiGet<{ items?: BaseRecord[] }>("/api/bases"),
        apiGet<{ items?: SuppliedInstallation[] }>("/api/installations"),
      ]);
      if (!alive) return;
      const errors: string[] = [];
      if (directoryResult.status === "fulfilled") setRecords(directoryResult.value.items ?? []);
      else errors.push("Public directory: " + (directoryResult.reason instanceof Error ? directoryResult.reason.message : "unavailable"));
      if (sourceResult.status === "fulfilled") setSupplied(sourceResult.value.items ?? []);
      else errors.push("Supplied installation register: " + (sourceResult.reason instanceof Error ? sourceResult.reason.message : "unavailable"));
      setError(errors.join(" · "));
      setLoading(false);
    };
    void load();
    return () => { alive = false; };
  }, []);

  const visible = useMemo(() => {
    const publicRows = records
      .filter(x => (service === "All" || x.service === service) &&
        (recordType === "All" || recordType === "Public directory") &&
        (verification === "All" || (verification === "Verified" ? ["official","verified"].includes(x.verificationStatus || "") : !["official","verified"].includes(x.verificationStatus || ""))) &&
        [x.name, x.city, x.state, x.role, x.command].join(" ").toLowerCase().includes(query.toLowerCase()))
      .map(x => ({ ...x, recordKind: "public_directory" as const }));
    const sourceRows = supplied
      .filter(x => {
        const matchesService = service === "All" ||
          (service === "Air Force" && x.installationDomain === "aviation") ||
          (service === "Navy" && x.installationDomain === "naval");
        const matchesType = recordType === "All" ||
          (recordType === "Aviation" && x.installationDomain === "aviation") ||
          (recordType === "Naval" && x.installationDomain === "naval");
        const matchesVerification = verification === "All" || verification === "Unverified";
        const searchable = [x.name, x.city, x.state, x.installationType, x.sourceClassification, x.sourceAssociatedAircraft, x.sourceAssociatedVessels].filter(Boolean).join(" ").toLowerCase();
        return matchesService && matchesType && matchesVerification && searchable.includes(query.toLowerCase());
      })
      .map(x => ({ ...x, recordKind: "supplied_source" as const }));
    return [...publicRows, ...sourceRows].sort((a,b) => a.name.localeCompare(b.name));
  }, [records, supplied, service, recordType, verification, query]);

  const airForceCount = supplied.filter(x => x.installationDomain === "aviation").length;
  const navyCount = supplied.filter(x => x.installationDomain === "naval").length;
  const officialCount = records.filter(x => ["official","verified"].includes(x.verificationStatus || "")).length;
  const suppliedCount = supplied.length;
  const lastUpdated = records.map(x => x.asOfDate).filter(Boolean).sort().slice(-1)[0];

  return <section className="page-section bases-directory">
    <div className="page-hero">
      <span className="section-kicker">PUBLIC INFRASTRUCTURE / SERVICE DIRECTORY</span>
      <h1>Air & naval <em>bases.</em></h1>
      <p>Search publicly identified Air Force stations, naval air stations, bases and command headquarters. This is an institutional reference—not a live deployment, readiness or security map.</p>
    </div>
    <div className="bases-summary">
      <div><span>PUBLIC RECORDS</span><strong>{loading ? "—" : records.length + suppliedCount}</strong><small>{records.length} public · {suppliedCount} supplied rows</small></div>
      <div><span>AIR FORCE</span><strong>{loading ? "—" : airForceCount}</strong><small>Aviation source rows</small></div>
      <div><span>INDIAN NAVY</span><strong>{loading ? "—" : navyCount}</strong><small>Naval source rows</small></div>
      <div><span>OFFICIAL SOURCE RECORDS</span><strong>{loading ? "—" : officialCount}</strong><small>Public records marked verified</small></div>
    </div>
    <div className="bases-toolbar">
      <div className="bases-tabs">{(["All", "Air Force", "Navy"] as const).map(x =>
        <button key={x} className={service === x ? "active" : ""} aria-pressed={service === x} onClick={() => setService(x)}>{x === "All" ? "All services" : x}</button>
      )}</div>
      <label><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search base, city, state or command" aria-label="Search public base directory"/></label>
      <select value={recordType} onChange={e => setRecordType(e.target.value as typeof recordType)} aria-label="Filter installation type"><option>All</option><option>Aviation</option><option>Naval</option><option>Public directory</option></select>
      <select value={verification} onChange={e => setVerification(e.target.value as typeof verification)} aria-label="Filter verification status"><option>All</option><option>Verified</option><option>Unverified</option></select>
      <strong>{loading ? "Loading…" : visible.length + " locations"}</strong>
    </div>
    {error && <div className="bases-error" role="alert">{error}</div>}
    {!loading && !error && visible.length === 0 && <div className="bases-empty">No public base records match this search.</div>}
    <div className="bases-grid">{visible.map(x => <article className="base-card" key={x.id || x.name}>
      <div className="base-card-top">{("installationDomain" in x ? x.installationDomain === "naval" : x.service === "Navy") ? <Ship/> : <Plane/>}<span>{"installationDomain" in x ? (x.installationDomain === "naval" ? "NAVAL INSTALLATION" : "AVIATION INSTALLATION") : x.service}</span><small>{"installationDomain" in x ? x.installationType.replace(/_/g," ") : x.command || "Service reference"}</small></div>
      <div className="base-card-status"><span className={"base-verification " + (x.verificationStatus === "official" ? "official" : "reported")}>{statusLabel(x.verificationStatus || ("installationDomain" in x ? "unverified" : "reported"))}</span><span>{x.confidence || "Confidence not assessed"}</span></div>
      <h2>{x.name}</h2>
      <div className="base-location"><MapPin size={14}/>{"city" in x && x.city ? x.city + (x.state ? ", " + x.state : "") : "Location awaiting public-source verification"}</div>
      {"installationDomain" in x ? <>
        <p>{x.sourceClassification || x.installationType.replace(/_/g," ")} · Establishment {x.sourceEstablishedYear ?? "not supplied"}</p>
        <div className="base-card-meta"><span>{x.installationDomain === "aviation" ? "Runways (source row)" : "Associated vessels"}: {x.installationDomain === "aviation" ? x.sourceRunwayCount ?? "—" : x.sourceAssociatedVessels || "Not specified"}</span><span>Aircraft: {x.sourceAssociatedAircraft || "Not specified"}</span></div>
        <div className="base-note">Supplied reference row · not independently verified · no facility coordinates assigned.</div>
      </> : <>
        <p>{x.role}</p>
        <div className="base-card-meta"><span><ShieldCheck size={13}/> {x.command || "Command not stated"}</span><span><Clock3 size={13}/> Updated {x.asOfDate || lastUpdated || "date not stated"}</span></div>
        <div className="base-note">{x.dataLimitations || "Public reference only. No operational deployment details are represented."}</div>
        <a href={x.sourceUrl} target="_blank" rel="noreferrer">{x.sourceName || "Open source"} <ArrowUpRight size={13}/></a>
      </>}
      <details className="base-profile-details">
        <summary>Open installation profile <ArrowUpRight size={13}/></summary>
        {"installationDomain" in x ? <dl>
          <div><dt>Source register ID</dt><dd>{x.id}</dd></div>
          <div><dt>Source designation</dt><dd>{x.sourceDesignation || x.name}</dd></div>
          <div><dt>Installation type</dt><dd>{x.sourceClassification || x.installationType.replace(/_/g," ")}</dd></div>
          <div><dt>Establishment year (supplied)</dt><dd>{x.sourceEstablishedYear ?? "Unknown"}</dd></div>
          {x.installationDomain === "aviation" ? <div><dt>Runway count (supplied)</dt><dd>{x.sourceRunwayCount ?? "Unknown"}</dd></div> : null}
          <div><dt>Associated aircraft</dt><dd>{x.sourceAssociatedAircraft || "Not specified in supplied row"}</dd></div>
          <div><dt>Associated vessels</dt><dd>{x.sourceAssociatedVessels || "Not specified in supplied row"}</dd></div>
          <div><dt>Location / state</dt><dd>{x.city || "Not independently verified"}{x.state ? ", " + x.state : ""}</dd></div>
          <div><dt>Verification</dt><dd>{statusLabel(x.verificationStatus)} · {x.confidence}</dd></div>
          <div><dt>Data limitations</dt><dd>{x.dataLimitations}</dd></div>
        </dl> : <dl>
          <div><dt>Role</dt><dd>{x.role}</dd></div>
          <div><dt>Command</dt><dd>{x.command || "Not stated"}</dd></div>
          <div><dt>Source</dt><dd><a href={x.sourceUrl} target="_blank" rel="noreferrer">{x.sourceName || "Open source"} <ArrowUpRight size={12}/></a></dd></div>
          <div><dt>Data limitations</dt><dd>{x.dataLimitations}</dd></div>
        </dl>}
      </details>
    </article>)}</div>
    <p className="bases-disclaimer">The supplied 82 aviation and 15 naval rows are preserved as an unverified source register. They are shown separately from the existing public-source directory; blank locations and coordinates are not inferred. Map placement requires independent public verification. Exact facility coordinates, unit deployments, force readiness, aircraft dispositions and security-sensitive details are deliberately excluded.</p>
  </section>;
}
