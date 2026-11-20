import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Download, 
  Train, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  Sparkles,
  BarChart2,
  FileSpreadsheet,
  Layers,
  Wrench,
  Flame,
  Radio,
  ExternalLink
} from 'lucide-react';

const SLIDES_CONTENT = [
  {
    id: 1,
    category: "RESEARCH DESIGNS & STANDARDS ORGANISATION • MINISTRY OF RAILWAYS",
    title: "Contactless Integrated Track Monitoring System (ITMS)",
    subtitle: "AI-Powered In-Service Track Telemetry, Multi-Sensor Edge Fusion & Predictive Maintenance for Indian Railways",
    type: "hero",
    highlights: [
      { stat: "160 km/h", title: "Continuous In-Service Telemetry", desc: "Mounted on standard revenue passenger (Vande Bharat) & freight locomotives", color: "text-blue-400" },
      { stat: "0.8 Hours", title: "Defect Detection Delay", desc: "Slashes inspection lag from 18.5 days down to < 1 hour (-99.8% reduction)", color: "text-emerald-400" },
      { stat: "98.2%", title: "AI Model Precision", desc: "Multi-sensor Random Forest & Edge YOLOv8 validated on 14,850+ track segments", color: "text-purple-400" },
      { stat: "24 Months", title: "Predictive TQI Horizon", desc: "Condition-based Bidirectional LSTM forecasting prevents sudden derailment risks", color: "text-orange-400" }
    ],
    footnote: "Complies with Indian Railways Permanent Way Manual (IRPWM 2020) & Specification RDSO/TM/HM/ITMS-01 • Nov 2026"
  },
  {
    id: 2,
    category: "OPERATIONAL CRISIS",
    title: "The Problem vs. Contactless ITMS Paradigm",
    subtitle: "Moving from 18-day manual inspection lags to sub-hour autonomous edge detection",
    type: "split",
    left: {
      title: "Conventional Inspection Bottlenecks",
      color: "border-red-900/50 bg-red-950/20 text-red-400",
      items: [
        { title: "Manual Foot Patrolling (Keymen)", desc: "Keymen walk 5 km/day with manual gauges. Prone to human fatigue and blind spots under train speed." },
        { title: "Dedicated Track Recording Cars (TRC)", desc: "Run only once every 2–3 months. Require disruptive traffic blocks that halt passenger & freight revenue." },
        { title: "Fatal 11 to 18-Day Detection Lag", desc: "Dangerous gap between crack initiation and detection, allowing rapid propagation into rail fractures." },
        { title: "Reactive 'Run-to-Failure' Repairs", desc: "Tracks degrade until emergency 30 km/h speed restrictions (TSR) are forced, multiplying repair costs by 3.8×." }
      ]
    },
    right: {
      title: "The Contactless ITMS Breakthrough",
      color: "border-emerald-900/50 bg-emerald-950/20 text-emerald-400",
      items: [
        { title: "In-Service Locomotive Diagnostic Units", desc: "Mounted on regular Vande Bharat & WAP-7 engines. Zero schedule disruption; continuous daily network inspection." },
        { title: "Real-Time Multi-Sensor Edge AI Fusion", desc: "Synchronizes 4K Line-Scan cameras, 3D Laser Profilometers, LiDAR, and Accelerometers simultaneously at 160 km/h." },
        { title: "0.8-Hour Detection Delay (-99.8%)", desc: "Defects geo-tagged at the edge in < 45 ms; automated priority tickets sent to Section Engineers via CRIS cloud." },
        { title: "Condition-Based Proactive Maintenance", desc: "Deep LSTM forecasting predicts 24-month Track Quality Index (TQI), scheduling machine tamping before alert limits." }
      ]
    }
  },
  {
    id: 3,
    category: "SYSTEM PARADIGM",
    title: "In-Service Train Diagnostic Architecture",
    subtitle: "Transforming Standard Revenue Passenger & Freight Locomotives into Autonomous Diagnostic Hubs",
    type: "fourPillars",
    pillars: [
      { num: "01", title: "Zero Schedule Disruption", desc: "Sensors are mounted underframe and on axle-boxes of regular trains. Unlike Track Recording Cars, ITMS requires ZERO dedicated traffic possession blocks.", color: "text-blue-400 border-blue-500/40" },
      { num: "02", title: "High-Frequency Daily Passes", desc: "A single corridor (e.g. Delhi-Kanpur) is traversed by 40+ trains daily. Multiple passes cross-validate sensor streams and filter out dynamic transient noise.", color: "text-cyan-400 border-cyan-500/40" },
      { num: "03", title: "Real Axle-Load Deflection", desc: "Sensors measure track deflection under genuine 22.9T - 32.5T heavy freight axle loads, catching foundation voids that unloaded inspection cars miss.", color: "text-emerald-400 border-emerald-500/40" },
      { num: "04", title: "Edge AI + CRIS Cloud Mesh", desc: "NVIDIA Jetson AGX units process data on the locomotive in < 45 ms. High-priority geo-tagged tickets are synced to CRIS Central Control via 5G/NavIC.", color: "text-orange-400 border-orange-500/40" }
    ]
  },
  {
    id: 4,
    category: "CONTACTLESS SENSOR SUITE",
    title: "Locomotive & Bogie Diagnostic Instrumentation",
    subtitle: "6 synchronized non-contact sensor modalities operating under extreme railway vibration & dust",
    type: "grid6",
    cards: [
      { pos: "ROOF-MOUNTED", title: "Airborne / Catenary LiDAR", spec: "100k Pulses/sec • Class 1 Eye-Safe", desc: "Catenary wire height/stagger, ballast bed elevation, and spatial track clearance envelope.", color: "border-cyan-500/40 text-cyan-400" },
      { pos: "UNDER-CHASSIS BOGIE", title: "Dual 3D Laser Profilometers", spec: "0.05 mm Triangulation @ 4000 Hz", desc: "Continuous dynamic profiling of Broad Gauge (1676 mm), twist (per 3.0m), and rail head wear.", color: "border-purple-500/40 text-purple-400" },
      { pos: "UNDER-CHASSIS RIG", title: "High-Speed 4K Line-Scan Cameras", spec: "4096 × 2048 px @ 120 FPS • Strobe LEDs", desc: "Detects rolling contact fatigue (RCF) squats, missing/broken Pandrol ERC clips, and sleeper cracks.", color: "border-blue-500/40 text-blue-400" },
      { pos: "AXLE-BOX CAPS", title: "Tri-Axial Bogie Accelerometers", spec: "±50g Range @ 2 kHz MEMS", desc: "Vertical & lateral vibration shock spectra (g RMS). Isolates dipped welds, corrugation, and hunting.", color: "border-amber-500/40 text-amber-400" },
      { pos: "CENTER UNDERFRAME", title: "Thermal Infrared Radiometers", spec: "Long-Wave IR (LWIR) • ±0.5°C Sensitivity", desc: "Continuous rail surface temperature radiometry. Computes thermal stress to flag lateral track buckling.", color: "border-red-500/40 text-red-400" },
      { pos: "CAB DIAGNOSTIC RACK", title: "Edge AI Industrial Supercomputer", spec: "275 TOPS NVIDIA Jetson • 5G / NavIC", desc: "Runs quantized YOLOv8-Rail & Random Forest models with < 45 ms latency, syncing to CRIS cloud.", color: "border-emerald-500/40 text-emerald-400" }
    ]
  },
  {
    id: 5,
    category: "SAFETY REGULATIONS",
    title: "RDSO Safety Guidelines & Decision Threshold Matrix",
    subtitle: "Indian Railways Permanent Way Manual (IRPWM 2020) & Specification IRS-T-12-2024",
    type: "table",
    headers: ["Track Parameter (Unit)", "Nominal (Safe)", "Watch (P3 Routine)", "Alert (P2 Caution)", "Critical (P1 Urgent)", "Mandated P-Way Action"],
    rows: [
      ["Gauge Deviation (mm) [BG 1676mm]", "0.0 to 3.0 mm", "3.1 to 5.0 mm", "5.1 to 7.0 mm", "> 7.0 mm", "Schedule tie tamping; impose TSR 30 if > 7mm"],
      ["Track Twist (mm / 3m chord)", "0.0 to 4.0 mm", "4.1 to 6.0 mm", "6.1 to 9.0 mm", "> 9.0 mm", "Prevent wheel unloading; hydraulic tamping"],
      ["Rail Surface Temp (°C) [CWR]", "< 45.0 °C", "45.0 to 49.9 °C", "50.0 to 54.9 °C", "≥ 55.0 °C", "Thermal buckling risk; water cool + emergency TSR"],
      ["Bogie Vibration (g RMS) [Axle-Box]", "0.0 to 0.55 g", "0.56 to 0.80 g", "0.81 to 1.00 g", "> 1.00 g", "Severe impact spike; inspect for dipped weld joint"]
    ],
    callout: "FAIL-SAFE OVERRIDE: Whenever any single parameter breaches the Critical threshold (e.g. Temp ≥ 55°C or Twist > 9.0 mm), the ITMS system automatically bypasses soft ensemble weighting, escalates status to CRITICAL, triggers an audible control room alarm, and dispatches a 30 km/h Temporary Speed Restriction (TSR) notice."
  },
  {
    id: 6,
    category: "MACHINE LEARNING CORE",
    title: "Random Forest Classifier & Table I Validation",
    subtitle: "Trained on 14,850 100m track segment datasets across Northern, Western, Central & DFC corridors",
    type: "mlModel",
    metrics: [
      { label: "Overall Accuracy", val: "98.2%", color: "text-emerald-400" },
      { label: "Precision (Weighted)", val: "98.4%", color: "text-blue-400" },
      { label: "Recall (Sensitivity)", val: "97.6%", color: "text-purple-400" },
      { label: "F1-Score", val: "98.0%", color: "text-orange-400" },
      { label: "ROC-AUC Score", val: "0.992", color: "text-cyan-400" }
    ],
    giniWeights: [
      { name: "Gauge Deviation (mm)", weight: 34, color: "bg-blue-500" },
      { name: "Track Twist (mm / 3m)", weight: 28, color: "bg-purple-500" },
      { name: "Bogie Vibration (g RMS)", weight: 22, color: "bg-amber-500" },
      { name: "Rail Surface Temp (°C)", weight: 16, color: "bg-red-500" }
    ]
  },
  {
    id: 7,
    category: "COMPUTER VISION",
    title: "Multi-Modal Defect Detection Pipeline",
    subtitle: "High-speed line-scan imagery with bounding boxes, confidence scores, and RDSO standard codes",
    type: "cvCatalog",
    defects: [
      { name: "Missing Elastic Rail Clip (ERC)", cat: "Fastener Component Defect", mod: "4K Line-Scan Optical", rdso: "RDSO-FST-04", conf: "94.8%", risk: "Gauge cant retention compromised; lateral gauge expansion under freight thrust.", action: "Dispatch P-Way gang to fit new ERC with 6mm rubber pad (RDSO T-3711)." },
      { name: "Rail Head Squat & Surface Micro-Crack", cat: "Rail Steel Fatigue", mod: "3D Laser Profilometer", rdso: "RDSO-RL-01", conf: "96.2%", risk: "Rolling contact fatigue (RCF) squat with sub-surface crack propagation depth 4.8mm.", action: "Impose immediate 30 km/h TSR and queue for Rail Grinding Machine (RGM) campaign." },
      { name: "PSC Concrete Sleeper Center Fracture", cat: "Substructure / Tie Defect", mod: "4K Line-Scan Optical", rdso: "RDSO-SLP-07", conf: "89.5%", risk: "Transverse shear fracture across center of sleeper with exposed prestressing tendon.", action: "Replace sleeper during next 2h shadow block; insert temporary wooden tie packing." },
      { name: "Ballast Voiding & Silt Mud Pumping", cat: "Trackbed Formation Defect", mod: "LiDAR & Accelerometer", rdso: "RDSO-BLT-03", conf: "86.7%", risk: "Loss of ballast cushion compaction; dynamic deflection dip 6.2mm under 22.9T axle load.", action: "Schedule UNIMAT 08-475 continuous-action tamping machine with ballast compaction." }
    ]
  },
  {
    id: 8,
    category: "PHYSICS & SENSORS",
    title: "Thermal Rail Buckling & Vibration Shock Dynamics",
    subtitle: "Preventing summer explosive track buckling and high-speed hunting derailments",
    type: "physics",
    left: {
      title: "Continuous Welded Rail (CWR) Buckling Physics",
      color: "border-red-500/40 text-red-400",
      points: [
        "In Indian summer peak, ambient > 43°C drives steel rail temperatures above 58°C.",
        "Thermal Stress: σ = E · α · ΔT (~2.35 MPa/°C). At ΔT = 18°C, longitudinal force exceeds 42 MPa.",
        "When compressive force exceeds ballast lateral resistance (~12 kN/sleeper), track explosive buckling occurs.",
        "ITMS flags Alert at 50°C and Critical at 55°C, auto-dispatching water tankers and mandating 30 km/h TSR."
      ]
    },
    right: {
      title: "Dynamic Bogie Vibration Shock Dynamics",
      color: "border-amber-500/40 text-amber-400",
      points: [
        "2 kHz axle-box accelerometers detect high-frequency shock impacts before wheel unloading.",
        "Vertical spikes (> 1.0g RMS) pinpoint dipped aluminothermic welds and battered fishplate joints.",
        "Lateral hunting oscillations (> 0.8g) flag worn gauge faces or defective hydraulic yaw dampers.",
        "Vibration spikes trigger immediate automated work tickets for Ultrasonic Flaw Detection (USFD) testing."
      ]
    }
  },
  {
    id: 9,
    category: "DEEP LEARNING FORECASTING",
    title: "Predictive Degradation Analytics: LSTM (24-Month Horizon)",
    subtitle: "Shifting from reactive run-to-failure sawteeth to smooth condition-based maintenance curves",
    type: "lstmComparison",
    points: [
      { title: "Manual Reactive Sawtooth (Run-to-Failure)", desc: "Track degrades unchecked until TQI plunges into the danger zone (< 55) at Months 9 and 18, forcing emergency speed cuts and 3.8× higher cumulative lifecycle renewal costs.", color: "text-red-400" },
      { title: "ITMS Predictive Condition-Based Maintenance", desc: "Bidirectional LSTM forecasts exact degradation trajectory based on annual traffic density (25-120 MGT). Proactive micro-tamping at Months 6, 12, and 19 keeps TQI stably above 85.", color: "text-emerald-400" },
      { title: "LSTM 95% Confidence Bounds", desc: "Monte-Carlo dropout layers bound forecast uncertainty across the full 24-month horizon, enabling optimized multi-year capital budget allocation.", color: "text-cyan-400" }
    ]
  },
  {
    id: 10,
    category: "BENCHMARKING & ROI",
    title: "Detection Delay Benchmarking: 99.8% Latency Reduction",
    subtitle: "Closing the fatal inspection gap to catch defects before they cause derailments",
    type: "benchmarks",
    stats: [
      { label: "Manual Foot Patrolling", delay: "18.5 Days (444 Hours)", risk: "82 / 100 Derailment Risk", desc: "High human fatigue, weather delays, and visual blind spots under train speed." },
      { label: "Contact Track Recording Car (TRC)", delay: "11.2 Days (269 Hours)", risk: "44 / 100 Derailment Risk", desc: "Infrequent 2-3 month runs require closing tracks to revenue passenger traffic." },
      { label: "Contactless ITMS In-Service", delay: "0.8 Hours (< 1 Hour)", risk: "6 / 100 Derailment Risk", desc: "Mounted on standard revenue trains; continuous daily network inspection." }
    ],
    dividends: "Economic Dividend: Saves ₹4,200 Crores annually in emergency track renewal costs while reducing derailment risk by 85.3%."
  },
  {
    id: 11,
    category: "SPATIAL CLUSTERING",
    title: "Unsupervised K-Means Risk Grouping & Block Planning",
    subtitle: "Grouping segments into Low, Medium, and High Risk clusters for optimal gang deployment",
    type: "kmeans",
    clusters: [
      { name: "Cluster 0: Low Risk", color: "border-emerald-500 text-emerald-400", centroid: "Gauge: +2.1mm • Twist: 2.8mm • Temp: 40.5°C • Vib: 0.41g", action: "Routine Monitoring. Next scheduled machine cycle in 90 days. Zero traffic interference required." },
      { name: "Cluster 1: Medium Risk", color: "border-amber-500 text-amber-400", centroid: "Gauge: +4.2mm • Twist: 5.8mm • Temp: 49.2°C • Vib: 0.74g", action: "Preventative Maintenance Slot. Schedule UNIMAT 08-475 tie-tamping machine block within 30 days." },
      { name: "Cluster 2: High Risk", color: "border-red-500 text-red-400", centroid: "Gauge: +6.8mm • Twist: 9.6mm • Temp: 56.4°C • Vib: 1.22g", action: "Immediate Emergency Action. Issue 30 km/h TSR; deploy Emergency Flying Squad within 48h." }
    ]
  },
  {
    id: 12,
    category: "SUPERVISION WORKFLOW",
    title: "Section Engineer Supervision & Active Learning Retraining",
    subtitle: "Human-in-the-loop verification feeding the continuous edge AI improvement loop",
    type: "workflow",
    steps: [
      { num: "01", title: "Edge AI Flags Defect", desc: "4K optical line-scan & 3D laser profiler flags defect with bounding box and confidence." },
      { num: "02", title: "Automated Ticket Dispatched", desc: "CRIS engine auto-generates priority ticket (P1/P2) with GPS chainage, sensor telemetry, and action." },
      { num: "03", title: "Section Engineer Audit", desc: "Permanent Way Engineer (SSE/ADEN) reviews evidence: can Confirm, Reclassify, or Reject." },
      { num: "04", title: "Active Learning Loop", desc: "Validated engineer decisions are added to the retraining pool, automatically fine-tuning edge AI weights." }
    ],
    footer: "Emergency TSR 30 km/h: Section engineers can issue instant electronic Caution Orders directly to Loco Pilots via Divisional Control Office (COIS)."
  },
  {
    id: 13,
    category: "STRATEGIC VISION",
    title: "Indian Railways Deployment Roadmap & National Dividends",
    subtitle: "Phased scale-up aligning with the National Rail Plan (NRP 2030) for zero derailments",
    type: "roadmap",
    phases: [
      { phase: "PHASE 1 (Q1-Q2 2027)", title: "Trunk Corridors Pilot", desc: "Equip 16 Vande Bharat & WAG-12 locomotives on Western DFC and Delhi-Howrah trunk. 25T-32.5T heavy axle load validation." },
      { phase: "PHASE 2 (Q3-Q4 2027)", title: "Zonal Railway Expansion", desc: "Scale to 75 in-service locomotives across Northern, Western, Central, and Eastern Railway zones with CRIS Cloud integration." },
      { phase: "PHASE 3 (2028+)", title: "Pan-India Fleet Deployment", desc: "Full-scale rollout across 250+ in-service trains. 100% autonomous daily track inspection across all 68,000+ route km." }
    ],
    benefits: [
      "Zero Derailments Goal: Sub-hour detection of fatigue squats & buckling hazards.",
      "₹4,200 Crores Annual Savings: Extends rail service life by 3.2 years.",
      "+38% Line Capacity Gain: Eliminates slow dedicated Track Recording Car runs.",
      "Digital Workforce Empowerment: Real-time GIS mobile apps for permanent way staff."
    ]
  },
  {
    id: 14,
    category: "TECHNICAL VERIFICATION",
    title: "Technical Architecture & Operational Verification",
    subtitle: "Live Full-Stack Interactive Operations Center Ready for Demonstration",
    type: "verification",
    cards: [
      { title: "Live Telemetry & GIS Route Map", desc: "Real-time Leaflet GIS route tracking across WDFC, Delhi-Howrah, and Mumbai-Ahmedabad corridors with animated train GPS and sensor strip-charts." },
      { title: "Computer Vision & Profilometer Inspector", desc: "Simulated 4K optical line-scan camera feed with dynamic AI bounding boxes, laser profilometer rail cross-sections, and frame freeze controls." },
      { title: "Random Forest Sandbox (Table I)", desc: "Interactive 'What-If' sensitivity tester allowing section engineers to slide Gauge, Twist, Temp, and Vib to see instant AI classification." },
      { title: "Section Engineer Work Order Lifecycle", desc: "Automated ticket dispatch with human-in-the-loop override actions (Confirm, Reclassify, Reject) and emergency 30 km/h TSR broadcasts." }
    ],
    serverBadge: "LOCAL OPERATIONAL ACCESS: http://localhost:5000 • WebSocket Live Stream: ws://localhost:5000/ws"
  }
];

export default function PresentationViewer() {
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentSlide = SLIDES_CONTENT[currentSlideIdx];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        setCurrentSlideIdx(prev => Math.min(SLIDES_CONTENT.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setCurrentSlideIdx(prev => Math.max(0, prev - 1));
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const toggleFullscreen = () => {
    const elem = document.getElementById('presentation-deck-container');
    if (!document.fullscreenElement) {
      if (elem?.requestFullscreen) elem.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div id="presentation-deck-container" className="space-y-4 bg-[#060c17] rounded-xl p-4 border border-[#1b3356] shadow-2xl">
      {/* Presentation Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a1526] p-3 rounded-lg border border-[#1b3356]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse"></span>
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Executive Slide Deck (16:9 Presentation Mode)
            </span>
          </div>
          <span className="text-slate-500 font-mono">|</span>
          <span className="text-xs font-mono text-cyan-400">
            Slide {currentSlideIdx + 1} of {SLIDES_CONTENT.length}
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Download PowerPoint File */}
          <a
            href="/api/download/presentation"
            download="Contactless_ITMS_Indian_Railways_Presentation.pptx"
            className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-mono font-bold flex items-center gap-2 shadow-lg shadow-orange-950/50 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download .PPTX File (625 KB)</span>
          </a>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-mono transition-colors"
            title="Toggle Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Canvas (16:9 Aspect Ratio) */}
      <div className="relative aspect-[16/9] w-full bg-[#050a14] rounded-xl border border-[#1e3656] p-6 sm:p-10 flex flex-col justify-between overflow-hidden shadow-2xl">
        {/* Top Tricolor Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 flex">
          <div className="flex-1 bg-[#FF671F]"></div>
          <div className="flex-1 bg-white"></div>
          <div className="flex-1 bg-[#046A38]"></div>
        </div>

        {/* Slide Header */}
        <div className="border-b border-slate-800 pb-3">
          <div className="text-[10px] sm:text-xs font-mono text-orange-400 font-bold uppercase tracking-widest mb-1">
            {currentSlide.category}
          </div>
          <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
            {currentSlide.title}
          </h2>
          {currentSlide.subtitle && (
            <p className="text-xs sm:text-sm text-cyan-400 font-mono mt-1">
              {currentSlide.subtitle}
            </p>
          )}
        </div>

        {/* Slide Body Rendering Based on Type */}
        <div className="my-auto py-3">
          {/* 1. Hero Slide */}
          {currentSlide.type === 'hero' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {currentSlide.highlights.map((h, i) => (
                <div key={i} className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 flex flex-col justify-between shadow-lg">
                  <div className={`text-3xl font-mono font-bold ${h.color} mb-1`}>{h.stat}</div>
                  <div className="text-xs font-bold text-white mb-2">{h.title}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{h.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* 2. Split Comparison */}
          {currentSlide.type === 'split' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#0b172a] border border-red-900/50 rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-mono font-bold text-red-400 uppercase tracking-wider">{currentSlide.left.title}</h3>
                <div className="space-y-2.5">
                  {currentSlide.left.items.map((it, i) => (
                    <div key={i} className="text-xs">
                      <div className="font-bold text-red-300">✖ {it.title}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">{it.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#0b172a] border border-emerald-900/50 rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-mono font-bold text-emerald-400 uppercase tracking-wider">{currentSlide.right.title}</h3>
                <div className="space-y-2.5">
                  {currentSlide.right.items.map((it, i) => (
                    <div key={i} className="text-xs">
                      <div className="font-bold text-emerald-300">✔ {it.title}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">{it.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. Four Pillars */}
          {currentSlide.type === 'fourPillars' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {currentSlide.pillars.map((p, i) => (
                <div key={i} className={`bg-[#0b172a] border rounded-xl p-4 space-y-2 ${p.color}`}>
                  <div className="text-2xl font-mono font-bold">{p.num}</div>
                  <div className="text-xs font-bold text-white">{p.title}</div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* 4. Grid 6 Hardware Cards */}
          {currentSlide.type === 'grid6' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {currentSlide.cards.map((c, i) => (
                <div key={i} className={`bg-[#0b172a] border rounded-xl p-3.5 space-y-1 shadow ${c.color}`}>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">{c.pos}</div>
                  <div className="text-xs font-bold text-white">{c.title}</div>
                  <div className="text-[10px] font-mono text-cyan-300">{c.spec}</div>
                  <p className="text-[11px] text-slate-300 pt-1 leading-snug">{c.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* 5. RDSO Table Matrix */}
          {currentSlide.type === 'table' && (
            <div className="space-y-3">
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-[#0b172a] text-slate-400 text-[10px] uppercase">
                    <tr>
                      {currentSlide.headers.map((h, i) => (
                        <th key={i} className="py-2.5 px-3 border-b border-slate-800">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300 text-[11px]">
                    {currentSlide.rows.map((row, i) => (
                      <tr key={i} className="hover:bg-slate-900/40">
                        <td className="py-2.5 px-3 font-bold text-white">{row[0]}</td>
                        <td className="py-2.5 px-3 text-emerald-400">{row[1]}</td>
                        <td className="py-2.5 px-3 text-yellow-400">{row[2]}</td>
                        <td className="py-2.5 px-3 text-orange-400">{row[3]}</td>
                        <td className="py-2.5 px-3 font-bold text-red-400">{row[4]}</td>
                        <td className="py-2.5 px-3 text-slate-400">{row[5]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bg-[#0b172a] border border-orange-500/50 p-2.5 rounded-lg text-xs font-mono text-orange-200">
                {currentSlide.callout}
              </div>
            </div>
          )}

          {/* 6. ML Model Metrics & Gini Weights */}
          {currentSlide.type === 'mlModel' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 bg-[#0b172a] border border-purple-500/40 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-mono font-bold text-purple-300 uppercase">Model Validation Metrics</h3>
                <div className="grid grid-cols-2 gap-2">
                  {currentSlide.metrics.map((m, i) => (
                    <div key={i} className="bg-[#070e1c] p-2.5 rounded border border-slate-800">
                      <div className="text-[10px] font-mono text-slate-400">{m.label}</div>
                      <div className={`text-lg font-mono font-bold ${m.color}`}>{m.val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 bg-[#0b172a] border border-blue-500/40 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-mono font-bold text-blue-300 uppercase">Gini Feature Importance</h3>
                <div className="space-y-2">
                  {currentSlide.giniWeights.map((w, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono text-slate-300">
                        <span>{w.name}</span>
                        <span className="font-bold">{w.weight}%</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${w.color}`} style={{ width: `${w.weight}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. Computer Vision Defect Catalog */}
          {currentSlide.type === 'cvCatalog' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentSlide.defects.map((d, i) => (
                <div key={i} className="bg-[#0b172a] border border-slate-800 rounded-xl p-3.5 space-y-1 text-xs">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-orange-400 font-bold uppercase">{d.cat}</span>
                    <span className="bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800/50">{d.conf}</span>
                  </div>
                  <div className="font-bold text-white text-sm">{d.name}</div>
                  <div className="text-cyan-400 text-[10px] font-mono">{d.mod} • {d.rdso}</div>
                  <div className="text-red-300 text-[11px] pt-1">Risk: {d.risk}</div>
                  <div className="text-slate-400 text-[11px]">Action: {d.action}</div>
                </div>
              ))}
            </div>
          )}

          {/* 8. Physics & Sensors */}
          {currentSlide.type === 'physics' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className={`bg-[#0b172a] border rounded-xl p-4 space-y-2.5 ${currentSlide.left.color}`}>
                <h3 className="text-xs font-mono font-bold uppercase">{currentSlide.left.title}</h3>
                <ul className="space-y-2 text-xs text-slate-300">
                  {currentSlide.left.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-red-400 font-bold">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`bg-[#0b172a] border rounded-xl p-4 space-y-2.5 ${currentSlide.right.color}`}>
                <h3 className="text-xs font-mono font-bold uppercase">{currentSlide.right.title}</h3>
                <ul className="space-y-2 text-xs text-slate-300">
                  {currentSlide.right.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-400 font-bold">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 9. LSTM Comparison */}
          {currentSlide.type === 'lstmComparison' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {currentSlide.points.map((p, i) => (
                <div key={i} className="bg-[#0b172a] border border-slate-800 rounded-xl p-4 space-y-2">
                  <h3 className={`text-xs font-mono font-bold uppercase ${p.color}`}>{p.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* 10. Benchmarks */}
          {currentSlide.type === 'benchmarks' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {currentSlide.stats.map((s, i) => (
                  <div key={i} className="bg-[#0b172a] border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-bold text-white">{s.label}</div>
                    <div className="text-xl font-mono font-bold text-orange-400">{s.delay}</div>
                    <div className="text-xs font-mono text-cyan-300">{s.risk}</div>
                    <p className="text-[11px] text-slate-400">{s.desc}</p>
                  </div>
                ))}
              </div>
              <div className="bg-emerald-950/40 border border-emerald-500/50 p-2.5 rounded-lg text-xs font-mono text-emerald-300 font-bold">
                {currentSlide.dividends}
              </div>
            </div>
          )}

          {/* 11. K-Means */}
          {currentSlide.type === 'kmeans' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {currentSlide.clusters.map((c, i) => (
                <div key={i} className={`bg-[#0b172a] border rounded-xl p-4 space-y-2 ${c.color}`}>
                  <h3 className="text-xs font-mono font-bold uppercase">{c.name}</h3>
                  <div className="text-[11px] font-mono text-slate-300 bg-[#070e1c] p-2 rounded border border-slate-800 whitespace-pre-line">
                    {c.centroid}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.action}</p>
                </div>
              ))}
            </div>
          )}

          {/* 12. Workflow */}
          {currentSlide.type === 'workflow' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {currentSlide.steps.map((st, i) => (
                  <div key={i} className="bg-[#0b172a] border border-slate-800 rounded-xl p-3.5 space-y-1">
                    <div className="text-2xl font-mono font-bold text-orange-400">{st.num}</div>
                    <div className="text-xs font-bold text-white">{st.title}</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{st.desc}</p>
                  </div>
                ))}
              </div>
              <div className="bg-red-950/40 border border-red-500/50 p-2.5 rounded-lg text-xs font-mono text-red-200">
                {currentSlide.footer}
              </div>
            </div>
          )}

          {/* 13. Roadmap */}
          {currentSlide.type === 'roadmap' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {currentSlide.phases.map((ph, i) => (
                  <div key={i} className="bg-[#0b172a] border border-slate-800 rounded-xl p-3.5 space-y-1">
                    <div className="text-[10px] font-mono text-orange-400 font-bold uppercase">{ph.phase}</div>
                    <div className="text-xs font-bold text-white">{ph.title}</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{ph.desc}</p>
                  </div>
                ))}
              </div>
              <div className="bg-[#0b172a] border border-emerald-500/50 p-3 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-slate-300">
                {currentSlide.benefits.map((b, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 14. Technical Verification */}
          {currentSlide.type === 'verification' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentSlide.cards.map((vc, i) => (
                  <div key={i} className="bg-[#0b172a] border border-slate-800 rounded-xl p-3.5 space-y-1">
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{vc.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed pl-5">{vc.desc}</p>
                  </div>
                ))}
              </div>
              <div className="bg-blue-950/40 border border-blue-500/50 p-2.5 rounded-lg text-xs font-mono text-cyan-300 font-bold text-center">
                {currentSlide.serverBadge}
              </div>
            </div>
          )}
        </div>

        {/* Slide Footer with Pagination */}
        <div className="border-t border-slate-800 pt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400">
          <div>RDSO IRS-T-12-2024 • Ministry of Railways • Indian Railways ITMS</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentSlideIdx(prev => Math.max(0, prev - 1))}
              disabled={currentSlideIdx === 0}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-white font-bold">{currentSlideIdx + 1} / {SLIDES_CONTENT.length}</span>
            <button
              onClick={() => setCurrentSlideIdx(prev => Math.min(SLIDES_CONTENT.length - 1, prev + 1))}
              disabled={currentSlideIdx === SLIDES_CONTENT.length - 1}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide Thumbnails Tray */}
      <div className="flex items-center gap-2 overflow-x-auto p-1 scrollbar-thin">
        {SLIDES_CONTENT.map((sl, idx) => (
          <button
            key={sl.id}
            onClick={() => setCurrentSlideIdx(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all border ${
              currentSlideIdx === idx
                ? 'bg-blue-600 text-white border-blue-400 font-bold shadow'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            Slide {sl.id}: {sl.title.slice(0, 18)}...
          </button>
        ))}
      </div>
    </div>
  );
}
