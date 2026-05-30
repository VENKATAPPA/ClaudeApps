"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Fingerprint,
  Upload,
  Shield,
  Hash,
  MapPin,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter,
  Search,
  Video,
  Image,
  FileText,
  Mic,
  Smartphone,
  Link2,
  ChevronRight,
  Brain,
  Lock,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { cn, formatFileSize, formatRelativeTime } from "@/lib/utils";
import type { DigitalEvidence } from "@/types";

const evidenceItems: DigitalEvidence[] = [
  {
    id: "ev1",
    caseId: "CRM-2024-0247",
    fileName: "surveillance_footage_oct15_2024.mp4",
    fileType: "video",
    fileSizeBytes: 2147483648,
    uploadedBy: "Investigator Sharma",
    uploadedAt: "2024-11-20T08:30:00",
    status: "analyzed",
    hash: { md5: "a3f4...", sha256: "7c8d1e2f...", sha512: "9abc..." },
    blockchainTxId: "0x7f2c3a1b...",
    chainOfCustody: [],
    metadata: {
      gpsCoordinates: { lat: 19.076, lng: 72.8777 },
      captureDateTime: "2024-10-15T23:47:00",
      deviceModel: "Hikvision DS-2CD2385G1",
    },
    aiAnalysis: {
      summary: "CCTV footage from Bank Branch — suspicious activity detected at ATM",
      keyFindings: [
        "Face detected matching suspect profile (87% confidence)",
        "Unusual behavior pattern at 23:47",
        "Vehicle plate partially visible",
      ],
      entities: [],
      riskLevel: "critical",
      classificationTags: ["cctv", "suspect", "financial-crime"],
      faceDetected: true,
      deepfakeConfidence: 3,
      objectsDetected: ["person", "ATM", "vehicle", "cash"],
      analysisCompletedAt: "2024-11-20T09:15:00",
    },
    tags: ["cctv", "surveillance", "suspect"],
    isAdmissible: true,
  },
  {
    id: "ev2",
    caseId: "CRM-2024-0247",
    fileName: "whatsapp_conversation_export.zip",
    fileType: "whatsapp",
    fileSizeBytes: 45678901,
    uploadedBy: "Cyber Cell Mumbai",
    uploadedAt: "2024-11-18T14:22:00",
    status: "analyzed",
    hash: { md5: "b2c5...", sha256: "4e5f6a7b...", sha512: "1def..." },
    blockchainTxId: "0x3b8c9d2e...",
    chainOfCustody: [],
    metadata: {
      deviceModel: "iPhone 14 Pro",
      serialNumber: "DMPT7XXXXX",
    },
    aiAnalysis: {
      summary: "WhatsApp communications containing coded financial instructions",
      keyFindings: [
        "247 messages analyzing transaction codes",
        "3 deleted messages recovered",
        "Contact network of 12 individuals mapped",
      ],
      entities: [],
      riskLevel: "critical",
      classificationTags: ["communication", "financial", "coded-messages"],
      textExtracted: "247 messages extracted, 3 deleted recovered",
      analysisCompletedAt: "2024-11-18T16:45:00",
    },
    tags: ["whatsapp", "communication", "mobile-forensics"],
    isAdmissible: true,
  },
  {
    id: "ev3",
    caseId: "CRM-2024-0247",
    fileName: "financial_statements_manipulated.pdf",
    fileType: "document",
    fileSizeBytes: 3456789,
    uploadedBy: "Forensic Auditor",
    uploadedAt: "2024-11-15T11:00:00",
    status: "flagged",
    hash: { md5: "c9d2...", sha256: "8f9a0b1c...", sha512: "5678..." },
    blockchainTxId: "0x9d4e5f1a...",
    chainOfCustody: [],
    metadata: {},
    aiAnalysis: {
      summary: "Financial documents showing evidence of manipulation",
      keyFindings: [
        "Document metadata shows post-creation modification",
        "Font inconsistencies detected on pages 3, 7, 12",
        "Digital signature invalid — possible forgery",
      ],
      entities: [],
      riskLevel: "critical",
      classificationTags: ["financial", "forgery", "manipulation"],
      analysisCompletedAt: "2024-11-15T12:30:00",
    },
    tags: ["financial", "forgery", "critical"],
    isAdmissible: false,
  },
];

const fileTypeIcons: Record<string, typeof Video> = {
  video: Video,
  image: Image,
  document: FileText,
  audio: Mic,
  whatsapp: Smartphone,
  mobile_backup: Smartphone,
};

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  uploaded: { label: "Uploaded", color: "text-blue-400 bg-blue-500/10", icon: Clock },
  processing: { label: "Processing", color: "text-yellow-400 bg-yellow-500/10", icon: RefreshCw },
  analyzed: { label: "Analyzed", color: "text-green-400 bg-green-500/10", icon: CheckCircle },
  verified: { label: "Verified", color: "text-green-400 bg-green-500/10", icon: Shield },
  flagged: { label: "Flagged", color: "text-red-400 bg-red-500/10", icon: AlertTriangle },
};

function RefreshCw({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>;
}

export default function EvidencePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null);

  return (
    <AppLayout
      title="Digital Evidence Platform"
      subtitle="Blockchain-verified chain of custody, AI analysis, and forensic intelligence"
    >
      <div className="space-y-6 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Evidence", value: "12,891", icon: Fingerprint, color: "text-purple-400", sub: "Across all cases" },
            { label: "Blockchain Verified", value: "11,203", icon: Link2, color: "text-green-400", sub: "99.7% integrity" },
            { label: "AI Analyzed", value: "9,847", icon: Brain, color: "text-blue-400", sub: "76.4% complete" },
            { label: "Flagged Items", value: "47", icon: AlertTriangle, color: "text-red-400", sub: "Requires review" },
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
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`w-4 h-4 ${s.color}`} />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{s.sub}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Evidence List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Toolbar */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search evidence by file name, hash, GPS..."
                  className="w-full h-8 pl-8 pr-4 bg-muted/50 border border-border rounded-lg text-xs focus:outline-none focus:border-primary/50"
                />
              </div>
              <button className="flex items-center gap-1.5 px-3 h-8 rounded-lg glass-card text-xs text-muted-foreground">
                <Filter className="w-3.5 h-3.5" /> Filter
              </button>
              <button className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-primary text-primary-foreground text-xs font-medium">
                <Upload className="w-3.5 h-3.5" /> Upload
              </button>
            </div>

            {/* Evidence Cards */}
            <div className="space-y-3">
              {evidenceItems.map((ev, i) => {
                const FileIcon = fileTypeIcons[ev.fileType] ?? FileText;
                const status = statusConfig[ev.status] ?? statusConfig.uploaded;
                const StatusIcon = status.icon;
                const isSelected = selectedEvidence === ev.id;

                return (
                  <motion.div
                    key={ev.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setSelectedEvidence(isSelected ? null : ev.id)}
                    className={cn(
                      "evidence-card",
                      isSelected && "border-primary/40 bg-primary/5"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                        <FileIcon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full", status.color)}>
                            <span className="flex items-center gap-1">
                              <StatusIcon className="w-2.5 h-2.5" />
                              {status.label}
                            </span>
                          </span>
                          {ev.blockchainTxId && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-500/10 text-green-400 flex items-center gap-1">
                              <Link2 className="w-2.5 h-2.5" /> Blockchain Verified
                            </span>
                          )}
                          {!ev.isAdmissible && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-400">
                              Not Admissible
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-foreground mb-1 truncate">
                          {ev.fileName}
                        </p>
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="text-[11px] text-muted-foreground">
                            {formatFileSize(ev.fileSizeBytes)}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {formatRelativeTime(ev.uploadedAt)}
                          </span>
                          {ev.metadata.gpsCoordinates && (
                            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {ev.metadata.gpsCoordinates.lat.toFixed(4)}, {ev.metadata.gpsCoordinates.lng.toFixed(4)}
                            </span>
                          )}
                        </div>

                        {/* AI Analysis */}
                        {ev.aiAnalysis && (
                          <div className="mt-2 p-2 bg-primary/5 border border-primary/10 rounded-lg">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Brain className="w-3 h-3 text-primary" />
                              <span className="text-[10px] font-semibold text-primary">AI Findings</span>
                              <span
                                className={cn(
                                  "text-[9px] px-1.5 py-0.5 rounded-full ml-auto",
                                  ev.aiAnalysis.riskLevel === "critical"
                                    ? "badge-critical"
                                    : ev.aiAnalysis.riskLevel === "high"
                                    ? "text-orange-400 bg-orange-500/10"
                                    : "badge-success"
                                )}
                              >
                                {ev.aiAnalysis.riskLevel} risk
                              </span>
                            </div>
                            <ul className="space-y-0.5">
                              {ev.aiAnalysis.keyFindings.slice(0, 2).map((f, idx) => (
                                <li key={idx} className="text-[10px] text-muted-foreground flex items-start gap-1">
                                  <span className="text-primary mt-0.5">•</span> {f}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      <ChevronRight
                        className={cn(
                          "w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform",
                          isSelected && "rotate-90 text-primary"
                        )}
                      />
                    </div>

                    {/* Chain of Custody Preview */}
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 pt-4 border-t border-border"
                      >
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                              Chain of Custody
                            </p>
                            <div className="space-y-2">
                              {[
                                { action: "Collected", by: "Inv. Sharma", time: "Nov 15, 09:30" },
                                { action: "Transferred", by: "Cyber Lab", time: "Nov 16, 14:20" },
                                { action: "Analyzed", by: "AI System", time: "Nov 17, 08:00" },
                              ].map((e, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-[11px]">
                                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
                                  <span className="font-medium">{e.action}</span>
                                  <span className="text-muted-foreground">·</span>
                                  <span className="text-muted-foreground">{e.by}</span>
                                  <span className="text-muted-foreground ml-auto">{e.time}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                              Hash Verification
                            </p>
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="text-muted-foreground font-mono">SHA-256</span>
                                <span className="text-green-400 flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Verified
                                </span>
                              </div>
                              <p className="text-[9px] font-mono text-muted-foreground truncate">
                                {ev.hash.sha256}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary hover:bg-primary/15">
                            <Eye className="w-3.5 h-3.5" /> View Full Analysis
                          </button>
                          <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-card text-xs text-muted-foreground hover:text-foreground">
                            <Lock className="w-3.5 h-3.5" /> Custody Report
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Evidence Upload Panel */}
          <div className="space-y-4">
            <div className="glass-card p-5">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                <Upload className="w-4 h-4 text-primary" /> Upload Evidence
              </h3>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/40 transition-colors cursor-pointer">
                <Fingerprint className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-xs font-medium text-foreground mb-1">Drop files here</p>
                <p className="text-[11px] text-muted-foreground mb-3">
                  Video, images, documents, mobile backups
                </p>
                <button className="px-4 py-2 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary hover:bg-primary/15">
                  Browse Files
                </button>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  Auto SHA-256 + MD5 hash generation
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  Blockchain verification on upload
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  AI analysis triggered automatically
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  GPS & metadata extraction
                </div>
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="font-semibold text-sm mb-3">AI Analysis Queue</h3>
              <div className="space-y-3">
                {[
                  { name: "video_extraction.mp4", progress: 78, type: "Deepfake Detection" },
                  { name: "mobile_backup.tar", progress: 45, type: "Data Recovery" },
                  { name: "network_logs.pcap", progress: 92, type: "Traffic Analysis" },
                ].map((q) => (
                  <div key={q.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-foreground truncate flex-1">{q.name}</span>
                      <span className="text-primary ml-2">{q.progress}%</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">{q.type}</p>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full transition-all"
                        style={{ width: `${q.progress}%` }}
                      />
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
