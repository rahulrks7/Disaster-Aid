import React from 'react';
import { MapContainer, Popup, TileLayer } from 'react-leaflet';
import { mapTileProvider } from '../../config/map';
import { hasValidPoint } from '../../utils/severity';
import { SeverityMarker } from './SeverityMarker';
import { SeverityLegend } from './SeverityLegend';

export const TaskLocationMap = ({ tasks = [], height = '320px' }) => {
  const mappedTasks = tasks.filter((task) => hasValidPoint(task.location));
  if (!mappedTasks.length) return null;

  const [firstLongitude, firstLatitude] = mappedTasks[0].location.coordinates;
  return (
    <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-900">
      <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-white">Authorized task locations ({mappedTasks.length})</p>
        <SeverityLegend />
      </div>
      <div className="w-full" style={{ height }}>
        <MapContainer center={[firstLatitude, firstLongitude]} zoom={12} scrollWheelZoom className="h-full w-full">
          <TileLayer attribution={mapTileProvider.attribution} url={mapTileProvider.url} />
          {mappedTasks.map((task) => {
            const [longitude, latitude] = task.location.coordinates;
            return <SeverityMarker key={task._id} latitude={latitude} longitude={longitude} severity={task.disasterReport?.severity || task.priority}>
              <Popup>
                <div className="space-y-1 text-xs">
                  <p className="font-bold">{task.title}</p>
                  <p>{task.locationName}</p>
                  <p>Priority: {task.priority}</p>
                  <p>Status: {String(task.status).replaceAll('_', ' ')}</p>
                </div>
              </Popup>
            </SeverityMarker>;
          })}
        </MapContainer>
      </div>
    </div>
  );
};
