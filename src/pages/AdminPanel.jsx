///////////////////////////////////////////////////
// src/pages/admin/AdminPanel.jsx
// ─────────────────────────────────────────────────────────────────────────────
//  🎵 Spotify Design System - Admin Panel
//  🔐 Requires authentication - No auto-login
//  🔄 Real backend API + mock fallback for seed/login
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback } from "react";

// ── Spotify Design Tokens ─────────────────────────────────────────────────────
const S = {
  GREEN:      "#1DB954",
  GREEN_H:    "#1ED760",
  GREEN_DIM:  "#158a3e",
  BG:         "#121212",
  BG2:        "#181818",
  BG3:        "#282828",
  BG4:        "#3E3E3E",
  WHITE:      "#FFFFFF",
  TEXT1:      "#FFFFFF",
  TEXT2:      "#B3B3B3",
  TEXT3:      "#6A6A6A",
  BORDER:     "#333333",
  RED:        "#E91E63",
  YELLOW:     "#F59E0B",
  BLUE:       "#2D68C4",
  FONT:       "'Circular Std','Inter',system-ui,-apple-system,sans-serif",
};

// ── Mock API (used only for login + seed) ─────────────────────────────────────
async function mockApi(endpoint, options = {}) {
  await new Promise(res => setTimeout(res, 250));
  const method = options.method || "GET";
  const body   = options.body ? JSON.parse(options.body) : {};
  const clean  = endpoint.replace("/api/admin/", "");
  const [collection] = clean.split("/");

  if (collection === "login" && method === "POST") {
    return {
      token: "admin-token-" + Date.now(),
      admin: { name: "Admin User", email: body.email, role: "admin" }
    };
  }
  if (collection === "seed" && method === "POST") {
    return { message: "✅ Demo data seeded successfully" };
  }
  throw new Error("Route not mocked");
}

// ── Helper: is a value a real image (base64 or URL)? ─────────────────────────
function isImage(val) {
  return (
    val &&
    (val.startsWith("data:image") ||
      val.startsWith("http://") ||
      val.startsWith("https://") ||
      val.startsWith("/"))
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared UI Components
// ─────────────────────────────────────────────────────────────────────────────

const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, style = {}, type = "button" }) => {
  const sizes  = { sm: "8px 16px", md: "10px 20px", lg: "14px 28px" };
  const styles = {
    primary:   { background: S.GREEN,        color: "#000", border: "none" },
    secondary: { background: S.BG3,          color: S.TEXT1, border: `1px solid ${S.BORDER}` },
    danger:    { background: "transparent",  color: S.RED,  border: `1px solid ${S.RED}` },
    ghost:     { background: "transparent",  color: S.TEXT2, border: "none" },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: sizes[size], borderRadius: 9999,
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: 13, fontWeight: 700, fontFamily: S.FONT,
        transition: "all .15s", opacity: disabled ? .5 : 1,
        letterSpacing: ".3px", ...styles[variant], ...style
      }}
      onMouseEnter={e => {
        if (!disabled && variant === "primary") e.currentTarget.style.background = S.GREEN_H;
        if (!disabled && variant === "danger")  e.currentTarget.style.background = `${S.RED}15`;
      }}
      onMouseLeave={e => {
        if (!disabled && variant === "primary") e.currentTarget.style.background = S.GREEN;
        if (!disabled && variant === "danger")  e.currentTarget.style.background = "transparent";
      }}
    >{children}</button>
  );
};

// ── Image Upload Input ────────────────────────────────────────────────────────
const ImageUploadInput = ({ label, value, onChange, error, required }) => {
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      // FIX: call onChange with the base64 result directly
      onChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onChange("");
  };

  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          display: "block", fontSize: 12, fontWeight: 700,
          color: S.TEXT2, marginBottom: 6, letterSpacing: ".5px", textTransform: "uppercase"
        }}>
          {label}{required && <span style={{ color: S.RED }}> *</span>}
        </label>
      )}
      <label
        style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "12px 14px", borderRadius: 10,
          border: `2px dashed ${error ? S.RED : value ? S.GREEN : S.BORDER}`,
          background: S.BG3, cursor: "pointer",
          transition: "border-color .2s, background .2s", position: "relative",
        }}
        onMouseEnter={e => {
          if (!value) e.currentTarget.style.borderColor = S.GREEN;
          e.currentTarget.style.background = S.BG4;
        }}
        onMouseLeave={e => {
          if (!value) e.currentTarget.style.borderColor = error ? S.RED : S.BORDER;
          e.currentTarget.style.background = S.BG3;
        }}
      >
        <input
          type="file"
          accept="image/png, image/jpeg, image/gif, image/webp"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        {value && isImage(value) ? (
          <>
            <img
              src={value}
              alt="Preview"
              style={{
                width: 72, height: 72, borderRadius: 8,
                objectFit: "cover", flexShrink: 0, border: `1px solid ${S.BORDER}`,
              }}
            />
            <div style={{ flex: 1 }}>
              <p style={{ color: S.GREEN, fontSize: 13, fontWeight: 700, margin: "0 0 4px" }}>✓ Image selected</p>
              <p style={{ color: S.TEXT3, fontSize: 11, margin: 0 }}>Click anywhere to change image</p>
            </div>
            <button
              onClick={handleRemove}
              style={{
                background: `${S.RED}20`, border: `1px solid ${S.RED}40`,
                color: S.RED, borderRadius: 6, padding: "4px 10px",
                fontSize: 11, fontWeight: 700, cursor: "pointer", flexShrink: 0,
              }}
            >Remove</button>
          </>
        ) : (
          <>
            <div style={{
              width: 72, height: 72, borderRadius: 8, background: S.BG4,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 28, flexShrink: 0,
            }}>🖼️</div>
            <div>
              <p style={{ color: S.TEXT1, fontSize: 14, fontWeight: 600, margin: "0 0 4px" }}>Upload cover image</p>
              <p style={{ color: S.TEXT3, fontSize: 12, margin: "0 0 2px" }}>PNG, JPG, GIF, WEBP</p>
              <p style={{ color: S.TEXT3, fontSize: 11, margin: 0 }}>Max file size: 5MB</p>
            </div>
          </>
        )}
      </label>
      {error && <p style={{ color: S.RED, fontSize: 12, marginTop: 4 }}>⚠ {error}</p>}
    </div>
  );
};

// ── Generic Input ─────────────────────────────────────────────────────────────
const Input = ({ label, value, onChange, placeholder, type = "text", as, options, error, required }) => (
  <div style={{ marginBottom: 16 }}>
    {label && (
      <label style={{
        display: "block", fontSize: 12, fontWeight: 700, color: S.TEXT2,
        marginBottom: 6, letterSpacing: ".5px", textTransform: "uppercase"
      }}>
        {label}{required && <span style={{ color: S.RED }}> *</span>}
      </label>
    )}
    {as === "textarea" ? (
      <textarea
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={4}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 8,
          border: `1px solid ${error ? S.RED : S.BORDER}`,
          background: S.BG3, color: S.TEXT1, fontSize: 14, outline: "none",
          resize: "vertical", boxSizing: "border-box", fontFamily: S.FONT
        }}
      />
    ) : as === "select" ? (
      <select
        value={value} onChange={e => onChange(e.target.value)}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 8,
          border: `1px solid ${error ? S.RED : S.BORDER}`,
          background: S.BG3, color: S.TEXT1, fontSize: 14,
          outline: "none", boxSizing: "border-box"
        }}
      >
        <option value="">Select…</option>
        {(options || []).map(o => typeof o === 'object' ? <option key={String(o.value)} value={o.value}>{o.label}</option> : <option key={o} value={o}>{o}</option>)}
      </select>
    ) : (
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 8,
          border: `1px solid ${error ? S.RED : S.BORDER}`,
          background: S.BG3, color: S.TEXT1, fontSize: 14,
          outline: "none", boxSizing: "border-box"
        }}
      />
    )}
    {error && <p style={{ color: S.RED, fontSize: 12, marginTop: 4 }}>⚠ {error}</p>}
  </div>
);

const Badge = ({ status }) => {
  const map = { New: [S.GREEN, S.BG], Read: [S.YELLOW, S.BG], Replied: [S.BLUE, S.WHITE], Closed: [S.TEXT3, S.BG] };
  const [bg] = map[status] || [S.BG3];
  return (
    <span style={{
      padding: "3px 10px", borderRadius: 9999, fontSize: 11, fontWeight: 700,
      background: `${bg}25`, color: bg, border: `1px solid ${bg}40`
    }}>{status}</span>
  );
};

const Modal = ({ title, onClose, children }) => (
  <div
    style={{
      position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,.8)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24
    }}
    onClick={onClose}
  >
    <div
      style={{
        background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 16,
        padding: 32, width: "100%", maxWidth: 560, maxHeight: "90vh",
        overflowY: "auto", boxShadow: "0 32px 80px rgba(0,0,0,.8)"
      }}
      onClick={e => e.stopPropagation()}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h3 style={{ fontSize: 20, fontWeight: 800, color: S.TEXT1, margin: 0 }}>{title}</h3>
        <button
          onClick={onClose}
          style={{
            background: S.BG3, border: "none", color: S.TEXT2, cursor: "pointer",
            fontSize: 18, width: 32, height: 32, borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}
        >✕</button>
      </div>
      {children}
    </div>
  </div>
);

const Toast = ({ msg, type }) => (
  msg ? (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 10000,
      padding: "12px 20px", borderRadius: 10,
      background: type === "success" ? S.GREEN : S.RED,
      color: type === "success" ? "#000" : "#fff",
      fontWeight: 700, fontSize: 14,
      boxShadow: "0 8px 24px rgba(0,0,0,.4)", animation: "fadeIn .3s"
    }}>
      {type === "success" ? "✓ " : "✕ "}{msg}
    </div>
  ) : null
);

const EmptyState = ({ icon, msg }) => (
  <div style={{ textAlign: "center", padding: "60px 0", color: S.TEXT3 }}>
    <div style={{ fontSize: 48, marginBottom: 12 }}>{icon}</div>
    <p style={{ fontSize: 15 }}>{msg}</p>
  </div>
);

const Confirm = ({ msg, onConfirm, onCancel }) => (
  <div style={{
    position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,.8)",
    display: "flex", alignItems: "center", justifyContent: "center"
  }}>
    <div style={{
      background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 16,
      padding: 32, maxWidth: 400, textAlign: "center"
    }}>
      <div style={{ fontSize: 40, marginBottom: 16 }}>⚠️</div>
      <p style={{ color: S.TEXT1, fontSize: 16, marginBottom: 24 }}>{msg}</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        <Btn variant="danger" onClick={onConfirm}>Delete</Btn>
      </div>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [email,   setEmail]   = useState("");
  const [pass,    setPass]    = useState("");
  const [err,     setErr]     = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const handleLogin = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const VALID_EMAIL = "admin@ai-solution.com";
      const VALID_PASS  = "Admin@123";
      if (email.trim().toLowerCase() === VALID_EMAIL && pass === VALID_PASS) {
        const data = await mockApi("/api/admin/login", {
          method: "POST",
          body: JSON.stringify({ email, password: pass })
        });
        localStorage.setItem("admin_token", data.token);
        localStorage.setItem("admin_user", JSON.stringify(data.admin));
        onLogin(data.admin);
      } else {
        setErr("Invalid email or password");
        setLoading(false);
      }
    } catch (e) {
      setErr(e.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: S.BG,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: S.FONT, WebkitFontSmoothing: "antialiased"
    }}>
      <div style={{
        position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: 600, height: 600, borderRadius: "50%",
        background: `radial-gradient(circle, ${S.GREEN}08, transparent 70%)`,
        pointerEvents: "none"
      }} />
      <div style={{ width: "100%", maxWidth: 420, padding: 24, position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: `linear-gradient(135deg,${S.GREEN},${S.GREEN_H})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, margin: "0 auto 16px", boxShadow: `0 8px 32px ${S.GREEN}40`
          }}>⚡</div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: S.TEXT1, margin: "0 0 4px", letterSpacing: "-0.5px" }}>AI-Solution</h1>
          <p style={{ color: S.TEXT2, fontSize: 14, fontWeight: 500 }}>Admin Panel</p>
        </div>

        <form onSubmit={handleLogin} style={{
          background: S.BG2, border: `1px solid ${S.BORDER}`,
          borderRadius: 16, padding: 32, boxShadow: "0 24px 64px rgba(0,0,0,.6)"
        }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: S.TEXT1, marginBottom: 4 }}>Welcome back</h2>
          <p style={{ fontSize: 14, color: S.TEXT2, marginBottom: 28 }}>Sign in to your admin dashboard</p>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: S.TEXT2, marginBottom: 6, letterSpacing: ".5px", textTransform: "uppercase" }}>Email Address</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="admin@ai-solution.com"
              style={{
                width: "100%", padding: "12px 16px", borderRadius: 10,
                border: `1px solid ${err ? S.RED : S.BORDER}`,
                background: S.BG3, color: S.TEXT1, fontSize: 14, outline: "none",
                boxSizing: "border-box", fontFamily: S.FONT
              }}
              onFocus={e => e.target.style.borderColor = S.GREEN}
              onBlur={e  => e.target.style.borderColor = err ? S.RED : S.BORDER}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: S.TEXT2, marginBottom: 6, letterSpacing: ".5px", textTransform: "uppercase" }}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPwd ? "text" : "password"} value={pass}
                onChange={e => setPass(e.target.value)} placeholder="••••••••"
                style={{
                  width: "100%", padding: "12px 48px 12px 16px", borderRadius: 10,
                  border: `1px solid ${err ? S.RED : S.BORDER}`,
                  background: S.BG3, color: S.TEXT1, fontSize: 14, outline: "none",
                  boxSizing: "border-box", fontFamily: S.FONT
                }}
                onFocus={e => e.target.style.borderColor = S.GREEN}
                onBlur={e  => e.target.style.borderColor = err ? S.RED : S.BORDER}
              />
              <button
                type="button" onClick={() => setShowPwd(v => !v)}
                style={{
                  position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", color: S.TEXT3, cursor: "pointer", fontSize: 16
                }}
              >{showPwd ? "🙈" : "👁️"}</button>
            </div>
          </div>

          {err && (
            <div style={{
              background: `${S.RED}15`, border: `1px solid ${S.RED}40`,
              borderRadius: 8, padding: "10px 14px", color: S.RED, fontSize: 13, marginBottom: 16
            }}>⚠ {err}</div>
          )}

          <button
            type="submit" disabled={loading}
            style={{
              width: "100%", padding: "14px", borderRadius: 9999, border: "none",
              background: loading ? S.GREEN_DIM : S.GREEN, color: "#000",
              fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
              transition: "all .2s", fontFamily: S.FONT
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = S.GREEN_H; }}
            onMouseLeave={e => { if (!loading) e.currentTarget.style.background = S.GREEN; }}
          >{loading ? "Signing in…" : "Sign In →"}</button>

      
        </form>

        <p style={{ textAlign: "center", color: S.TEXT3, fontSize: 12, marginTop: 24 }}>© 2024 AI-Solution. All rights reserved.</p>
      </div>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({ refreshKey }) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const load = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/admin/dashboard");
        const r   = await res.json();
        setData(r.success ? r.data : { inquiries: 0, services: 0, projects: 0, blogs: 0, gallery: 0, testimonials: 0, pendingTestimonials: 0, events: 0, recent: [] });
      } catch {
        setData({ inquiries: 0, services: 0, projects: 0, blogs: 0, gallery: 0, testimonials: 0, pendingTestimonials: 0, events: 0, recent: [] });
      } finally { setLoading(false); }
    };
    load();
    const iv = setInterval(load, 30000);
    return () => clearInterval(iv);
  }, [refreshKey]);

  const cards = data ? [
    { icon: "📬", label: "Total Inquiries",  value: data.inquiries,    color: S.GREEN },
    { icon: "⚡", label: "Active Services",  value: data.services,     color: "#F59E0B" },
    { icon: "🚀", label: "Projects",          value: data.projects,     color: "#2D68C4" },
    { icon: "📝", label: "Blog Articles",     value: data.blogs,        color: "#8B5CF6" },
    { icon: "🖼️", label: "Gallery Items",    value: data.gallery,      color: "#EC4899" },
    { icon: "📅", label: "Upcoming Events",  value: data.events,       color: "#22C55E" },
    { icon: "⭐", label: "Testimonials",      value: data.testimonials, color: "#F59E0B", pending: data.pendingTestimonials },
  ] : [];

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", border: `3px solid ${S.BORDER}`, borderTopColor: S.GREEN, margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
        <p style={{ color: S.TEXT2 }}>Loading dashboard…</p>
      </div>
    </div>
  );

  return (
    <div style={{ animation: "fadeIn .4s" }}>
      <h1 style={{ fontSize: 28, fontWeight: 900, color: S.TEXT1, marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: S.TEXT2, marginBottom: 32, fontSize: 15 }}>Overview of your AI-Solution website</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 32 }}>
        {cards.map((c, i) => (
          <div
            key={i}
            style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, padding: 20, transition: "all .2s", cursor: "default" }}
            onMouseEnter={e => { e.currentTarget.style.background = S.BG3; e.currentTarget.style.borderColor = c.color + "60"; }}
            onMouseLeave={e => { e.currentTarget.style.background = S.BG2; e.currentTarget.style.borderColor = S.BORDER; }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <span style={{ fontSize: 24 }}>{c.icon}</span>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {c.pending > 0 && (
                  <span style={{ fontSize: 11, color: "#fff", background: "#E91E63", padding: "3px 8px", borderRadius: 4, fontWeight: 700 }}>
                    {c.pending} pending
                  </span>
                )}
                <span style={{ fontSize: 11, color: c.color, background: `${c.color}15`, padding: "3px 8px", borderRadius: 4, fontWeight: 700 }}>LIVE</span>
              </div>
            </div>
            <div style={{ fontSize: 36, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.value}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: S.TEXT1, marginTop: 6 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {data?.recent?.length > 0 && (
        <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "18px 20px", borderBottom: `1px solid ${S.BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: S.TEXT1, margin: 0 }}>Recent Inquiries</h3>
            <span style={{ fontSize: 12, color: S.TEXT3 }}>Latest 5</span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${S.BORDER}`, background: S.BG3 }}>
                {["Name","Email","Company","Status","Date"].map(h => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: S.TEXT3, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.recent.map((inq, i) => (
                <tr
                  key={i}
                  style={{ borderBottom: i < data.recent.length - 1 ? `1px solid ${S.BORDER}` : "none" }}
                  onMouseEnter={e => e.currentTarget.style.background = S.BG3}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "12px 16px", fontSize: 14, color: S.TEXT1, fontWeight: 600 }}>{inq.name}</td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: S.TEXT2 }}>{inq.email}</td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: S.TEXT2 }}>{inq.companyName || inq.company || "—"}</td>
                  <td style={{ padding: "12px 16px" }}><Badge status={inq.status || "New"} /></td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: S.TEXT3 }}>{new Date(inq.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INQUIRIES
// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// INQUIRIES (Full CRUD)
// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// INQUIRIES (View & Delete Only)
// ─────────────────────────────────────────────────────────────────────────────
function Inquiries() {
  const [data,     setData]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("All");
  const [selected, setSelected] = useState(null); // For viewing details
  const [toast,    setToast]    = useState(null);
  const [confirm,  setConfirm]  = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/admin/inquiries");
      const r   = await res.json();
      setData(r.success ? (r.data || []) : []);
    } catch { setData([]); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/inquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const r = await res.json();
      if (r.success) {
        setData(d => d.map(x => x._id === id ? { ...x, status } : x));
        if (selected?._id === id) setSelected(s => ({ ...s, status }));
        showToast("Status updated");
      } else throw new Error(r.message);
    } catch (e) { showToast(e.message || "Failed to update status", "error"); }
  };

  const deleteInquiry = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/inquiries/${id}`, { method: "DELETE" });
      const r   = await res.json();
      if (r.success) {
        setData(d => d.filter(x => x._id !== id));
        if (selected?._id === id) setSelected(null);
        showToast("Inquiry deleted");
      } else throw new Error(r.message);
    } catch (e) { showToast(e.message || "Failed to delete", "error"); }
    finally { setConfirm(null); }
  };

  const STATUSES = ["All","New","Read","Replied","Closed"];
  const filtered = data.filter(inq => {
    const matchFilter = filter === "All" || inq.status === filter;
    const matchSearch = !search ||
      inq.name?.toLowerCase().includes(search.toLowerCase()) ||
      inq.email?.toLowerCase().includes(search.toLowerCase()) ||
      (inq.companyName || inq.company)?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div style={{ animation: "fadeIn .4s" }}>
      <Toast msg={toast?.msg} type={toast?.type} />
      {confirm && <Confirm msg="Delete this inquiry permanently?" onConfirm={() => deleteInquiry(confirm)} onCancel={() => setConfirm(null)} />}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: S.TEXT1, margin: 0 }}>Inquiries</h1>
          <p style={{ color: S.TEXT2, fontSize: 14, marginTop: 4 }}>Live data from database</p>
        </div>
        <Btn variant="secondary" onClick={load} disabled={loading}>🔄 Refresh</Btn>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: S.TEXT3, fontSize: 14 }}>🔍</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)} placeholder="Search inquiries…"
            style={{ padding: "9px 14px 9px 34px", borderRadius: 9999, border: `1px solid ${S.BORDER}`, background: S.BG2, color: S.TEXT1, fontSize: 13, outline: "none", width: 240 }}
            onFocus={e => e.target.style.borderColor = S.GREEN}
            onBlur={e  => e.target.style.borderColor = S.BORDER}
          />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{ padding: "8px 16px", borderRadius: 9999, border: "none", background: filter === s ? `${S.GREEN}20` : S.BG2, color: filter === s ? S.GREEN : S.TEXT2, cursor: "pointer", fontSize: 13, fontWeight: filter === s ? 700 : 500 }}>{s}</button>
          ))}
        </div>
        <span style={{ marginLeft: "auto", color: S.TEXT3, fontSize: 13 }}>{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: S.TEXT3 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", border: `3px solid ${S.BORDER}`, borderTopColor: S.GREEN, margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
          Loading inquiries…
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon="📬" msg={search || filter !== "All" ? "No matching inquiries" : "No inquiries yet"} />
      ) : (
        <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${S.BORDER}`, background: S.BG3 }}>
                {["Name","Email","Company","Country","Status","Date","Actions"].map(h => (
                  <th key={h} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: S.TEXT3, textTransform: "uppercase", letterSpacing: ".5px", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((inq, i) => (
                <tr
                  key={inq._id}
                  style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${S.BORDER}` : "none", cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = S.BG3}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td onClick={() => setSelected(inq)} style={{ padding: "12px 14px", fontSize: 14, color: S.TEXT1, fontWeight: 600, whiteSpace: "nowrap" }}>{inq.name}</td>
                  <td onClick={() => setSelected(inq)} style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2 }}>{inq.email}</td>
                  <td onClick={() => setSelected(inq)} style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2 }}>{inq.companyName || inq.company || "—"}</td>
                  <td onClick={() => setSelected(inq)} style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2 }}>{inq.country || "—"}</td>
                  <td style={{ padding: "12px 14px" }} onClick={e => e.stopPropagation()}>
                    <select
                      value={inq.status || "New"} onChange={e => updateStatus(inq._id, e.target.value)}
                      style={{ background: S.BG3, border: `1px solid ${S.BORDER}`, borderRadius: 6, color: S.TEXT1, fontSize: 12, padding: "4px 8px", cursor: "pointer" }}
                    >
                      {["New","Read","Replied","Closed"].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: S.TEXT3, whiteSpace: "nowrap" }}>{new Date(inq.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: "12px 14px", textAlign: "right" }} onClick={e => e.stopPropagation()}>
                    <button 
                      onClick={() => setConfirm(inq._id)} 
                      style={{ 
                        background: `${S.RED}10`, border: "none", color: S.RED, cursor: "pointer", 
                        fontSize: 13, fontWeight: 700, padding: "5px 12px", borderRadius: 6 
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = `${S.RED}25`}
                      onMouseLeave={e => e.currentTarget.style.background = `${S.RED}10`}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── View Detail Modal ── */}
      {selected && (
        <Modal title="Inquiry Detail" onClose={() => setSelected(null)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            {[
              ["Name", selected.name],
              ["Email", selected.email],
              ["Phone", selected.phone],
              ["Company", selected.companyName || selected.company],
              ["Country", selected.country],
              ["Job Title", selected.jobTitle]
            ].map(([l, v]) => (
              <div key={l}>
                <p style={{ fontSize: 11, color: S.TEXT3, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 4, fontWeight: 700 }}>{l}</p>
                <p style={{ fontSize: 14, color: S.TEXT1, fontWeight: 500 }}>{v || "—"}</p>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 11, color: S.TEXT3, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 6, fontWeight: 700 }}>Message</p>
            <div style={{ background: S.BG3, borderRadius: 8, padding: 14, fontSize: 14, color: S.TEXT2, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{selected.message || "—"}</div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 13, color: S.TEXT3 }}>Status:</span>
            {["New","Read","Replied","Closed"].map(s => (
              <button
                key={s} onClick={() => updateStatus(selected._id, s)}
                style={{
                  padding: "6px 14px", borderRadius: 9999,
                  border: `1px solid ${selected.status === s ? S.GREEN : S.BORDER}`,
                  background: selected.status === s ? `${S.GREEN}20` : "transparent",
                  color: selected.status === s ? S.GREEN : S.TEXT2,
                  fontSize: 12, fontWeight: 700, cursor: "pointer"
                }}
              >{s}</button>
            ))}
          </div>
          
          {/* Delete button inside the detail modal */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${S.BORDER}`, display: "flex", justifyContent: "flex-end" }}>
             <Btn variant="danger" onClick={() => { setSelected(null); setConfirm(selected._id); }}>
               Delete Inquiry
             </Btn>
          </div>
        </Modal>
      )}
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GENERIC CRUD SECTION
// ─────────────────────────────────────────────────────────────────────────────
function CrudSection({ title, endpoint, fields, renderRow, emptyIcon, defaultForm }) {
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(null);   // null | "add" | item-object
  const [form,    setForm]    = useState(defaultForm);
  const [errors,  setErrors]  = useState({});
  const [saving,  setSaving]  = useState(false);
  const [toast,   setToast]   = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [search,  setSearch]  = useState("");

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(() => {
    setLoading(true);
    fetch(`http://localhost:5000/api/admin/${endpoint}`)
      .then(r => r.json())
      .then(r => setData(r.success ? (r.data || []) : []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [endpoint]);

  useEffect(() => { load(); }, [load]);

  const openAdd  = ()     => { setForm({ ...defaultForm }); setErrors({}); setModal("add"); };
  // FIX: when editing, merge DB item over defaultForm so every key has a
  //      defined value. Crucially, if item.img is undefined (old record),
  //      it falls back to defaultForm.img which is "" — never undefined.
  const openEdit = (item) => {
    const merged = { ...defaultForm };
    Object.keys(item).forEach(k => {
      // Only override if the DB value is not undefined
      if (item[k] !== undefined) merged[k] = item[k];
    });
    setForm(merged);
    setErrors({});
    setModal(item);
  };

  const validate = () => {
    const e = {};
    fields.filter(f => f.required).forEach(f => {
      const val = form[f.key];
      // Works for both plain text (needs .trim()) and base64 strings (just truthy check)
      if (!val || (typeof val === "string" && val.trim() === "")) {
        e[f.key] = `${f.label} is required`;
      }
    });
    return e;
  };

  const save = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setSaving(true);

    try {
      // Build body — copy all form fields then handle special types
      const body = { ...form };

      // Convert comma-separated strings → arrays
      if (typeof body.tech === "string") {
        body.tech = body.tech.split(",").map(t => t.trim()).filter(Boolean);
      }
      if (typeof body.features === "string") {
        body.features = body.features.split(",").map(t => t.trim()).filter(Boolean);
      }

      // FIX: strip any remaining undefined values so JSON.stringify
      //      doesn't produce keys with value null/undefined that could
      //      accidentally overwrite good DB data.
      Object.keys(body).forEach(k => {
        if (body[k] === undefined) body[k] = "";
      });

      const isUpdate = modal !== "add";
      const url      = `http://localhost:5000/api/admin/${endpoint}${isUpdate ? "/" + modal._id : ""}`;
      const method   = isUpdate ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const text = await res.text();
        let msg = `Server error ${res.status}`;
        try { msg = JSON.parse(text).message || msg; } catch {}
        throw new Error(msg);
      }

      const result = await res.json();
      if (!result.success) throw new Error(result.message);

      if (isUpdate) {
        setData(d => d.map(x => x._id === modal._id ? result.data : x));
        showToast(`${title.slice(0, -1)} updated`);
      } else {
        setData(d => [result.data, ...d]);
        showToast(`${title.slice(0, -1)} created`);
      }
      setModal(null);
    } catch (err) {
      showToast(err.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const del = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/${endpoint}/${id}`, { method: "DELETE" });
      const r   = await res.json();
      if (r.success) {
        setData(d => d.filter(x => x._id !== id));
        showToast("Deleted successfully");
      } else throw new Error(r.message);
    } catch (e) { showToast(e.message, "error"); }
    finally { setConfirm(null); }
  };

  const filtered = data.filter(item => {
    const q = search.toLowerCase();
    return !q || item.title?.toLowerCase().includes(q) || item.name?.toLowerCase().includes(q);
  });

  // Render a single form field — handles the special "image" type
  const renderField = (f) => {
    if (f.type === "image") {
      return (
        <ImageUploadInput
          key={f.key}
          label={f.label}
          value={form[f.key] || ""}
          // FIX: ImageUploadInput now calls onChange(base64string) directly
          onChange={(val) => setForm(v => ({ ...v, [f.key]: val }))}
          error={errors[f.key]}
          required={f.required}
        />
      );
    }
    return (
      <Input
        key={f.key}
        label={f.label}
        value={form[f.key] ?? ""}
        onChange={(val) => setForm(v => ({ ...v, [f.key]: val }))}
        placeholder={f.placeholder}
        type={f.type || "text"}
        as={f.as}
        options={f.options}
        error={errors[f.key]}
        required={f.required}
      />
    );
  };

  return (
    <div style={{ animation: "fadeIn .4s" }}>
      <Toast msg={toast?.msg} type={toast?.type} />
      {confirm && (
        <Confirm
          msg={`Delete this ${title.slice(0, -1).toLowerCase()} permanently?`}
          onConfirm={() => del(confirm)}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: S.TEXT1, margin: 0 }}>{title}</h1>
          <p style={{ color: S.TEXT2, fontSize: 14, marginTop: 4 }}>{data.length} total · Manage your {title.toLowerCase()}</p>
        </div>
        <Btn onClick={openAdd}>+ Add New</Btn>
      </div>

      <div style={{ position: "relative", marginBottom: 20 }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: S.TEXT3 }}>🔍</span>
        <input
          value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`}
          style={{ padding: "9px 14px 9px 34px", borderRadius: 9999, border: `1px solid ${S.BORDER}`, background: S.BG2, color: S.TEXT1, fontSize: 13, outline: "none", width: 280 }}
          onFocus={e => e.target.style.borderColor = S.GREEN}
          onBlur={e  => e.target.style.borderColor = S.BORDER}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: S.TEXT3 }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={emptyIcon} msg={`No ${title.toLowerCase()} yet. Click "+ Add New" to create one.`} />
      ) : (
        <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${S.BORDER}`, background: S.BG3 }}>
                {renderRow.headers.map(h => (
                  <th key={h} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: S.TEXT3, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</th>
                ))}
                <th style={{ padding: "11px 14px", textAlign: "right", fontSize: 11, fontWeight: 700, color: S.TEXT3, textTransform: "uppercase", letterSpacing: ".5px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => (
                <tr
                  key={item._id}
                  style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${S.BORDER}` : "none" }}
                  onMouseEnter={e => e.currentTarget.style.background = S.BG3}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  {renderRow.cells(item)}
                  <td style={{ padding: "12px 14px", textAlign: "right", whiteSpace: "nowrap" }}>
                    <button onClick={() => openEdit(item)} style={{ background: `${S.GREEN}15`, border: "none", color: S.GREEN, cursor: "pointer", fontSize: 13, fontWeight: 700, padding: "5px 12px", borderRadius: 6, marginRight: 6 }}>Edit</button>
                    <button onClick={() => setConfirm(item._id)} style={{ background: `${S.RED}10`, border: "none", color: S.RED, cursor: "pointer", fontSize: 13, fontWeight: 700, padding: "5px 12px", borderRadius: 6 }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal !== null && (
        <Modal
          title={modal === "add" ? `Add ${title.slice(0, -1)}` : `Edit ${title.slice(0, -1)}`}
          onClose={() => setModal(null)}
        >
          {fields.map(f => renderField(f))}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : modal === "add" ? "Create" : "Save Changes"}</Btn>
          </div>
        </Modal>
      )}
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION CONFIGS
// ─────────────────────────────────────────────────────────────────────────────

function Services() {
  return (
    <CrudSection
      title="Services"
      endpoint="services"
      emptyIcon="⚡"
      defaultForm={{ img: "", icon: "⚡", title: "", description: "", features: "", color: "#1DB954", active: true, order: 0 }}
      fields={[
        { key: "img",         label: "Service Image",              type: "image" },
        { key: "icon",        label: "Icon Emoji (fallback)",      placeholder: "⚡" },
        { key: "title",       label: "Title",                      placeholder: "AI Chatbot Development",  required: true },
        { key: "description", label: "Description",                placeholder: "Describe this service…", as: "textarea", required: true },
        { key: "features",    label: "Features (comma-separated)", placeholder: "NLP Integration, Multi-platform" },
        { key: "color",       label: "Accent Color",               placeholder: "#1DB954" },
        { key: "order",       label: "Sort Order",                 placeholder: "1", type: "number" },
      ]}
      renderRow={{
        headers: ["Preview","Title","Description","Features","Order","Status"],
        cells: item => [
          <td key="prev" style={{ padding: "12px 14px" }}>
            {isImage(item.img) ? (
              <img src={item.img} alt={item.title} style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", border: `1px solid ${S.BORDER}` }} />
            ) : (
              <div style={{ width: 52, height: 52, borderRadius: 8, background: `${item.color || S.GREEN}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, border: `1px solid ${S.BORDER}` }}>
                {item.icon || "⚡"}
              </div>
            )}
          </td>,
          <td key="title" style={{ padding: "12px 14px", fontSize: 14, color: S.TEXT1, fontWeight: 600 }}>{item.title}</td>,
          <td key="desc"  style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2, maxWidth: 220 }}><div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.description}</div></td>,
          <td key="feat"  style={{ padding: "12px 14px", fontSize: 12, color: S.TEXT3 }}>{item.features?.length || 0} features</td>,
          <td key="ord"   style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2 }}>{item.order}</td>,
          <td key="stat"  style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 9999, background: item.active ? `${S.GREEN}20` : `${S.RED}20`, color: item.active ? S.GREEN : S.RED, fontWeight: 700 }}>{item.active ? "Active" : "Inactive"}</span></td>,
        ]
      }}
    />
  );
}

function Projects() {
  return (
    <CrudSection
      title="Projects"
      endpoint="projects"
      emptyIcon="🚀"
      defaultForm={{ img: "", emoji: "🚀", title: "", description: "", category: "", tech: "", featured: false, active: true }}
      fields={[
        { key: "img",         label: "Project Image",                 type: "image" },
        { key: "emoji",       label: "Emoji (fallback if no image)",  placeholder: "🚀" },
        { key: "title",       label: "Title",                         placeholder: "HealthCare AI Assistant",    required: true },
        { key: "description", label: "Description",                   placeholder: "Project description…",      as: "textarea", required: true },
        { key: "category",    label: "Category",                      placeholder: "Healthcare",                 required: true },
        { key: "tech",        label: "Technologies (comma-separated)", placeholder: "Python, NLP, React, Node.js" },
      ]}
      renderRow={{
        headers: ["Preview","Title","Category","Technologies","Featured","Status"],
        cells: item => [
          <td key="prev" style={{ padding: "12px 14px" }}>
            {isImage(item.img) ? (
              <img src={item.img} alt={item.title} style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", border: `1px solid ${S.BORDER}` }} />
            ) : (
              <div style={{ width: 52, height: 52, borderRadius: 8, background: S.BG3, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, border: `1px solid ${S.BORDER}` }}>
                {item.emoji || "🚀"}
              </div>
            )}
          </td>,
          <td key="tit"  style={{ padding: "12px 14px", fontSize: 14, color: S.TEXT1, fontWeight: 600 }}>{item.title}</td>,
          <td key="cat"  style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, color: S.GREEN, background: `${S.GREEN}15`, padding: "3px 10px", borderRadius: 4, fontWeight: 700 }}>{item.category}</span></td>,
          <td key="tech" style={{ padding: "12px 14px", fontSize: 12, color: S.TEXT3 }}>{(item.tech || []).slice(0,3).join(", ")}{item.tech?.length > 3 ? "…" : ""}</td>,
          <td key="feat" style={{ padding: "12px 14px", fontSize: 16 }}>{item.featured ? "⭐" : "—"}</td>,
          <td key="stat" style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 9999, background: item.active ? `${S.GREEN}20` : `${S.RED}20`, color: item.active ? S.GREEN : S.RED, fontWeight: 700 }}>{item.active ? "Active" : "Hidden"}</span></td>,
        ]
      }}
    />
  );
}

function Blogs() {
  return (
    <CrudSection
      title="Blogs"
      endpoint="blogs"
      emptyIcon="📝"
      defaultForm={{ img: "", title: "", excerpt: "", content: "", tag: "", author: "", readTime: "5 min", published: true }}
      fields={[
        { key: "img",     label: "Cover Image", type: "image",                                                       required: true },
        { key: "title",   label: "Title",        placeholder: "The Future of AI…",                                    required: true },
        { key: "tag",     label: "Category Tag", placeholder: "AI Trends",                                            required: true },
        { key: "author",  label: "Author",        placeholder: "Dr. Sarah Chen",                                      required: true },
        { key: "readTime",label: "Read Time",     placeholder: "5 min" },
        { key: "excerpt", label: "Excerpt",       placeholder: "Short summary…",       as: "textarea",                required: true },
        { key: "content", label: "Full Content",  placeholder: "Write the full article…", as: "textarea",            required: true },
      ]}
      renderRow={{
        headers: ["Cover","Title","Tag","Author","Read Time","Status"],
        cells: item => [
          <td key="img" style={{ padding: "12px 14px" }}>
            {isImage(item.img) ? (
              <img src={item.img} alt={item.title} style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", border: `1px solid ${S.BORDER}` }} />
            ) : (
              <div style={{ width: 52, height: 52, borderRadius: 8, background: S.BG3, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: `1px solid ${S.BORDER}` }}>📝</div>
            )}
          </td>,
          <td key="tit"  style={{ padding: "12px 14px", fontSize: 14, color: S.TEXT1, fontWeight: 600, maxWidth: 200 }}><div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</div></td>,
          <td key="tag"  style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, color: S.GREEN, background: `${S.GREEN}15`, padding: "3px 10px", borderRadius: 4, fontWeight: 700 }}>{item.tag}</span></td>,
          <td key="auth" style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2 }}>{item.author}</td>,
          <td key="rt"   style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT3 }}>{item.readTime}</td>,
          <td key="stat" style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 9999, background: item.published ? `${S.GREEN}20` : `${S.RED}20`, color: item.published ? S.GREEN : S.RED, fontWeight: 700 }}>{item.published ? "Published" : "Draft"}</span></td>,
        ]
      }}
    />
  );
}

function GallerySection() {
  const BG_COLORS = ["#1DB954","#191414","#121212","#282828","#1e3a5f","#2e1065","#3b0764","#450a0a"];
  return (
    <CrudSection
      title="Gallery"
      endpoint="gallery"
      emptyIcon="🖼️"
      defaultForm={{ img: "", emoji: "🖼️", title: "", category: "", description: "", bg: "#1e3a5f", active: true }}
      fields={[
        { key: "img",         label: "Gallery Image",                  type: "image",                                      required: true },
        { key: "emoji",       label: "Emoji (fallback if no image)",    placeholder: "🎤" },
        { key: "title",       label: "Title",                          placeholder: "AI Summit 2024",                      required: true },
        { key: "category",    label: "Category",                       placeholder: "Events",                              required: true },
        { key: "description", label: "Description",                    placeholder: "Brief description of this item…", as: "textarea" },
        { key: "bg",          label: "Background Color (fallback)",    placeholder: "#1e3a5f", as: "select", options: BG_COLORS },
      ]}
      renderRow={{
        headers: ["Preview","Title","Category","Status"],
        cells: item => [
          <td key="prev" style={{ padding: "12px 14px" }}>
            {isImage(item.img) ? (
              <img src={item.img} alt={item.title} style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", border: `1px solid ${S.BORDER}` }} />
            ) : (
              <div style={{ width: 52, height: 52, borderRadius: 8, background: item.bg || S.BG3, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: `1px solid ${S.BORDER}` }}>
                {item.emoji || "🖼️"}
              </div>
            )}
          </td>,
          <td key="tit"  style={{ padding: "12px 14px", fontSize: 14, color: S.TEXT1, fontWeight: 600 }}>{item.title}</td>,
          <td key="cat"  style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, color: S.GREEN, background: `${S.GREEN}15`, padding: "3px 10px", borderRadius: 4, fontWeight: 700 }}>{item.category}</span></td>,
          <td key="stat" style={{ padding: "12px 14px" }}><span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 9999, background: item.active ? `${S.GREEN}20` : `${S.RED}20`, color: item.active ? S.GREEN : S.RED, fontWeight: 700 }}>{item.active ? "Visible" : "Hidden"}</span></td>,
        ]
      }}
    />
  );
}

function EventsSection() {
  const EVENT_TYPES = ["Webinar", "Conference", "Workshop", "Roundtable"];
  return (
    <CrudSection
      title="Events"
      endpoint="events"
      emptyIcon="📅"
      defaultForm={{ img: "", emoji: "📅", title: "", date: "", time: "", location: "", type: "Webinar", description: "", spotsLeft: "", featured: false, active: true }}
      fields={[
        { key: "img",         label: "Event Cover Image",             type: "image" },
        { key: "emoji",       label: "Emoji (fallback if no image)",  placeholder: "🎙️" },
        { key: "title",       label: "Event Title",                   placeholder: "AI in Enterprise: Live Webinar", required: true },
        { key: "date",        label: "Date",                          placeholder: "2026-08-15", type: "date",       required: true },
        { key: "time",        label: "Time",                          placeholder: "2:00 PM EST" },
        { key: "location",    label: "Location",                      placeholder: "Online — Zoom" },
        { key: "type",        label: "Event Type",                    as: "select", options: EVENT_TYPES },
        { key: "description", label: "Description",                   placeholder: "What this event is about…", as: "textarea", required: true },
        { key: "spotsLeft",   label: "Spots Left (optional)",         placeholder: "e.g. 42", type: "number" },
      ]}
      renderRow={{
        headers: ["Preview","Title","Date","Type","Spots","Featured","Status"],
        cells: item => [
          <td key="prev" style={{ padding: "12px 14px" }}>
            {isImage(item.img) ? (
              <img src={item.img} alt={item.title} style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", border: `1px solid ${S.BORDER}` }} />
            ) : (
              <div style={{ width: 52, height: 52, borderRadius: 8, background: S.BG3, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: `1px solid ${S.BORDER}` }}>
                {item.emoji || "📅"}
              </div>
            )}
          </td>,
          <td key="tit"  style={{ padding: "12px 14px", fontSize: 14, color: S.TEXT1, fontWeight: 600, maxWidth: 200 }}>
            <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</div>
          </td>,
          <td key="date" style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2, whiteSpace: "nowrap" }}>
            {item.date ? new Date(item.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
          </td>,
          <td key="type" style={{ padding: "12px 14px" }}>
            <span style={{ fontSize: 11, color: S.GREEN, background: `${S.GREEN}15`, padding: "3px 10px", borderRadius: 4, fontWeight: 700 }}>{item.type}</span>
          </td>,
          <td key="spots" style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2 }}>
            {item.spotsLeft != null ? item.spotsLeft : "—"}
          </td>,
          <td key="feat" style={{ padding: "12px 14px", fontSize: 16 }}>{item.featured ? "⭐" : "—"}</td>,
          <td key="stat" style={{ padding: "12px 14px" }}>
            <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 9999, background: item.active ? `${S.GREEN}20` : `${S.RED}20`, color: item.active ? S.GREEN : S.RED, fontWeight: 700 }}>
              {item.active ? "Visible" : "Hidden"}
            </span>
          </td>,
        ]
      }}
    />
  );
}

function Testimonials() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ avatar: "", name: "", role: "", text: "", rating: 5, color: "#1DB954", active: true });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "pending" | "active"

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/admin/testimonials");
      const r = await res.json();
      setItems(r.success ? (r.data || []) : []);
    } catch { setItems([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditItem(null); setForm({ avatar: "", name: "", role: "", text: "", rating: 5, color: "#1DB954", active: true }); setShowForm(true); };
  const openEdit   = (item) => { setEditItem(item); setForm({ ...item, active: item.active, rating: item.rating || 5, color: item.color || '#1DB954', avatar: item.avatar || '' }); setShowForm(true); };

  const save = async () => {
    setSaving(true); setMsg("");
    try {
      const url = editItem
        ? `http://localhost:5000/api/admin/testimonials/${editItem._id}`
        : "http://localhost:5000/api/admin/testimonials";
      const res = await fetch(url, { method: editItem ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const r = await res.json();
      if (r.success) { setMsg(r.message); setShowForm(false); load(); }
      else setMsg(r.message || "Error");
    } catch (e) { setMsg(e.message); }
    finally { setSaving(false); }
  };

  const approve = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/testimonials/${id}/approve`, { method: "PUT" });
      const r = await res.json();
      if (r.success) load();
    } catch {}
  };

  const del = async (id) => {
    if (!window.confirm("Delete this testimonial?")) return;
    try {
      await fetch(`http://localhost:5000/api/admin/testimonials/${id}`, { method: "DELETE" });
      load();
    } catch {}
  };

  const pending = items.filter(i => i.pending);
  const displayed = filter === "pending" ? items.filter(i => i.pending)
    : filter === "active" ? items.filter(i => i.active && !i.pending)
    : items;

  return (
    <div style={{ animation: "fadeIn .4s" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: S.TEXT1, marginBottom: 4 }}>Testimonials</h1>
          <p style={{ color: S.TEXT2, fontSize: 14 }}>{items.length} total · {pending.length} pending approval</p>
        </div>
        <Btn onClick={openCreate}>+ Add Testimonial</Btn>
      </div>

      {msg && <div style={{ background: `${S.GREEN}15`, border: `1px solid ${S.GREEN}30`, borderRadius: 8, padding: 12, color: S.GREEN, fontSize: 13, marginBottom: 16 }}>{msg}</div>}

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {[["all","All"], ["pending","Pending"], ["active","Active"]].map(([val,label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{
            padding: "7px 16px", borderRadius: 9999, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700,
            background: filter === val ? S.GREEN : S.BG3, color: filter === val ? "#000" : S.TEXT2,
            transition: "all .15s",
          }}>
            {label}{val === "pending" && pending.length > 0 ? ` (${pending.length})` : ""}
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 800, color: S.TEXT1, marginBottom: 20 }}>{editItem ? "Edit" : "Add"} Testimonial</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Full Name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="Jennifer Adams" required />
            <Input label="Role & Company" value={form.role} onChange={v => setForm(f => ({ ...f, role: v }))} placeholder="CTO, TechNova" required />
            <Input label="Avatar Initials" value={form.avatar} onChange={v => setForm(f => ({ ...f, avatar: v }))} placeholder="JA" />
            <Input label="Rating (1–5)" value={form.rating} onChange={v => setForm(f => ({ ...f, rating: parseInt(v) || 5 }))} type="number" />
            <Input label="Avatar Color" value={form.color} onChange={v => setForm(f => ({ ...f, color: v }))} placeholder="#1DB954" />
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: S.TEXT2, marginBottom: 6, letterSpacing: ".5px", textTransform: "uppercase" }}>Active</label>
              <select value={form.active ? "true" : "false"} onChange={e => setForm(f => ({ ...f, active: e.target.value === "true" }))}
                style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: `1px solid ${S.BORDER}`, background: S.BG3, color: S.TEXT1, fontSize: 14, outline: "none", boxSizing: "border-box" }}>
                <option value="true">Active (visible on site)</option>
                <option value="false">Hidden</option>
              </select>
            </div>
          </div>
          <Input label="Testimonial Text" value={form.text} onChange={v => setForm(f => ({ ...f, text: v }))} placeholder="Write the testimonial…" as="textarea" required />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="secondary" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Btn>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: S.TEXT3 }}>Loading…</div>
      ) : displayed.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: S.TEXT3, fontSize: 14 }}>No testimonials found.</div>
      ) : (
        <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${S.BORDER}`, background: S.BG3 }}>
                {["Avatar","Name","Role","Review","Rating","Status","Actions"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: S.TEXT3, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((item, i) => (
                <tr key={item._id} style={{ borderBottom: i < displayed.length - 1 ? `1px solid ${S.BORDER}` : "none" }}
                  onMouseEnter={e => e.currentTarget.style.background = S.BG3}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: item.color || S.GREEN, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, color: "#000" }}>
                      {item.avatar}
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 14, color: S.TEXT1, fontWeight: 600 }}>{item.name}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: S.TEXT2 }}>{item.role}</td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: S.TEXT2, maxWidth: 240 }}>
                    <div style={{ overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{item.text}</div>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 14 }}>{"⭐".repeat(item.rating || 5)}</td>
                  <td style={{ padding: "12px 14px" }}>
                    {item.pending ? (
                      <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 9999, background: `${S.YELLOW}20`, color: S.YELLOW, fontWeight: 700 }}>⏳ Pending</span>
                    ) : (
                      <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 9999, background: item.active ? `${S.GREEN}20` : `${S.RED}20`, color: item.active ? S.GREEN : S.RED, fontWeight: 700 }}>
                        {item.active ? "Active" : "Hidden"}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {item.pending && (
                        <Btn size="sm" variant="primary" onClick={() => approve(item._id)}>✓ Approve</Btn>
                      )}
                      <Btn size="sm" variant="secondary" onClick={() => openEdit(item)}>Edit</Btn>
                      <Btn size="sm" variant="danger" onClick={() => del(item._id)}>Del</Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SETTINGS
// ─────────────────────────────────────────────────────────────────────────────
function Settings({ admin, onLogout }) {
  const [seeding, setSeeding] = useState(false);
  const [msg,     setMsg]     = useState("");

  const seed = async () => {
    setSeeding(true);
    try {
      const data = await mockApi("/api/admin/seed", { method: "POST" });
      setMsg(data.message);
    } catch (e) { setMsg(e.message); }
    finally { setSeeding(false); }
  };

  return (
    <div style={{ animation: "fadeIn .4s" }}>
      <h1 style={{ fontSize: 28, fontWeight: 900, color: S.TEXT1, marginBottom: 8 }}>Settings</h1>
      <p style={{ color: S.TEXT2, marginBottom: 32 }}>Manage your admin account and system settings</p>

      <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, color: S.TEXT1, marginBottom: 16 }}>Admin Profile</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: `linear-gradient(135deg,${S.GREEN},${S.GREEN_H})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 900, color: "#000" }}>
            {admin?.name?.[0] || "A"}
          </div>
          <div>
            <p style={{ fontSize: 18, fontWeight: 800, color: S.TEXT1, margin: 0 }}>{admin?.name || "Admin"}</p>
            <p style={{ fontSize: 14, color: S.TEXT2, margin: "2px 0 0" }}>{admin?.email || "—"}</p>
          </div>
        </div>
      </div>

      <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, color: S.TEXT1, marginBottom: 8 }}>Seed Demo Data</h3>
        <p style={{ color: S.TEXT2, fontSize: 14, marginBottom: 16 }}>Run this to populate sample data across all sections.</p>
        {msg && <div style={{ background: `${S.GREEN}15`, border: `1px solid ${S.GREEN}30`, borderRadius: 8, padding: 12, color: S.GREEN, fontSize: 13, marginBottom: 14 }}>{msg}</div>}
        <Btn onClick={seed} disabled={seeding}>{seeding ? "Seeding…" : "Seed Admin Account"}</Btn>
      </div>

      <div style={{ background: S.BG2, border: `1px solid ${S.BORDER}`, borderRadius: 12, padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, color: S.TEXT1, marginBottom: 8 }}>Sign Out</h3>
        <p style={{ color: S.TEXT2, fontSize: 14, marginBottom: 16 }}>You will be redirected to the login page.</p>
        <Btn variant="danger" onClick={onLogout}>Sign Out</Btn>
      </div>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────────────────────────
const NAV = [
  { key: "dashboard",    label: "Dashboard",    icon: "📊" },
  { key: "inquiries",    label: "Inquiries",    icon: "📬" },
  { key: "services",     label: "Services",     icon: "⚡" },
  { key: "projects",     label: "Projects",     icon: "🚀" },
  { key: "blogs",        label: "Blogs",        icon: "📝" },
  { key: "gallery",      label: "Gallery",      icon: "🖼️" },
  { key: "events",       label: "Events",       icon: "📅" },
  { key: "testimonials", label: "Testimonials", icon: "⭐" },
  { key: "settings",     label: "Settings",     icon: "⚙️" },
];

function Sidebar({ active, setActive, admin, onLogout }) {
  return (
    <aside style={{
      width: 220, background: S.BG2, borderRight: `1px solid ${S.BORDER}`,
      display: "flex", flexDirection: "column", height: "100vh",
      position: "fixed", top: 0, left: 0, zIndex: 100,
      fontFamily: S.FONT, WebkitFontSmoothing: "antialiased"
    }}>
      <div style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${S.BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: `linear-gradient(135deg,${S.GREEN},${S.GREEN_H})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#000" }}>⚡</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: S.TEXT1, letterSpacing: "-0.3px" }}>AI-Solution</div>
            <div style={{ fontSize: 11, color: S.TEXT3, fontWeight: 500 }}>Admin Panel</div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        {NAV.map(({ key, label, icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key} onClick={() => setActive(key)}
              style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%",
                padding: "10px 12px", borderRadius: 8, border: "none",
                background: isActive ? `${S.GREEN}15` : "transparent",
                color: isActive ? S.GREEN : S.TEXT2,
                cursor: "pointer", fontSize: 14, fontWeight: isActive ? 700 : 500,
                transition: "all .15s", textAlign: "left", marginBottom: 2
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = S.BG3; e.currentTarget.style.color = S.TEXT1; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = S.TEXT2; } }}
            >
              <span style={{ fontSize: 16 }}>{icon}</span>
              <span>{label}</span>
              {isActive && <span style={{ marginLeft: "auto", width: 4, height: 4, borderRadius: "50%", background: S.GREEN }} />}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: "12px 14px", borderTop: `1px solid ${S.BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: `${S.GREEN}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: S.GREEN }}>
            {admin?.name?.[0] || "A"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: S.TEXT1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{admin?.name || "Admin"}</div>
            <div style={{ fontSize: 11, color: S.TEXT3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{admin?.email}</div>
          </div>
          <button
            onClick={onLogout} title="Sign out"
            style={{ background: "none", border: "none", color: S.TEXT3, cursor: "pointer", fontSize: 16, padding: 4 }}
            onMouseEnter={e => e.currentTarget.style.color = S.RED}
            onMouseLeave={e => e.currentTarget.style.color = S.TEXT3}
          >⏻</button>
        </div>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [admin, setAdmin] = useState(() => {
    try { return JSON.parse(localStorage.getItem("admin_user")); }
    catch { return null; }
  });
  const [page, setPage] = useState("dashboard");
  const [dashRefreshKey, setDashRefreshKey] = useState(0);

  const handleLogin  = (adminData) => setAdmin(adminData);
  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    setAdmin(null);
  };

  // When navigating TO dashboard, bump key so it re-fetches fresh data
  const handleSetPage = (p) => {
    if (p === "dashboard") setDashRefreshKey(k => k + 1);
    setPage(p);
  };

  if (!admin) return <LoginPage onLogin={handleLogin} />;

  const PAGES = {
    dashboard:    Dashboard,
    inquiries:    Inquiries,
    services:     Services,
    projects:     Projects,
    blogs:        Blogs,
    gallery:      GallerySection,
    events:       EventsSection,
    testimonials: Testimonials,
    settings:     () => <Settings admin={admin} onLogout={handleLogout} />,
  };
  const PageComp = PAGES[page] || Dashboard;

  return (
    <div style={{
      display: "flex", minHeight: "100vh", background: S.BG,
      fontFamily: S.FONT, WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale"
    }}>
      <Sidebar active={page} setActive={handleSetPage} admin={admin} onLogout={handleLogout} />
      <main style={{ flex: 1, marginLeft: 220, padding: 32, minHeight: "100vh", overflowY: "auto" }}>
        <PageComp admin={admin} onLogout={handleLogout} refreshKey={dashRefreshKey} />
      </main>
    </div>
  );
}