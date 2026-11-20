import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { audioAlert } from '../utils/audioAlert';

const ITMSContext = createContext(null);

export function ITMSProvider({ children }) {
  // Navigation tab
  const [activeTab, setActiveTab] = useState('telemetry');

  // Real-time telemetry state
  const [telemetry, setTelemetry] = useState({
    trainId: "IR-WAP7-30248",
    trainName: "Vande Bharat ITMS In-Service Express",
    corridor: "Delhi - Kanpur - Howrah High-Density Trunk",
    corridorId: "golden_quad_north",
    kmPost: "KM 142.350",
    latitude: 27.8974,
    longitude: 78.0880,
    speedKmH: 124.0,
    gaugeDev: 2.1,
    twist: 3.0,
    temp: 41.2,
    vib: 0.42,
    classification: "Normal",
    compositeIndex: 0.22,
    confidence: 0.962,
    ruleTriggered: "Nominal track geometry within RDSO limits",
    probabilities: { Normal: 0.94, Watch: 0.04, Alert: 0.02, Critical: 0.00 },
    activeDefect: null,
    bogieStatus: "Stable Bogie Dynamics"
  });

  const [history, setHistory] = useState([]);
  const [segments, setSegments] = useState([]);
  const [corridors, setCorridors] = useState([]);
  const [activeCorridorId, setActiveCorridorId] = useState("golden_quad_north");
  const [workOrders, setWorkOrders] = useState([]);
  const [defects, setDefects] = useState([]);

  // Simulation controls state
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [activeAnomaly, setActiveAnomaly] = useState(null);
  const [anomalyNotification, setAnomalyNotification] = useState(null);

  // Inspector modal selection
  const [selectedSegment, setSelectedSegment] = useState(null);

  // Connection & audio state
  const [wsConnected, setWsConnected] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Fetch initial REST data
  const fetchInitialData = async () => {
    try {
      const [tracksRes, corridorsRes, ordersRes, defectsRes] = await Promise.all([
        fetch('/api/tracks'),
        fetch('/api/corridors'),
        fetch('/api/work-orders'),
        fetch('/api/defects/library')
      ]);

      if (tracksRes.ok) setSegments(await tracksRes.json());
      if (corridorsRes.ok) {
        const data = await corridorsRes.json();
        setCorridors(data.corridors);
        setActiveCorridorId(data.activeCorridorId);
      }
      if (ordersRes.ok) setWorkOrders(await ordersRes.json());
      if (defectsRes.ok) setDefects(await defectsRes.json());
    } catch (err) {
      console.warn("REST initialization error:", err);
    }
  };

  // Setup WebSocket connection
  const connectWebSocket = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        setWsConnected(true);
        console.log("🚆 Connected to ITMS WebSocket telemetry stream");
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          handleWebSocketMessage(msg);
        } catch (e) {
          console.error("WS Parse error", e);
        }
      };

      socket.onclose = () => {
        setWsConnected(false);
        // Try reconnecting in 3 seconds
        reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
      };

      socket.onerror = () => {
        setWsConnected(false);
      };
    } catch (e) {
      setWsConnected(false);
      reconnectTimeoutRef.current = setTimeout(connectWebSocket, 3000);
    }
  };

  const handleWebSocketMessage = (msg) => {
    switch (msg.type) {
      case "INITIAL_STATE":
        if (msg.telemetry) setTelemetry(msg.telemetry);
        if (msg.history) setHistory(msg.history);
        if (msg.segments) setSegments(msg.segments);
        if (msg.corridors) setCorridors(msg.corridors);
        if (msg.activeCorridorId) setActiveCorridorId(msg.activeCorridorId);
        setIsPaused(msg.isPaused);
        setSpeedMultiplier(msg.speedMultiplier);
        setActiveAnomaly(msg.activeAnomaly);
        break;

      case "TELEMETRY_UPDATE":
        setTelemetry(msg.telemetry);
        setActiveAnomaly(msg.activeAnomaly);

        // Append to history
        setHistory(prev => {
          const item = {
            time: new Date(msg.telemetry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            gaugeDev: msg.telemetry.gaugeDev,
            twist: msg.telemetry.twist,
            temp: msg.telemetry.temp,
            vib: msg.telemetry.vib,
            speed: Math.round(msg.telemetry.speedKmH)
          };
          const next = [...prev, item];
          return next.length > 50 ? next.slice(-50) : next;
        });

        // Trigger audio sound for Critical alerts
        if (msg.telemetry.classification === "Critical") {
          audioAlert.playCriticalAlert();
        } else if (msg.telemetry.classification === "Alert") {
          audioAlert.playWarningBeep();
        }
        break;

      case "ANOMALY_TRIGGERED":
        setActiveAnomaly(msg.anomalyType);
        setAnomalyNotification(msg.message);
        setTimeout(() => setAnomalyNotification(null), 6000);
        break;

      case "CORRIDOR_CHANGED":
        setActiveCorridorId(msg.corridorId);
        break;

      case "SIMULATION_TOGGLED":
        setIsPaused(msg.isPaused);
        break;

      case "SPEED_MULTIPLIER_CHANGED":
        setSpeedMultiplier(msg.speedMultiplier);
        break;

      case "WORK_ORDER_CREATED":
        setWorkOrders(prev => [msg.workOrder, ...prev.filter(w => w.id !== msg.workOrder.id)]);
        break;

      case "WORK_ORDER_UPDATED":
      case "WORK_ORDER_OVERRIDDEN":
        setWorkOrders(prev => prev.map(w => w.id === msg.workOrder.id ? msg.workOrder : w));
        break;

      case "SEGMENT_UPDATED":
        setSegments(prev => prev.map(s => s.id === msg.segment.id ? msg.segment : s));
        break;

      default:
        break;
    }
  };

  useEffect(() => {
    fetchInitialData();
    connectWebSocket();

    // Fallback polling if WS remains disconnected
    const fallbackPoll = setInterval(() => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        fetch('/api/telemetry')
          .then(res => res.json())
          .then(data => {
            if (data.telemetry) setTelemetry(data.telemetry);
            if (data.history) setHistory(data.history);
          })
          .catch(() => {});
      }
    }, 2000);

    return () => {
      clearInterval(fallbackPoll);
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Controls Handlers
  const toggleSound = () => {
    const newState = audioAlert.toggleSound();
    setSoundEnabled(newState);
  };

  const togglePause = async () => {
    const next = !isPaused;
    setIsPaused(next);
    await fetch('/api/simulate/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paused: next })
    });
  };

  const changeSpeedMultiplier = async (mult) => {
    setSpeedMultiplier(mult);
    await fetch('/api/simulate/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ speedMultiplier: mult })
    });
  };

  const changeCorridor = async (corridorId) => {
    setActiveCorridorId(corridorId);
    await fetch('/api/simulate/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ corridorId })
    });
  };

  const injectAnomaly = async (type) => {
    try {
      const res = await fetch('/api/simulate/anomaly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      const data = await res.json();
      setActiveAnomaly(data.anomalyType);
      setAnomalyNotification(data.message);
      setTimeout(() => setAnomalyNotification(null), 6000);
    } catch (err) {
      console.error(err);
    }
  };

  const updateWorkOrderStatus = async (id, status, engineerNotes) => {
    try {
      const res = await fetch(`/api/work-orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, engineerNotes })
      });
      if (res.ok) {
        const updated = await res.json();
        setWorkOrders(prev => prev.map(w => w.id === id ? updated : w));
        return updated;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const overrideWorkOrder = async (id, overrideData) => {
    try {
      const res = await fetch(`/api/work-orders/${id}/override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(overrideData)
      });
      if (res.ok) {
        const data = await res.json();
        setWorkOrders(prev => prev.map(w => w.id === id ? data.workOrder : w));
        return data;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const createWorkOrder = async (orderData) => {
    try {
      const res = await fetch('/api/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (res.ok) {
        const created = await res.json();
        setWorkOrders(prev => [created, ...prev]);
        return created;
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ITMSContext.Provider
      value={{
        activeTab,
        setActiveTab,
        telemetry,
        history,
        segments,
        setSegments,
        corridors,
        activeCorridorId,
        workOrders,
        defects,
        isPaused,
        speedMultiplier,
        activeAnomaly,
        anomalyNotification,
        wsConnected,
        soundEnabled,
        selectedSegment,
        setSelectedSegment,
        toggleSound,
        togglePause,
        changeSpeedMultiplier,
        changeCorridor,
        injectAnomaly,
        updateWorkOrderStatus,
        overrideWorkOrder,
        createWorkOrder,
        refreshTracks: fetchInitialData
      }}
    >
      {children}
    </ITMSContext.Provider>
  );
}

export function useITMS() {
  const context = useContext(ITMSContext);
  if (!context) {
    throw new Error('useITMS must be used within an ITMSProvider');
  }
  return context;
}
