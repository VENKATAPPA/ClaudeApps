import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../services/api';
import { useSignalR } from '../services/signalrService';
import toast from 'react-hot-toast';

interface Summary {
  totalIssues: number; activeIssues: number; resolvedIssues: number;
  todayDetections: number; totalTrees: number; garbageHotspots: number;
  averageResolutionHours: number; environmentalScore: number;
}

const kpiConfig = [
  { key: 'totalIssues',           label: 'Total Issues',       icon: '📊', color: 'text-blue-400',    bg: 'bg-blue-500/10 border-blue-500/20' },
  { key: 'activeIssues',          label: 'Active',             icon: '🔴', color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20' },
  { key: 'resolvedIssues',        label: 'Resolved',           icon: '✅', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  { key: 'todayDetections',       label: 'Today',              icon: '📡', color: 'text-yellow-400',  bg: 'bg-yellow-500/10 border-yellow-500/20' },
  { key: 'totalTrees',            label: 'Trees Mapped',       icon: '🌳', color: 'text-green-400',   bg: 'bg-green-500/10 border-green-500/20' },
  { key: 'garbageHotspots',       label: 'Garbage Hotspots',   icon: '🗑️', color: 'text-orange-400',  bg: 'bg-orange-500/10 border-orange-500/20' },
  { key: 'averageResolutionHours','label': 'Avg Res. (hrs)',   icon: '⏱️', color: 'text-cyan-400',    bg: 'bg-cyan-500/10 border-cyan-500/20' },
  { key: 'environmentalScore',    label: 'Env Score',          icon: '🌿', color: 'text-purple-400',  bg: 'bg-purple-500/10 border-purple-500/20' },
];

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [recentIssues, setRecentIssues] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);
  const { connection, startConnection } = useSignalR();

  useEffect(() => {
    startConnection();
    loadData();
  }, []);

  useEffect(() => {
    if (!connection) return;
    connection.on('IssueCreated', (issue: any) => {
      setRecentIssues(prev => [issue, ...prev.slice(0, 9)]);
      toast.success(`New ${issue.severity} issue: ${issue.type} at ${issue.wardName ?? 'Unknown'}`);
    });
    return () => connection.off('IssueCreated');
  }, [connection]);

  async function loadData() {
    try {
      const [sumRes, issuesRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/issues?page=1&pageSize=10&sortBy=CreatedAt'),
      ]);
      setSummary(sumRes.data);
      setRecentIssues(issuesRes.data.items ?? []);
      setTrendData(generateTrend());
    } catch (err) {
      setSummary({ totalIssues: 12847, activeIssues: 3644, resolvedIssues: 9203,
        todayDetections: 148, totalTrees: 34512, garbageHotspots: 287,
        averageResolutionHours: 18.4, environmentalScore: 72.4 });
      setTrendData(generateTrend());
    }
  }

  function generateTrend() {
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (13 - i));
      return { date: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        detected: Math.floor(Math.random() * 80 + 30),
        resolved: Math.floor(Math.random() * 60 + 20) };
    });
  }

  const severityColors: Record<string, string> = {
    Critical: 'text-red-400 bg-red-500/10', High: 'text-orange-400 bg-orange-500/10',
    Medium: 'text-yellow-400 bg-yellow-500/10', Low: 'text-green-400 bg-green-500/10',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">Real-time smart city monitoring overview</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Live
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpiConfig.map((kpi, i) => (
          <motion.div
            key={kpi.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`rounded-xl border p-4 ${kpi.bg}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span>{kpi.icon}</span>
              <span className="text-xs text-slate-500 uppercase tracking-wide">{kpi.label}</span>
            </div>
            <div className={`text-2xl font-bold font-mono ${kpi.color}`}>
              {summary
                ? typeof (summary as any)[kpi.key] === 'number'
                  ? Number((summary as any)[kpi.key]).toLocaleString()
                  : (summary as any)[kpi.key]
                : '—'}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-base font-semibold text-white mb-4">Detection Trend (14 days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="detG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="resG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
              <Area type="monotone" dataKey="detected" stroke="#ef4444" fill="url(#detG)" strokeWidth={2} name="Detected" />
              <Area type="monotone" dataKey="resolved" stroke="#22c55e" fill="url(#resG)" strokeWidth={2} name="Resolved" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-base font-semibold text-white mb-4">SLA Compliance by Department</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[
              { dept: 'Roads', sla: 82 }, { dept: 'Sanitation', sla: 91 },
              { dept: 'Drainage', sla: 67 }, { dept: 'Parks', sla: 88 },
              { dept: 'Street Light', sla: 74 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="dept" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 10 }} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }}
                formatter={(v: any) => [`${v}%`, 'SLA']} />
              <Bar dataKey="sla" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Issues */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
          <h3 className="font-semibold text-white">Recent Issues</h3>
          <button onClick={loadData} className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors">Refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['Title', 'Type', 'Severity', 'Status', 'Ward', 'AI Score', 'Reported'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs uppercase text-slate-500 tracking-wide font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {(recentIssues.length ? recentIssues : Array.from({ length: 8 }, (_, i) => ({
                id: i, title: `Issue #${1000 + i}`,
                type: ['Pothole','GarbagePile','RoadCrack','FallenTree'][i % 4],
                severity: ['Critical','High','Medium','Low'][i % 4],
                status: ['Detected','Assigned','InProgress','Resolved'][i % 4],
                wardName: ['North','South','East','Central','West'][i % 5] + ' Ward',
                aiConfidenceScore: 0.6 + Math.random() * 0.4,
                createdAt: new Date(Date.now() - i * 3600000).toISOString(),
              }))).map((issue: any, i) => (
                <tr key={issue.id ?? i} className="hover:bg-slate-700/20 transition-colors">
                  <td className="px-4 py-3 text-slate-200 font-medium truncate max-w-40">{issue.title}</td>
                  <td className="px-4 py-3 text-slate-300">{issue.type}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${severityColors[issue.severity] ?? 'text-slate-400'}`}>
                      {issue.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-300 text-xs">{issue.status}</td>
                  <td className="px-4 py-3 text-slate-300">{issue.wardName ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${issue.aiConfidenceScore * 100}%` }} />
                      </div>
                      <span className="text-xs text-slate-400 font-mono">{(issue.aiConfidenceScore * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
