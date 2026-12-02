import { railwayCorridors } from './data/geoRoutes.js';
import { initialTrackSegments } from './data/trackSegments.js';
import { defectLibrary } from './data/defectLibrary.js';
import { classifySegmentRF } from './aiModels.js';
import { addWorkOrder } from './data/workOrders.js';

function calculateBearing(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function getCompassDirection(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export class TrainInspectionSimulator {
  constructor() {
    this.segments = JSON.parse(JSON.stringify(initialTrackSegments));
    this.activeCorridorId = "golden_quad_north";
    this.activeCorridor = railwayCorridors.find(c => c.id === this.activeCorridorId) || railwayCorridors[0];
    
    // Train route positioning
    this.routeProgress = 0.15; // 0 to 1
    this.trainSpeed = 124; // km/h
    this.speedMultiplier = 1;
    this.isPaused = false;
    this.odometerKm = 142.35;
    this.gpsTrail = [];

    // Active injected anomaly
    this.activeAnomaly = null;
    this.anomalyCooldown = 0;

    // Current streaming sensor readings
    this.currentTelemetry = {
      timestamp: new Date().toISOString(),
      trainId: "IR-WAP7-30248",
      trainName: "Vande Bharat / Rajdhani ITMS Diagnostic Unit",
      corridor: this.activeCorridor.name,
      kmPost: "KM 142.350",
      latitude: 27.8974,
      longitude: 78.0880,
      speedKmH: 124.0,
      gps: {
        lat: 27.8974,
        lng: 78.0880,
        altitudeM: 214.5,
        headingDeg: 132,
        compassDir: 'SE',
        satellites: 17,
        navicSats: 6,
        gpsSats: 11,
        fixType: 'RTK-GPS (NavIC+GPS)',
        hdop: 0.72,
        accuracyM: 0.03,
        odometerKm: 142.35,
        trail: []
      },
      gaugeDev: 2.1,
      twist: 3.0,
      temp: 41.2,
      vib: 0.42,
      classification: "Normal",
      compositeIndex: 0.22,
      confidence: 0.962,
      ruleTriggered: "Nominal track geometry within RDSO limits",
      activeDefect: null,
      bogieStatus: "Optimal Dynamic Stability"
    };

    // Rolling history for strip-charts (last 50 data points)
    this.telemetryHistory = [];
    this.seedHistory();

    // WebSocket clients
    this.clients = new Set();

    // Start simulation loop
    this.startLoop();
  }

  seedHistory() {
    const now = Date.now();
    for (let i = 40; i >= 0; i--) {
      const t = new Date(now - i * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      this.telemetryHistory.push({
        time: t,
        gaugeDev: Number((2.0 + Math.sin(i * 0.4) * 0.6).toFixed(2)),
        twist: Number((2.8 + Math.cos(i * 0.3) * 0.8).toFixed(2)),
        temp: Number((41.0 + Math.sin(i * 0.2) * 1.5).toFixed(1)),
        vib: Number((0.40 + Math.abs(Math.sin(i * 0.6)) * 0.18).toFixed(2)),
        speed: 122 + Math.floor(Math.random() * 4)
      });
    }
  }

  registerClient(ws) {
    this.clients.add(ws);
    // Send immediate snapshot
    ws.send(JSON.stringify({
      type: "INITIAL_STATE",
      telemetry: this.currentTelemetry,
      history: this.telemetryHistory,
      segments: this.segments,
      corridors: railwayCorridors,
      activeCorridorId: this.activeCorridorId,
      isPaused: this.isPaused,
      speedMultiplier: this.speedMultiplier,
      activeAnomaly: this.activeAnomaly
    }));

    ws.on('close', () => {
      this.clients.delete(ws);
    });
  }

  broadcast(message) {
    const data = JSON.stringify(message);
    for (const client of this.clients) {
      if (client.readyState === 1) { // OPEN
        client.send(data);
      }
    }
  }

  setCorridor(corridorId) {
    const found = railwayCorridors.find(c => c.id === corridorId);
    if (found) {
      this.activeCorridorId = corridorId;
      this.activeCorridor = found;
      this.routeProgress = 0.05;
      this.gpsTrail = [];
      this.broadcast({
        type: "CORRIDOR_CHANGED",
        corridorId: this.activeCorridorId,
        corridor: this.activeCorridor
      });
    }
  }

  setPaused(paused) {
    this.isPaused = Boolean(paused);
    this.broadcast({ type: "SIMULATION_TOGGLED", isPaused: this.isPaused });
  }

  setSpeedMultiplier(mult) {
    this.speedMultiplier = Math.max(1, Math.min(10, Number(mult) || 1));
    this.broadcast({ type: "SPEED_MULTIPLIER_CHANGED", speedMultiplier: this.speedMultiplier });
  }

  injectAnomaly(type) {
    this.activeAnomaly = type;
    this.anomalyCooldown = 15; // persist for 15 simulation ticks

    let triggerMessage = "";
    if (type === "buckling") {
      triggerMessage = "Thermal Heat Wave Injected: Rail temp surging towards 58°C (Buckling Hazard)";
    } else if (type === "fastener") {
      triggerMessage = "Pandrol ERC Clip Failure Injected: Twist jumping > 9mm";
    } else if (type === "joint_dip") {
      triggerMessage = "Weld Joint Fracture Injected: Bogie shock acceleration > 1.3g RMS";
    } else if (type === "gauge_spread") {
      triggerMessage = "Gauge Widening Injected: Gauge deviation exceeding 7.2mm";
    } else {
      this.activeAnomaly = null;
      this.anomalyCooldown = 0;
      triggerMessage = "Simulation reset to nominal track conditions.";
    }

    this.broadcast({
      type: "ANOMALY_TRIGGERED",
      anomalyType: this.activeAnomaly,
      message: triggerMessage
    });

    return { success: true, anomalyType: this.activeAnomaly, message: triggerMessage };
  }

  updateTrackSegment(id, updateData) {
    const index = this.segments.findIndex(s => s.id === id);
    if (index !== -1) {
      this.segments[index] = { ...this.segments[index], ...updateData };
      this.broadcast({
        type: "SEGMENT_UPDATED",
        segment: this.segments[index]
      });
      return this.segments[index];
    }
    return null;
  }

  tick() {
    if (this.isPaused) return;

    // Advance train position along route
    const stepIncrement = 0.003 * this.speedMultiplier;
    this.routeProgress = (this.routeProgress + stepIncrement) % 1.0;

    // Interpolate coordinates along corridor path
    const path = this.activeCorridor.path;
    const totalWaypoints = path.length;
    const rawIndex = this.routeProgress * (totalWaypoints - 1);
    const currWaypointIdx = Math.floor(rawIndex);
    const nextWaypointIdx = Math.min(totalWaypoints - 1, currWaypointIdx + 1);
    const frac = rawIndex - currWaypointIdx;

    const wp1 = path[currWaypointIdx];
    const wp2 = path[nextWaypointIdx];

    const currentLat = wp1.lat + (wp2.lat - wp1.lat) * frac;
    const currentLng = wp1.lng + (wp2.lng - wp1.lng) * frac;
    
    // Estimate KM
    const estimatedKm = (this.routeProgress * this.activeCorridor.totalKm).toFixed(2);
    const kmPost = `KM ${estimatedKm}`;

    // Base physics values
    let gaugeDev = 2.0 + (Math.sin(Date.now() / 4000) * 0.8) + (Math.random() * 0.4);
    let twist = 2.8 + (Math.cos(Date.now() / 3500) * 1.0) + (Math.random() * 0.5);
    let temp = 41.5 + (Math.sin(Date.now() / 8000) * 2.2) + (Math.random() * 0.6);
    let vib = 0.40 + (Math.abs(Math.sin(Date.now() / 2500)) * 0.18) + (Math.random() * 0.08);
    let speed = this.activeCorridor.nominalSpeed - 4 + (Math.random() * 8);

    let activeDefect = null;

    // Apply active anomaly if present
    if (this.activeAnomaly && this.anomalyCooldown > 0) {
      this.anomalyCooldown--;
      if (this.activeAnomaly === "buckling") {
        temp = 58.2 + (Math.random() * 2.5); // > 55°C Critical buckling
        twist += 3.5;
        activeDefect = defectLibrary.find(d => d.id === "DEF-004");
      } else if (this.activeAnomaly === "fastener") {
        twist = 9.8 + (Math.random() * 1.2); // > 9mm Critical twist
        gaugeDev += 3.6;
        vib += 0.55;
        activeDefect = defectLibrary.find(d => d.id === "DEF-001");
      } else if (this.activeAnomaly === "joint_dip") {
        vib = 1.38 + (Math.random() * 0.45); // > 1.0g Critical shock
        gaugeDev += 2.2;
        activeDefect = defectLibrary.find(d => d.id === "DEF-002");
      } else if (this.activeAnomaly === "gauge_spread") {
        gaugeDev = 7.8 + (Math.random() * 0.9); // > 7.0mm Critical gauge
        twist += 2.1;
        activeDefect = defectLibrary.find(d => d.id === "DEF-006");
      }

      if (this.anomalyCooldown <= 0) {
        this.activeAnomaly = null;
      }
    } else {
      // Natural occasional defect pass when train passes certain segments
      if (Math.random() < 0.08) {
        activeDefect = defectLibrary[Math.floor(Math.random() * defectLibrary.length)];
      }
    }

    // Compute GNSS / GPS telemetry
    const headingDeg = Math.round(calculateBearing(wp1.lat, wp1.lng, wp2.lat, wp2.lng));
    const compassDir = getCompassDirection(headingDeg);
    const baseAlt = this.activeCorridorId === 'bhor_ghat' ? 540 : this.activeCorridorId === 'wdfc_corridor' ? 230 : 195;
    const altitudeM = Number((baseAlt + Math.sin(this.routeProgress * Math.PI * 4) * 38 + (Math.random() * 0.6 - 0.3)).toFixed(1));
    const navicSats = 5 + Math.floor(Math.random() * 3); // 5-7 NavIC satellites
    const gpsSats = 10 + Math.floor(Math.random() * 4);  // 10-13 GPS satellites
    const satellites = navicSats + gpsSats;
    const hdop = Number((0.65 + Math.random() * 0.25).toFixed(2));
    const accuracyM = Number((0.02 + Math.random() * 0.03).toFixed(3));
    this.odometerKm = Number((this.odometerKm + (speed / 3600) * this.speedMultiplier).toFixed(3));

    const latRounded = Number(currentLat.toFixed(6));
    const lngRounded = Number(currentLng.toFixed(6));
    this.gpsTrail.push([latRounded, lngRounded]);
    if (this.gpsTrail.length > 45) {
      this.gpsTrail.shift();
    }

    // Run Random Forest classifier on streaming telemetry
    const aiResult = classifySegmentRF({ gaugeDev, twist, temp, vib, speed });

    // Format telemetry packet
    const nowIso = new Date().toISOString();
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    this.currentTelemetry = {
      timestamp: nowIso,
      trainId: "IR-WAP7-30248",
      trainName: "Vande Bharat ITMS In-Service Express",
      corridor: this.activeCorridor.name,
      corridorId: this.activeCorridorId,
      kmPost,
      latitude: Number(currentLat.toFixed(5)),
      longitude: Number(currentLng.toFixed(5)),
      speedKmH: Number(speed.toFixed(1)),
      gps: {
        lat: latRounded,
        lng: lngRounded,
        altitudeM,
        headingDeg,
        compassDir,
        satellites,
        navicSats,
        gpsSats,
        fixType: 'RTK-GPS (NavIC+GPS)',
        hdop,
        accuracyM,
        odometerKm: this.odometerKm,
        trail: [...this.gpsTrail]
      },
      gaugeDev: Number(gaugeDev.toFixed(2)),
      twist: Number(twist.toFixed(2)),
      temp: Number(temp.toFixed(1)),
      vib: Number(vib.toFixed(2)),
      classification: aiResult.classification,
      compositeIndex: aiResult.compositeIndex,
      confidence: aiResult.confidence,
      ruleTriggered: aiResult.ruleTriggered,
      probabilities: aiResult.probabilities,
      activeDefect: activeDefect || null,
      bogieStatus: vib > 1.0 ? "Critical Hunting Oscillation" : (vib > 0.8 ? "Lateral Instability Alert" : "Stable Bogie Dynamics")
    };

    // Update strip-chart history
    this.telemetryHistory.push({
      time: timeStr,
      gaugeDev: this.currentTelemetry.gaugeDev,
      twist: this.currentTelemetry.twist,
      temp: this.currentTelemetry.temp,
      vib: this.currentTelemetry.vib,
      speed: Math.round(this.currentTelemetry.speedKmH)
    });

    if (this.telemetryHistory.length > 50) {
      this.telemetryHistory.shift();
    }

    // Auto-generate Work Order if critical defect detected and not recently ticketed
    if ((aiResult.classification === "Critical" || aiResult.classification === "Alert") && this.activeAnomaly) {
      const existingOpen = this.segments.find(s => s.status === "Critical");
      if (existingOpen) {
        addWorkOrder({
          segmentId: existingOpen.id,
          section: existingOpen.section,
          corridor: this.activeCorridor.name,
          chainageKm: kmPost,
          defectType: activeDefect ? activeDefect.name : aiResult.ruleTriggered,
          severity: aiResult.classification,
          aiConfidence: aiResult.confidence,
          assignedGang: "CRIS Flying Rapid Squad",
          actionRequired: activeDefect ? activeDefect.recommendedAction : "Immediate speed restriction and field geometry verification.",
          engineerNotes: `Auto-dispatched via In-Service train telemetry: Gauge=${gaugeDev.toFixed(1)}mm, Twist=${twist.toFixed(1)}mm, Temp=${temp.toFixed(1)}°C, Vib=${vib.toFixed(2)}g.`
        });
      }
    }

    // Broadcast telemetry to all connected clients
    this.broadcast({
      type: "TELEMETRY_UPDATE",
      telemetry: this.currentTelemetry,
      activeAnomaly: this.activeAnomaly
    });
  }

  startLoop() {
    setInterval(() => {
      this.tick();
    }, 1000);
  }
}

export const simulator = new TrainInspectionSimulator();
