"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Search,
  Zap,
  AlertTriangle,
  CheckCircle,
  Info,
  X,
  Brain,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface TopbarProps {
  sidebarCollapsed: boolean;
  title?: string;
  subtitle?: string;
}

const mockNotifications = [
  {
    id: "1",
    type: "critical",
    title: "Critical Evidence Alert",
    message: "AI detected potential deepfake in evidence EV-2024-0089",
    time: "2m ago",
    icon: AlertTriangle,
    color: "text-red-400",
  },
  {
    id: "2",
    type: "info",
    title: "Hearing Reminder",
    message: "Case #CRM-2024-0156 hearing at 10:30 AM tomorrow",
    time: "15m ago",
    icon: Info,
    color: "text-blue-400",
  },
  {
    id: "3",
    type: "success",
    title: "AI Analysis Complete",
    message: "eDiscovery batch of 1,247 documents analyzed",
    time: "1h ago",
    icon: CheckCircle,
    color: "text-green-400",
  },
];

export function Topbar({ sidebarCollapsed, title, subtitle }: TopbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-20 h-16 flex items-center gap-4 px-6 border-b border-border bg-background/80 backdrop-blur-xl transition-all duration-200",
        sidebarCollapsed ? "left-16" : "left-60"
      )}
    >
      {/* Page Title */}
      <div className="flex-1 min-w-0">
        {title && (
          <h1 className="text-sm font-semibold text-foreground truncate">{title}</h1>
        )}
        {subtitle && (
          <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
        )}
      </div>

      {/* Search */}
      <div className="flex items-center gap-2">
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cases, evidence, documents..."
                  className="w-full h-8 pl-8 pr-4 bg-muted/50 border border-border rounded-lg text-xs focus:outline-none focus:border-primary/50 focus:bg-muted"
                  onBlur={() => !searchQuery && setSearchOpen(false)}
                  onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
                />
                <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border">
                  ⌘K
                </kbd>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={() => setSearchOpen(!searchOpen)}
          className="p-2 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>

      {/* AI Quick Access */}
      <Link
        href="/copilot"
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 hover:bg-primary/15 transition-all text-xs font-medium text-primary"
      >
        <Brain className="w-3.5 h-3.5" />
        <span className="hidden sm:block">AI Copilot</span>
        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
      </Link>

      {/* System Status */}
      <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-green-500/10 border border-green-500/20">
        <Zap className="w-3 h-3 text-green-400" />
        <span className="text-[11px] font-medium text-green-400">All Systems Operational</span>
      </div>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative p-2 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 border border-background" />
        </button>

        <AnimatePresence>
          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifications(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-80 glass-card-elevated z-50 overflow-hidden"
              >
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <div>
                    <h3 className="text-sm font-semibold">Notifications</h3>
                    <p className="text-xs text-muted-foreground">3 unread</p>
                  </div>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded-md hover:bg-white/5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="divide-y divide-border max-h-80 overflow-y-auto">
                  {mockNotifications.map((n) => {
                    const Icon = n.icon;
                    return (
                      <div
                        key={n.id}
                        className="p-4 hover:bg-white/3 cursor-pointer transition-colors"
                      >
                        <div className="flex gap-3">
                          <div className={cn("mt-0.5 flex-shrink-0", n.color)}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-foreground">{n.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="p-3 border-t border-border">
                  <Link
                    href="/notifications"
                    className="text-xs text-primary hover:underline block text-center"
                    onClick={() => setShowNotifications(false)}
                  >
                    View all notifications
                  </Link>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* User Avatar */}
      <button className="flex items-center gap-2 hover:opacity-80 transition-opacity">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
          RK
        </div>
        <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
      </button>
    </header>
  );
}
