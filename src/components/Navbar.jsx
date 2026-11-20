import React from 'react';
import { 
  Train, 
  Activity, 
  Eye, 
  Binary, 
  LineChart, 
  ClipboardList, 
  Volume2, 
  VolumeX, 
  Radio, 
  AlertTriangle,
  Zap,
  Gauge,
  Presentation,
  Download
} from 'lucide-react';
import { useITMS } from '../context/ITMSContext';

export default function Navbar() {
  const { 
    activeTab, 
    setActiveTab, 
    telemetry, 
    wsConnected, 
    soundEnabled, 
    toggleSound, 
    workOrders,
    activeAnomaly 
  } = useITMS();

  const openTicketsCount = workOrders.filter(w => w.status === 'Open').length;
  const isCritical = telemetry.classification === 'Critical' || activeAnomaly !== null;

  return (
    <header className="border-b border-[#1e3352] bg-[#0c1626]/90 backdrop-blur-md sticky top-0 z-50">
      {/* Top emergency ribbon if critical */}
      {isCritical && (
        <div className="bg-red-950/80 border-b border-red-600/60 px-4 py-1.5 flex items-center justify-between text-xs font-mono text-red-200 animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span className="font-bold tracking-wider uppercase text-red-300">
              SAFETY INTERVENTION REQUIRED:
            </span>
            <span>{telemetry.ruleTriggered}</span>
          </div>
          <span className="bg-red-600/30 text-red-300 px-2 py-0.5 rounded border border-red-500/50 uppercase font-semibold">
            TSR 30 KM/H RECOMMENDED
          </span>
        </div>
      )}

      {/* Main Top Header */}
      <div className="max-w-[1700px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Indian Railways RDSO Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-blue-700 via-blue-900 to-indigo-950 border border-blue-400/30 flex items-center justify-center shadow-lg shadow-blue-950/50">
            <Train className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono tracking-widest text-orange-400 font-bold uppercase">
                RDSO • INDIAN RAILWAYS
              </span>
              <span className="text-[10px] bg-blue-900/60 text-blue-300 px-1.5 py-0.2 rounded border border-blue-700/40">
                CRIS ITMS v2.4
              </span>
            </div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              Contactless Integrated Track Monitoring System
            </h1>
          </div>
        </div>

        {/* Center: Live Diagnostic Train Badge */}
        <div className="hidden lg:flex items-center gap-4 bg-[#0a1220] border border-[#1b3150] rounded-lg px-3.5 py-1.5 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </div>
            <span className="text-slate-400">In-Service Host:</span>
            <span className="text-emerald-400 font-semibold">{telemetry.trainId}</span>
          </div>

          <div className="h-3 w-px bg-slate-700" />

          <div className="flex items-center gap-1.5 text-slate-300">
            <Gauge className="w-3.5 h-3.5 text-orange-400" />
            <span>{telemetry.speedKmH} km/h</span>
          </div>

          <div className="h-3 w-px bg-slate-700" />

          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="text-slate-400">Post:</span>
            <span className="text-cyan-300 font-medium">{telemetry.kmPost}</span>
          </div>
        </div>

        {/* Right: PPT Download, Sound Toggle, WS Status & Quick Metrics */}
        <div className="flex items-center gap-2.5">
          {/* Download PPT Presentation */}
          <a
            href="/api/download/presentation"
            download="Contactless_ITMS_Indian_Railways_Presentation.pptx"
            title="Download Executive PowerPoint Presentation (.PPTX)"
            className="px-2.5 py-1.5 rounded-lg border border-orange-500/40 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 text-xs font-mono font-semibold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Presentation className="w-4 h-4 text-orange-400" />
            <span className="hidden sm:inline">PPT Presentation (.pptx)</span>
          </a>

          {/* Sound Alert Toggle */}
          <button
            onClick={toggleSound}
            title={soundEnabled ? "Audio Alarms Enabled" : "Audio Alarms Muted"}
            className={`p-2 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-colors ${
              soundEnabled 
                ? 'bg-orange-500/10 border-orange-500/40 text-orange-400 hover:bg-orange-500/20' 
                : 'bg-[#101c30] border-[#1e3656] text-slate-400 hover:text-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-orange-400" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabled ? "ALARM ON" : "MUTED"}</span>
          </button>

          {/* WebSocket Status */}
          <div className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 ${
            wsConnected
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-950/40 border-amber-500/40 text-amber-300 animate-pulse'
          }`}>
            <Radio className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{wsConnected ? "STREAM LIVE" : "CONNECTING..."}</span>
          </div>
        </div>
      </div>

      {/* Navigation Bar / Tabs */}
      <nav className="max-w-[1700px] mx-auto px-4 flex items-center gap-1 overflow-x-auto scrollbar-none border-t border-[#13243c]">
        {[
          { id: 'telemetry', label: 'Live Telemetry & GIS Map', icon: Activity },
          { id: 'vision', label: 'Sensor Fusion & CV Detection', icon: Eye },
          { id: 'randomforest', label: 'Random Forest Classifier (Table I)', icon: Binary },
          { id: 'predictive', label: 'LSTM Degradation & Analytics', icon: LineChart },
          { id: 'workorders', label: 'Work Orders & Engineer Portal', icon: ClipboardList, badge: openTicketsCount },
          { id: 'presentation', label: 'Executive Slide Deck (12 Slides)', icon: Presentation },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                isActive
                  ? 'border-orange-500 text-orange-400 bg-orange-500/10'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-orange-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="ml-1 bg-red-500/30 text-red-300 border border-red-500/50 text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
