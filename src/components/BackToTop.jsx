import { useState, useEffect } from "react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) return null;

  // 🎵 Spotify Design Variables
  const ACCENT = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      style={{
        position: "fixed",
        bottom: 90,
        right: 24,
        zIndex: 800,
        width: 44,
        height: 44,
        borderRadius: "50%",
        background: ACCENT,
        border: "none",
        color: "#000",
        cursor: "pointer",
        fontSize: 18,
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 8px 24px rgba(29, 185, 84, 0.35)",
        transition: "all 0.2s ease",
        fontFamily: SPOTIFY_FONT,
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
        backdropFilter: "blur(8px)"
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = ACCENT_HOVER;
        e.currentTarget.style.transform = "translateY(-3px) scale(1.05)";
        e.currentTarget.style.boxShadow = "0 12px 32px rgba(29, 185, 84, 0.45)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = ACCENT;
        e.currentTarget.style.transform = "translateY(0) scale(1)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(29, 185, 84, 0.35)";
      }}
      onMouseDown={e => e.currentTarget.style.transform = "translateY(-1px) scale(0.98)"}
      onMouseUp={e => e.currentTarget.style.transform = "translateY(-3px) scale(1.05)"}
    >
      ↑
    </button>
  );
}