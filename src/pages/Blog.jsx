// BlogPage.jsx — updated to render cover images instead of emojis
import { useState, useEffect } from "react";

// Helper: is this value a real image (base64 data URL or HTTP URL)?
function isImage(val) {
  return val && (
    val.startsWith("data:image") ||
    val.startsWith("http://") ||
    val.startsWith("https://") ||
    val.startsWith("/")
  );
}

export default function BlogPage({ darkMode }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [selected, setSelected] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/blogs");
        const result = await response.json();
        if (result.success) {
          setBlogs(result.data || []);
        } else {
          setBlogs([]);
        }
      } catch (error) {
        console.error("Error fetching blogs:", error);
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const cats = ["All", ...new Set(blogs.map(b => b.tag))];

  const filtered = blogs.filter(b =>
    (cat === "All" || b.tag === cat) &&
    (b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.excerpt.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "60vh",
        color: TEXT_SECONDARY,
        background: surface
      }}>
        Loading blogs...
      </div>
    );
  }

  return (
    <div style={{ color: TEXT_PRIMARY, background: surface, minHeight: "100vh", padding: "20px", fontFamily: SPOTIFY_FONT }}>

      {/* Hero Section */}
      <section style={{ padding: "80px 24px 60px", textAlign: "center", background: surface }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 9999, padding: "6px 14px", marginBottom: 16 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
          <span style={{ color: ACCENT, fontSize: 13, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>Blog & Articles</span>
        </div>
        <h1 style={{ fontSize: 54, fontWeight: 900, letterSpacing: "-1px", margin: "16px 0 16px" }}>
          AI Insights & <span style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Knowledge</span>
        </h1>
        <p style={{ color: TEXT_SECONDARY, fontSize: 17, maxWidth: 520, margin: "0 auto", lineHeight: 1.7 }}>Stay updated with our latest insights and industry trends</p>
      </section>

      {/* Search and Filter Section */}
      <div style={{ maxWidth: 1200, margin: "40px auto", padding: "0 20px" }}>
        <div style={{ display: "flex", gap: 20, marginBottom: 30, flexWrap: "wrap" }}>
          <div style={{ flex: 1, position: "relative" }}>
            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 20px 12px 40px",
                borderRadius: 9999,
                border: `1px solid ${BORDER}`,
                background: darkMode ? BG_ELEVATED_DARK : BG_ELEVATED_LIGHT,
                color: TEXT_PRIMARY,
                fontSize: 14,
                outline: "none",
                boxSizing: "border-box",
              }}
            />
            <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: TEXT_SECONDARY }}>🔍</span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {cats.map(c => (
              <button
                key={c}
                onClick={() => setCat(c)}
                style={{
                  padding: "8px 16px",
                  borderRadius: 9999,
                  border: "none",
                  background: cat === c ? ACCENT : (darkMode ? BG_ELEVATED_DARK : BG_ELEVATED_LIGHT),
                  color: cat === c ? "#000" : TEXT_PRIMARY,
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: cat === c ? 700 : 500,
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Blog Posts Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 24 }}>
          {filtered.map((blog, index) => (
            <div
              key={blog._id || index}
              onClick={() => setSelected(blog)}
              style={{
                ...card,
                borderRadius: 16,
                overflow: "hidden",
                cursor: "pointer",
                transition: "transform 0.2s, box-shadow 0.2s",
                display: "flex",
                flexDirection: "column",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.15)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              {/* ✅ Cover image or emoji fallback */}
              {isImage(blog.img) ? (
                <div style={{ width: "100%", height: 180, overflow: "hidden", flexShrink: 0 }}>
                  <img
                    src={blog.img}
                    alt={blog.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>
              ) : (
                <div style={{
                  width: "100%",
                  height: 120,
                  background: darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 48,
                  flexShrink: 0,
                }}>
                  {blog.img || "📝"}
                </div>
              )}

              {/* Card body */}
              <div style={{ padding: 24, display: "flex", flexDirection: "column", flex: 1 }}>
                <span style={{ fontSize: 11, color: ACCENT, background: `${ACCENT}15`, padding: "4px 10px", borderRadius: 9999, fontWeight: 700, alignSelf: "flex-start", marginBottom: 12 }}>
                  {blog.tag}
                </span>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT_PRIMARY, margin: "0 0 8px" }}>{blog.title}</h3>
                <p style={{ color: TEXT_SECONDARY, fontSize: 14, lineHeight: 1.6, marginBottom: 16, flex: 1 }}>{blog.excerpt}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: TEXT_SECONDARY }}>
                  <span>By {blog.author}</span>
                  <span>{blog.readTime}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: TEXT_SECONDARY, fontSize: 15 }}>
            No articles found.
          </div>
        )}
      </div>

      {/* Blog Detail Modal */}
      {selected && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            zIndex: 1000,
          }}
          onClick={() => setSelected(null)}
        >
          <div
            style={{
              background: darkMode ? BG_ELEVATED_DARK : BG_ELEVATED_LIGHT,
              border: `1px solid ${BORDER}`,
              borderRadius: 16,
              width: "100%",
              maxWidth: 700,
              maxHeight: "90vh",
              overflowY: "auto",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* ✅ Modal cover image (full-bleed at top) */}
            {isImage(selected.img) ? (
              <div style={{ width: "100%", height: 260, overflow: "hidden", flexShrink: 0 }}>
                <img
                  src={selected.img}
                  alt={selected.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
            ) : selected.img ? (
              <div style={{
                width: "100%",
                height: 120,
                background: darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 56,
                flexShrink: 0,
              }}>
                {selected.img}
              </div>
            ) : null}

            {/* Modal content */}
            <div style={{ padding: 32, overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: TEXT_PRIMARY, margin: 0, flex: 1, paddingRight: 16 }}>{selected.title}</h2>
                <button
                  onClick={() => setSelected(null)}
                  style={{
                    background: darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER,
                    border: "none",
                    color: TEXT_SECONDARY,
                    fontSize: 18,
                    cursor: "pointer",
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 24, fontSize: 13, color: TEXT_SECONDARY, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ color: ACCENT, background: `${ACCENT}15`, padding: "3px 10px", borderRadius: 9999, fontWeight: 700, fontSize: 11 }}>{selected.tag}</span>
                <span>By {selected.author}</span>
                <span>•</span>
                <span>{selected.readTime}</span>
                <span>•</span>
                <span>{new Date(selected.createdAt).toLocaleDateString()}</span>
              </div>

              <div style={{ lineHeight: 1.8, color: TEXT_SECONDARY, fontSize: 15, whiteSpace: "pre-wrap" }}>
                {selected.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}