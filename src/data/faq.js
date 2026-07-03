export const FAQ_RESPONSES = {
  service:
    "We offer: AI Chatbot Development, Virtual Assistant Solutions, Workflow Automation, Software Prototyping, AI Consulting, and Digital Employee Experience. Which interests you?",
  contact:
    "Reach us at info@ai-solution.com or call +1 (555) 123-4567. You can also visit our Contact page to submit an inquiry and we'll reply within 2 hours!",
  chatbot:
    "Absolutely! Our AI Chatbot Development creates intelligent, context-aware bots with advanced NLP. We deploy across web, mobile, WhatsApp, and more.",
  demo:
    "We'd love to show you a demo! Fill out the Contact form mentioning 'demo request' and our team will schedule one within 24 hours — completely free.",
  price:
    "Pricing is customized per project scope. We offer free consultations to assess your needs and provide a tailored quote. No hidden fees!",
  hello:
    "Hello there! 👋 Welcome to AI-Solution. I'm here to help with any questions about our services, pricing, or to schedule a demo. What can I do for you?",
  thanks: "You're welcome! 😊 Is there anything else I can help you with today?",
  default:
    "Great question! For the most detailed answer, please reach out to info@ai-solution.com or use our Contact page. We respond within 2 business hours.",
};

export function getBotReply(msg) {
  const lower = msg.toLowerCase();
  if (/hi|hello|hey|greet/.test(lower)) return FAQ_RESPONSES.hello;
  if (/service|provide|offer|do you/.test(lower)) return FAQ_RESPONSES.service;
  if (/contact|support|email|phone|reach/.test(lower)) return FAQ_RESPONSES.contact;
  if (/chatbot|bot dev|build/.test(lower)) return FAQ_RESPONSES.chatbot;
  if (/demo|trial|test/.test(lower)) return FAQ_RESPONSES.demo;
  if (/price|cost|pricing|how much/.test(lower)) return FAQ_RESPONSES.price;
  if (/thank|thanks|great|awesome/.test(lower)) return FAQ_RESPONSES.thanks;
  return FAQ_RESPONSES.default;
}