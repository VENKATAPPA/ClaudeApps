"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale,
  Search,
  Shield,
  FileSearch,
  Brain,
  BarChart3,
  Users,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
  Gavel,
  Fingerprint,
  Network,
  FileText,
  ClipboardCheck,
  Cpu,
  MessageSquare,
  HelpCircle,
  LogOut,
  Activity,
  BookOpen,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navSections = [
  {
    label: "Core Platform",
    items: [
      { href: "/dashboard", icon: BarChart3, label: "Dashboard", badge: null },
      { href: "/cases", icon: Scale, label: "Case Management", badge: "12" },
      { href: "/ediscovery", icon: FileSearch, label: "eDiscovery Engine", badge: "3.2K" },
      { href: "/evidence", icon: Fingerprint, label: "Digital Evidence", badge: "47" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "/investigation", icon: Network, label: "Investigation", badge: "5" },
      { href: "/research", icon: BookOpen, label: "Legal Research", badge: null },
      { href: "/graph", icon: Activity, label: "Graph Analytics", badge: null },
      { href: "/timeline", icon: Search, label: "Timeline Viewer", badge: null },
    ],
  },
  {
    label: "AI Systems",
    items: [
      { href: "/copilot", icon: Brain, label: "AI Copilot", badge: "NEW" },
      { href: "/review", icon: FileText, label: "AI Review Center", badge: "128" },
      { href: "/forensics", icon: Cpu, label: "Mobile Forensics", badge: null },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/compliance", icon: ClipboardCheck, label: "Compliance", badge: "!" },
      { href: "/audit", icon: Shield, label: "Audit & Security", badge: null },
      { href: "/reports", icon: BarChart3, label: "Reports", badge: null },
    ],
  },
  {
    label: "Management",
    items: [
      { href: "/team", icon: Users, label: "Team & RBAC", badge: null },
      { href: "/notifications", icon: Bell, label: "Notifications", badge: "9" },
      { href: "/settings", icon: Settings, label: "Settings", badge: null },
    ],
  },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="fixed left-0 top-0 bottom-0 z-30 flex flex-col bg-card/80 backdrop-blur-xl border-r border-border overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center flex-shrink-0 nyaya-glow">
            <Gavel className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
              >
                <span className="font-bold text-sm gradient-text">NyayaOne</span>
                <span className="block text-[10px] text-muted-foreground -mt-0.5">AI Legal Intelligence</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button
          onClick={onToggle}
          className="ml-auto p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
        {navSections.map((section) => (
          <div key={section.label}>
            <AnimatePresence>
              {!collapsed && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-2 mb-1"
                >
                  {section.label}
                </motion.p>
              )}
            </AnimatePresence>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onMouseEnter={() => setHoveredItem(item.href)}
                      onMouseLeave={() => setHoveredItem(null)}
                      className={cn(
                        "nav-item relative",
                        isActive && "nav-item-active",
                        collapsed && "justify-center px-2"
                      )}
                    >
                      <Icon className={cn("w-4 h-4 flex-shrink-0", isActive && "text-primary")} />
                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex-1 truncate"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {!collapsed && item.badge && (
                        <span
                          className={cn(
                            "text-[10px] px-1.5 py-0.5 rounded-full font-medium",
                            item.badge === "!" || item.badge === "NEW"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-white/10 text-muted-foreground"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                      {/* Tooltip for collapsed state */}
                      {collapsed && hoveredItem === item.href && (
                        <div className="absolute left-full ml-2 z-50 px-2 py-1 bg-popover border border-border rounded-md text-xs whitespace-nowrap shadow-lg">
                          {item.label}
                          {item.badge && (
                            <span className="ml-1 text-muted-foreground">({item.badge})</span>
                          )}
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="border-t border-border p-2 space-y-0.5 flex-shrink-0">
        <Link
          href="/help"
          className={cn("nav-item", collapsed && "justify-center px-2")}
        >
          <HelpCircle className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Help Center</span>}
        </Link>
        <button className={cn("nav-item w-full text-left", collapsed && "justify-center px-2")}>
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
        {!collapsed && (
          <div className="mt-2 p-3 glass-card rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center text-[10px] font-bold">
                RK
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">Raj Kumar</p>
                <p className="text-[10px] text-muted-foreground truncate">Senior Attorney</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] text-green-400">Online</span>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}
