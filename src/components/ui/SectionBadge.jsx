/**
 * Reusable badge component for section headers
 * Spotify Design System Version 🎵
 * Usage: <SectionBadge>What We Do</SectionBadge>
 */
export default function SectionBadge({ children, className = "", style = {}, darkMode = true }) {
  // 🎵 Spotify Design Variables
  const ACCENT = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const TEXT_PRIMARY = darkMode ? "#FFFFFF" : "#191414";
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        background: `${ACCENT}12`,
        border: `1px solid ${ACCENT}25`,
        borderRadius: 9999,
        padding: "6px 14px",
        fontFamily: SPOTIFY_FONT,
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
        transition: "all 0.2s ease",
        cursor: "default",
        ...style,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = `${ACCENT}20`;
        e.currentTarget.style.borderColor = `${ACCENT}40`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = `${ACCENT}12`;
        e.currentTarget.style.borderColor = `${ACCENT}25`;
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: ACCENT,
          display: "inline-block",
          boxShadow: `0 0 0 2px ${ACCENT}20`,
          transition: "all 0.2s ease",
        }}
      />
      <span 
        style={{ 
          color: ACCENT, 
          fontSize: 12, 
          fontWeight: 700, 
          textTransform: "uppercase", 
          letterSpacing: "0.6px",
          transition: "color 0.2s ease",
        }}
      >
        {children}
      </span>
    </div>
  );
}