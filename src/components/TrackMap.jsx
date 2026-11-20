import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useITMS } from '../context/ITMSContext';
import { Train, AlertCircle, Wrench, ChevronRight } from 'lucide-react';

// Custom Marker Generator
function createSegmentIcon(status, id) {
  const colorMap = {
    Normal: '#10b981',
    Watch: '#f59e0b',
    Alert: '#f97316',
    Critical: '#ef4444'
  };
  const color = colorMap[status] || '#94a3b8';
  const isAlert = status === 'Critical' || status === 'Alert';

  return L.divIcon({
    className: 'custom-track-marker',
    html: `
      <div style="
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: ${color};
        border: 2px solid #ffffff;
        box-shadow: 0 0 ${isAlert ? '12px' : '6px'} ${color};
        color: #ffffff;
        font-family: monospace;
        font-size: 10px;
        font-weight: bold;
        cursor: pointer;
      ">
        ${isAlert ? '!' : id.replace('S00', 'S').replace('S0', 'S')}
        ${isAlert ? `<div style="
          position: absolute;
          inset: -6px;
          border-radius: 50%;
          border: 2px solid ${color};
          animation: ping-slow 1.5s infinite;
          opacity: 0.7;
        "></div>` : ''}
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });
}

function createTrainIcon() {
  return L.divIcon({
    className: 'custom-train-marker',
    html: `
      <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
        <div style="
          position: absolute;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.3);
          border: 2px solid #3b82f6;
          animation: ping-slow 2s infinite;
        "></div>
        <div style="
          position: relative;
          z-index: 2;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #1d4ed8;
          border: 2px solid #93c5fd;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 0 16px #3b82f6;
        ">
          🚆
        </div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -20]
  });
}

// Controller to smoothly pan map when corridor changes
function MapCameraController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, map]);
  return null;
}

export default function TrackMap() {
  const { 
    telemetry, 
    segments, 
    corridors, 
    activeCorridorId, 
    setSelectedSegment,
    setActiveTab 
  } = useITMS();

  const activeCorridor = useMemo(() => {
    return corridors.find(c => c.id === activeCorridorId) || corridors[0];
  }, [corridors, activeCorridorId]);

  // Corridor polyline coordinates
  const polylinePositions = useMemo(() => {
    if (!activeCorridor || !activeCorridor.path) return [];
    return activeCorridor.path.map(p => [p.lat, p.lng]);
  }, [activeCorridor]);

  // Train GPS position
  const trainPosition = useMemo(() => {
    if (telemetry && telemetry.latitude && telemetry.longitude) {
      return [telemetry.latitude, telemetry.longitude];
    }
    return [27.8974, 78.0880];
  }, [telemetry]);

  // Map initial center
  const mapCenter = useMemo(() => {
    if (activeCorridor && activeCorridor.path && activeCorridor.path.length > 0) {
      const mid = Math.floor(activeCorridor.path.length / 2);
      return [activeCorridor.path[mid].lat, activeCorridor.path[mid].lng];
    }
    return [24.5, 78.0];
  }, [activeCorridor]);

  const trainIcon = useMemo(() => createTrainIcon(), []);

  return (
    <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl overflow-hidden shadow-2xl relative">
      {/* Map Header Overlay */}
      <div className="p-3 bg-[#0c1626]/90 border-b border-[#1b3152] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-white uppercase flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
            GIS Track Alignment & Telemetry Map
          </span>
          <span className="text-slate-400 font-mono hidden sm:inline">|</span>
          <span className="text-cyan-300 font-mono hidden sm:inline">{activeCorridor?.name}</span>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Normal
          </span>
          <span className="flex items-center gap-1 text-yellow-400">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span> Watch
          </span>
          <span className="flex items-center gap-1 text-orange-400">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> Alert
          </span>
          <span className="flex items-center gap-1 text-red-400">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping-slow"></span> Critical
          </span>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <div className="h-[460px] w-full relative z-10">
        <MapContainer
          center={mapCenter}
          zoom={6}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <MapCameraController center={trainPosition} zoom={7} />

          {/* CartoDB Dark Matter tiles */}
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}{r}.png"
          />

          {/* Corridor Track Alignment Polyline */}
          {polylinePositions.length > 0 && (
            <Polyline
              positions={polylinePositions}
              pathOptions={{
                color: '#3b82f6',
                weight: 4,
                opacity: 0.85,
                dashArray: '8, 8'
              }}
            />
          )}

          {/* Table I Segment Markers */}
          {segments.map((segment) => {
            if (!segment.lat || !segment.lng) return null;
            return (
              <Marker
                key={segment.id}
                position={[segment.lat, segment.lng]}
                icon={createSegmentIcon(segment.status, segment.id)}
              >
                <Popup className="itms-map-popup">
                  <div className="text-xs font-sans min-w-[210px] space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
                      <div>
                        <span className="font-mono font-bold text-sm text-white">{segment.id}</span>
                        <span className="text-[10px] text-slate-400 ml-1.5">({segment.section})</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        segment.status === 'Critical' ? 'bg-red-500/30 text-red-300 border border-red-500/50' :
                        segment.status === 'Alert' ? 'bg-orange-500/30 text-orange-300 border border-orange-500/50' :
                        segment.status === 'Watch' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-500/50' :
                        'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
                      }`}>
                        {segment.status}
                      </span>
                    </div>

                    <div className="text-slate-300 text-[11px]">
                      <div className="font-semibold text-white">{segment.corridor}</div>
                      <div className="text-slate-400 font-mono">{segment.chainageKm}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 bg-[#0a1220] p-1.5 rounded font-mono text-[10px]">
                      <div>
                        <span className="text-slate-400">Gauge Dev:</span>{' '}
                        <span className="text-white font-semibold">+{segment.gaugeDev}mm</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Twist:</span>{' '}
                        <span className="text-white font-semibold">{segment.twist}mm</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Temp:</span>{' '}
                        <span className="text-white font-semibold">{segment.temp}°C</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Vib:</span>{' '}
                        <span className="text-white font-semibold">{segment.vib}g</span>
                      </div>
                    </div>

                    {segment.defects && segment.defects.length > 0 && (
                      <div className="text-[11px] text-red-300 bg-red-950/40 border border-red-800/40 p-1.5 rounded">
                        <div className="font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 text-red-400" />
                          <span>Flagged Defect:</span>
                        </div>
                        <div>{segment.defects[0].type}</div>
                      </div>
                    )}

                    <div className="pt-1">
                      <button
                        onClick={() => {
                          setSelectedSegment(segment);
                          setActiveTab('randomforest');
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white py-1 px-2 rounded font-mono text-[11px] flex items-center justify-center gap-1 transition-colors"
                      >
                        <span>Analyze in Random Forest</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Real-Time In-Service Train Diagnostic Unit */}
          <Marker position={trainPosition} icon={trainIcon}>
            <Popup>
              <div className="text-xs font-sans min-w-[200px] space-y-1.5">
                <div className="flex items-center gap-2 border-b border-slate-700 pb-1">
                  <Train className="w-4 h-4 text-blue-400" />
                  <span className="font-bold font-mono text-white">{telemetry.trainId}</span>
                </div>
                <div className="text-[11px] text-cyan-300 font-mono">{telemetry.trainName}</div>
                <div className="text-[11px] text-slate-300">
                  <div>Speed: <span className="text-orange-400 font-mono font-bold">{telemetry.speedKmH} km/h</span></div>
                  <div>Current Chainage: <span className="text-white font-mono">{telemetry.kmPost}</span></div>
                  <div>GPS: <span className="text-slate-400 font-mono">{telemetry.latitude}, {telemetry.longitude}</span></div>
                </div>
                <div className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 p-1 rounded">
                  ✓ Line-Scan 4K & LiDAR Active
                </div>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
}
