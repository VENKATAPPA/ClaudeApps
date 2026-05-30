import React, { useEffect, useState } from 'react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import api from '../services/api';

const GRADE_CONFIG: Record<string, { label: string; color: string }> = {
  'A+': { label: 'Excellent', color: '#22c55e' },
  A:   { label: 'Very Good', color: '#4ade80' },
  B:   { label: 'Good',      color: '#eab308' },
  C:   { label: 'Fair',      color: '#f97316' },
  D:   { label: 'Poor',      color: '#ef4444' },
  F:   { label: 'Critical',  color: '#dc2626' },
};

export default function EnvironmentalPage() {
  const [wardScores, setWardScores] = useState<any[]>([]);
  const [trend, setTrend]           = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [scores, trendData] = await Promise.all([
          api.get('/analytics/ward-scores').then(r => r.data),
          api.get('/analytics/trends').then(r => r.data),
        ]);
        setWardScores(scores ?? []);
        setTrend(trendData ?? []);
      } catch {
        setWardScores([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const cityAvg = wardScores.length
    ? (wardScores.reduce((a: number, w: any) => a + w.overallScore, 0) / wardScores.length).toFixed(1)
    : 0;

  const topWard    = wardScores[0];
  const bottomWard = wardScores[wardScores.length - 1];

  function getGrade(score: number): string {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
  }

  const radarData = topWard ? [
    { subject: 'Road Quality',   score: topWard.roadQualityScore ?? 0 },
    { subject: 'Cleanliness',    score: topWard.cleanlinessScore ?? 0 },
    { subject: 'Green Cover',    score: topWard.greenCoverScore ?? 0 },
    { subject: 'Infrastructure', score: topWard.infrastructureScore ?? 0 },
  ] : [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">🌿 Environmental Health Dashboard</h1>
          <p className="text-slate-400">
            City-wide environmental scoring across road quality, cleanliness, green cover, and infrastructure.
          </p>
        </div>

        {/* City score hero */}
        <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900 rounded-2xl p-8 border border-emerald-800/40 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="text-center">
              <p className="text-7xl font-black text-emerald-400">{cityAvg}</p>
              <p className="text-slate-400 text-sm mt-1">City Average Score</p>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black"
                  style={{ backgroundColor: GRADE_CONFIG[getGrade(Number(cityAvg))]?.color + '20',
                           color: GRADE_CONFIG[getGrade(Number(cityAvg))]?.color }}
                >
                  {getGrade(Number(cityAvg))}
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-200">
                    {GRADE_CONFIG[getGrade(Number(cityAvg))]?.label}
                  </p>
                  <p className="text-slate-400 text-sm">Environmental grade</p>
                </div>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3">
                <div
                  className="h-3 rounded-full bg-emerald-500 transition-all duration-700"
                  style={{ width: `${cityAvg}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-slate-800/60 rounded-xl p-4">
                <p className="text-lg font-black text-green-400">{topWard?.zoneName ?? '—'}</p>
                <p className="text-xs text-slate-400">Best Ward</p>
                <p className="text-sm font-bold text-slate-300 mt-1">{topWard?.overallScore?.toFixed(1) ?? 0}</p>
              </div>
              <div className="bg-slate-800/60 rounded-xl p-4">
                <p className="text-lg font-black text-red-400">{bottomWard?.zoneName ?? '—'}</p>
                <p className="text-xs text-slate-400">Needs Most Work</p>
                <p className="text-sm font-bold text-slate-300 mt-1">{bottomWard?.overallScore?.toFixed(1) ?? 0}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Trend chart */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
            <h2 className="text-lg font-bold text-slate-200 mb-4">Monthly Trend</h2>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="ecoGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                  labelStyle={{ color: '#f1f5f9' }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Issues Reported"
                  stroke="#10b981"
                  fill="url(#ecoGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Radar chart — top ward */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
            <h2 className="text-lg font-bold text-slate-200 mb-1">
              {topWard?.zoneName ?? 'Top Ward'} Score Breakdown
            </h2>
            <p className="text-slate-500 text-xs mb-4">Score across 4 environmental dimensions</p>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ward leaderboard */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6">
          <h2 className="text-lg font-bold text-slate-200 mb-4">Ward Environmental Scores</h2>
          <div className="space-y-3">
            {wardScores.map((ward: any, i: number) => {
              const grade  = getGrade(ward.overallScore);
              const config = GRADE_CONFIG[grade];
              return (
                <div key={ward.zoneId} className="flex items-center gap-4">
                  <span className="text-slate-500 text-sm w-6 text-right">{i + 1}</span>
                  <span className="text-slate-200 font-medium flex-1">{ward.zoneName}</span>
                  <div className="flex-1 max-w-xs">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Road {ward.roadQualityScore?.toFixed(0)}</span>
                      <span>Clean {ward.cleanlinessScore?.toFixed(0)}</span>
                      <span>Green {ward.greenCoverScore?.toFixed(0)}</span>
                    </div>
                    <div className="bg-slate-800 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{ width: `${ward.overallScore}%`, backgroundColor: config.color }}
                      />
                    </div>
                  </div>
                  <span className="text-slate-300 font-bold w-12 text-right">
                    {ward.overallScore?.toFixed(1)}
                  </span>
                  <span
                    className="text-xs font-black px-2 py-1 rounded-lg w-8 text-center"
                    style={{ backgroundColor: config.color + '20', color: config.color }}
                  >
                    {grade}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
