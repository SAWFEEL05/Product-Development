import { useState } from "react";

// ── Field component defined OUTSIDE ContactPage so it never gets recreated on re-render
function Field({ label, name, type = "text", as, placeholder, options, value, onChange, error, darkMode, BORDER, ERROR_COLOR, TEXT_PRIMARY, TEXT_SECONDARY }) {
  const BG_INPUT = darkMode ? "#181818" : "#F5F5F5";

  const baseInput = {
    width: "100%", padding: "12px 16px", boxSizing: "border-box",
    border: `1px solid ${error ? ERROR_COLOR : BORDER}`,
    background: BG_INPUT, color: TEXT_PRIMARY,
    fontSize: 14, outline: "none", fontWeight: 500,
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: TEXT_PRIMARY, marginBottom: 8, letterSpacing: "0.3px" }}>
        {label}
      </label>

      {as === "select" ? (
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            ...baseInput, borderRadius: 9999, appearance: "none",
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='${encodeURIComponent(TEXT_SECONDARY)}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat: "no-repeat", backgroundPosition: "right 16px center", backgroundSize: "16px",
          }}
          onFocus={e => e.target.style.borderColor = "#1DB954"}
          onBlur={e => e.target.style.borderColor = error ? ERROR_COLOR : BORDER}
        >
          <option value="">Select {label.replace(" *","")}</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>

      ) : as === "textarea" ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={5}
          placeholder={placeholder}
          style={{ ...baseInput, borderRadius: 16, resize: "vertical", lineHeight: 1.6 }}
          onFocus={e => e.target.style.borderColor = "#1DB954"}
          onBlur={e => e.target.style.borderColor = error ? ERROR_COLOR : BORDER}
        />

      ) : (
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ ...baseInput, borderRadius: 9999 }}
          onFocus={e => e.target.style.borderColor = "#1DB954"}
          onBlur={e => e.target.style.borderColor = error ? ERROR_COLOR : BORDER}
        />
      )}

      {error && (
        <div style={{ color: ERROR_COLOR, fontSize: 12, marginTop: 6, fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
          ⚠ {error}
        </div>
      )}
    </div>
  );
}

export default function ContactPage({ darkMode }) {
  const [form, setForm] = useState({
    fullName: "", email: "", phone: "",
    company: "", country: "", jobTitle: "", message: ""
  });
  const [errors, setErrors]       = useState({});
  const [status, setStatus]       = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Design tokens
  const ACCENT       = "#1DB954";
  const ACCENT_HOVER = "#1ED760";
  const BG_DARK      = "#121212";
  const BG_EL_DARK   = "#181818";
  const BG_EL_DARK_H = "#282828";
  const BG_LIGHT     = "#FFFFFF";
  const BG_EL_LIGHT  = "#F5F5F5";
  const BG_EL_LIGHT_H= "#EBEBEB";
  const BORDER       = darkMode ? "#333333" : "#E5E5E5";
  const TEXT_PRIMARY   = darkMode ? "#FFFFFF" : "#191414";
  const TEXT_SECONDARY = darkMode ? "#B3B3B3" : "#535353";
  const TEXT_MUTED     = darkMode ? "#6A6A6A" : "#737373";
  const ERROR_COLOR    = "#E91E63";
  const FONT = "'Circular Std','Inter',system-ui,-apple-system,sans-serif";

  const surface  = darkMode ? BG_DARK  : BG_LIGHT;
  const cardBg   = darkMode ? BG_EL_DARK  : BG_EL_LIGHT;
  const cardBgH  = darkMode ? BG_EL_DARK_H : BG_EL_LIGHT_H;

  const countries = [
    "United States","United Kingdom","Canada","Australia","India",
    "Germany","France","Singapore","Japan","UAE","Nepal","Other"
  ];

  const set = (name) => (val) => setForm(f => ({ ...f, [name]: val }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim())                              e.fullName  = "Full name is required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email is required";
    if (!form.phone.trim())                                 e.phone    = "Phone is required";
    if (!form.company.trim())                               e.company  = "Company is required";
    if (!form.country)                                      e.country  = "Country is required";
    if (!form.jobTitle.trim())                              e.jobTitle = "Job title is required";
    if (!form.message.trim() || form.message.length < 20)  e.message  = "Message must be at least 20 characters";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.fullName, email: form.email, phone: form.phone,
          company: form.company, country: form.country,
          jobTitle: form.jobTitle, message: form.message
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Submission failed");
      setStatus("success");
      setForm({ fullName:"", email:"", phone:"", company:"", country:"", jobTitle:"", message:"" });
    } catch (err) {
      setStatus("error");
      setErrors(prev => ({ ...prev, submit: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  // Shared props passed to every Field
  const fieldProps = { darkMode, BORDER, ERROR_COLOR, TEXT_PRIMARY, TEXT_SECONDARY };

  return (
    <div style={{ color: TEXT_PRIMARY, fontFamily: FONT, WebkitFontSmoothing: "antialiased", paddingTop: 80 }}>
      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 768px) {
          .contact-grid { grid-template-columns: 1fr !important; gap: 24px !important; }
          .form-grid { grid-template-columns: 1fr !important; }
          .info-card { padding: 16px !important; }
        }
        @media (max-width: 480px) {
          .contact-hero h1 { font-size: 36px !important; }
          .contact-hero p { font-size: 16px !important; }
          .contact-section { padding: 40px 16px 80px !important; }
          .form-card { padding: 24px !important; }
        }
      `}</style>

      {/* ── HERO */}
      <section className="contact-hero" style={{ padding: "80px 24px 60px", textAlign: "center", background: surface }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: `${ACCENT}12`, border: `1px solid ${ACCENT}25`, borderRadius: 9999, padding: "6px 14px", marginBottom: 16 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT, display: "inline-block" }} />
          <span style={{ color: ACCENT, fontSize: 13, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase" }}>Get In Touch</span>
        </div>
        <h1 style={{ fontSize: 54, fontWeight: 900, letterSpacing: "-1px", margin: "16px 0 16px", color: TEXT_PRIMARY }}>
          Contact{" "}
          <span style={{ background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT_HOVER})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Us
          </span>
        </h1>
        <p style={{ color: TEXT_SECONDARY, fontSize: 17, maxWidth: 520, margin: "0 auto", lineHeight: 1.7 }}>
          Ready to transform your business with AI? Let's talk. We respond within 2 hours.
        </p>
      </section>

      {/* ── FORM + INFO */}
      <section className="contact-section" style={{ padding: "60px 24px 100px" }}>
        <div className="contact-grid" style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 2fr", gap: 32 }}>

          {/* Info cards */}
          <div>
            {[
              { icon: "📧", label: "Email Us",       value: "info@ai-solution.com",              muted: "We reply within 2 hours" },
              { icon: "📞", label: "Call Us",         value: "+1 (555) 123-4567",                 muted: "Mon–Fri, 9am–6pm EST" },
              { icon: "📍", label: "Visit Us",        value: "123 Tech Park, Silicon Valley, CA", muted: "" },
              { icon: "🕐", label: "Working Hours",   value: "Monday – Friday",                   muted: "9:00 AM – 6:00 PM EST" },
            ].map((c, i) => (
              <div key={i} className="info-card"
                style={{ background: cardBg, border: `1px solid ${BORDER}`, borderRadius: 16, padding: "18px 20px", marginBottom: 16, display: "flex", gap: 14, alignItems: "flex-start", transition: "all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = cardBgH}
                onMouseLeave={e => e.currentTarget.style.background = cardBg}
              >
                <span style={{ fontSize: 24, marginTop: 2 }}>{c.icon}</span>
                <div>
                  <div style={{ fontSize: 11, color: TEXT_MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 4 }}>{c.label}</div>
                  <div style={{ fontSize: 14, color: TEXT_PRIMARY, fontWeight: 600 }}>{c.value}</div>
                  {c.muted && <div style={{ fontSize: 12, color: TEXT_SECONDARY, marginTop: 2 }}>{c.muted}</div>}
                </div>
              </div>
            ))}
          </div>

          {/* Form card */}
          <div className="form-card" style={{ background: cardBg, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 36 }}>
            {status === "success" ? (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{ fontSize: 64, marginBottom: 24 }}>✅</div>
                <h3 style={{ fontSize: 24, fontWeight: 800, color: TEXT_PRIMARY, marginBottom: 12 }}>Message Sent!</h3>
                <p style={{ color: TEXT_SECONDARY, marginBottom: 28, lineHeight: 1.6 }}>
                  Thank you for reaching out. Our team will get back to you within 2 business hours.
                </p>
                <button
                  onClick={() => setStatus(null)}
                  style={{ padding: "14px 32px", borderRadius: 9999, border: "none", background: ACCENT, color: "#000", cursor: "pointer", fontWeight: 700, fontSize: 15, transition: "all 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.background = ACCENT_HOVER}
                  onMouseLeave={e => e.currentTarget.style.background = ACCENT}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: TEXT_PRIMARY, marginBottom: 28, letterSpacing: "-0.3px" }}>
                  Send Us a Message
                </h2>

                <div className="form-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>
                  <Field label="Full Name *"      name="fullName" placeholder="John Smith"           value={form.fullName} onChange={set("fullName")} error={errors.fullName} {...fieldProps} />
                  <Field label="Email Address *"  name="email"    type="email" placeholder="john@company.com" value={form.email} onChange={set("email")} error={errors.email} {...fieldProps} />
                  <Field label="Phone Number *"   name="phone"    placeholder="+1 (555) 000-0000"   value={form.phone}    onChange={set("phone")}    error={errors.phone}    {...fieldProps} />
                  <Field label="Company Name *"   name="company"  placeholder="Your Company"         value={form.company}  onChange={set("company")}  error={errors.company}  {...fieldProps} />
                  <Field label="Country *"        name="country"  as="select" options={countries}    value={form.country}  onChange={set("country")}  error={errors.country}  {...fieldProps} />
                  <Field label="Job Title *"      name="jobTitle" placeholder="VP of Technology"     value={form.jobTitle} onChange={set("jobTitle")} error={errors.jobTitle} {...fieldProps} />
                </div>

                <Field label="Message *" name="message" as="textarea"
                  placeholder="Tell us about your project, goals, and how we can help (min. 20 characters)…"
                  value={form.message} onChange={set("message")} error={errors.message} {...fieldProps}
                />

                <button
                  type="submit" disabled={submitting}
                  style={{ width: "100%", padding: "14px", borderRadius: 9999, border: "none", background: ACCENT, color: "#000", fontSize: 15, fontWeight: 700, cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.2s", letterSpacing: "0.2px", fontFamily: FONT }}
                  onMouseEnter={e => { if (!submitting) e.currentTarget.style.background = ACCENT_HOVER; }}
                  onMouseLeave={e => { e.currentTarget.style.background = ACCENT; }}
                >
                  {submitting ? (
                    <>
                      <span style={{ width: 16, height: 16, border: "2px solid rgba(0,0,0,0.3)", borderTopColor: "#000", borderRadius: "50%", animation: "spin 0.8s linear infinite", display: "inline-block" }} />
                      Sending…
                    </>
                  ) : "Send Message →"}
                </button>

                {(errors.submit || status === "error") && (
                  <div style={{ color: ERROR_COLOR, fontSize: 13, marginTop: 12, fontWeight: 500, textAlign: "center", background: `${ERROR_COLOR}15`, padding: "10px 16px", borderRadius: 12 }}>
                    ⚠ {errors.submit || "Something went wrong. Please try again."}
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}