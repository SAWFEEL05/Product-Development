import { useState, useEffect, useRef } from "react";

// Helper: is this value a real image (base64 data URL or HTTP URL)?
function isImage(val) {
  return val && (
    val.startsWith("data:image") ||
    val.startsWith("http://") ||
    val.startsWith("https://") ||
    val.startsWith("/")
  );
}

// Deterministic height pattern for masonry feel (cycles through)
const HEIGHT_PATTERN = [280, 200, 340, 220, 300, 180, 260, 320, 200, 280];


export default function GalleryPage({ darkMode }) {
  const [active,    setActive]    = useState("All");
  const [lightbox,  setLightbox]  = useState(null);
  const [events,    setEvents]    = useState([]);
  const [eventLightbox, setEventLightbox] = useState(null);
  const [galleries, setGalleries] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [cols,      setCols]      = useState(3);
  const containerRef = useRef(null);

  // Spotify Design Variables
  const ACCENT            = "#1DB954";
  const ACCENT_HOVER      = "#1ED760";
  const BG_DARK           = "#121212";
  const BG_ELEVATED_DARK  = "#181818";
  const BG_CARD_DARK      = "#1E1E1E";
  const BG_ELEVATED_LIGHT = "#F5F5F5";
  const BG_CARD_LIGHT     = "#FFFFFF";
  const BORDER_DARK       = "#2A2A2A";
  const BORDER_LIGHT      = "#E8E8E8";
  const TEXT_PRIMARY      = darkMode ? "#FFFFFF"  : "#191414";
  const TEXT_SECONDARY    = darkMode ? "#B3B3B3"  : "#535353";
  const TEXT_MUTED        = darkMode ? "#6A6A6A"  : "#8A8A8A";
  const BORDER            = darkMode ? BORDER_DARK : BORDER_LIGHT;
  const BG_CARD           = darkMode ? BG_CARD_DARK : BG_CARD_LIGHT;
  const SPOTIFY_FONT      = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  const surface = darkMode ? BG_DARK : BG_ELEVATED_LIGHT;
  const cats    = ["All", ...new Set(galleries.map(g => g.category))];

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/gallery");
        const result   = await response.json();
        if (result.success) {
          setGalleries(result.data || []);
        } else {
          setGalleries([]);
        }
      } catch {
        setGalleries([]);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();

    // Fetch upcoming events from the backend
    const fetchEvents = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/events");
        const result   = await response.json();
        setEvents(result.success ? (result.data || []) : []);
      } catch {
        setEvents([]);
      }
    };
    fetchEvents();
  }, []);

  // Responsive column count
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640)       setCols(1);
      else if (w < 900)  setCols(2);
      else if (w < 1200) setCols(3);
      else               setCols(4);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const filtered = active === "All"
    ? galleries
    : galleries.filter(g => g.category === active);

  // Build column arrays for masonry layout (shortest-column-first)
  const columns = Array.from({ length: cols }, () => []);
  const colHeights = Array(cols).fill(0);
  filtered.forEach((item, i) => {
    const shortestCol = colHeights.indexOf(Math.min(...colHeights));
    const h = HEIGHT_PATTERN[i % HEIGHT_PATTERN.length];
    columns[shortestCol].push({ item, height: h });
    colHeights[shortestCol] += h + 16;
  });

  if (loading) {
    return (
      <div style={{
        display: "flex", justifyContent: "center", alignItems: "center",
        height: "60vh", background: surface, fontFamily: SPOTIFY_FONT,
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            border: `3px solid ${darkMode ? "#333" : "#E0E0E0"}`,
            borderTopColor: ACCENT,
            margin: "0 auto 12px",
            animation: "spin 0.8s linear infinite",
          }} />
          <p style={{ color: TEXT_SECONDARY, fontSize: 14, fontFamily: SPOTIFY_FONT }}>Loading gallery...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ color: TEXT_PRIMARY, background: surface, minHeight: "100vh", fontFamily: SPOTIFY_FONT }}>

      {/* Hero */}
      <section style={{ padding: "72px 24px 48px", textAlign: "center" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: `${ACCENT}14`, border: `1px solid ${ACCENT}30`,
          borderRadius: 9999, padding: "6px 16px", marginBottom: 20,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
          <span style={{ color: ACCENT, fontSize: 12, fontWeight: 700, letterSpacing: "0.8px", textTransform: "uppercase" }}>Our Work</span>
        </div>
        <h1 style={{ fontSize: "clamp(36px, 5vw, 56px)", fontWeight: 900, letterSpacing: "-1.5px", margin: "0 0 14px", lineHeight: 1.1 }}>
          Our <span style={{ color: ACCENT }}>Gallery</span>
        </h1>
        <p style={{ color: TEXT_SECONDARY, fontSize: 16, maxWidth: 480, margin: "0 auto", lineHeight: 1.75 }}>
          Explore our latest projects and achievements
        </p>
      </section>

      {/* ── UPCOMING EVENTS ──────────────────────────────────────── */}
      {events.length > 0 && (
        <section style={{ padding: "0 24px 56px" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                background: `${ACCENT}14`, border: `1px solid ${ACCENT}30`,
                borderRadius: 9999, padding: "6px 16px",
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
                <span style={{ color: ACCENT, fontSize: 12, fontWeight: 700, letterSpacing: "0.8px", textTransform: "uppercase" }}>
                  Don't Miss Out
                </span>
              </div>
              <div style={{ flex: 1, height: 1, background: BORDER }} />
            </div>

            <h2 style={{ fontSize: "clamp(24px,3vw,34px)", fontWeight: 900, color: TEXT_PRIMARY, margin: "0 0 6px", letterSpacing: "-0.5px" }}>
              Upcoming Events
            </h2>
            <p style={{ color: TEXT_SECONDARY, fontSize: 14, margin: "0 0 28px" }}>
              Webinars, conferences, and workshops — come meet the team.
            </p>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 18,
            }}>
              {events.map(ev => (
                <EventCard
                  key={ev._id}
                  event={ev}
                  darkMode={darkMode}
                  accent={ACCENT}
                  accentHover={ACCENT_HOVER}
                  bgCard={BG_CARD}
                  border={BORDER}
                  textPrimary={TEXT_PRIMARY}
                  textSecondary={TEXT_SECONDARY}
                  textMuted={TEXT_MUTED}
                  onOpen={() => setEventLightbox(ev)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Past Event Gallery — section label */}
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: `${ACCENT}14`, border: `1px solid ${ACCENT}30`,
            borderRadius: 9999, padding: "6px 16px",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
            <span style={{ color: ACCENT, fontSize: 12, fontWeight: 700, letterSpacing: "0.8px", textTransform: "uppercase" }}>
              Memory Lane
            </span>
          </div>
          <div style={{ flex: 1, height: 1, background: BORDER }} />
        </div>
        <h2 style={{ fontSize: "clamp(24px,3vw,34px)", fontWeight: 900, color: TEXT_PRIMARY, margin: "16px 0 6px", letterSpacing: "-0.5px" }}>
          Past Event Gallery
        </h2>
        <p style={{ color: TEXT_SECONDARY, fontSize: 14, margin: 0 }}>
          A look back at the conferences, workshops, and milestones we've shared.
        </p>
      </div>

      {/* Category Pills */}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", padding: "0 24px 36px" }}>
        {cats.map(c => (
          <button
            key={c}
            onClick={() => setActive(c)}
            style={{
              padding: "7px 18px",
              borderRadius: 9999,
              border: active === c ? "none" : `1px solid ${BORDER}`,
              background: active === c ? ACCENT : "transparent",
              color: active === c ? "#000" : TEXT_SECONDARY,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: active === c ? 700 : 400,
              fontFamily: SPOTIFY_FONT,
              transition: "all 0.15s ease",
            }}
            onMouseEnter={e => {
              if (active !== c) {
                e.currentTarget.style.background = darkMode ? "#2A2A2A" : "#EBEBEB";
                e.currentTarget.style.color = TEXT_PRIMARY;
              }
            }}
            onMouseLeave={e => {
              if (active !== c) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = TEXT_SECONDARY;
              }
            }}
          >{c}</button>
        ))}
      </div>

      {/* Pinterest / Masonry Grid */}
      <div
        ref={containerRef}
        style={{ maxWidth: 1400, margin: "0 auto", padding: "0 20px 60px" }}
      >
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: TEXT_MUTED, fontSize: 15 }}>
            No gallery items found.
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 16,
            alignItems: "start",
          }}>
            {columns.map((col, colIdx) => (
              <div key={colIdx} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {col.map(({ item, height }) => (
                  <PinCard
                    key={item._id}
                    item={item}
                    height={height}
                    darkMode={darkMode}
                    accent={ACCENT}
                    bgCard={BG_CARD}
                    border={BORDER}
                    textPrimary={TEXT_PRIMARY}
                    textSecondary={TEXT_SECONDARY}
                    onOpen={() => setLightbox(item)}
                  />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <LightboxModal
          item={lightbox}
          darkMode={darkMode}
          accent={ACCENT}
          bgElevated={darkMode ? BG_ELEVATED_DARK : BG_CARD_LIGHT}
          border={BORDER}
          textPrimary={TEXT_PRIMARY}
          textSecondary={TEXT_SECONDARY}
          onClose={() => setLightbox(null)}
        />
      )}

      {/* Event detail lightbox */}
      {eventLightbox && (
        <EventLightboxModal
          event={eventLightbox}
          darkMode={darkMode}
          accent={ACCENT}
          accentHover={ACCENT_HOVER}
          bgElevated={darkMode ? BG_ELEVATED_DARK : BG_CARD_LIGHT}
          border={BORDER}
          textPrimary={TEXT_PRIMARY}
          textSecondary={TEXT_SECONDARY}
          onClose={() => setEventLightbox(null)}
        />
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// Pin Card Component
function PinCard({ item, height, darkMode, accent, bgCard, border, textPrimary, textSecondary, onOpen }) {
  const [hovered, setHovered] = useState(false);
  const hasImage = isImage(item.img);

  return (
    <div
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 16,
        overflow: "hidden",
        cursor: "zoom-in",
        background: hasImage ? (darkMode ? "#0A0A0A" : "#F0F0F0") : (item.bg || accent),
        border: `1px solid ${border}`,
        height: height,
        position: "relative",
        transition: "transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered
          ? (darkMode ? "0 16px 40px rgba(0,0,0,0.6)" : "0 16px 40px rgba(0,0,0,0.12)")
          : "none",
        animation: "fadeUp 0.4s ease both",
      }}
    >
      {hasImage ? (
        <>
          <img
            src={item.img}
            alt={item.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              transition: "transform 0.4s ease",
              transform: hovered ? "scale(1.04)" : "scale(1)",
            }}
          />
          {/* Gradient overlay */}
          <div style={{
            position: "absolute",
            inset: 0,
            background: hovered
              ? "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.25) 55%, transparent 100%)"
              : "linear-gradient(to top, rgba(0,0,0,0.60) 0%, rgba(0,0,0,0.08) 50%, transparent 100%)",
            transition: "background 0.3s ease",
          }} />
          {/* Text */}
          <div style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "14px 16px",
            transform: hovered ? "translateY(0)" : "translateY(3px)",
            transition: "transform 0.3s ease",
          }}>
            <p style={{
              fontSize: 14,
              fontWeight: 700,
              color: "#fff",
              margin: "0 0 6px",
              lineHeight: 1.3,
            }}>
              {item.title}
            </p>
            <span style={{
              display: "inline-block",
              fontSize: 11,
              fontWeight: 600,
              color: "rgba(255,255,255,0.85)",
              background: "rgba(255,255,255,0.15)",
              padding: "2px 10px",
              borderRadius: 9999,
              border: "1px solid rgba(255,255,255,0.2)",
            }}>
              {item.category}
            </span>
          </div>
          {/* View badge on hover */}
          {hovered && (
            <div style={{
              position: "absolute",
              top: 12,
              right: 12,
              animation: "fadeIn 0.15s ease",
            }}>
              <span style={{
                background: accent,
                color: "#000",
                fontWeight: 700,
                fontSize: 12,
                padding: "6px 14px",
                borderRadius: 9999,
                display: "inline-block",
              }}>
                View
              </span>
            </div>
          )}
        </>
      ) : (
        /* Emoji fallback */
        <>
          <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            padding: 20,
          }}>
            <span style={{ fontSize: Math.min(height * 0.22, 64) }}>{item.emoji || "🖼️"}</span>
            <p style={{
              fontSize: 15,
              fontWeight: 800,
              color: "#fff",
              margin: 0,
              textAlign: "center",
              lineHeight: 1.3,
            }}>
              {item.title}
            </p>
            <span style={{
              fontSize: 11,
              fontWeight: 600,
              color: "rgba(255,255,255,0.8)",
              background: "rgba(0,0,0,0.2)",
              padding: "3px 10px",
              borderRadius: 9999,
            }}>
              {item.category}
            </span>
          </div>
          {hovered && (
            <div style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.15)",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "flex-end",
              padding: 12,
              animation: "fadeIn 0.15s ease",
            }}>
              <span style={{
                background: accent,
                color: "#000",
                fontWeight: 700,
                fontSize: 12,
                padding: "6px 14px",
                borderRadius: 9999,
                display: "inline-block",
              }}>
                View
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Lightbox Modal Component
function LightboxModal({ item, darkMode, accent, bgElevated, border, textPrimary, textSecondary, onClose }) {
  const hasImage = isImage(item.img);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.88)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        zIndex: 1000,
        animation: "fadeIn 0.2s ease",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: bgElevated,
          borderRadius: 20,
          maxWidth: 680,
          width: "100%",
          maxHeight: "90vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          border: `1px solid ${border}`,
          animation: "fadeUp 0.25s cubic-bezier(0.34,1.2,0.64,1) both",
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "rgba(0,0,0,0.55)",
            border: "none",
            color: "#fff",
            fontSize: 16,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
          }}
        >✕</button>

        {/* Hero image or emoji */}
        {hasImage ? (
          <div style={{ width: "100%", height: 340, overflow: "hidden", flexShrink: 0 }}>
            <img
              src={item.img}
              alt={item.title}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        ) : (
          <div style={{
            width: "100%",
            height: 200,
            background: item.bg || accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 80,
            flexShrink: 0,
          }}>
            {item.emoji || "🖼️"}
          </div>
        )}

        {/* Content */}
        <div style={{ padding: "24px 28px 28px", overflowY: "auto" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
            <h2 style={{
              fontSize: 22,
              fontWeight: 900,
              color: textPrimary,
              margin: 0,
              lineHeight: 1.25,
              letterSpacing: "-0.3px",
            }}>
              {item.title}
            </h2>
            <span style={{
              flexShrink: 0,
              fontSize: 11,
              fontWeight: 700,
              color: accent,
              background: `${accent}18`,
              border: `1px solid ${accent}35`,
              padding: "4px 12px",
              borderRadius: 9999,
              letterSpacing: "0.3px",
              marginTop: 4,
            }}>
              {item.category}
            </span>
          </div>
          <p style={{ color: textSecondary, fontSize: 14, lineHeight: 1.75, margin: 0 }}>
            {item.description || "Explore our work in this category"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Event Card Component
// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// Event Card Component (Updated with Image Support)
// ─────────────────────────────────────────────────────────────────────────────
function formatEventDate(dateStr) {
  try {
    const d = new Date(dateStr + "T00:00:00");
    const month = d.toLocaleString("en-US", { month: "short" }).toUpperCase();
    const day = d.getDate();
    return { month, day };
  } catch {
    return { month: "—", day: "—" };
  }
}

function EventCard({ event, darkMode, accent, accentHover, bgCard, border, textPrimary, textSecondary, textMuted, onOpen }) {
  const [hovered, setHovered] = useState(false);
  const { month, day } = formatEventDate(event.date);
  const hasImage = isImage(event.img);

  const typeColors = {
    Webinar:     "#3B82F6",
    Conference:  "#A855F7",
    Workshop:    "#F59E0B",
    Roundtable:  "#EC4899",
  };
  const typeColor = typeColors[event.type] || accent;

  return (
    <div
      onClick={onOpen}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: bgCard,
        border: `1px solid ${hovered ? accent + "50" : border}`,
        borderRadius: 16,
        overflow: "hidden", // Added to clip image corners
        cursor: "pointer",
        position: "relative",
        transition: "all 0.25s cubic-bezier(0.34,1.2,0.64,1)",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered
          ? (darkMode ? "0 16px 36px rgba(0,0,0,0.5)" : "0 16px 36px rgba(0,0,0,0.1)")
          : "none",
        display: "flex", flexDirection: "column", // Changed to column to stack image on top
      }}
    >
      {/* Event Image or Emoji Fallback */}
      {hasImage ? (
        <div style={{ width: "100%", height: 160, overflow: "hidden", position: "relative" }}>
          <img
            src={event.img}
            alt={event.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.4s ease",
              transform: hovered ? "scale(1.05)" : "scale(1)",
            }}
          />
        </div>
      ) : (
        <div style={{
          width: "100%", height: 160,
          background: `${typeColor}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 48,
        }}>
          {event.emoji || "📅"}
        </div>
      )}

      {/* Inner Content Wrapper */}
      <div style={{ padding: 20, display: "flex", gap: 16, flex: 1 }}>
        {/* Date block */}
        <div style={{
          flexShrink: 0, width: 56, height: 56, borderRadius: 12,
          background: `${typeColor}15`, border: `1px solid ${typeColor}30`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{ fontSize: 10, fontWeight: 800, color: typeColor, letterSpacing: "0.5px" }}>{month}</div>
          <div style={{ fontSize: 20, fontWeight: 900, color: textPrimary, lineHeight: 1 }}>{day}</div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
            <span style={{
              fontSize: 10, fontWeight: 700, color: typeColor,
              background: `${typeColor}15`, padding: "2px 9px", borderRadius: 9999,
              letterSpacing: "0.4px", textTransform: "uppercase",
            }}>
              {event.type}
            </span>
            {event.featured && (
              <span style={{ fontSize: 10, fontWeight: 700, color: accent }}>★ Featured</span>
            )}
          </div>

          <h3 style={{ fontSize: 15, fontWeight: 800, color: textPrimary, margin: "0 0 6px", lineHeight: 1.3 }}>
            {event.title}
          </h3>

          <div style={{ fontSize: 12, color: textSecondary, display: "flex", flexDirection: "column", gap: 3 }}>
            <span>🕐 {event.time}</span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📍 {event.location}</span>
          </div>

          {event.spotsLeft != null && (
            <div style={{ marginTop: 10, fontSize: 11, fontWeight: 700, color: event.spotsLeft <= 10 ? "#EF4444" : textMuted }}>
              {event.spotsLeft <= 10 ? `🔥 Only ${event.spotsLeft} spots left` : `${event.spotsLeft} spots available`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Event Lightbox Modal Component (Updated with Image Support)
// ─────────────────────────────────────────────────────────────────────────────
function EventLightboxModal({ event, darkMode, accent, accentHover, bgElevated, border, textPrimary, textSecondary, onClose }) {
  const { month, day } = formatEventDate(event.date);
  const weekday = (() => {
    try { return new Date(event.date + "T00:00:00").toLocaleString("en-US", { weekday: "long" }); }
    catch { return ""; }
  })();
  const hasImage = isImage(event.img);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, zIndex: 1000, animation: "fadeIn 0.2s ease",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: bgElevated, borderRadius: 20, maxWidth: 480, width: "100%",
          maxHeight: "90vh", overflow: "hidden", position: "relative",
          border: `1px solid ${border}`,
          animation: "fadeUp 0.25s cubic-bezier(0.34,1.2,0.64,1) both",
          display: "flex", flexDirection: "column",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: 14, right: 14, width: 34, height: 34, borderRadius: "50%",
            background: "rgba(0,0,0,0.55)", border: "none",
            color: "#fff", fontSize: 16, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 10,
          }}
        >✕</button>

        {/* Hero Image or Emoji Fallback */}
        {hasImage ? (
          <div style={{ width: "100%", height: 240, overflow: "hidden", flexShrink: 0 }}>
            <img
              src={event.img}
              alt={event.title}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          </div>
        ) : (
          <div style={{
            width: "100%", height: 160,
            background: `${accent}15`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 64, flexShrink: 0,
          }}>
            {event.emoji || "📅"}
          </div>
        )}

        {/* Content */}
        <div style={{ padding: "24px 28px 28px", overflowY: "auto", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
            <div style={{
              flexShrink: 0, width: 64, height: 64, borderRadius: 14,
              background: `${accent}15`, border: `1px solid ${accent}30`,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: accent, letterSpacing: "0.5px" }}>{month}</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: textPrimary, lineHeight: 1 }}>{day}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: textSecondary, fontWeight: 600 }}>{weekday}</div>
              <span style={{
                fontSize: 11, fontWeight: 700, color: accent,
                background: `${accent}15`, padding: "3px 10px", borderRadius: 9999,
                letterSpacing: "0.4px", textTransform: "uppercase", marginTop: 4, display: "inline-block",
              }}>
                {event.type}
              </span>
            </div>
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 900, color: textPrimary, margin: "0 0 16px", lineHeight: 1.25, letterSpacing: "-0.3px" }}>
            {event.title}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            <div style={{ display: "flex", gap: 10, fontSize: 14, color: textSecondary }}>
              <span style={{ flexShrink: 0 }}>🕐</span> <span>{event.time}</span>
            </div>
            <div style={{ display: "flex", gap: 10, fontSize: 14, color: textSecondary }}>
              <span style={{ flexShrink: 0 }}>📍</span> <span>{event.location}</span>
            </div>
            {event.spotsLeft != null && (
              <div style={{ display: "flex", gap: 10, fontSize: 14, color: event.spotsLeft <= 10 ? "#EF4444" : textSecondary, fontWeight: 700 }}>
                <span style={{ flexShrink: 0 }}>🎟️</span> <span>{event.spotsLeft} spots remaining</span>
              </div>
            )}
          </div>

          <p style={{ color: textSecondary, fontSize: 14, lineHeight: 1.75, margin: "0 0 24px" }}>
            {event.description}
          </p>

          <button
            style={{
              width: "100%", padding: "13px", borderRadius: 9999, border: "none",
              background: accent, color: "#000", fontSize: 14, fontWeight: 700,
              cursor: "pointer", transition: "background 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = accentHover}
            onMouseLeave={e => e.currentTarget.style.background = accent}
            onClick={() => alert("Thanks for your interest! Registration flow coming soon — for now, please reach out via the Contact page.")}
          >
            Reserve My Spot →
          </button>
        </div>
      </div>
    </div>
  );
}

