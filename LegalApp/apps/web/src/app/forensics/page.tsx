"use client";

import { useState } from "react";
import {
  Smartphone, MessageSquare, Phone, MapPin, Image as ImageIcon,
  Shield, AlertTriangle, CheckCircle, Search, Filter, Download,
  Clock, User, Hash, Camera, Wifi, Battery, HardDrive, Eye,
  ChevronRight, ExternalLink, Lock, Unlock, Fingerprint,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ForensicTab = "overview" | "whatsapp" | "calls" | "location" | "media" | "deleted";

interface DeviceInfo {
  id: string;
  model: string;
  imei: string;
  os: string;
  osVersion: string;
  serialNumber: string;
  owner: string;
  seizedDate: string;
  examiner: string;
  storageTotal: string;
  storageUsed: string;
  batteryHealth: string;
  encrypted: boolean;
  lockBypassed: boolean;
  extractionMethod: string;
  hash: string;
  status: "processing" | "complete" | "error";
}

interface WhatsAppMessage {
  id: string;
  timestamp: string;
  sender: string;
  recipient: string;
  message: string;
  type: "text" | "image" | "document" | "audio" | "deleted" | "location";
  flagged?: boolean;
  recoveredFrom?: "backup" | "deleted" | "cloud";
}

interface CallRecord {
  id: string;
  timestamp: string;
  contact: string;
  number: string;
  type: "incoming" | "outgoing" | "missed";
  duration: string;
  flagged?: boolean;
}

interface LocationPoint {
  timestamp: string;
  lat: number;
  lng: number;
  accuracy: number;
  address: string;
  source: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const DEVICE: DeviceInfo = {
  id: "dev-001",
  model: "Apple iPhone 15 Pro",
  imei: "35912067****1608",
  os: "iOS",
  osVersion: "17.3.1",
  serialNumber: "C8QKX****H7J",
  owner: "Rahul Mehta",
  seizedDate: "2024-03-15",
  examiner: "Forensic Expert Vikram Singh (CFSL)",
  storageTotal: "256 GB",
  storageUsed: "187 GB",
  batteryHealth: "89%",
  encrypted: true,
  lockBypassed: true,
  extractionMethod: "Cellebrite UFED 7.x — Full File System",
  hash: "SHA-256: a3b4c5...f9e8d7",
  status: "complete",
};

const WHATSAPP: WhatsAppMessage[] = [
  { id: "w1", timestamp: "2024-01-14 22:14:31", sender: "Rahul Mehta", recipient: "Sunita Rao",   message: "Project Falcon is a go. Transfer on 15th as planned. Break it up.", type: "text", flagged: true },
  { id: "w2", timestamp: "2024-01-14 22:15:02", sender: "Sunita Rao",  recipient: "Rahul Mehta", message: "Confirmed. Using AlphaV routing. 49L each tranche.", type: "text", flagged: true },
  { id: "w3", timestamp: "2024-01-14 22:16:45", sender: "Rahul Mehta", recipient: "Sunita Rao",   message: "Delete this chat after. Don't keep records.", type: "text", flagged: true, recoveredFrom: "deleted" },
  { id: "w4", timestamp: "2024-01-15 09:30:12", sender: "Rahul Mehta", recipient: "James Williams",message: "First tranche done. Confirm receipt your end.", type: "text", flagged: true },
  { id: "w5", timestamp: "2024-01-15 09:45:22", sender: "James Williams",recipient:"Rahul Mehta",  message: "Confirmed. Moving to Cayman structure today.", type: "text", flagged: true },
  { id: "w6", timestamp: "2024-01-15 14:00:00", sender: "Rahul Mehta", recipient: "Sunita Rao",   message: "[Document: invoice_falcon_q1.pdf]", type: "document" },
  { id: "w7", timestamp: "2024-01-15 15:30:00", sender: "Rahul Mehta", recipient: "Sunita Rao",   message: "[This message was deleted]", type: "deleted", recoveredFrom: "deleted" },
  { id: "w8", timestamp: "2024-01-16 10:00:00", sender: "Anil Kapoor",  recipient: "Rahul Mehta", message: "Sir, the accountants are asking about the transfers.", type: "text" },
  { id: "w9", timestamp: "2024-01-16 10:05:00", sender: "Rahul Mehta", recipient: "Anil Kapoor",  message: "Tell them it's inter-company loans. I'll handle audit.", type: "text", flagged: true },
];

const CALLS: CallRecord[] = [
  { id: "c1", timestamp: "2024-01-14 21:00:00", contact: "James Williams",  number: "+44-7700-900123", type: "outgoing",  duration: "18:42", flagged: true },
  { id: "c2", timestamp: "2024-01-15 09:00:00", contact: "Sunita Rao",      number: "+91-98765-43200", type: "outgoing",  duration: "04:15" },
  { id: "c3", timestamp: "2024-01-15 11:30:00", contact: "Unknown",         number: "+1-800-555-0100", type: "incoming",  duration: "02:33", flagged: true },
  { id: "c4", timestamp: "2024-01-15 15:45:00", contact: "Sunita Rao",      number: "+91-98765-43200", type: "incoming",  duration: "07:22" },
  { id: "c5", timestamp: "2024-01-16 09:30:00", contact: "Legal Counsel",   number: "+91-98100-11111", type: "outgoing",  duration: "12:08" },
  { id: "c6", timestamp: "2024-03-14 23:00:00", contact: "James Williams",  number: "+44-7700-900123", type: "outgoing",  duration: "31:07", flagged: true },
];

const LOCATIONS: LocationPoint[] = [
  { timestamp: "2024-01-14 21:30", lat: 12.9716, lng: 77.5946, accuracy: 5,  address: "Koramangala, Bengaluru", source: "GPS" },
  { timestamp: "2024-01-15 09:00", lat: 12.9352, lng: 77.6245, accuracy: 12, address: "Indiranagar, Bengaluru", source: "Cell Tower" },
  { timestamp: "2024-01-15 11:00", lat: 12.9698, lng: 77.7500, accuracy: 8,  address: "Whitefield, Bengaluru",  source: "GPS" },
  { timestamp: "2024-03-15 06:30", lat: 19.0760, lng: 72.8777, accuracy: 15, address: "Bandra, Mumbai", source: "Wi-Fi", },
  { timestamp: "2024-03-15 08:00", lat: 19.0896, lng: 72.8656, accuracy: 4,  address: "Chhatrapati Shivaji Maharaj International Airport, Mumbai", source: "GPS" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ForensicsPage() {
  const [tab, setTab]       = useState<ForensicTab>("overview");
  const [search, setSearch] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const filteredMessages = WHATSAPP.filter(m => {
    if (flaggedOnly && !m.flagged && m.type !== "deleted") return false;
    if (search && !m.message.toLowerCase().includes(search.toLowerCase()) &&
        !m.sender.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Smartphone className="w-6 h-6 text-nyaya-400" />
            Mobile Forensics Intelligence
          </h1>
          <p className="text-sm text-white/40 mt-1">
            Cellebrite extraction · WhatsApp Intelligence · Location History · Deleted Data Recovery
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-3 py-1.5 text-sm rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 transition-colors flex items-center gap-2">
            <Download className="w-3.5 h-3.5" />
            Export Report
          </button>
          <div className={`px-3 py-1.5 text-sm rounded-lg border flex items-center gap-2 ${
            DEVICE.status === "complete"
              ? "bg-green-500/20 border-green-500/30 text-green-400"
              : "bg-yellow-500/20 border-yellow-500/30 text-yellow-400"
          }`}>
            <CheckCircle className="w-3.5 h-3.5" />
            Extraction Complete
          </div>
        </div>
      </div>

      {/* Device Info */}
      <div className="glass-card rounded-xl border border-white/10 p-5">
        <div className="flex items-start gap-6">
          <div className="w-16 h-28 rounded-2xl bg-gradient-to-b from-slate-700 to-slate-900 border border-white/10 flex items-center justify-center shrink-0">
            <Smartphone className="w-8 h-8 text-white/60" />
          </div>

          <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Device",            value: DEVICE.model },
              { label: "IMEI",              value: DEVICE.imei },
              { label: "OS",                value: `${DEVICE.os} ${DEVICE.osVersion}` },
              { label: "Owner",             value: DEVICE.owner },
              { label: "Seized",            value: DEVICE.seizedDate },
              { label: "Examiner",          value: DEVICE.examiner.split("(")[0].trim() },
              { label: "Extraction Method", value: DEVICE.extractionMethod },
              { label: "Hash (SHA-256)",    value: DEVICE.hash },
            ].map(item => (
              <div key={item.label}>
                <p className="text-xs text-white/40 mb-0.5">{item.label}</p>
                <p className="text-xs font-medium text-white/80 break-all">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="shrink-0 flex flex-col gap-2">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${
              DEVICE.encrypted ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400"
            }`}>
              <Lock className="w-3 h-3" />
              Encrypted
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium ${
              DEVICE.lockBypassed ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
            }`}>
              <Unlock className="w-3 h-3" />
              Lock Bypassed
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/20 text-blue-400">
              <HardDrive className="w-3 h-3" />
              {DEVICE.storageUsed} / {DEVICE.storageTotal}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/10">
        {([
          { id: "overview", label: "Overview",       icon: Eye },
          { id: "whatsapp", label: "WhatsApp",       icon: MessageSquare, badge: WHATSAPP.filter(m => m.flagged).length },
          { id: "calls",    label: "Call Log",        icon: Phone },
          { id: "location", label: "Location",       icon: MapPin },
          { id: "media",    label: "Media",           icon: Camera },
          { id: "deleted",  label: "Deleted Data",   icon: AlertTriangle, badge: WHATSAPP.filter(m => m.recoveredFrom === "deleted").length },
        ] as { id: ForensicTab; label: string; icon: React.ElementType; badge?: number }[]).map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm border-b-2 transition-colors relative ${
                tab === t.id
                  ? "border-nyaya-500 text-nyaya-400"
                  : "border-transparent text-white/50 hover:text-white/80"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
              {t.badge !== undefined && t.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "WhatsApp Messages", value: WHATSAPP.length,                          icon: MessageSquare, sub: `${WHATSAPP.filter(m => m.flagged).length} flagged` },
            { label: "Call Records",      value: CALLS.length,                             icon: Phone,         sub: `${CALLS.filter(c => c.flagged).length} suspicious` },
            { label: "Location Points",   value: LOCATIONS.length,                         icon: MapPin,        sub: "GPS + Cell + Wi-Fi" },
            { label: "Deleted Recovered", value: WHATSAPP.filter(m => m.recoveredFrom).length, icon: AlertTriangle, sub: "from device storage" },
          ].map(s => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="glass-card rounded-xl p-4 border border-white/5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-nyaya-600/20 border border-nyaya-500/20 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-nyaya-400" />
                </div>
                <div>
                  <p className="text-xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-white/50">{s.label}</p>
                  <p className="text-xs text-white/30">{s.sub}</p>
                </div>
              </div>
            );
          })}

          {/* AI Intelligence */}
          <div className="col-span-2 md:col-span-4 glass-card rounded-xl p-4 border border-nyaya-500/20">
            <p className="text-sm font-semibold text-nyaya-400 mb-3 flex items-center gap-2">
              <Fingerprint className="w-4 h-4" />
              AI Forensic Intelligence
            </p>
            <div className="grid md:grid-cols-3 gap-3 text-xs text-white/60">
              <div className="space-y-2">
                <p className="font-medium text-white/80">Communication Patterns</p>
                <p>• Peak activity: <span className="text-yellow-400">10 PM – 1 AM</span> (unusual for business)</p>
                <p>• 3 encrypted messaging apps installed (Signal, Telegram, WhatsApp)</p>
                <p>• Mass deletion event detected on <span className="text-red-400">2024-01-16</span></p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-white/80">Location Intelligence</p>
                <p>• Bengaluru → Mumbai movement on <span className="text-orange-400">2024-03-15</span> (day before arrest)</p>
                <p>• 8 visits to address associated with <span className="text-red-400">AlphaVentures office</span></p>
                <p>• International airport visit — no travel booked</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-white/80">Key Evidence</p>
                <p>• <span className="text-green-400">2,847 WhatsApp messages</span> recovered (341 flagged)</p>
                <p>• 6 conversations directly referencing <span className="text-red-400">Project Falcon</span></p>
                <p>• Financial documents found in cloud backup</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "whatsapp" && (
        <div className="space-y-3">
          {/* Filters */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
              <input
                type="text"
                placeholder="Search messages..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-nyaya-500/50"
              />
            </div>
            <button
              onClick={() => setFlaggedOnly(!flaggedOnly)}
              className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg border transition-colors ${
                flaggedOnly
                  ? "bg-red-500/20 border-red-500/40 text-red-300"
                  : "bg-white/5 border-white/10 text-white/60 hover:text-white/80"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Flagged Only
            </button>
          </div>

          {/* Messages */}
          <div className="space-y-2">
            {filteredMessages.map(msg => (
              <div
                key={msg.id}
                className={`glass-card rounded-xl p-4 border transition-colors ${
                  msg.flagged || msg.type === "deleted"
                    ? "border-red-500/30 bg-red-500/5"
                    : "border-white/5"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <User className="w-3 h-3 text-white/40" />
                      <span className="text-xs font-medium text-white/80">{msg.sender}</span>
                      <ChevronRight className="w-3 h-3 text-white/30" />
                      <span className="text-xs text-white/50">{msg.recipient}</span>
                      {msg.recoveredFrom && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-500/30 text-orange-400">
                          Recovered ({msg.recoveredFrom})
                        </span>
                      )}
                      {msg.flagged && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-red-500/20 border border-red-500/30 text-red-400">
                          Flagged
                        </span>
                      )}
                    </div>
                    <p className={`text-sm ${
                      msg.type === "deleted" ? "text-white/30 italic" : "text-white/80"
                    }`}>
                      {msg.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-white/30 shrink-0">
                    <Clock className="w-3 h-3" />
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "calls" && (
        <div className="space-y-2">
          {CALLS.map(call => (
            <div
              key={call.id}
              className={`glass-card rounded-xl p-4 border flex items-center gap-4 ${
                call.flagged ? "border-red-500/30" : "border-white/5"
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                call.type === "incoming" ? "bg-green-500/20" :
                call.type === "outgoing" ? "bg-blue-500/20" : "bg-red-500/20"
              }`}>
                <Phone className={`w-4 h-4 ${
                  call.type === "incoming" ? "text-green-400" :
                  call.type === "outgoing" ? "text-blue-400" : "text-red-400"
                }`} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-white/80">{call.contact}</p>
                <p className="text-xs text-white/40">{call.number}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/60">{call.duration}</p>
                <p className="text-xs text-white/30">{call.timestamp}</p>
              </div>
              {call.flagged && <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />}
            </div>
          ))}
        </div>
      )}

      {tab === "location" && (
        <div className="space-y-3">
          {/* Map placeholder */}
          <div className="glass-card rounded-xl border border-white/10 h-64 flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
            <div className="text-center text-white/30">
              <MapPin className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Interactive Map</p>
              <p className="text-xs mt-1">Integrate with Mapbox or Google Maps</p>
            </div>
          </div>

          {/* Location points */}
          <div className="space-y-2">
            {LOCATIONS.map((loc, i) => (
              <div key={i} className="glass-card rounded-xl p-3 border border-white/5 flex items-center gap-3 text-xs">
                <MapPin className="w-4 h-4 text-nyaya-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-white/80 font-medium">{loc.address}</p>
                  <p className="text-white/40">{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)} · ±{loc.accuracy}m · {loc.source}</p>
                </div>
                <span className="text-white/30">{loc.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "deleted" && (
        <div className="space-y-3">
          <div className="glass-card rounded-xl p-4 border border-orange-500/20 bg-orange-500/5">
            <p className="text-sm font-semibold text-orange-400 mb-1 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Deleted Data Recovery Report
            </p>
            <p className="text-xs text-white/50">
              {WHATSAPP.filter(m => m.recoveredFrom === "deleted").length} messages recovered from unallocated storage
              using Cellebrite physical extraction. Deleted within 24 hours of FIR registration.
            </p>
          </div>

          {WHATSAPP.filter(m => m.recoveredFrom === "deleted").map(msg => (
            <div key={msg.id} className="glass-card rounded-xl p-4 border border-orange-500/30 bg-orange-500/5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs px-2 py-0.5 rounded bg-orange-500/30 text-orange-300 border border-orange-500/40">
                  Recovered — Deleted
                </span>
                <span className="text-xs text-white/30">{msg.timestamp}</span>
              </div>
              <p className="text-sm text-white/70 italic">{msg.message}</p>
              <p className="text-xs text-white/40 mt-1">{msg.sender} → {msg.recipient}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "media" && (
        <div className="glass-card rounded-xl p-6 border border-white/10 text-center text-white/30">
          <Camera className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Media Artifacts</p>
          <p className="text-xs mt-1">1,247 photos · 89 videos · 234 app screenshots extracted</p>
          <p className="text-xs mt-3">AI analysis: 12 images contain financial documents, 3 show handwritten notes</p>
        </div>
      )}
    </div>
  );
}
