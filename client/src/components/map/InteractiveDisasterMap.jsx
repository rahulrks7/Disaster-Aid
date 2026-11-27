import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { SeverityBadge, StatusBadge } from '../common/Badge';
import { formatCategory, formatDate } from '../../utils/helpers';
import { MapPin, Building, Users, AlertTriangle, Filter, Layers } from 'lucide-react';
import { mapTileProvider } from '../../config/map';
import { SeverityMarker } from './SeverityMarker';
import { SeverityLegend } from './SeverityLegend';
import { hasValidPoint } from '../../utils/severity';

// Fix Leaflet marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Create custom colored marker icons
const createCustomIcon = (color, emoji) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background: ${color};
        width: 34px;
        height: 34px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid white;
        box-shadow: 0 4px 10px rgba(0,0,0,0.5);
      ">
        <span style="transform: rotate(45deg); font-size: 16px;">${emoji}</span>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  });
};

// Component to dynamically adjust map bounds
const ChangeMapView = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords && coords.length === 2) {
      map.setView(coords, map.getZoom());
    }
  }, [coords, map]);
  return null;
};

const MapResizeHandler = () => {
  const map = useMap();
  useEffect(() => {
    const refresh = () => map.invalidateSize({ animate: false });
    const observer = new ResizeObserver(refresh);
    observer.observe(map.getContainer());
    const timer = setTimeout(refresh, 0);
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [map]);
  return null;
};

export const InteractiveDisasterMap = ({
  disasters = [],
  shelters = [],
  height = '500px',
  center = [28.6139, 77.209],
  zoom = 12,
  showControls = true,
  showVerificationStatus = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [showShelters, setShowShelters] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [tileError, setTileError] = useState(false);

  const categories = [
    'all',
    'flood',
    'fire',
    'earthquake',
    'cyclone',
    'landslide',
    'road_accident',
    'building_collapse',
  ];

  const severities = ['all', 'critical', 'high', 'medium', 'low'];

  const filteredDisasters = disasters.filter((d) => {
    if (selectedCategory !== 'all' && d.category !== selectedCategory) return false;
    if (selectedSeverity !== 'all' && d.severity !== selectedSeverity) return false;
    if (selectedStatus !== 'all' && d.responseStatus !== selectedStatus) return false;
    return hasValidPoint(d.location);
  });
  const statuses = ['all', 'reported', 'response_in_progress', 'resolved'];

  const filteredShelters = shelters.filter(
    (s) => s.location && s.location.coordinates && s.location.coordinates.length === 2
  );

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900">
      {/* Map Control Toolbar */}
      {showControls && (
        <div className="p-3.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 font-semibold text-slate-300">
              <Filter className="w-3.5 h-3.5 text-red-400" /> Filter Incidents:
            </span>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-red-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : formatCategory(cat)}
                </option>
              ))}
            </select>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-red-500">
              {statuses.map((status) => <option key={status} value={status}>{status === 'all' ? 'All Statuses' : status.replaceAll('_', ' ')}</option>)}
            </select>

            {/* Severity Filter */}
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-red-500"
            >
              {severities.map((sev) => (
                <option key={sev} value={sev}>
                  {sev === 'all' ? 'All Severities' : `${sev.toUpperCase()} Severity`}
                </option>
              ))}
            </select>
          </div>

          {/* Layer Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowIncidents(!showIncidents)}
              className={`px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5 transition-colors ${
                showIncidents
                  ? 'bg-red-950/80 text-red-300 border-red-700/60'
                  : 'bg-slate-800 text-slate-400 border-slate-700 opacity-60'
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-red-400" />
              Incidents ({filteredDisasters.length})
            </button>
            <button
              onClick={() => setShowShelters(!showShelters)}
              className={`px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5 transition-colors ${
                showShelters
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                  : 'bg-slate-800 text-slate-400 border-slate-700 opacity-60'
              }`}
            >
              <Building className="w-3 h-3 text-emerald-400" />
              Shelters ({filteredShelters.length})
            </button>
          </div>
        </div>
      )}

      <div className="px-3.5 py-2 bg-slate-950/70 border-b border-slate-800">
        <SeverityLegend />
      </div>

      {/* Interactive Leaflet Map */}
      <div style={{ height }} className="w-full relative">
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <ChangeMapView coords={center} />
          <MapResizeHandler />
          <TileLayer
            attribution={mapTileProvider.attribution}
            url={mapTileProvider.url}
            eventHandlers={{ tileerror: () => setTileError(true), load: () => setTileError(false) }}
          />

          {/* Disaster Markers */}
          {showIncidents &&
            filteredDisasters.map((incident) => {
              const [lng, lat] = incident.location.coordinates;
              return (
                <SeverityMarker key={incident._id} latitude={lat} longitude={lng} severity={incident.severity}>
                  <Popup>
                    <div className="p-1 space-y-2 max-w-xs text-slate-100">
                      {incident.images && incident.images.length > 0 && (
                        <div className="w-full h-28 rounded-lg overflow-hidden mb-2 bg-slate-800">
                          <img
                            src={incident.images[0]}
                            alt={incident.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <SeverityBadge severity={incident.severity} />
                        <span className="text-[10px] text-slate-400 font-mono">
                          {incident.reportId}
                        </span>
                      </div>
                      {showVerificationStatus && <StatusBadge status={incident.verificationStatus} />}
                      <h4 className="font-bold text-sm text-white leading-tight">
                        {incident.title}
                      </h4>
                      <p className="text-[11px] text-slate-400">{formatCategory(incident.category)} · {formatDate(incident.createdAt)}</p>
                      <p className="text-xs text-slate-300 line-clamp-2">
                        {incident.description}
                      </p>
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-red-400" />
                          {incident.locationName}
                        </span>
                        {incident.affectedCount > 0 && (
                          <span className="flex items-center gap-1 text-amber-400 font-semibold">
                            <Users className="w-3 h-3" /> {incident.affectedCount}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">Status: <span className="text-slate-200">{String(incident.responseStatus || 'reported').replaceAll('_', ' ')}</span></div>
                    </div>
                  </Popup>
                </SeverityMarker>
              );
            })}

          {/* Shelter Markers */}
          {showShelters &&
            filteredShelters.map((shelter) => {
              const [lng, lat] = shelter.location.coordinates;
              const isFull = shelter.currentOccupancy >= shelter.totalCapacity;
              const shelterIcon = createCustomIcon(
                isFull ? '#ef4444' : '#10b981',
                '🏕️'
              );

              return (
                <Marker key={shelter._id} position={[lat, lng]} icon={shelterIcon}>
                  <Popup>
                    <div className="p-1 space-y-2 max-w-xs text-slate-100">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isFull
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {isFull ? 'FULL CAPACITY' : 'ACTIVE SHELTER'}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          {shelter.shelterId}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white">{shelter.name}</h4>
                      <p className="text-xs text-slate-300">{shelter.address}</p>

                      {/* Capacity progress */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-300">
                          <span>Occupancy:</span>
                          <span className="font-bold">
                            {shelter.currentOccupancy} / {shelter.totalCapacity}
                          </span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full ${
                              isFull ? 'bg-red-500' : 'bg-emerald-500'
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                (shelter.currentOccupancy / shelter.totalCapacity) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-300 space-y-1">
                        <p>
                          📞 <strong>Contact:</strong> {shelter.contactPhone}
                        </p>
                        {shelter.facilities && (
                          <p className="text-[10px] text-slate-400">
                            <strong>Facilities:</strong> {shelter.facilities.slice(0, 3).join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
        </MapContainer>
        {tileError && <div role="alert" className="absolute inset-x-3 bottom-3 z-[500] rounded-lg bg-amber-950/95 border border-amber-600/60 p-2 text-xs text-amber-100">Map tiles could not load. Check your connection and try again.</div>}
        {!filteredDisasters.length && !filteredShelters.length && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[500] rounded-lg bg-slate-950/90 border border-slate-700 px-3 py-2 text-xs text-slate-200">No incidents or shelters match the current filters.</div>}
      </div>
    </div>
  );
};
