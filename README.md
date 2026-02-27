# 🚗 AutoForge-SDV
### A Self-Verifying GenAI Software Factory for Software Defined Vehicles

> *"Like a Tesla internal AI software factory dashboard"*

![AutoForge-SDV](https://img.shields.io/badge/AutoForge-SDV-06b6d4?style=for-the-badge&labelColor=020b14)
![ISO 26262](https://img.shields.io/badge/ISO_26262-ASIL--D-red?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge)

---

## 🎯 Overview

AutoForge-SDV is a production-quality prototype of an **AI-governed SDV lifecycle pipeline**. It simulates the complete flow from natural language requirements through code generation, automated verification, live vehicle telemetry, and OTA updates.

## ✨ Features

| Stage | Feature |
|-------|---------|
| 1 | **Requirement Intake** — Natural language → Structured spec |
| 2 | **AI Refinement** — ISO 26262 / ASIL classification |
| 3 | **SOA Architecture** — Auto-generated service graph |
| 4 | **Code Generation** — Python microservices dynamically created |
| 5 | **Test Generation** — Pytest suites with >90% coverage target |
| 6 | **Self-Correction Loop** — Auto-fix with max 2 retries |
| 7 | **Traceability** — Full req → service → test mapping |
| 8 | **Live Telemetry** — WebSocket vehicle data stream |
| 9 | **OTA Updates** — Threshold configuration, version control |
| 10 | **Compliance** — MISRA/ISO 26262 rule-based scoring |
| 11 | **Deterministic Mode** — Hash-seeded reproducible outputs |

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
git clone <repo>
cd autoforge-sdv
docker-compose up --build
```

Then open:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

### Option 2: Local Development

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## 🎬 Demo Script

### Step 1: Mission Control
- Visit http://localhost:5173
- Observe the pipeline status cards and system metrics

### Step 2: Generate Engineering Artifacts
1. Navigate to **REQ STUDIO**
2. Click any sample requirement or type: `"Vehicle shall monitor battery temperature and alert driver if > 60°C"`
3. Click **⚡ GENERATE ARTIFACTS**
4. Watch the 8-stage pipeline progress
5. See: Refined requirement, ASIL level, confidence score, generated services

### Step 3: Explore Architecture
1. Navigate to **ARCHITECTURE**
2. Interact with the React Flow graph
3. Click nodes to see service descriptions

### Step 4: Verification
1. Navigate to **VERIFICATION**
2. Click **▶ RUN VERIFICATION**
3. View coverage %, compliance rules, test logs, traceability matrix

### Step 5: Live Telemetry
1. Navigate to **TELEMETRY**
2. Watch live battery temperature, engine health, SOC charts
3. Click **🔴 INJECT FAULT** to simulate thermal runaway
4. Set new threshold (e.g., 55°C) and click **⬆ DEPLOY OTA**
5. Observe version increment and regression test confirmation

---

## 📁 Project Structure

```
autoforge-sdv/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── main.py              # FastAPI app + endpoints
│   ├── ai_engine.py         # Requirement refinement + ASIL classification
│   ├── generator.py         # Code + test generation
│   ├── test_runner.py       # Pytest execution + self-correction loop
│   ├── compliance.py        # MISRA/ISO 26262 compliance checks
│   ├── telemetry.py         # WebSocket vehicle data simulation
│   ├── ota_engine.py        # OTA update management
│   ├── database.py          # SQLite async DB
│   ├── models.py            # SQLAlchemy ORM models
│   ├── generated_code/      # Auto-generated microservices
│   └── tests/               # Auto-generated pytest suites
└── frontend/
    ├── src/
    │   ├── App.jsx           # Router + navbar
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── RequirementStudio.jsx
    │   │   ├── ArchitectureView.jsx
    │   │   ├── VerificationPanel.jsx
    │   │   └── TelemetryDashboard.jsx
    │   ├── services/
    │   │   └── api.js        # Axios + WebSocket client
    │   └── index.css         # Tailwind + custom CSS
    └── tailwind.config.js
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/generate` | Full pipeline: req → artifacts |
| `POST` | `/ota` | Deploy OTA threshold update |
| `GET`  | `/ota/history` | OTA deployment history |
| `POST` | `/fault` | Inject/clear fault |
| `GET`  | `/requirements` | List processed requirements |
| `GET`  | `/telemetry/snapshot` | Single telemetry frame |
| `WS`   | `/ws/telemetry` | Live telemetry stream |
| `GET`  | `/docs` | Interactive API documentation |

---

## 🏗 Technology Stack

**Backend:** FastAPI · SQLAlchemy · SQLite · Pytest · Coverage.py · WebSockets

**Frontend:** React 18 · Vite · Tailwind CSS · Framer Motion · React Flow · Recharts

**Fonts:** Orbitron (display) · Exo 2 (body) · JetBrains Mono (code)

---

## 🎨 Design Philosophy

Dark futuristic glassmorphism with neon cyan/blue accents. The UI is designed to feel like a professional automotive engineering dashboard with:
- Terminal-style log panels
- Animated status badges
- Interactive React Flow graphs
- Real-time streaming charts
- Smooth Framer Motion transitions

---

*Built with AutoForge-SDV · ISO 26262 · SOTIF · UN R156*
