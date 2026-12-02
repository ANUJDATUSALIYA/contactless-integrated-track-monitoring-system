import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useITMS } from '../context/ITMSContext';
import { Train, AlertCircle, ChevronRight, Satellite, Navigation, Crosshair, LocateFixed, Compass } from 'lucide-react';

// Haversine distance in km between two GPS points
function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function createUserGpsIcon() {
  return L.divIcon({
    className: 'custom-user-gps-marker',
    html: `
      <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; inset: 0; border-radius: 50%; background: rgba(16, 185, 129, 0.3); border: 2px solid #10b981; animation: ping-slow 2s infinite;"></div>
        <div style="width: 12px; height: 12px; border-radius: 50%; background: #10b981; border: 2px solid #ffffff; box-shadow: 0 0 10px #10b981;"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });
}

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

// Controller to smoothly pan map when following train or corridor changes
function MapCameraController({ center, zoom, follow }) {
  const map = useMap();
  useEffect(() => {
    if (follow && center && center[0] && center[1]) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, follow, map]);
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

  const [followTrain, setFollowTrain] = useState(true);
  const [userGps, setUserGps] = useState(null);
  const [gpsStatusMsg, setGpsStatusMsg] = useState('');
  const [mapStyle, setMapStyle] = useState('street'); // 'street' | 'satellite'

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

  const gpsTrail = useMemo(() => {
    return telemetry?.gps?.trail || [];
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
  const userGpsIcon = useMemo(() => createUserGpsIcon(), []);

  const gpsData = telemetry?.gps || {
    lat: telemetry?.latitude || 27.8974,
    lng: telemetry?.longitude || 78.0880,
    altitudeM: 214.5,
    headingDeg: 132,
    compassDir: 'SE',
    satellites: 17,
    navicSats: 6,
    gpsSats: 11,
    fixType: 'RTK-GPS (NavIC+GPS)',
    hdop: 0.72,
    accuracyM: 0.03,
    odometerKm: 142.35
  };

  const handleLocateMe = () => {
    if (userGps) {
      setUserGps(null);
      setGpsStatusMsg('');
      return;
    }
    if (!navigator.geolocation) {
      setGpsStatusMsg('Geolocation not supported by browser');
      return;
    }
    setGpsStatusMsg('Acquiring device GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserGps({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy
        });
        setFollowTrain(false);
        setGpsStatusMsg('');
      },
      (err) => {
        setGpsStatusMsg(err.message || 'GPS permission denied');
        setTimeout(() => setGpsStatusMsg(''), 4000);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const distanceToTrainKm = useMemo(() => {
    if (!userGps) return null;
    return haversineKm(userGps.lat, userGps.lng, trainPosition[0], trainPosition[1]).toFixed(1);
  }, [userGps, trainPosition]);

  return (
    <div className="bg-[#0b172a] border border-[#1b3152] rounded-xl overflow-hidden shadow-2xl relative">
      {/* Map Header Overlay */}
      <div className="p-3 bg-[#0c1626]/90 border-b border-[#1b3152] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-white uppercase flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
            GIS Track Alignment & GPS Map
          </span>
          <span className="text-slate-400 font-mono hidden sm:inline">|</span>
          <span className="text-cyan-300 font-mono hidden sm:inline">{activeCorridor?.name}</span>
        </div>

        {/* GPS Controls & Legend */}
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
          <button
            onClick={() => setFollowTrain(f => !f)}
            className={`flex items-center gap-1 px-2 py-1 rounded border transition-colors ${
              followTrain
                ? 'bg-blue-500/20 border-blue-500/50 text-blue-300'
                : 'bg-slate-800/70 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Auto-pan map to follow train GPS"
          >
            <Crosshair className="w-3 h-3" />
            <span>{followTrain ? 'GPS Lock: ON' : 'GPS Lock: OFF'}</span>
          </button>

          <button
            onClick={handleLocateMe}
            className={`flex items-center gap-1 px-2 py-1 rounded border transition-colors ${
              userGps
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:border-emerald-500/40'
            }`}
            title="Show my device GPS location on the map"
          >
            <LocateFixed className="w-3 h-3" />
            <span>{userGps ? 'My GPS: ON' : 'My Device GPS'}</span>
          </button>

          <button
            onClick={() => setMapStyle(s => s === 'street' ? 'satellite' : 'street')}
            className="flex items-center gap-1 px-2 py-1 rounded border bg-slate-800/70 border-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Switch between Street Map and Satellite Imagery"
          >
            <span>{mapStyle === 'street' ? '🗺️ Street' : '🛰️ Satellite'}</span>
          </button>

          <span className="hidden md:inline text-slate-600">|</span>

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
      <div className="h-[420px] w-full relative z-10">
        {gpsStatusMsg && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[500] bg-[#0b172a]/95 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono px-3 py-1.5 rounded-full shadow-lg">
            {gpsStatusMsg}
          </div>
        )}

        <MapContainer
          center={mapCenter}
          zoom={6}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <MapCameraController
            center={userGps && !followTrain ? [userGps.lat, userGps.lng] : trainPosition}
            zoom={7}
            follow={followTrain || Boolean(userGps)}
          />

          {/* Free, No-API-Key Map Tiles (OpenStreetMap / Esri World Imagery) */}
          {mapStyle === 'satellite' ? (
            <TileLayer
              key="satellite"
              attribution='Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          ) : (
            <TileLayer
              key="street"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          )}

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

          {/* Live Train GPS Breadcrumb Trail */}
          {gpsTrail.length > 1 && (
            <Polyline
              positions={gpsTrail}
              pathOptions={{
                color: '#22d3ee',
                weight: 4,
                opacity: 0.95
              }}
            />
          )}

          {/* User Device GPS Marker */}
          {userGps && (
            <>
              <Circle
                center={[userGps.lat, userGps.lng]}
                radius={Math.min(userGps.accuracy || 50, 5000)}
                pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.15, weight: 1 }}
              />
              <Marker position={[userGps.lat, userGps.lng]} icon={userGpsIcon}>
                <Popup>
                  <div className="text-xs font-mono space-y-1">
                    <div className="font-bold text-emerald-400">Your Device GPS</div>
                    <div className="text-slate-300">{userGps.lat.toFixed(5)}°, {userGps.lng.toFixed(5)}°</div>
                    <div className="text-cyan-300">Distance to Train: {distanceToTrainKm} km</div>
                  </div>
                </Popup>
              </Marker>
            </>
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

      {/* Live GNSS / GPS Telemetry HUD Footer */}
      <div className="px-3.5 py-2.5 bg-[#07101f] border-t border-[#1b3152] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-[11px] font-mono">
        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 uppercase flex items-center gap-1">
            <Satellite className="w-3 h-3 text-cyan-400" /> GNSS Fix
          </span>
          <span className="text-emerald-400 font-semibold truncate">{gpsData.fixType}</span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 uppercase">Latitude / Longitude</span>
          <span className="text-white font-semibold">
            {Number(gpsData.lat).toFixed(5)}°N, {Number(gpsData.lng).toFixed(5)}°E
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 uppercase flex items-center gap-1">
            <Compass className="w-3 h-3 text-blue-400" /> Heading & Speed
          </span>
          <span className="text-cyan-300 font-semibold">
            {gpsData.headingDeg}° {gpsData.compassDir} • {telemetry.speedKmH} km/h
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 uppercase">Chainage / Alt</span>
          <span className="text-amber-300 font-semibold">
            {telemetry.kmPost} • {gpsData.altitudeM}m
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 uppercase">Satellites / Accuracy</span>
          <span className="text-slate-200 font-semibold">
            {gpsData.satellites} Sats (NavIC:{gpsData.navicSats}) • ±{gpsData.accuracyM}m
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 uppercase flex items-center gap-1">
            <Navigation className="w-3 h-3 text-emerald-400" /> {userGps ? 'Dist to Train' : 'Session Odometer'}
          </span>
          <span className="text-white font-semibold">
            {userGps ? `${distanceToTrainKm} km away` : `${gpsData.odometerKm} km (HDOP ${gpsData.hdop})`}
          </span>
        </div>
      </div>
    </div>
  );
}
