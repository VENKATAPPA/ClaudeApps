import { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import { motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchIssues } from '../store/issuesSlice';
import { fetchHeatmap } from '../store/analyticsSlice';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icons in Leaflet + Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const severityColors: Record<string, string> = {
  Critical: '#ef4444',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#22c55e',
};

const issueTypes = ['All', 'Pothole', 'RoadCrack', 'GarbagePile', 'FallenTree', 'Waterlogging', 'OpenManhole', 'BrokenStreetlight'];
const severities = ['All', 'Critical', 'High', 'Medium', 'Low'];
const statuses = ['All', 'Detected', 'Reported', 'Assigned', 'InProgress', 'Resolved'];

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.setView(center, map.getZoom()); }, [center]);
  return null;
}

export default function LiveMapPage() {
  const dispatch = useAppDispatch();
  const { items: issues, loading } = useAppSelector(s => s.issues);
  const { heatmap } = useAppSelector(s => s.analytics);

  const [typeFilter, setTypeFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<any>(null);
  const [mapCenter] = useState<[number, number]>([12.9716, 77.5946]);

  useEffect(() => {
    dispatch(fetchIssues({ type: typeFilter === 'All' ? undefined : typeFilter }));
    dispatch(fetchHeatmap({}));
  }, [dispatch, typeFilter]);

  const filtered = issues.filter(i =>
    (severityFilter === 'All' || i.severity === severityFilter) &&
    (statusFilter === 'All' || i.status === statusFilter)
  );

  return (
    <div className="h-screen flex flex-col bg-slate-950">
      {/* Controls bar */}
      <div className="bg-slate-900/95 border-b border-slate-700/50 backdrop-blur px-4 py-3 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-slate-300">Filters:</span>

        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          className="bg-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 border border-slate-600 focus:ring-2 focus:ring-emerald-500 outline-none">
          {issueTypes.map(t => <option key={t}>{t}</option>)}
        </select>

        <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}
          className="bg-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 border border-slate-600 focus:ring-2 focus:ring-emerald-500 outline-none">
          {severities.map(s => <option key={s}>{s}</option>)}
        </select>

        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="bg-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 border border-slate-600 focus:ring-2 focus:ring-emerald-500 outline-none">
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select>

        <label className="flex items-center gap-2 cursor-pointer ml-auto">
          <div
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`w-10 h-5 rounded-full transition-colors ${showHeatmap ? 'bg-emerald-500' : 'bg-slate-600'} relative`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${showHeatmap ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </div>
          <span className="text-sm text-slate-300">Heatmap</span>
        </label>

        <div className="text-sm text-slate-400">
          <span className="text-emerald-400 font-mono">{filtered.length}</span> issues shown
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={mapCenter}
            zoom={13}
            className="w-full h-full"
            style={{ background: '#0f172a' }}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            />
            <MapUpdater center={mapCenter} />

            {/* Issue markers */}
            {!showHeatmap && filtered.map(issue => (
              <CircleMarker
                key={issue.id}
                center={[issue.latitude, issue.longitude]}
                radius={issue.severity === 'Critical' ? 10 : issue.severity === 'High' ? 8 : 6}
                pathOptions={{
                  color: severityColors[issue.severity] ?? '#94a3b8',
                  fillColor: severityColors[issue.severity] ?? '#94a3b8',
                  fillOpacity: 0.7,
                  weight: 2,
                }}
                eventHandlers={{ click: () => setSelectedIssue(issue) }}
              >
                <Popup>
                  <div className="text-slate-800 min-w-[200px]">
                    <div className="font-bold text-sm mb-1">{issue.title}</div>
                    <div className="text-xs space-y-1">
                      <div>Type: <span className="font-medium">{issue.type}</span></div>
                      <div>Severity: <span className="font-medium" style={{ color: severityColors[issue.severity] }}>{issue.severity}</span></div>
                      <div>Status: <span className="font-medium">{issue.status}</span></div>
                      {issue.wardName && <div>Ward: {issue.wardName}</div>}
                      <div>Confidence: {(issue.aiConfidenceScore * 100).toFixed(0)}%</div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

            {/* Heatmap overlay */}
            {showHeatmap && heatmap.map((pt, i) => (
              <CircleMarker
                key={i}
                center={[pt.lat, pt.lon]}
                radius={pt.weight * 15}
                pathOptions={{
                  color: 'transparent',
                  fillColor: `rgba(239, 68, 68, ${Math.min(pt.weight * 0.4, 0.8)})`,
                  fillOpacity: 0.5,
                  weight: 0,
                }}
              />
            ))}
          </MapContainer>

          {/* Loading overlay */}
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
            </div>
          )}
        </div>

        {/* Sidebar */}
        {selectedIssue && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="w-80 bg-slate-900 border-l border-slate-700/50 overflow-y-auto"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-200">Issue Details</h3>
                <button onClick={() => setSelectedIssue(null)} className="text-slate-400 hover:text-white">✕</button>
              </div>

              {selectedIssue.imageUrl && (
                <img src={selectedIssue.imageUrl} alt="Issue" className="w-full h-40 object-cover rounded-lg mb-4" />
              )}

              <div className="space-y-3">
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Title</div>
                  <div className="text-slate-200 font-medium">{selectedIssue.title}</div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Type</div>
                    <div className="text-slate-300 text-sm">{selectedIssue.type}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Severity</div>
                    <span className="text-sm font-medium px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: `${severityColors[selectedIssue.severity]}20`, color: severityColors[selectedIssue.severity] }}>
                      {selectedIssue.severity}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Status</div>
                  <div className="text-slate-300 text-sm">{selectedIssue.status}</div>
                </div>
                {selectedIssue.address && (
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Address</div>
                    <div className="text-slate-300 text-sm">{selectedIssue.address}</div>
                  </div>
                )}
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">AI Confidence</div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${selectedIssue.aiConfidenceScore * 100}%` }} />
                    </div>
                    <span className="text-xs text-slate-400 font-mono">{(selectedIssue.aiConfidenceScore * 100).toFixed(0)}%</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Reported</div>
                  <div className="text-slate-300 text-sm">{new Date(selectedIssue.createdAt).toLocaleDateString()}</div>
                </div>
                {selectedIssue.upvoteCount > 0 && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span>👍</span>
                    <span>{selectedIssue.upvoteCount} upvotes</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Legend */}
      <div className="bg-slate-900/95 border-t border-slate-700/50 px-4 py-2 flex items-center gap-6 flex-wrap">
        <span className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Severity:</span>
        {Object.entries(severityColors).map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-xs text-slate-400">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
