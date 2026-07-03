// // ─────────────────────────────────────────────────────────────────────────────
// // ChatBot.jsx  —  Hybrid AI Chatbot (FAQ + Groq)
// // ─────────────────────────────────────────────────────────────────────────────
// import { useState, useRef } from "react";

// // ╔══════════════════════════════════════════════════════════════════════════╗
// // ║  🔑 PASTE YOUR NEW GROQ API KEY HERE                                    ║
// // ╚══════════════════════════════════════════════════════════════════════════╝
// const GROQ_API_KEY = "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"; // ⚠️ PASTE YOUR NEW KEY HERE

// // Recommended model
// const MODEL = "llama-3.3-70b-versatile";

// // ─────────────────────────────────────────────────────────────────────────────
// // PREDEFINED FAQ  (regex word-boundary matching — no false positives)
// // ─────────────────────────────────────────────────────────────────────────────
// const FAQ = [
//   {
//     patterns: [/\bhi\b/, /\bhello\b/, /\bhey\b/, /\bhowdy\b/, /\bgreetings\b/,
//                /\bgood morning\b/, /\bgood evening\b/, /\bgood afternoon\b/],
//     answer: "Hello! 👋 Welcome to AI-Solution. I'm your AI assistant powered by Groq.\n\nAsk me anything — our services, pricing, demos, or even general questions!",
//   },
//   {
//     patterns: [/\bservices?\b/, /\bwhat do you (offer|provide|do)\b/, /\bcapabilities\b/],
//     answer: "We offer a full suite of AI services:\n\n⚡ AI Chatbot Development — intelligent, context-aware bots\n🤖 Virtual Assistant Solutions — voice & text assistants\n🔄 Workflow Automation — end-to-end process automation\n🛠️ Software Prototyping — rapid AI-powered prototypes\n🎯 AI Consulting — strategy, architecture & roadmaps\n💼 Digital Employee Experience — HR & ops AI platforms\n\nWhich one interests you most?",
//   },
//   {
//     patterns: [/\bcontact\b/, /\bsupport\b/, /\beach (us|out)\b/, /\bemail\b/, /\bphone number\b/,
//                /\bhow (to|can i) (contact|reach)\b/],
//     answer: "You can reach us through:\n\n📧 Email: info@ai-solution.com\n📞 Phone: +1 (555) 123-4567\n📝 Contact Page: fastest response — usually within 2 hours!\n\nWe're happy to help.",
//   },
//   {
//     patterns: [/\bdemo\b/, /\btrial\b/, /\bdemonstration\b/, /\bshow me (how|it works)\b/],
//     answer: "We'd love to show you a live demo! 🎬\n\nFill out the Contact form and mention 'demo request'. Our team will schedule a free session within 24 hours — zero commitment.",
//   },
//   {
//     patterns: [/\bpric(e|ing|es)\b/, /\bcost\b/, /\bhow much\b/, /\bbudget\b/, /\bfee\b/, /\bquote\b/],
//     answer: "Our pricing is fully customized per project scope. 💡\n\nWe offer free consultations to assess your needs and give a tailored quote — no hidden fees, ever.\n\nWant to book a free consultation?",
//   },
//   {
//     patterns: [/\bchatbot\b/, /\bbot development\b/, /\bbuild (a |an )?bot\b/],
//     answer: "Our AI Chatbot Development creates intelligent, context-aware bots with advanced NLP. 🤖\n\nKey features:\n• Multi-platform (web, mobile, WhatsApp, Slack)\n• Custom knowledge base training\n• Seamless CRM integrations\n• Analytics & conversation insights",
//   },
//   {
//     patterns: [/\bautomation\b/, /\bautomate\b/, /\bworkflow automation\b/, /\brpa\b/],
//     answer: "Our Workflow Automation eliminates manual work and scales your operations. ⚙️\n\nClients have saved 2,000+ man-hours per month. Want to learn more?",
//   },
//   {
//     patterns: [/\bwho are you\b/, /\babout (you|the company|ai-solution)\b/, /\bwhat is ai-solution\b/,
//                /\btell me about (yourself|your company)\b/],
//     answer: "AI-Solution is a leading AI consultancy specializing in enterprise-grade AI solutions. 🌐\n\nWe've delivered 50+ projects across fintech, retail, and HR — with a 98% client satisfaction rate.",
//   },
//   {
//     patterns: [/\bthank(s| you)\b/, /\bappreciate\b/, /\bperfect\b/, /\bgreat( job)?\b/],
//     answer: "You're welcome! 😊 Is there anything else I can help you with?",
//   },
//   {
//     patterns: [/\bportfolio\b/, /\bcase stud(y|ies)\b/, /\bpast (projects?|work)\b/],
//     answer: "Check our Projects page for the full portfolio! 🚀\n\nHighlights:\n• 70% inquiry automation for a tech corp\n• 2,000+ hours/month saved for a financial firm\n• 5,000-employee HR platform for a global tech company",
//   },
//   {
//     patterns: [/\bsecur(e|ity)\b/, /\bprivacy\b/, /\bgdpr\b/, /\bcompliance\b/, /\bencrypt\b/],
//     answer: "Security is our top priority. 🔒\n\nWe follow GDPR, SOC 2, and industry-specific standards. All data is encrypted in transit and at rest. NDAs and DPAs signed as standard.",
//   },
// ];

// // ─────────────────────────────────────────────────────────────────────────────
// // SYSTEM PROMPT — tells Groq about the company AND allows general questions
// // ─────────────────────────────────────────────────────────────────────────────
// const SYSTEM_PROMPT = `You are a helpful AI assistant for AI-Solution, an AI consultancy.

// COMPANY INFO:
// - Services: AI Chatbot Development, Virtual Assistant Solutions, Workflow Automation, Software Prototyping, AI Consulting, Digital Employee Experience
// - Contact: info@ai-solution.com | +1 (555) 123-4567
// - Stats: 50+ projects, 98% client satisfaction
// - Pricing: always customized, free consultations available

// YOUR RULES:
// - Answer ALL questions — company-related AND general (date, math, coding, science, anything)
// - Be friendly, concise, use emojis naturally
// - For project pricing/timelines always say a free consultation is needed
// - Never refuse to answer`;

// // ─────────────────────────────────────────────────────────────────────────────
// // FAQ MATCHER
// // ─────────────────────────────────────────────────────────────────────────────
// function matchFAQ(msg) {
//   const lower = msg.toLowerCase().trim();
//   for (const entry of FAQ) {
//     if (entry.patterns.some(p => p.test(lower))) return entry.answer;
//   }
//   return null;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // GROQ CALLER — uses OpenAI-compatible endpoint
// // ─────────────────────────────────────────────────────────────────────────────
// let _busy = false; // simple lock so rapid clicks don't fire concurrent requests

// async function askGroq(userMessage, history) {
//   const messages = [
//     {
//       role: "system",
//       content: SYSTEM_PROMPT,
//     },
//   ];

//   // Last 6 messages for context
//   history.slice(-6).forEach((m) => {
//     messages.push({
//       role: m.from === "user" ? "user" : "assistant",
//       content: m.text,
//     });
//   });

//   messages.push({
//     role: "user",
//     content: userMessage,
//   });

//   try {
//     const response = await fetch(
//       "https://api.groq.com/openai/v1/chat/completions",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${GROQ_API_KEY}`,
//         },
//         body: JSON.stringify({
//           model: MODEL,
//           messages,
//           temperature: 0.7,
//           max_tokens: 500,
//         }),
//       }
//     );

//     // Added robust text parsing to easily catch exact Groq errors in DevTools
//     const text = await response.text();
//     console.log("Groq Raw Response:", text);
    
//     let data;
//     try {
//       data = JSON.parse(text);
//     } catch (e) {
//       return `❌ Error: Failed to parse Groq response.`;
//     }

//     if (!response.ok) {
//       return `❌ Error: ${data?.error?.message || "Unknown error"}`;
//     }

//     return (
//       data?.choices?.[0]?.message?.content ||
//       "Sorry, I couldn't generate a response."
//     );
//   } catch (error) {
//     console.error(error);
//     return "⚠️ Unable to connect to Groq right now.";
//   }
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // COMPONENT
// // ─────────────────────────────────────────────────────────────────────────────
// export default function ChatBot() {
//   const [open,    setOpen]    = useState(false);
//   const [msgs,    setMsgs]    = useState([{
//     id: 1, from: "bot", isWelcome: true,
//     text: "Hi! 👋 I'm your AI-Solution assistant — powered by Groq AI.\n\nAsk me anything: services, pricing, demos, or general questions like today's date, coding help, and more!",
//   }]);
//   const [input,   setInput]   = useState("");
//   const [typing,  setTyping]  = useState(false);
//   const [aiMode,  setAiMode]  = useState(false);
//   const bottomRef = useRef(null);

//   const G = "#1DB954", GH = "#1ED760";
//   const BG = "#121212", EL = "#1e1e1e", EL2 = "#2a2a2a", BD = "#333";
//   const T1 = "#fff", T2 = "#aaa";
//   const FONT = "'Inter',system-ui,sans-serif";

//   const scrollDown = () => setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 60);

//   const send = async (text) => {
//     const val = (text || input).trim();
//     if (!val || typing || _busy) return;

//     _busy = true;
//     const userMsg = { id: Date.now(), from: "user", text: val };
//     setMsgs(prev => [...prev, userMsg]);
//     setInput("");
//     setTyping(true);
//     scrollDown();

//     const faqHit = matchFAQ(val);

//     if (faqHit) {
//       await new Promise(r => setTimeout(r, 400 + Math.random() * 200));
//       setAiMode(false);
//       setTyping(false);
//       setMsgs(prev => [...prev, { id: Date.now()+1, from:"bot", text:faqHit, source:"faq" }]);
//       scrollDown();
//     } else {
//       setAiMode(true);
//       // Snapshot history BEFORE new user msg (state update is async)
//       const snap = msgs.filter(m => !m.isWelcome);
//       const answer = await askGroq(val, snap);
//       setTyping(false);
//       setMsgs(prev => [...prev, { id: Date.now()+1, from:"bot", text:answer, source:"groq" }]);
//       scrollDown();
//     }
//     _busy = false;
//   };

//   const quickQ = ["What services do you offer?", "How can I get a demo?", "What's your pricing?", "What day is today?"];

//   const renderText = (t) => t.split("\n").map((line, i, a) => <span key={i}>{line}{i < a.length-1 && <br/>}</span>);

//   return (
//     <>
//       {/* FAB */}
//       <button
//         onClick={() => setOpen(o => !o)}
//         style={{ position:"fixed", bottom:24, right:24, zIndex:1000, width:58, height:58, borderRadius:"50%",
//           background: open ? EL2 : G, border: open ? `1px solid ${BD}` : "none",
//           cursor:"pointer", fontSize: open ? 18 : 24, color: open ? T1 : "#000",
//           display:"flex", alignItems:"center", justifyContent:"center",
//           boxShadow: open ? "none" : `0 8px 28px ${G}55`, transition:"all 0.2s", fontFamily:FONT }}
//         onMouseEnter={e => { if (!open) e.currentTarget.style.background = GH; }}
//         onMouseLeave={e => { if (!open) e.currentTarget.style.background = open ? EL2 : G; }}
//       >
//         {open ? "✕" : "💬"}
//         {!open && <span style={{ position:"absolute", top:1, right:1, width:13, height:13, borderRadius:"50%", background:GH, border:"2px solid #121212" }} />}
//       </button>

//       {/* Chat panel */}
//       {open && (
//         <div style={{ position:"fixed", bottom:96, right:24, zIndex:999, width:360, maxHeight:570,
//           background:BG, borderRadius:20, border:`1px solid ${BD}`,
//           boxShadow:"0 24px 80px #000a, 0 0 0 1px #fff08",
//           display:"flex", flexDirection:"column", overflow:"hidden",
//           fontFamily:FONT, WebkitFontSmoothing:"antialiased", animation:"slideUp 0.2s ease" }}>

//           {/* Header */}
//           <div style={{ padding:"14px 16px", background:"linear-gradient(135deg,#0a6628,#1DB954)",
//             display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
//             <div style={{ width:38, height:38, borderRadius:12, background:"rgba(0,0,0,0.2)",
//               display:"flex", alignItems:"center", justifyContent:"center", fontSize:19 }}>🤖</div>
//             <div style={{ flex:1 }}>
//               <div style={{ color:"#000", fontWeight:800, fontSize:14 }}>AI Assistant</div>
//               <div style={{ color:"rgba(0,0,0,0.6)", fontSize:11, display:"flex", alignItems:"center", gap:5 }}>
//                 <span style={{ width:6, height:6, borderRadius:"50%", background:"#000", opacity:0.5, display:"inline-block" }} />
//                 Powered by Groq AI
//               </div>
//             </div>
//             <div style={{ fontSize:10, fontWeight:800, color:"#000", background:"rgba(0,0,0,0.15)", padding:"4px 10px", borderRadius:9999 }}>✦ GROQ</div>
//           </div>

//           {/* Messages */}
//           <div style={{ flex:1, overflowY:"auto", padding:"14px 14px 8px", display:"flex", flexDirection:"column", gap:10 }}>
//             {msgs.map(m => (
//               <div key={m.id} style={{ display:"flex", justifyContent: m.from==="user" ? "flex-end" : "flex-start", gap:8, alignItems:"flex-end" }}>
//                 {m.from === "bot" && (
//                   <div style={{ width:28, height:28, borderRadius:8, flexShrink:0,
//                     background:"linear-gradient(135deg,#0a6628,#1DB954)",
//                     display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>🤖</div>
//                 )}
//                 <div style={{ maxWidth:"78%", display:"flex", flexDirection:"column", alignItems: m.from==="user" ? "flex-end" : "flex-start", gap:3 }}>
//                   <div style={{ padding:"10px 14px",
//                     borderRadius: m.from==="user" ? "18px 18px 4px 18px" : "4px 18px 18px 18px",
//                     background: m.from==="user" ? G : EL,
//                     color: m.from==="user" ? "#000" : T1,
//                     fontSize:13.5, lineHeight:1.6, fontWeight:500,
//                     border: m.from==="bot" ? `1px solid ${BD}` : "none" }}>
//                     {renderText(m.text)}
//                   </div>
//                   {m.from==="bot" && m.source && (
//                     <span style={{ fontSize:10, color: m.source==="groq" ? G : T2, marginLeft:4, fontWeight:700, opacity:0.75 }}>
//                       {m.source==="groq" ? "✦ Groq AI" : "📋 FAQ"}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             ))}

//             {/* Typing indicator */}
//             {typing && (
//               <div style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
//                 <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#0a6628,#1DB954)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>🤖</div>
//                 <div style={{ padding:"12px 16px", borderRadius:"4px 18px 18px 18px", background:EL, border:`1px solid ${BD}`, display:"flex", gap:5, alignItems:"center" }}>
//                   {[0,1,2].map(i => <span key={i} style={{ width:7, height:7, borderRadius:"50%", background:G, display:"inline-block", animation:"bounce 1.1s infinite", animationDelay:`${i*0.18}s` }} />)}
//                   {aiMode && <span style={{ fontSize:10, color:G, marginLeft:5, fontWeight:700 }}>AI thinking…</span>}
//                 </div>
//               </div>
//             )}
//             <div ref={bottomRef} />
//           </div>

//           {/* Quick questions */}
//           {msgs.length <= 1 && (
//             <div style={{ padding:"0 14px 10px", display:"flex", flexWrap:"wrap", gap:7, flexShrink:0 }}>
//               {quickQ.map(q => (
//                 <button key={q} onClick={() => send(q)} style={{ fontSize:11.5, background:EL, color:T2,
//                   border:`1px solid ${BD}`, borderRadius:9999, padding:"6px 12px",
//                   cursor:"pointer", fontWeight:500, transition:"all 0.15s", fontFamily:FONT }}
//                   onMouseEnter={e => { e.currentTarget.style.borderColor=G; e.currentTarget.style.color=G; }}
//                   onMouseLeave={e => { e.currentTarget.style.borderColor=BD; e.currentTarget.style.color=T2; }}
//                 >{q}</button>
//               ))}
//             </div>
//           )}

//           {/* Input */}
//           <div style={{ padding:"10px 12px", borderTop:`1px solid ${BD}`, display:"flex", gap:9, flexShrink:0, background:EL }}>
//             <input value={input} onChange={e => setInput(e.target.value)}
//               onKeyDown={e => e.key==="Enter" && !typing && send()}
//               placeholder="Ask anything…" disabled={typing}
//               style={{ flex:1, background:BG, border:`1px solid ${BD}`, borderRadius:9999,
//                 padding:"10px 16px", color:T1, fontSize:13.5, outline:"none",
//                 fontWeight:500, transition:"border-color 0.2s", fontFamily:FONT, opacity: typing ? 0.6 : 1 }}
//               onFocus={e => e.target.style.borderColor=G}
//               onBlur={e => e.target.style.borderColor=BD}
//             />
//             <button onClick={() => send()} disabled={typing || !input.trim()} style={{
//               width:42, height:42, borderRadius:"50%",
//               background: (typing || !input.trim()) ? EL2 : G, border:"none",
//               cursor:(typing || !input.trim()) ? "not-allowed" : "pointer",
//               color:(typing || !input.trim()) ? T2 : "#000",
//               fontSize:16, display:"flex", alignItems:"center", justifyContent:"center",
//               transition:"all 0.2s", flexShrink:0 }}
//               onMouseEnter={e => { if (!typing && input.trim()) e.currentTarget.style.background=GH; }}
//               onMouseLeave={e => { if (!typing && input.trim()) e.currentTarget.style.background=G; }}
//             >➤</button>
//           </div>

//           {/* Footer */}
//           <div style={{ padding:"7px 14px", background:EL, borderTop:`1px solid ${BD}`, flexShrink:0 }}>
//             <p style={{ fontSize:10, color:T2, margin:0, textAlign:"center", opacity:0.5 }}>✦ Hybrid AI · Instant FAQ + Groq for everything else</p>
//           </div>
//         </div>
//       )}

//       <style>{`
//         @keyframes bounce{0%,100%{transform:translateY(0);opacity:0.4}50%{transform:translateY(-5px);opacity:1}}
//         @keyframes slideUp{from{opacity:0;transform:translateY(14px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
//         ::-webkit-scrollbar{width:5px}
//         ::-webkit-scrollbar-track{background:transparent}
//         ::-webkit-scrollbar-thumb{background:#333;border-radius:4px}
//       `}</style>
//     </>
//   );
// }

// ─────────────────────────────────────────────────────────────────────────────
// ChatBot.jsx  —  Hybrid AI Chatbot (FAQ + Groq) [RESIZABLE]
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useRef, useEffect } from "react";

// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  🔑 PASTE YOUR NEW GROQ API KEY HERE                                    ║
// ║  ⚠️  REMEMBER TO REVOKE THE OLD KEY YOU EXPOSED PREVIOUSLY!              ║
// ╚══════════════════════════════════════════════════════════════════════════╝
const GROQ_API_KEY = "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";

// Recommended model
const MODEL = "llama-3.3-70b-versatile";

// ─────────────────────────────────────────────────────────────────────────────
// PREDEFINED FAQ  (regex word-boundary matching — no false positives)
// ─────────────────────────────────────────────────────────────────────────────
const FAQ = [
  {
    patterns: [/\bhi\b/, /\bhello\b/, /\bhey\b/, /\bhowdy\b/, /\bgreetings\b/,
               /\bgood morning\b/, /\bgood evening\b/, /\bgood afternoon\b/],
    answer: "Hello! 👋 Welcome to AI-Solution. I'm your AI assistant powered by Groq.\n\nAsk me anything — our services, pricing, demos, or even general questions!",
  },
  {
    patterns: [/\bservices?\b/, /\bwhat do you (offer|provide|do)\b/, /\bcapabilities\b/],
    answer: "We offer a full suite of AI services:\n\n⚡ AI Chatbot Development — intelligent, context-aware bots\n🤖 Virtual Assistant Solutions — voice & text assistants\n🔄 Workflow Automation — end-to-end process automation\n🛠️ Software Prototyping — rapid AI-powered prototypes\n🎯 AI Consulting — strategy, architecture & roadmaps\n💼 Digital Employee Experience — HR & ops AI platforms\n\nWhich one interests you most?",
  },
  {
    patterns: [/\bcontact\b/, /\bsupport\b/, /\beach (us|out)\b/, /\bemail\b/, /\bphone number\b/,
               /\bhow (to|can i) (contact|reach)\b/],
    answer: "You can reach us through:\n\n📧 Email: info@ai-solution.com\n📞 Phone: +1 (555) 123-4567\n📝 Contact Page: fastest response — usually within 2 hours!\n\nWe're happy to help.",
  },
  {
    patterns: [/\bdemo\b/, /\btrial\b/, /\bdemonstration\b/, /\bshow me (how|it works)\b/],
    answer: "We'd love to show you a live demo! 🎬\n\nFill out the Contact form and mention 'demo request'. Our team will schedule a free session within 24 hours — zero commitment.",
  },
  {
    patterns: [/\bpric(e|ing|es)\b/, /\bcost\b/, /\bhow much\b/, /\bbudget\b/, /\bfee\b/, /\bquote\b/],
    answer: "Our pricing is fully customized per project scope. 💡\n\nWe offer free consultations to assess your needs and give a tailored quote — no hidden fees, ever.\n\nWant to book a free consultation?",
  },
  {
    patterns: [/\bchatbot\b/, /\bbot development\b/, /\bbuild (a |an )?bot\b/],
    answer: "Our AI Chatbot Development creates intelligent, context-aware bots with advanced NLP. 🤖\n\nKey features:\n• Multi-platform (web, mobile, WhatsApp, Slack)\n• Custom knowledge base training\n• Seamless CRM integrations\n• Analytics & conversation insights",
  },
  {
    patterns: [/\bautomation\b/, /\bautomate\b/, /\bworkflow automation\b/, /\brpa\b/],
    answer: "Our Workflow Automation eliminates manual work and scales your operations. ⚙️\n\nClients have saved 2,000+ man-hours per month. Want to learn more?",
  },
  {
    patterns: [/\bwho are you\b/, /\babout (you|the company|ai-solution)\b/, /\bwhat is ai-solution\b/,
               /\btell me about (yourself|your company)\b/],
    answer: "AI-Solution is a leading AI consultancy specializing in enterprise-grade AI solutions. 🌐\n\nWe've delivered 50+ projects across fintech, retail, and HR — with a 98% client satisfaction rate.",
  },
  {
    patterns: [/\bthank(s| you)\b/, /\bappreciate\b/, /\bperfect\b/, /\bgreat( job)?\b/],
    answer: "You're welcome! 😊 Is there anything else I can help you with?",
  },
  {
    patterns: [/\bportfolio\b/, /\bcase stud(y|ies)\b/, /\bpast (projects?|work)\b/],
    answer: "Check our Projects page for the full portfolio! 🚀\n\nHighlights:\n• 70% inquiry automation for a tech corp\n• 2,000+ hours/month saved for a financial firm\n• 5,000-employee HR platform for a global tech company",
  },
  {
    patterns: [/\bsecur(e|ity)\b/, /\bprivacy\b/, /\bgdpr\b/, /\bcompliance\b/, /\bencrypt\b/],
    answer: "Security is our top priority. 🔒\n\nWe follow GDPR, SOC 2, and industry-specific standards. All data is encrypted in transit and at rest. NDAs and DPAs signed as standard.",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// SYSTEM PROMPT — tells Groq about the company AND allows general questions
// ─────────────────────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a helpful AI assistant for AI-Solution, an AI consultancy.

COMPANY INFO:
- Services: AI Chatbot Development, Virtual Assistant Solutions, Workflow Automation, Software Prototyping, AI Consulting, Digital Employee Experience
- Contact: info@ai-solution.com | +1 (555) 123-4567
- Stats: 50+ projects, 98% client satisfaction
- Pricing: always customized, free consultations available

YOUR RULES:
- Answer ALL questions — company-related AND general (date, math, coding, science, anything)
- Be friendly, concise, use emojis naturally
- For project pricing/timelines always say a free consultation is needed
- Never refuse to answer`;

// ─────────────────────────────────────────────────────────────────────────────
// FAQ MATCHER
// ─────────────────────────────────────────────────────────────────────────────
function matchFAQ(msg) {
  const lower = msg.toLowerCase().trim();
  for (const entry of FAQ) {
    if (entry.patterns.some(p => p.test(lower))) return entry.answer;
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// GROQ CALLER
// ─────────────────────────────────────────────────────────────────────────────
let _busy = false; // simple lock so rapid clicks don't fire concurrent requests

async function askGroq(userMessage, history) {
  const messages = [
    {
      role: "system",
      content: SYSTEM_PROMPT,
    },
  ];

  // Last 6 messages for context
  history.slice(-6).forEach((m) => {
    messages.push({
      role: m.from === "user" ? "user" : "assistant",
      content: m.text,
    });
  });

  messages.push({
    role: "user",
    content: userMessage,
  });

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages,
          temperature: 0.7,
          max_tokens: 500,
        }),
      }
    );

    const data = await response.json();

    console.log("Groq Response:", data);

    if (!response.ok) {
      return `❌ Error: ${data?.error?.message || "Unknown error"}`;
    }

    return (
      data?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't generate a response."
    );
  } catch (error) {
    console.error(error);
    return "⚠️ Unable to connect to Groq right now.";
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function ChatBot() {
  const [open,    setOpen]    = useState(false);
  const [msgs,    setMsgs]    = useState([{
    id: 1, from: "bot", isWelcome: true,
    text: "Hi! 👋 I'm your AI-Solution assistant — powered by Groq AI.\n\nAsk me anything: services, pricing, demos, or general questions like today's date, coding help, and more!",
  }]);
  const [input,   setInput]   = useState("");
  const [typing,  setTyping]  = useState(false);
  const [aiMode,  setAiMode]  = useState(false);
  
  // Resizable state
  const [size, setSize] = useState({ width: 360, height: 570 });
  const isResizing = useRef(false);
  const startRef = useRef({ x: 0, y: 0, width: 0, height: 0 });

  const bottomRef = useRef(null);

  const G = "#1DB954", GH = "#1ED760";
  const BG = "#121212", EL = "#1e1e1e", EL2 = "#2a2a2a", BD = "#333";
  const T1 = "#fff", T2 = "#aaa";
  const FONT = "'Inter',system-ui,sans-serif";

  const scrollDown = () => setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 60);

  const send = async (text) => {
    const val = (text || input).trim();
    if (!val || typing || _busy) return;

    _busy = true;
    const userMsg = { id: Date.now(), from: "user", text: val };
    setMsgs(prev => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    scrollDown();

    const faqHit = matchFAQ(val);

    if (faqHit) {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 200));
      setAiMode(false);
      setTyping(false);
      setMsgs(prev => [...prev, { id: Date.now()+1, from:"bot", text:faqHit, source:"faq" }]);
      scrollDown();
    } else {
      setAiMode(true);
      // Snapshot history BEFORE new user msg (state update is async)
      const snap = msgs.filter(m => !m.isWelcome);
      const answer = await askGroq(val, snap);
      setTyping(false);
      setMsgs(prev => [...prev, { id: Date.now()+1, from:"bot", text:answer, source:"groq" }]);
      scrollDown();
    }
    _busy = false;
  };

  const quickQ = ["What services do you offer?", "How can I get a demo?", "What's your pricing?", "What day is today?"];
  const renderText = (t) => t.split("\n").map((line, i, a) => <span key={i}>{line}{i < a.length-1 && <br/>}</span>);

  // ─────────────────────────────────────────────────────────────────────────────
  // RESIZE LOGIC
  // ─────────────────────────────────────────────────────────────────────────────
  const handleMouseDown = (e) => {
    e.preventDefault();
    isResizing.current = true;
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height,
    };
    document.body.style.userSelect = 'none'; // Prevent text selection while dragging
    document.body.style.cursor = 'nesw-resize';
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing.current) return;
      
      // Calculate distance moved (inverted because we are dragging from top-left)
      const dx = startRef.current.x - e.clientX;
      const dy = startRef.current.y - e.clientY;
      
      let newWidth = startRef.current.width + dx;
      let newHeight = startRef.current.height + dy;
      
      // Enforce min/max limits
      newWidth = Math.max(320, Math.min(800, window.innerWidth - 48, newWidth));
      newHeight = Math.max(400, Math.min(window.innerHeight - 120, newHeight));
      
      setSize({ width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => {
      if (isResizing.current) {
        isResizing.current = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{ position:"fixed", bottom:24, right:24, zIndex:1000, width:58, height:58, borderRadius:"50%",
          background: open ? EL2 : G, border: open ? `1px solid ${BD}` : "none",
          cursor:"pointer", fontSize: open ? 18 : 24, color: open ? T1 : "#000",
          display:"flex", alignItems:"center", justifyContent:"center",
          boxShadow: open ? "none" : `0 8px 28px ${G}55`, transition:"all 0.2s", fontFamily:FONT }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.background = GH; }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.background = open ? EL2 : G; }}
      >
        {open ? "✕" : "💬"}
        {!open && <span style={{ position:"absolute", top:1, right:1, width:13, height:13, borderRadius:"50%", background:GH, border:"2px solid #121212" }} />}
      </button>

      {/* Chat panel */}
      {open && (
        <div style={{ 
          position:"fixed", bottom:96, right:24, zIndex:999, 
          width: size.width, height: size.height, // Dynamic size
          background:BG, borderRadius:20, border:`1px solid ${BD}`,
          boxShadow:"0 24px 80px #000a, 0 0 0 1px #fff08",
          display:"flex", flexDirection:"column", overflow:"hidden",
          fontFamily:FONT, WebkitFontSmoothing:"antialiased", animation:"slideUp 0.2s ease" 
        }}>
          
          {/* Resize Handle (Top-Left Corner) */}
          <div
            onMouseDown={handleMouseDown}
            style={{
              position: 'absolute',
              top: 8,
              left: 8,
              width: 20,
              height: 20,
              cursor: 'nesw-resize',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.6,
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = 1}
            onMouseLeave={e => e.currentTarget.style.opacity = 0.6}
            title="Drag to resize"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 11L11 1M1 7L7 1M1 3L3 1" stroke="rgba(0,0,0,0.4)" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>

          {/* Header */}
          <div style={{ padding:"14px 16px", background:"linear-gradient(135deg,#0a6628,#1DB954)",
            display:"flex", alignItems:"center", gap:12, flexShrink:0 }}>
            <div style={{ width:38, height:38, borderRadius:12, background:"rgba(0,0,0,0.2)",
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:19 }}>🤖</div>
            <div style={{ flex:1 }}>
              <div style={{ color:"#000", fontWeight:800, fontSize:14 }}>AI Assistant</div>
              <div style={{ color:"rgba(0,0,0,0.6)", fontSize:11, display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:6, height:6, borderRadius:"50%", background:"#000", opacity:0.5, display:"inline-block" }} />
                Powered by Groq AI
              </div>
            </div>
            <div style={{ fontSize:10, fontWeight:800, color:"#000", background:"rgba(0,0,0,0.15)", padding:"4px 10px", borderRadius:9999 }}>✦ GROQ</div>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"14px 14px 8px", display:"flex", flexDirection:"column", gap:10 }}>
            {msgs.map(m => (
              <div key={m.id} style={{ display:"flex", justifyContent: m.from==="user" ? "flex-end" : "flex-start", gap:8, alignItems:"flex-end" }}>
                {m.from === "bot" && (
                  <div style={{ width:28, height:28, borderRadius:8, flexShrink:0,
                    background:"linear-gradient(135deg,#0a6628,#1DB954)",
                    display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>🤖</div>
                )}
                <div style={{ maxWidth:"78%", display:"flex", flexDirection:"column", alignItems: m.from==="user" ? "flex-end" : "flex-start", gap:3 }}>
                  <div style={{ padding:"10px 14px",
                    borderRadius: m.from==="user" ? "18px 18px 4px 18px" : "4px 18px 18px 18px",
                    background: m.from==="user" ? G : EL,
                    color: m.from==="user" ? "#000" : T1,
                    fontSize:13.5, lineHeight:1.6, fontWeight:500,
                    border: m.from==="bot" ? `1px solid ${BD}` : "none" }}>
                    {renderText(m.text)}
                  </div>
                  {m.from==="bot" && m.source && (
                    <span style={{ fontSize:10, color: m.source==="groq" ? G : T2, marginLeft:4, fontWeight:700, opacity:0.75 }}>
                      {m.source==="groq" ? "✦ Groq AI" : "📋 FAQ"}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
                <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#0a6628,#1DB954)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>🤖</div>
                <div style={{ padding:"12px 16px", borderRadius:"4px 18px 18px 18px", background:EL, border:`1px solid ${BD}`, display:"flex", gap:5, alignItems:"center" }}>
                  {[0,1,2].map(i => <span key={i} style={{ width:7, height:7, borderRadius:"50%", background:G, display:"inline-block", animation:"bounce 1.1s infinite", animationDelay:`${i*0.18}s` }} />)}
                  {aiMode && <span style={{ fontSize:10, color:G, marginLeft:5, fontWeight:700 }}>AI thinking…</span>}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick questions (Now always visible) */}
          <div style={{ padding:"10px 14px", display:"flex", flexWrap:"wrap", gap:7, flexShrink:0, borderTop:`1px solid ${BD}`, background:EL }}>
            {quickQ.map(q => (
              <button key={q} onClick={() => send(q)} style={{ fontSize:11.5, background:EL2, color:T2,
                border:`1px solid ${BD}`, borderRadius:9999, padding:"6px 12px",
                cursor:"pointer", fontWeight:500, transition:"all 0.15s", fontFamily:FONT }}
                onMouseEnter={e => { e.currentTarget.style.borderColor=G; e.currentTarget.style.color=G; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor=BD; e.currentTarget.style.color=T2; }}
              >{q}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding:"10px 12px", borderTop:`1px solid ${BD}`, display:"flex", gap:9, flexShrink:0, background:EL }}>
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key==="Enter" && !typing && send()}
              placeholder="Ask anything…" disabled={typing}
              style={{ flex:1, background:BG, border:`1px solid ${BD}`, borderRadius:9999,
                padding:"10px 16px", color:T1, fontSize:13.5, outline:"none",
                fontWeight:500, transition:"border-color 0.2s", fontFamily:FONT, opacity: typing ? 0.6 : 1 }}
              onFocus={e => e.target.style.borderColor=G}
              onBlur={e => e.target.style.borderColor=BD}
            />
            <button onClick={() => send()} disabled={typing || !input.trim()} style={{
              width:42, height:42, borderRadius:"50%",
              background: (typing || !input.trim()) ? EL2 : G, border:"none",
              cursor:(typing || !input.trim()) ? "not-allowed" : "pointer",
              color:(typing || !input.trim()) ? T2 : "#000",
              fontSize:16, display:"flex", alignItems:"center", justifyContent:"center",
              transition:"all 0.2s", flexShrink:0 }}
              onMouseEnter={e => { if (!typing && input.trim()) e.currentTarget.style.background=GH; }}
              onMouseLeave={e => { if (!typing && input.trim()) e.currentTarget.style.background=G; }}
            >➤</button>
          </div>

          {/* Footer */}
          <div style={{ padding:"7px 14px", background:EL, borderTop:`1px solid ${BD}`, flexShrink:0 }}>
            <p style={{ fontSize:10, color:T2, margin:0, textAlign:"center", opacity:0.5 }}>✦ Hybrid AI · Instant FAQ + Groq for everything else</p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce{0%,100%{transform:translateY(0);opacity:0.4}50%{transform:translateY(-5px);opacity:1}}
        @keyframes slideUp{from{opacity:0;transform:translateY(14px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:#333;border-radius:4px}
      `}</style>
    </>
  );
}