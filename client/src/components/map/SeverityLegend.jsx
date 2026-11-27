import React from 'react';
import { SEVERITY_CONFIG } from '../../utils/severity';

export const SeverityLegend = () => (
  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-300" aria-label="Incident severity legend">
    {Object.entries(SEVERITY_CONFIG).map(([severity, config]) => (
      <span key={severity} className="inline-flex items-center gap-1" title={config.meaning}>
        <span className="h-2.5 w-2.5 rounded-full border border-white/50" style={{ backgroundColor: config.color }} />
        {config.label}
      </span>
    ))}
  </div>
);
