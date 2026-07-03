import { useState, useEffect } from "react";

export default function Navbar({ activePage, setActivePage, darkMode, setDarkMode }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pages = ["Home", "About", "Services", "Projects", "Gallery", "Blog", "Contact"];

  // Handle scroll effect for desktop navbar background
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu when a page is selected
  useEffect(() => {
    setMobileOpen(false);
  }, [activePage]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  // 🎵 Spotify Design Variables
  const ACCENT = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const BG_DARK = "#121212";
  const BG_ELEVATED_DARK = "#181818";
  const BG_LIGHT = "#FFFFFF";
  const BG_ELEVATED_LIGHT = "#F5F5F5";
  const BORDER_DARK = "#333333";
  const BORDER_LIGHT = "#E5E5E5";
  const TEXT_PRIMARY = darkMode ? "#FFFFFF" : "#191414";
  const TEXT_SECONDARY = darkMode ? "#B3B3B3" : "#535353";
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  
  const BORDER = darkMode ? BORDER_DARK : BORDER_LIGHT;
  const elevatedSurface = darkMode ? BG_ELEVATED_DARK : BG_ELEVATED_LIGHT;

  // Make navbar opaque if mobile menu is open
  const navBg = scrolled
    ? (darkMode ? "rgba(18,18,18,0.95)" : "rgba(255,255,255,0.95)")
    : mobileOpen 
      ? (darkMode ? BG_DARK : BG_LIGHT) 
      : "transparent";

  return (
    <>
      {/* Responsive CSS Rules */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-nav-links { display: none !important; }
          .desktop-get-started { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .mobile-menu { display: ${mobileOpen ? 'flex' : 'none'} !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
          .mobile-menu { display: none !important; }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 900,
        background: navBg,
        backdropFilter: scrolled ? "blur(24px)" : "none",
        borderBottom: (scrolled || mobileOpen) ? `1px solid ${BORDER}` : "none",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        fontFamily: SPOTIFY_FONT,
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale"
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          
          {/* ── LOGO ──────────────────────────────────────────────── */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", zIndex: 10 }} onClick={() => setActivePage("Home")}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "#000"
            }}>⚡</div>
            <span style={{ fontWeight: 800, fontSize: 18, color: TEXT_PRIMARY, letterSpacing: "-0.5px" }}>
              AI<span style={{ color: ACCENT }}>-Solution</span>
            </span>
          </div>

          {/* ── DESKTOP NAV LINKS ─────────────────────────────────── */}
          <div className="desktop-nav-links" style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {pages.map(p => (
              <button key={p} onClick={() => setActivePage(p)} style={{
                padding: "8px 16px", borderRadius: 9999, border: "none",
                background: activePage === p ? `${ACCENT}15` : "transparent",
                color: activePage === p ? ACCENT : TEXT_SECONDARY,
                cursor: "pointer", fontSize: 14, fontWeight: activePage === p ? 700 : 500,
                transition: "all 0.2s ease", letterSpacing: "0.2px"
              }}
              onMouseEnter={e => { if (activePage !== p) { e.currentTarget.style.color = TEXT_PRIMARY; e.currentTarget.style.background = darkMode ? "#FFFFFF0A" : "#00000008"; } }}
              onMouseLeave={e => { if (activePage !== p) { e.currentTarget.style.color = TEXT_SECONDARY; e.currentTarget.style.background = "transparent"; } }}
              >
                {p}
              </button>
            ))}
          </div>

          {/* ── RIGHT ACTIONS ─────────────────────────────────────── */}
          <div style={{ display: "flex", gap: 12, alignItems: "center", zIndex: 10 }}>
            <button onClick={() => setDarkMode(!darkMode)} style={{
              width: 36, height: 36, borderRadius: "50%", border: `1px solid ${BORDER}`,
              background: "transparent", cursor: "pointer", fontSize: 16,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: TEXT_SECONDARY, transition: "all 0.2s ease"
            }}
            onMouseEnter={e => e.currentTarget.style.background = darkMode ? "#FFFFFF10" : "#0000000A"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
            
            {/* Desktop Get Started Button */}
            <button className="desktop-get-started" onClick={() => setActivePage("Contact")} style={{
              padding: "10px 24px", borderRadius: 9999, border: "none",
              background: ACCENT, color: "#000", cursor: "pointer", fontSize: 14, fontWeight: 700,
              transition: "all 0.2s ease", letterSpacing: "0.2px"
            }}
            onMouseEnter={e => e.currentTarget.style.background = ACCENT_HOVER}
            onMouseLeave={e => e.currentTarget.style.background = ACCENT}
            >
              Get Started →
            </button>

            {/* Mobile Menu Toggle Button */}
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} style={{
              display: "none", // Hidden by default, shown via media query
              width: 36, height: 36, borderRadius: "50%", border: `1px solid ${BORDER}`,
              background: "transparent", cursor: "pointer", fontSize: 18,
              alignItems: "center", justifyContent: "center",
              color: TEXT_PRIMARY, transition: "all 0.2s ease"
            }}>
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* ── MOBILE DROPDOWN MENU ────────────────────────────────── */}
        <div className="mobile-menu" style={{
          display: "none", // Hidden by default, shown via media query
          flexDirection: "column",
          padding: "16px 24px 24px",
          background: elevatedSurface,
          borderTop: `1px solid ${BORDER}`,
          gap: 8,
          animation: "slideDown 0.3s ease"
        }}>
          {pages.map(p => (
            <button key={p} onClick={() => setActivePage(p)} style={{
              padding: "12px 16px", borderRadius: 12, border: "none",
              background: activePage === p ? `${ACCENT}15` : "transparent",
              color: activePage === p ? ACCENT : TEXT_PRIMARY,
              cursor: "pointer", fontSize: 16, fontWeight: activePage === p ? 700 : 500,
              textAlign: "left", transition: "all 0.2s ease"
            }}>
              {p}
            </button>
          ))}
          <button onClick={() => setActivePage("Contact")} style={{
            padding: "14px 24px", borderRadius: 9999, border: "none",
            background: ACCENT, color: "#000", cursor: "pointer", fontSize: 15, fontWeight: 700,
            marginTop: 8, transition: "all 0.2s ease", letterSpacing: "0.2px"
          }}
          onMouseEnter={e => e.currentTarget.style.background = ACCENT_HOVER}
          onMouseLeave={e => e.currentTarget.style.background = ACCENT}
          >
            Get Started →
          </button>
        </div>
      </nav>
    </>
  );
}