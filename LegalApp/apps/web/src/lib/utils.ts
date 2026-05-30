import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, fmt = "dd MMM yyyy"): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, fmt);
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export function generateCaseNumber(prefix: string = "NYO"): string {
  const year = new Date().getFullYear();
  const seq = Math.floor(Math.random() * 9999).toString().padStart(4, "0");
  return `${prefix}-${year}-${seq}`;
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
}

export function getRiskColor(score: number): string {
  if (score >= 80) return "text-red-400";
  if (score >= 60) return "text-orange-400";
  if (score >= 40) return "text-yellow-400";
  return "text-green-400";
}

export function getRiskLabel(score: number): string {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

export function getPriorityColor(priority: string): string {
  const map: Record<string, string> = {
    critical: "badge-critical",
    high: "text-orange-400 bg-orange-500/20 border border-orange-500/30 text-xs px-2 py-0.5 rounded-full",
    medium: "badge-warning",
    low: "badge-info",
  };
  return map[priority] ?? "badge-info";
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    active: "badge-success",
    pending: "badge-warning",
    closed: "text-muted-foreground bg-muted/50 text-xs px-2 py-0.5 rounded-full",
    critical: "badge-critical",
    compliant: "badge-success",
    non_compliant: "badge-critical",
    partial: "badge-warning",
  };
  return map[status] ?? "badge-info";
}

export function hashFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsArrayBuffer(file);
    reader.onload = async () => {
      const buffer = reader.result as ArrayBuffer;
      const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
      resolve(hashHex);
    };
    reader.onerror = reject;
  });
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const INDIAN_COURTS = [
  "Supreme Court of India",
  "High Court of Delhi",
  "High Court of Bombay",
  "High Court of Madras",
  "High Court of Calcutta",
  "High Court of Karnataka",
  "High Court of Kerala",
  "High Court of Gujarat",
  "High Court of Rajasthan",
  "High Court of Allahabad",
  "High Court of Punjab & Haryana",
  "National Company Law Tribunal",
  "National Consumer Disputes Redressal Commission",
  "Armed Forces Tribunal",
  "Central Administrative Tribunal",
];

export const CASE_TYPES = [
  { value: "civil", label: "Civil" },
  { value: "criminal", label: "Criminal" },
  { value: "arbitration", label: "Arbitration" },
  { value: "investigation", label: "Investigation" },
  { value: "compliance", label: "Compliance" },
  { value: "corporate", label: "Corporate" },
];
