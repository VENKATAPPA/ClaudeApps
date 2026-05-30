import { useAppSelector } from '../store/hooks';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#8b5cf6','#ec4899','#14b8a6'];

const fallback = [
  { name: 'Pothole', value: 3241 },
  { name: 'Garbage', value: 2108 },
  { name: 'RoadCrack', value: 1820 },
  { name: 'BrokenRoad', value: 1372 },
  { name: 'FallenTree', value: 847 },
  { name: 'Waterlogging', value: 619 },
  { name: 'Manhole', value: 432 },
  { name: 'Other', value: 408 },
];

export default function IssueTypeChart() {
  const { summary } = useAppSelector(s => s.analytics);
  const data = summary?.issuesByType
    ? Object.entries(summary.issuesByType).map(([name, value]) => ({ name, value }))
    : fallback;

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Issues by Type</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }}
            cursor={{ fill: '#334155' }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
