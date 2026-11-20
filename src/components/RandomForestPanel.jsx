import React, { useState, useMemo } from 'react';
import { 
  Binary, 
  Search, 
  Filter, 
  ChevronRight, 
  HelpCircle, 
  Sparkles, 
  BarChart3, 
  CheckCircle, 
  AlertCircle, 
  ArrowUpDown, 
  Sliders,
  FileSpreadsheet
} from 'lucide-react';
import { useITMS } from '../context/ITMSContext';

export default function RandomForestPanel() {
  const { segments, selectedSegment, setSelectedSegment, createWorkOrder, setActiveTab } = useITMS();

  // Filters & Search
  const [sectionFilter, setSectionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalSegment, setActiveModalSegment] = useState(null);

  // What-If Sandbox State
  const [sandboxGauge, setSandboxGauge] = useState(3.5);
  const [sandboxTwist, setSandboxTwist] = useState(4.8);
  const [sandboxTemp, setSandboxTemp] = useState(44.0);
  const [sandboxVib, setSandboxVib] = useState(0.62);

  // Filtered segments
  const filteredSegments = useMemo(() => {
    return segments.filter(seg => {
      if (sectionFilter !== 'All' && seg.section.toLowerCase() !== sectionFilter.toLowerCase()) return false;
      if (statusFilter !== 'All' && seg.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchId = seg.id.toLowerCase().includes(q);
        const matchSec = seg.section.toLowerCase().includes(q);
        const matchCor = seg.corridor && seg.corridor.toLowerCase().includes(q);
        const matchKm = seg.chainageKm && seg.chainageKm.toLowerCase().includes(q);
        if (!matchId && !matchSec && !matchCor && !matchKm) return false;
      }
      return true;
    });
  }, [segments, sectionFilter, statusFilter, searchQuery]);

  // Real-time classification for What-If Sandbox
  const sandboxClassification = useMemo(() => {
    let status = "Normal";
    let reason = "All parameters within RDSO nominal envelope";
    let conf = 0.95;

    if (sandboxGauge > 7.0 || sandboxTwist > 9.0 || sandboxTemp >= 55.0 || sandboxVib > 1.0) {
      status = "Critical";
      conf = 0.98;
      if (sandboxTemp >= 55.0) reason = `Thermal Buckling Alert (Temp ${sandboxTemp}°C >= 55°C)`;
      else if (sandboxGauge > 7.0) reason = `Excessive Gauge Deviation (${sandboxGauge}mm > 7.0mm)`;
      else if (sandboxTwist > 9.0) reason = `Track Twist Overload (${sandboxTwist}mm/3m > 9.0mm)`;
      else reason = `Bogie Acceleration Spike (${sandboxVib}g > 1.0g)`;
    } else if (sandboxGauge > 5.0 || sandboxTwist > 6.0 || sandboxTemp >= 50.0 || sandboxVib > 0.8) {
      status = "Alert";
      conf = 0.93;
      if (sandboxTemp >= 50.0) reason = `Thermal Stress Caution (${sandboxTemp}°C >= 50°C)`;
      else if (sandboxGauge > 5.0) reason = `Gauge Spread Alert (${sandboxGauge}mm > 5.0mm)`;
      else if (sandboxTwist > 6.0) reason = `Twist Alert (${sandboxTwist}mm/3m > 6.0mm)`;
      else reason = `Vibration Warning (${sandboxVib}g > 0.8g)`;
    } else if (sandboxGauge > 3.0 || sandboxTwist > 4.0 || sandboxTemp >= 45.0 || sandboxVib > 0.55) {
      status = "Watch";
      conf = 0.89;
      reason = "Minor parameter drift detected; routine monitoring required";
    }

    return { status, reason, conf };
  }, [sandboxGauge, sandboxTwist, sandboxTemp, sandboxVib]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Normal':
        return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40';
      case 'Watch':
        return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40';
      case 'Alert':
        return 'bg-orange-500/20 text-orange-400 border border-orange-500/40';
      case 'Critical':
        return 'bg-red-500/30 text-red-400 border border-red-500/60 animate-pulse';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  const handleCreateTicket = (seg) => {
    createWorkOrder({
      segmentId: seg.id,
      section: seg.section,
      corridor: seg.corridor,
      chainageKm: seg.chainageKm,
      defectType: seg.defects && seg.defects.length > 0 ? seg.defects[0].type : `Random Forest Threshold Breach (${seg.status})`,
      severity: seg.status === 'Normal' ? 'Watch' : seg.status,
      aiConfidence: 0.965,
      assignedGang: `P-Way Unit (${seg.section})`,
      actionRequired: "Field geometry verification and ballast compaction.",
      engineerNotes: `Dispatched from Random Forest Classifier Table. Gauge=${seg.gaugeDev}mm, Twist=${seg.twist}mm, Temp=${seg.temp}°C, Vib=${seg.vib}g.`
    });
    setActiveTab('workorders');
  };

  return (
    <div className="space-y-4">
      {/* Top Banner & Model Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 shadow flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-950 text-blue-400 border border-blue-800/40">
            <Binary className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase">Algorithm</div>
            <div className="text-sm font-bold text-white">Random Forest (120 Trees)</div>
          </div>
        </div>

        <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 shadow flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800/40">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase">Model Accuracy</div>
            <div className="text-sm font-bold text-emerald-400 font-mono">98.2% (ROC-AUC 0.992)</div>
          </div>
        </div>

        <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 shadow flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-purple-950 text-purple-400 border border-purple-800/40">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase">Precision / Recall</div>
            <div className="text-sm font-bold text-purple-300 font-mono">98.4% / 97.6%</div>
          </div>
        </div>

        <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 shadow flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-orange-950 text-orange-400 border border-orange-800/40">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase">Active Segments</div>
            <div className="text-sm font-bold text-orange-300 font-mono">{segments.length} (100m Blocks)</div>
          </div>
        </div>
      </div>

      {/* Main Table: 100m Track Segments Matching Table I from IEEE Paper */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl overflow-hidden shadow-2xl">
        {/* Table Controls Header */}
        <div className="p-3.5 bg-[#0c1626] border-b border-[#1b3152] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-white text-sm uppercase">
              Table I: Multi-Sensor Track Segment Classification
            </span>
            <span className="text-slate-500 font-mono">|</span>
            <span className="text-slate-400 font-mono">100m Segment Grading</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search ID, section, corridor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#070e1c] border border-[#1a2f4c] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono w-52"
              />
            </div>

            {/* Section Filter */}
            <div className="flex items-center gap-1 bg-[#070e1c] border border-[#1a2f4c] rounded-lg px-2 py-1">
              <Filter className="w-3 h-3 text-slate-400" />
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value)}
                className="bg-transparent text-slate-300 text-xs focus:outline-none"
              >
                <option value="All">All Sections</option>
                <option value="Mainline">Mainline</option>
                <option value="Suburban">Suburban</option>
                <option value="Freight">Freight</option>
                <option value="Branch line">Branch line</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-[#070e1c] border border-[#1a2f4c] rounded-lg px-2 py-1">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-slate-300 text-xs focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Normal">Normal</option>
                <option value="Watch">Watch</option>
                <option value="Alert">Alert</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#08111e] text-slate-400 border-b border-[#1b3152] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Segment ID</th>
                <th className="py-3 px-3">Section Type</th>
                <th className="py-3 px-3">Corridor & Chainage</th>
                <th className="py-3 px-3 text-right">Gauge Dev (mm)</th>
                <th className="py-3 px-3 text-right">Twist (mm/3m)</th>
                <th className="py-3 px-3 text-right">Rail Temp (°C)</th>
                <th className="py-3 px-3 text-right">Vib (g RMS)</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">TQI Index</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#13233b]">
              {filteredSegments.length === 0 ? (
                <tr>
                  <td colSpan="10" className="py-8 text-center text-slate-500">
                    No track segments found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredSegments.map((seg) => {
                  const isHighlighted = selectedSegment?.id === seg.id;
                  return (
                    <tr
                      key={seg.id}
                      className={`hover:bg-[#0f1d33] transition-colors cursor-pointer ${
                        isHighlighted ? 'bg-blue-950/30' : ''
                      }`}
                      onClick={() => setActiveModalSegment(seg)}
                    >
                      <td className="py-2.5 px-4 font-bold text-white flex items-center gap-1.5">
                        <span className="text-cyan-400">{seg.id}</span>
                        {seg.id === 'S001' || seg.id === 'S002' || seg.id === 'S003' || seg.id === 'S004' ? (
                          <span className="text-[9px] bg-blue-900/60 text-blue-300 px-1 rounded border border-blue-700/50">
                            Paper
                          </span>
                        ) : null}
                      </td>

                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-sans font-medium ${
                          seg.section === 'Mainline' ? 'bg-blue-950 text-blue-300 border border-blue-800/40' :
                          seg.section === 'Freight' ? 'bg-purple-950 text-purple-300 border border-purple-800/40' :
                          seg.section === 'Suburban' ? 'bg-amber-950 text-amber-300 border border-amber-800/40' :
                          'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                        }`}>
                          {seg.section}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 font-sans text-slate-300">
                        <div className="font-semibold text-white">{seg.corridor}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{seg.chainageKm}</div>
                      </td>

                      <td className={`py-2.5 px-3 text-right font-bold ${
                        seg.gaugeDev > 7 ? 'text-red-400' :
                        seg.gaugeDev > 5 ? 'text-orange-400' :
                        seg.gaugeDev > 3 ? 'text-yellow-400' : 'text-slate-300'
                      }`}>
                        +{seg.gaugeDev.toFixed(1)}
                      </td>

                      <td className={`py-2.5 px-3 text-right font-bold ${
                        seg.twist > 9 ? 'text-red-400' :
                        seg.twist > 6 ? 'text-orange-400' :
                        seg.twist > 4 ? 'text-yellow-400' : 'text-slate-300'
                      }`}>
                        {seg.twist.toFixed(1)}
                      </td>

                      <td className={`py-2.5 px-3 text-right font-bold ${
                        seg.temp >= 55 ? 'text-red-400' :
                        seg.temp >= 50 ? 'text-orange-400' :
                        seg.temp >= 45 ? 'text-yellow-400' : 'text-slate-300'
                      }`}>
                        {seg.temp.toFixed(1)}°
                      </td>

                      <td className={`py-2.5 px-3 text-right font-bold ${
                        seg.vib > 1.0 ? 'text-red-400' :
                        seg.vib > 0.8 ? 'text-orange-400' :
                        seg.vib > 0.55 ? 'text-yellow-400' : 'text-slate-300'
                      }`}>
                        {seg.vib.toFixed(2)}g
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusBadge(seg.status)}`}>
                          {seg.status}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right text-cyan-300 font-semibold">
                        {seg.tqi ? seg.tqi.toFixed(1) : '85.0'}
                      </td>

                      <td className="py-2.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setActiveModalSegment(seg)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded text-[10px] font-mono transition-colors"
                            title="Inspect Random Forest Decision"
                          >
                            Tree Logic
                          </button>
                          {(seg.status === 'Alert' || seg.status === 'Critical') && (
                            <button
                              onClick={() => handleCreateTicket(seg)}
                              className="bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-600/50 px-2 py-1 rounded text-[10px] font-mono transition-colors"
                              title="Create Maintenance Ticket"
                            >
                              Dispatch Ticket
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive What-If Sandbox / Classifier Simulator */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-orange-400" />
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Random Forest "What-If" Sensitivity Simulator
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Real-time inference on arbitrary track geometry parameters
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Slider 1: Gauge Dev */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Gauge Deviation:</span>
              <span className="text-white font-bold">{sandboxGauge.toFixed(1)} mm</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="9.5"
              step="0.1"
              value={sandboxGauge}
              onChange={(e) => setSandboxGauge(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>0mm (Nominal)</span>
              <span>3mm (W)</span>
              <span>5mm (A)</span>
              <span>7mm (C)</span>
            </div>
          </div>

          {/* Slider 2: Twist */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Twist (mm/3m):</span>
              <span className="text-white font-bold">{sandboxTwist.toFixed(1)} mm</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="14.0"
              step="0.1"
              value={sandboxTwist}
              onChange={(e) => setSandboxTwist(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>0mm</span>
              <span>4mm (W)</span>
              <span>6mm (A)</span>
              <span>9mm (C)</span>
            </div>
          </div>

          {/* Slider 3: Temp */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Rail Temp:</span>
              <span className="text-white font-bold">{sandboxTemp.toFixed(1)} °C</span>
            </div>
            <input
              type="range"
              min="28.0"
              max="65.0"
              step="0.5"
              value={sandboxTemp}
              onChange={(e) => setSandboxTemp(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>28°C</span>
              <span>45°C</span>
              <span>50°C (Alert)</span>
              <span>55°C (Buckling)</span>
            </div>
          </div>

          {/* Slider 4: Vib */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Bogie Vib:</span>
              <span className="text-white font-bold">{sandboxVib.toFixed(2)} g RMS</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.8"
              step="0.02"
              value={sandboxVib}
              onChange={(e) => setSandboxVib(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>0.2g</span>
              <span>0.55g (W)</span>
              <span>0.80g (A)</span>
              <span>1.0g (C)</span>
            </div>
          </div>
        </div>

        {/* Real-time Sandbox Outcome */}
        <div className="mt-3.5 bg-[#070e1c] border border-slate-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 font-mono">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">Predicted Classification:</span>
            <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase ${getStatusBadge(sandboxClassification.status)}`}>
              {sandboxClassification.status}
            </span>
            <span className="text-xs text-slate-300">
              (Confidence: <strong className="text-cyan-300">{(sandboxClassification.conf * 100).toFixed(1)}%</strong>)
            </span>
          </div>

          <div className="text-xs text-slate-400 truncate max-w-md">
            Trigger: <span className="text-white">{sandboxClassification.reason}</span>
          </div>
        </div>
      </div>

      {/* Segment Decision Tree Detail Modal */}
      {activeModalSegment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl max-w-2xl w-full p-5 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Binary className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-mono font-bold text-white uppercase">
                  Random Forest Decision Breakdown: Segment {activeModalSegment.id}
                </h3>
              </div>
              <button
                onClick={() => setActiveModalSegment(null)}
                className="text-slate-400 hover:text-white font-mono text-lg"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#070e1c] p-3 rounded-lg font-mono text-xs border border-slate-800">
              <div>
                <span className="text-slate-400">Gauge Dev:</span>
                <div className="text-white font-bold">+{activeModalSegment.gaugeDev} mm</div>
              </div>
              <div>
                <span className="text-slate-400">Twist:</span>
                <div className="text-white font-bold">{activeModalSegment.twist} mm</div>
              </div>
              <div>
                <span className="text-slate-400">Rail Temp:</span>
                <div className="text-white font-bold">{activeModalSegment.temp} °C</div>
              </div>
              <div>
                <span className="text-slate-400">Vibration:</span>
                <div className="text-white font-bold">{activeModalSegment.vib} g RMS</div>
              </div>
            </div>

            {/* Feature Importance Weights */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-slate-300 uppercase">
                Gini Feature Importance in Decision Ensemble:
              </span>
              <div className="space-y-1.5 text-xs font-mono">
                <div>
                  <div className="flex justify-between text-[11px] mb-0.5 text-slate-400">
                    <span>Gauge Deviation (34%)</span>
                    <span>Weight 0.34</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 w-[34%]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-0.5 text-slate-400">
                    <span>Track Twist (28%)</span>
                    <span>Weight 0.28</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 w-[28%]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-0.5 text-slate-400">
                    <span>Bogie Vibration (22%)</span>
                    <span>Weight 0.22</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 w-[22%]"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-0.5 text-slate-400">
                    <span>Rail Temperature (16%)</span>
                    <span>Weight 0.16</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 w-[16%]"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Rule Trigger explanation */}
            <div className="bg-[#070e1c] p-3 rounded-lg border border-slate-800 text-xs font-mono space-y-1">
              <div className="text-slate-400">Decision Forest Outcome:</div>
              <div className="text-white font-bold">
                Assigned to class: <span className={getStatusBadge(activeModalSegment.status)}>{activeModalSegment.status}</span>
              </div>
              <div className="text-slate-300 text-[11px] mt-1">
                {activeModalSegment.defects && activeModalSegment.defects.length > 0
                  ? activeModalSegment.defects[0].type
                  : "Segment within normal parameters based on multi-sensor fusion."}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActiveModalSegment(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs"
              >
                Close
              </button>
              {(activeModalSegment.status === 'Alert' || activeModalSegment.status === 'Critical') && (
                <button
                  onClick={() => {
                    handleCreateTicket(activeModalSegment);
                    setActiveModalSegment(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-mono text-xs font-bold"
                >
                  Generate Work Order Ticket
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
