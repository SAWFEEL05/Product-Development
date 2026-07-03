import { SectionBadge, GradientText } from "../components/ui";

export default function AboutPage({ darkMode, setActivePage }) {
  // 🎵 Spotify Design Variables
  const ACCENT = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const BG_DARK = "#121212";
  const BG_ELEVATED_DARK = "#181818";
  const BG_ELEVATED_DARK_HOVER = "#282828";
  const BG_LIGHT = "#FFFFFF";
  const BG_ELEVATED_LIGHT = "#F5F5F5";
  const BG_ELEVATED_LIGHT_HOVER = "#EBEBEB";
  const BORDER = darkMode ? "#333333" : "#E5E5E5";
  const TEXT_PRIMARY = darkMode ? "#FFFFFF" : "#191414";
  const TEXT_SECONDARY = darkMode ? "#B3B3B3" : "#535353";
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  const card = darkMode 
    ? { background: BG_ELEVATED_DARK, border: `1px solid ${BORDER}` } 
    : { background: BG_ELEVATED_LIGHT, border: `1px solid ${BORDER}` };

  const surface = darkMode ? BG_DARK : BG_LIGHT;

  const team = [
    { name: "Dr. Sarah Chen", role: "CEO & Co-Founder", bio: "Former MIT AI researcher with 15+ years in enterprise AI.", init: "SC", color: ACCENT },
    { name: "James Wilson", role: "CTO & Co-Founder", bio: "Ex-Google engineer specializing in NLP and machine learning.", init: "JW", color: "#B3B3B3" },
    { name: "Maria Rodriguez", role: "VP of Products", bio: "Product strategist with a passion for human-centered AI.", init: "MR", color: "#1ED760" },
    { name: "Alex Kumar", role: "Head of Engineering", bio: "Full-stack architect building scalable AI infrastructure.", init: "AK", color: "#6A6A6A" },
  ];

  const achievements = [
    { icon: "🏆", value: "15+", label: "Industry Awards" },
    { icon: "👥", value: "200+", label: "Team Members" },
    { icon: "🌍", value: "25+", label: "Countries" },
    { icon: "📈", value: "$50M+", label: "Revenue Generated" },
  ];

  return (
    <div style={{ color: TEXT_PRIMARY, fontFamily: SPOTIFY_FONT, WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale", paddingTop: 80 }}>
      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          .about-hero h1 { font-size: 36px !important; }
          .about-story-grid { grid-template-columns: 1fr !important; gap: 40px !important; }
          .about-mission-grid { grid-template-columns: 1fr !important; }
          .about-team-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .about-hero h1 { font-size: 32px !important; }
          .about-hero p { font-size: 16px !important; }
          .about-story h2,
          .about-purpose h2,
          .about-team h2 { font-size: 32px !important; }
        }
      `}</style>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="about-hero" style={{ padding: "80px 24px", background: surface }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <SectionBadge>About AI-Solution</SectionBadge>
          <h1 style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.05, margin: "16px 0 20px", letterSpacing: "-1px" }}>
            We're Building the <GradientText>Future of AI</GradientText>
          </h1>
          <p style={{ fontSize: 18, color: TEXT_SECONDARY, maxWidth: 600, lineHeight: 1.7 }}>
            Founded in 2018, AI-Solution is a leading AI software company dedicated to empowering businesses with intelligent automation, digital transformation, and cutting-edge AI solutions.
          </p>
        </div>
      </section>

      {/* ── STORY + ACHIEVEMENTS ─────────────────────────────── */}
      <section style={{ padding: "80px 24px" }}>
        <div className="about-story-grid" style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>
          <div className="about-story">
            <SectionBadge>Our Story</SectionBadge>
            <h2 style={{ fontSize: 38, fontWeight: 800, margin: "16px 0 20px", letterSpacing: "-0.5px" }}>
              From Startup to <GradientText>AI Leader</GradientText>
            </h2>
            {[
              "AI-Solution was born from a simple belief: every business deserves access to powerful AI capabilities. Our founders, coming from top AI research labs, saw a gap between cutting-edge AI research and practical business implementation.",
              "Starting with 5 engineers in 2018, we've grown to a 200+ person organization serving clients across 25 countries, delivering 500+ AI projects worth over $50M in measurable value.",
              "Today, we're proud to be the trusted AI partner for leading enterprises in healthcare, finance, retail, manufacturing, and beyond."
            ].map((p, i) => (
              <p key={i} style={{ color: TEXT_SECONDARY, lineHeight: 1.8, marginBottom: 16, fontSize: 15 }}>{p}</p>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {achievements.map((a, i) => (
              <div key={i} style={{ ...card, borderRadius: 16, padding: 24, textAlign: "center", transition: "all 0.2s ease" }}
                onMouseEnter={e => { e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = card.background; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                <div style={{ fontSize: 28, marginBottom: 8 }}>{a.icon}</div>
                <div style={{ fontSize: 30, fontWeight: 900, background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 4 }}>{a.value}</div>
                <div style={{ color: TEXT_SECONDARY, fontSize: 13, fontWeight: 500 }}>{a.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISSION & VISION ─────────────────────────────────── */}
      <section style={{ padding: "80px 24px", background: surface }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", textAlign: "center", marginBottom: 60 }}>
          <SectionBadge>Our Purpose</SectionBadge>
          <h2 className="about-purpose" style={{ fontSize: 38, fontWeight: 800, margin: "16px 0", letterSpacing: "-0.5px" }}>
            Mission & <GradientText>Vision</GradientText>
          </h2>
        </div>
        <div className="about-mission-grid" style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {[
            { icon: "🎯", title: "Our Mission", text: "To democratize AI by making powerful, practical solutions accessible to every business — helping them compete, innovate, and grow in the digital age." },
            { icon: "👁️", title: "Our Vision", text: "To be the world's most trusted AI partner, where every organization harnesses the full potential of artificial intelligence to solve complex challenges." },
            { icon: "❤️", title: "Our Values", text: "Innovation, integrity, and impact. We build AI responsibly with transparency at the core of everything we create — for our clients and the world." },
          ].map((m, i) => (
            <div key={i} style={{ ...card, borderRadius: 20, padding: 32, transition: "all 0.2s ease" }}
              onMouseEnter={e => { e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = card.background; e.currentTarget.style.transform = "translateY(0)"; }}
            >
              <div style={{ width: 56, height: 56, borderRadius: 16, background: `${ACCENT}12`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, marginBottom: 20 }}>{m.icon}</div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: TEXT_PRIMARY, marginBottom: 12 }}>{m.title}</h3>
              <p style={{ color: TEXT_SECONDARY, lineHeight: 1.7, fontSize: 15 }}>{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TEAM ─────────────────────────────────────────────── */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="about-team" style={{ textAlign: "center", marginBottom: 60 }}>
            <SectionBadge>The Team</SectionBadge>
            <h2 style={{ fontSize: 38, fontWeight: 800, margin: "16px 0", letterSpacing: "-0.5px" }}>
              Meet Our <GradientText>Leaders</GradientText>
            </h2>
          </div>
          <div className="about-team-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
            {team.map((m, i) => (
              <div key={i} style={{ ...card, borderRadius: 20, padding: 24, textAlign: "center", transition: "all 0.2s ease" }}
                onMouseEnter={e => { e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = card.background; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                <div style={{ width: 72, height: 72, borderRadius: 20, background: m.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22, color: m.color === "#B3B3B3" || m.color === "#6A6A6A" ? (darkMode ? "#000" : "#191414") : "#000", margin: "0 auto 16px" }}>{m.init}</div>
                <div style={{ fontWeight: 700, fontSize: 16, color: TEXT_PRIMARY, marginBottom: 4 }}>{m.name}</div>
                <div style={{ fontSize: 13, color: ACCENT, fontWeight: 600, marginBottom: 8 }}>{m.role}</div>
                <div style={{ fontSize: 13, color: TEXT_SECONDARY, lineHeight: 1.6 }}>{m.bio}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section style={{ padding: "60px 24px", textAlign: "center" }}>
        <button onClick={() => setActivePage("Contact")} style={{ 
          padding: "16px 36px", borderRadius: 9999, border: "none", background: ACCENT, 
          color: "#000", fontSize: 16, fontWeight: 700, cursor: "pointer", 
          transition: "all 0.2s ease", letterSpacing: "0.2px"
        }}
        onMouseEnter={e => { e.currentTarget.style.background = ACCENT_HOVER; e.currentTarget.style.transform = "translateY(-2px)"; }}
        onMouseLeave={e => { e.currentTarget.style.background = ACCENT; e.currentTarget.style.transform = "translateY(0)"; }}
        >
          Work With Us →
        </button>
      </section>
    </div>
  );
}