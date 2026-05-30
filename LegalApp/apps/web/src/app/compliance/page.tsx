"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Brain,
  FileText,
  BarChart3,
  ChevronRight,
  Plus,
  RefreshCw,
  Zap,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { cn } from "@/lib/utils";
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from "recharts";

const frameworks = [
  {
    id: "dpdp",
    name: "DPDP Act 2023",
    fullName: "Digital Personal Data Protection Act",
    score: 73,
    status: "partial",
    controls: { total: 42, compliant: 31, partial: 7, non_compliant: 4 },
    lastAssessed: "2024-12-01",
    nextReview: "2025-01-15",
    criticalGaps: 2,
    color: "#4f6aff",
  },
  {
    id: "sebi",
    name: "SEBI LODR",
    fullName: "SEBI Listing Obligations & Disclosure Requirements",
    score: 89,
    status: "compliant",
    controls: { total: 38, compliant: 34, partial: 3, non_compliant: 1 },
    lastAssessed: "2024-11-20",
    nextReview: "2025-02-01",
    criticalGaps: 0,
    color: "#10b981",
  },
  {
    id: "rbi",
    name: "RBI Guidelines",
    fullName: "RBI IT Security & Cyber Security Framework",
    score: 81,
    status: "compliant",
    controls: { total: 56, compliant: 45, partial: 8, non_compliant: 3 },
    lastAssessed: "2024-11-15",
    nextReview: "2025-01-30",
    criticalGaps: 1,
    color: "#8b5cf6",
  },
  {
    id: "aml",
    name: "AML / PMLA",
    fullName: "Anti-Money Laundering (Prevention of Money Laundering Act)",
    score: 67,
    status: "partial",
    controls: { total: 34, compliant: 23, partial: 8, non_compliant: 3 },
    lastAssessed: "2024-11-10",
    nextReview: "2024-12-31",
    criticalGaps: 3,
    color: "#f59e0b",
  },
];

const recentViolations = [
  {
    framework: "DPDP Act 2023",
    control: "Article 6 — Consent Management",
    description: "User consent records incomplete for 2,341 data subjects",
    severity: "high",
    discovered: "2024-12-08",
    dueDate: "2024-12-20",
    assignee: "Data Protection Team",
  },
  {
    framework: "AML / PMLA",
    control: "Section 12A — CDD Enhanced",
    description: "Customer Due Diligence not completed for 47 high-risk accounts",
    severity: "critical",
    discovered: "2024-12-05",
    dueDate: "2024-12-15",
    assignee: "Compliance Team",
  },
  {
    framework: "DPDP Act 2023",
    control: "Article 17 — Data Localization",
    description: "3 data processing agreements with foreign vendors lack India data residency clauses",
    severity: "medium",
    discovered: "2024-12-02",
    dueDate: "2025-01-15",
    assignee: "Legal Team",
  },
];

export default function CompliancePage() {
  const [activeFramework, setActiveFramework] = useState("dpdp");
  const fw = frameworks.find((f) => f.id === activeFramework) ?? frameworks[0];

  const gaugeData = [
    { name: "Score", value: fw.score, fill: fw.color },
  ];

  return (
    <AppLayout
      title="Compliance & Governance"
      subtitle="DPDP, AML, SEBI, RBI compliance monitoring with AI-powered gap analysis"
    >
      <div className="space-y-6 animate-fade-in">
        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Overall Compliance",
              value: "78%",
              trend: "+3%",
              up: true,
              icon: Shield,
              color: "text-green-400",
            },
            {
              label: "Critical Violations",
              value: "6",
              trend: "-2 this week",
              up: false,
              icon: AlertTriangle,
              color: "text-red-400",
            },
            {
              label: "Controls Assessed",
              value: "170",
              trend: "Across 4 frameworks",
              up: true,
              icon: ClipboardCheck,
              color: "text-blue-400",
            },
            {
              label: "AI Recommendations",
              value: "23",
              trend: "Actionable insights",
              up: true,
              icon: Brain,
              color: "text-purple-400",
            },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass-card p-4"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`w-4 h-4 ${s.color}`} />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className={cn("text-[11px] mt-0.5 flex items-center gap-1", s.up ? "text-green-400" : "text-red-400")}>
                  {s.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {s.trend}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Framework List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Frameworks</h3>
              <button className="flex items-center gap-1.5 px-2 h-7 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {frameworks.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveFramework(f.id)}
                className={cn(
                  "w-full text-left glass-card p-4 transition-all",
                  activeFramework === f.id && "border-primary/30 bg-primary/5"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-xs">{f.name}</span>
                  <span
                    className={cn(
                      "text-xs font-bold",
                      f.score >= 80 ? "text-green-400" : f.score >= 60 ? "text-yellow-400" : "text-red-400"
                    )}
                  >
                    {f.score}%
                  </span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${f.score}%`, background: f.color }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{f.controls.compliant} compliant</span>
                  {f.criticalGaps > 0 && (
                    <span className="text-red-400">{f.criticalGaps} critical gaps</span>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Framework Details */}
          <div className="lg:col-span-3 space-y-5">
            {/* Header */}
            <div className="glass-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-base">{fw.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{fw.fullName}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Last assessed: {fw.lastAssessed}
                    </span>
                    <span className="flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" /> Next review: {fw.nextReview}
                    </span>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-4xl font-bold" style={{ color: fw.color }}>
                    {fw.score}%
                  </p>
                  <p className="text-xs text-muted-foreground">Compliance Score</p>
                </div>
              </div>

              {/* Control Summary */}
              <div className="grid grid-cols-4 gap-3 mt-4">
                {[
                  { label: "Total Controls", value: fw.controls.total, color: "text-foreground" },
                  { label: "Compliant", value: fw.controls.compliant, color: "text-green-400" },
                  { label: "Partial", value: fw.controls.partial, color: "text-yellow-400" },
                  { label: "Non-Compliant", value: fw.controls.non_compliant, color: "text-red-400" },
                ].map((c) => (
                  <div key={c.label} className="text-center p-3 bg-white/3 rounded-xl">
                    <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{c.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Compliance Insights */}
            <div className="ai-panel p-5 rounded-xl">
              <div className="flex items-center gap-2 mb-3 relative">
                <Zap className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">AI Compliance Intelligence</h3>
              </div>
              <div className="space-y-3 relative">
                {[
                  {
                    type: "critical",
                    title: "Consent Management Gap — DPDP Article 6",
                    recommendation:
                      "Implement granular consent management system with audit trail. Estimated remediation: 2-3 weeks. Risk: Regulatory fine up to ₹250 Cr.",
                  },
                  {
                    type: "warning",
                    title: "Data Retention Policy Exceeds DPDP Limits",
                    recommendation:
                      "Current retention periods for customer data (7 years) exceed DPDP prescribed limits. Update retention schedule and implement automated purging.",
                  },
                  {
                    type: "info",
                    title: "AML Transaction Monitoring Enhancement",
                    recommendation:
                      "AI-powered anomaly detection can reduce false positive rate by 67%. Recommend upgrading transaction monitoring rules.",
                  },
                ].map((insight, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex gap-3 p-3 rounded-lg border",
                      insight.type === "critical"
                        ? "bg-red-500/10 border-red-500/20"
                        : insight.type === "warning"
                        ? "bg-yellow-500/10 border-yellow-500/20"
                        : "bg-blue-500/10 border-blue-500/20"
                    )}
                  >
                    {insight.type === "critical" ? (
                      <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    ) : insight.type === "warning" ? (
                      <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Brain className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-foreground">{insight.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{insight.recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Violations */}
            <div className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm">Recent Violations & Gaps</h3>
                <button className="text-xs text-primary hover:underline">View all</button>
              </div>
              <div className="space-y-3">
                {recentViolations.map((v, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-colors cursor-pointer">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded-full",
                          v.severity === "critical"
                            ? "badge-critical"
                            : v.severity === "high"
                            ? "text-orange-400 bg-orange-500/20"
                            : "badge-warning"
                        )}
                      >
                        {v.severity}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{v.framework}</span>
                    </div>
                    <p className="text-xs font-medium text-foreground">{v.control}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{v.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                      <span>Due: {v.dueDate}</span>
                      <span>→ {v.assignee}</span>
                      <button className="ml-auto text-primary hover:underline flex items-center gap-1">
                        Remediate <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
