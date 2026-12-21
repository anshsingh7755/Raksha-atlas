import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../../services/api";
import "./bases-directory.css";
import { Plane, Ship, Search, ArrowUpRight, MapPin, ShieldCheck, Clock3 } from "lucide-react";

type BaseRecord = {
  id: string;
  name: string;
  service: "Air Force" | "Navy";
  city: string;
  state: string;
  role: string;
  command: string;
  sourceUrl: string;
  sourceName: string;
  dataLimitations: string;
  verificationStatus?: string;
  confidence?: string;
  asOfDate?: string;
};

const statusLabel = (value = "reported") => value.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

export default function BasesDirectory() {
  const [service, setService] = useState<"All" | "Air Force" | "Navy">("All");
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState<BaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiGet<{ items?: BaseRecord[] }>("/api/bases")
      .then(data => { if (alive) setRecords(data.items ?? []); })
      .catch((reason: unknown) => {
        if (!alive) return;
        setError(reason instanceof Error ? reason.message : "Base directory could not be loaded.");
        setRecords([]);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const visible = useMemo(() => records
    .filter(x => (service === "All" || x.service === service) &&
      [x.name, x.city, x.state, x.role, x.command].join(" ").toLowerCase().includes(query.toLowerCase()))
    .sort((a,b) => a.service.localeCompare(b.service) || a.state.localeCompare(b.state) || a.name.localeCompare(b.name)),
  [records, service, query]);

  const airForceCount = records.filter(x => x.service === "Air Force").length;
  const navyCount = records.filter(x => x.service === "Navy").length;
  const officialCount = records.filter(x => x.verificationStatus === "official").length;
  const lastUpdated = records.map(x => x.asOfDate).filter(Boolean).sort().slice(-1)[0];

  return <section className="page-section bases-directory">
    <div className="page-hero">
      <span className="section-kicker">PUBLIC INFRASTRUCTURE / SERVICE DIRECTORY</span>
      <h1>Air & naval <em>bases.</em></h1>
      <p>Search publicly identified Air Force stations, naval air stations, bases and command headquarters. This is an institutional reference—not a live deployment, readiness or security map.</p>
    </div>
    <div className="bases-summary">
      <div><span>PUBLIC RECORDS</span><strong>{loading ? "—" : records.length}</strong><small>Selected locations</small></div>
      <div><span>AIR FORCE</span><strong>{loading ? "—" : airForceCount}</strong><small>Stations and references</small></div>
      <div><span>INDIAN NAVY</span><strong>{loading ? "—" : navyCount}</strong><small>Bases and air stations</small></div>
      <div><span>OFFICIAL SOURCE RECORDS</span><strong>{loading ? "—" : officialCount}</strong><small>Publisher provenance</small></div>
    </div>
    <div className="bases-toolbar">
      <div className="bases-tabs">{(["All", "Air Force", "Navy"] as const).map(x =>
        <button key={x} className={service === x ? "active" : ""} aria-pressed={service === x} onClick={() => setService(x)}>{x === "All" ? "All services" : x}</button>
      )}</div>
      <label><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search base, city, state or command" aria-label="Search public base directory"/></label>
      <strong>{loading ? "Loading…" : visible.length + " locations"}</strong>
    </div>
    {error && <div className="bases-error" role="alert">{error}</div>}
    {!loading && !error && visible.length === 0 && <div className="bases-empty">No public base records match this search.</div>}
    <div className="bases-grid">{visible.map(x => <article className="base-card" key={x.id || x.name}>
      <div className="base-card-top">{x.service === "Navy" ? <Ship/> : <Plane/>}<span>{x.service}</span><small>{x.command || "Service reference"}</small></div>
      <div className="base-card-status"><span className={"base-verification " + (x.verificationStatus === "official" ? "official" : "reported")}>{statusLabel(x.verificationStatus)}</span><span>{x.confidence || "Confidence not assessed"}</span></div>
      <h2>{x.name}</h2>
      <div className="base-location"><MapPin size={14}/>{x.city}, {x.state}</div>
      <p>{x.role}</p>
      <div className="base-card-meta"><span><ShieldCheck size={13}/> {x.command || "Command not stated"}</span><span><Clock3 size={13}/> Updated {x.asOfDate || lastUpdated || "date not stated"}</span></div>
      <div className="base-note">{x.dataLimitations || "Public reference only. No operational deployment details are represented."}</div>
      <a href={x.sourceUrl} target="_blank" rel="noreferrer">{x.sourceName || "Open source"} <ArrowUpRight size={13}/></a>
    </article>)}</div>
    <p className="bases-disclaimer">Coverage is selective, not exhaustive. Each entry should retain a public source for the facility name and service association. Exact coordinates, unit deployments, force readiness, aircraft dispositions and security-sensitive details are deliberately excluded.</p>
  </section>;
}
