/**
 * Reusable card component for services and projects
 * Spotify Design System Version 🎵
 * 
 * Props:
 * - icon: string (emoji or icon)
 * - title: string
 * - desc: string
 * - color: string (accent color - will be normalized to Spotify palette)
 * - tech?: string[] (optional - for project cards)
 * - category?: string (optional - for project cards)
 * - emoji?: string (optional - for project hero image)
 * - onClick?: function (optional - card click handler)
 * - full?: boolean (optional - adds extra padding for Services page)
 * - darkMode?: boolean (optional - for conditional styling)
 * - onLearnMore?: function (optional - CTA handler)
 */
export default function ServiceCard({
  icon,
  title,
  desc,
  color = "#1DB954",
  tech,
  category,
  emoji,
  onClick,
  full = false,
  darkMode = true,
  onLearnMore,
}) {
  // 🎵 Spotify Design Variables
  const ACCENT = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const BG_ELEVATED_DARK = "#181818";
  const BG_ELEVATED_DARK_HOVER = "#282828";
  const BG_ELEVATED_LIGHT = "#F5F5F5";
  const BG_ELEVATED_LIGHT_HOVER = "#EBEBEB";
  const BORDER_DARK = "#333333";
  const BORDER_LIGHT = "#E5E5E5";
  const TEXT_PRIMARY = darkMode ? "#FFFFFF" : "#191414";
  const TEXT_SECONDARY = darkMode ? "#B3B3B3" : "#535353";
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  const cardBase = {
    background: darkMode ? BG_ELEVATED_DARK : BG_ELEVATED_LIGHT,
    border: `1px solid ${darkMode ? BORDER_DARK : BORDER_LIGHT}`,
    borderRadius: 16,
    padding: full ? 28 : 20,
    transition: "all 0.2s ease",
    cursor: onClick ? "pointer" : "default",
    fontFamily: SPOTIFY_FONT,
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  };

  const handleMouseEnter = (e) => {
    e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER;
    e.currentTarget.style.transform = "translateY(-4px)";
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK : BG_ELEVATED_LIGHT;
    e.currentTarget.style.transform = "translateY(0)";
  };

  // Normalize custom colors to Spotify palette for consistency
  const getAccentColor = (customColor) => {
    const spotifyColors = [ACCENT, ACCENT_HOVER, "#B3B3B3", "#6A6A6A"];
    return spotifyColors.includes(customColor) ? customColor : ACCENT;
  };
  const cardAccent = getAccentColor(color);

  return (
    <div
      style={cardBase}
      onMouseEnter={onClick ? handleMouseEnter : undefined}
      onMouseLeave={onClick ? handleMouseLeave : undefined}
      onClick={onClick}
    >
      {/* Hero image for project cards */}
      {emoji && (
        <div
          style={{
            height: 160,
            background: darkMode 
              ? "linear-gradient(135deg, #222, #181818)" 
              : "linear-gradient(135deg, #F2F2F2, #E8E8E8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 60,
            borderRadius: 12,
            marginBottom: 16,
          }}
        >
          {emoji}
        </div>
      )}

      {/* Icon circle for service cards */}
      {!emoji && (
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: `${cardAccent}12`,
            border: `1px solid ${cardAccent}30`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            marginBottom: 16,
            transition: "all 0.2s ease",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = `${cardAccent}20`; }}
          onMouseLeave={e => { e.currentTarget.style.background = `${cardAccent}12`; }}
        >
          {icon}
        </div>
      )}

      {/* Category badge for projects */}
      {category && (
        <span
          style={{
            fontSize: 11,
            color: ACCENT,
            background: `${ACCENT}12`,
            padding: "4px 10px",
            borderRadius: 9999,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            display: "inline-block",
            marginBottom: 12,
          }}
        >
          {category}
        </span>
      )}

      {/* Title */}
      <h3
        style={{
          fontSize: 17,
          fontWeight: 800,
          color: TEXT_PRIMARY,
          marginBottom: 8,
          lineHeight: 1.3,
          letterSpacing: "-0.3px",
        }}
      >
        {title}
      </h3>

      {/* Description */}
      <p style={{ fontSize: 14, color: TEXT_SECONDARY, lineHeight: 1.6, marginBottom: 16 }}>
        {desc}
      </p>

      {/* Tech stack tags for projects */}
      {tech && tech.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
          {tech.map((t) => (
            <span
              key={t}
              style={{
                fontSize: 11,
                background: darkMode ? "#2A2A2A" : "#E8E8E8",
                color: TEXT_SECONDARY,
                padding: "3px 10px",
                borderRadius: 4,
                fontWeight: 500,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Learn More / CTA Button */}
      {onLearnMore && (
        <button
          onClick={(e) => {
            e?.stopPropagation?.();
            onLearnMore();
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "none",
            color: ACCENT,
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 700,
            padding: 0,
            transition: "color 0.15s ease",
            letterSpacing: "0.2px",
          }}
          onMouseEnter={e => { e.currentTarget.style.color = ACCENT_HOVER; e.currentTarget.style.transform = "translateX(2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = ACCENT; e.currentTarget.style.transform = "translateX(0)"; }}
        >
          Learn More →
        </button>
      )}
    </div>
  );
}