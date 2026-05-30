"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Scale,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  Brain,
  Fingerprint,
  FileText,
  Users,
  AlertTriangle,
  ChevronRight,
  MoreHorizontal,
  Tag,
  Gavel,
  ArrowUpRight,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { cn, formatDate, getPriorityColor } from "@/lib/utils";
import Link from "next/link";
import type { LegalCase } from "@/types";

const mockCases: LegalCase[] = [
  {
    id: "1",
    caseNumber: "CRM-2024-0247",
    title: "State of Maharashtra vs. Rajesh Mehta — Financial Fraud & Money Laundering",
    description: "Complex multi-crore financial fraud involving hawala transactions",
    status: "hearing_scheduled",
    priority: "critical",
    caseType: "criminal",
    court: "Bombay High Court",
    filingDate: "2024-03-15",
    nextHearingDate: "2024-12-15T10:30:00",
    assignedAttorneys: [],
    clients: [],
    evidenceCount: 247,
    documentsCount: 1842,
    tasksCount: 12,
    aiRiskScore: 91,
    tags: ["fraud", "money-laundering", "financial"],
    jurisdictions: ["Maharashtra"],
    createdAt: "2024-03-15",
    updatedAt: "2024-12-10",
  },
  {
    id: "2",
    caseNumber: "CIV-2024-0189",
    title: "TechNova India Pvt Ltd vs. InnoSoft Solutions — IP & Trade Secret Dispute",
    description: "Intellectual property theft and breach of confidentiality",
    status: "active",
    priority: "high",
    caseType: "civil",
    court: "High Court of Delhi",
    filingDate: "2024-06-20",
    nextHearingDate: "2024-12-18T11:00:00",
    assignedAttorneys: [],
    clients: [],
    evidenceCount: 89,
    documentsCount: 456,
    tasksCount: 7,
    aiRiskScore: 73,
    tags: ["IP", "trade-secret", "corporate"],
    jurisdictions: ["Delhi"],
    createdAt: "2024-06-20",
    updatedAt: "2024-12-09",
  },
  {
    id: "3",
    caseNumber: "INV-2024-0056",
    title: "Operation Cyber Shield — Ransomware Network Investigation",
    description: "Multi-state cybercrime investigation involving ransomware syndicate",
    status: "active",
    priority: "critical",
    caseType: "investigation",
    court: "CBI Special Court",
    filingDate: "2024-09-01",
    nextHearingDate: undefined,
    assignedAttorneys: [],
    clients: [],
    evidenceCount: 1203,
    documentsCount: 3401,
    tasksCount: 28,
    aiRiskScore: 96,
    tags: ["cybercrime", "ransomware", "multi-state"],
    jurisdictions: ["Delhi", "Mumbai", "Bengaluru"],
    createdAt: "2024-09-01",
    updatedAt: "2024-12-11",
  },
  {
    id: "4",
    caseNumber: "CMP-2024-0034",
    title: "FinServ Capital — SEBI Regulatory Compliance Review",
    description: "SEBI investigation into insider trading and market manipulation",
    status: "under_review",
    priority: "high",
    caseType: "compliance",
    court: "Securities Appellate Tribunal",
    filingDate: "2024-10-05",
    nextHearingDate: "2024-12-22T14:00:00",
    assignedAttorneys: [],
    clients: [],
    evidenceCount: 334,
    documentsCount: 789,
    tasksCount: 9,
    aiRiskScore: 68,
    tags: ["SEBI", "insider-trading", "compliance"],
    jurisdictions: ["Mumbai"],
    createdAt: "2024-10-05",
    updatedAt: "2024-12-08",
  },
  {
    id: "5",
    caseNumber: "ARB-2024-0012",
    title: "Infrastructure Corp vs. State PWD — Contract Dispute Arbitration",
    description: "₹450 Cr infrastructure contract dispute arbitration proceedings",
    status: "active",
    priority: "medium",
    caseType: "arbitration",
    court: "International Centre for Alternative Dispute Resolution",
    filingDate: "2024-07-15",
    nextHearingDate: "2024-12-20T09:30:00",
    assignedAttorneys: [],
    clients: [],
    evidenceCount: 127,
    documentsCount: 623,
    tasksCount: 5,
    aiRiskScore: 45,
    tags: ["arbitration", "infrastructure", "government"],
    jurisdictions: ["Delhi"],
    createdAt: "2024-07-15",
    updatedAt: "2024-12-07",
  },
];

const statusLabels: Record<string, { label: string; class: string }> = {
  active: { label: "Active", class: "badge-success" },
  pending: { label: "Pending", class: "badge-warning" },
  hearing_scheduled: { label: "Hearing Scheduled", class: "bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs px-2 py-0.5 rounded-full" },
  under_review: { label: "Under Review", class: "badge-info" },
  closed: { label: "Closed", class: "text-muted-foreground bg-muted/50 text-xs px-2 py-0.5 rounded-full" },
};

export default function CasesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");

  const filteredCases = mockCases.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === "all" || c.status === selectedFilter || c.priority === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <AppLayout title="Case Management" subtitle="Active legal cases, hearings, and task tracking">
      <div className="space-y-6 animate-fade-in">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cases by name, number, client..."
                className="w-full h-9 pl-9 pr-4 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary/50"
              />
            </div>
            <button className="flex items-center gap-2 px-3 h-9 rounded-lg glass-card border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>
          <Link
            href="/cases/new"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all"
          >
            <Plus className="w-4 h-4" /> New Case
          </Link>
        </div>

        {/* Quick Filters */}
        <div className="flex gap-2 flex-wrap">
          {[
            { value: "all", label: "All Cases" },
            { value: "active", label: "Active" },
            { value: "hearing_scheduled", label: "Hearing Scheduled" },
            { value: "critical", label: "Critical Priority" },
            { value: "under_review", label: "Under Review" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setSelectedFilter(f.value)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                selectedFilter === f.value
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "glass-card text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Cases", value: "247", icon: Scale, color: "text-blue-400" },
            { label: "Critical Priority", value: "14", icon: AlertTriangle, color: "text-red-400" },
            { label: "Hearings This Week", value: "8", icon: Calendar, color: "text-yellow-400" },
            { label: "Pending Tasks", value: "67", icon: Clock, color: "text-purple-400" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="glass-card p-4 flex items-center gap-3">
                <Icon className={`w-5 h-5 flex-shrink-0 ${s.color}`} />
                <div>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cases List */}
        <div className="space-y-3">
          {filteredCases.map((c, i) => {
            const status = statusLabels[c.status] ?? { label: c.status, class: "badge-info" };
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <Link
                  href={`/cases/${c.id}`}
                  className="glass-card p-5 block hover:border-white/20 hover:bg-white/4 transition-all group"
                >
                  <div className="flex items-start gap-4">
                    {/* Priority Indicator */}
                    <div
                      className={cn(
                        "w-1 self-stretch rounded-full flex-shrink-0",
                        c.priority === "critical"
                          ? "bg-red-500"
                          : c.priority === "high"
                          ? "bg-orange-500"
                          : "bg-yellow-500"
                      )}
                    />

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-xs text-muted-foreground font-mono">
                              {c.caseNumber}
                            </span>
                            <span className={status.class}>{status.label}</span>
                            <span className={getPriorityColor(c.priority)}>
                              {c.priority.charAt(0).toUpperCase() + c.priority.slice(1)}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-muted-foreground capitalize">
                              {c.caseType}
                            </span>
                          </div>
                          <h3 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                            {c.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <div
                            className={cn(
                              "text-xs px-2 py-1 rounded-lg font-medium",
                              c.aiRiskScore >= 80
                                ? "bg-red-500/15 text-red-400"
                                : c.aiRiskScore >= 60
                                ? "bg-yellow-500/15 text-yellow-400"
                                : "bg-green-500/15 text-green-400"
                            )}
                          >
                            AI Risk: {c.aiRiskScore}
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      </div>

                      {/* Details Row */}
                      <div className="flex items-center gap-4 flex-wrap">
                        {c.court && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Gavel className="w-3 h-3" /> {c.court}
                          </span>
                        )}
                        {c.nextHearingDate && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Next: {formatDate(c.nextHearingDate)}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Fingerprint className="w-3 h-3" /> {c.evidenceCount} evidence
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <FileText className="w-3 h-3" /> {c.documentsCount} docs
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Users className="w-3 h-3" /> {c.tasksCount} tasks
                        </span>
                      </div>

                      {/* Tags */}
                      {c.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                          <Tag className="w-3 h-3 text-muted-foreground" />
                          {c.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {filteredCases.length === 0 && (
          <div className="glass-card p-12 text-center">
            <Scale className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm font-medium text-foreground mb-1">No cases found</p>
            <p className="text-xs text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
