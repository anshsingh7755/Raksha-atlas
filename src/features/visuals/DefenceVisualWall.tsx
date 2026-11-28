import "./defence-visual-wall.css";

const assets = Object.entries(
  import.meta.glob("/Images/*.{png,jpg,jpeg,webp,avif,PNG,JPG,JPEG,WEBP}", {
    eager: true,
    query: "?url",
    import: "default",
  }) as Record<string, string>,
).map(([path, src]) => {
  const filename = path.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "Defence platform";
  const normalized = filename.replace(/[_-]+/g, " ");
  const kind = /ship|frigate|destroyer|submarine|carrier|naval/i.test(filename)
    ? "NAVAL SYSTEMS"
    : /tank|artillery|howitzer|armou?r|vehicle|bmp|arjun/i.test(filename)
      ? "LAND SYSTEMS"
      : /missile|agni|brahmos|astra|akash|pralay|k4|sha urya/i.test(filename)
        ? "MISSILE SYSTEMS"
        : /aircraft|fighter|tejas|amca|rafale|sukhoi|mig|helicopter|drone/i.test(filename)
          ? "AEROSPACE"
          : "DEFENCE SYSTEMS";
  return { src, title: normalized, kind };
});

const featured = assets.slice(0, 12);

export default function DefenceVisualWall() {
  if (!featured.length) return null;
  return (
    <section className="defence-visual-wall">
      <div className="visual-wall-heading">
        <div>
          <span className="visual-wall-kicker">RAKSHA ATLAS / CAPABILITY GALLERY</span>
          <h2>Built to protect. <em>Made in India.</em></h2>
        </div>
        <p>Explore the platforms, systems and technologies shaping India’s defence ecosystem.</p>
      </div>
      <div className="visual-wall-grid">
        {featured.map((item, index) => (
          <article className={`visual-wall-card visual-wall-card-${index % 6}`} key={item.src}>
            <img src={item.src} alt={item.title} loading="lazy" />
            <div className="visual-wall-overlay">
              <span>{item.kind}</span>
              <h3>{item.title}</h3>
            </div>
            <span className="visual-wall-index">{String(index + 1).padStart(2, "0")}</span>
          </article>
        ))}
      </div>
      <div className="visual-wall-footer"><span>PUBLICLY AVAILABLE VISUAL REFERENCES</span><span>{featured.length} VISUAL RECORDS</span></div>
    </section>
  );
}
