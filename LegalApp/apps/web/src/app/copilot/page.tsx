"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Send,
  Sparkles,
  BookOpen,
  Scale,
  FileText,
  Shield,
  Search,
  Mic,
  Paperclip,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Gavel,
  AlertTriangle,
  Clock,
  ChevronRight,
  Zap,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { cn } from "@/lib/utils";
import type { AIMessage } from "@/types";

const quickActions = [
  { icon: Scale, label: "Summarize Case", prompt: "Summarize the current case timeline and key developments", color: "text-blue-400" },
  { icon: BookOpen, label: "Find Precedents", prompt: "Find relevant precedents for this matter in Indian courts", color: "text-green-400" },
  { icon: FileText, label: "Draft Document", prompt: "Draft a legal notice based on the case facts", color: "text-purple-400" },
  { icon: Shield, label: "Compliance Check", prompt: "Check DPDP Act compliance for our current data practices", color: "text-yellow-400" },
  { icon: Gavel, label: "Hearing Prep", prompt: "Prepare arguments for tomorrow's hearing", color: "text-orange-400" },
  { icon: AlertTriangle, label: "Risk Assessment", prompt: "Assess legal risks in the current investigation findings", color: "text-red-400" },
];

const sampleConversation: AIMessage[] = [
  {
    id: "1",
    role: "user",
    content: "Summarize the key legal issues in Case CRM-2024-0247 and suggest a strategy for the upcoming hearing.",
    timestamp: "2024-12-11T10:30:00",
  },
  {
    id: "2",
    role: "assistant",
    content: `## Case CRM-2024-0247 — Legal Analysis

**Case:** State of Maharashtra vs. Rajesh Mehta — Financial Fraud & Money Laundering

### Key Legal Issues Identified

1. **Section 420 IPC** — Cheating and dishonestly inducing delivery of property
   - Evidence: Wire transfer records showing ₹47 Cr in suspicious transactions

2. **PMLA 2002 (Section 3 & 4)** — Money laundering through hawala network
   - Evidence: Blockchain analysis of 6 shell company accounts

3. **IT Act 2000 (Section 66C)** — Identity fraud in digital transactions
   - Evidence: Deepfake detection in video evidence (94% confidence)

### Hearing Strategy Recommendations

**Primary Arguments:**
- Lead with the digital forensic evidence establishing the transaction trail
- Present blockchain verification of tamper-proof chain of custody
- Use AI-generated entity relationship graph to illustrate the syndicate structure

**Potential Defense Challenges:**
- Defense may challenge admissibility of deepfake detection analysis
- Prepare expert witness testimony on AI forensic methodology

**Precedents to Cite:**
- *Sharat Babu Digumarti v. Govt of NCT* (Supreme Court, 2017) — Digital evidence admissibility
- *State of Punjab v. Gurjant Singh* — Money laundering conviction standard`,
    timestamp: "2024-12-11T10:30:15",
    citations: [
      {
        id: "c1",
        title: "Sharat Babu Digumarti v. Govt of NCT",
        court: "Supreme Court of India",
        year: 2017,
        citation: "(2017) 2 SCC 18",
        relevanceScore: 94,
        snippet: "Digital evidence admissibility requires proper chain of custody...",
      },
      {
        id: "c2",
        title: "State v. Gurjant Singh",
        court: "Punjab & Haryana HC",
        year: 2019,
        citation: "2019 CrLJ 3421",
        relevanceScore: 87,
        snippet: "PMLA conviction requires proof of scheduled offence...",
      },
    ],
    confidence: 0.92,
  },
];

export default function CopilotPage() {
  const [messages, setMessages] = useState<AIMessage[]>(sampleConversation);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedContext, setSelectedContext] = useState<string[]>(["CRM-2024-0247"]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMsg: AIMessage = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    await new Promise((resolve) => setTimeout(resolve, 1800));

    const aiMsg: AIMessage = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: `Based on my analysis of your query and the current case context, here is my legal assessment:

**Analysis for:** "${content}"

I've reviewed the relevant provisions under Indian law, case precedents from the Supreme Court and High Courts, and applied them to your specific situation.

**Key Findings:**
1. The matter falls under the jurisdiction of the High Court based on the financial threshold
2. Multiple precedents support the position, with a primary case from 2022 being most applicable
3. Time-sensitive: A response is required within 30 days under the applicable statute

**Recommended Next Steps:**
- File the preliminary objections within 7 days
- Arrange expert testimony for the digital forensics evidence
- Prepare the affidavit of compliance documentation

*This analysis is based on Indian legal precedents as of 2024. Please consult with the lead attorney before taking action.*`,
      timestamp: new Date().toISOString(),
      confidence: 0.88,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <AppLayout title="AI Legal Copilot" subtitle="Your intelligent legal research and drafting assistant">
      <div className="h-[calc(100vh-10rem)] grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
        {/* Sidebar */}
        <div className="hidden lg:flex flex-col gap-4">
          {/* Context Panel */}
          <div className="glass-card p-4 flex-shrink-0">
            <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-3">
              Active Context
            </h3>
            <div className="space-y-2">
              {["CRM-2024-0247", "Evidence: EV-089", "INV-2024-056"].map((ctx) => (
                <button
                  key={ctx}
                  onClick={() => {
                    setSelectedContext((prev) =>
                      prev.includes(ctx) ? prev.filter((c) => c !== ctx) : [...prev, ctx]
                    );
                  }}
                  className={cn(
                    "w-full text-left flex items-center gap-2 p-2 rounded-lg text-xs transition-all",
                    selectedContext.includes(ctx)
                      ? "bg-primary/10 border border-primary/20 text-primary"
                      : "hover:bg-white/5 text-muted-foreground"
                  )}
                >
                  <div
                    className={cn(
                      "w-1.5 h-1.5 rounded-full flex-shrink-0",
                      selectedContext.includes(ctx) ? "bg-primary" : "bg-muted-foreground"
                    )}
                  />
                  {ctx}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-card p-4 flex-1">
            <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-3">
              Quick Actions
            </h3>
            <div className="space-y-1">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    onClick={() => sendMessage(action.prompt)}
                    className="w-full text-left flex items-center gap-2 p-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
                  >
                    <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${action.color}`} />
                    {action.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Capabilities */}
          <div className="glass-card p-4 flex-shrink-0">
            <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-3">
              AI Capabilities
            </h3>
            <div className="space-y-2">
              {[
                { label: "50M+ Indian Judgments", icon: BookOpen },
                { label: "Multilingual (10+ langs)", icon: Search },
                { label: "Real-time Case Context", icon: Zap },
                { label: "Citation Engine", icon: Gavel },
              ].map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.label} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <Icon className="w-3 h-3 text-primary" />
                    {cap.label}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3 flex flex-col glass-card overflow-hidden">
          {/* Chat Header */}
          <div className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center nyaya-glow">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">NyayaOne AI</p>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-[11px] text-green-400">Online · GPT-4o Turbo</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={cn("flex gap-3", msg.role === "user" && "flex-row-reverse")}
                >
                  {/* Avatar */}
                  <div
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold",
                      msg.role === "user"
                        ? "bg-gradient-to-br from-nyaya-500 to-purple-600 text-white"
                        : "bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/20"
                    )}
                  >
                    {msg.role === "user" ? "RK" : <Brain className="w-3.5 h-3.5 text-primary" />}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "glass-card rounded-tl-sm"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-invert prose-sm max-w-none">
                        {msg.content.split("\n").map((line, i) => {
                          if (line.startsWith("## ")) {
                            return <h2 key={i} className="text-sm font-bold text-foreground mt-2 mb-1">{line.slice(3)}</h2>;
                          }
                          if (line.startsWith("### ")) {
                            return <h3 key={i} className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-2 mb-1">{line.slice(4)}</h3>;
                          }
                          if (line.startsWith("**") && line.endsWith("**")) {
                            return <p key={i} className="font-semibold text-foreground text-xs mt-1">{line.slice(2, -2)}</p>;
                          }
                          if (line.startsWith("- ")) {
                            return <p key={i} className="text-xs text-muted-foreground ml-3">• {line.slice(2)}</p>;
                          }
                          if (line.startsWith("1. ") || line.startsWith("2. ") || line.startsWith("3. ")) {
                            return <p key={i} className="text-xs text-foreground">{line}</p>;
                          }
                          if (line.trim() === "") return <div key={i} className="h-1" />;
                          return <p key={i} className="text-xs text-foreground/90">{line}</p>;
                        })}
                      </div>
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}

                    {/* Citations */}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                          {msg.citations.length} Citations Found
                        </p>
                        <div className="space-y-2">
                          {msg.citations.map((c) => (
                            <div key={c.id} className="p-2 rounded-lg bg-primary/5 border border-primary/10">
                              <p className="text-[11px] font-semibold text-primary">{c.title}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {c.court} · {c.year} · {c.citation}
                              </p>
                              <div className="flex items-center gap-1 mt-1">
                                <div className="h-1 flex-1 bg-white/10 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-primary rounded-full"
                                    style={{ width: `${c.relevanceScore}%` }}
                                  />
                                </div>
                                <span className="text-[10px] text-primary">{c.relevanceScore}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Message Actions */}
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/5">
                        <button className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors">
                          <Copy className="w-3 h-3" />
                        </button>
                        <button className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-green-400 transition-colors">
                          <ThumbsUp className="w-3 h-3" />
                        </button>
                        <button className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-red-400 transition-colors">
                          <ThumbsDown className="w-3 h-3" />
                        </button>
                        {msg.confidence && (
                          <span className="ml-auto text-[10px] text-muted-foreground">
                            {Math.round(msg.confidence * 100)}% confidence
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Loading */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/20 flex items-center justify-center">
                  <Brain className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="glass-card rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
                          style={{ animationDelay: `${i * 0.2}s` }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">Analyzing legal context...</span>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-border flex-shrink-0">
            <div className="flex items-end gap-3">
              <div className="flex-1 glass-card rounded-xl overflow-hidden border-border focus-within:border-primary/40 transition-colors">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  placeholder="Ask NyayaOne AI anything — legal research, case analysis, document drafting, compliance queries..."
                  rows={2}
                  className="w-full px-4 pt-3 pb-1 bg-transparent text-sm text-foreground placeholder-muted-foreground resize-none focus:outline-none"
                />
                <div className="flex items-center gap-2 px-3 pb-2">
                  <button className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors">
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors">
                    <Mic className="w-4 h-4" />
                  </button>
                  <div className="ml-auto flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">⏎ to send · Shift+⏎ for newline</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0"
              >
                <Send className="w-4 h-4 text-primary-foreground" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
