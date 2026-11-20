import React from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceLine, 
  CartesianGrid 
} from 'recharts';
import { useITMS } from '../context/ITMSContext';
import TelemetryStrip from './TelemetryStrip';
import TrackMap from './TrackMap';
import SimulationControls from './SimulationControls';
import { Activity, ShieldAlert, Cpu, Radio, Sparkles } from 'lucide-react';

export default function LiveInspectionView() {
  const { history, telemetry, activeAnomaly } = useITMS();

  return (
    <div className="space-y-4">
      {/* Simulation Control Toolbar */}
      <SimulationControls />

      {/* 5-Card Real-Time Telemetry Strip */}
      <TelemetryStrip />

      {/* Center Grid: GIS Track Map (left 7 cols) & Live Strip-Chart Waveforms (right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Leaflet Track Map */}
        <div className="lg:col-span-7">
          <TrackMap />
        </div>

        {/* Live Oscilloscope Strip-Charts */}
        <div className="lg:col-span-5 space-y-4 flex flex-col justify-between">
          {/* Chart 1: Gauge & Twist Dynamic Profile */}
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3.5 shadow-xl flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5 uppercase">
                <Activity className="w-3.5 h-3.5 text-blue-400" />
                Dynamic Track Geometry Stream (mm)
              </span>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-blue-400">
                  <span className="w-2 h-0.5 bg-blue-400 inline-block"></span> Gauge Dev
                </span>
                <span className="flex items-center gap-1 text-purple-400">
                  <span className="w-2 h-0.5 bg-purple-400 inline-block"></span> Twist
                </span>
              </div>
            </div>

            <div className="h-[175px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#162744" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                  <YAxis domain={[0, 12]} stroke="#475569" tick={{ fontSize: 9 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f1d33', borderColor: '#1e385e', fontSize: '11px', fontFamily: 'monospace' }}
                  />
                  {/* Critical Threshold Lines */}
                  <ReferenceLine y={7.0} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Gauge Crit', fill: '#ef4444', fontSize: 9, position: 'right' }} />
                  <ReferenceLine y={9.0} stroke="#f97316" strokeDasharray="3 3" label={{ value: 'Twist Crit', fill: '#f97316', fontSize: 9, position: 'right' }} />
                  <Line type="monotone" dataKey="gaugeDev" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="twist" stroke="#a855f7" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Rail Temperature & Vibration Shock Profile */}
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3.5 shadow-xl flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-white flex items-center gap-1.5 uppercase">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                Thermal Buckling & Bogie Vibration Stream
              </span>
              <div className="flex items-center gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1 text-red-400">
                  <span className="w-2 h-0.5 bg-red-400 inline-block"></span> Temp (°C)
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <span className="w-2 h-0.5 bg-amber-400 inline-block"></span> Vib (g RMS)
                </span>
              </div>
            </div>

            <div className="h-[175px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#162744" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                  <YAxis domain={[0, 65]} stroke="#475569" tick={{ fontSize: 9 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f1d33', borderColor: '#1e385e', fontSize: '11px', fontFamily: 'monospace' }}
                  />
                  {/* Buckling Hazard Reference */}
                  <ReferenceLine y={55.0} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Buckling 55°C', fill: '#ef4444', fontSize: 9, position: 'right' }} />
                  <Line type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={2} dot={false} isAnimationActive={false} />
                  {/* Vibration scaled for visual overlap x40 so 1.0g = 40 */}
                  <Line type="monotone" dataKey={(d) => d.vib * 35} name="Vibration (x35 scale)" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
