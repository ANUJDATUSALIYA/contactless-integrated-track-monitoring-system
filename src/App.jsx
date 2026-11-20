import React from 'react';
import { ITMSProvider, useITMS } from './context/ITMSContext';
import Navbar from './components/Navbar';
import LiveInspectionView from './components/LiveInspectionView';
import SensorFusionModule from './components/SensorFusionModule';
import RandomForestPanel from './components/RandomForestPanel';
import PredictiveMaintenance from './components/PredictiveMaintenance';
import WorkOrdersPortal from './components/WorkOrdersPortal';
import PresentationViewer from './components/PresentationViewer';
import { Train, ShieldCheck, Database, Radio } from 'lucide-react';

function DashboardContent() {
  const { activeTab } = useITMS();

  return (
    <div className="min-h-screen flex flex-col bg-[#070d18] text-slate-100">
      {/* Official Top Navigation */}
      <Navbar />

      {/* Main Tab Content */}
      <main className="flex-1 max-w-[1700px] w-full mx-auto p-4 sm:p-5">
        {activeTab === 'telemetry' && <LiveInspectionView />}
        {activeTab === 'vision' && <SensorFusionModule />}
        {activeTab === 'randomforest' && <RandomForestPanel />}
        {activeTab === 'predictive' && <PredictiveMaintenance />}
        {activeTab === 'workorders' && <WorkOrdersPortal />}
        {activeTab === 'presentation' && <PresentationViewer />}
      </main>

      {/* Industrial Footer */}
      <footer className="border-t border-[#13243c] bg-[#091220] py-3 px-4 text-xs font-mono text-slate-400 mt-auto">
        <div className="max-w-[1700px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Train className="w-3.5 h-3.5 text-orange-400" />
              <span className="font-semibold text-white">Contactless ITMS Core</span>
            </div>
            <span>•</span>
            <span>Indian Railways Permanent Way Manual (IRPWM) 2020 Compliant</span>
            <span>•</span>
            <span className="text-cyan-400">RDSO Specification TM/HM/ITMS-01</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Edge AI YOLO & Random Forest Online
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-300">CRIS New Delhi Datacenter: Connected</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ITMSProvider>
      <DashboardContent />
    </ITMSProvider>
  );
}
