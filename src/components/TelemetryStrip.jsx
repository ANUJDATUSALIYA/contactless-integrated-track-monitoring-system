import React from 'react';
import { 
  Ruler, 
  Rotate3D, 
  Thermometer, 
  Activity, 
  ShieldCheck, 
  AlertTriangle, 
  Flame, 
  Info 
} from 'lucide-react';
import { useITMS } from '../context/ITMSContext';

export default function TelemetryStrip() {
  const { telemetry } = useITMS();

  // Color mapping based on status
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Normal':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          dot: 'bg-emerald-400',
          border: 'border-emerald-500/30'
        };
      case 'Watch':
        return {
          bg: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
          dot: 'bg-yellow-400',
          border: 'border-yellow-500/30'
        };
      case 'Alert':
        return {
          bg: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
          dot: 'bg-orange-400',
          border: 'border-orange-500/30'
        };
      case 'Critical':
        return {
          bg: 'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse',
          dot: 'bg-red-400',
          border: 'border-red-500'
        };
      default:
        return {
          bg: 'bg-slate-700/20 border-slate-600/30 text-slate-300',
          dot: 'bg-slate-400',
          border: 'border-slate-700'
        };
    }
  };

  const statusStyle = getStatusBadge(telemetry.classification);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {/* 1. Gauge Deviation Card */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-blue-500/50 transition-colors">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Ruler className="w-3.5 h-3.5 text-blue-400" />
            Gauge Deviation
          </span>
          <span className="text-[10px] font-mono bg-blue-950 text-blue-300 px-1.5 py-0.5 rounded border border-blue-800/40">
            BG 1676 mm
          </span>
        </div>

        <div className="my-1 flex items-baseline justify-between">
          <div className="text-3xl font-mono font-bold text-white tracking-tight">
            {telemetry.gaugeDev > 0 ? `+${telemetry.gaugeDev.toFixed(2)}` : telemetry.gaugeDev.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-1">mm</span>
          </div>
          <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
            telemetry.gaugeDev > 7 ? 'text-red-400 border-red-500/50 bg-red-950/40' :
            telemetry.gaugeDev > 5 ? 'text-orange-400 border-orange-500/50 bg-orange-950/40' :
            telemetry.gaugeDev > 3 ? 'text-yellow-400 border-yellow-500/50 bg-yellow-950/40' :
            'text-emerald-400 border-emerald-500/50 bg-emerald-950/40'
          }`}>
            {telemetry.gaugeDev > 7 ? 'CRITICAL' : telemetry.gaugeDev > 5 ? 'ALERT' : telemetry.gaugeDev > 3 ? 'WATCH' : 'NOMINAL'}
          </span>
        </div>

        {/* Progress Bar with RDSO zones */}
        <div className="mt-2">
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
            <div 
              className={`h-full transition-all duration-300 ${
                telemetry.gaugeDev > 7 ? 'bg-red-500' :
                telemetry.gaugeDev > 5 ? 'bg-orange-500' :
                telemetry.gaugeDev > 3 ? 'bg-yellow-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, (telemetry.gaugeDev / 10) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
            <span>0mm</span>
            <span>3mm (W)</span>
            <span>5mm (A)</span>
            <span>&gt;7mm (C)</span>
          </div>
        </div>
      </div>

      {/* 2. Twist Card (mm / 3m) */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-purple-500/50 transition-colors">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Rotate3D className="w-3.5 h-3.5 text-purple-400" />
            Track Twist
          </span>
          <span className="text-[10px] font-mono bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded border border-purple-800/40">
            per 3.0 m
          </span>
        </div>

        <div className="my-1 flex items-baseline justify-between">
          <div className="text-3xl font-mono font-bold text-white tracking-tight">
            {telemetry.twist.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-1">mm</span>
          </div>
          <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
            telemetry.twist > 9 ? 'text-red-400 border-red-500/50 bg-red-950/40' :
            telemetry.twist > 6 ? 'text-orange-400 border-orange-500/50 bg-orange-950/40' :
            telemetry.twist > 4 ? 'text-yellow-400 border-yellow-500/50 bg-yellow-950/40' :
            'text-emerald-400 border-emerald-500/50 bg-emerald-950/40'
          }`}>
            {telemetry.twist > 9 ? 'CRITICAL' : telemetry.twist > 6 ? 'ALERT' : telemetry.twist > 4 ? 'WATCH' : 'NOMINAL'}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-2">
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
            <div 
              className={`h-full transition-all duration-300 ${
                telemetry.twist > 9 ? 'bg-red-500' :
                telemetry.twist > 6 ? 'bg-orange-500' :
                telemetry.twist > 4 ? 'bg-yellow-500' : 'bg-purple-500'
              }`}
              style={{ width: `${Math.min(100, (telemetry.twist / 12) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
            <span>0mm</span>
            <span>4mm (W)</span>
            <span>6mm (A)</span>
            <span>&gt;9mm (C)</span>
          </div>
        </div>
      </div>

      {/* 3. Rail Temperature Card (°C) */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-red-500/50 transition-colors">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5 text-red-400" />
            Rail Temperature
          </span>
          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
            telemetry.temp >= 55 ? 'bg-red-900/60 text-red-300 border-red-500' :
            telemetry.temp >= 50 ? 'bg-orange-950 text-orange-300 border-orange-600' :
            'bg-slate-800 text-slate-300 border-slate-700'
          }`}>
            {telemetry.temp >= 55 ? 'BUCKLING HAZARD' : telemetry.temp >= 50 ? 'THERMAL WATCH' : 'SAFE ZONE'}
          </span>
        </div>

        <div className="my-1 flex items-baseline justify-between">
          <div className="text-3xl font-mono font-bold text-white tracking-tight flex items-baseline">
            {telemetry.temp.toFixed(1)}
            <span className="text-xs font-normal text-slate-400 ml-1">°C</span>
          </div>
          <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Flame className={`w-3.5 h-3.5 ${telemetry.temp >= 50 ? 'text-red-400 animate-pulse' : 'text-slate-500'}`} />
            <span>&Delta;T: +{(telemetry.temp - 38).toFixed(1)}°C</span>
          </div>
        </div>

        {/* Temperature threshold bar */}
        <div className="mt-2">
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
            <div 
              className={`h-full transition-all duration-300 ${
                telemetry.temp >= 55 ? 'bg-red-500' :
                telemetry.temp >= 50 ? 'bg-orange-500' :
                telemetry.temp >= 45 ? 'bg-yellow-500' : 'bg-cyan-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, ((telemetry.temp - 25) / 45) * 100))}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
            <span>25°C</span>
            <span>45°C</span>
            <span>50°C (Alert)</span>
            <span>&gt;55°C (TSR)</span>
          </div>
        </div>
      </div>

      {/* 4. Vibration Acceleration Card (g RMS) */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-amber-500/50 transition-colors">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            Bogie Vibration
          </span>
          <span className="text-[10px] font-mono bg-amber-950 text-amber-300 px-1.5 py-0.5 rounded border border-amber-800/40">
            Axle-Box RMS
          </span>
        </div>

        <div className="my-1 flex items-baseline justify-between">
          <div className="text-3xl font-mono font-bold text-white tracking-tight">
            {telemetry.vib.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-1">g RMS</span>
          </div>
          <span className={`text-xs font-mono px-2 py-0.5 rounded border ${
            telemetry.vib > 1.0 ? 'text-red-400 border-red-500/50 bg-red-950/40' :
            telemetry.vib > 0.8 ? 'text-orange-400 border-orange-500/50 bg-orange-950/40' :
            telemetry.vib > 0.55 ? 'text-yellow-400 border-yellow-500/50 bg-yellow-950/40' :
            'text-emerald-400 border-emerald-500/50 bg-emerald-950/40'
          }`}>
            {telemetry.vib > 1.0 ? 'SHOCK SPIKE' : telemetry.vib > 0.8 ? 'ELEVATED' : 'STABLE'}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-2">
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
            <div 
              className={`h-full transition-all duration-300 ${
                telemetry.vib > 1.0 ? 'bg-red-500' :
                telemetry.vib > 0.8 ? 'bg-orange-500' :
                telemetry.vib > 0.55 ? 'bg-yellow-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, (telemetry.vib / 1.5) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
            <span>0.0g</span>
            <span>0.55g</span>
            <span>0.80g (A)</span>
            <span>&gt;1.0g (C)</span>
          </div>
        </div>
      </div>

      {/* 5. Defect Classification & Sensor Fusion State */}
      <div className={`bg-[#0b172a] border ${statusStyle.border} rounded-xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            AI Classification
          </span>
          <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-800/40">
            Random Forest
          </span>
        </div>

        <div className="my-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`inline-block w-3 h-3 rounded-full ${statusStyle.dot} animate-pulse`} />
            <div className="text-2xl font-mono font-bold tracking-tight text-white uppercase">
              {telemetry.classification}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-mono text-slate-400">Confidence</div>
            <div className="text-sm font-mono font-bold text-cyan-300">
              {(telemetry.confidence * 100).toFixed(1)}%
            </div>
          </div>
        </div>

        <div className="mt-2 text-[11px] font-mono text-slate-300 truncate bg-slate-900/60 px-2 py-1 rounded border border-slate-800">
          {telemetry.ruleTriggered}
        </div>
      </div>
    </div>
  );
}
