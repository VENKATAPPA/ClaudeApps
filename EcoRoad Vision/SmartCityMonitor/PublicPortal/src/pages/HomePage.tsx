import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchDashboard } from '../store/analyticsSlice';
import StatCard from '../components/StatCard';
import IssueTypeChart from '../components/IssueTypeChart';
import WeeklyTrendChart from '../components/WeeklyTrendChart';
import LeaderboardCard from '../components/LeaderboardCard';

const features = [
  { icon: '🤖', title: 'AI-Powered Detection', desc: 'YOLOv8 detects potholes, garbage, fallen trees and 10+ other issues automatically while riders travel.' },
  { icon: '🗺️', title: 'Live GIS Mapping', desc: 'Real-time maps with heatmaps, clustering, and ward-level filtering for instant situational awareness.' },
  { icon: '📱', title: 'Mobile Scanning', desc: 'Continuous road scanning via mobile camera — works offline and auto-syncs when connected.' },
  { icon: '⚡', title: 'Real-time Alerts', desc: 'SignalR-powered live updates push critical alerts to supervisors and municipal workers instantly.' },
  { icon: '🌿', title: 'Environmental Scoring', desc: 'Per-ward cleanliness, road quality and green cover scores updated daily for transparency.' },
  { icon: '🏆', title: 'Citizen Rewards', desc: 'Gamified contribution system rewards volunteers, riders, and citizens for helping the city.' },
];

const issueCategories = [
  { icon: '🕳️', label: 'Potholes',        count: 3241, color: 'from-red-500/20 to-red-600/20 border-red-500/30' },
  { icon: '🗑️', label: 'Garbage',          count: 2108, color: 'from-orange-500/20 to-orange-600/20 border-orange-500/30' },
  { icon: '🌳', label: 'Fallen Trees',     count:  847, color: 'from-green-500/20 to-green-600/20 border-green-500/30' },
  { icon: '💧', label: 'Waterlogging',     count:  619, color: 'from-blue-500/20 to-blue-600/20 border-blue-500/30' },
  { icon: '🕳', label: 'Open Manholes',    count:  432, color: 'from-purple-500/20 to-purple-600/20 border-purple-500/30' },
  { icon: '🚧', label: 'Broken Roads',     count: 1372, color: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30' },
];

export default function HomePage() {
  const dispatch = useAppDispatch();
  const { summary, loading } = useAppSelector(s => s.analytics);
  const heroRef = useRef(null);
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true });

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
          <div className="absolute inset-0 opacity-30"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #10b98133 0%, transparent 50%), radial-gradient(circle at 80% 20%, #06b6d433 0%, transparent 50%)' }} />
        </div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'linear-gradient(#10b981 1px, transparent 1px), linear-gradient(90deg, #10b981 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              AI-Powered Smart City Monitoring — Live
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight">
              <span className="text-white">Making Cities</span>
              <br />
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Safer & Cleaner
              </span>
            </h1>

            <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
              EcoRoad Vision uses AI, mobile scanning, and GIS mapping to automatically detect road damage, garbage, fallen trees, and environmental problems — transforming citizens into smart city contributors.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <NavLink
                to="/map"
                className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-xl font-bold text-lg hover:opacity-90 transition-all hover:scale-105 shadow-lg shadow-emerald-500/25"
              >
                🗺️ View Live Map
              </NavLink>
              <NavLink
                to="/analytics"
                className="px-8 py-4 bg-slate-700/50 border border-slate-600 text-slate-200 rounded-xl font-bold text-lg hover:bg-slate-700 transition-all hover:scale-105"
              >
                📊 Explore Analytics
              </NavLink>
              <NavLink
                to="/reports"
                className="px-8 py-4 bg-slate-700/50 border border-emerald-500/30 text-emerald-400 rounded-xl font-bold text-lg hover:bg-emerald-500/10 transition-all hover:scale-105"
              >
                📍 Report an Issue
              </NavLink>
            </div>
          </motion.div>

          {/* Floating stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { v: summary?.totalIssues ?? '12,847',    l: 'Issues Detected',  c: 'text-red-400' },
              { v: summary?.resolvedIssues ?? '9,203',  l: 'Issues Resolved',  c: 'text-emerald-400' },
              { v: summary?.totalTrees ?? '34,512',     l: 'Trees Mapped',     c: 'text-green-400' },
              { v: summary?.todayDetections ?? '148',   l: 'Today\'s Scans',   c: 'text-cyan-400' },
            ].map(({ v, l, c }) => (
              <div key={l} className="bg-slate-800/50 border border-slate-700/50 backdrop-blur rounded-xl p-4">
                <div className={`text-2xl font-bold font-mono ${c}`}>{loading ? '...' : v}</div>
                <div className="text-sm text-slate-400 mt-1">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Issue Categories */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-3">What We Detect</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Our AI model identifies 14 categories of road and environmental issues in real-time
            </p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {issueCategories.map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`bg-gradient-to-br ${cat.color} border rounded-xl p-4 text-center hover:scale-105 transition-transform cursor-pointer`}
              >
                <div className="text-3xl mb-2">{cat.icon}</div>
                <div className="text-sm font-semibold text-slate-200">{cat.label}</div>
                <div className="text-xs text-slate-400 mt-1 font-mono">{cat.count.toLocaleString()}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-3">Platform Features</h2>
            <p className="text-slate-400">Enterprise-grade tools for modern smart city management</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 hover:border-emerald-500/30 hover:bg-slate-800/80 transition-all group"
              >
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Charts Section */}
      <section ref={statsRef} className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={statsInView ? { opacity: 1, y: 0 } : {}}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-3">Live Analytics</h2>
            <p className="text-slate-400">Real-time data from our monitoring network</p>
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <IssueTypeChart />
            <WeeklyTrendChart />
          </div>
        </div>
      </section>

      {/* Leaderboard */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-3">Ward Cleanliness Leaderboard</h2>
            <p className="text-slate-400">Rankings based on road quality, cleanliness, and green cover scores</p>
          </motion.div>
          <LeaderboardCard />
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-emerald-900/30 to-cyan-900/30 border-y border-emerald-500/20">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-white mb-4">Join the Movement</h2>
            <p className="text-slate-300 mb-8 text-lg">
              Download the mobile app and start contributing to a smarter, cleaner city today.
              Every scan you make helps the municipality act faster.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-xl font-bold text-lg hover:opacity-90 transition-all shadow-lg shadow-emerald-500/25">
                📱 Download Mobile App
              </button>
              <NavLink to="/citizens" className="px-8 py-4 border border-emerald-500/50 text-emerald-400 rounded-xl font-bold text-lg hover:bg-emerald-500/10 transition-all">
                👥 Become a Volunteer
              </NavLink>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
