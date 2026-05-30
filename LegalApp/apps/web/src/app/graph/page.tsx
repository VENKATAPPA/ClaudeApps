"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Network, Search, Filter, ZoomIn, ZoomOut, Maximize2,
  Download, Share2, Users, Building, CreditCard, Smartphone,
  ChevronRight, X, Eye, AlertTriangle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type NodeType = "person" | "company" | "account" | "device" | "case" | "evidence";

interface GraphNode {
  id: string;
  label: string;
  type: NodeType;
  risk: number;
  x?: number;
  y?: number;
  metadata?: Record<string, string>;
  flagged?: boolean;
}

interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  weight: number;
  flagged?: boolean;
}

// ─── Mock Graph Data ──────────────────────────────────────────────────────────

const NODES: GraphNode[] = [
  { id: "p1", label: "Rahul Mehta",     type: "person",  risk: 92, flagged: true,
    metadata: { "Role": "Director", "DOB": "1982-05-12", "PAN": "ABCDE1234F", "Status": "Arrested" } },
  { id: "p2", label: "Sunita Rao",      type: "person",  risk: 78,
    metadata: { "Role": "Co-accused", "DOB": "1988-08-22", "Status": "Absconding" } },
  { id: "p3", label: "James Williams",  type: "person",  risk: 65,
    metadata: { "Role": "Foreign Contact", "Nationality": "UK", "Status": "Under Watch" } },
  { id: "p4", label: "Anil Kapoor",     type: "person",  risk: 45,
    metadata: { "Role": "Witness", "Status": "Cooperative" } },
  { id: "c1", label: "TechFraud Corp",  type: "company", risk: 95, flagged: true,
    metadata: { "CIN": "U72200KA2020PTC123456", "Status": "Under Investigation", "Incorporated": "2020-01-15" } },
  { id: "c2", label: "AlphaVentures",   type: "company", risk: 82,
    metadata: { "CIN": "U65100DL2019PTC987654", "Status": "Frozen" } },
  { id: "c3", label: "Offshore LLC",    type: "company", risk: 88, flagged: true,
    metadata: { "Jurisdiction": "Cayman Islands", "Status": "Shell Company" } },
  { id: "a1", label: "SBI Acc ****3421",type: "account", risk: 91, flagged: true,
    metadata: { "Bank": "SBI", "Balance": "₹2.3 Cr", "Transactions": "342" } },
  { id: "a2", label: "HDFC Acc ****8812",type:"account", risk: 75,
    metadata: { "Bank": "HDFC", "Balance": "₹45 L", "Transactions": "89" } },
  { id: "a3", label: "Crypto Wallet",   type: "account", risk: 85, flagged: true,
    metadata: { "Type": "Bitcoin", "Address": "1A2B...XY9Z", "Balance": "₹4.1 Cr equiv." } },
  { id: "d1", label: "iPhone 15 Pro",   type: "device",  risk: 70,
    metadata: { "IMEI": "35****16", "Owner": "Rahul Mehta", "Seized": "2024-03-15" } },
  { id: "e1", label: "Evidence #E-001", type: "evidence",risk: 60,
    metadata: { "Type": "Financial Records", "Pages": "2,347" } },
];

const EDGES: GraphEdge[] = [
  { id: "e01", source: "p1", target: "c1", label: "Director of",    weight: 5, flagged: true },
  { id: "e02", source: "p1", target: "c2", label: "Director of",    weight: 4 },
  { id: "e03", source: "p2", target: "c1", label: "CFO",            weight: 4 },
  { id: "e04", source: "c1", target: "a1", label: "Controls",       weight: 5, flagged: true },
  { id: "e05", source: "c2", target: "a2", label: "Controls",       weight: 3 },
  { id: "e06", source: "a1", target: "a3", label: "Transferred ₹4Cr",weight:5, flagged: true },
  { id: "e07", source: "c1", target: "c3", label: "Parent co",      weight: 4 },
  { id: "e08", source: "c3", target: "a3", label: "Beneficial owner",weight:5, flagged: true },
  { id: "e09", source: "p3", target: "c3", label: "Listed Director", weight: 4 },
  { id: "e10", source: "p1", target: "d1", label: "Owner of",       weight: 2 },
  { id: "e11", source: "d1", target: "e1", label: "Evidence from",  weight: 3 },
  { id: "e12", source: "p4", target: "c1", label: "Employee",       weight: 2 },
  { id: "e13", source: "p1", target: "p2", label: "Co-conspirator", weight: 5, flagged: true },
  { id: "e14", source: "a2", target: "a1", label: "Transferred ₹85L",weight:4 },
];

// ─── Node config ──────────────────────────────────────────────────────────────

const NODE_STYLES: Record<NodeType, { color: string; icon: React.ElementType; size: number }> = {
  person:   { color: "#818cf8", icon: Users,       size: 28 },
  company:  { color: "#f59e0b", icon: Building,    size: 32 },
  account:  { color: "#34d399", icon: CreditCard,  size: 26 },
  device:   { color: "#60a5fa", icon: Smartphone,  size: 24 },
  case:     { color: "#f472b6", icon: AlertTriangle,size:30 },
  evidence: { color: "#a78bfa", icon: Eye,         size: 24 },
};

// ─── Canvas Renderer ──────────────────────────────────────────────────────────

function useGraphLayout(nodes: GraphNode[], edges: GraphEdge[]) {
  const positioned = useRef<Map<string, { x: number; y: number }>>(new Map());

  if (positioned.current.size === 0) {
    // Force-directed seed layout (simple circular + spring approximation)
    const cx = 600, cy = 400, r = 280;
    nodes.forEach((n, i) => {
      const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
      positioned.current.set(n.id, {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      });
    });

    // Pull connected nodes closer (5 relaxation passes)
    for (let pass = 0; pass < 5; pass++) {
      for (const edge of edges) {
        const sp = positioned.current.get(edge.source)!;
        const tp = positioned.current.get(edge.target)!;
        if (!sp || !tp) continue;
        const dx = tp.x - sp.x, dy = tp.y - sp.y;
        const d  = Math.sqrt(dx * dx + dy * dy) || 1;
        const ideal = 180;
        const f = (d - ideal) / d * 0.05;
        sp.x += dx * f; sp.y += dy * f;
        tp.x -= dx * f; tp.y -= dy * f;
      }
    }
  }

  return positioned.current;
}

// ─── Info Panel ───────────────────────────────────────────────────────────────

function NodeInfoPanel({ node, onClose }: { node: GraphNode; onClose: () => void }) {
  const style = NODE_STYLES[node.type];
  const riskColor =
    node.risk >= 80 ? "text-red-400" :
    node.risk >= 60 ? "text-orange-400" :
    node.risk >= 40 ? "text-yellow-400" : "text-green-400";

  const connections = EDGES.filter(e => e.source === node.id || e.target === node.id);

  return (
    <div className="w-72 glass-card rounded-xl border border-white/10 overflow-hidden">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: style.color + "20", border: `1px solid ${style.color}40` }}
          >
            <style.icon className="w-4 h-4" style={{ color: style.color }} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{node.label}</p>
            <p className="text-xs text-white/40 capitalize">{node.type}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-3">
        {/* Risk score */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-white/50">Risk Score</span>
            <span className={`font-bold ${riskColor}`}>{node.risk}/100</span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${node.risk}%`, backgroundColor: style.color }}
            />
          </div>
        </div>

        {/* Metadata */}
        {node.metadata && (
          <div className="space-y-1.5">
            {Object.entries(node.metadata).map(([k, v]) => (
              <div key={k} className="flex justify-between text-xs">
                <span className="text-white/40">{k}</span>
                <span className="text-white/80 font-medium">{v}</span>
              </div>
            ))}
          </div>
        )}

        {/* Connections */}
        <div className="pt-2 border-t border-white/10">
          <p className="text-xs text-white/40 mb-2">Connections ({connections.length})</p>
          <div className="space-y-1">
            {connections.slice(0, 4).map(edge => {
              const otherId = edge.source === node.id ? edge.target : edge.source;
              const other = NODES.find(n => n.id === otherId);
              return (
                <div key={edge.id} className="flex items-center gap-2 text-xs text-white/60">
                  <ChevronRight className="w-3 h-3 text-white/30" />
                  <span>{edge.label}</span>
                  <span className="text-white/40">{other?.label}</span>
                  {edge.flagged && <AlertTriangle className="w-3 h-3 text-red-400 ml-auto" />}
                </div>
              );
            })}
            {connections.length > 4 && (
              <p className="text-xs text-white/30 pl-5">+{connections.length - 4} more</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GraphPage() {
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const containerRef= useRef<HTMLDivElement>(null);
  const [zoom, setZoom]             = useState(1);
  const [pan, setPan]               = useState({ x: 0, y: 0 });
  const [dragging, setDragging]     = useState<{ startX: number; startY: number; panX: number; panY: number } | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [hoveredNode, setHoveredNode]   = useState<string | null>(null);
  const [search, setSearch]         = useState("");
  const [filterType, setFilterType] = useState<NodeType | "all">("all");
  const [showFlagged, setShowFlagged] = useState(false);

  const layout = useGraphLayout(NODES, EDGES);

  const visibleNodes = NODES.filter(n => {
    if (filterType !== "all" && n.type !== filterType) return false;
    if (showFlagged && !n.flagged) return false;
    if (search && !n.label.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  const visibleIds = new Set(visibleNodes.map(n => n.id));

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Draw edges
    for (const edge of EDGES) {
      if (!visibleIds.has(edge.source) || !visibleIds.has(edge.target)) continue;
      const sp = layout.get(edge.source)!, tp = layout.get(edge.target)!;
      if (!sp || !tp) continue;

      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(tp.x, tp.y);
      ctx.strokeStyle = edge.flagged ? "rgba(248,113,113,0.6)" : "rgba(255,255,255,0.15)";
      ctx.lineWidth   = edge.flagged ? 2 / zoom : 1.5 / zoom;
      ctx.setLineDash(edge.flagged ? [] : [4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Edge label (only when zoom > 0.8)
      if (zoom > 0.8) {
        const mx = (sp.x + tp.x) / 2, my = (sp.y + tp.y) / 2;
        ctx.font = `${10 / zoom}px Inter, sans-serif`;
        ctx.fillStyle = "rgba(255,255,255,0.3)";
        ctx.textAlign = "center";
        ctx.fillText(edge.label, mx, my - 4 / zoom);
      }
    }

    // Draw nodes
    for (const node of visibleNodes) {
      const pos = layout.get(node.id);
      if (!pos) continue;
      const style = NODE_STYLES[node.type];
      const isHovered   = hoveredNode === node.id;
      const isSelected  = selectedNode?.id === node.id;
      const r = style.size / 2 / zoom;

      // Glow for flagged
      if (node.flagged || isSelected) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r * 1.8, 0, 2 * Math.PI);
        const glowColor = isSelected ? "rgba(139,92,246,0.3)" : "rgba(248,113,113,0.25)";
        ctx.fillStyle = glowColor;
        ctx.fill();
      }

      // Node circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, 2 * Math.PI);
      ctx.fillStyle = style.color + (isHovered ? "FF" : "CC");
      ctx.fill();
      ctx.strokeStyle = isSelected ? "#8b5cf6" : node.flagged ? "#ef4444" : "rgba(255,255,255,0.2)";
      ctx.lineWidth   = (isSelected || node.flagged ? 2 : 1) / zoom;
      ctx.stroke();

      // Label
      ctx.font = `bold ${11 / zoom}px Inter, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.textAlign = "center";
      ctx.fillText(node.label, pos.x, pos.y + r + 14 / zoom);
    }

    ctx.restore();
  }, [zoom, pan, visibleNodes, visibleIds, layout, hoveredNode, selectedNode]);

  useEffect(() => { draw(); }, [draw]);

  // Resize canvas
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width  = el.clientWidth;
      canvas.height = el.clientHeight;
      draw();
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [draw]);

  const hitTest = useCallback((cx: number, cy: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const wx = (cx - rect.left - pan.x) / zoom;
    const wy = (cy - rect.top  - pan.y) / zoom;

    for (const node of visibleNodes) {
      const pos = layout.get(node.id);
      if (!pos) continue;
      const r = NODE_STYLES[node.type].size / 2 / zoom;
      const dx = wx - pos.x, dy = wy - pos.y;
      if (dx * dx + dy * dy <= r * r * zoom * zoom) return node;
    }
    return null;
  }, [visibleNodes, layout, pan, zoom]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragging) {
      setPan({ x: dragging.panX + e.clientX - dragging.startX, y: dragging.panY + e.clientY - dragging.startY });
      return;
    }
    const node = hitTest(e.clientX, e.clientY);
    setHoveredNode(node?.id ?? null);
    if (canvasRef.current) canvasRef.current.style.cursor = node ? "pointer" : "grab";
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setDragging({ startX: e.clientX, startY: e.clientY, panX: pan.x, panY: pan.y });
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (dragging) {
      const moved = Math.abs(e.clientX - dragging.startX) + Math.abs(e.clientY - dragging.startY);
      if (moved < 5) {
        const node = hitTest(e.clientX, e.clientY);
        setSelectedNode(node ?? null);
      }
    }
    setDragging(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom(z => Math.min(3, Math.max(0.3, z - e.deltaY * 0.001)));
  };

  const flaggedCount   = NODES.filter(n => n.flagged).length;
  const flaggedEdges   = EDGES.filter(e => e.flagged).length;
  const avgRisk        = Math.round(NODES.reduce((s, n) => s + n.risk, 0) / NODES.length);

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Network className="w-5 h-5 text-nyaya-400" />
            Investigation Graph Analytics
          </h1>
          <p className="text-xs text-white/40 mt-0.5">Entity relationship mapping — Palantir-style intelligence network</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Stats */}
          {[
            { label: "Entities",       value: NODES.length },
            { label: "Relationships",  value: EDGES.length },
            { label: "Flagged",        value: flaggedCount, color: "text-red-400" },
            { label: "Avg Risk",       value: `${avgRisk}%`, color: avgRisk >= 70 ? "text-orange-400" : "text-yellow-400" },
          ].map(s => (
            <div key={s.label} className="text-center px-3 py-1.5 glass-card rounded-lg border border-white/5">
              <p className={`text-sm font-bold ${s.color ?? "text-white"}`}>{s.value}</p>
              <p className="text-xs text-white/40">{s.label}</p>
            </div>
          ))}

          <div className="flex items-center gap-1.5">
            <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="p-2 glass-card rounded-lg border border-white/10 text-white/60 hover:text-white transition-colors">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={() => setZoom(z => Math.max(0.3, z - 0.2))} className="p-2 glass-card rounded-lg border border-white/10 text-white/60 hover:text-white transition-colors">
              <ZoomOut className="w-4 h-4" />
            </button>
            <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} className="p-2 glass-card rounded-lg border border-white/10 text-white/60 hover:text-white transition-colors">
              <Maximize2 className="w-4 h-4" />
            </button>
            <button className="p-2 glass-card rounded-lg border border-white/10 text-white/60 hover:text-white transition-colors">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="px-4 py-2 border-b border-white/5 flex items-center gap-3 shrink-0">
        <div className="relative w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
          <input
            type="text"
            placeholder="Search entities..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-nyaya-500/50"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(["all", "person", "company", "account", "device", "evidence"] as const).map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1 text-xs rounded-lg capitalize transition-colors ${
                filterType === t
                  ? "bg-nyaya-600/40 border border-nyaya-500/40 text-nyaya-300"
                  : "bg-white/5 border border-white/10 text-white/50 hover:text-white/80"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowFlagged(!showFlagged)}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg transition-colors border ${
            showFlagged
              ? "bg-red-500/20 border-red-500/40 text-red-300"
              : "bg-white/5 border-white/10 text-white/50 hover:text-white/80"
          }`}
        >
          <AlertTriangle className="w-3 h-3" />
          Flagged Only ({flaggedCount})
        </button>

        {/* Legend */}
        <div className="ml-auto flex items-center gap-3">
          {(Object.entries(NODE_STYLES) as [NodeType, typeof NODE_STYLES[NodeType]][]).slice(0, 4).map(([type, s]) => (
            <div key={type} className="flex items-center gap-1.5 text-xs text-white/40">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="capitalize">{type}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Graph + Info Panel */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas */}
        <div
          ref={containerRef}
          className="flex-1 relative bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 grid-bg"
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0"
            onMouseMove={handleMouseMove}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => { setDragging(null); setHoveredNode(null); }}
            onWheel={handleWheel}
            style={{ cursor: "grab" }}
          />

          {/* Zoom indicator */}
          <div className="absolute bottom-4 left-4 px-2 py-1 glass-card rounded-lg border border-white/10 text-xs text-white/40">
            {Math.round(zoom * 100)}%
          </div>
        </div>

        {/* Info Panel */}
        {selectedNode && (
          <div className="p-3 border-l border-white/10 bg-slate-900/50 backdrop-blur-sm">
            <NodeInfoPanel node={selectedNode} onClose={() => setSelectedNode(null)} />

            {/* AI Insights */}
            <div className="mt-3 w-72 glass-card rounded-xl border border-nyaya-500/20 p-4">
              <p className="text-xs font-semibold text-nyaya-400 uppercase tracking-wider mb-3">AI Intelligence</p>
              <div className="space-y-2 text-xs text-white/60">
                <p>• Entity shows patterns consistent with <span className="text-orange-400">layering phase</span> of money laundering</p>
                <p>• 3 connected shell companies incorporated within <span className="text-red-400">30-day window</span></p>
                <p>• Communication frequency spike detected <span className="text-yellow-400">48hrs before FIR</span></p>
                <p>• Recommended: Obtain <span className="text-cyan-400">bank statements for ₹2Cr+ transactions</span></p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
