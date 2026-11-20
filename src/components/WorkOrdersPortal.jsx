import React, { useState, useMemo } from 'react';
import { 
  ClipboardList, 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  AlertTriangle, 
  Clock, 
  ShieldAlert, 
  UserCheck, 
  Wrench, 
  Search, 
  Filter, 
  PlusCircle, 
  ArrowRight,
  Send,
  Calendar,
  Layers,
  History
} from 'lucide-react';
import { useITMS } from '../context/ITMSContext';

export default function WorkOrdersPortal() {
  const { workOrders, updateWorkOrderStatus, overrideWorkOrder, createWorkOrder } = useITMS();

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected work order for Engineer Override Modal
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Engineer Override Form State
  const [overrideAction, setOverrideAction] = useState('CONFIRMED'); // 'CONFIRMED' | 'REJECTED' | 'RECLASSIFIED'
  const [reclassifiedSeverity, setReclassifiedSeverity] = useState('Watch');
  const [engineerName, setEngineerName] = useState('Er. R. Sharma (SSE/P-Way)');
  const [engineerNotes, setEngineerNotes] = useState('');
  const [issueTSR, setIssueTSR] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState(null);

  // New Work Order Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newOrderData, setNewOrderData] = useState({
    segmentId: "S001",
    section: "Mainline",
    corridor: "Delhi - Kanpur Trunk (NR)",
    chainageKm: "KM 142.200",
    defectType: "Fishplate Bolt Looseness",
    severity: "Watch",
    assignedGang: "Section P-Way Gang #2",
    actionRequired: "Torque check fishplate bolts and inspect joint gap.",
    engineerNotes: "Noticed slight joint click sound during cab inspection."
  });

  // Filtered tickets
  const filteredOrders = useMemo(() => {
    return workOrders.filter(w => {
      if (statusFilter !== 'All' && w.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && !w.priority.startsWith(priorityFilter)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchId = w.id.toLowerCase().includes(q);
        const matchType = w.defectType.toLowerCase().includes(q);
        const matchCor = w.corridor && w.corridor.toLowerCase().includes(q);
        const matchGang = w.assignedGang && w.assignedGang.toLowerCase().includes(q);
        if (!matchId && !matchType && !matchCor && !matchGang) return false;
      }
      return true;
    });
  }, [workOrders, statusFilter, priorityFilter, searchQuery]);

  const handleOpenOverrideModal = (ticket) => {
    setSelectedTicket(ticket);
    setOverrideAction('CONFIRMED');
    setReclassifiedSeverity(ticket.severity === 'Critical' ? 'Alert' : 'Watch');
    setEngineerNotes('');
    setIssueTSR(ticket.severity === 'Critical');
  };

  const handleSubmitOverride = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    let finalNotes = engineerNotes || `Engineer action: ${overrideAction}`;
    if (issueTSR) {
      finalNotes += " | [EMERGENCY TSR ISSUED]: Temporary Speed Restriction of 30 km/h notified to Divisional Control Office.";
    }

    const res = await overrideWorkOrder(selectedTicket.id, {
      engineer: engineerName,
      action: overrideAction,
      newSeverity: overrideAction === 'RECLASSIFIED' ? reclassifiedSeverity : selectedTicket.severity,
      notes: finalNotes
    });

    if (res && res.success) {
      setActionSuccessMsg(res.message);
      setTimeout(() => {
        setActionSuccessMsg(null);
        setSelectedTicket(null);
      }, 1800);
    }
  };

  const handleStatusTransition = async (ticketId, nextStatus) => {
    await updateWorkOrderStatus(ticketId, nextStatus, `Status transitioned to ${nextStatus} by Section Engineer.`);
  };

  const handleCreateNewOrder = async (e) => {
    e.preventDefault();
    await createWorkOrder(newOrderData);
    setShowCreateModal(false);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-950 text-blue-300 border-blue-700/50';
      case 'Under Repair':
        return 'bg-amber-950 text-amber-300 border-amber-700/50';
      case 'Verified':
        return 'bg-purple-950 text-purple-300 border-purple-700/50';
      case 'Closed':
        return 'bg-emerald-950 text-emerald-300 border-emerald-700/50';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        {/* Left: Summary Metrics */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-950 text-orange-400 border border-orange-800/40">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
              Maintenance & Remote Supervision Portal
            </h2>
            <p className="text-xs text-slate-400">
              Section Engineer Human-in-the-Loop Override & Active Learning Retraining Feed
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors shadow"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Manual Ticket</span>
          </button>
        </div>
      </div>

      {/* Filter and Status Lifecycle Tabs */}
      <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        {/* Lifecycle Tabs */}
        <div className="flex items-center gap-1 bg-[#070e1c] p-1 rounded-lg border border-[#1a2f4c] text-xs font-mono">
          {[
            { id: 'All', label: 'All Tickets' },
            { id: 'Open', label: 'Open' },
            { id: 'Under Repair', label: 'Under Repair' },
            { id: 'Verified', label: 'Verified' },
            { id: 'Closed', label: 'Closed' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1 rounded transition-colors ${
                statusFilter === tab.id
                  ? 'bg-blue-600 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Priority Filter */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search ticket, defect, gang..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#070e1c] border border-[#1a2f4c] rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 w-52"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-[#070e1c] border border-[#1a2f4c] text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="P1">P1 - Urgent</option>
            <option value="P2">P2 - Elevated</option>
            <option value="P3">P3 - Routine</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="grid grid-cols-1 gap-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl p-8 text-center text-slate-400 font-mono text-xs">
            No work orders match the current filter criteria.
          </div>
        ) : (
          filteredOrders.map(ticket => {
            const isCritical = ticket.severity === 'Critical';
            const hasOverrides = ticket.overrideHistory && ticket.overrideHistory.length > 0;

            return (
              <div 
                key={ticket.id}
                className={`bg-[#0b172a] border rounded-xl p-4 shadow-xl transition-all ${
                  isCritical ? 'border-red-900/60 bg-gradient-to-r from-[#0b172a] to-red-950/20' : 'border-[#1b3152]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-cyan-400">{ticket.id}</span>
                    <span className="text-slate-500 font-mono">|</span>
                    <span className="text-xs font-mono text-slate-300">Segment {ticket.segmentId}</span>
                    <span className="text-slate-500 font-mono">|</span>
                    <span className="text-xs text-slate-400 font-sans">{ticket.corridor}</span>
                    <span className="text-xs text-orange-400 font-mono font-semibold">({ticket.chainageKm})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                      isCritical ? 'bg-red-950 text-red-300 border-red-500' :
                      ticket.severity === 'Alert' ? 'bg-orange-950 text-orange-300 border-orange-500' :
                      'bg-yellow-950 text-yellow-300 border-yellow-500'
                    }`}>
                      {ticket.severity}
                    </span>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${getStatusBadge(ticket.status)}`}>
                      {ticket.status}
                    </span>

                    <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {ticket.priority}
                    </span>
                  </div>
                </div>

                {/* Defect & Action Description */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                  <div className="md:col-span-8 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isCritical ? 'text-red-400' : 'text-amber-400'}`} />
                      <div>
                        <div className="font-bold text-white text-sm">{ticket.defectType}</div>
                        <div className="text-slate-300 text-xs mt-0.5">{ticket.actionRequired}</div>
                      </div>
                    </div>

                    <div className="bg-[#070e1c] p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] text-slate-400 whitespace-pre-line">
                      <strong className="text-slate-300">Log & Telemetry:</strong> {ticket.engineerNotes}
                    </div>

                    {/* Override Audit Trail */}
                    {hasOverrides && (
                      <div className="bg-purple-950/20 border border-purple-900/40 p-2 rounded-lg text-[11px] font-mono space-y-1">
                        <div className="text-purple-300 font-bold flex items-center gap-1">
                          <History className="w-3.5 h-3.5" />
                          <span>Human-in-the-Loop Engineer Override Record:</span>
                        </div>
                        {ticket.overrideHistory.map((h, i) => (
                          <div key={i} className="text-slate-300 pl-4 border-l-2 border-purple-500/40">
                            <strong>{h.action}</strong> by {h.engineer} on {new Date(h.timestamp).toLocaleTimeString()}: {h.notes}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions & Lifecycle Button Panel */}
                  <div className="md:col-span-4 flex flex-col justify-between space-y-2 bg-[#070e1c] p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-mono text-slate-400">
                      <div>Assigned Gang: <strong className="text-white">{ticket.assignedGang}</strong></div>
                      <div>Created: <span className="text-slate-300">{new Date(ticket.createdAt).toLocaleString()}</span></div>
                      <div>AI Confidence: <strong className="text-cyan-300">{(ticket.aiConfidence * 100).toFixed(1)}%</strong></div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-800">
                      {/* Section Engineer Override Button */}
                      <button
                        onClick={() => handleOpenOverrideModal(ticket)}
                        className="w-full bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white py-1.5 px-2.5 rounded font-mono text-xs font-bold flex items-center justify-center gap-1.5 shadow transition-colors"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Engineer Override / Reclassify</span>
                      </button>

                      {/* Status Transition Button */}
                      {ticket.status === 'Open' && (
                        <button
                          onClick={() => handleStatusTransition(ticket.id, 'Under Repair')}
                          className="w-full bg-amber-600/80 hover:bg-amber-600 text-white py-1.5 px-2 rounded font-mono text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          <span>Mark "Under Repair"</span>
                        </button>
                      )}

                      {ticket.status === 'Under Repair' && (
                        <button
                          onClick={() => handleStatusTransition(ticket.id, 'Verified')}
                          className="w-full bg-purple-600/80 hover:bg-purple-600 text-white py-1.5 px-2 rounded font-mono text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Mark "Field Verified"</span>
                        </button>
                      )}

                      {ticket.status === 'Verified' && (
                        <button
                          onClick={() => handleStatusTransition(ticket.id, 'Closed')}
                          className="w-full bg-emerald-600/80 hover:bg-emerald-600 text-white py-1.5 px-2 rounded font-mono text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Close Work Order</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Engineer Override Modal (Human-in-the-Loop Retraining Feed) */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl max-w-xl w-full p-5 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-mono font-bold text-white uppercase">
                  Section Engineer Review & Override: {selectedTicket.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-white font-mono text-lg"
              >
                ✕
              </button>
            </div>

            <div className="bg-[#070e1c] p-3 rounded-lg border border-slate-800 text-xs font-mono space-y-1">
              <div>Defect: <strong className="text-white">{selectedTicket.defectType}</strong></div>
              <div>Current AI Severity: <strong className="text-orange-400">{selectedTicket.severity}</strong> (Confidence: {(selectedTicket.aiConfidence * 100).toFixed(1)}%)</div>
              <div>Location: {selectedTicket.corridor} • {selectedTicket.chainageKm}</div>
            </div>

            <form onSubmit={handleSubmitOverride} className="space-y-3 text-xs font-mono">
              {/* Engineer Identity */}
              <div>
                <label className="block text-slate-400 mb-1">Inspecting Section Engineer (SSE / ADEN):</label>
                <input
                  type="text"
                  value={engineerName}
                  onChange={(e) => setEngineerName(e.target.value)}
                  className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              {/* Action Selection */}
              <div>
                <label className="block text-slate-400 mb-1">Human Decision Action:</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setOverrideAction('CONFIRMED')}
                    className={`p-2 rounded border text-center transition-all ${
                      overrideAction === 'CONFIRMED'
                        ? 'bg-emerald-600 text-white border-emerald-500 font-bold'
                        : 'bg-[#070e1c] text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Confirm Defect
                  </button>

                  <button
                    type="button"
                    onClick={() => setOverrideAction('RECLASSIFIED')}
                    className={`p-2 rounded border text-center transition-all ${
                      overrideAction === 'RECLASSIFIED'
                        ? 'bg-amber-600 text-white border-amber-500 font-bold'
                        : 'bg-[#070e1c] text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Reclassify
                  </button>

                  <button
                    type="button"
                    onClick={() => setOverrideAction('REJECTED')}
                    className={`p-2 rounded border text-center transition-all ${
                      overrideAction === 'REJECTED'
                        ? 'bg-red-600 text-white border-red-500 font-bold'
                        : 'bg-[#070e1c] text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Reject (False +)
                  </button>
                </div>
              </div>

              {/* Reclassify severity selector if reclassifying */}
              {overrideAction === 'RECLASSIFIED' && (
                <div>
                  <label className="block text-slate-400 mb-1">New Severity Level:</label>
                  <select
                    value={reclassifiedSeverity}
                    onChange={(e) => setReclassifiedSeverity(e.target.value)}
                    className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white focus:outline-none"
                  >
                    <option value="Critical">Critical (Immediate Block)</option>
                    <option value="Alert">Alert (Within 24 Hours)</option>
                    <option value="Watch">Watch (Next Scheduled Patrol)</option>
                  </select>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-slate-400 mb-1">Engineer Justification / Inspection Notes:</label>
                <textarea
                  rows="3"
                  value={engineerNotes}
                  onChange={(e) => setEngineerNotes(e.target.value)}
                  placeholder="E.g., Visual inspection confirmed loose Pandrol clip toe load..."
                  className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              {/* TSR Speed Restriction Checkbox */}
              <div className="flex items-center gap-2 bg-red-950/30 border border-red-800/40 p-2.5 rounded">
                <input
                  type="checkbox"
                  id="tsrCheckbox"
                  checked={issueTSR}
                  onChange={(e) => setIssueTSR(e.target.checked)}
                  className="accent-red-500 cursor-pointer"
                />
                <label htmlFor="tsrCheckbox" className="text-red-300 font-bold cursor-pointer">
                  Issue Emergency TSR 30 km/h Notice to Section Controller
                </label>
              </div>

              {actionSuccessMsg && (
                <div className="p-2 rounded bg-emerald-950 border border-emerald-500 text-emerald-300 text-center font-bold">
                  {actionSuccessMsg}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-1.5 shadow"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit & Save to Retraining Log</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Work Order Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl max-w-lg w-full p-5 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-mono font-bold text-white uppercase flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-blue-400" />
                Issue Manual P-Way Work Order
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white font-mono text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewOrder} className="space-y-3 text-xs font-mono">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Segment ID:</label>
                  <input
                    type="text"
                    value={newOrderData.segmentId}
                    onChange={(e) => setNewOrderData({ ...newOrderData, segmentId: e.target.value })}
                    className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Section Type:</label>
                  <select
                    value={newOrderData.section}
                    onChange={(e) => setNewOrderData({ ...newOrderData, section: e.target.value })}
                    className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white"
                  >
                    <option value="Mainline">Mainline</option>
                    <option value="Freight">Freight</option>
                    <option value="Suburban">Suburban</option>
                    <option value="Branch line">Branch line</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Defect Description:</label>
                <input
                  type="text"
                  value={newOrderData.defectType}
                  onChange={(e) => setNewOrderData({ ...newOrderData, defectType: e.target.value })}
                  className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Severity:</label>
                  <select
                    value={newOrderData.severity}
                    onChange={(e) => setNewOrderData({ ...newOrderData, severity: e.target.value })}
                    className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white"
                  >
                    <option value="Critical">Critical</option>
                    <option value="Alert">Alert</option>
                    <option value="Watch">Watch</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Assigned Gang:</label>
                  <input
                    type="text"
                    value={newOrderData.assignedGang}
                    onChange={(e) => setNewOrderData({ ...newOrderData, assignedGang: e.target.value })}
                    className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Action Required:</label>
                <input
                  type="text"
                  value={newOrderData.actionRequired}
                  onChange={(e) => setNewOrderData({ ...newOrderData, actionRequired: e.target.value })}
                  className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Engineer Notes:</label>
                <textarea
                  rows="2"
                  value={newOrderData.engineerNotes}
                  onChange={(e) => setNewOrderData({ ...newOrderData, engineerNotes: e.target.value })}
                  className="w-full bg-[#070e1c] border border-slate-700 rounded p-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
