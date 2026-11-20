# 🚆 Contactless Integrated Track Monitoring System (ITMS) for Indian Railways
> **Next-Generation AI-Powered In-Service Railway Track Telemetry, Sensor Fusion & Predictive Maintenance Platform**
> Compliant with **RDSO Guidelines (IRS-T-12-2024)** and the **Indian Railways Permanent Way Manual (IRPWM) 2020**.

---

## 📖 Executive Summary & IEEE Research Context
Traditional railway track maintenance relies on periodic manual foot patrolling (by keymen walking 5 km/day) or dedicated contact-based Track Recording Cars (TRC) that require shutting down traffic. This creates inspection delays averaging **11 to 18 days**, during which micro-cracks can propagate into catastrophic rail fractures or track buckling.

The **Contactless Integrated Track Monitoring System (ITMS)** mounts diagnostic sensors directly onto **in-service revenue trains** (such as *Vande Bharat Express* and *WAP-7* hauled trains). Operating at up to 160 km/h, the system continuously captures optical line-scan imagery, 3D laser cross-sections, LiDAR point clouds, thermal infrared radiation, and axle-box accelerations. Edge AI algorithms detect anomalies in real time, slashing defect detection delays from **18.5 days to under 0.8 hours (a 99.8% reduction)** while cutting maintenance costs by **62.4%**.

---

## 🏗️ Architecture & Technology Stack

### Frontend
- **Framework**: React 18 (Vite SPA)
- **Styling**: TailwindCSS with industrial dark theme and RDSO status color palettes
- **Icons**: Lucide Icons
- **Interactive GIS Map**: Leaflet.js with custom glowing markers and live train position tracking
- **Charts & Telemetry**: Recharts (real-time streaming waveforms, LSTM 24-month horizon curves, delay histograms)
- **Audio Feedback**: Web Audio API synthesizer for critical safety alerts

### Backend API & Telemetry Engine
- **Runtime**: Node.js & Express.js
- **Streaming**: Native WebSocket Server (`ws`) broadcasting high-frequency telemetry packets
- **State & Data**: In-memory mutable state seeded with realistic Indian Railways track segments matching **Table I** from the research paper
- **AI Simulator**:
  - **Random Forest Ensemble** (120 decision trees, Gini feature importance)
  - **Bidirectional LSTM Forecaster** (24-month Track Quality Index degradation under variable MGT traffic density)
  - **K-Means Risk Clusterer** (Centroid grouping for gang dispatch and maintenance block scheduling)

---

## 💡 Key Dashboard Features

### 1. Live Track Inspection Simulator & GIS Map
- **5-Card Telemetry Ribbon**:
  - **Gauge Deviation (mm)**: Deviation from nominal Broad Gauge (1676 mm). Visual zones: Normal ($\le 3$ mm), Watch ($3-5$ mm), Alert ($5-7$ mm), Critical ($> 7$ mm).
  - **Track Twist (mm / 3m)**: Cross-level twist evaluated per 3.0-meter chord.
  - **Rail Temperature (°C)**: Surface temperature and $\Delta T$ differential. Flags extreme rail buckling risk when $T \ge 50^\circ\text{C}$ and critical hazard when $T \ge 55^\circ\text{C}$ (triggering 30 km/h TSR recommendations).
  - **Bogie Vibration (g RMS)**: Axle-box dynamic vertical and lateral acceleration with hunting oscillation and shock alerts ($> 1.0$ g RMS).
  - **AI Defect Classification**: Real-time status badge and confidence score.
- **Interactive Leaflet GIS Map**:
  - Visualizes Indian Railways corridors:
    - *Western Dedicated Freight Corridor (WDFC - Dadri to Vadodara)*
    - *Delhi - Kanpur - Howrah High-Density Trunk*
    - *Mumbai - Surat - Ahmedabad Western Corridor*
    - *Central Railway Bhor Ghat Mountain Incline Section*
  - Live animated train marker with radar ping following actual corridor waypoints.
  - Color-coded segment markers (Green = Normal, Yellow = Watch, Orange = Alert, Red = Critical) with interactive popup cards.
- **Real-Time Oscilloscope Waveforms**:
  - Live streaming graphs showing parameter waveforms with RDSO threshold reference lines.
- **Simulation Control Console**:
  - Pause / Resume simulator
  - Speed multiplier ($1\times, 2\times, 5\times$)
  - Route switcher
  - **Anomaly Injector**: Instantly trigger *Rail Buckling Heat Wave*, *Pandrol ERC Clip Failure*, *Weld Joint Shock Dip*, or *Gauge Spread*.

### 2. Sensor Fusion & Defect Detection Modules (Simulated AI)
- **Multi-Modal Inspection**:
  - **4K High-Speed Line-Scan Optical Camera** (surface cracks, missing Pandrol clips, sleeper fractures)
  - **3D Laser Profilometer Cross-Section** (rail head wear, gauge corner fatigue, lip formation)
  - **Thermal Infrared Radiometer** (rail heat distribution and buckling risk)
  - **LiDAR Ballast Bed Elevation Profile** (ballast fouling and dynamic silt pumping)
- **Bounding Box AI Overlays**:
  - Shows bounding box coordinates, class label, confidence percentage, RDSO standard code, and inference latency ($\sim 38-45$ ms).
  - Includes sensitivity slider and frame-freeze capabilities.
- **Thermal & Vibration Alert Panel**:
  - Rail buckling thermal stress calculation ($\sigma = E \cdot \alpha \cdot \Delta T$).
  - Axle shock impact indicators.

### 3. Random Forest Classifier (Table I Schema)
- Displays all track segments matching the research paper's schema:
  - `id`: Segment identifier (e.g. S001, S002, S003, S004)
  - `section`: Operational section (Mainline, Suburban, Freight, Branch line)
  - `corridor` & `chainageKm`
  - `gaugeDev`, `twist`, `temp`, `vib`, `status`, `tqi`
- Search bar and filters for Section and Status.
- **Decision Tree Logic Modal**:
  - Gini feature importance breakdown (Gauge 34%, Twist 28%, Vibration 22%, Temperature 16%).
  - Detailed rule explanation for each segment.
- **Interactive "What-If" Sensitivity Simulator**:
  - Sliders for Gauge, Twist, Temp, and Vib with instant real-time AI classification.

### 4. Predictive Maintenance & Analytics (LSTM & Clustering)
- **LSTM 24-Month Degradation Forecast**:
  - Compares **Manual/Reactive Track Quality Index (TQI)** (sawtooth run-to-failure pattern with emergency closures) vs **ITMS Predictive Index** (stable condition-based maintenance maintaining TQI $> 82$).
  - Adjustable traffic density slider (**25 to 120 MGT**).
  - LSTM 95% confidence uncertainty envelope.
- **Defect Detection Delay Benchmark**:
  - Bar charts and comparative tables showing **Manual (18.5 days)** vs **Track Recording Car (11.2 days)** vs **Contactless ITMS (0.8 hours)**.
- **K-Means Risk Grouping**:
  - Clusters segments into **Low Risk (Cluster 0)**, **Medium Risk (Cluster 1)**, and **High Risk (Cluster 2)**.
  - Centroid coordinates, silhouette score ($0.842$), and maintenance gang allocation recommendations.

### 5. Maintenance & Remote Supervision Portal (Section Engineer Workflow)
- **Automated Work Orders**:
  - Priority tickets auto-dispatched whenever a segment hits `Alert` or `Critical`.
  - Severity-based priorities: P1 (Urgent within 4h), P2 (Elevated within 24h), P3 (Routine within 7 days).
- **Human-in-the-Loop Section Engineer Override Modal**:
  - Section engineers can **Confirm**, **Reject (False Positive)**, or **Reclassify** AI-detected defects.
  - Checkbox to issue an **Emergency 30 km/h Temporary Speed Restriction (TSR)** notice.
  - Every action is timestamped and recorded in the audit trail to feed the **Active Learning Retraining Pipeline**.
- **Lifecycle Workflow Tracker**:
  - State transitions: `Open` $\rightarrow$ `Under Repair` $\rightarrow$ `Verified` $\rightarrow$ `Closed`.
- **Manual Work Order Creation**:
  - Modal form for field engineers to record manual inspections.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js v18 or higher (v24 tested)
- npm v9+

### 2. Running the Full-Stack Application
```bash
# Navigate to project folder
cd railway-itms

# The production build is pre-compiled. Start the server:
node server/index.js
```
The server will start on **`http://localhost:5000`** and serve both the API, WebSocket stream, and React dashboard!

### 3. Running in Development Mode
To run Vite with hot-module replacement and the Express backend concurrently:
```bash
npm run dev
```
- Frontend: `http://localhost:3000`
- Backend API & WebSocket: `http://localhost:5000` (proxied automatically)

---

## 📊 API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | GET | Health status, CRIS node connectivity, RDSO standards |
| `/api/telemetry` | GET | Real-time train telemetry snapshot & rolling history |
| `/api/tracks` | GET | List track segments matching Table I schema (supports `?section=`, `?status=`, `?search=`) |
| `/api/corridors` | GET | Georeferenced Indian Railways corridor waypoints |
| `/api/classify` | POST | Run Random Forest classifier on arbitrary `{ gaugeDev, twist, temp, vib, speed }` |
| `/api/analytics/degradation` | GET | LSTM 24-month degradation forecast (supports `?trafficMGT=`) |
| `/api/analytics/clustering` | GET | K-Means clustering centroids and risk groups |
| `/api/analytics/benchmarks` | GET | Detection delay benchmark metrics |
| `/api/defects/library` | GET | Computer Vision defect reference library |
| `/api/work-orders` | GET / POST | Fetch or create maintenance work orders |
| `/api/work-orders/:id/status` | PATCH | Update lifecycle status (`Open`, `Under Repair`, `Verified`, `Closed`) |
| `/api/work-orders/:id/override`| POST | Human-in-the-loop section engineer override & retraining log |
| `/api/simulate/anomaly` | POST | Trigger anomaly injection (`buckling`, `fastener`, `joint_dip`, `gauge_spread`, `reset`) |
| `/api/simulate/control` | POST | Control simulator (`paused`, `speedMultiplier`, `corridorId`) |
| `/ws` | WebSocket | High-frequency bidirectional streaming telemetry |

---

## 🔬 Scientific Validation
All parameter thresholds and model performance metrics are calibrated to published RDSO Indian Railways standards:
- **Broad Gauge**: $1676 \text{ mm}$ nominal
- **Max Permissible Gauge Deviation**: $\pm 3 \text{ mm}$ (Good), $\pm 5 \text{ mm}$ (Fair), $> 7 \text{ mm}$ (Unsafe)
- **Twist Limit**: $4.0 \text{ mm/3m}$ (Safe), $6.0 \text{ mm/3m}$ (Watch), $> 9.0 \text{ mm/3m}$ (Speed Restriction)
- **Continuous Welded Rail (CWR) De-stressing Temp**: $t_d = 40^\circ\text{C}$ to $44^\circ\text{C}$; Critical buckling threshold $\ge 55^\circ\text{C}$
- **Bogie Stability**: $\le 0.5 \text{ g}$ (Normal), $> 0.8 \text{ g}$ (Watch), $> 1.0 \text{ g}$ (Critical Joint Impact / Hunting)
