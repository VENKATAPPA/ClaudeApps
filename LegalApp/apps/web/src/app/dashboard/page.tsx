"use client";

import { motion } from "framer-motion";
import {
  Scale,
  Fingerprint,
  Brain,
  AlertTriangle,
  TrendingUp,
  Clock,
  FileSearch,
  CheckCircle,
  Activity,
  Gavel,
  ArrowUpRight,
  ArrowRight,
  Users,
  Shield,
  Zap,
  Calendar,
  BarChart2,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const caseActivityData = [
  { month: "Oct", cases: 42, evidence: 180, insights: 67 },
  { month: "Nov", cases: 58, evidence: 240, insights: 89 },
  { month: "Dec", cases: 51, evidence: 210, insights: 78 },
  { month: "Jan", cases: 73, evidence: 320, insights: 114 },
  { month: "Feb", cases: 89, evidence: 410, insights: 156 },
  { month: "Mar", cases: 94, evidence: 480, insights: 187 },
];

const caseTypeData = [
  { name: "Criminal", value: 34, color: "#ef4444" },
  { name: "Civil", value: 28, color: "#4f6aff" },
  { name: "Corporate", value: 19, color: "#8b5cf6" },
  { name: "Investigation", value: 12, color: "#f59e0b" },
  { name: "Compliance", value: 7, color: "#10b981" },
];

const recentCases = [
  {
    id: "CRM-2024-0247",
    title: "State vs. Mehta — Financial Fraud",
    type: "Criminal",
    priority: "critical",
    hearing: "Tomorrow 10:30 AM",
    status: "hearing_scheduled",
    ai: "Deepfake detected in evidence",
  },
  {
    id: "CIV-2024-0189",
    title: "TechCorp IP Dispute — Delhi HC",
    type: "Civil",
    priority: "high",
    hearing: "Dec 18, 2024",
    status: "active",
    ai: "3 precedents found",
  },
  {
    id: "INV-2024-0056",
    title: "Cyber Fraud Network Investigation",
    type: "Investigation",
    priority: "critical",
    hearing: "Ongoing",
    status: "active",
    ai: "12 entities linked",
  },
  {
    id: "CMP-2024-0034",
    title: "SEBI Compliance Review — FinServ Ltd",
    type: "Compliance",
    priority: "high",
    hearing: "Dec 22, 2024",
    status: "under_review",
    ai: "4 violations flagged",
  },
];

const aiAlerts = [
  {
    level: "critical",
    title: "Deepfake Evidence Detected",
    desc: "Video evidence in Case #CRM-2024-0089 shows AI manipulation (94% confidence)",
    time: "2m ago",
    icon: AlertTriangle,
  },
  {
    level: "warning",
    title: "DPDP Compliance Gap",
    desc: "Client data retention policy exceeds DPDP Act 2023 limits",
    time: "1h ago",
    icon: Shield,
  },
  {
    level: "info",
    title: "eDiscovery Batch Complete",
    desc: "1,247 documents analyzed — 89 marked hot, 34 privileged",
    time: "2h ago",
    icon: FileSearch,
  },
  {
    level: "success",
    title: "Blockchain Verification Complete",
    desc: "Chain of custody verified for 47 evidence items",
    time: "3h ago",
    icon: CheckCircle,
  },
];

export default function DashboardPage() {
  return (
    <AppLayout title="Command Center" subtitle="Real-time platform intelligence and case overview">
      <div className="space-y-6 animate-fade-in">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Active Cases",
              value: "247",
              change: "+12 this week",
              trend: "up",
              icon: Scale,
              color: "from-blue-500 to-cyan-500",
              href: "/cases",
            },
            {
              label: "Evidence Items",
              value: "12,891",
              change: "+847 this week",
              trend: "up",
              icon: Fingerprint,
              color: "from-purple-500 to-pink-500",
              href: "/evidence",
            },
            {
              label: "AI Insights",
              value: "1,204",
              change: "+34% this month",
              trend: "up",
              icon: Brain,
              color: "from-nyaya-500 to-purple-500",
              href: "/copilot",
            },
            {
              label: "Critical Alerts",
              value: "7",
              change: "3 unresolved",
              trend: "critical",
              icon: AlertTriangle,
              color: "from-red-500 to-orange-500",
              href: "/notifications",
            },
          ].map((m, i) => {
            const Icon = m.icon;
            return (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Link href={m.href} className="stat-card block group">
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className={`w-9 h-9 rounded-lg bg-gradient-to-br ${m.color} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <p className="text-2xl font-bold text-foreground mb-0.5">{m.value}</p>
                  <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
                  <p
                    className={`text-xs font-medium ${
                      m.trend === "critical" ? "text-red-400" : "text-green-400"
                    }`}
                  >
                    {m.change}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "eDiscovery Queue", value: "3,241", sub: "docs pending review", icon: FileSearch, color: "text-blue-400" },
            { label: "Upcoming Hearings", value: "18", sub: "in next 7 days", icon: Calendar, color: "text-yellow-400" },
            { label: "Compliance Score", value: "87%", sub: "across 5 frameworks", icon: Shield, color: "text-green-400" },
            { label: "Team Members", value: "34", sub: "across 8 departments", icon: Users, color: "text-purple-400" },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="glass-card p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <div>
                  <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
                  <p className="text-[11px] text-muted-foreground">{m.label}</p>
                  <p className="text-[10px] text-muted-foreground">{m.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Case Activity Chart */}
          <div className="lg:col-span-2 glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-sm">Case & Evidence Activity</h3>
                <p className="text-xs text-muted-foreground">Last 6 months</p>
              </div>
              <BarChart2 className="w-4 h-4 text-muted-foreground" />
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={caseActivityData}>
                <defs>
                  <linearGradient id="colorCases" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f6aff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f6aff" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorEvidence" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(224 71% 6%)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="cases" stroke="#4f6aff" fill="url(#colorCases)" strokeWidth={2} />
                <Area type="monotone" dataKey="insights" stroke="#8b5cf6" fill="url(#colorEvidence)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Case Type Distribution */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-sm">Case Distribution</h3>
                <p className="text-xs text-muted-foreground">By type</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={caseTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {caseTypeData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(224 71% 6%)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {caseTypeData.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-muted-foreground">{d.name}</span>
                  </div>
                  <span className="font-medium">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Content Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Cases */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-sm">Recent Cases</h3>
                <p className="text-xs text-muted-foreground">Latest activity</p>
              </div>
              <Link href="/cases" className="text-xs text-primary hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {recentCases.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-white/3 hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                      c.priority === "critical" ? "bg-red-500" : "bg-yellow-500"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs text-muted-foreground font-mono">{c.id}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-muted-foreground">
                        {c.type}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-foreground truncate">{c.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {c.hearing}
                      </span>
                      <span className="text-[10px] text-primary flex items-center gap-1">
                        <Brain className="w-3 h-3" /> {c.ai}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Alerts */}
          <div className="ai-panel p-5">
            <div className="flex items-center justify-between mb-4 relative">
              <div>
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <Zap className="w-4 h-4 text-primary" />
                  AI Intelligence Alerts
                </h3>
                <p className="text-xs text-muted-foreground">Real-time AI monitoring</p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-green-400">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                Live
              </div>
            </div>
            <div className="space-y-3 relative">
              {aiAlerts.map((a, i) => {
                const Icon = a.icon;
                const colorMap: Record<string, string> = {
                  critical: "text-red-400 bg-red-500/10 border-red-500/20",
                  warning: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
                  info: "text-blue-400 bg-blue-500/10 border-blue-500/20",
                  success: "text-green-400 bg-green-500/10 border-green-500/20",
                };
                return (
                  <div
                    key={i}
                    className={`flex gap-3 p-3 rounded-lg border ${colorMap[a.level]}`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium">{a.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{a.desc}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{a.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-card p-5">
          <h3 className="font-semibold text-sm mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { href: "/cases/new", icon: Scale, label: "New Case", color: "text-blue-400" },
              { href: "/evidence/upload", icon: Fingerprint, label: "Upload Evidence", color: "text-purple-400" },
              { href: "/ediscovery/new", icon: FileSearch, label: "Start eDiscovery", color: "text-cyan-400" },
              { href: "/investigation/new", icon: Activity, label: "New Investigation", color: "text-orange-400" },
              { href: "/copilot", icon: Brain, label: "AI Copilot", color: "text-primary" },
              { href: "/research", icon: Gavel, label: "Legal Research", color: "text-green-400" },
              { href: "/compliance", icon: Shield, label: "Compliance", color: "text-yellow-400" },
              { href: "/forensics", icon: TrendingUp, label: "Forensics", color: "text-pink-400" },
            ].map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.href}
                  href={a.href}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/3 hover:bg-white/6 hover:border hover:border-white/15 transition-all text-center group"
                >
                  <Icon className={`w-5 h-5 ${a.color} group-hover:scale-110 transition-transform`} />
                  <span className="text-[11px] text-muted-foreground group-hover:text-foreground transition-colors leading-tight">
                    {a.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
