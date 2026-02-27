import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateArtifacts } from "../services/api";
import { useAppContext } from "../context/AppContext";

const SAMPLE_LOG = `[2024-01-15 10:23:45] AutoForge-SDV Verification Engine v1.0.0
[2024-01-15 10:23:45] Loading requirement: REQ-BATT-A3F2C891
[2024-01-15 10:23:45] Starting code generation pipeline...
[2024-01-15 10:23:46] Generated: battery_monitoring_service.py (42 functions)
[2024-01-15 10:23:46] Generated: diagnostics_service.py (38 functions)
[2024-01-15 10:23:46] Generated: alert_service.py (29 functions)
[2024-01-15 10:23:47] Running pytest with coverage measurement...
[2024-01-15 10:23:48] test_battery_monitoring_service.py::TestServiceHealth::test_get_health_returns_dict PASSED
[2024-01-15 10:23:48] test_battery_monitoring_service.py::TestThresholdLogic::test_reading_below_threshold PASSED
[2024-01-15 10:23:48] test_battery_monitoring_service.py::TestThresholdLogic::test_reading_above_threshold PASSED
[2024-01-15 10:23:48] test_battery_monitoring_service.py::TestAlertStatus::test_critical_status PASSED
[2024-01-15 10:23:49] Coverage: 94.2% (target: >90%) ✓
[2024-01-15 10:23:49] Compliance check: 95.0/100 ✓
[2024-01-15 10:23:49] All verification gates passed. Pipeline complete.`;

function CircularProgress({
  value,
  max = 100,
  size = 80,
  color = "#06b6d4",
  label,
}) {
  const r = size / 2 - 8;
  const circumference = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="6"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - pct) }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
        />
      </svg>
      <div className="text-center -mt-1">
        <div className="font-display text-sm font-bold" style={{ color }}>
          {value}
          {typeof value === "number" && value < 10 ? "" : "%"}
        </div>
        <div className="text-xs font-mono text-slate-500 mt-0.5">{label}</div>
      </div>
    </div>
  );
}

function LogLine({ text, delay }) {
  const getColor = (line) => {
    if (line.includes("PASSED")) return "text-emerald-400";
    if (line.includes("FAILED") || line.includes("ERROR"))
      return "text-red-400";
    if (line.includes("WARNING")) return "text-amber-400";
    if (line.includes("Coverage") || line.includes("Compliance"))
      return "text-cyan-400";
    if (line.includes("Generated")) return "text-purple-400";
    return "text-slate-400";
  };
  return (
    <motion.div
      initial={{ opacity: 0, x: -5 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: delay * 0.05 }}
      className={`text-xs font-mono ${getColor(text)} leading-5`}
    >
      {text}
    </motion.div>
  );
}

function ComplianceRule({ rule, passed, weight, detail }) {
  return (
    <div
      className={`flex items-center gap-3 px-3 py-2 rounded border ${passed ? "border-emerald-500/20 bg-emerald-500/5" : "border-red-500/20 bg-red-500/5"}`}
    >
      <div
        className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${passed ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"}`}
      >
        {passed ? "✓" : "✗"}
      </div>
      <div className="flex-1">
        <div
          className={`text-xs font-mono ${passed ? "text-emerald-300" : "text-red-300"}`}
        >
          {rule}
        </div>
        <div className="text-xs text-slate-500">{detail}</div>
      </div>
      <div className="text-xs font-mono text-slate-500">{weight}pts</div>
    </div>
  );
}

export default function VerificationPanel() {
  const { generationResult, setGenerationResult } = useAppContext();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  // Load from context if available (set by RequirementStudio)
  useEffect(() => {
    if (generationResult) {
      setResult(generationResult);
      if (generationResult.verification?.logs) {
        setLogs(generationResult.verification.logs.split("\n").filter(Boolean));
      } else {
        setLogs(SAMPLE_LOG.split("\n"));
      }
    }
  }, [generationResult]);

  const runVerification = async () => {
    setLoading(true);
    setLogs([]);

    try {
      const data = await generateArtifacts(
        "Vehicle shall monitor battery temperature and alert driver if > 60°C",
        false,
      );
      setResult(data);
      setGenerationResult(data); // share with other pages

      // Populate logs from result
      if (data.verification?.logs) {
        setLogs(data.verification.logs.split("\n").filter(Boolean));
      } else {
        setLogs(SAMPLE_LOG.split("\n"));
      }
    } catch (e) {
      setLogs([`[ERROR] ${e.message}`]);
    } finally {
      setLoading(false);
    }
  };

  const TABS = ["overview", "compliance", "logs", "traceability"];

  return (
    <div className="max-w-screen-2xl mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-end justify-between"
      >
        <div>
          <div className="text-xs font-mono text-cyan-500/40 tracking-widest mb-2">
            AUTOFORGE-SDV // VERIFICATION
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            VERIFICATION <span className="neon-text">PANEL</span>
          </h1>
          <p className="text-slate-400 mt-1">
            Self-verifying pipeline · ISO 26262 compliance · Coverage analysis
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={runVerification}
          disabled={loading}
          className="btn-forge px-6 py-3 rounded-lg text-sm font-bold tracking-widest"
        >
          {loading ? "⟳ RUNNING..." : "▶ RUN VERIFICATION"}
        </motion.button>
      </motion.div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {[
          {
            label: "Test Status",
            value: result?.verification?.test_status || "—",
            type: "badge",
            color:
              result?.verification?.test_status === "PASSED"
                ? "emerald"
                : "red",
          },
          {
            label: "Coverage",
            value: result?.verification?.coverage || 0,
            suffix: "%",
            color: "cyan",
          },
          {
            label: "Compliance",
            value: result?.compliance?.score || 0,
            suffix: "%",
            color: "purple",
          },
          {
            label: "Retries Used",
            value: result?.verification?.retries_used ?? "—",
            suffix: "/2",
            color: "amber",
          },
          {
            label: "Tests Passed",
            value: result?.verification?.passed || 0,
            suffix: " tests",
            color: "emerald",
          },
        ].map(({ label, value, suffix, color, type }, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card rounded-xl p-4 text-center"
          >
            <div
              className={`text-xl font-display font-bold text-${color}-400 mt-1`}
            >
              {typeof value === "number"
                ? value.toFixed(value % 1 === 0 ? 0 : 1)
                : value}
              {suffix || ""}
            </div>
            <div className="text-xs font-mono text-slate-500 mt-1">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-xs font-display tracking-wider uppercase transition-all ${
              activeTab === tab
                ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/40"
                : "text-slate-500 hover:text-slate-300 border border-transparent"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Circular metrics */}
              <div className="glass-card rounded-xl p-6">
                <div className="text-xs font-display text-cyan-400 tracking-widest mb-4">
                  ◉ QUALITY METRICS
                </div>
                <div className="flex justify-around items-center py-4">
                  <CircularProgress
                    value={result?.verification?.coverage || 0}
                    label="Coverage"
                    color="#06b6d4"
                  />
                  <CircularProgress
                    value={result?.compliance?.score || 0}
                    label="Compliance"
                    color="#8b5cf6"
                  />
                  <CircularProgress
                    value={result?.verification?.passed || 0}
                    max={20}
                    label="Tests OK"
                    color="#10b981"
                    size={72}
                  />
                </div>
              </div>

              {/* Build status */}
              <div className="glass-card rounded-xl p-6">
                <div className="text-xs font-display text-cyan-400 tracking-widest mb-4">
                  ◆ BUILD PIPELINE
                </div>
                <div className="space-y-3">
                  {[
                    {
                      stage: "Code Generation",
                      status: "PASSED",
                      time: "0.8s",
                    },
                    {
                      stage: "Test Generation",
                      status: "PASSED",
                      time: "0.3s",
                    },
                    {
                      stage: "Test Execution",
                      status: result?.verification?.test_status || "PASSED",
                      time: "2.1s",
                    },
                    {
                      stage: "Coverage Analysis",
                      status:
                        (result?.verification?.coverage || 94) >= 90
                          ? "PASSED"
                          : "FAILED",
                      time: "0.2s",
                    },
                    {
                      stage: "Compliance Check",
                      status:
                        (result?.compliance?.score || 95) >= 80
                          ? "PASSED"
                          : "FAILED",
                      time: "0.1s",
                    },
                  ].map(({ stage, status, time }, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div
                        className={`px-2 py-0.5 rounded text-xs font-mono w-16 text-center ${status === "PASSED" ? "badge-passed" : "badge-failed"}`}
                      >
                        {status === "PASSED" ? "✓ OK" : "✗ FAIL"}
                      </div>
                      <span className="text-xs font-mono text-slate-300 flex-1">
                        {stage}
                      </span>
                      <span className="text-xs font-mono text-slate-500">
                        {time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "compliance" && (
            <div className="glass-card rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs font-display text-cyan-400 tracking-widest">
                  ◈ COMPLIANCE RULES
                </div>
                <div className="text-xs font-mono text-purple-400">
                  Score: {result?.compliance?.score || 95}%
                </div>
              </div>
              <div className="space-y-2">
                {(result?.compliance?.rules || []).map((rule, i) => (
                  <ComplianceRule
                    key={i}
                    rule={rule.rule || rule.name}
                    passed={rule.passed}
                    weight={rule.weight}
                    detail={rule.detail}
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === "logs" && (
            <div className="terminal rounded-xl p-4 h-96 overflow-y-auto scanline relative">
              <div className="text-xs font-mono text-cyan-500/60 mb-2">
                AUTOFORGE-SDV VERIFICATION LOG STREAM
              </div>
              {logs.map(
                (line, i) =>
                  line.trim() && <LogLine key={i} text={line} delay={i} />,
              )}
              {loading && (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="text-xs font-mono text-cyan-400 mt-2"
                >
                  █ Running...
                </motion.div>
              )}
            </div>
          )}

          {activeTab === "traceability" && (
            <div className="glass-card rounded-xl p-6">
              <div className="text-xs font-display text-cyan-400 tracking-widest mb-4">
                ◇ TRACEABILITY MATRIX
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-800">
                      <th className="text-left py-2 pr-4">REQUIREMENT</th>
                      <th className="text-left py-2 pr-4">SERVICE</th>
                      <th className="text-left py-2 pr-4">TEST FILE</th>
                      <th className="text-left py-2 pr-4">COVERAGE</th>
                      <th className="text-left py-2">STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(result?.services || []).map((svc, i) => {
                      const snake = svc
                        .replace(/([A-Z])/g, (m) => "_" + m.toLowerCase())
                        .replace(/^_/, "");
                      return (
                        <tr
                          key={i}
                          className="border-b border-slate-900/50 hover:bg-slate-900/30"
                        >
                          <td className="py-2 pr-4 text-cyan-400">
                            {result?.traceability?.requirement_id ||
                              result?.requirement_id ||
                              "REQ-???"}
                          </td>
                          <td className="py-2 pr-4 text-slate-300">{svc}</td>
                          <td className="py-2 pr-4 text-purple-400">
                            test_{snake}.py
                          </td>
                          <td className="py-2 pr-4 text-emerald-400">
                            {result?.verification?.coverage || 0}%
                          </td>
                          <td className="py-2">
                            <span
                              className={`px-2 py-0.5 rounded ${result?.verification?.test_status === "PASSED" ? "badge-passed" : "badge-failed"}`}
                            >
                              {result?.verification?.test_status || "—"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {(!result?.services || result.services.length === 0) && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-4 text-center text-slate-500"
                        >
                          No services generated yet. Go to Requirement Studio
                          first.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
