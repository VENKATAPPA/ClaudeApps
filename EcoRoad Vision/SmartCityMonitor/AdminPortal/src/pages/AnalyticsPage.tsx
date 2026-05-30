import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '../services/api';

const SEV_COLORS: Record<string, string> = {
  Critical: '#dc2626', High: '#f97316', Medium: '#eab308', Low: '#22c55e',
};

const TYPE_COLORS = ['#10b981','#6366f1','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#84cc16','#ec4899'];

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [trend, setTrend]         = useState<any[]>([]);
  const [wardScores, setWard]     = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [recalculating, setRecalc] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [dash, trendData, wards] = await Promise.all([
        api.get('/analytics/dashboard').then(r => r.data),
        api.get('/analytics/trends').then(r => r.data),
        api.get('/analytics/ward-scores').then(r => r.data),
      ]);
      setDashboard(dash);
      setTrend(trendData ?? []);
      setWard(wards ?? []);
    } catch {
      // keep empty state
    } finally {
      setLoading(false);
    }
  }

  async function recalculate() {
    setRecalc(true);
    try {
      await api.post('/analytics/recalculate');
      await loadAll();
    } catch {
      // ignore
    } finally {
      setRecalc(false);
    }
  }

  async function downloadReport(format: 'excel' | 'pdf') {
    const { data } = await api.get(`/analytics/export/${format}`, { responseType: 'blob' });
    const ext = format === 'excel' ? 'xlsx' : 'pdf';
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartcity-report-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const kpis = [
    { label: 'Total Issues',        value: dashboard?.totalIssues ?? 0,      color: 'text-slate-200' },
    { label: 'Resolved',            value: dashboard?.resolvedIssues ?? 0,   color: 'text-emerald-400' },
    { label: 'Pending',             value: dashboard?.pendingIssues ?? 0,    color: 'text-amber-400' },
    { label: 'Critical Open',       value: dashboard?.criticalOpen ?? 0,     color: 'text-red-400' },
    { label: 'Today',               value: dashboard?.todayDetections ?? 0,  color: 'text-blue-400' },
    { label: 'Env. Score',          value: `${dashboard?.environmentalScore?.toFixed(1) ?? 0}/100`, color: 'text-green-400' },
  ];

  const typePie  = (dashboard?.topIssueTypes ?? []).map((t: any) => ({ name: t.issueType, value: t.count }));
  const sevChart = (dashboard?.severityDistribution ?? []).map((s: any) => ({
    name: s.severity, count: s.count, fill: SEV_COLORS[s.severity] ?? '#64748b',
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Analytics & Reports</h1>
          <p className="text-slate-400 text-sm mt-1">City-wide issue metrics and environmental KPIs</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={recalculate}
            disabled={recalculating}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 text-sm font-medium transition-colors disabled:opacity-50"
          >
            <span className={recalculating ? 'animate-spin' : ''}>⚙</span>
            {recalculating ? 'Recalculating...' : 'Recalculate Scores'}
          </button>
          <button
            onClick={() => downloadReport('excel')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-white text-sm font-medium transition-colors"
          >
            ⬇ Excel
          </button>
          <button
            onClick={() => downloadReport('pdf')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-white text-sm font-medium transition-colors"
          >
            ⬇ PDF
          </button>
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map(k => (
          <div key={k.label} className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
            <p className={`text-2xl font-black ${k.color}`}>
              {typeof k.value === 'number' ? k.value.toLocaleString() : k.value}
            </p>
            <p className="text-slate-500 text-xs mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Monthly trend */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
        <h2 className="text-base font-bold text-slate-200 mb-4">Monthly Issue Trend</h2>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={trend}>
            <defs>
              <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 12 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} labelStyle={{ color: '#f1f5f9' }} />
            <Area type="monotone" dataKey="count" name="Issues" stroke="#10b981" fill="url(#trendGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Issue type pie */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-200 mb-4">Issue Type Distribution</h2>
          <div className="flex gap-4 items-center">
            <ResponsiveContainer width={200} height={200}>
              <PieChart>
                <Pie data={typePie} dataKey="value" cx="50%" cy="50%" outerRadius={80} strokeWidth={0}>
                  {typePie.map((_: any, i: number) => (
                    <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderRadius: 8, border: '1px solid #334155' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 flex-1">
              {typePie.slice(0, 8).map((t: any, i: number) => (
                <div key={t.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: TYPE_COLORS[i % TYPE_COLORS.length] }} />
                  <span className="text-slate-400 flex-1 truncate">{t.name}</span>
                  <span className="text-slate-300 font-bold">{t.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Severity distribution */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-200 mb-4">Severity Breakdown</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={sevChart} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} width={70} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {sevChart.map((entry: any, i: number) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ward scores */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
        <h2 className="text-base font-bold text-slate-200 mb-4">Ward Environmental Scores</h2>
        <div className="space-y-3">
          {wardScores.map((ward: any) => (
            <div key={ward.zoneId} className="flex items-center gap-4">
              <span className="text-slate-200 font-medium w-32 truncate">{ward.zoneName}</span>
              <div className="flex-1 grid grid-cols-4 gap-2">
                {[
                  { label: 'Road',   val: ward.roadQualityScore,   color: '#10b981' },
                  { label: 'Clean',  val: ward.cleanlinessScore,   color: '#06b6d4' },
                  { label: 'Green',  val: ward.greenCoverScore,    color: '#22c55e' },
                  { label: 'Infra',  val: ward.infrastructureScore, color: '#8b5cf6' },
                ].map(dim => (
                  <div key={dim.label}>
                    <div className="flex justify-between text-xs text-slate-500 mb-0.5">
                      <span>{dim.label}</span>
                      <span>{dim.val?.toFixed(0)}</span>
                    </div>
                    <div className="bg-slate-800 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full" style={{ width: `${dim.val ?? 0}%`, backgroundColor: dim.color }} />
                    </div>
                  </div>
                ))}
              </div>
              <span className="text-white font-black w-10 text-right">{ward.overallScore?.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
