import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
  useLocation,
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { AppProvider } from "./context/AppContext";
import Dashboard from "./pages/Dashboard";
import RequirementStudio from "./pages/RequirementStudio";
import ArchitectureView from "./pages/ArchitectureView";
import VerificationPanel from "./pages/VerificationPanel";
import TelemetryDashboard from "./pages/TelemetryDashboard";
import { getHealth } from "./services/api";

const NAV_ITEMS = [
  { path: "/", label: "MISSION CTRL", icon: "◈" },
  { path: "/requirements", label: "REQ STUDIO", icon: "◆" },
  { path: "/architecture", label: "ARCHITECTURE", icon: "◇" },
  { path: "/verification", label: "VERIFICATION", icon: "◉" },
  { path: "/telemetry", label: "TELEMETRY", icon: "◎" },
];

function NavBar({ backendStatus }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-t-0 border-l-0 border-r-0 border-b border-cyan-500/20">
      <div className="max-w-screen-2xl mx-auto px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 bg-cyan-500/20 rounded rotate-45"></div>
            <div className="absolute inset-1 bg-cyan-400/30 rounded rotate-12"></div>
            <span className="absolute inset-0 flex items-center justify-center text-cyan-400 font-bold text-sm">
              AF
            </span>
          </div>
          <div>
            <div className="font-display text-sm font-bold text-cyan-400 tracking-widest">
              AUTOFORGE
            </div>
            <div className="text-xs text-slate-500 font-mono tracking-widest">
              SDV · v1.0.0
            </div>
          </div>
        </motion.div>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map(({ path, label, icon }) => (
            <NavLink key={path} to={path} end={path === "/"}>
              {({ isActive }) => (
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`px-4 py-2 rounded text-xs font-display tracking-wider transition-all duration-200 flex items-center gap-2
                    ${
                      isActive
                        ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                        : "text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/5 border border-transparent"
                    }`}
                >
                  <span
                    className={isActive ? "text-cyan-400" : "text-slate-500"}
                  >
                    {icon}
                  </span>
                  {label}
                </motion.div>
              )}
            </NavLink>
          ))}
        </div>

        {/* Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded glass-card text-xs font-mono">
            <div
              className={`w-2 h-2 rounded-full pulse-dot ${backendStatus === "online" ? "bg-emerald-400" : "bg-red-400"}`}
            ></div>
            <span
              className={
                backendStatus === "online" ? "text-emerald-400" : "text-red-400"
              }
            >
              API {backendStatus?.toUpperCase()}
            </span>
          </div>
          <div className="text-xs font-mono text-slate-500">
            {new Date().toLocaleTimeString("en-US", { hour12: false })}
          </div>
        </div>
      </div>
    </nav>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageWrapper>
              <Dashboard />
            </PageWrapper>
          }
        />
        <Route
          path="/requirements"
          element={
            <PageWrapper>
              <RequirementStudio />
            </PageWrapper>
          }
        />
        <Route
          path="/architecture"
          element={
            <PageWrapper>
              <ArchitectureView />
            </PageWrapper>
          }
        />
        <Route
          path="/verification"
          element={
            <PageWrapper>
              <VerificationPanel />
            </PageWrapper>
          }
        />
        <Route
          path="/telemetry"
          element={
            <PageWrapper>
              <TelemetryDashboard />
            </PageWrapper>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
    const check = async () => {
      try {
        await getHealth();
        setBackendStatus("online");
      } catch {
        setBackendStatus("offline");
      }
    };
    check();
    const interval = setInterval(check, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className="min-h-screen grid-bg">
          <NavBar backendStatus={backendStatus} />
          <main className="pt-16">
            <AnimatedRoutes />
          </main>
        </div>
      </Router>
    </AppProvider>
  );
}
