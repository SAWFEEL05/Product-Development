export default function Footer({ darkMode, setActivePage }) {
  const links = [["Home", "About", "Services"], ["Projects", "Gallery", "Blog", "Contact"]];

  // 🎵 Spotify Design Variables
  const ACCENT = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const BG_DARK = "#121212";
  const BG_ELEVATED = "#181818";
  const BG_ELEVATED_HOVER = "#282828";
  const BORDER = "#333333";
  const TEXT_PRIMARY = "#FFFFFF";
  const TEXT_SECONDARY = "#B3B3B3";
  const TEXT_MUTED = "#6A6A6A";
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  return (
    <footer style={{ 
      background: BG_DARK, color: TEXT_SECONDARY, padding: "64px 24px 32px", 
      fontFamily: SPOTIFY_FONT, WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale"
    }}>
      {/* Responsive CSS Rules */}
      <style>{`
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr !important; /* Stack all columns */
            gap: 40px !important; /* Adjust gap between stacked sections */
            margin-bottom: 40px !important;
          }
          .footer-brand-section {
             text-align: center; /* Center content in brand section */
          }
          .footer-social-icons {
            justify-content: center !important; /* Center social icons */
          }
          .footer-link-group, .footer-contact-info {
             text-align: center; /* Center content in other sections too for consistency */
          }
           /* Optional: Center the links and contact details more explicitly */
          .footer-link-group ul, .footer-contact-info > div {
             display: inline-block; /* Makes the container shrink to fit content but allows internal alignment */
             text-align: left; /* Reset text alignment inside the lists/details */
          }
        }
        @media (max-width: 600px) {
          .footer-bottom-bar {
            flex-direction: column; /* Stack copyright and legal links vertically */
            align-items: center; /* Center them */
            gap: 12px; /* Add space between them */
          }
        }
      `}</style>

      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Main Grid */}
        <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1.5fr", gap: 48, marginBottom: 56 }}>
          
          {/* ── BRAND COLUMN ───────────────────────────────────── */}
          <div className="footer-brand-section">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20, cursor: "pointer", justifyContent: "flex-start" }} onClick={() => setActivePage("Home")}>
              <div style={{ 
                width: 36, height: 36, borderRadius: 10,
                background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#000"
              }}>⚡</div>
              <span style={{ fontWeight: 800, fontSize: 18, color: TEXT_PRIMARY, letterSpacing: "-0.5px" }}>
                AI<span style={{ color: ACCENT }}>-Solution</span>
              </span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.7, maxWidth: 280, color: TEXT_SECONDARY, margin: "0 auto 24px" /* Centered on mobile */ }}>
              Empowering businesses with intelligent AI solutions and digital employee experiences that drive growth.
            </p>
            <div className="footer-social-icons" style={{ display: "flex", gap: 12, justifyContent: "flex-start" }}>
              {[
                { label: "X", href: "#" },
                { label: "in", href: "#" },
                { label: "gh", href: "#" },
                { label: "f", href: "#" }
              ].map((social, i) => (
                <a key={i} href={social.href} style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: BG_ELEVATED,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", fontSize: 13, fontWeight: 700, color: TEXT_SECONDARY,
                  textDecoration: "none", transition: "all 0.2s ease"
                }}
                onMouseEnter={e => { e.currentTarget.style.background = BG_ELEVATED_HOVER; e.currentTarget.style.color = TEXT_PRIMARY; }}
                onMouseLeave={e => { e.currentTarget.style.background = BG_ELEVATED; e.currentTarget.style.color = TEXT_SECONDARY; }}
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* ── LINK GROUPS ────────────────────────────────────── */}
          {links.map((group, gi) => (
            <div key={gi} className="footer-link-group"> {/* Added class for targeting */}
              <h4 style={{ color: TEXT_PRIMARY, fontWeight: 700, marginBottom: 20, fontSize: 14, letterSpacing: "0.5px", textTransform: "uppercase" }}>
                {gi === 0 ? "Quick Links" : "More"}
              </h4>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {group.map(l => (
                  <li key={l} style={{ marginBottom: 12 }}>
                    <button onClick={() => setActivePage(l)} style={{
                      background: "none", border: "none", color: TEXT_SECONDARY,
                      cursor: "pointer", fontSize: 14, padding: 0, textAlign: "left",
                      fontWeight: 500, transition: "all 0.15s ease", letterSpacing: "0.2px"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = ACCENT; e.currentTarget.style.transform = "translateX(2px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.color = TEXT_SECONDARY; e.currentTarget.style.transform = "translateX(0)"; }}
                    >{l}</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* ── CONTACT COLUMN ─────────────────────────────────── */}
          <div className="footer-contact-info"> {/* Added class for targeting */}
            <h4 style={{ color: TEXT_PRIMARY, fontWeight: 700, marginBottom: 20, fontSize: 14, letterSpacing: "0.5px", textTransform: "uppercase" }}>
              Contact
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { icon: "📧", label: "Email", value: "info@ai-solution.com" },
                { icon: "📞", label: "Phone", value: "+1 (555) 123-4567" },
                { icon: "📍", label: "Location", value: "Silicon Valley, CA 94025" }
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 16, marginTop: 2 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontSize: 12, color: TEXT_MUTED, marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: 14, color: TEXT_SECONDARY, fontWeight: 500 }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── BOTTOM BAR ───────────────────────────────────────── */}
        <div className="footer-bottom-bar" style={{ 
          borderTop: `1px solid ${BORDER}`, paddingTop: 28, 
          display: "flex", justifyContent: "space-between", alignItems: "center", 
          fontSize: 13, color: TEXT_MUTED, flexWrap: "wrap", gap: 16 
        }}>
          <span>© 2024 AI-Solution. All rights reserved.</span>
          <div style={{ display: "flex", gap: 24 }}>
            {["Privacy Policy", "Terms of Service", "Cookies"].map(l => (
              <a key={l} href="#" style={{ 
                color: TEXT_SECONDARY, textDecoration: "none", fontWeight: 500,
                transition: "color 0.15s ease"
              }}
              onMouseEnter={e => e.currentTarget.style.color = ACCENT}
              onMouseLeave={e => e.currentTarget.style.color = TEXT_SECONDARY}
              >{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}