'use client'

import { useAppSelector } from '@/store/hooks'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
  MessageSquare, Brain, Search, FileText, TrendingUp, Scale,
  ArrowRight, BookOpen, Gavel, Activity, Users, Clock, Zap
} from 'lucide-react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const QUICK_ACTIONS = [
  { href: '/chat', icon: MessageSquare, label: 'Ask AI Legal Assistant', description: 'Get instant legal guidance', color: 'from-primary-500 to-primary-600', badge: 'AI' },
  { href: '/case-analysis', icon: Brain, label: 'Analyze a Case', description: 'Upload & analyze documents', color: 'from-purple-500 to-purple-600', badge: 'AI' },
  { href: '/search', icon: Search, label: 'Search Legal Database', description: 'Constitution, Acts, Judgments', color: 'from-blue-500 to-blue-600' },
  { href: '/drafting', icon: FileText, label: 'Draft Legal Document', description: 'Bail, Notice, Contract, FIR', color: 'from-green-500 to-green-600', badge: 'AI' },
  { href: '/constitution', icon: BookOpen, label: 'Constitution Explorer', description: 'All 448 Articles indexed', color: 'from-amber-500 to-amber-600' },
  { href: '/judgments', icon: Gavel, label: 'Judgment Analysis', description: 'Upload & summarize judgments', color: 'from-red-500 to-red-600', badge: 'AI' },
]

const chartData = [
  { month: 'Jan', cases: 400, queries: 240 }, { month: 'Feb', cases: 300, queries: 139 },
  { month: 'Mar', cases: 600, queries: 380 }, { month: 'Apr', cases: 800, queries: 430 },
  { month: 'May', cases: 500, queries: 340 }, { month: 'Jun', cases: 900, queries: 500 },
]

const caseTypeData = [
  { name: 'Criminal', value: 38, color: '#ef4444' }, { name: 'Civil', value: 25, color: '#3b82f6' },
  { name: 'Family', value: 15, color: '#8b5cf6' }, { name: 'Property', value: 12, color: '#f59e0b' },
  { name: 'Others', value: 10, color: '#6b7280' },
]

const recentActivities = [
  { icon: MessageSquare, text: 'AI Chat session started', time: '2 min ago', color: 'text-blue-500' },
  { icon: Brain, text: 'Case analysis completed', time: '15 min ago', color: 'text-purple-500' },
  { icon: Search, text: 'Searched: Section 302 IPC', time: '1 hr ago', color: 'text-green-500' },
  { icon: FileText, text: 'Bail application drafted', time: '3 hr ago', color: 'text-amber-500' },
]

export default function DashboardPage() {
  const { user } = useAppSelector(state => state.auth)

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => apiClient.get('/api/v1/analytics/dashboard').then(r => r.data),
    staleTime: 5 * 60 * 1000,
  })

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-900 via-primary-800 to-saffron-700 p-6 text-white shadow-xl"
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-24 -translate-x-24" />
        </div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-primary-200 text-sm font-medium">Welcome back</p>
            <h1 className="text-2xl font-heading font-bold mt-0.5">
              {user?.fullName} 🙏
            </h1>
            <p className="text-primary-200 text-sm mt-1">
              {user?.userType} • NyayaVerse AI Legal Intelligence Platform
            </p>
            <div className="flex items-center gap-4 mt-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-saffron-300">{stats?.totalAIChats || 142}</p>
                <p className="text-xs text-primary-300">AI Queries</p>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div className="text-center">
                <p className="text-2xl font-bold text-saffron-300">{stats?.totalCaseAnalyses || 28}</p>
                <p className="text-xs text-primary-300">Cases Analyzed</p>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div className="text-center">
                <p className="text-2xl font-bold text-saffron-300">{stats?.totalSearches || 95}</p>
                <p className="text-xs text-primary-300">Searches</p>
              </div>
            </div>
          </div>
          <div className="hidden lg:block">
            <Scale className="w-24 h-24 text-white/20" />
          </div>
        </div>
      </motion.div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Users', value: stats?.activeUsersToday || '2,841', icon: Users, trend: '+12%', color: 'text-blue-600' },
          { label: 'AI Queries Today', value: stats?.chatsThisWeek || '1,204', icon: Zap, trend: '+8%', color: 'text-purple-600' },
          { label: 'Avg Response', value: `${Math.round(stats?.avgResponseTimeMs || 1240)}ms`, icon: Clock, trend: '-5%', color: 'text-green-600' },
          { label: 'AI Confidence', value: `${Math.round((stats?.aiConfidenceAvg || 0.82) * 100)}%`, icon: Activity, trend: '+2%', color: 'text-amber-600' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            <p className={`text-xs mt-1 ${stat.trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
              {stat.trend} from last week
            </p>
          </motion.div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-heading font-bold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((action, i) => (
            <motion.div key={action.href} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
              <Link href={action.href}
                className="card p-5 block group hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-200">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">{action.label}</p>
                      {action.badge && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300">
                          {action.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{action.description}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all flex-shrink-0" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Platform Activity</h3>
            <select className="text-xs text-gray-500 dark:text-gray-400 bg-transparent border-none focus:outline-none">
              <option>Last 6 months</option>
              <option>Last year</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
              <Line type="monotone" dataKey="queries" stroke="#4f46e5" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="cases" stroke="#f97316" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-2 justify-center">
            <span className="flex items-center gap-1.5 text-xs text-gray-500"><span className="w-3 h-0.5 bg-primary-600 block" />AI Queries</span>
            <span className="flex items-center gap-1.5 text-xs text-gray-500"><span className="w-3 h-0.5 bg-saffron-500 block" />Case Analyses</span>
          </div>
        </div>

        {/* Case types */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Case Types</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={caseTypeData} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                paddingAngle={3} dataKey="value">
                {caseTypeData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {caseTypeData.map(item => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="text-gray-600 dark:text-gray-400">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900 dark:text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
          <Link href="/activity" className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="space-y-3">
          {recentActivities.map((activity, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0`}>
                <activity.icon className={`w-4 h-4 ${activity.color}`} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-700 dark:text-gray-300">{activity.text}</p>
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
