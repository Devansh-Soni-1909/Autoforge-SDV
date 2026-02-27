import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  ReferenceLine,
} from "recharts";
import {
  createTelemetrySocket,
  deployOTA,
  injectFault,
  getTelemetrySnapshot,
} from "../services/api";

const MAX_POINTS = 60;

function Alert({ alert, onDismiss }) {
  const colors = {
    critical: "border-red-500/60 bg-red-500/10 text-red-400",
    warning: "border-amber-500/60 bg-amber-500/10 text-amber-400",
    info: "border-cyan-500/40 bg-cyan-500/5 text-cyan-400",
  };
  return (
    <motion.div
      initial={{ opacity: 0, x: 20, height: 0 }}
      animate={{ opacity: 1, x: 0, height: "auto" }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${colors[alert.severity]} text-xs font-mono`}
    >
      <span>{alert.severity === "critical" ? "🚨" : "⚠️"}</span>
      <span className="flex-1">{alert.message}</span>
      <button onClick={onDismiss} className="opacity-50 hover:opacity-100 ml-2">
        ✕
      </button>
    </motion.div>
  );
}

function GaugeMeter({
  value,
  min,
  max,
  label,
  unit,
  threshold,
  color = "#06b6d4",
}) {
  const pct = (value - min) / (max - min);
  const angle = -135 + pct * 270;
  const isWarning = value > threshold * 0.85;
  const isCritical = value > threshold;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-20 overflow-hidden">
        <svg viewBox="0 0 100 60" className="w-full h-full">
          {/* Background arc */}
          <path
            d="M 10 55 A 40 40 0 0 1 90 55"
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Color arc */}
          <path
            d="M 10 55 A 40 40 0 0 1 90 55"
            fill="none"
            stroke={isCritical ? "#ef4444" : isWarning ? "#f59e0b" : color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${pct * 126} 126`}
            style={{
              filter: `drop-shadow(0 0 4px ${isCritical ? "#ef4444" : isWarning ? "#f59e0b" : color})`,
            }}
          />
          {/* Needle */}
          <line
            x1="50"
            y1="55"
            x2={50 + 30 * Math.cos((angle * Math.PI) / 180)}
            y2={55 + 30 * Math.sin((angle * Math.PI) / 180)}
            stroke={isCritical ? "#ef4444" : "#e2e8f0"}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="50" cy="55" r="3" fill={isCritical ? "#ef4444" : color} />
        </svg>
      </div>
      <div
        className={`text-xl font-display font-bold ${isCritical ? "text-red-400" : isWarning ? "text-amber-400" : "text-white"}`}
      >
        {typeof value === "number" ? value.toFixed(1) : value}
        <span className="text-xs text-slate-500 ml-1">{unit}</span>
      </div>
      <div className="text-xs font-mono text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg p-3 text-xs font-mono border-cyan-500/30">
      <p className="text-slate-400 mb-1">{label}s ago</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {p.value?.toFixed(1)}
          {p.name.includes("Temp") ? "°C" : ""}
        </p>
      ))}
    </div>
  );
};

export default function TelemetryDashboard() {
  const [data, setData] = useState([]);
  const [current, setCurrent] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [version, setVersion] = useState("1.0.0");
  const [otaThreshold, setOtaThreshold] = useState(55);
  const [otaLoading, setOtaLoading] = useState(false);
  const [faultActive, setFaultActive] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [alertThreshold, setAlertThreshold] = useState(60); // live threshold from backend
  const wsRef = useRef(null);
  const alertIdRef = useRef(0);
  const mountedRef = useRef(false);
  const reconnectTimer = useRef(null);

  useEffect(() => {
    mountedRef.current = true;

    const connect = () => {
      if (!mountedRef.current) return;
      if (
        wsRef.current?.readyState === WebSocket.OPEN ||
        wsRef.current?.readyState === WebSocket.CONNECTING
      )
        return;

      const ws = createTelemetrySocket(
        (frame) => {
          if (!mountedRef.current) return;
          setCurrent(frame);
          if (frame.alert_threshold != null) {
            setAlertThreshold(frame.alert_threshold);
          }
          const ts = new Date(frame.timestamp * 1000).toLocaleTimeString(
            "en-US",
            { hour12: false },
          );
          setData((prev) => {
            const next = [
              ...prev,
              {
                t: ts,
                batteryTemp: frame.battery_temp,
                threshold: frame.alert_threshold || 60,
                engineHealth: frame.engine_health,
                soc: frame.soc,
              },
            ];
            return next.slice(-MAX_POINTS);
          });

          if (frame.alerts?.length > 0) {
            frame.alerts.forEach((alert) => {
              const id = ++alertIdRef.current;
              setAlerts((prev) => {
                const exists = prev.some((a) => a.message === alert.message);
                if (exists) return prev;
                return [...prev.slice(-4), { ...alert, id }];
              });
            });
          }
        },
        (err) => {
          if (!mountedRef.current) return;
          setWsConnected(false);
          console.error("WS error", err);
        },
      );
      ws.onopen = () => {
        if (mountedRef.current) setWsConnected(true);
      };
      ws.onclose = () => {
        if (!mountedRef.current) return;
        setWsConnected(false);
        wsRef.current = null;
        reconnectTimer.current = setTimeout(connect, 3000);
      };
      wsRef.current = ws;
    };

    // Small delay avoids the StrictMode double-mount race
    const startTimer = setTimeout(connect, 100);

    return () => {
      mountedRef.current = false;
      clearTimeout(startTimer);
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, []);

  const handleFault = async () => {
    const newState = !faultActive;
    setFaultActive(newState);
    try {
      await injectFault(newState);
    } catch {}
  };

  const handleOTA = async () => {
    setOtaLoading(true);
    try {
      const result = await deployOTA(otaThreshold);
      if (result.version) setVersion(result.version);
      // Update alert threshold to reflect OTA change
      setAlertThreshold(otaThreshold);
      setAlerts((prev) => [
        ...prev,
        {
          id: ++alertIdRef.current,
          type: "INFO",
          message: `OTA deployed v${result.version} · Threshold → ${otaThreshold}°C`,
          severity: "info",
        },
      ]);
    } catch (e) {
      setAlerts((prev) => [
        ...prev,
        {
          id: ++alertIdRef.current,
          type: "ERROR",
          message: "OTA update failed",
          severity: "critical",
        },
      ]);
    } finally {
      setOtaLoading(false);
    }
  };

  return (
    <div className="max-w-screen-2xl mx-auto px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-end justify-between"
      >
        <div>
          <div className="text-xs font-mono text-cyan-500/40 tracking-widest mb-2">
            AUTOFORGE-SDV // LIVE TELEMETRY
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            VEHICLE <span className="neon-text">TELEMETRY</span>
          </h1>
          <p className="text-slate-400 mt-1">
            Real-time vehicle sensor data · ISO 15765-4 · CAN bus aggregation
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded glass-card text-xs font-mono ${wsConnected ? "text-emerald-400" : "text-amber-400"}`}
          >
            <div
              className={`w-2 h-2 rounded-full pulse-dot ${wsConnected ? "bg-emerald-400" : "bg-amber-400"}`}
            ></div>
            {wsConnected ? "LIVE" : "POLLING"}
          </div>
          <div className="px-3 py-1.5 rounded glass-card text-xs font-mono text-purple-400">
            v{version}
          </div>
        </div>
      </motion.div>

      {/* Alerts */}
      <AnimatePresence>
        {alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 space-y-2"
          >
            {alerts.map((alert) => (
              <Alert
                key={alert.id}
                alert={alert}
                onDismiss={() =>
                  setAlerts((prev) => prev.filter((a) => a.id !== alert.id))
                }
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Main chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-3 space-y-4"
        >
          {/* Battery Temperature */}
          <div className="glass-card rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-xs font-display text-cyan-400 tracking-widest">
                  🔋 BATTERY TEMPERATURE
                </div>
                <div className="text-xs font-mono text-slate-500 mt-0.5">
                  Threshold: {alertThreshold}°C (configurable via OTA)
                </div>
              </div>
              <div
                className={`text-2xl font-display font-bold ${(current?.battery_temp || 0) > 60 ? "text-red-400" : (current?.battery_temp || 0) > 55 ? "text-amber-400" : "text-cyan-400"}`}
              >
                {current?.battery_temp?.toFixed(1) || "--"}°C
              </div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart
                data={data}
                margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.03)"
                />
                <XAxis dataKey="t" hide />
                <YAxis
                  domain={[20, 100]}
                  tick={{
                    fill: "#475569",
                    fontSize: 10,
                    fontFamily: "JetBrains Mono",
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine
                  y={alertThreshold}
                  stroke="#ef444480"
                  strokeDasharray="4 4"
                  label={{
                    value: `LIMIT ${alertThreshold}°C`,
                    fill: "#ef4444",
                    fontSize: 9,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="batteryTemp"
                  name="Temp"
                  stroke="#06b6d4"
                  fill="url(#tempGrad)"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Engine & SOC */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card rounded-xl p-5">
              <div className="text-xs font-display text-purple-400 tracking-widest mb-3">
                ⚙️ ENGINE HEALTH
              </div>
              <ResponsiveContainer width="100%" height={120}>
                <LineChart
                  data={data}
                  margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.03)"
                  />
                  <XAxis dataKey="t" hide />
                  <YAxis
                    domain={[60, 100]}
                    tick={{
                      fill: "#475569",
                      fontSize: 10,
                      fontFamily: "JetBrains Mono",
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="engineHealth"
                    name="Engine"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="text-xl font-display font-bold text-purple-400 mt-2">
                {current?.engine_health?.toFixed(1) || "--"}%
              </div>
            </div>

            <div className="glass-card rounded-xl p-5">
              <div className="text-xs font-display text-emerald-400 tracking-widest mb-3">
                ⚡ STATE OF CHARGE
              </div>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart
                  data={data}
                  margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="socGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.03)"
                  />
                  <XAxis dataKey="t" hide />
                  <YAxis
                    domain={[0, 100]}
                    tick={{
                      fill: "#475569",
                      fontSize: 10,
                      fontFamily: "JetBrains Mono",
                    }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="soc"
                    name="SOC"
                    stroke="#10b981"
                    fill="url(#socGrad)"
                    strokeWidth={2}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
              <div className="text-xl font-display font-bold text-emerald-400 mt-2">
                {current?.soc?.toFixed(1) || "--"}%
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {/* Gauges */}
          <div className="glass-card rounded-xl p-5">
            <div className="text-xs font-display text-cyan-400 tracking-widest mb-4">
              ◎ LIVE GAUGES
            </div>
            <div className="grid grid-cols-2 gap-4">
              <GaugeMeter
                value={current?.battery_temp || 42}
                min={20}
                max={100}
                label="Batt Temp"
                unit="°C"
                threshold={alertThreshold}
                color="#06b6d4"
              />
              <GaugeMeter
                value={current?.engine_health || 97}
                min={0}
                max={100}
                label="Eng Health"
                unit="%"
                threshold={80}
                color="#8b5cf6"
              />
            </div>
          </div>

          {/* Tire Pressure */}
          <div className="glass-card rounded-xl p-5">
            <div className="text-xs font-display text-amber-400 tracking-widest mb-3">
              🔄 TIRE PRESSURE (PSI)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {["FL", "FR", "RL", "RR"].map((wheel) => {
                const val = current?.[`tire_${wheel.toLowerCase()}`] || 32.0;
                const low = val < 28;
                return (
                  <div
                    key={wheel}
                    className={`px-3 py-2 rounded border text-center ${low ? "border-red-500/40 bg-red-500/5" : "border-slate-700/50 bg-slate-900/30"}`}
                  >
                    <div className="text-xs font-mono text-slate-500">
                      {wheel}
                    </div>
                    <div
                      className={`text-sm font-display font-bold ${low ? "text-red-400" : "text-white"}`}
                    >
                      {val.toFixed(1)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fault Injection */}
          <div className="glass-card rounded-xl p-5">
            <div className="text-xs font-display text-red-400 tracking-widest mb-3">
              ⚡ FAULT INJECTION
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleFault}
              className={`w-full py-3 rounded-lg text-xs font-display font-bold tracking-widest transition-all duration-300 border ${
                faultActive
                  ? "bg-red-500/20 border-red-500/60 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                  : "bg-slate-900/50 border-slate-700/50 text-slate-400 hover:border-slate-500/50"
              }`}
            >
              {faultActive ? "🔴 FAULT ACTIVE" : "🟢 INJECT FAULT"}
            </motion.button>
            <p className="text-xs font-mono text-slate-500 mt-2 text-center">
              {faultActive
                ? "Battery temp spike active"
                : "Simulate thermal runaway"}
            </p>
          </div>

          {/* OTA Deploy */}
          <div className="glass-card rounded-xl p-5">
            <div className="text-xs font-display text-emerald-400 tracking-widest mb-3">
              📡 OTA DEPLOY
            </div>
            <div className="mb-3">
              <label className="text-xs font-mono text-slate-500 mb-1 block">
                New Threshold (°C)
              </label>
              <input
                type="number"
                value={otaThreshold}
                onChange={(e) => setOtaThreshold(Number(e.target.value))}
                className="w-full bg-black/40 border border-slate-700/50 rounded px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-emerald-500/50"
                min="40"
                max="80"
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleOTA}
              disabled={otaLoading}
              className="w-full py-2.5 rounded-lg text-xs font-display font-bold tracking-widest bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25 transition-all disabled:opacity-40"
            >
              {otaLoading ? "⟳ DEPLOYING..." : "⬆ DEPLOY OTA"}
            </motion.button>
            <div className="text-xs font-mono text-slate-500 mt-2 text-center">
              System: v{version}
            </div>
          </div>

          {/* Voltage & Speed */}
          <div className="glass-card rounded-xl p-4">
            <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
              ◈ SYSTEM
            </div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Voltage</span>
                <span className="text-white">
                  {current?.voltage?.toFixed(1) || "--"}V
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Speed</span>
                <span className="text-white">
                  {current?.speed?.toFixed(0) || "--"} km/h
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SOC</span>
                <span className="text-emerald-400">
                  {current?.soc?.toFixed(1) || "--"}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fault Active</span>
                <span
                  className={
                    current?.fault_active ? "text-red-400" : "text-emerald-400"
                  }
                >
                  {current?.fault_active ? "YES" : "NO"}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
