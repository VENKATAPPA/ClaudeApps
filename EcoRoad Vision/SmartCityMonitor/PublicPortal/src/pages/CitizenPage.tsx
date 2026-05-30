import React, { useEffect, useState } from 'react';
import api from '../services/api';

const BADGE_TIERS = [
  { min: 500, label: 'Platinum',  icon: '💎', color: '#e0f2fe' },
  { min: 200, label: 'Gold',      icon: '🥇', color: '#fef08a' },
  { min: 50,  label: 'Silver',    icon: '🥈', color: '#e2e8f0' },
  { min: 0,   label: 'Bronze',    icon: '🥉', color: '#f59e0b' },
];

function getBadge(score: number) {
  return BADGE_TIERS.find(t => score >= t.min) ?? BADGE_TIERS[3];
}

export default function CitizenPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    api.get('/analytics/leaderboard', { params: { limit: 20 } })
      .then(r => setLeaderboard(r.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero */}
      <div className="bg-gradient-to-br from-violet-950 to-slate-950 py-20 px-6 text-center">
        <div className="text-6xl mb-4">🏆</div>
        <h1 className="text-4xl font-black text-white mb-3">Citizen Leaderboard</h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          Our city's top contributors. Every scan, report, and upvote earns points toward recognition.
        </p>
      </div>

      {/* Badge tiers */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h2 className="text-xl font-black text-white text-center mb-6">Contribution Tiers</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {BADGE_TIERS.map(tier => (
            <div
              key={tier.label}
              className="bg-slate-900 rounded-2xl p-5 border border-slate-800 text-center"
            >
              <div className="text-4xl mb-2">{tier.icon}</div>
              <p className="font-bold text-slate-200">{tier.label}</p>
              <p className="text-xs text-slate-500 mt-1">
                {tier.min === 0 ? '0–49' : tier.min === 500 ? '500+' : `${tier.min}–${tier.min === 50 ? 199 : 499}`} points
              </p>
            </div>
          ))}
        </div>

        {/* Leaderboard */}
        <h2 className="text-xl font-black text-white mb-4">Top Contributors This Month</h2>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {leaderboard.map((entry: any, i: number) => {
              const badge = getBadge(entry.score ?? 0);
              return (
                <div
                  key={entry.userId ?? i}
                  className={`bg-slate-900 rounded-2xl border p-4 flex items-center gap-4 ${
                    i === 0 ? 'border-yellow-500/40' :
                    i === 1 ? 'border-slate-400/40' :
                    i === 2 ? 'border-amber-600/40' : 'border-slate-800'
                  }`}
                >
                  <span className="text-2xl w-10 text-center">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </span>

                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-200">
                    {entry.fullName?.charAt(0)?.toUpperCase()}
                  </div>

                  <div className="flex-1">
                    <p className="font-bold text-slate-200">{entry.fullName}</p>
                    <p className="text-xs text-slate-500">{entry.role}</p>
                  </div>

                  <span
                    className="text-xs font-bold px-3 py-1 rounded-full"
                    style={{ backgroundColor: badge.color + '20', color: badge.color }}
                  >
                    {badge.icon} {badge.label}
                  </span>

                  <span className="text-emerald-400 font-black text-lg">
                    {(entry.score ?? 0).toLocaleString()}
                  </span>
                  <span className="text-slate-500 text-xs">pts</span>
                </div>
              );
            })}

            {leaderboard.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <p className="text-4xl mb-3">📭</p>
                <p>No leaderboard data yet. Start scanning to earn points!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* How points work */}
      <div className="border-t border-slate-800 bg-slate-900/40 py-12 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-xl font-black text-white text-center mb-6">How Points Are Earned</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: '📡', action: 'AI Scan Detection',  points: '+1 pt' },
              { icon: '📍', action: 'Manual Report',       points: '+2 pts' },
              { icon: '👍', action: 'Issue Upvote',        points: '+0.5 pt' },
              { icon: '✅', action: 'Report Resolved',     points: '+5 pts' },
              { icon: '🌳', action: 'Tree Health Report',  points: '+3 pts' },
              { icon: '🗑️', action: 'Garbage Hotspot ID',  points: '+4 pts' },
            ].map(row => (
              <div key={row.action} className="bg-slate-800/50 rounded-xl p-4 flex items-center gap-3">
                <span className="text-2xl">{row.icon}</span>
                <div className="flex-1">
                  <p className="text-sm text-slate-300">{row.action}</p>
                </div>
                <span className="text-emerald-400 font-bold text-sm">{row.points}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
