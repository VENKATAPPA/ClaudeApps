import { motion } from 'framer-motion';

const wards = [
  { rank: 1, name: 'Central Ward', score: 87, grade: 'A',  change: +3.2, badge: '🥇' },
  { rank: 2, name: 'North Ward',   score: 74, grade: 'B',  change: +1.5, badge: '🥈' },
  { rank: 3, name: 'East Ward',    score: 68, grade: 'C',  change: -0.8, badge: '🥉' },
  { rank: 4, name: 'South Ward',   score: 61, grade: 'C',  change: +2.1, badge: '4️⃣' },
  { rank: 5, name: 'West Ward',    score: 55, grade: 'D',  change: -1.2, badge: '5️⃣' },
];

const gradeColors: Record<string, string> = {
  'A+': 'text-emerald-400 bg-emerald-500/20',
  A: 'text-green-400 bg-green-500/20',
  B: 'text-blue-400 bg-blue-500/20',
  C: 'text-yellow-400 bg-yellow-500/20',
  D: 'text-orange-400 bg-orange-500/20',
  F: 'text-red-400 bg-red-500/20',
};

export default function LeaderboardCard() {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700/50">
        <h3 className="font-semibold text-white">🏆 Ward Environmental Leaderboard</h3>
        <p className="text-xs text-slate-400 mt-0.5">Updated daily based on AI detections and resolutions</p>
      </div>
      <div className="divide-y divide-slate-700/30">
        {wards.map((ward, i) => (
          <motion.div
            key={ward.rank}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-4 px-6 py-4 hover:bg-slate-700/20 transition-colors"
          >
            <div className="text-xl w-8 text-center">{ward.badge}</div>
            <div className="flex-1">
              <div className="font-medium text-slate-200">{ward.name}</div>
              <div className="mt-1 flex items-center gap-2">
                <div className="flex-1 max-w-32 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-1000"
                    style={{ width: `${ward.score}%` }}
                  />
                </div>
                <span className="text-xs text-slate-400 font-mono">{ward.score}/100</span>
              </div>
            </div>
            <span className={`px-2 py-0.5 rounded text-xs font-bold ${gradeColors[ward.grade] ?? 'text-slate-400'}`}>
              {ward.grade}
            </span>
            <span className={`text-xs font-medium ${ward.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {ward.change >= 0 ? '↑' : '↓'} {Math.abs(ward.change)}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
