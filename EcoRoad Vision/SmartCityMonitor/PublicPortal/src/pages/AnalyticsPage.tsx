import { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchDashboard, fetchTrend } from '../store/analyticsSlice';

const COLORS = ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#8b5cf6','#ec4899','#14b8a6'];

export default function AnalyticsPage() {
  const dispatch = useAppDispatch();
  const { summary, trend, loading } = useAppSelector(s => s.analytics);

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(fetchTrend({ metric: 'detections', days: 30 }));
  }, [dispatch]);

  const pieData = summary?.issuesByType
    ? Object.entries(summary.issuesByType).map(([name, value]) => ({ name, value }))
    : [
        { name: 'Pothole', value: 3241 },
        { name: 'Garbage', value: 2108 },
        { name: 'RoadCrack', value: 1820 },
        { name: 'BrokenRoad', value: 1372 },
        { name: 'Waterlogging', value: 619 },
        { name: 'FallenTree', value: 847 },
        { name: 'OpenManhole', value: 432 },
        { name: 'Other', value: 408 },
      ];

  const severityData = [
    { name: 'Critical', value: 412, fill: '#ef4444' },
    { name: 'High', value: 1823, fill: '#f97316' },
    { name: 'Medium', value: 4291, fill: '#eab308' },
    { name: 'Low', value: 6321, fill: '#22c55e' },
  ];

  const monthlyData = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(0, i).toLocaleString('default', { month: 'short' }),
    detected: Math.floor(Math.random() * 800 + 400),
    resolved: Math.floor(Math.random() * 600 + 300),
    trees: Math.floor(Math.random() * 200 + 50),
  }));

  const kpis = [
    { label: 'Total Issues',       value: summary?.totalIssues ?? 12847,   unit: '',    color: 'text-red-400',     icon: '🔴' },
    { label: 'Resolved',           value: summary?.resolvedIssues ?? 9203, unit: '',    color: 'text-emerald-400', icon: '✅' },
    { label: 'Avg Resolution',     value: summary?.avgResolutionHours ?? 18, unit: 'h', color: 'text-cyan-400',    icon: '⏱️' },
    { label: 'Trees Mapped',       value: summary?.totalTrees ?? 34512,    unit: '',    color: 'text-green-400',   icon: '🌳' },
    { label: 'Garbage Hotspots',   value: summary?.garbageHotspots ?? 287, unit: '',    color: 'text-orange-400',  icon: '🗑️' },
    { label: 'Env Score',          value: summary?.environmentalScore ?? 72.4, unit: '/100', color: 'text-purple-400', icon: '🌿' },
    { label: "Today's Detections", value: summary?.todayDetections ?? 148, unit: '',    color: 'text-yellow-400',  icon: '📡' },
    { label: 'Resolution Rate',    value: Math.round((9203 / 12847) * 100), unit: '%',  color: 'text-blue-400',    icon: '📈' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">City Analytics Dashboard</h1>
          <p className="text-slate-400">Comprehensive insights into road quality, environmental health, and urban cleanliness</p>
        </motion.div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span>{kpi.icon}</span>
                <span className="text-xs text-slate-500 uppercase tracking-wide">{kpi.label}</span>
              </div>
              <div className={`text-2xl font-bold font-mono ${kpi.color}`}>
                {typeof kpi.value === 'number' ? kpi.value.toLocaleString() : kpi.value}{kpi.unit}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Monthly trend */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Monthly Detection Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="detectedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                <Legend />
                <Area type="monotone" dataKey="detected" stroke="#ef4444" fill="url(#detectedGrad)" name="Detected" />
                <Area type="monotone" dataKey="resolved" stroke="#22c55e" fill="url(#resolvedGrad)" name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Issue type pie */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Issues by Type</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Severity distribution */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Severity Distribution</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={severityData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis type="number" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {severityData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Ward scores */}
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Ward Environmental Scores</h3>
            <div className="space-y-3">
              {[
                { ward: 'Central Ward', score: 87, grade: 'A', color: 'bg-green-500' },
                { ward: 'North Ward',   score: 74, grade: 'B', color: 'bg-blue-500' },
                { ward: 'East Ward',    score: 68, grade: 'C', color: 'bg-yellow-500' },
                { ward: 'South Ward',   score: 61, grade: 'C', color: 'bg-orange-500' },
                { ward: 'West Ward',    score: 55, grade: 'D', color: 'bg-red-500' },
              ].map(w => (
                <div key={w.ward} className="flex items-center gap-3">
                  <div className="w-24 text-sm text-slate-300 truncate">{w.ward}</div>
                  <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div className={`h-full ${w.color} rounded-full transition-all duration-1000`} style={{ width: `${w.score}%` }} />
                  </div>
                  <div className="text-xs font-mono text-slate-400 w-8 text-right">{w.score}</div>
                  <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-white ${w.color}`}>{w.grade}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
