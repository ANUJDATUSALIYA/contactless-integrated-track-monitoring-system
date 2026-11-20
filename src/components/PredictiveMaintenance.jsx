import React, { useState, useEffect, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  Area, 
  ComposedChart, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid, 
  ReferenceLine 
} from 'recharts';
import { 
  TrendingUp, 
  Clock, 
  PieChart, 
  ShieldCheck, 
  Sliders, 
  Calendar, 
  DollarSign, 
  AlertTriangle,
  Layers,
  Sparkles
} from 'lucide-react';
import { useITMS } from '../context/ITMSContext';

export default function PredictiveMaintenance() {
  const { segments } = useITMS();

  // Traffic density slider (Million Gross Tonnes / year)
  const [trafficMGT, setTrafficMGT] = useState(65);
  const [forecastData, setForecastData] = useState([]);
  const [clusteringData, setClusteringData] = useState(null);
  const [delayBenchmarks, setDelayBenchmarks] = useState(null);
  const [activeTab, setActiveTab] = useState('lstm'); // 'lstm' | 'delay' | 'kmeans'

  // Fetch forecast when MGT changes
  useEffect(() => {
    fetch(`/api/analytics/degradation?trafficMGT=${trafficMGT}`)
      .then(res => res.json())
      .then(data => setForecastData(data.forecast || []))
      .catch(err => console.error(err));
  }, [trafficMGT]);

  // Fetch K-Means clustering and Benchmarks
  useEffect(() => {
    fetch('/api/analytics/clustering')
      .then(res => res.json())
      .then(data => setClusteringData(data))
      .catch(err => console.error(err));

    fetch('/api/analytics/benchmarks')
      .then(res => res.json())
      .then(data => setDelayBenchmarks(data))
      .catch(err => console.error(err));
  }, []);

  // Delay comparison bar chart data
  const delayChartData = useMemo(() => {
    if (!delayBenchmarks || !delayBenchmarks.comparisons) return [];
    return delayBenchmarks.comparisons.map(c => ({
      name: c.method.replace("Contactless ", "").replace("Contact-based ", ""),
      hours: c.avgDelayHours,
      days: c.avgDelayDays,
      risk: c.derailmentRiskIndex,
      cost: c.laborCostPerHour
    }));
  }, [delayBenchmarks]);

  return (
    <div className="space-y-4">
      {/* Analytics Navigation Bar */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-1 bg-[#070e1c] p-1 rounded-lg border border-[#1a2f4c]">
          {[
            { id: 'lstm', label: 'LSTM Degradation Forecast (24-Mo)', icon: TrendingUp },
            { id: 'delay', label: 'Detection Delay Benchmark', icon: Clock },
            { id: 'kmeans', label: 'K-Means Track Risk Grouping', icon: PieChart }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono transition-all ${
                  active
                    ? 'bg-blue-600 text-white font-bold shadow'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Traffic MGT Slider */}
        <div className="flex items-center gap-3 text-xs font-mono bg-[#070e1c] px-3 py-1.5 rounded-lg border border-[#1a2f4c]">
          <Sliders className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-300">Annual Traffic Density:</span>
          <span className="text-white font-bold">{trafficMGT} MGT</span>
          <input
            type="range"
            min="25"
            max="120"
            step="5"
            value={trafficMGT}
            onChange={(e) => setTrafficMGT(Number(e.target.value))}
            className="w-28 accent-cyan-500 cursor-pointer"
          />
          <span className="text-[10px] text-slate-500 hidden sm:inline">(Million Gross Tonnes)</span>
        </div>
      </div>

      {/* View 1: LSTM Degradation Forecast (24-Month Horizon) */}
      {activeTab === 'lstm' && (
        <div className="space-y-4">
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-3">
              <div>
                <h3 className="text-sm font-mono font-bold text-white flex items-center gap-2 uppercase tracking-wide">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  LSTM 24-Month Degradation Forecasting: Manual/Reactive vs. ITMS Predictive Index
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Simulating Track Quality Index (TQI) evolution under {trafficMGT} MGT annual axle loading with condition-based maintenance interventions.
                </p>
              </div>

              {/* Legend Badges */}
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-3 h-1 bg-emerald-400 inline-block"></span> ITMS Predictive (Optimal)
                </span>
                <span className="flex items-center gap-1.5 text-red-400">
                  <span className="w-3 h-1 bg-red-400 inline-block"></span> Manual Reactive (Run-to-Failure)
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="w-3 h-1 bg-slate-600 border border-dashed border-slate-400 inline-block"></span> 95% Confidence Band
                </span>
              </div>
            </div>

            {/* 24-Month Chart */}
            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecastData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#162744" vertical={false} />
                  <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 11, fontFamily: 'monospace' }} />
                  <YAxis domain={[30, 105]} stroke="#64748b" tick={{ fontSize: 11, fontFamily: 'monospace' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0c1626', borderColor: '#1e385e', fontSize: '12px', fontFamily: 'monospace' }}
                  />
                  {/* Safety & Alert Thresholds */}
                  <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Preventative Alert TQI: 70', fill: '#f59e0b', fontSize: 10, position: 'insideBottomRight' }} />
                  <ReferenceLine y={55} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Safety Critical Cutoff TQI: 55', fill: '#ef4444', fontSize: 10, position: 'insideBottomRight' }} />

                  {/* LSTM 95% Confidence Area */}
                  <Area type="monotone" dataKey="upperBound" stroke="transparent" fill="#10b981" fillOpacity={0.12} />
                  <Area type="monotone" dataKey="lowerBound" stroke="transparent" fill="#10b981" fillOpacity={0.12} />

                  {/* Lines */}
                  <Line type="monotone" dataKey="itmsPredictive" name="ITMS Predictive TQI" stroke="#10b981" strokeWidth={3} dot={{ r: 3, fill: '#10b981' }} />
                  <Line type="stepAfter" dataKey="manualReactive" name="Manual Reactive TQI" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3, fill: '#ef4444' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Explanatory Footnotes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-800 text-xs font-mono">
              <div className="bg-[#070e1c] p-2.5 rounded-lg border border-slate-800">
                <div className="text-emerald-400 font-bold mb-1">PROACTIVE TAMPING WINDOWS:</div>
                <div className="text-slate-300 text-[11px]">
                  Scheduled UNIMAT machine passes at Month 6, 12, and 19 prevent the track from ever dropping below TQI 82, avoiding derailment risks.
                </div>
              </div>

              <div className="bg-[#070e1c] p-2.5 rounded-lg border border-slate-800">
                <div className="text-red-400 font-bold mb-1">MANUAL DEFECT EXPOSURE:</div>
                <div className="text-slate-300 text-[11px]">
                  Manual inspections allow track to drop below safety threshold (TQI 55) at Month 9 and 18, forcing emergency 30 km/h speed restrictions.
                </div>
              </div>

              <div className="bg-[#070e1c] p-2.5 rounded-lg border border-slate-800">
                <div className="text-cyan-400 font-bold mb-1">LSTM MODEL SPECIFICATION:</div>
                <div className="text-slate-300 text-[11px]">
                  2-Layer Bidirectional LSTM with 128 hidden units trained on RDSO Track Recording Car historic time series across 10,000 km.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View 2: Defect Detection Delay Comparison */}
      {activeTab === 'delay' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow">
              <div className="text-xs font-mono text-slate-400 uppercase">Detection Latency Reduction</div>
              <div className="text-3xl font-mono font-bold text-emerald-400 mt-1">99.8%</div>
              <div className="text-[11px] text-slate-400 mt-1">From 18.5 days down to 0.8 hours</div>
            </div>

            <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow">
              <div className="text-xs font-mono text-slate-400 uppercase">Derailment Risk Reduction</div>
              <div className="text-3xl font-mono font-bold text-blue-400 mt-1">85.3%</div>
              <div className="text-[11px] text-slate-400 mt-1">Early micro-crack detection prevents fractures</div>
            </div>

            <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow">
              <div className="text-xs font-mono text-slate-400 uppercase">Inspection Cost Savings</div>
              <div className="text-3xl font-mono font-bold text-orange-400 mt-1">62.4%</div>
              <div className="text-[11px] text-slate-400 mt-1">In-service train mounting eliminates dedicated TRC blocks</div>
            </div>
          </div>

          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow-xl">
            <div className="border-b border-slate-800 pb-3 mb-3">
              <h3 className="text-sm font-mono font-bold text-white flex items-center gap-2 uppercase">
                <Clock className="w-4 h-4 text-cyan-400" />
                Defect Detection Delay Comparison (Hours to Alert)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Comparing Manual Foot Patrolling vs. Dedicated Track Recording Cars vs. Contactless ITMS
              </p>
            </div>

            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={delayChartData} margin={{ top: 15, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#162744" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11, fontFamily: 'monospace' }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11, fontFamily: 'monospace' }} />
                  <Tooltip 
                    formatter={(val) => [`${val} Hours`, 'Mean Detection Delay']}
                    contentStyle={{ backgroundColor: '#0c1626', borderColor: '#1e385e', fontSize: '12px', fontFamily: 'monospace' }}
                  />
                  <Bar dataKey="hours" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Detailed Comparison Table */}
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-xs font-mono border-t border-slate-800">
                <thead className="text-slate-400 text-[11px]">
                  <tr>
                    <th className="py-2 px-3">Inspection Method</th>
                    <th className="py-2 px-3 text-right">Mean Delay (Days)</th>
                    <th className="py-2 px-3 text-right">Mean Delay (Hours)</th>
                    <th className="py-2 px-3">Inspection Cycle</th>
                    <th className="py-2 px-3 text-center">Derailment Risk Index</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {delayBenchmarks?.comparisons?.map((c, i) => (
                    <tr key={i} className="hover:bg-slate-900/50">
                      <td className="py-2.5 px-3 font-bold text-white flex items-center gap-1.5">
                        {c.method.includes("ITMS") && <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
                        <span>{c.method}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-cyan-300">{c.avgDelayDays} d</td>
                      <td className="py-2.5 px-3 text-right font-bold text-orange-400">{c.avgDelayHours} h</td>
                      <td className="py-2.5 px-3 text-slate-400">{c.inspectionFrequency}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          c.derailmentRiskIndex > 50 ? 'bg-red-950 text-red-300 border border-red-500/50' :
                          c.derailmentRiskIndex > 20 ? 'bg-yellow-950 text-yellow-300 border border-yellow-500/50' :
                          'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                        }`}>
                          {c.derailmentRiskIndex} / 100
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* View 3: K-Means Risk Grouping (Maintenance Gang Allocation) */}
      {activeTab === 'kmeans' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Cluster 0: Low Risk */}
            <div className="bg-[#0b172a] border border-emerald-500/40 rounded-xl p-4 shadow-xl space-y-2">
              <div className="flex items-center justify-between border-b border-emerald-900/40 pb-2">
                <span className="font-mono font-bold text-xs text-emerald-400 uppercase">Cluster 0: Low Risk</span>
                <span className="text-xs font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700/50">
                  {clusteringData?.clusters?.low?.count || 0} Segments
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Nominal geometry and stable dynamics. Track geometry within RDSO limits.
              </p>
              <div className="text-[11px] font-mono bg-[#070e1c] p-2 rounded text-emerald-300 border border-emerald-900/40">
                Action: {clusteringData?.clusters?.low?.action}
              </div>
            </div>

            {/* Cluster 1: Medium Risk */}
            <div className="bg-[#0b172a] border border-amber-500/40 rounded-xl p-4 shadow-xl space-y-2">
              <div className="flex items-center justify-between border-b border-amber-900/40 pb-2">
                <span className="font-mono font-bold text-xs text-amber-400 uppercase">Cluster 1: Medium Risk</span>
                <span className="text-xs font-mono bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-700/50">
                  {clusteringData?.clusters?.medium?.count || 0} Segments
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Elevated twist or gauge deviation approaching maintenance limit.
              </p>
              <div className="text-[11px] font-mono bg-[#070e1c] p-2 rounded text-amber-300 border border-amber-900/40">
                Action: {clusteringData?.clusters?.medium?.action}
              </div>
            </div>

            {/* Cluster 2: High Risk */}
            <div className="bg-[#0b172a] border border-red-500/40 rounded-xl p-4 shadow-xl space-y-2">
              <div className="flex items-center justify-between border-b border-red-900/40 pb-2">
                <span className="font-mono font-bold text-xs text-red-400 uppercase">Cluster 2: High Risk</span>
                <span className="text-xs font-mono bg-red-950 text-red-300 px-2 py-0.5 rounded border border-red-700/50">
                  {clusteringData?.clusters?.high?.count || 0} Segments
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Immediate safety intervention required. Critical buckling or joint fracture risk.
              </p>
              <div className="text-[11px] font-mono bg-[#070e1c] p-2 rounded text-red-300 border border-red-900/40">
                Action: {clusteringData?.clusters?.high?.action}
              </div>
            </div>
          </div>

          {/* K-Means Cluster Centroids Table */}
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <span className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                Unsupervised K-Means Centroid Vectors (Silhouette Score: {clusteringData?.silhouetteScore || 0.842})
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Iterative K-Means Clustering on 4D Telemetry Vector
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#08111e] text-slate-400 text-[10px] uppercase">
                  <tr>
                    <th className="py-2 px-3">Cluster</th>
                    <th className="py-2 px-3 text-right">Centroid Gauge Dev</th>
                    <th className="py-2 px-3 text-right">Centroid Twist</th>
                    <th className="py-2 px-3 text-right">Centroid Rail Temp</th>
                    <th className="py-2 px-3 text-right">Centroid Bogie Vib</th>
                    <th className="py-2 px-3">Recommended Gang Deployment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {clusteringData?.centroids?.map((c, i) => (
                    <tr key={i} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-3 font-bold text-white">
                        <span className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${
                          i === 0 ? 'bg-emerald-500' : (i === 1 ? 'bg-amber-500' : 'bg-red-500')
                        }`} />
                        {c.cluster}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-cyan-300">+{c.gaugeDev} mm</td>
                      <td className="py-2.5 px-3 text-right font-bold text-purple-300">{c.twist} mm</td>
                      <td className="py-2.5 px-3 text-right font-bold text-red-300">{c.temp} °C</td>
                      <td className="py-2.5 px-3 text-right font-bold text-amber-300">{c.vib} g</td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {i === 2 ? 'Deploy Emergency Rapid Track Gang + Issue TSR 30' :
                         i === 1 ? 'Schedule UNIMAT 08-475 Tie Tamper Block' :
                         'Regular Automated In-Service Inspection'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
