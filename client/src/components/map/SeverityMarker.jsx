import React from 'react';
import { Marker } from 'react-leaflet';
import { createSeverityMarkerIcon, hasValidCoordinates } from '../../utils/severity';

export const SeverityMarker = ({ latitude, longitude, severity, draggable = false, onPositionChange, children }) => {
  if (!hasValidCoordinates(latitude, longitude)) return null;

  return (
    <Marker
      position={[Number(latitude), Number(longitude)]}
      icon={createSeverityMarkerIcon(severity)}
      draggable={draggable}
      eventHandlers={draggable && onPositionChange ? {
        dragend: (event) => {
          const point = event.target.getLatLng();
          onPositionChange({ latitude: point.lat, longitude: point.lng });
        },
      } : undefined}
    >
      {children}
    </Marker>
  );
};
