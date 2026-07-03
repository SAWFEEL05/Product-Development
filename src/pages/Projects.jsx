import { useState, useEffect, useRef } from "react";

function isImg(v) {
  if (!v || typeof v !== "string") return false;
  const t = v.trim();
  return t.startsWith("data:image") || t.startsWith("http") || t.startsWith("/");
}

function getTech(tech) {
  if (Array.isArray(tech)) return tech.map(t => (typeof t === "string" ? t.trim() : String(t))).filter(Boolean);
  if (typeof tech === "string" && tech.trim()) return tech.split(",").map(t => t.trim()).filter(Boolean);
  return [];
}

function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

export default function ProjectsPage({ darkMode }) {
  const [projects, setProjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("All");
  const [search,   setSearch]   = useState("");
  const [hovered,  setHovered]  = useState(null);

  const ACCENT   = "#1DB954";
  const BG       = darkMode ? "#121212" : "#FFFFFF";
  const BG_EL    = darkMode ? "#181818" : "#F5F5F5";
  const TEXT_PRI = darkMode ? "#FFFFFF" : "#191414";
  const TEXT_SEC = darkMode ? "#B3B3B3" : "#535353";
  const BORDER   = darkMode ? "#2a2a2a" : "#E0E0E0";
  const FONT     = "'Circular Std','Inter',system-ui,-apple-system,sans-serif";
  // short aliases
  const bg = BG; const ink = TEXT_PRI; const sub = TEXT_SEC;
  const rule = BORDER; const acc = ACCENT;

  useEffect(() => {
    fetch("http://localhost:5000/api/projects")
      .then(r => r.json())
      .then(r => setProjects(r.success ? r.data || [] : []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  const cats = ["All", ...new Set(projects.map(p => p.category).filter(Boolean))];
  const list = projects.filter(p =>
    (filter === "All" || p.category === filter) &&
    ((p.title || "").toLowerCase().includes(search.toLowerCase()) ||
     (p.description || "").toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ background: bg, minHeight: "100vh", fontFamily: FONT, WebkitFontSmoothing: "antialiased", color: ink, paddingTop: 80 }}>
      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          .masthead-container { padding: 60px 20px 0 !important; }
          .filter-search-container { flex-direction: column; align-items: stretch; }
          .projects-main { padding: 0 20px 80px !important; }
          .project-row-grid { grid-template-columns: 1fr !important; }
          .project-row-grid > div:first-child,
          .project-row-grid > div:nth-child(2) { text-align: left !important; }
          .project-row-grid > div:nth-child(3),
          .project-row-grid > div:nth-child(4) { text-align: left !important; }
          .project-expanded-content { padding: 8px 0 20px 20px !important; }
          .project-expanded-grid { grid-template-columns: 1fr !important; gap: 20px !important; }
          .project-image-container { height: 180px !important; }
        }
        @media (max-width: 480px) {
          .masthead-container { padding: 40px 16px 0 !important; }
          .masthead-title { font-size: clamp(32px, 6vw, 56px) !important; }
          .filter-buttons { flex-wrap: wrap; }
          .filter-input { width: 100% !important; }
          .project-row-grid { gap: 16px !important; }
          .project-row-content { padding: 20px 0 !important; }
        }
      `}</style>

      {/* ── MASTHEAD */}
      <header className="masthead-container" style={{ maxWidth: 1100, margin: "0 auto", padding: "72px 40px 0" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderBottom: `1px solid ${rule}`, paddingBottom: 24, flexWrap: "wrap", gap: 16 }}>
          <div>
            <p style={{ fontFamily: FONT, fontSize: 11, fontWeight: 600, letterSpacing: "3px", textTransform: "uppercase", color: acc, margin: "0 0 12px" }}>
              Our work
            </p>
            <h1 className="masthead-title" style={{ fontFamily: FONT, fontSize: "clamp(42px,6vw,80px)", fontWeight: 900, margin: 0, lineHeight: 1.05, letterSpacing: "-2px", color: ink }}>
              Projects
            </h1>
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.75, color: sub, margin: 0, maxWidth: 320, textAlign: "right" }}>
            {projects.length} projects delivered — across fintech, retail, HR, and more.
          </p>
        </div>

        {/* Filter + search bar */}
        <div className="filter-search-container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, padding: "20px 0", borderBottom: `1px solid ${rule}` }}>
          <div className="filter-buttons" style={{ display: "flex", gap: 2 }}>
            {cats.map(c => (
              <button key={c} onClick={() => setFilter(c)} style={{
                padding: "7px 16px", background: filter === c ? ink : "transparent",
                color: filter === c ? bg : sub,
                border: `1px solid ${filter === c ? ink : rule}`,
                borderRadius: 2, cursor: "pointer", fontSize: 11,
                fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase",
                fontFamily: FONT, transition: "all 0.15s",
              }}>
                {c}
              </button>
            ))}
          </div>
          <input
            className="filter-input"
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search projects…"
            style={{
              padding: "8px 16px", background: "transparent",
              border: `1px solid ${rule}`, borderRadius: 2,
              color: ink, fontSize: 13, outline: "none", fontFamily: FONT,
              width: 220, transition: "border-color 0.2s",
            }}
            onFocus={e => e.target.style.borderColor = acc}
            onBlur={e => e.target.style.borderColor = rule}
          />
        </div>
      </header>

      {/* ── PROJECTS TABLE — index / editorial style */}
      <main className="projects-main" style={{ maxWidth: 1100, margin: "0 auto", padding: "0 40px 120px" }}>
        {loading ? (
          <div style={{ padding: "80px 0", textAlign: "center", color: sub, fontSize: 14 }}>Loading…</div>
        ) : list.length === 0 ? (
          <div style={{ padding: "80px 0", textAlign: "center", color: sub }}>No projects match that filter.</div>
        ) : (
          <>
            {/* Column header */}
            <div style={{ display: "grid", gridTemplateColumns: "56px 1fr 160px 180px", gap: 24, padding: "16px 0", borderBottom: `1px solid ${rule}` }}>
              {["#", "Project", "Category", "Stack"].map((h, i) => (
                <div key={h} style={{ fontSize: 10, fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", color: sub, textAlign: i > 1 ? "right" : "left" }}>{h}</div>
              ))}
            </div>

            {list.map((p, i) => (
              <ProjectRow
                key={p._id} project={p} index={i}
                isHovered={hovered === i}
                onEnter={() => setHovered(i)}
                onLeave={() => setHovered(null)}
                ink={ink} sub={sub} rule={rule} acc={acc} bg={bg} FONT={FONT} darkMode={darkMode}
              />
            ))}
          </>
        )}
      </main>
    </div>
  );
}

function ProjectRow({ project, index, isHovered, onEnter, onLeave, ink, sub, rule, acc, bg, FONT, darkMode }) {
  const [ref, visible] = useInView();
  const [expanded, setExpanded] = useState(false);
  const tech = getTech(project.tech);

  return (
    <div
      ref={ref}
      style={{
        borderBottom: `1px solid ${rule}`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: "opacity 0.45s ease, transform 0.45s ease",
        transitionDelay: `${index * 0.05}s`,
      }}
    >
      {/* Main row */}
      <div
        onClick={() => setExpanded(e => !e)}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        className="project-row-content"
        style={{
          display: "grid",
          gridTemplateColumns: "56px 1fr 160px 180px",
          gap: 24, padding: "28px 0",
          cursor: "pointer",
          background: isHovered ? (darkMode ? "#181818" : "#F5F5F5") : "transparent",
          transition: "background 0.15s",
          marginLeft: -16, marginRight: -16, paddingLeft: 16, paddingRight: 16,
        }}
        className="project-row-grid"
      >
        {/* Number */}
        <div style={{ fontFamily: FONT, fontSize: 13, color: expanded ? acc : sub, paddingTop: 2 }}>
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Title + desc */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontFamily: FONT, fontSize: "clamp(17px,2vw,22px)", fontWeight: 700, color: ink, lineHeight: 1.2 }}>
              {project.title}
            </span>
            {project.featured && (
              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: acc, border: `1px solid ${acc}`, padding: "2px 6px", borderRadius: 2 }}>
                Featured
              </span>
            )}
          </div>
          <p style={{ fontSize: 13, color: sub, margin: 0, lineHeight: 1.6,
            display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {project.description}
          </p>
        </div>

        {/* Category */}
        <div style={{ textAlign: "right", paddingTop: 2 }}>
          <span style={{ fontSize: 11, color: sub, letterSpacing: "0.5px" }}>{project.category || "—"}</span>
        </div>

        {/* Tech */}
        <div style={{ textAlign: "right", paddingTop: 2 }}>
          <span style={{ fontSize: 11, color: sub }}>
            {tech.slice(0, 2).join(" · ") || "—"}
            {tech.length > 2 ? ` +${tech.length - 2}` : ""}
          </span>
        </div>
      </div>

      {/* Expanded detail */}
      <div style={{ overflow: "hidden", maxHeight: expanded ? 500 : 0, transition: "max-height 0.4s cubic-bezier(0.4,0,0.2,1)" }}>
        <div className="project-expanded-grid" style={{ display: "grid", gridTemplateColumns: isImg(project.img) ? "1fr 360px" : "1fr", gap: 40, padding: "8px 0 40px 80px" }}>
          <div className="project-expanded-content">
            <p style={{ fontSize: 15, lineHeight: 1.85, color: sub, margin: "0 0 24px" }}>
              {project.description}
            </p>
            {tech.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
                <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", color: sub, marginRight: 4 }}>Stack —</span>
                {tech.map((t, ti) => (
                  <span key={ti} style={{
                    fontSize: 11, color: ink,
                    border: `1px solid ${rule}`, padding: "3px 10px", borderRadius: 2,
                  }}>{t}</span>
                ))}
              </div>
            )}
          </div>

          {isImg(project.img) && (
            <div className="project-image-container" style={{ height: 220, borderRadius: 4, overflow: "hidden", flexShrink: 0 }}>
              <img src={project.img} alt={project.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", filter: darkMode ? "brightness(0.8)" : "none" }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}