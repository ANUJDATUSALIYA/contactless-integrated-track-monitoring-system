import React, { useState } from 'react';
import { 
  Camera, 
  Scan, 
  Layers, 
  Crosshair, 
  Flame, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Sliders, 
  Download, 
  Maximize, 
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { useITMS } from '../context/ITMSContext';

export default function SensorFusionModule() {
  const { telemetry, defects, createWorkOrder, setActiveTab } = useITMS();

  // Modality state
  const [activeModality, setActiveModality] = useState('optical'); // 'optical' | 'laser' | 'thermal' | 'lidar'
  const [selectedDefectId, setSelectedDefectId] = useState('DEF-001');
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [isFrozen, setIsFrozen] = useState(false);
  const [ticketSuccessMsg, setTicketSuccessMsg] = useState(null);

  // Active defect details
  const activeDefect = defects.find(d => d.id === selectedDefectId) || defects[0] || {
    id: "DEF-001",
    name: "Missing Elastic Rail Clip (ERC)",
    category: "Fastener Defect",
    severity: "Alert",
    confidence: 0.948,
    rdsoCode: "RDSO-FST-04",
    boundingBox: { x: 38, y: 44, width: 24, height: 26 },
    detectionLatencyMs: 42,
    description: "Elastic Rail Clip (Mark-III) dislodged from baseplate; gauge cant retention compromised.",
    risk: "Lateral gauge expansion under freight axle load.",
    recommendedAction: "Dispatch local P-Way gang to fit new ERC with 6mm rubber pad."
  };

  // Thermal calculation: delta T and thermal compressive force
  const railTemp = telemetry.temp;
  const isBucklingRisk = railTemp >= 50.0;
  const isCriticalBuckling = railTemp >= 55.0;
  const deltaT = Math.max(0, railTemp - 38.0);
  // Approx thermal compressive stress: sigma = E * alpha * deltaT
  // For steel: E ~ 2.05e5 MPa, alpha ~ 1.15e-5 /K => ~ 2.35 MPa/°C
  const thermalStressMPa = (deltaT * 2.35).toFixed(1);

  // Vibration shock alert
  const vibRMS = telemetry.vib;
  const isVibAlert = vibRMS > 0.8;
  const isVibCritical = vibRMS > 1.0;

  const handleCreateTicketFromCV = () => {
    createWorkOrder({
      segmentId: "S002",
      section: "Suburban",
      corridor: telemetry.corridor,
      chainageKm: telemetry.kmPost,
      defectType: activeDefect.name,
      severity: activeDefect.severity,
      aiConfidence: activeDefect.confidence,
      assignedGang: "CRIS Rapid Fastener Unit",
      actionRequired: activeDefect.recommendedAction,
      engineerNotes: `Logged via Computer Vision ${activeModality.toUpperCase()} Line-Scan feed. Bounding box confirmed [X:${activeDefect.boundingBox.x}%, Y:${activeDefect.boundingBox.y}%].`
    });
    setTicketSuccessMsg(`Automated Work Order ticket generated for ${activeDefect.name}!`);
    setTimeout(() => setTicketSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-4">
      {/* Modality Selector & Controls */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        {/* Modality Tabs */}
        <div className="flex items-center gap-1 bg-[#070e1c] p-1 rounded-lg border border-[#1a2f4c]">
          {[
            { id: 'optical', label: '4K Line-Scan Optical Feed', icon: Camera },
            { id: 'laser', label: '3D Laser Profilometer Cross-Section', icon: Scan },
            { id: 'thermal', label: 'Thermal IR Radiometer (Buckling)', icon: Flame },
            { id: 'lidar', label: 'LiDAR Ballast Bed Profile', icon: Layers }
          ].map(m => {
            const Icon = m.icon;
            const active = activeModality === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setActiveModality(m.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-all ${
                  active
                    ? 'bg-blue-600 text-white font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sensitivity & Freeze frame */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-slate-300">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Sensitivity: {confidenceThreshold}%</span>
            <input
              type="range"
              min="70"
              max="98"
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
              className="w-20 accent-cyan-500 cursor-pointer"
            />
          </div>

          <button
            onClick={() => setIsFrozen(!isFrozen)}
            className={`px-2.5 py-1 rounded border text-xs font-mono transition-colors ${
              isFrozen
                ? 'bg-amber-600 text-white border-amber-500'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {isFrozen ? 'FREEZE ACTIVE' : 'FREEZE FRAME'}
          </button>
        </div>
      </div>

      {/* Main Grid: CV Visual Feed (left 8 cols) & Defect Details + Alert Panels (right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Simulated Visual Feed with Canvas / SVG Bounding Box */}
        <div className="lg:col-span-8 bg-[#0b172a] border border-[#1b3152] rounded-xl overflow-hidden shadow-2xl flex flex-col justify-between">
          {/* Feed Header */}
          <div className="p-3 bg-[#0c1626] border-b border-[#1b3152] flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 text-white">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              <span className="font-bold uppercase tracking-wider">
                LIVE SENSOR STREAM • {activeModality.toUpperCase()}
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-cyan-400">120 FPS Line-Scan Camera Unit IR-CAM-04</span>
            </div>

            <div className="flex items-center gap-3 text-slate-400 text-[11px]">
              <span>Inference: <strong className="text-emerald-400">{activeDefect.detectionLatencyMs} ms</strong></span>
              <span>Resolution: <strong className="text-slate-200">4096 × 2048 px</strong></span>
            </div>
          </div>

          {/* Interactive Visual Feed Display */}
          <div className="relative h-[430px] w-full bg-[#050b14] overflow-hidden flex items-center justify-center p-4">
            {/* Background Grid & Scan Line */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e3a5f_1px,transparent_1px)] [background-size:16px_16px] opacity-25"></div>
            {!isFrozen && (
              <div className="absolute inset-x-0 h-0.5 bg-cyan-400/80 shadow-[0_0_12px_#22d3ee] animate-scan pointer-events-none z-20"></div>
            )}

            {/* Synthetic Railway Image based on modality */}
            <div className="relative w-full h-full rounded-lg overflow-hidden border border-[#1b3152] flex items-center justify-center bg-[#070e1c]">
              {/* SVG Synthetic Rail Visualization */}
              <svg className="w-full h-full" viewBox="0 0 800 450" preserveAspectRatio="none">
                <defs>
                  {/* Ballast gradient */}
                  <pattern id="ballastPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="40" height="40" fill="#141a24" />
                    <circle cx="10" cy="10" r="4" fill="#20293a" />
                    <circle cx="30" cy="15" r="5" fill="#1b2434" />
                    <circle cx="20" cy="30" r="4.5" fill="#263348" />
                    <circle cx="35" cy="35" r="3.5" fill="#1a2230" />
                  </pattern>
                  {/* Steel Rail Gradient */}
                  <linearGradient id="railSteel" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#475569" />
                    <stop offset="30%" stopColor="#94a3b8" />
                    <stop offset="50%" stopColor="#f1f5f9" />
                    <stop offset="70%" stopColor="#94a3b8" />
                    <stop offset="100%" stopColor="#334155" />
                  </linearGradient>
                  {/* Thermal Infrared Heatmap Gradient */}
                  <linearGradient id="thermalHeat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7e22ce" />
                    <stop offset="30%" stopColor="#dc2626" />
                    <stop offset="70%" stopColor="#ea580c" />
                    <stop offset="100%" stopColor="#facc15" />
                  </linearGradient>
                </defs>

                {/* Trackbed Ballast */}
                <rect x="0" y="0" width="800" height="450" fill="url(#ballastPattern)" />

                {/* Concrete Sleepers (Horizontal) */}
                {[50, 150, 250, 350].map((y, idx) => (
                  <g key={idx}>
                    <rect x="80" y={y} width="640" height="45" rx="3" fill="#334155" stroke="#475569" strokeWidth="1.5" />
                    {/* Pandrol Baseplates on sleepers */}
                    <rect x="220" y={y - 2} width="60" height="49" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                    <rect x="520" y={y - 2} width="60" height="49" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
                  </g>
                ))}

                {/* Left Rail (Vertical) */}
                <rect 
                  x="235" 
                  y="0" 
                  width="30" 
                  height="450" 
                  fill={activeModality === 'thermal' ? 'url(#thermalHeat)' : 'url(#railSteel)'}
                  stroke="#64748b" 
                  strokeWidth="1.5" 
                />

                {/* Right Rail (Vertical) */}
                <rect 
                  x="535" 
                  y="0" 
                  width="30" 
                  height="450" 
                  fill={activeModality === 'thermal' ? 'url(#thermalHeat)' : 'url(#railSteel)'}
                  stroke="#64748b" 
                  strokeWidth="1.5" 
                />

                {/* Laser Profilometer Overlay */}
                {activeModality === 'laser' && (
                  <g opacity="0.9">
                    {/* Laser scanning sheet line */}
                    <line x1="150" y1="220" x2="650" y2="220" stroke="#06b6d4" strokeWidth="3" strokeDasharray="6,4" />
                    {/* Rail profile cross-section curves */}
                    <path d="M 235 220 Q 250 180 265 220" fill="none" stroke="#22d3ee" strokeWidth="3" />
                    <path d="M 535 220 Q 550 180 565 220" fill="none" stroke="#22d3ee" strokeWidth="3" />
                    <text x="280" y="210" fill="#22d3ee" fontSize="12" fontFamily="monospace">HEAD WEAR: 2.1mm</text>
                  </g>
                )}

                {/* LiDAR Ballast Bed Elevation Grid */}
                {activeModality === 'lidar' && (
                  <g opacity="0.75">
                    {[100, 180, 260, 340, 420].map((y, i) => (
                      <line key={i} x1="50" y1={y} x2="750" y2={y} stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
                    ))}
                    <text x="60" y="40" fill="#10b981" fontSize="12" fontFamily="monospace">BALLAST CUSHION DEPTH: 340mm (RDSO STANDARD: 350mm)</text>
                  </g>
                )}
              </svg>

              {/* Dynamic AI Defect Bounding Box */}
              <div 
                className="absolute border-2 rounded transition-all duration-300 pointer-events-none"
                style={{
                  left: `${activeDefect.boundingBox.x}%`,
                  top: `${activeDefect.boundingBox.y}%`,
                  width: `${activeDefect.boundingBox.width}%`,
                  height: `${activeDefect.boundingBox.height}%`,
                  borderColor: activeDefect.severity === 'Critical' ? '#ef4444' : (activeDefect.severity === 'Alert' ? '#f97316' : '#eab308'),
                  backgroundColor: activeDefect.severity === 'Critical' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(249, 115, 22, 0.15)',
                  boxShadow: `0 0 16px ${activeDefect.severity === 'Critical' ? '#ef4444' : '#f97316'}`
                }}
              >
                {/* Defect Tag on Box */}
                <div 
                  className="absolute -top-7 left-0 px-2 py-0.5 rounded text-[10px] font-mono font-bold whitespace-nowrap text-white flex items-center gap-1.5 shadow"
                  style={{
                    backgroundColor: activeDefect.severity === 'Critical' ? '#dc2626' : (activeDefect.severity === 'Alert' ? '#ea580c' : '#ca8a04')
                  }}
                >
                  <Crosshair className="w-3 h-3" />
                  <span>{activeDefect.name}</span>
                  <span className="bg-black/40 px-1 rounded">{(activeDefect.confidence * 100).toFixed(1)}%</span>
                </div>

                {/* Reticle Crosshairs in 4 corners */}
                <div className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-white"></div>
                <div className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-white"></div>
                <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-white"></div>
                <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-white"></div>
              </div>
            </div>

            {/* Bottom HUD Overlay */}
            <div className="absolute bottom-6 left-6 right-6 bg-[#0c1626]/85 backdrop-blur-md border border-[#1b3152] rounded-lg p-2 flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-300">
              <div className="flex items-center gap-3">
                <span className="text-orange-400 font-bold">{telemetry.kmPost}</span>
                <span>Speed: <strong className="text-white">{telemetry.speedKmH} km/h</strong></span>
                <span>Track: <strong className="text-slate-200">Broad Gauge 1676mm</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400">✓ AI YOLOv8-Rail Model v2.8 Online</span>
              </div>
            </div>
          </div>

          {/* Defect Quick Switcher Bar */}
          <div className="p-2.5 bg-[#0c1626] border-t border-[#1b3152] flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap px-1">Defect Profiles:</span>
            {defects.map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDefectId(d.id)}
                className={`px-2.5 py-1 rounded text-xs font-mono whitespace-nowrap border transition-all ${
                  selectedDefectId === d.id
                    ? 'bg-blue-600/30 text-blue-300 border-blue-500 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Defect Inspection Details & Thermal/Vibration Alert Panel */}
        <div className="lg:col-span-4 space-y-4 flex flex-col justify-between">
          {/* Defect Inspection Card */}
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5 uppercase">
                <Scan className="w-4 h-4 text-orange-400" />
                Defect Telemetry Inspector
              </span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                activeDefect.severity === 'Critical' ? 'bg-red-950 text-red-300 border border-red-500/50' :
                activeDefect.severity === 'Alert' ? 'bg-orange-950 text-orange-300 border border-orange-500/50' :
                'bg-yellow-950 text-yellow-300 border border-yellow-500/50'
              }`}>
                {activeDefect.severity}
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-white">{activeDefect.name}</h3>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                <span>Code: <strong className="text-cyan-300">{activeDefect.rdsoCode}</strong></span>
                <span>•</span>
                <span>Modality: <strong className="text-slate-300">{activeDefect.modality}</strong></span>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-[#070e1c] p-2.5 rounded-lg border border-slate-800 leading-relaxed">
              {activeDefect.description}
            </p>

            <div className="bg-red-950/30 border border-red-900/40 p-2.5 rounded-lg text-xs space-y-1">
              <div className="font-semibold text-red-300 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                <span>Operational Risk:</span>
              </div>
              <div className="text-slate-300 text-[11px]">{activeDefect.risk}</div>
            </div>

            <div className="bg-blue-950/30 border border-blue-900/40 p-2.5 rounded-lg text-xs space-y-1">
              <div className="font-semibold text-blue-300 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                <span>Recommended Engineering Countermeasure:</span>
              </div>
              <div className="text-slate-300 text-[11px]">{activeDefect.recommendedAction}</div>
            </div>

            {ticketSuccessMsg && (
              <div className="p-2 rounded bg-emerald-950/60 border border-emerald-500 text-xs font-mono text-emerald-300 animate-pulse">
                {ticketSuccessMsg}
              </div>
            )}

            <button
              onClick={handleCreateTicketFromCV}
              className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-mono text-xs py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-950/50 transition-all"
            >
              <span>Dispatch Automated Work Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Thermal & Vibration Alert Panel (Required Feature 2.3) */}
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5 uppercase">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                Thermal Buckling & Vibration Alert Panel
              </span>
              <span className="text-[10px] font-mono text-slate-400">RDSO Criteria</span>
            </div>

            {/* Buckling Warning Indicator */}
            <div className={`p-3 rounded-lg border transition-all ${
              isCriticalBuckling 
                ? 'bg-red-950/60 border-red-500 alert-pulse text-red-200' 
                : isBucklingRisk 
                ? 'bg-orange-950/50 border-orange-500 text-orange-200' 
                : 'bg-[#070e1c] border-slate-800 text-slate-300'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <Flame className={`w-4 h-4 ${isBucklingRisk ? 'text-red-400 animate-pulse' : 'text-slate-500'}`} />
                  <span>Rail Surface Temp: {railTemp.toFixed(1)}°C</span>
                </div>
                <span className="text-[10px] font-mono font-bold">
                  {isCriticalBuckling ? 'CRITICAL BUCKLING' : isBucklingRisk ? 'BUCKLING ALERT' : 'NORMAL'}
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-300">
                Thermal Stress: <strong className="text-white">{thermalStressMPa} MPa</strong> (Limit: 40 MPa)
              </div>
              {isBucklingRisk && (
                <div className="mt-1 text-[11px] text-red-300 font-semibold">
                  ⚠️ Rail temp &gt; 50°C! Initiate continuous welded rail (CWR) surveillance & water cooling.
                </div>
              )}
            </div>

            {/* Bogie Vibration Shock Spike Indicator */}
            <div className={`p-3 rounded-lg border transition-all ${
              isVibCritical
                ? 'bg-red-950/60 border-red-500 alert-pulse text-red-200'
                : isVibAlert
                ? 'bg-amber-950/50 border-amber-500 text-amber-200'
                : 'bg-[#070e1c] border-slate-800 text-slate-300'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <Activity className={`w-4 h-4 ${isVibAlert ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
                  <span>Axle Acceleration: {vibRMS.toFixed(2)} g RMS</span>
                </div>
                <span className="text-[10px] font-mono font-bold">
                  {isVibCritical ? 'SHOCK SPIKE' : isVibAlert ? 'ALERT &gt; 0.8g' : 'STABLE'}
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-300">
                Dynamic Impact Threshold: <strong className="text-white">1.00 g RMS</strong>
              </div>
              {isVibAlert && (
                <div className="mt-1 text-[11px] text-amber-300 font-semibold">
                  ⚠️ Severe dynamic impact spike detected! Inspect for wheel flat or dipped rail joint.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
