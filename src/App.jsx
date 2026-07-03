// ── App.jsx ─────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import Navbar    from "./components/Navbar";
import Footer    from "./components/Footer";
import ChatBot   from "./components/ChatBot";
import BackToTop from "./components/BackToTop";

import HomePage        from "./pages/Home";
import AboutPage       from "./pages/About";
import ServicesPage    from "./pages/Services";
import ProjectsPage    from "./pages/Projects";
import GalleryPage     from "./pages/Gallery";
import BlogPage        from "./pages/Blog";
import ContactPage     from "./pages/Contact";
import AdminPanel      from "./pages/AdminPanel";

const PUBLIC_PAGES = {
  Home:     HomePage,
  About:    AboutPage,
  Services: ServicesPage,
  Projects: ProjectsPage,
  Gallery:  GalleryPage,
  Blog:     BlogPage,
  Contact:  ContactPage,
};

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [activePage, setActivePage] = useState("Home");
  const [showAdmin, setShowAdmin] = useState(false);

  // 🎓 URL Path Detection for Admin Access
  useEffect(() => {
    const checkRoute = () => {
      const path = window.location.pathname.toLowerCase();
      
      // Admin panel routes (case-insensitive)
      const adminRoutes = [
        "/admin",
  
      ];
      
      if (adminRoutes.includes(path) || path.startsWith("/admin")) {
        setShowAdmin(true);
        setActivePage("Admin");
        document.title = "Admin Panel | AI-Solution";
      } else {
        setShowAdmin(false);
        // Extract page name from URL (optional)
        const pageName = path.replace("/", "") || "Home";
        const capitalizedPage = pageName.charAt(0).toUpperCase() + pageName.slice(1);
        if (PUBLIC_PAGES[capitalizedPage]) {
          setActivePage(capitalizedPage);
        }
      }
    };

    // Check on initial load
    checkRoute();
    
    // Listen for popstate (browser back/forward)
    window.addEventListener("popstate", checkRoute);
    
    return () => window.removeEventListener("popstate", checkRoute);
  }, []);

  // 🎓 Listen for global "admin" command from Navbar search
  useEffect(() => {
    const handleAdminCommand = () => {
      window.history.pushState({}, "", "/admin");
      setShowAdmin(true);
      setActivePage("Admin");
    };
    window.addEventListener("admin-command", handleAdminCommand);
    return () => window.removeEventListener("admin-command", handleAdminCommand);
  }, []);

  const bg = darkMode ? "#121212" : "#FFFFFF";

  // ── Admin Panel: Full-screen, separate layout ─────────────────────────
  if (showAdmin || activePage === "Admin") {
    return <AdminPanel />;
  }

  const PageComponent = PUBLIC_PAGES[activePage] || HomePage;

  return (
    <div style={{
      background: bg,
      minHeight: "100vh",
      fontFamily: "'Circular Std','Inter',system-ui,-apple-system,sans-serif",
      transition: "background 0.3s",
      WebkitFontSmoothing: "antialiased",
      MozOsxFontSmoothing: "grayscale",
    }}>
      <Navbar
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page);
          // Update URL for public pages (optional)
          if (page !== "Home") {
            window.history.pushState({}, "", `/${page.toLowerCase()}`);
          } else {
            window.history.pushState({}, "", "/");
          }
        }}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <PageComponent darkMode={darkMode} setActivePage={setActivePage} />

      <Footer darkMode={darkMode} setActivePage={setActivePage} />
      <ChatBot />
      <BackToTop />
    </div>
  );
}