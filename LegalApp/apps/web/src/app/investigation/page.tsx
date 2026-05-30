"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Network,
  Plus,
  Search,
  Filter,
  Brain,
  AlertTriangle,
  Users,
  Phone,
  DollarSign,
  MapPin,
  Clock,
  ChevronRight,
  Activity,
  Eye,
  Zap,
  Shield,
  TrendingUp,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { cn } from "@/lib/utils";

const investigations = [
  {
    id: "inv1",
    title: "Operation Cyber Shield",
    type: "cybercrime",
    status: "active",
    priority: "critical",
    subjects: 14,
    evidence: 1203,
    riskScore: 96,
    aiInsights: 34,
    startDate: "2024-09-01",
    description: "Multi-state ransomware syndicate with financial nexus",
    entities: ["Rajiv Kumar", "TechFraud LLC", "Anon Group", "Crypto Exchange X"],
    location: "Delhi, Mumbai, Bengaluru",
  },
  {
    id: "inv2",
    title: "Financial Fraud Network — Mehta",
    type: "financial_fraud",
    status: "under_analysis",
    priority: "critical",
    subjects: 8,
    evidence: 547,
    riskScore: 91,
    aiInsights: 22,
    startDate: "2024-03-15",
    description: "Hawala network and money laundering via shell companies",
    entities: ["R. Mehta", "Shell Corp A", "Shell Corp B", "Foreign Bank"],
    location: "Mumbai, Dubai connection",
  },
  {
    id: "inv3",
    title: "SEBI Insider Trading Investigation",
    type: "compliance",
    status: "report_generated",
    priority: "high",
    subjects: 5,
    evidence: 234,
    riskScore: 68,
    aiInsights: 15,
    startDate: "2024-10-01",
    description: "Coordinated insider trading in pharmaceutical sector",
    entities: ["Trading Firm A", "Individual B", "Individual C"],
    location: "Mumbai, Delhi",
  },
];

const entityGraph = {
  nodes: [
    { id: "n1", label: "Rajiv Kumar", type: "person", risk: 96, x: 300, y: 200 },
    { id: "n2", label: "TechFraud LLC", type: "organization", risk: 89, x: 500, y: 150 },
    { id: "n3", label: "Crypto Exchange X", type: "organization", risk: 78, x: 500, y: 280 },
    { id: "n4", label: "Anon Group", type: "group", risk: 94, x: 700, y: 200 },
    { id: "n5", label: "Bank Account #xxx", type: "account", risk: 82, x: 150, y: 300 },
    { id: "n6", label: "IP: 192.168.x.x", type: "ip_address", risk: 71, x: 350, y: 350 },
  ],
  edges: [
    { source: "n1", target: "n2", label: "Director" },
    { source: "n1", target: "n5", label: "Owner" },
    { source: "n2", target: "n3", label: "Transfers" },
    { source: "n3", target: "n4", label: "Funds" },
    { source: "n1", target: "n6", label: "Used" },
    { source: "n4", target: "n6", label: "Originated" },
  ],
};

const typeConfig: Record<string, { color: string; icon: typeof Network }> = {
  cybercrime: { color: "text-red-400 bg-red-500/20", icon: Shield },
  financial_fraud: { color: "text-orange-400 bg-orange-500/20", icon: DollarSign },
  compliance: { color: "text-yellow-400 bg-yellow-500/20", icon: AlertTriangle },
  criminal: { color: "text-red-400 bg-red-500/20", icon: AlertTriangle },
  corporate: { color: "text-blue-400 bg-blue-500/20", icon: Users },
};

export default function InvestigationPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeInvestigation, setActiveInvestigation] = useState("inv1");
  const [showGraph, setShowGraph] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !showGraph) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const drawGraph = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw edges
      entityGraph.edges.forEach((edge) => {
        const src = entityGraph.nodes.find((n) => n.id === edge.source)!;
        const tgt = entityGraph.nodes.find((n) => n.id === edge.target)!;
        if (!src || !tgt) return;

        const scaleX = canvas.width / 900;
        const scaleY = canvas.height / 500;

        ctx.beginPath();
        ctx.strokeStyle = "rgba(79, 106, 255, 0.3)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.moveTo(src.x * scaleX, src.y * scaleY);
        ctx.lineTo(tgt.x * scaleX, tgt.y * scaleY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Label
        const midX = ((src.x + tgt.x) / 2) * scaleX;
        const midY = ((src.y + tgt.y) / 2) * scaleY;
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.font = "9px Inter";
        ctx.textAlign = "center";
        ctx.fillText(edge.label, midX, midY - 4);
      });

      // Draw nodes
      entityGraph.nodes.forEach((node) => {
        const scaleX = canvas.width / 900;
        const scaleY = canvas.height / 500;
        const x = node.x * scaleX;
        const y = node.y * scaleY;
        const r = 20;

        const riskColor =
          node.risk >= 80
            ? "#ef4444"
            : node.risk >= 60
            ? "#f59e0b"
            : "#10b981";

        // Glow
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, r * 2);
        gradient.addColorStop(0, riskColor + "40");
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, r * 2, 0, Math.PI * 2);
        ctx.fill();

        // Node circle
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = riskColor + "30";
        ctx.fill();
        ctx.strokeStyle = riskColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Label
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = "bold 9px Inter";
        ctx.textAlign = "center";
        const words = node.label.split(" ");
        if (words.length > 2) {
          ctx.fillText(words.slice(0, 2).join(" "), x, y + r + 14);
        } else {
          ctx.fillText(node.label, x, y + r + 14);
        }

        // Risk score
        ctx.fillStyle = riskColor;
        ctx.font = "bold 9px Inter";
        ctx.fillText(`${node.risk}`, x, y + 3);
      });
    };

    drawGraph();
  }, [showGraph, activeInvestigation]);

  return (
    <AppLayout
      title="Investigation Intelligence"
      subtitle="Entity relationship graphs, fraud detection, and AI-powered investigation analytics"
    >
      <div className="space-y-6 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Active Investigations", value: "23", icon: Network, color: "text-blue-400" },
            { label: "Entities Tracked", value: "847", icon: Users, color: "text-purple-400" },
            { label: "AI Insights Generated", value: "1,204", icon: Brain, color: "text-primary" },
            { label: "Critical Risk Entities", value: "34", icon: AlertTriangle, color: "text-red-400" },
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
                <Icon className={`w-5 h-5 ${s.color} mb-2`} />
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Investigations List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Active Investigations</h3>
              <button className="flex items-center gap-1.5 px-3 h-7 rounded-lg bg-primary text-primary-foreground text-xs font-medium">
                <Plus className="w-3.5 h-3.5" /> New
              </button>
            </div>
            {investigations.map((inv) => {
              const cfg = typeConfig[inv.type] ?? typeConfig.criminal;
              const Icon = cfg.icon;
              const isActive = activeInvestigation === inv.id;

              return (
                <button
                  key={inv.id}
                  onClick={() => setActiveInvestigation(inv.id)}
                  className={cn(
                    "w-full text-left glass-card p-4 transition-all hover:border-white/20",
                    isActive && "border-primary/30 bg-primary/5"
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span
                      className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-medium",
                        cfg.color
                      )}
                    >
                      <span className="flex items-center gap-1">
                        <Icon className="w-2.5 h-2.5" />
                        {inv.type.replace("_", " ")}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "text-xs font-bold",
                        inv.riskScore >= 90
                          ? "text-red-400"
                          : inv.riskScore >= 70
                          ? "text-yellow-400"
                          : "text-green-400"
                      )}
                    >
                      Risk: {inv.riskScore}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-foreground mb-1 line-clamp-1">
                    {inv.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground mb-2 line-clamp-2">
                    {inv.description}
                  </p>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> {inv.subjects} subjects
                    </span>
                    <span className="flex items-center gap-1">
                      <Brain className="w-3 h-3" /> {inv.aiInsights} insights
                    </span>
                    <span
                      className={cn(
                        "ml-auto px-1.5 py-0.5 rounded-full",
                        inv.status === "active"
                          ? "bg-green-500/20 text-green-400"
                          : inv.status === "under_analysis"
                          ? "bg-yellow-500/20 text-yellow-400"
                          : "bg-blue-500/20 text-blue-400"
                      )}
                    >
                      {inv.status.replace("_", " ")}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Graph Canvas */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Network className="w-4 h-4 text-primary" />
                Entity Relationship Graph
              </h3>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 px-2 h-7 rounded-lg glass-card text-xs text-muted-foreground">
                  <Filter className="w-3.5 h-3.5" /> Filter
                </button>
                <button className="flex items-center gap-1.5 px-2 h-7 rounded-lg glass-card text-xs text-muted-foreground">
                  <Eye className="w-3.5 h-3.5" /> Layout
                </button>
              </div>
            </div>

            <div className="glass-card p-4 h-80 relative overflow-hidden">
              <div className="absolute inset-0 grid-bg opacity-30" />
              <canvas ref={canvasRef} className="w-full h-full relative" />
              <div className="absolute bottom-3 right-3 flex gap-2 text-[10px] text-muted-foreground">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500" /> Critical
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-yellow-500" /> High
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500" /> Low
                </div>
              </div>
            </div>

            {/* AI Intelligence Panel */}
            <div className="ai-panel p-5 rounded-xl">
              <div className="flex items-center gap-2 mb-3 relative">
                <Zap className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">AI Investigation Intelligence</h3>
                <div className="ml-auto flex items-center gap-1.5 text-[11px] text-green-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Analyzing
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 relative">
                {[
                  {
                    icon: TrendingUp,
                    label: "Fraud Pattern",
                    value: "Shell company layering detected across 4 jurisdictions",
                    risk: "critical",
                  },
                  {
                    icon: Phone,
                    label: "Communication Network",
                    value: "12 entities linked via encrypted messaging at 23:00-03:00",
                    risk: "high",
                  },
                  {
                    icon: DollarSign,
                    label: "Financial Flow",
                    value: "₹47 Cr traced through 6 bank accounts in 48 hours",
                    risk: "critical",
                  },
                  {
                    icon: MapPin,
                    label: "Location Intel",
                    value: "3 physical meeting points identified via GPS correlation",
                    risk: "medium",
                  },
                ].map((insight, i) => {
                  const Icon = insight.icon;
                  return (
                    <div key={i} className="flex gap-3 p-3 glass-card rounded-lg">
                      <Icon className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          {insight.label}
                        </p>
                        <p className="text-xs text-foreground mt-0.5">{insight.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <button className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary hover:bg-primary/15 transition-all">
                <Brain className="w-4 h-4" /> Generate Full AI Investigation Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
