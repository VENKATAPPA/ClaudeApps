"use client";

import { useState, useRef } from "react";
import {
  FileText, Brain, Tag, ChevronLeft, ChevronRight,
  Shield, AlertTriangle, CheckCircle, XCircle,
  Search, Filter, Download, ZoomIn, ZoomOut, RotateCw,
  MessageSquare, Bookmark, Flag, Eye, ChevronDown,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ReviewTag = "relevant" | "privileged" | "responsive" | "hot" | "irrelevant" | "redact";
type ReviewStatus = "unreviewed" | "reviewed" | "flagged" | "produced";

interface Annotation {
  id: string;
  page: number;
  x: number; y: number; w: number; h: number;
  text: string;
  type: "highlight" | "redact" | "note";
  author: string;
  color: string;
}

interface ReviewDocument {
  id: string;
  title: string;
  type: string;
  pages: number;
  size: string;
  date: string;
  status: ReviewStatus;
  tags: ReviewTag[];
  relevanceScore: number;
  privilegeScore: number;
  aiSummary: string;
  custodian: string;
  annotations?: Annotation[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const DOCUMENTS: ReviewDocument[] = [
  {
    id: "doc-001",
    title: "Email Thread: Project Falcon — Budget Allocation",
    type: "Email",
    pages: 8,
    size: "145 KB",
    date: "2024-01-15",
    status: "unreviewed",
    tags: ["relevant", "hot"],
    relevanceScore: 94,
    privilegeScore: 12,
    custodian: "rahul.mehta@techfraud.com",
    aiSummary: "High-priority email chain discussing ₹4 Cr fund transfer to offshore account. Mentions 'Project Falcon' code name. Multiple recipients including CFO and external accountant. Contains explicit references to avoiding regulatory scrutiny.",
    annotations: [],
  },
  {
    id: "doc-002",
    title: "Board Resolution — Share Transfer 2024",
    type: "Legal Document",
    pages: 4,
    size: "82 KB",
    date: "2024-02-01",
    status: "reviewed",
    tags: ["relevant", "responsive"],
    relevanceScore: 87,
    privilegeScore: 35,
    custodian: "company-secretary@techfraud.com",
    aiSummary: "Board resolution authorizing share transfer to AlphaVentures Pvt. Ltd. Signed by 3 directors including Rahul Mehta. Transfer value significantly below market rate indicating potential asset stripping.",
    annotations: [],
  },
  {
    id: "doc-003",
    title: "Legal Opinion: Regulatory Compliance",
    type: "Legal Advice",
    pages: 12,
    size: "223 KB",
    date: "2024-01-28",
    status: "flagged",
    tags: ["privileged"],
    relevanceScore: 62,
    privilegeScore: 91,
    custodian: "legal@advsingh.in",
    aiSummary: "Attorney-client communication providing regulatory advice. POTENTIALLY PRIVILEGED — requires human review before production. Contains legal strategy regarding SEBI and RBI compliance.",
    annotations: [],
  },
  {
    id: "doc-004",
    title: "Bank Statement — SBI Account ****3421 (Jan-Mar 2024)",
    type: "Financial Record",
    pages: 18,
    size: "1.2 MB",
    date: "2024-03-31",
    status: "produced",
    tags: ["relevant", "responsive", "hot"],
    relevanceScore: 98,
    privilegeScore: 5,
    custodian: "accounts@techfraud.com",
    aiSummary: "Three months of bank statements showing ₹4.2 Cr in outgoing wire transfers to undisclosed offshore accounts. Pattern consistent with structuring to avoid ₹50L reporting threshold. 23 transactions just below threshold.",
    annotations: [
      { id: "ann-1", page: 3, x: 120, y: 200, w: 300, h: 40, text: "Suspicious transfer pattern", type: "highlight", author: "Adv. Sharma", color: "#fbbf24" },
    ],
  },
  {
    id: "doc-005",
    title: "WhatsApp Export — Rahul Mehta (Primary)",
    type: "Chat Export",
    pages: 47,
    size: "3.4 MB",
    date: "2024-03-15",
    status: "unreviewed",
    tags: ["relevant", "hot"],
    relevanceScore: 91,
    privilegeScore: 8,
    custodian: "+91-98765-43210",
    aiSummary: "WhatsApp conversation export from seized iPhone 15 Pro. Contains 2,847 messages. Key threads: coordination with Sunita Rao on offshore transfers (47 messages), instructions to destroy documents (12 messages flagged), communication with James Williams regarding Cayman Islands entity.",
  },
];

// ─── Tag config ───────────────────────────────────────────────────────────────

const TAG_CONFIG: Record<ReviewTag, { label: string; color: string; bg: string }> = {
  relevant:    { label: "Relevant",    color: "text-green-400",  bg: "bg-green-500/20 border-green-500/30" },
  privileged:  { label: "Privileged",  color: "text-yellow-400", bg: "bg-yellow-500/20 border-yellow-500/30" },
  responsive:  { label: "Responsive",  color: "text-blue-400",   bg: "bg-blue-500/20 border-blue-500/30" },
  hot:         { label: "Hot",         color: "text-red-400",    bg: "bg-red-500/20 border-red-500/30" },
  irrelevant:  { label: "Irrelevant",  color: "text-slate-400",  bg: "bg-slate-500/20 border-slate-500/30" },
  redact:      { label: "Redact",      color: "text-orange-400", bg: "bg-orange-500/20 border-orange-500/30" },
};

const STATUS_CONFIG: Record<ReviewStatus, { label: string; icon: React.ElementType; color: string }> = {
  unreviewed: { label: "Unreviewed", icon: Eye,          color: "text-white/40" },
  reviewed:   { label: "Reviewed",   icon: CheckCircle,  color: "text-green-400" },
  flagged:    { label: "Flagged",    icon: AlertTriangle,color: "text-orange-400" },
  produced:   { label: "Produced",   icon: Shield,       color: "text-blue-400" },
};

// ─── Document Row ─────────────────────────────────────────────────────────────

function DocRow({ doc, isSelected, onClick }: {
  doc: ReviewDocument;
  isSelected: boolean;
  onClick: () => void;
}) {
  const StatusIcon = STATUS_CONFIG[doc.status].icon;
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer border-b border-white/5 transition-colors text-xs ${
        isSelected ? "bg-nyaya-600/20 border-l-2 border-l-nyaya-500" : "hover:bg-white/5"
      }`}
    >
      <StatusIcon className={`w-3.5 h-3.5 shrink-0 ${STATUS_CONFIG[doc.status].color}`} />
      <div className="flex-1 min-w-0">
        <p className="text-white/80 font-medium truncate">{doc.title}</p>
        <p className="text-white/40 truncate">{doc.type} · {doc.pages}p · {doc.date}</p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {doc.tags.slice(0, 2).map(t => (
          <span key={t} className={`px-1.5 py-0.5 rounded text-xs border ${TAG_CONFIG[t].bg} ${TAG_CONFIG[t].color}`}>
            {TAG_CONFIG[t].label}
          </span>
        ))}
      </div>
      <div className="text-right shrink-0">
        <p className={`font-bold ${doc.relevanceScore >= 80 ? "text-green-400" : doc.relevanceScore >= 60 ? "text-yellow-400" : "text-white/40"}`}>
          {doc.relevanceScore}%
        </p>
        <p className="text-white/30">relevance</p>
      </div>
    </div>
  );
}

// ─── PDF Viewer (mock) ────────────────────────────────────────────────────────

function PDFViewer({ doc, zoom, page }: { doc: ReviewDocument; zoom: number; page: number }) {
  return (
    <div
      className="bg-slate-800 rounded-xl border border-white/10 overflow-hidden mx-auto"
      style={{ width: `${600 * zoom}px`, minHeight: `${800 * zoom}px`, transform: `scale(${zoom})`, transformOrigin: "top center" }}
    >
      <div className="p-8 space-y-4" style={{ fontSize: `${14 * zoom}px` }}>
        <div className="text-center pb-4 border-b border-white/10">
          <p className="text-white font-bold text-lg">{doc.title}</p>
          <p className="text-white/40 text-sm">Page {page} of {doc.pages}</p>
        </div>

        {/* Simulated document content */}
        <div className="space-y-3 text-white/70 leading-relaxed">
          <p className="font-semibold text-white">To: Sunita Rao &lt;sunita.rao@techfraud.com&gt;</p>
          <p>From: Rahul Mehta &lt;rahul.mehta@techfraud.com&gt;</p>
          <p>Date: January 15, 2024, 14:32 IST</p>
          <p>Subject: <span className="text-red-300">RE: Project Falcon — Final Transfer Authorization</span></p>

          <div className="mt-4 pt-3 border-t border-white/10 space-y-3">
            <p>Sunita,</p>
            <p>
              As discussed, please proceed with the wire transfer of <strong className="text-yellow-300">₹4,00,00,000 (Four Crore Rupees)</strong> to
              the account details provided by James. Make sure this goes through the AlphaVentures account first
              to avoid any direct linking.
            </p>
            <p>
              The compliance team should not be looped in on this. We&apos;ll handle the documentation
              separately. Use the standard invoice template — project code <strong className="text-red-300">FALCON-2024</strong>.
            </p>

            {/* Highlighted annotation */}
            <div className="bg-yellow-400/20 border border-yellow-400/40 rounded p-2 my-2">
              <p className="text-yellow-200">
                Break the transfer into multiple tranches — nothing over <strong>₹49,00,000</strong> per
                transaction. You know the reporting thresholds.
              </p>
              <p className="text-yellow-400 text-xs mt-1 flex items-center gap-1">
                <Bookmark className="w-3 h-3" /> Annotated: Adv. Sharma — "Structuring evidence"
              </p>
            </div>

            <p>
              Delete this email chain once you&apos;ve read and actioned. Call me if you have any
              questions — do not put this in writing.
            </p>

            <p>Regards,<br /><strong>Rahul</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ReviewPage() {
  const [selectedDoc, setSelectedDoc] = useState<ReviewDocument>(DOCUMENTS[0]);
  const [page, setPage]               = useState(1);
  const [zoom, setZoom]               = useState(1);
  const [activeTab, setActiveTab]     = useState<"ai" | "annotations" | "metadata">("ai");
  const [search, setSearch]           = useState("");
  const [filter, setFilter]           = useState<ReviewStatus | "all">("all");

  const filtered = DOCUMENTS.filter(d => {
    const matchStatus = filter === "all" || d.status === filter;
    const matchSearch = !search || d.title.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const stats = {
    total:      DOCUMENTS.length,
    reviewed:   DOCUMENTS.filter(d => d.status === "reviewed" || d.status === "produced").length,
    privileged: DOCUMENTS.filter(d => d.tags.includes("privileged")).length,
    hot:        DOCUMENTS.filter(d => d.tags.includes("hot")).length,
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-nyaya-400" />
            AI Document Review Center
          </h1>
          <p className="text-xs text-white/40 mt-0.5">Predictive coding · Privilege detection · Annotation workspace</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-4">
          {[
            { label: "Total",      value: stats.total,      color: "text-white" },
            { label: "Reviewed",   value: stats.reviewed,   color: "text-green-400" },
            { label: "Privileged", value: stats.privileged, color: "text-yellow-400" },
            { label: "Hot Docs",   value: stats.hot,        color: "text-red-400" },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-white/40">{s.label}</p>
            </div>
          ))}
          <div className="w-32">
            <div className="flex justify-between text-xs text-white/50 mb-1">
              <span>Progress</span>
              <span>{Math.round(stats.reviewed / stats.total * 100)}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-nyaya-500 to-green-500 rounded-full"
                style={{ width: `${stats.reviewed / stats.total * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Document List */}
        <div className="w-80 shrink-0 flex flex-col border-r border-white/10">
          {/* Filters */}
          <div className="p-3 border-b border-white/5 space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
              <input
                type="text"
                placeholder="Search documents..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-nyaya-500/50"
              />
            </div>
            <div className="flex gap-1 flex-wrap">
              {(["all", "unreviewed", "reviewed", "flagged", "produced"] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-2 py-0.5 text-xs rounded-full border capitalize transition-colors ${
                    filter === s
                      ? "bg-nyaya-600/30 border-nyaya-500/40 text-nyaya-300"
                      : "bg-white/5 border-white/10 text-white/40 hover:text-white/70"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Doc list */}
          <div className="flex-1 overflow-y-auto">
            {filtered.map(doc => (
              <DocRow
                key={doc.id}
                doc={doc}
                isSelected={selectedDoc.id === doc.id}
                onClick={() => { setSelectedDoc(doc); setPage(1); }}
              />
            ))}
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Viewer toolbar */}
          <div className="px-4 py-2 border-b border-white/5 flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} className="p-1.5 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30" disabled={page <= 1}>
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-white/50 px-2">{page} / {selectedDoc.pages}</span>
              <button onClick={() => setPage(p => Math.min(selectedDoc.pages, p + 1))} className="p-1.5 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30" disabled={page >= selectedDoc.pages}>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-1.5 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors">
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs text-white/50 w-12 text-center">{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="p-1.5 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors">
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <div className="ml-auto flex items-center gap-2">
              {/* Quick tag buttons */}
              {(["relevant", "privileged", "hot", "redact"] as ReviewTag[]).map(t => (
                <button
                  key={t}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                    selectedDoc.tags.includes(t)
                      ? `${TAG_CONFIG[t].bg} ${TAG_CONFIG[t].color}`
                      : "bg-white/5 border-white/10 text-white/40 hover:text-white/70"
                  }`}
                >
                  {TAG_CONFIG[t].label}
                </button>
              ))}
              <button className="flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg bg-nyaya-600/30 border border-nyaya-500/40 text-nyaya-300 hover:bg-nyaya-600/50 transition-colors">
                <Download className="w-3 h-3" />
                Produce
              </button>
            </div>
          </div>

          {/* PDF area */}
          <div className="flex-1 overflow-auto bg-slate-950 p-8">
            <PDFViewer doc={selectedDoc} zoom={zoom} page={page} />
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="w-72 shrink-0 border-l border-white/10 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-white/10">
            {([
              { id: "ai",          label: "AI Insights", icon: Brain },
              { id: "annotations", label: "Notes",       icon: MessageSquare },
              { id: "metadata",    label: "Info",        icon: FileText },
            ] as const).map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-nyaya-500 text-nyaya-400"
                      : "border-transparent text-white/40 hover:text-white/60"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {activeTab === "ai" && (
              <>
                {/* Scores */}
                <div className="glass-card rounded-xl p-3 border border-white/5 space-y-3">
                  {[
                    { label: "Relevance",  value: selectedDoc.relevanceScore, color: selectedDoc.relevanceScore >= 80 ? "bg-green-500" : "bg-yellow-500" },
                    { label: "Privilege",  value: selectedDoc.privilegeScore, color: selectedDoc.privilegeScore >= 70 ? "bg-red-500" : "bg-blue-500" },
                  ].map(s => (
                    <div key={s.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/50">{s.label} Score</span>
                        <span className="text-white font-bold">{s.value}%</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${s.color}`} style={{ width: `${s.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* AI Summary */}
                <div className="glass-card rounded-xl p-3 border border-nyaya-500/20">
                  <p className="text-xs font-semibold text-nyaya-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5" />
                    AI Summary
                  </p>
                  <p className="text-xs text-white/60 leading-relaxed">{selectedDoc.aiSummary}</p>
                </div>

                {/* Key findings */}
                <div className="glass-card rounded-xl p-3 border border-white/5">
                  <p className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">Key Findings</p>
                  <div className="space-y-2">
                    {[
                      { icon: AlertTriangle, color: "text-red-400", text: "Structuring pattern detected" },
                      { icon: Flag,          color: "text-orange-400", text: "Instruction to delete evidence" },
                      { icon: Shield,        color: "text-yellow-400", text: "Regulatory evasion language" },
                      { icon: CheckCircle,   color: "text-green-400",  text: "Hash integrity verified" },
                    ].map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <f.icon className={`w-3 h-3 shrink-0 ${f.color}`} />
                        <span className="text-white/60">{f.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === "annotations" && (
              <div className="space-y-2">
                {(selectedDoc.annotations?.length ?? 0) === 0 ? (
                  <div className="text-center py-8 text-white/30">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-xs">No annotations yet</p>
                    <p className="text-xs mt-1">Highlight text to annotate</p>
                  </div>
                ) : (
                  selectedDoc.annotations!.map(ann => (
                    <div key={ann.id} className="glass-card rounded-lg p-2.5 border border-white/5 text-xs">
                      <p className="text-white/60">{ann.text}</p>
                      <p className="text-white/30 mt-1">{ann.author} · p.{ann.page}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "metadata" && (
              <div className="space-y-2">
                {[
                  { label: "Document ID",  value: selectedDoc.id },
                  { label: "Type",         value: selectedDoc.type },
                  { label: "Pages",        value: String(selectedDoc.pages) },
                  { label: "File Size",    value: selectedDoc.size },
                  { label: "Date",         value: selectedDoc.date },
                  { label: "Custodian",    value: selectedDoc.custodian },
                  { label: "Status",       value: selectedDoc.status },
                ].map(m => (
                  <div key={m.label} className="flex justify-between text-xs py-1.5 border-b border-white/5">
                    <span className="text-white/40">{m.label}</span>
                    <span className="text-white/80 font-medium text-right max-w-36 break-all">{m.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
