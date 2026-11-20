import React from 'react';
import { 
  Play, 
  Pause, 
  FastForward, 
  Flame, 
  Wrench, 
  Zap, 
  RotateCcw, 
  Compass, 
  Maximize2,
  AlertCircle
} from 'lucide-react';
import { useITMS } from '../context/ITMSContext';

export default function SimulationControls() {
  const { 
    isPaused, 
    speedMultiplier, 
    togglePause, 
    changeSpeedMultiplier, 
    corridors, 
    activeCorridorId, 
    changeCorridor, 
    injectAnomaly, 
    activeAnomaly, 
    anomalyNotification 
  } = useITMS();

  return (
    <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Simulation State & Speed Multiplier */}
        <div className="flex items-center gap-2">
          <button
            onClick={togglePause}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
              isPaused
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-amber-600 hover:bg-amber-500 text-white'
            }`}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5 fill-current" />}
            <span>{isPaused ? "RESUME" : "PAUSE SIM"}</span>
          </button>

          {/* Speed Multipliers */}
          <div className="flex items-center bg-[#070e1c] p-0.5 rounded-lg border border-[#1a2f4c]">
            {[1, 2, 5].map((mult) => (
              <button
                key={mult}
                onClick={() => changeSpeedMultiplier(mult)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                  speedMultiplier === mult
                    ? 'bg-blue-600 text-white font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mult}x
              </button>
            ))}
          </div>

          {/* Corridor Selector */}
          <div className="flex items-center gap-1.5 text-xs">
            <Compass className="w-4 h-4 text-cyan-400 shrink-0 hidden sm:block" />
            <select
              value={activeCorridorId}
              onChange={(e) => changeCorridor(e.target.value)}
              className="bg-[#070e1c] border border-[#1a2f4c] text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-500 font-sans"
            >
              {corridors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Anomaly Injection Triggers */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider hidden md:inline">
            Anomaly Injector:
          </span>

          <button
            onClick={() => injectAnomaly('buckling')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all ${
              activeAnomaly === 'buckling'
                ? 'bg-red-600 text-white border-red-400 shadow-lg shadow-red-900/50'
                : 'bg-red-950/30 text-red-300 border-red-800/40 hover:bg-red-900/40'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-red-400" />
            <span>Buckling Heat (&gt;55°C)</span>
          </button>

          <button
            onClick={() => injectAnomaly('fastener')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all ${
              activeAnomaly === 'fastener'
                ? 'bg-amber-600 text-white border-amber-400 shadow-lg shadow-amber-900/50'
                : 'bg-amber-950/30 text-amber-300 border-amber-800/40 hover:bg-amber-900/40'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 text-amber-400" />
            <span>ERC Clip Loss</span>
          </button>

          <button
            onClick={() => injectAnomaly('joint_dip')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all ${
              activeAnomaly === 'joint_dip'
                ? 'bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-900/50'
                : 'bg-purple-950/30 text-purple-300 border-purple-800/40 hover:bg-purple-900/40'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span>Joint Shock (&gt;1.3g)</span>
          </button>

          <button
            onClick={() => injectAnomaly('gauge_spread')}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all ${
              activeAnomaly === 'gauge_spread'
                ? 'bg-orange-600 text-white border-orange-400 shadow-lg shadow-orange-900/50'
                : 'bg-orange-950/30 text-orange-300 border-orange-800/40 hover:bg-orange-900/40'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5 text-orange-400" />
            <span>Gauge Spread</span>
          </button>

          {activeAnomaly && (
            <button
              onClick={() => injectAnomaly('reset')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 text-xs font-mono flex items-center gap-1"
              title="Reset to nominal conditions"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Anomaly Notification Pill */}
      {anomalyNotification && (
        <div className="mt-2.5 bg-red-950/70 border border-red-500/50 rounded-lg p-2 flex items-center gap-2 text-xs font-mono text-red-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 animate-bounce" />
          <span className="font-semibold text-red-300">LIVE ANOMALY INJECTION ACTIVE:</span>
          <span>{anomalyNotification}</span>
        </div>
      )}
    </div>
  );
}
