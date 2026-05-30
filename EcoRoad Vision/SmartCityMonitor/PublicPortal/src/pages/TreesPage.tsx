import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../services/api';

const HEALTH_COLOR = (score: number) => {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#eab308';
  if (score >= 40) return '#f97316';
  return '#dc2626';
};

const STATUS_LABELS: Record<string, string> = {
  Healthy: '🌳 Healthy',
  AtRisk: '⚠️ At Risk',
  Diseased: '🦠 Diseased',
  Dead: '💀 Dead',
  Transplanted: '🌱 Transplanted',
};

export default function TreesPage() {
  const [trees, setTrees] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    async function load() {
      try {
        const [treeData, analyticsData] = await Promise.all([
          api.get('/trees', { params: { pageSize: 500 } }).then(r => r.data.items ?? []),
          api.get('/analytics/trees').then(r => r.data).catch(() => null),
        ]);
        setTrees(treeData);
        setStats(analyticsData);
      } catch {
        setTrees([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const statusDistribution = Object.keys(STATUS_LABELS).map(s => ({
    name: s,
    count: trees.filter(t => t.treeStatus === s).length,
  }));

  const filtered = filter === 'All' ? trees : trees.filter(t => t.treeStatus === filter);
  const avgHealth = trees.length
    ? (trees.reduce((a, t) => a + (t.healthScore ?? 0), 0) / trees.length).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">🌳 Urban Tree Monitor</h1>
          <p className="text-slate-400">Real-time health tracking for the city's green cover</p>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Trees',  value: trees.length.toLocaleString(), color: 'text-green-400' },
            { label: 'Avg Health',   value: `${avgHealth}/100`,            color: 'text-emerald-400' },
            { label: 'At Risk',      value: trees.filter(t => t.treeStatus === 'AtRisk').length,   color: 'text-amber-400' },
            { label: 'Need Attention', value: trees.filter(t => t.flaggedForAttention).length,      color: 'text-red-400' },
          ].map(k => (
            <div key={k.label} className="bg-slate-900 rounded-2xl p-5 border border-slate-800">
              <p className={`text-3xl font-black ${k.color}`}>{k.value}</p>
              <p className="text-slate-400 text-sm mt-1">{k.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Map */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-800">
              <h2 className="font-bold text-slate-200">Tree Distribution Map</h2>
            </div>
            <div style={{ height: 380 }}>
              {!loading && (
                <MapContainer
                  center={[12.9716, 77.5946]}
                  zoom={13}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution="© OpenStreetMap, CartoDB"
                  />
                  {filtered.map((tree: any) => (
                    <CircleMarker
                      key={tree.id}
                      center={[tree.latitude, tree.longitude]}
                      radius={6}
                      fillColor={HEALTH_COLOR(tree.healthScore ?? 50)}
                      color="transparent"
                      fillOpacity={0.8}
                    >
                      <Popup>
                        <div className="text-sm">
                          <strong>{tree.species ?? 'Unknown species'}</strong><br />
                          Health: {tree.healthScore}/100<br />
                          Status: {tree.treeStatus}
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              )}
            </div>
          </div>

          {/* Status distribution */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
            <h2 className="font-bold text-slate-200 mb-4">Health Status Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {statusDistribution.map((entry) => (
                    <Cell key={entry.name} fill={
                      entry.name === 'Healthy' ? '#22c55e' :
                      entry.name === 'AtRisk'  ? '#eab308' :
                      entry.name === 'Diseased' ? '#f97316' : '#dc2626'
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Filter + table */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800">
          <div className="p-4 border-b border-slate-800 flex gap-2 flex-wrap">
            {['All', ...Object.keys(STATUS_LABELS)].map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  filter === s
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {s === 'All' ? 'All' : STATUS_LABELS[s]}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  {['Species', 'Status', 'Health Score', 'Location', 'Flagged'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-slate-400 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map((tree: any) => (
                  <tr key={tree.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                    <td className="px-4 py-3 text-slate-200">{tree.species ?? 'Unknown'}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-800">
                        {STATUS_LABELS[tree.treeStatus] ?? tree.treeStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-800 rounded-full h-2 w-20">
                          <div
                            className="h-2 rounded-full transition-all"
                            style={{
                              width: `${tree.healthScore ?? 0}%`,
                              backgroundColor: HEALTH_COLOR(tree.healthScore ?? 0),
                            }}
                          />
                        </div>
                        <span style={{ color: HEALTH_COLOR(tree.healthScore ?? 0) }} className="font-bold text-xs">
                          {tree.healthScore ?? 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {tree.latitude?.toFixed(4)}, {tree.longitude?.toFixed(4)}
                    </td>
                    <td className="px-4 py-3">
                      {tree.flaggedForAttention && (
                        <span className="text-red-400 text-xs font-bold">⚠ Needs Attention</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
