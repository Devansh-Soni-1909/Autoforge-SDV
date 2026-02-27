import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const _u = new URL(BASE_URL);
const WS_URL = `${_u.protocol === "https:" ? "wss:" : "ws:"}//${_u.host}`;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,
});

export const generateArtifacts = (requirement, deterministic = false) =>
  api.post("/generate", { requirement, deterministic }).then((r) => r.data);

export const deployOTA = (
  newThreshold,
  serviceName = "BatteryMonitoringService",
) =>
  api
    .post("/ota", { new_threshold: newThreshold, service_name: serviceName })
    .then((r) => r.data);

export const getOTAHistory = () => api.get("/ota/history").then((r) => r.data);

export const injectFault = (active) =>
  api.post("/fault", { active }).then((r) => r.data);

export const getTelemetrySnapshot = () =>
  api.get("/telemetry/snapshot").then((r) => r.data);

export const getRequirements = () =>
  api.get("/requirements").then((r) => r.data);

export const getHealth = () => api.get("/health").then((r) => r.data);

export const createTelemetrySocket = (onMessage, onError) => {
  const ws = new WebSocket(`${WS_URL}/ws/telemetry`);
  ws.onmessage = (e) => onMessage(JSON.parse(e.data));
  ws.onerror = (err) => onError?.(err);
  return ws;
};

export default api;
