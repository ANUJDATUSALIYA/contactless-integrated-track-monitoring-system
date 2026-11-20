import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import { simulator } from './simulator.js';
import {
  classifySegmentRF,
  rfModelMetrics,
  generateDegradationForecast,
  clusterTrackSegments,
  detectionDelayComparison
} from './aiModels.js';
import { defectLibrary } from './data/defectLibrary.js';
import {
  workOrders,
  addWorkOrder,
  updateWorkOrderStatus,
  recordEngineerOverride
} from './data/workOrders.js';
import { railwayCorridors } from './data/geoRoutes.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Server and WebSocket initialization
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  simulator.registerClient(ws);
});

// ==========================================
// REST API ROUTES
// ==========================================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'Indian Railways Contactless ITMS Core Engine',
    rdsoStandard: 'IRS-T-12-2024 / Track Monitoring Manual',
    activeClients: simulator.clients.size,
    timestamp: new Date().toISOString()
  });
});

// Download PowerPoint Presentation
app.get('/api/download/presentation', (req, res) => {
  const pptxPath = path.resolve(__dirname, '../Contactless_ITMS_Indian_Railways_Presentation.pptx');
  res.download(pptxPath, 'Contactless_ITMS_Indian_Railways_Presentation.pptx', (err) => {
    if (err) {
      console.error('Download error:', err);
      res.status(500).send('Error downloading presentation');
    }
  });
});

// Telemetry Snapshot
app.get('/api/telemetry', (req, res) => {
  res.json({
    telemetry: simulator.currentTelemetry,
    history: simulator.telemetryHistory,
    activeAnomaly: simulator.activeAnomaly,
    isPaused: simulator.isPaused,
    speedMultiplier: simulator.speedMultiplier
  });
});

// Track Segments (Table I Schema)
app.get('/api/tracks', (req, res) => {
  let list = [...simulator.segments];
  const { section, status, search } = req.query;

  if (section && section !== 'All') {
    list = list.filter(s => s.section.toLowerCase() === section.toLowerCase());
  }

  if (status && status !== 'All') {
    list = list.filter(s => s.status.toLowerCase() === status.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    list = list.filter(s => 
      s.id.toLowerCase().includes(q) ||
      s.section.toLowerCase().includes(q) ||
      (s.corridor && s.corridor.toLowerCase().includes(q)) ||
      (s.chainageKm && s.chainageKm.toLowerCase().includes(q))
    );
  }

  res.json(list);
});

// Update single track segment
app.post('/api/tracks/:id', (req, res) => {
  const updated = simulator.updateTrackSegment(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Segment not found' });
  res.json(updated);
});

// Corridors & Geo Routes
app.get('/api/corridors', (req, res) => {
  res.json({
    corridors: railwayCorridors,
    activeCorridorId: simulator.activeCorridorId
  });
});

// Run Random Forest classifier on arbitrary inputs
app.post('/api/classify', (req, res) => {
  const { gaugeDev, twist, temp, vib, speed } = req.body;
  const result = classifySegmentRF({
    gaugeDev: Number(gaugeDev) || 2.0,
    twist: Number(twist) || 3.0,
    temp: Number(temp) || 40.0,
    vib: Number(vib) || 0.40,
    speed: Number(speed) || 120.0
  });
  res.json(result);
});

// Model Validation Metrics (Paper comparison)
app.get('/api/model/metrics', (req, res) => {
  res.json(rfModelMetrics);
});

// LSTM Degradation Forecast
app.get('/api/analytics/degradation', (req, res) => {
  const trafficMGT = Number(req.query.trafficMGT) || 65;
  const initialTQI = Number(req.query.initialTQI) || 94.0;
  const forecast = generateDegradationForecast(trafficMGT, initialTQI);
  res.json({
    trafficMGT,
    initialTQI,
    horizonMonths: 24,
    forecast
  });
});

// K-Means Risk Clustering
app.get('/api/analytics/clustering', (req, res) => {
  const result = clusterTrackSegments(simulator.segments);
  res.json(result);
});

// Defect Detection Delay Benchmarking
app.get('/api/analytics/benchmarks', (req, res) => {
  res.json({
    comparisons: detectionDelayComparison,
    itmsAdvantageSummary: {
      latencyReductionPercent: 99.8,
      derailmentRiskReductionPercent: 85.3,
      inspectionCostSavingsPercent: 62.4
    }
  });
});

// Defect Library (Computer Vision references)
app.get('/api/defects/library', (req, res) => {
  res.json(defectLibrary);
});

// Work Orders
app.get('/api/work-orders', (req, res) => {
  res.json(workOrders);
});

app.post('/api/work-orders', (req, res) => {
  const created = addWorkOrder(req.body);
  simulator.broadcast({ type: 'WORK_ORDER_CREATED', workOrder: created });
  res.status(201).json(created);
});

app.patch('/api/work-orders/:id/status', (req, res) => {
  const { status, engineerNotes } = req.body;
  const updated = updateWorkOrderStatus(req.params.id, status, engineerNotes);
  if (!updated) return res.status(404).json({ error: 'Work order not found' });
  simulator.broadcast({ type: 'WORK_ORDER_UPDATED', workOrder: updated });
  res.json(updated);
});

// Section Engineer Override (Human-in-the-loop retraining feed)
app.post('/api/work-orders/:id/override', (req, res) => {
  const { engineer, action, newSeverity, notes } = req.body;
  const updated = recordEngineerOverride(req.params.id, { engineer, action, newSeverity, notes });
  if (!updated) return res.status(404).json({ error: 'Work order not found' });
  simulator.broadcast({ type: 'WORK_ORDER_OVERRIDDEN', workOrder: updated });
  res.json({
    success: true,
    message: `Defect override recorded. Sent to active learning retraining buffer.`,
    workOrder: updated
  });
});

// Simulation Controls & Anomaly Injection
app.post('/api/simulate/anomaly', (req, res) => {
  const { type } = req.body;
  const result = simulator.injectAnomaly(type);
  res.json(result);
});

app.post('/api/simulate/control', (req, res) => {
  const { paused, speedMultiplier, corridorId } = req.body;
  if (typeof paused === 'boolean') simulator.setPaused(paused);
  if (speedMultiplier) simulator.setSpeedMultiplier(speedMultiplier);
  if (corridorId) simulator.setCorridor(corridorId);
  res.json({
    isPaused: simulator.isPaused,
    speedMultiplier: simulator.speedMultiplier,
    activeCorridorId: simulator.activeCorridorId
  });
});

// Serve frontend static assets from 'dist' directory
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));

// SPA fallback for frontend client routing
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api') && !req.path.startsWith('/ws')) {
    res.sendFile(path.join(distPath, 'index.html'));
  }
});

server.listen(port, () => {
  console.log(`🚆 Indian Railways ITMS Full-Stack Server running on port ${port}`);
  console.log(`📡 WebSocket stream active at ws://localhost:${port}/ws`);
});
