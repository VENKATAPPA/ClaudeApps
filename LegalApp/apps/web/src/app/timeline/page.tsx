"use client";

import { useState, useMemo } from "react";
import {
  Clock, Filter, Search, Calendar, ChevronDown, ChevronRight,
  FileText, Shield, AlertTriangle, User, Scale, Brain,
  Download, ZoomIn, ZoomOut, Maximize2,
} from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";

// ─── Types ────────────────────────────────────────────────────────────────────

type EventCategory =
  | "case"
  | "evidence"
  | "hearing"
  | "legal"
  | "ai"
  | "security"
  | "compliance";

interface TimelineEvent {
  id: string;
  timestamp: string;
  category: EventCategory;
  title: string;
  description: string;
  actor: string;
  caseId?: string;
  caseTitle?: string;
  metadata?: Record<string, string>;
  tags?: string[];
  severity?: "low" | "medium" | "high" | "critical";
  linkedEvents?: string[];
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_EVENTS: TimelineEvent[] = [
  {
    id: "evt-001",
    timestamp: "2024-03-15T09:00:00Z",
    category: "case",
    title: "Case Created: Cyber Fraud Investigation",
    description: "New cybercrime case opened following FIR registration at Bengaluru Cyber Crime Cell",
    actor: "Adv. Priya Sharma",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["cybercrime", "fraud", "FIR"],
    severity: "high",
  },
  {
    id: "evt-002",
    timestamp: "2024-03-15T10:30:00Z",
    category: "evidence",
    title: "Digital Evidence Uploaded",
    description: "35 financial transaction records and 12 email threads uploaded. SHA-256 hash verified.",
    actor: "Investigator Rajan Kumar",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["digital-evidence", "financial-records"],
    severity: "medium",
    metadata: { "File Count": "47", "Total Size": "2.3 GB", "Hash Algorithm": "SHA-256" },
  },
  {
    id: "evt-003",
    timestamp: "2024-03-15T11:15:00Z",
    category: "ai",
    title: "AI Analysis Initiated",
    description: "Automated document analysis started using Azure OpenAI GPT-4o. Pattern recognition for financial fraud signatures.",
    actor: "AI System",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["ai-analysis", "pattern-recognition"],
    severity: "low",
    metadata: { "Model": "GPT-4o", "Documents": "47", "ETA": "~8 minutes" },
  },
  {
    id: "evt-004",
    timestamp: "2024-03-15T11:45:00Z",
    category: "ai",
    title: "AI Insights Generated",
    description: "Fraud pattern detected: 3 shell companies linked through common directors. Recommended expanding investigation to include offshore accounts.",
    actor: "AI System",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["ai-insights", "fraud-detection"],
    severity: "high",
    metadata: { "Confidence": "94.2%", "Shell Companies": "3", "Linked Directors": "7" },
  },
  {
    id: "evt-005",
    timestamp: "2024-03-16T09:00:00Z",
    category: "hearing",
    title: "Bail Hearing Scheduled",
    description: "Court hearing scheduled before Hon'ble Session Court, Bengaluru. Application for bail filed by accused.",
    actor: "Court Registry",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["hearing", "bail"],
    severity: "medium",
    metadata: { "Court": "Sessions Court, Bengaluru", "Judge": "Hon'ble Justice Mehta", "Time": "11:00 AM" },
  },
  {
    id: "evt-006",
    timestamp: "2024-03-16T11:00:00Z",
    category: "legal",
    title: "Bail Application Rejected",
    description: "Bail application rejected by Sessions Court. Flight risk and evidence tampering concerns cited. Case diary submitted.",
    actor: "Hon'ble Justice Mehta",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["bail-rejected", "court-order"],
    severity: "high",
    linkedEvents: ["evt-005"],
  },
  {
    id: "evt-007",
    timestamp: "2024-03-17T14:00:00Z",
    category: "evidence",
    title: "Forensic Report Received",
    description: "CFSL forensic report on mobile device analysis. WhatsApp conversations recovered showing coordination between accused parties.",
    actor: "CFSL Hyderabad",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["forensic-report", "mobile-forensics", "whatsapp"],
    severity: "critical",
    metadata: { "Lab": "CFSL Hyderabad", "Device": "iPhone 15 Pro", "Messages Recovered": "2,847" },
  },
  {
    id: "evt-008",
    timestamp: "2024-03-18T10:00:00Z",
    category: "compliance",
    title: "DPDP Compliance Review",
    description: "Data processing compliance review completed. All evidence handling procedures verified under DPDP Act 2023.",
    actor: "Compliance Officer",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["DPDP", "compliance"],
    severity: "low",
    metadata: { "Framework": "DPDP Act 2023", "Status": "Compliant", "Controls": "12/12 passed" },
  },
  {
    id: "evt-009",
    timestamp: "2024-03-19T09:30:00Z",
    category: "security",
    title: "Unauthorized Access Attempt",
    description: "3 failed login attempts detected from IP 203.0.113.42 (Geo: Nigeria). Account temporarily locked per security policy.",
    actor: "Security System",
    tags: ["security-alert", "brute-force"],
    severity: "critical",
    metadata: { "IP": "203.0.113.42", "Attempts": "3", "Action": "Account Locked" },
  },
  {
    id: "evt-010",
    timestamp: "2024-03-20T15:00:00Z",
    category: "case",
    title: "Chargesheet Filed",
    description: "Chargesheet filed before ACMM Court under IPC Sections 420, 468, 471 and IT Act Section 66C, 66D.",
    actor: "Adv. Priya Sharma",
    caseId: "NYC-2024-001",
    caseTitle: "State v/s TechFraud Corp",
    tags: ["chargesheet", "IPC", "IT-Act"],
    severity: "high",
    metadata: { "Sections": "IPC 420, 468, 471; IT Act 66C, 66D", "Accused": "4", "Court": "ACMM, Bengaluru" },
  },
];

// ─── Category Config ──────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<EventCategory, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  case:       { label: "Case",       icon: Scale,         color: "text-blue-400",   bg: "bg-blue-500/20 border-blue-500/30" },
  evidence:   { label: "Evidence",   icon: FileText,      color: "text-purple-400", bg: "bg-purple-500/20 border-purple-500/30" },
  hearing:    { label: "Hearing",    icon: Calendar,      color: "text-yellow-400", bg: "bg-yellow-500/20 border-yellow-500/30" },
  legal:      { label: "Legal",      icon: Scale,         color: "text-green-400",  bg: "bg-green-500/20 border-green-500/30" },
  ai:         { label: "AI",         icon: Brain,         color: "text-cyan-400",   bg: "bg-cyan-500/20 border-cyan-500/30" },
  security:   { label: "Security",   icon: Shield,        color: "text-red-400",    bg: "bg-red-500/20 border-red-500/30" },
  compliance: { label: "Compliance", icon: AlertTriangle, color: "text-orange-400", bg: "bg-orange-500/20 border-orange-500/30" },
};

const SEVERITY_CONFIG = {
  low:      { label: "Low",      color: "text-slate-400", dot: "bg-slate-400" },
  medium:   { label: "Medium",   color: "text-yellow-400",dot: "bg-yellow-400" },
  high:     { label: "High",     color: "text-orange-400",dot: "bg-orange-400" },
  critical: { label: "Critical", color: "text-red-400",   dot: "bg-red-400" },
};

// ─── Timeline Event Card ──────────────────────────────────────────────────────

function EventCard({ event, isExpanded, onToggle }: {
  event: TimelineEvent;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const cat  = CATEGORY_CONFIG[event.category];
  const sev  = event.severity ? SEVERITY_CONFIG[event.severity] : null;
  const Icon = cat.icon;

  return (
    <div
      className={`relative pl-8 pb-6 group cursor-pointer`}
      onClick={onToggle}
    >
      {/* Connector line */}
      <div className="absolute left-3 top-6 bottom-0 w-px bg-white/10 group-last:hidden" />

      {/* Icon dot */}
      <div className={`absolute left-0 w-6 h-6 rounded-full border flex items-center justify-center ${cat.bg}`}>
        <Icon className={`w-3 h-3 ${cat.color}`} />
      </div>

      {/* Card */}
      <div className={`glass-card p-4 rounded-xl border transition-all duration-200 hover:border-white/20 ${isExpanded ? "border-white/20" : "border-white/5"}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${cat.bg} ${cat.color}`}>
                {cat.label}
              </span>
              {sev && (
                <span className="flex items-center gap-1 text-xs">
                  <span className={`w-1.5 h-1.5 rounded-full ${sev.dot}`} />
                  <span className={sev.color}>{sev.label}</span>
                </span>
              )}
              {event.caseId && (
                <span className="text-xs text-white/40 font-mono">{event.caseId}</span>
              )}
            </div>
            <p className="text-sm font-semibold text-white mb-1">{event.title}</p>
            <p className="text-xs text-white/60 leading-relaxed">{event.description}</p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="text-xs text-white/40">
              {format(parseISO(event.timestamp), "HH:mm")}
            </span>
            {isExpanded ? (
              <ChevronDown className="w-3 h-3 text-white/30" />
            ) : (
              <ChevronRight className="w-3 h-3 text-white/30" />
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
            {/* Actor */}
            <div className="flex items-center gap-2">
              <User className="w-3 h-3 text-white/40" />
              <span className="text-xs text-white/50">Actor:</span>
              <span className="text-xs text-white/80">{event.actor}</span>
            </div>

            {/* Metadata */}
            {event.metadata && Object.keys(event.metadata).length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(event.metadata).map(([k, v]) => (
                  <div key={k} className="bg-white/5 rounded-lg p-2">
                    <p className="text-xs text-white/40 mb-0.5">{k}</p>
                    <p className="text-xs font-medium text-white/90">{v}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tags */}
            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {event.tags.map(tag => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/50">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function TimelinePage() {
  const [search, setSearch]                 = useState("");
  const [selectedCategories, setCategories] = useState<Set<EventCategory>>(new Set());
  const [expandedIds, setExpandedIds]       = useState<Set<string>>(new Set());
  const [expandAll, setExpandAll]           = useState(false);

  const toggleCategory = (cat: EventCategory) => {
    setCategories(prev => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filteredEvents = useMemo(() => {
    return MOCK_EVENTS.filter(e => {
      const matchCat = selectedCategories.size === 0 || selectedCategories.has(e.category);
      const matchSearch =
        !search ||
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.description.toLowerCase().includes(search.toLowerCase()) ||
        e.actor.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [search, selectedCategories]);

  // Group by date
  const grouped = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>();
    for (const evt of filteredEvents) {
      const day = format(parseISO(evt.timestamp), "yyyy-MM-dd");
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(evt);
    }
    return Array.from(map.entries()).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredEvents]);

  const totalDays = grouped.length > 0
    ? differenceInDays(
        parseISO(grouped[0][0]),
        parseISO(grouped[grouped.length - 1][0])
      ) + 1
    : 0;

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Clock className="w-6 h-6 text-nyaya-400" />
            Case Timeline
          </h1>
          <p className="text-sm text-white/50 mt-1">
            Chronological view of all case events, evidence, and legal actions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setExpandAll(!expandAll);
              setExpandedIds(expandAll ? new Set() : new Set(MOCK_EVENTS.map(e => e.id)));
            }}
            className="px-3 py-1.5 text-sm rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-colors flex items-center gap-2"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            {expandAll ? "Collapse All" : "Expand All"}
          </button>
          <button className="px-3 py-1.5 text-sm rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-colors flex items-center gap-2">
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Events",  value: MOCK_EVENTS.length, sub: "recorded" },
          { label: "Timeline Span", value: totalDays, sub: "days" },
          { label: "Critical",
            value: MOCK_EVENTS.filter(e => e.severity === "critical").length,
            sub: "events" },
          { label: "AI Events",
            value: MOCK_EVENTS.filter(e => e.category === "ai").length,
            sub: "automated" },
        ].map(s => (
          <div key={s.label} className="glass-card rounded-xl p-4 border border-white/5">
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-white/50">{s.label}</p>
            <p className="text-xs text-white/30">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters */}
        <aside className="w-56 shrink-0 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search events..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-nyaya-500/50"
            />
          </div>

          {/* Category filter */}
          <div className="glass-card rounded-xl p-4 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-3.5 h-3.5 text-white/40" />
              <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Filter by Type</span>
            </div>
            <div className="space-y-1">
              {(Object.entries(CATEGORY_CONFIG) as [EventCategory, typeof CATEGORY_CONFIG[EventCategory]][]).map(([cat, cfg]) => {
                const Icon = cfg.icon;
                const count = MOCK_EVENTS.filter(e => e.category === cat).length;
                const active = selectedCategories.has(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors ${
                      active ? `${cfg.bg} ${cfg.color}` : "text-white/50 hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="w-3 h-3" />
                      {cfg.label}
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? "bg-white/20" : "bg-white/5"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Severity legend */}
          <div className="glass-card rounded-xl p-4 border border-white/5">
            <p className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-3">Severity</p>
            <div className="space-y-2">
              {(Object.entries(SEVERITY_CONFIG) as [string, typeof SEVERITY_CONFIG[keyof typeof SEVERITY_CONFIG]][]).map(([key, s]) => (
                <div key={key} className="flex items-center gap-2 text-xs">
                  <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                  <span className={s.color}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Timeline */}
        <div className="flex-1 min-w-0 space-y-8">
          {grouped.map(([day, events]) => (
            <div key={day}>
              {/* Day header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-6 h-6 rounded-full bg-nyaya-500/20 border border-nyaya-500/30 flex items-center justify-center">
                  <Calendar className="w-3 h-3 text-nyaya-400" />
                </div>
                <h2 className="text-sm font-semibold text-white/80">
                  {format(parseISO(day), "EEEE, d MMMM yyyy")}
                </h2>
                <span className="text-xs text-white/30 px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                  {events.length} event{events.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Events */}
              <div className="ml-3">
                {events.map(evt => (
                  <EventCard
                    key={evt.id}
                    event={evt}
                    isExpanded={expandedIds.has(evt.id)}
                    onToggle={() => toggleExpanded(evt.id)}
                  />
                ))}
              </div>
            </div>
          ))}

          {grouped.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-white/30">
              <Clock className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">No events match your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
