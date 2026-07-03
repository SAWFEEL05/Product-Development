import { useState, useEffect, useRef } from "react";

function isImg(v) {
  if (!v || typeof v !== "string") return false;
  const t = v.trim();
  return t.startsWith("data:image") || t.startsWith("http") || t.startsWith("/");
}

function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

// Icon per service slot
const SYMBOLS = ["⚡", "🤖", "🔄", "🛠️", "🎯", "💼", "📊", "🌐"];

export default function ServicesPage({ darkMode, setActivePage }) {
  const [services, setServices] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(0); // index of active service in spotlight

  // ── Exact same design tokens as Home / rest of site ──
  const ACCENT      = "#1DB954";
  const ACCENT_H    = "#1ED760";
  const BG          = darkMode ? "#121212" : "#FFFFFF";
  const BG_EL       = darkMode ? "#181818" : "#F5F5F5";
  const BG_EL2      = darkMode ? "#282828" : "#EBEBEB";
  const TEXT_PRI    = darkMode ? "#FFFFFF" : "#191414";
  const TEXT_SEC    = darkMode ? "#B3B3B3" : "#535353";
  const TEXT_MUT    = darkMode ? "#555555" : "#BBBBBB";
  const BORDER      = darkMode ? "#2a2a2a" : "#E0E0E0";
  const FONT        = "'Circular Std','Inter',system-ui,-apple-system,sans-serif";

  useEffect(() => {
    fetch("http://localhost:5000/api/services")
      .then(r => r.json())
      .then(r => setServices(r.success ? r.data || [] : []))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  const active = services[selected] || null;
  const features = active && Array.isArray(active.features) ? active.features : [];

  return (
    <div style={{ background: BG, minHeight: "100vh", fontFamily: FONT, WebkitFontSmoothing: "antialiased", color: TEXT_PRI, paddingTop: 80 }}>
      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          .services-layout-grid { grid-template-columns: 1fr !important; }
          .services-menu-panel { border-right: none !important; border-bottom: 1px solid ${BORDER}; }
          .process-steps-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .top-label-container { padding: 40px 16px 0 !important; }
          .divider-container { padding: 0 16px !important; }
          .spotlight-panel { padding: 32px 24px !important; }
          .spotlight-content { max-width: 100% !important; }
          .cta-container { padding: 0 16px 60px !important; }
        }
      `}</style>

      {/* ── TOP LABEL */}
      <div className="top-label-container" style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 32px 0" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: ACCENT }}>
            What we do
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <h1 style={{ fontSize: "clamp(36px,5vw,56px)", fontWeight: 900, margin: 0, letterSpacing: "-1.5px", lineHeight: 1.05, color: TEXT_PRI }}>
            Our Services
          </h1>
          <p style={{ fontSize: 14, color: TEXT_SEC, margin: 0, maxWidth: 340, lineHeight: 1.7 }}>
            End-to-end AI solutions engineered for real business impact — from strategy to deployment.
          </p>
        </div>
      </div>

      {/* ── DIVIDER */}
      <div className="divider-container" style={{ maxWidth: 1200, margin: "24px auto 0", padding: "0 32px" }}>
        <div style={{ height: 1, background: BORDER }} />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "80px 32px", color: TEXT_SEC, fontSize: 14 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", border: `2px solid ${BORDER}`, borderTopColor: ACCENT, margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
          Loading…
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : services.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 32px", color: TEXT_SEC }}>No services available.</div>
      ) : (
        <>
          {/* ── SPLIT LAYOUT: left = menu list, right = spotlight detail */}
          <div className="services-layout-grid" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", display: "grid", gridTemplateColumns: "340px 1fr", gap: 0, minHeight: 520 }}>

            {/* LEFT — vertical service menu */}
            <div className="services-menu-panel" style={{ borderRight: `1px solid ${BORDER}`, paddingRight: 0, paddingTop: 8 }}>
              {services.map((s, i) => (
                <ServiceMenuItem
                  key={s._id} service={s} index={i}
                  isActive={selected === i}
                  onClick={() => setSelected(i)}
                  ACCENT={ACCENT} TEXT_PRI={TEXT_PRI} TEXT_SEC={TEXT_SEC}
                  BG_EL={BG_EL} BG_EL2={BG_EL2} BORDER={BORDER} FONT={FONT}
                  icon={SYMBOLS[i % SYMBOLS.length]}
                  darkMode={darkMode}
                />
              ))}
            </div>

            {/* RIGHT — spotlight panel */}
            {active && (
              <ServiceSpotlight
                service={active}
                index={selected}
                features={features}
                ACCENT={ACCENT} ACCENT_H={ACCENT_H}
                TEXT_PRI={TEXT_PRI} TEXT_SEC={TEXT_SEC} TEXT_MUT={TEXT_MUT}
                BG={BG} BG_EL={BG_EL} BORDER={BORDER} FONT={FONT}
                darkMode={darkMode}
                setActivePage={setActivePage}
                icon={SYMBOLS[selected % SYMBOLS.length]}
              />
            )}
          </div>

          {/* ── DIVIDER */}
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px" }}>
            <div style={{ height: 1, background: BORDER }} />
          </div>

          {/* ── HOW WE WORK — 4 numbered steps, horizontal */}
          <ProcessSection
            ACCENT={ACCENT} TEXT_PRI={TEXT_PRI} TEXT_SEC={TEXT_SEC}
            BG_EL={BG_EL} BORDER={BORDER} FONT={FONT} darkMode={darkMode}
          />

          {/* ── CTA STRIP */}
          <CtaStrip
            ACCENT={ACCENT} ACCENT_H={ACCENT_H} TEXT_PRI={TEXT_PRI} TEXT_SEC={TEXT_SEC}
            BG_EL={BG_EL} BORDER={BORDER} FONT={FONT} darkMode={darkMode}
            setActivePage={setActivePage}
          />
        </>
      )}
    </div>
  );
}

/* ── Left menu item ────────────────────────────────────────────────────────── */
function ServiceMenuItem({ service, index, isActive, onClick, ACCENT, TEXT_PRI, TEXT_SEC, BG_EL, BG_EL2, BORDER, FONT, icon, darkMode }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        width: "100%", textAlign: "left", border: "none", cursor: "pointer",
        background: isActive ? BG_EL : hov ? (darkMode ? "#161616" : "#fafafa") : "transparent",
        borderRight: isActive ? `2px solid ${ACCENT}` : "2px solid transparent",
        padding: "18px 24px",
        transition: "all 0.15s", fontFamily: FONT,
        display: "flex", alignItems: "center", gap: 14,
      }}
    >
      {/* Icon circle */}
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: isActive ? ACCENT : (hov ? BG_EL : "transparent"),
        border: `1px solid ${isActive ? ACCENT : BORDER}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 16, transition: "all 0.2s",
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 14, fontWeight: 700, color: isActive ? TEXT_PRI : (hov ? TEXT_PRI : TEXT_SEC),
          transition: "color 0.15s", marginBottom: 2,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {service.title}
        </div>
        <div style={{ fontSize: 11, color: isActive ? ACCENT : TEXT_SEC, fontWeight: isActive ? 600 : 400, opacity: isActive ? 1 : 0.7 }}>
          {`Service ${String(index + 1).padStart(2, "0")}`}
        </div>
      </div>
      {/* Active arrow */}
      {isActive && <span style={{ fontSize: 14, color: ACCENT, flexShrink: 0 }}>›</span>}
    </button>
  );
}

/* ── Right spotlight panel ─────────────────────────────────────────────────── */
function ServiceSpotlight({ service, index, features, ACCENT, ACCENT_H, TEXT_PRI, TEXT_SEC, TEXT_MUT, BG, BG_EL, BORDER, FONT, darkMode, setActivePage, icon }) {
  const [ref, visible] = useInView(0.05);

  return (
    <div
      ref={ref}
      key={service._id}
      className="spotlight-panel"
      style={{
        padding: "40px 40px 48px",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(16px)",
        transition: "opacity 0.35s ease, transform 0.35s ease",
      }}
    >
      {/* Service number + icon */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: `${ACCENT}15`, border: `1px solid ${ACCENT}30`,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
        }}>
          {icon}
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: ACCENT, letterSpacing: "2px", textTransform: "uppercase" }}>
            {`Service ${String(index + 1).padStart(2, "0")}`}
          </div>
          <div style={{ fontSize: 11, color: TEXT_SEC, marginTop: 2 }}>AI-Solution</div>
        </div>
      </div>

      {/* Title */}
      <h2 style={{ fontSize: "clamp(24px,3vw,36px)", fontWeight: 900, margin: "0 0 12px", letterSpacing: "-0.5px", lineHeight: 1.15, color: TEXT_PRI }}>
        {service.title}
      </h2>

      {/* Accent rule */}
      <div style={{ width: 40, height: 3, background: ACCENT, borderRadius: 2, marginBottom: 20 }} />

      {/* Description */}
      <p style={{ fontSize: 15, lineHeight: 1.8, color: TEXT_SEC, margin: "0 0 28px", maxWidth: 540, className: "spotlight-content" }}>
        {service.description}
      </p>

      {/* Image (if available) */}
      {isImg(service.img) && (
        <div style={{ height: 200, borderRadius: 12, overflow: "hidden", marginBottom: 28, maxWidth: 540, className: "spotlight-content" }}>
          <img
            src={service.img} alt={service.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: darkMode ? "brightness(0.85)" : "none" }}
          />
        </div>
      )}

      {/* Feature checklist — 2 column grid */}
      {features.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 24px", marginBottom: 32, maxWidth: 540, className: "spotlight-content" }}>
          {features.map((f, fi) => (
            <div key={fi} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{
                width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                background: `${ACCENT}15`, color: ACCENT,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, fontWeight: 900, marginTop: 1,
              }}>✓</span>
              <span style={{ fontSize: 13, color: TEXT_SEC, lineHeight: 1.5 }}>
                {typeof f === "string" ? f.trim() : String(f)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      <button
        onClick={() => setActivePage("Contact")}
        style={{
          padding: "12px 28px", background: ACCENT, color: "#000",
          border: "none", borderRadius: 9999, cursor: "pointer",
          fontSize: 13, fontWeight: 700, letterSpacing: "0.3px",
          fontFamily: FONT, transition: "all 0.2s",
        }}
        onMouseEnter={e => { e.currentTarget.style.background = ACCENT_H; e.currentTarget.style.transform = "translateY(-1px)"; }}
        onMouseLeave={e => { e.currentTarget.style.background = ACCENT; e.currentTarget.style.transform = "translateY(0)"; }}
      >
        Get started with this →
      </button>
    </div>
  );
}

/* ── Process steps ─────────────────────────────────────────────────────────── */
function ProcessSection({ ACCENT, TEXT_PRI, TEXT_SEC, BG_EL, BORDER, FONT, darkMode }) {
  const steps = [
    { n: "01", title: "Discovery",    desc: "Deep-dive into your goals, constraints, and data." },
    { n: "02", title: "Architecture", desc: "Design the AI stack, pipelines, and integrations."  },
    { n: "03", title: "Build",        desc: "Model training, fine-tuning, and rigorous QA."       },
    { n: "04", title: "Launch",       desc: "Deployment, monitoring, and continuous support."     },
  ];
  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "56px 32px 40px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", color: ACCENT }}>How we work</span>
        <div style={{ flex: 1, height: 1, background: BORDER }} />
      </div>
      <div className="process-steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 2 }}>
        {steps.map((s, i) => (
          <StepCard key={i} step={s} ACCENT={ACCENT} TEXT_PRI={TEXT_PRI} TEXT_SEC={TEXT_SEC} BG_EL={BG_EL} BORDER={BORDER} FONT={FONT} darkMode={darkMode} />
        ))}
      </div>
    </div>
  );
}

function StepCard({ step, ACCENT, TEXT_PRI, TEXT_SEC, BG_EL, BORDER, FONT, darkMode }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: "24px 20px", border: `1px solid ${hov ? ACCENT + "40" : BORDER}`,
        background: hov ? BG_EL : "transparent",
        transition: "all 0.2s", cursor: "default",
      }}
    >
      <div style={{ fontSize: 28, fontWeight: 900, color: hov ? ACCENT : BORDER, marginBottom: 12, fontFamily: FONT, transition: "color 0.2s" }}>
        {step.n}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: TEXT_PRI, marginBottom: 8 }}>{step.title}</div>
      <div style={{ fontSize: 12, color: TEXT_SEC, lineHeight: 1.65 }}>{step.desc}</div>
    </div>
  );
}

/* ── CTA Strip ─────────────────────────────────────────────────────────────── */
function CtaStrip({ ACCENT, ACCENT_H, TEXT_PRI, TEXT_SEC, BG_EL, BORDER, FONT, darkMode, setActivePage }) {
  return (
    <div className="cta-container" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px 80px" }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "32px 36px", background: BG_EL,
        border: `1px solid ${BORDER}`, borderRadius: 16,
        flexWrap: "wrap", gap: 20,
      }}>
        <div>
          <p style={{ fontSize: 18, fontWeight: 700, color: TEXT_PRI, margin: "0 0 4px", letterSpacing: "-0.3px" }}>
            Ready to build something?
          </p>
          <p style={{ fontSize: 13, color: TEXT_SEC, margin: 0 }}>Free consultation — no commitment required.</p>
        </div>
        <button
          onClick={() => setActivePage("Contact")}
          style={{
            padding: "13px 32px", background: ACCENT, color: "#000",
            border: "none", borderRadius: 9999, cursor: "pointer",
            fontSize: 14, fontWeight: 700, letterSpacing: "0.3px",
            fontFamily: FONT, transition: "all 0.2s", flexShrink: 0,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = ACCENT_H; e.currentTarget.style.transform = "scale(1.02)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = ACCENT; e.currentTarget.style.transform = "scale(1)"; }}
        >
          Start a free consultation →
        </button>
      </div>
    </div>
  );
}