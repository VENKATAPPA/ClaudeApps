"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileSearch,
  Upload,
  Brain,
  Filter,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  Lock,
  Tag,
  Hash,
  RefreshCw,
  ChevronRight,
  BarChart3,
  Clock,
  AlertTriangle,
  Layers,
  Download,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { cn, formatFileSize } from "@/lib/utils";

const reviewStats = [
  { label: "Total Documents", value: "48,291", sub: "Across 3 projects", color: "text-blue-400" },
  { label: "AI Reviewed", value: "31,847", sub: "65.9% complete", color: "text-green-400" },
  { label: "Responsive", value: "4,213", sub: "8.7% responsive rate", color: "text-purple-400" },
  { label: "Privileged", value: "891", sub: "Attorney-client privilege", color: "text-yellow-400" },
];

const projects = [
  {
    id: "1",
    name: "Mehta Financial Fraud — Phase 2",
    caseId: "CRM-2024-0247",
    status: "review",
    documents: { total: 18247, reviewed: 12341, responsive: 1847, privileged: 312 },
    storage: 24.7,
    deadline: "2024-12-20",
    aiProgress: 67,
  },
  {
    id: "2",
    name: "TechNova IP Discovery",
    caseId: "CIV-2024-0189",
    status: "processing",
    documents: { total: 8934, reviewed: 2103, responsive: 789, privileged: 124 },
    storage: 12.3,
    deadline: "2024-12-30",
    aiProgress: 23,
  },
  {
    id: "3",
    name: "Operation Cyber Shield — Communications",
    caseId: "INV-2024-0056",
    status: "active",
    documents: { total: 21110, reviewed: 17403, responsive: 1577, privileged: 455 },
    storage: 67.8,
    deadline: "2025-01-15",
    aiProgress: 82,
  },
];

const pendingDocuments = [
  {
    id: "d1",
    name: "wire_transfer_records_oct_nov_2024.pdf",
    type: "PDF",
    size: 2847392,
    custodian: "R. Mehta",
    aiRelevance: 94,
    aiPrivilege: 5,
    status: "unreviewed",
    emailThread: null,
    issues: ["financial-records", "wire-transfer"],
  },
  {
    id: "d2",
    name: "email_thread_board_meeting.msg",
    type: "Email",
    size: 145280,
    custodian: "CFO Office",
    aiRelevance: 78,
    aiPrivilege: 65,
    status: "needs_review",
    emailThread: "Thread-2847",
    issues: ["privilege-review", "board-meeting"],
  },
  {
    id: "d3",
    name: "forensic_device_extraction_report.xlsx",
    type: "Excel",
    size: 8934012,
    custodian: "IT Forensics",
    aiRelevance: 89,
    aiPrivilege: 2,
    status: "unreviewed",
    emailThread: null,
    issues: ["forensic", "device-data"],
  },
  {
    id: "d4",
    name: "client_communication_nov_2024.docx",
    type: "Word",
    size: 567890,
    custodian: "Legal Team",
    aiRelevance: 45,
    aiPrivilege: 88,
    status: "needs_review",
    emailThread: null,
    issues: ["privilege-review"],
  },
];

export default function EDiscoveryPage() {
  const [activeProject, setActiveProject] = useState("1");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"review" | "processing" | "production">("review");

  const toggleDoc = (id: string) => {
    const next = new Set(selectedDocs);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedDocs(next);
  };

  return (
    <AppLayout
      title="eDiscovery Engine"
      subtitle="AI-powered document review, OCR processing, privilege analysis, and production"
    >
      <div className="space-y-6 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {reviewStats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-4"
            >
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs font-medium text-foreground mt-0.5">{s.label}</p>
              <p className="text-[11px] text-muted-foreground">{s.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Projects + Review Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Projects Sidebar */}
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Projects</h3>
              <button className="p-1 rounded hover:bg-white/5">
                <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => setActiveProject(p.id)}
                className={cn(
                  "w-full text-left p-3 rounded-lg transition-all text-sm",
                  activeProject === p.id
                    ? "bg-primary/10 border border-primary/20"
                    : "hover:bg-white/5"
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-xs truncate flex-1">{p.name}</span>
                  <span
                    className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0 ml-2",
                      p.status === "review"
                        ? "bg-blue-500/20 text-blue-400"
                        : p.status === "processing"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-green-500/20 text-green-400"
                    )}
                  >
                    {p.status}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground mb-2">{p.caseId}</p>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                  <span>{p.documents.reviewed.toLocaleString()} reviewed</span>
                  <span>{p.aiProgress}%</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full"
                    style={{ width: `${p.aiProgress}%` }}
                  />
                </div>
              </button>
            ))}
            <button className="w-full flex items-center gap-2 p-3 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all">
              <Upload className="w-4 h-4" /> New Project
            </button>
          </div>

          {/* Review Center */}
          <div className="lg:col-span-3 space-y-4">
            {/* Tabs */}
            <div className="flex items-center gap-1 glass-card p-1 w-fit">
              {(["review", "processing", "production"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-xs font-medium capitalize transition-all",
                    activeTab === tab
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Document Toolbar */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search documents, OCR text, entities..."
                  className="w-full h-8 pl-8 pr-4 bg-muted/50 border border-border rounded-lg text-xs focus:outline-none focus:border-primary/50"
                />
              </div>
              <button className="flex items-center gap-1.5 px-3 h-8 rounded-lg glass-card text-xs text-muted-foreground hover:text-foreground">
                <Filter className="w-3.5 h-3.5" /> AI Filter
              </button>
              <button className="flex items-center gap-1.5 px-3 h-8 rounded-lg glass-card text-xs text-muted-foreground hover:text-foreground">
                <Brain className="w-3.5 h-3.5" /> Batch AI Review
              </button>
              {selectedDocs.size > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-primary font-medium">{selectedDocs.size} selected</span>
                  <button className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary hover:bg-primary/15">
                    <Download className="w-3.5 h-3.5" /> Produce
                  </button>
                </div>
              )}
            </div>

            {/* AI Summary Banner */}
            <div className="ai-panel p-4 rounded-xl">
              <div className="flex items-start gap-3 relative">
                <Brain className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-primary mb-1">AI Review Intelligence</p>
                  <p className="text-xs text-muted-foreground">
                    Based on semantic analysis of 1,247 unreviewed documents: <strong className="text-foreground">89 hot documents</strong> detected,{" "}
                    <strong className="text-foreground">34 potentially privileged</strong> items flagged for attorney review,{" "}
                    <strong className="text-foreground">12 near-duplicate clusters</strong> identified. Estimated review time saved: 47 hours.
                  </p>
                </div>
              </div>
            </div>

            {/* Document List */}
            <div className="glass-card overflow-hidden">
              <div className="grid grid-cols-12 px-4 py-2 border-b border-border text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <div className="col-span-1">
                  <input
                    type="checkbox"
                    className="rounded"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedDocs(new Set(pendingDocuments.map((d) => d.id)));
                      } else {
                        setSelectedDocs(new Set());
                      }
                    }}
                  />
                </div>
                <div className="col-span-4">Document</div>
                <div className="col-span-2">Custodian</div>
                <div className="col-span-1">AI Rel.</div>
                <div className="col-span-1">Privilege</div>
                <div className="col-span-2">Issues</div>
                <div className="col-span-1">Status</div>
              </div>
              <div className="divide-y divide-border">
                {pendingDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className={cn(
                      "grid grid-cols-12 px-4 py-3 hover:bg-white/3 transition-colors cursor-pointer",
                      selectedDocs.has(doc.id) && "bg-primary/5"
                    )}
                    onClick={() => toggleDoc(doc.id)}
                  >
                    <div className="col-span-1 flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedDocs.has(doc.id)}
                        onChange={() => toggleDoc(doc.id)}
                        className="rounded"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="col-span-4 flex items-center gap-2 min-w-0">
                      <div
                        className={cn(
                          "px-1.5 py-0.5 rounded text-[10px] font-mono font-bold flex-shrink-0",
                          doc.type === "PDF"
                            ? "bg-red-500/20 text-red-400"
                            : doc.type === "Email"
                            ? "bg-blue-500/20 text-blue-400"
                            : doc.type === "Excel"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-purple-500/20 text-purple-400"
                        )}
                      >
                        {doc.type}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{doc.name}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {formatFileSize(doc.size)}
                          {doc.emailThread && ` · ${doc.emailThread}`}
                        </p>
                      </div>
                    </div>
                    <div className="col-span-2 flex items-center">
                      <span className="text-xs text-muted-foreground">{doc.custodian}</span>
                    </div>
                    <div className="col-span-1 flex items-center">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          doc.aiRelevance >= 80
                            ? "text-green-400"
                            : doc.aiRelevance >= 50
                            ? "text-yellow-400"
                            : "text-muted-foreground"
                        )}
                      >
                        {doc.aiRelevance}%
                      </span>
                    </div>
                    <div className="col-span-1 flex items-center">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          doc.aiPrivilege >= 60 ? "text-red-400" : "text-muted-foreground"
                        )}
                      >
                        {doc.aiPrivilege}%
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center gap-1 flex-wrap">
                      {doc.issues.slice(0, 2).map((issue) => (
                        <span
                          key={issue}
                          className="text-[9px] px-1 py-0.5 rounded bg-white/8 text-muted-foreground border border-white/10"
                        >
                          {issue}
                        </span>
                      ))}
                    </div>
                    <div className="col-span-1 flex items-center">
                      <span
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded-full",
                          doc.status === "unreviewed"
                            ? "bg-gray-500/20 text-gray-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        )}
                      >
                        {doc.status === "unreviewed" ? "New" : "Review"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Showing 4 of 1,247 pending documents</span>
              <div className="flex items-center gap-2">
                <button className="px-2 py-1 rounded glass-card">Previous</button>
                <button className="px-2 py-1 rounded bg-primary/10 text-primary">1</button>
                <button className="px-2 py-1 rounded glass-card">2</button>
                <button className="px-2 py-1 rounded glass-card">3</button>
                <span>...</span>
                <button className="px-2 py-1 rounded glass-card">312</button>
                <button className="px-2 py-1 rounded glass-card">Next</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
