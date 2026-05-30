'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Scale, MessageSquare, FileText, Building2, ArrowUpRight, ArrowDownRight, Loader2, MapPin } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface DashboardData {
  summary: {
    totalUsers: number;
    totalChatSessions: number;
    totalCaseAnalyses: number;
    totalDocuments: number;
    avgAiResponseTime: number;
    userGrowth: number;
  };
  casesByType: Array<{ type: string; count: number }>;
  chatsByDay: Array<{ date: string; sessions: number; messages: number }>;
  courtBacklog: Array<{ court: string; pendingCases: number; trend: number }>;
  topLegalTopics: Array<{ topic: string; searches: number; percentChange: number }>;
  usersByType: Array<{ type: string; count: number }>;
  stateHeatmap: Array<{ state: string; caseLoad: number }>;
}

const COLORS = ['#F97316', '#3B82F6', '#10B981', '#8B5CF6', '#EF4444', '#F59E0B'];

const StatCard = ({ title, value, icon: Icon, change, unit = '' }: {
  title: string;
  value: number;
  icon: React.ElementType;
  change?: number;
  unit?: string;
}) => (
  <div className="card">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
          {value.toLocaleString('en-IN')}{unit}
        </p>
        {change !== undefined && (
          <div className={`flex items-center gap-1 mt-1 text-sm ${change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
            {change >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {Math.abs(change)}% vs last month
          </div>
        )}
      </div>
      <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/30">
        <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
      </div>
    </div>
  </div>
);

export default function AnalyticsPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/api/v1/analytics/dashboard?range=${timeRange}`);
        setData(res.data);
      } catch {
        // mock data for dev
        setData(getMockData());
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [timeRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-primary-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-500">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="p-6 overflow-y-auto h-full">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold font-playfair text-gray-900 dark:text-white">Legal Analytics</h1>
            <p className="text-gray-500 text-sm mt-0.5">Platform usage and legal trends across India</p>
          </div>
          <div className="flex gap-2">
            {(['7d', '30d', '90d'] as const).map(r => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === r
                    ? 'bg-primary-600 text-white'
                    : 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {r === '7d' ? 'Last 7 days' : r === '30d' ? 'Last 30 days' : 'Last 90 days'}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <StatCard title="Total Users" value={data.summary.totalUsers} icon={Users} change={data.summary.userGrowth} />
          <StatCard title="AI Chat Sessions" value={data.summary.totalChatSessions} icon={MessageSquare} change={12} />
          <StatCard title="Case Analyses" value={data.summary.totalCaseAnalyses} icon={Scale} change={8} />
          <StatCard title="Documents" value={data.summary.totalDocuments} icon={FileText} change={15} />
          <StatCard title="Avg AI Response" value={data.summary.avgAiResponseTime} icon={TrendingUp} unit="s" />
          <StatCard title="Courts Tracked" value={25} icon={Building2} />
        </div>

        {/* Row 1: Chat Activity + Cases by Type */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          <div className="col-span-2 card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">AI Chat Activity</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={data.chatsByDay}>
                <defs>
                  <linearGradient id="sessionsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="messagesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="sessions" stroke="#3B82F6" fill="url(#sessionsGrad)" name="Sessions" />
                <Area type="monotone" dataKey="messages" stroke="#F97316" fill="url(#messagesGrad)" name="Messages" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Cases by Type</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={data.casesByType} cx="50%" cy="50%" outerRadius={80} dataKey="count" nameKey="type" label={({ type, percent }) => `${type}: ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                  {data.casesByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 2: Court Backlog + Top Topics */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary-500" />
              Court Case Backlog
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.courtBacklog} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="court" tick={{ fontSize: 11 }} width={100} />
                <Tooltip />
                <Bar dataKey="pendingCases" fill="#3B82F6" name="Pending Cases" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              Trending Legal Topics
            </h3>
            <div className="space-y-3">
              {data.topLegalTopics.map((topic, i) => (
                <div key={topic.topic} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-5">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{topic.topic}</span>
                      <div className={`flex items-center gap-0.5 text-xs font-medium ${topic.percentChange >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {topic.percentChange >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {Math.abs(topic.percentChange)}%
                      </div>
                    </div>
                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full">
                      <div
                        className="h-full rounded-full bg-primary-500"
                        style={{ width: `${Math.min(100, (topic.searches / data.topLegalTopics[0].searches) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 w-12 text-right">{topic.searches.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: User Distribution */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary-500" />
            User Distribution by Type
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.usersByType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="type" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Users" radius={[6, 6, 0, 0]}>
                {data.usersByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function getMockData(): DashboardData {
  return {
    summary: {
      totalUsers: 48_230,
      totalChatSessions: 1_24_000,
      totalCaseAnalyses: 18_400,
      totalDocuments: 76_800,
      avgAiResponseTime: 3.2,
      userGrowth: 23,
    },
    casesByType: [
      { type: 'Criminal', count: 42 },
      { type: 'Civil', count: 28 },
      { type: 'Constitutional', count: 15 },
      { type: 'Family', count: 10 },
      { type: 'Corporate', count: 5 },
    ],
    chatsByDay: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      sessions: Math.floor(3000 + Math.random() * 2000),
      messages: Math.floor(12000 + Math.random() * 8000),
    })),
    courtBacklog: [
      { court: 'Supreme Court', pendingCases: 79892, trend: -2 },
      { court: 'Delhi HC', pendingCases: 156000, trend: 3 },
      { court: 'Bombay HC', pendingCases: 312000, trend: -1 },
      { court: 'Allahabad HC', pendingCases: 780000, trend: 5 },
      { court: 'Madras HC', pendingCases: 210000, trend: -4 },
    ],
    topLegalTopics: [
      { topic: 'Property Disputes', searches: 12400, percentChange: 8 },
      { topic: 'POCSO Act', searches: 9800, percentChange: 22 },
      { topic: 'GST Compliance', searches: 8700, percentChange: -3 },
      { topic: 'Domestic Violence', searches: 7600, percentChange: 15 },
      { topic: 'Consumer Protection', searches: 6900, percentChange: 11 },
    ],
    usersByType: [
      { type: 'Citizens', count: 28400 },
      { type: 'Lawyers', count: 12600 },
      { type: 'Researchers', count: 4200 },
      { type: 'Law Firms', count: 1800 },
      { type: 'Government', count: 980 },
      { type: 'Judges', count: 250 },
    ],
    stateHeatmap: [],
  };
}
