import L from 'leaflet';

export const SEVERITY_CONFIG = {
  critical: { color: '#DC2626', label: 'Critical', meaning: 'Life-threatening emergency.' },
  high: { color: '#EA580C', label: 'High', meaning: 'Urgent response required.' },
  medium: { color: '#EAB308', label: 'Medium', meaning: 'Moderate incident.' },
  low: { color: '#16A34A', label: 'Low', meaning: 'Minor incident.' },
};

export const normalizeSeverity = (severity) => String(severity || '').toLowerCase();
export const getSeverityConfig = (severity) => SEVERITY_CONFIG[normalizeSeverity(severity)] || SEVERITY_CONFIG.medium;
export const getSeverityHex = (severity) => getSeverityConfig(severity).color;

export const isValidLatitude = (value) => Number.isFinite(Number(value)) && Number(value) >= -90 && Number(value) <= 90;
export const isValidLongitude = (value) => Number.isFinite(Number(value)) && Number(value) >= -180 && Number(value) <= 180;
export const hasValidCoordinates = (latitude, longitude) => isValidLatitude(latitude) && isValidLongitude(longitude);
export const hasValidPoint = (location) => Array.isArray(location?.coordinates) && hasValidCoordinates(location.coordinates[1], location.coordinates[0]);

export const createSeverityMarkerIcon = (severity, symbol = '!') => {
  const { color, label } = getSeverityConfig(severity);
  return L.divIcon({
    className: 'severity-leaflet-marker',
    html: `<div aria-label="${label} incident" style="background:${color};width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.45)"><span style="transform:rotate(45deg);font-size:17px;font-weight:800;color:#fff;line-height:1">${symbol}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34],
  });
};
