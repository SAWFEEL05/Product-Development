import { useState, useEffect, useRef } from "react";
// Import DOMPurify for sanitization
import DOMPurify from 'dompurify';

export default function HomePage({ darkMode, setActivePage }) {
  const [tIdx, setTIdx] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const [services, setServices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [stats, setStats] = useState({ projects: 0, clients: 0, satisfaction: 0, revenue: 0 });
  const [reviewForm, setReviewForm] = useState({ name: "", role: "", text: "", rating: 5 });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewErrors, setReviewErrors] = useState({}); 
  const [reviewSuccess, setReviewSuccess] = useState(false); 
  const statsRef = useRef(null);

  // 🎵 Spotify Design System Variables (Consistent with other pages)
  const ACCENT = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const BG_DARK = "#121212";
  const BG_ELEVATED_DARK = "#181818";
  const BG_ELEVATED_DARK_HOVER = "#282828";
  const BG_LIGHT = "#FFFFFF";
  const BG_ELEVATED_LIGHT = "#F5F5F5";
  const BG_ELEVATED_LIGHT_HOVER = "#EBEBEB";
  const TEXT_PRIMARY = darkMode ? "#FFFFFF" : "#191414";
  const TEXT_SECONDARY = darkMode ? "#B3B3B3" : "#535353";
  const TEXT_MUTED = darkMode ? "#6A6A6A" : "#737373"; 
  const ERROR_COLOR = "#E91E63"; 
  const BORDER = darkMode ? "#333333" : "#E5E5E5";
  const SPOTIFY_FONT = "'Circular Std', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

  const card = darkMode
    ? { background: BG_ELEVATED_DARK, border: `1px solid ${BORDER}` }
    : { background: BG_ELEVATED_LIGHT, border: `1px solid ${BORDER}` };

  const surface = darkMode ? BG_DARK : BG_LIGHT;

  // Sanitization helper function
  const sanitizeInput = (str) => {
    if (typeof str !== 'string') return '';
    return DOMPurify.sanitize(str, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
  };

  // 🚀 ENHANCED VALIDATION HELPER WITH SPECIFIC MALICIOUS WARNINGS
  const validateReviewForm = (formData) => {
    const errors = {};
    const sanitizedInputs = {};

    // Helper to detect malicious patterns in raw input BEFORE sanitizing
    const checkMalicious = (rawInput, fieldName) => {
      // 1. Check for script injections and dangerous event handlers (e.g., <script>, eval(, javascript:, onclick=)
      if (/<\s*\/?\s*script|eval\s*\(|javascript:|on[a-z]{2,}\s*=/i.test(rawInput)) {
        return `Security Alert: Malicious code or script detected in ${fieldName}. Please use plain text only.`;
      }
      
      // 2. Check for any other HTML tags (e.g., <b>, <div>, <img>)
      if (/<[a-z][\s\S]*>/i.test(rawInput)) {
        return `HTML tags are not allowed in ${fieldName}. Please use plain text only.`;
      }
      
      // 3. Fallback: check if DOMPurify stripped something (catches other edge cases like malformed tags)
      const sanitized = DOMPurify.sanitize(rawInput, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
      if (sanitized !== rawInput.trim()) {
         return `Invalid characters or formatting detected in ${fieldName}. Please use plain text only.`;
      }
      
      return null; // No malicious content found
    };

    // Name validation
    const rawName = formData.name.trim();
    if (!rawName) {
      errors.name = "Name is required.";
    } else if (rawName.length > 100) {
      errors.name = "Name is too long (max 100 characters).";
    } else {
      const nameError = checkMalicious(rawName, "name");
      if (nameError) {
        errors.name = nameError;
      } else {
        sanitizedInputs.name = DOMPurify.sanitize(rawName, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
      }
    }

    // Role validation
    const rawRole = formData.role.trim();
    if (rawRole.length > 150) {
      errors.role = "Role/Company is too long (max 150 characters).";
    } else if (rawRole) {
      const roleError = checkMalicious(rawRole, "role");
      if (roleError) {
        errors.role = roleError;
      } else {
        sanitizedInputs.role = DOMPurify.sanitize(rawRole, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
      }
    } else {
      sanitizedInputs.role = "";
    }

    // Review text validation
    const rawText = formData.text.trim();
    if (!rawText) {
      errors.text = "Review text is required.";
    } else if (rawText.length < 10) {
      errors.text = "Review text is too short (min 10 characters).";
    } else if (rawText.length > 1000) {
      errors.text = "Review text is too long (max 1000 characters).";
    } else {
      const textError = checkMalicious(rawText, "review text");
      if (textError) {
        errors.text = textError;
      } else {
        sanitizedInputs.text = DOMPurify.sanitize(rawText, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim();
      }
    }

    // Rating validation
    if (formData.rating < 1 || formData.rating > 5) {
      errors.rating = "Invalid rating.";
    }

    return { errors, sanitizedInputs };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setReviewSuccess(false); // Reset success state on new submission

    const { errors, sanitizedInputs } = validateReviewForm(reviewForm);

    if (Object.keys(errors).length > 0) {
        setReviewErrors(errors);
        return; // Stop submission if validation errors exist
    }

    setReviewErrors({}); // Clear previous errors
    setReviewSubmitting(true);

    try {
      const res = await fetch("http://localhost:5000/api/testimonials/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sanitizedInputs.name,
          role: sanitizedInputs.role,
          text: sanitizedInputs.text,
          rating: reviewForm.rating
        }),
      });
      const r = await res.json();

      if (r.success) {
        setReviewSuccess(true);
        setReviewForm({ name: "", role: "", text: "", rating: 5 }); // Optionally clear form
        setReviewErrors({}); // Ensure errors are cleared on success
      } else {
        // Handle backend-specific errors if possible, otherwise generic
        setReviewErrors({ submit: r.message || 'Submission failed. Please try again.' });
      }
    } catch (error) {
      console.error("Submission error:", error);
      setReviewErrors({ submit: 'Could not submit. Please check your connection and try again.' });
    } finally {
      setReviewSubmitting(false);
    }
  };

  useEffect(() => {
    const loadContent = async () => {
      try {
        const servicesRes = await fetch("http://localhost:5000/api/services");
        if (servicesRes.ok) {
          const servicesData = await servicesRes.json();
          setServices(servicesData.data || []);
        }

        const projectsRes = await fetch("http://localhost:5000/api/projects");
        if (projectsRes.ok) {
          const projectsData = await projectsRes.json();
          setProjects(projectsData.data || []);
        }

        const blogsRes = await fetch("http://localhost:5000/api/blogs");
        if (blogsRes.ok) {
          const blogsData = await blogsRes.json();
          setBlogs(blogsData.data || []);
        }

        const testimonialsRes = await fetch("http://localhost:5000/api/testimonials");
        if (testimonialsRes.ok) {
          const testimonialsData = await testimonialsRes.json();
          setTestimonials(testimonialsData.data || []);
        }
      } catch (error) {
        console.error("Error loading content:", error);
      }
    };

    loadContent();
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsVisible(true); }, { threshold: 0.3 });
    if (statsRef.current) obs.observe(statsRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTIdx(i => (i + 1) % (testimonials.length || 1)), 4000);
    return () => clearInterval(t);
  }, [testimonials]);

  const calculatedStats = {
    projects: projects.length,
    clients: projects.length,
    satisfaction: "99%",
    revenue: "$50M+"
  };

  return (
    <div style={{ color: TEXT_PRIMARY, fontFamily: SPOTIFY_FONT, WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" }}>
      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-text h1 { font-size: 40px !important; }
          .hero-buttons { flex-direction: column !important; }
          .hero-stats { display: none !important; }
          .section-padding { padding: 60px 16px !important; }
          .section-center { text-align: center !important; }
          .section-center h2 { font-size: 32px !important; }
          .card-grid { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cta-content { flex-direction: column !important; gap: 16px !important; }
          .testimonial-card { padding: 24px !important; }
        }
        @media (max-width: 480px) {
          .hero-grid { gap: 40px !important; }
          .hero-text h1 { font-size: 32px !important; }
          .hero-text p { font-size: 16px !important; }
          .stats-grid { grid-template-columns: 1fr !important; }
          .section-center h2 { font-size: 28px !important; }
          .review-form-container { padding: 24px 20px !important; }
        }
      `}</style>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section style={{
        minHeight: "100vh", display: "flex", alignItems: "center", paddingTop: 80,
        background: darkMode
          ? "radial-gradient(ellipse at 70% 50%, #1DB95410 0%, #121212 65%)"
          : "radial-gradient(ellipse at 70% 50%, #1DB95408 0%, #FFFFFF 65%)",
        position: "relative", overflow: "hidden"
      }}>
        {/* ... Hero section content remains the same ... */}
        <div style={{ position: "absolute", top: "15%", right: "5%", width: 420, height: 420, borderRadius: "50%", border: `1px solid ${ACCENT}12`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "20%", right: "10%", width: 280, height: 280, borderRadius: "50%", border: `1px solid ${ACCENT}18`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "28%", right: "17%", width: 140, height: 140, borderRadius: "50%", background: `linear-gradient(135deg, ${ACCENT}15, ${ACCENT_HOVER}10)`, pointerEvents: "none" }} />

        <div className="hero-grid" style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 24px", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
          <div className="hero-text">
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 20, padding: "6px 14px", marginBottom: 20 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
              <span style={{ color: ACCENT, fontSize: 13, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>Next-Generation AI Solutions</span>
            </div>

            <h1 style={{ fontSize: 62, fontWeight: 900, lineHeight: 1.05, marginBottom: 20 }}>
              Power Your Business with{" "}
              <span style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Intelligent AI</span>
            </h1>

            <p style={{ fontSize: 18, color: TEXT_SECONDARY, lineHeight: 1.7, marginBottom: 32, maxWidth: 480 }}>
              We build AI-powered software solutions and digital employee experiences that transform how businesses operate, engage customers, and scale efficiently.
            </p>

            <div className="hero-buttons" style={{ display: "flex", gap: 12, marginBottom: 36, flexWrap: "wrap" }}>
              <button onClick={() => setActivePage("Contact")} style={{
                padding: "16px 32px", borderRadius: "9999px", border: "none", background: ACCENT, color: "#000",
                fontSize: 15, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
                transition: "all 0.2s"
              }}
                onMouseEnter={e => e.currentTarget.style.background = ACCENT_HOVER}
                onMouseLeave={e => e.currentTarget.style.background = ACCENT}
              >
                Get Free Consultation →
              </button>
              <button onClick={() => setActivePage("Projects")} style={{
                padding: "16px 32px", borderRadius: "9999px", border: `1px solid ${BORDER}`, background: "transparent",
                color: TEXT_PRIMARY, fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "all 0.2s"
              }}
                onMouseEnter={e => { e.currentTarget.style.background = darkMode ? "#FFFFFF10" : "#0000000A"; e.currentTarget.style.borderColor = darkMode ? "#555" : "#CCC"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = BORDER; }}
              >
                View Case Studies
              </button>
            </div>

            <div className="hero-stats" style={{ display: "flex", gap: 24 }}>
              {["500+ Projects", "50+ Clients", "99% Satisfaction"].map(s => (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, color: TEXT_SECONDARY, fontWeight: 500 }}>
                  <span style={{ color: ACCENT, fontSize: 15 }}>✓</span> {s}
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: "relative", height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{
              width: 220, height: 220, borderRadius: 24,
              background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80,
              boxShadow: "0 16px 40px rgba(0,0,0,0.2)", animation: "float 6s ease-in-out infinite"
            }}>
              🤖
            </div>
            {[
              { top: 30, left: 20, icon: "✅", label: "AI Model Trained", sub: "98.9% accuracy" },
              { bottom: 30, right: 20, icon: "📈", label: "ROI Increased", sub: "+340% this quarter" },
            ].map((fc, i) => (
              <div key={i} style={{ position: "absolute", top: fc.top, left: fc.left, bottom: fc.bottom, right: fc.right, ...card, borderRadius: 12, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 8px 16px rgba(0,0,0,0.08)", animation: `float ${5 + i}s ease-in-out infinite`, animationDelay: `${i}s` }}>
                <span style={{ fontSize: 20 }}>{fc.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: TEXT_PRIMARY }}>{fc.label}</div>
                  <div style={{ fontSize: 12, color: TEXT_SECONDARY }}>{fc.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS BAR ────────────────────────────────────────────── */}
      <section ref={statsRef} style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, padding: "48px 24px" }}>
        <div className="stats-grid" style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, textAlign: "center" }}>
          {[
            { value: calculatedStats.projects, label: "Projects" },
            { value: calculatedStats.clients, label: "Clients" },
            { value: calculatedStats.satisfaction, label: "Satisfaction" },
            { value: calculatedStats.revenue, label: "Revenue" }
          ].map((s, i) => (
            <div key={i}>
              <div style={{ fontSize: 42, fontWeight: 900, color: "#000", transition: "all 0.5s", opacity: statsVisible ? 1 : 0, transform: statsVisible ? "translateY(0)" : "translateY(20px)", transitionDelay: `${i * 0.1}s` }}>
                {s.value}
              </div>
              <div style={{ color: "rgba(0,0,0,0.65)", fontSize: 14, marginTop: 4, fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVICES ─────────────────────────────────────────────── */}
      <section className="section-padding" style={{ padding: "100px 24px", background: surface }}>
        {/* ... Services section content remains the same ... */}
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="section-center" style={{ textAlign: "center", marginBottom: 60 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 9999, padding: "6px 14px", marginBottom: 16 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
              <span style={{ color: ACCENT, fontSize: 13, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>Our Services</span>
            </div>
            <h2 style={{ fontSize: 44, fontWeight: 900, color: TEXT_PRIMARY, margin: "12px 0 16px" }}>
              AI-Powered <span style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Solutions</span>
            </h2>
            <p style={{ color: TEXT_SECONDARY, fontSize: 17, maxWidth: 560, margin: "0 auto", lineHeight: 1.6 }}>
              From intelligent chatbots to full workflow automation — cutting-edge AI tailored to your needs.
            </p>
          </div>

          <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {services.slice(0, 3).map((s, i) => (
              <div key={i} style={{ ...card, borderRadius: 16, overflow: "hidden", transition: "all 0.2s", cursor: "default" }}
                onMouseEnter={e => { e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = card.background; e.currentTarget.style.transform = "translateY(0)"; }}>
                {s.img && (s.img.startsWith("data:image") || s.img.startsWith("http") || s.img.startsWith("/")) ? (
                  <div style={{ height: 160, overflow: "hidden" }}>
                    <img src={s.img} alt={s.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                ) : (
                  <div style={{ height: 100, background: darkMode ? "#222" : "#F0F0F0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44 }}>
                    {s.icon || "⚡"}
                  </div>
                )}
                <div style={{ padding: 24 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT_PRIMARY, margin: "0 0 8px" }}>{s.title}</h3>
                  <p style={{ color: TEXT_SECONDARY, fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>{s.description}</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                    {(s.features || []).slice(0, 3).map((f, j) => (
                      <span key={j} style={{ fontSize: 11, background: `${ACCENT}15`, color: ACCENT, padding: "4px 10px", borderRadius: 9999, fontWeight: 700 }}>
                        {f}
                      </span>
                    ))}
                  </div>
                  <button onClick={() => setActivePage("Contact")} style={{ padding: "10px 16px", borderRadius: 9999, border: "none", background: ACCENT, color: "#000", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.background = ACCENT_HOVER}
                    onMouseLeave={e => e.currentTarget.style.background = ACCENT}
                  >
                    Learn More →
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 40 }}>
            <button onClick={() => setActivePage("Services")} style={{ padding: "14px 32px", borderRadius: "9999px", border: `1px solid ${BORDER}`, background: "transparent", color: ACCENT, cursor: "pointer", fontSize: 14, fontWeight: 700, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = `${ACCENT}12`; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              View All Services →
            </button>
          </div>
        </div>
      </section>

      {/* ── FEATURED PROJECTS ────────────────────────────────────── */}
      <section className="section-padding" style={{ padding: "100px 24px" }}>
        {/* ... Projects section content remains the same ... */}
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="section-center" style={{ textAlign: "center", marginBottom: 60 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 9999, padding: "6px 14px", marginBottom: 16 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
              <span style={{ color: ACCENT, fontSize: 13, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>Portfolio</span>
            </div>
            <h2 style={{ fontSize: 44, fontWeight: 900, color: TEXT_PRIMARY, margin: "12px 0 16px" }}>
              Featured <span style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Projects</span>
            </h2>
            <p style={{ color: TEXT_SECONDARY, fontSize: 17, maxWidth: 520, margin: "0 auto", lineHeight: 1.6 }}>
              Real-world AI deployments delivering measurable business impact across industries.
            </p>
          </div>

          <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {projects.slice(0, 3).map((p, i) => (
              <div key={i} style={{ ...card, borderRadius: 12, overflow: "hidden", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = card.background; e.currentTarget.style.transform = "translateY(0)"; }}
                onClick={() => setActivePage("Projects")}
              >
                {p.img && (p.img.startsWith("data:image") || p.img.startsWith("http") || p.img.startsWith("/")) ? (
                  <div style={{ height: 160, overflow: "hidden" }}>
                    <img src={p.img} alt={p.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                ) : (
                  <div style={{ height: 160, background: darkMode ? "#222" : "#F2F2F2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>
                    {p.emoji || "🚀"}
                  </div>
                )}
                <div style={{ padding: 20 }}>
                  <span style={{ fontSize: 11, color: ACCENT, background: `${ACCENT}12`, padding: "4px 10px", borderRadius: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{p.category}</span>
                  <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT_PRIMARY, margin: "12px 0 8px" }}>{p.title}</h3>
                  <p style={{ fontSize: 14, color: TEXT_SECONDARY, lineHeight: 1.5, marginBottom: 14 }}>{p.description}</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {(p.tech || []).slice(0, 3).map((t, j) => (
                      <span key={j} style={{ fontSize: 11, background: darkMode ? "#2A2A2A" : "#E8E8E8", color: TEXT_SECONDARY, padding: "3px 8px", borderRadius: 4, fontWeight: 500 }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 40 }}>
            <button onClick={() => setActivePage("Projects")} style={{ padding: "14px 32px", borderRadius: "9999px", border: `1px solid ${BORDER}`, background: "transparent", color: ACCENT, cursor: "pointer", fontSize: 14, fontWeight: 700, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = `${ACCENT}12`; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              View All Projects →
            </button>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────── */}
      <section className="section-padding" style={{ padding: "100px 24px", background: surface }}>
        {/* ... Testimonials section content remains the same ... */}
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div className="section-center" style={{ textAlign: "center", marginBottom: 60 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 9999, padding: "6px 14px", marginBottom: 16 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
              <span style={{ color: ACCENT, fontSize: 13, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>Reviews</span>
            </div>
            <h2 style={{ fontSize: 44, fontWeight: 900, color: TEXT_PRIMARY, margin: "12px 0 16px" }}>
              What Our <span style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Clients Say</span>
            </h2>
          </div>

          <div className="testimonial-card" style={{ ...card, borderRadius: 16, padding: 40, textAlign: "center", position: "relative", minHeight: 220 }}>
            {testimonials.length > 0 ? (
              <>
                <div style={{ width: 56, height: 56, borderRadius: 12, background: testimonials[tIdx]?.color || ACCENT, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, color: "#000", margin: "0 auto 16px" }}>
                  {testimonials[tIdx]?.avatar}
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: 4, marginBottom: 16, color: "#F59E0B" }}>
                  {"⭐".repeat(testimonials[tIdx]?.rating || 5)}
                </div>
                <p style={{ fontSize: 17, color: TEXT_SECONDARY, lineHeight: 1.8, fontStyle: "italic", marginBottom: 20, maxWidth: 600, margin: "0 auto 20px" }}>
                  "{testimonials[tIdx]?.text}"
                </p>
                <div style={{ fontWeight: 700, color: TEXT_PRIMARY, fontSize: 15 }}>{testimonials[tIdx]?.name}</div>
                <div style={{ color: TEXT_SECONDARY, fontSize: 13, marginTop: 4 }}>{testimonials[tIdx]?.role}</div>
              </>
            ) : (
              <div style={{ padding: 40, color: TEXT_SECONDARY }}>
                No testimonials yet.
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 28 }}>
              <button onClick={() => setTIdx(i => (i - 1 + (testimonials.length || 1)) % (testimonials.length || 1))} style={{ width: 32, height: 32, borderRadius: "50%", border: `1px solid ${BORDER}`, background: "transparent", cursor: "pointer", color: TEXT_PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = darkMode ? "#FFFFFF10" : "#0000000A"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >←</button>
              {(testimonials || []).map((_, i) => (
                <button key={i} onClick={() => setTIdx(i)} style={{ width: i === tIdx ? 20 : 6, height: 6, borderRadius: 9999, border: "none", background: i === tIdx ? ACCENT : (darkMode ? "#444" : "#CCC"), cursor: "pointer", transition: "all 0.3s" }} />
              ))}
              <button onClick={() => setTIdx(i => (i + 1) % (testimonials.length || 1))} style={{ width: 32, height: 32, borderRadius: "50%", border: `1px solid ${BORDER}`, background: "transparent", cursor: "pointer", color: TEXT_PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = darkMode ? "#FFFFFF10" : "#0000000A"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >→</button>
            </div>
          </div>
        </div>
      </section>


      {/* ── SUBMIT A REVIEW ──────────────────────────────────────── */}
      <section className="section-padding" style={{ padding: "80px 24px", background: darkMode ? "#181818" : "#F5F5F5" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <div className="section-center" style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 9999, padding: "6px 14px", marginBottom: 16 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
              <span style={{ color: ACCENT, fontSize: 12, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>Share Your Experience</span>
            </div>
            <h2 style={{ fontSize: "clamp(28px,4vw,40px)", fontWeight: 900, color: TEXT_PRIMARY, margin: "0 0 12px", letterSpacing: "-0.5px" }}>
              Leave a Review
            </h2>
            <p style={{ color: TEXT_SECONDARY, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
              Worked with us? We'd love to hear about your experience. Reviews are moderated before publishing.
            </p>
          </div>

          {/* Success Message (appears inline at the top of the form) */}
          {reviewSuccess && (
            <div style={{
              background: `${ACCENT}15`,
              border: `1px solid ${ACCENT}40`,
              borderRadius: 16,
              padding: "16px",
              marginBottom: 20,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>🎉</div>
              <p style={{ color: TEXT_PRIMARY, fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>Thank you! Your review has been submitted.</p>
              <p style={{ color: TEXT_MUTED, fontSize: 14, margin: 0 }}>Our team will review it shortly.</p>
            </div>
          )}

          {/* Submission Error Message (appears inline at the top of the form) */}
          {reviewErrors.submit && (
            <div style={{
              background: `${ERROR_COLOR}15`,
              border: `1px solid ${ERROR_COLOR}40`,
              borderRadius: 16,
              padding: "16px",
              marginBottom: 20,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>⚠️</div>
              <p style={{ color: ERROR_COLOR, fontSize: 16, fontWeight: 700, margin: 0 }}>Error: {reviewErrors.submit}</p>
            </div>
          )}

          <div className="review-form-container" style={{
            background: darkMode ? "#222" : "#FFFFFF",
            border: `1px solid ${darkMode ? "#333" : "#E0E0E0"}`,
            borderRadius: 20,
            padding: "36px 32px",
            boxShadow: `0 8px 32px rgba(0,0,0,${darkMode ? "0.3" : "0.06"})`,
          }}>
            {/* Star rating */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: TEXT_SECONDARY, marginBottom: 10, letterSpacing: "0.5px", textTransform: "uppercase" }}>Your Rating</label>
              <div style={{ display: "flex", gap: 8 }}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: n }))}
                    style={{ fontSize: 28, background: "none", border: "none", cursor: "pointer",
                      filter: n <= reviewForm.rating ? "none" : "grayscale(1) opacity(0.3)",
                      transition: "all 0.15s", transform: n <= reviewForm.rating ? "scale(1.15)" : "scale(1)" }}>⭐</button>
                ))}
              </div>
               {/* Inline Error for Rating */}
               {reviewErrors.rating && (
                <div style={{ color: ERROR_COLOR, fontSize: 12, marginTop: 6, fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
                  ⚠ {reviewErrors.rating}
                </div>
              )}
            </div>

            {/* Name */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: TEXT_SECONDARY, marginBottom: 8, letterSpacing: "0.5px", textTransform: "uppercase" }}>
                Your Name <span style={{ color: ERROR_COLOR }}>*</span>
              </label>
              <input
                type="text"
                placeholder="John Smith"
                value={reviewForm.name}
                onChange={e => setReviewForm(f => ({ ...f, name: e.target.value }))}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 12,
                  boxSizing: "border-box",
                  border: `1px solid ${reviewErrors.name ? ERROR_COLOR : (darkMode ? "#333" : "#E0E0E0")}`, // Highlight border on error
                  background: darkMode ? "#2a2a2a" : "#F8F8F8",
                  color: TEXT_PRIMARY,
                  fontSize: 14,
                  outline: "none",
                  transition: "border-color 0.2s",
                  fontFamily: SPOTIFY_FONT
                }}
                onFocus={e => e.currentTarget.style.borderColor = ACCENT}
                onBlur={e => e.currentTarget.style.borderColor = reviewErrors.name ? ERROR_COLOR : (darkMode ? "#333" : "#E0E0E0")} // Maintain error border on blur
              />
              {/* Inline Error for Name */}
              {reviewErrors.name && (
                <div style={{ color: ERROR_COLOR, fontSize: 12, marginTop: 6, fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
                  ⚠ {reviewErrors.name}
                </div>
              )}
            </div>

            {/* Role */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: TEXT_SECONDARY, marginBottom: 8, letterSpacing: "0.5px", textTransform: "uppercase" }}>
                Role / Company
              </label>
              <input
                type="text"
                placeholder="CEO, Acme Corp"
                value={reviewForm.role}
                onChange={e => setReviewForm(f => ({ ...f, role: e.target.value }))}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 12,
                  boxSizing: "border-box",
                  border: `1px solid ${reviewErrors.role ? ERROR_COLOR : (darkMode ? "#333" : "#E0E0E0")}`, // Highlight border on error
                  background: darkMode ? "#2a2a2a" : "#F8F8F8",
                  color: TEXT_PRIMARY,
                  fontSize: 14,
                  outline: "none",
                  transition: "border-color 0.2s",
                  fontFamily: SPOTIFY_FONT
                }}
                onFocus={e => e.currentTarget.style.borderColor = ACCENT}
                onBlur={e => e.currentTarget.style.borderColor = reviewErrors.role ? ERROR_COLOR : (darkMode ? "#333" : "#E0E0E0")} // Maintain error border on blur
              />
              {/* Inline Error for Role */}
              {reviewErrors.role && (
                <div style={{ color: ERROR_COLOR, fontSize: 12, marginTop: 6, fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
                  ⚠ {reviewErrors.role}
                </div>
              )}
            </div>

            {/* Review text */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: TEXT_SECONDARY, marginBottom: 8, letterSpacing: "0.5px", textTransform: "uppercase" }}>
                Your Review <span style={{ color: ERROR_COLOR }}>*</span>
              </label>
              <textarea
                placeholder="Tell us about your experience…"
                value={reviewForm.text}
                onChange={e => setReviewForm(f => ({ ...f, text: e.target.value }))}
                rows={4}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 12,
                  boxSizing: "border-box",
                  border: `1px solid ${reviewErrors.text ? ERROR_COLOR : (darkMode ? "#333" : "#E0E0E0")}`, // Highlight border on error
                  background: darkMode ? "#2a2a2a" : "#F8F8F8",
                  color: TEXT_PRIMARY,
                  fontSize: 14,
                  outline: "none",
                  resize: "vertical",
                  transition: "border-color 0.2s",
                  fontFamily: SPOTIFY_FONT,
                  lineHeight: 1.65
                }}
                onFocus={e => e.currentTarget.style.borderColor = ACCENT}
                onBlur={e => e.currentTarget.style.borderColor = reviewErrors.text ? ERROR_COLOR : (darkMode ? "#333" : "#E0E0E0")} // Maintain error border on blur
              />
              {/* Inline Error for Text */}
              {reviewErrors.text && (
                <div style={{ color: ERROR_COLOR, fontSize: 12, marginTop: 6, fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
                  ⚠ {reviewErrors.text}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={reviewSubmitting}
              onClick={handleSubmit}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: 12,
                border: "none",
                background: ACCENT,
                color: "#000",
                fontSize: 15,
                fontWeight: 800,
                cursor: reviewSubmitting ? "not-allowed" : "pointer",
                opacity: reviewSubmitting ? 0.7 : 1,
                transition: "all 0.2s",
                letterSpacing: "0.3px",
                fontFamily: SPOTIFY_FONT
              }}
              onMouseEnter={e => { if (!reviewSubmitting) e.currentTarget.style.background = ACCENT_HOVER; }}
              onMouseLeave={e => { e.currentTarget.style.background = ACCENT; }}
            >
              {reviewSubmitting ? "Submitting…" : "Submit Review"}
            </button>

            <p style={{ fontSize: 12, color: TEXT_SECONDARY, textAlign: "center", marginTop: 12, opacity: 0.7 }}>
              Reviews are moderated and published after approval.
            </p>
          </div>
        </div>
      </section>

      {/* ── BLOG PREVIEW ─────────────────────────────────────────── */}
      <section className="section-padding" style={{ padding: "100px 24px" }}>
        {/* ... Blog section content remains the same ... */}
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div className="section-center" style={{ textAlign: "center", marginBottom: 60 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 9999, padding: "6px 14px", marginBottom: 16 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
              <span style={{ color: ACCENT, fontSize: 13, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>Insights</span>
            </div>
            <h2 style={{ fontSize: 44, fontWeight: 900, color: TEXT_PRIMARY, margin: "12px 0 16px" }}>
              Latest <span style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Articles</span>
            </h2>
            <p style={{ color: TEXT_SECONDARY, fontSize: 17, maxWidth: 500, margin: "0 auto", lineHeight: 1.6 }}>Stay ahead with expert insights on AI trends, best practices, and innovations.</p>
          </div>

          <div className="card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {blogs.slice(0, 3).map((b, i) => (
              <div key={i} style={{ ...card, borderRadius: 12, overflow: "hidden", cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = darkMode ? BG_ELEVATED_DARK_HOVER : BG_ELEVATED_LIGHT_HOVER; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = card.background; e.currentTarget.style.transform = "translateY(0)"; }}
                onClick={() => setActivePage("Blog")}
              >
                {b.img && (b.img.startsWith("data:image") || b.img.startsWith("http") || b.img.startsWith("/")) ? (
                  <div style={{ height: 140, overflow: "hidden" }}>
                    <img src={b.img} alt={b.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                ) : (
                  <div style={{ height: 140, background: darkMode ? "#222" : "#F2F2F2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 54 }}>
                    {b.coverImage || b.icon || "📝"}
                  </div>
                )}
                <div style={{ padding: 20 }}>
                  <span style={{ fontSize: 11, color: ACCENT, background: `${ACCENT}12`, padding: "4px 10px", borderRadius: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{b.tag}</span>
                  <h3 style={{ fontSize: 17, fontWeight: 800, color: TEXT_PRIMARY, margin: "12px 0 8px", lineHeight: 1.3 }}>{b.title}</h3>
                  <p style={{ fontSize: 14, color: TEXT_SECONDARY, lineHeight: 1.5, marginBottom: 14 }}>{b.excerpt}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: TEXT_SECONDARY, fontWeight: 500 }}>
                    <span>{b.author}</span>
                    <span>{b.readTime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 40 }}>
            <button onClick={() => setActivePage("Blog")} style={{ padding: "14px 32px", borderRadius: "9999px", border: `1px solid ${BORDER}`, background: "transparent", color: ACCENT, cursor: "pointer", fontSize: 14, fontWeight: 700, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = `${ACCENT}12`; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              View All Articles →
            </button>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────── */}
      <section style={{ padding: "80px 24px", background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -80, right: -80, width: 240, height: 240, borderRadius: "50%", background: "rgba(255,255,255,0.1)" }} />
        <div style={{ position: "absolute", bottom: -60, left: -60, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
        <div className="cta-content" style={{ maxWidth: 700, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <h2 style={{ fontSize: 42, fontWeight: 900, color: "#000", marginBottom: 16, lineHeight: 1.1 }}>Ready to Transform Your Business?</h2>
          <p style={{ color: "rgba(0,0,0,0.7)", fontSize: 17, marginBottom: 32 }}>Join 150+ companies already using AI-Solution to power their operations.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button onClick={() => setActivePage("Contact")} style={{ padding: "16px 32px", borderRadius: "9999px", border: "none", background: "#000", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "transform 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.03)"}
              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
              Get Free Consultation
            </button>
            <button onClick={() => setActivePage("Projects")} style={{ padding: "16px 32px", borderRadius: "9999px", border: "1px solid rgba(0,0,0,0.2)", background: "transparent", color: "#000", fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,0,0,0.08)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
            >
              View Case Studies
            </button>
          </div>
        </div>
      </section>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        @keyframes float {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-16px); }
        }

        /* Optional: Smooth scrolling & selection styling */
        html { scroll-behavior: smooth; }
        ::selection { background: ${ACCENT}30; color: ${darkMode ? "#fff" : "#000"}; }
      `}</style>
    </div>
  );
}