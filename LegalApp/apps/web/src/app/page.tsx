"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import {
  Scale,
  Brain,
  Shield,
  Fingerprint,
  Network,
  FileSearch,
  ArrowRight,
  CheckCircle,
  Star,
  Gavel,
  Globe,
  Zap,
  Lock,
  BarChart3,
  ChevronRight,
  Play,
  Users,
  Building,
  BookOpen,
  ClipboardCheck,
  Cpu,
} from "lucide-react";

const features = [
  {
    icon: FileSearch,
    title: "Relativity-class eDiscovery",
    description:
      "AI-powered document review with OCR, semantic indexing, email threading, near-duplicate detection, and privilege review for enterprise litigation.",
    color: "from-blue-500 to-cyan-500",
    badge: "Enterprise",
  },
  {
    icon: Fingerprint,
    title: "Digital Evidence Intelligence",
    description:
      "Blockchain-verified chain of custody, deepfake detection, face recognition, GPS extraction, and tamper-proof forensic storage.",
    color: "from-purple-500 to-pink-500",
    badge: "Forensic-Grade",
  },
  {
    icon: Network,
    title: "Palantir-style Investigation",
    description:
      "Entity relationship graphs, fraud detection, anomaly analysis, AI-generated investigation reports with Palantir-inspired intelligence mapping.",
    color: "from-orange-500 to-red-500",
    badge: "Intelligence",
  },
  {
    icon: Brain,
    title: "AI Legal Research",
    description:
      "Semantic search across 50M+ Indian judgments, precedent recommendation, multilingual legal AI in Hindi, Tamil, Telugu, and 10+ languages.",
    color: "from-green-500 to-emerald-500",
    badge: "AI-First",
  },
  {
    icon: Scale,
    title: "Legal Case Management",
    description:
      "End-to-end case lifecycle with hearing tracking, AI summaries, chronology generation, client portal, and mobile-first advocate tools.",
    color: "from-nyaya-500 to-purple-500",
    badge: "Core",
  },
  {
    icon: ClipboardCheck,
    title: "Compliance & DPDP",
    description:
      "DPDP Act, AML, SEBI, RBI compliance automation with AI contract analysis, clause extraction, and real-time regulatory monitoring.",
    color: "from-yellow-500 to-orange-500",
    badge: "Regulatory",
  },
];

const stats = [
  { value: "50M+", label: "Indian Judgments", sublabel: "Supreme Court to District Courts" },
  { value: "99.9%", label: "Platform Uptime", sublabel: "Enterprise SLA guaranteed" },
  { value: "10+", label: "Indian Languages", sublabel: "Multilingual legal AI" },
  { value: "ISO 27001", label: "Security Certified", sublabel: "SOC 2 Type II ready" },
];

const clients = [
  { icon: Scale, label: "Law Firms" },
  { icon: Building, label: "Government Agencies" },
  { icon: Shield, label: "Cybercrime Units" },
  { icon: Gavel, label: "Judiciary" },
  { icon: BarChart3, label: "Corporate Legal" },
  { icon: Users, label: "Investigators" },
];

const modules = [
  "Legal Case Management",
  "eDiscovery Engine",
  "Digital Evidence Platform",
  "Investigation Intelligence",
  "AI Legal Research",
  "Compliance Automation",
  "WhatsApp Forensics",
  "Mobile Evidence",
  "AI Copilot",
  "Court Workflow",
  "Multilingual AI",
  "Audit & Security",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 lg:px-12 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center nyaya-glow">
            <Gavel className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold gradient-text text-lg">NyayaOne AI</span>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
          <Link href="#modules" className="hover:text-foreground transition-colors">Modules</Link>
          <Link href="#security" className="hover:text-foreground transition-colors">Security</Link>
          <Link href="/docs" className="hover:text-foreground transition-colors">Docs</Link>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/auth/login"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/onboarding"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all"
          >
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-6 lg:px-12 grid-bg">
        {/* Ambient glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-nyaya-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border-nyaya-500/30 text-xs font-medium text-nyaya-400 mb-8">
              <Zap className="w-3.5 h-3.5" />
              India's Most Advanced AI Legal Intelligence Platform
              <span className="w-1.5 h-1.5 rounded-full bg-nyaya-400 animate-pulse" />
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-6">
              <span className="text-foreground">AI-Powered</span>
              <br />
              <span className="gradient-text">Legal Intelligence</span>
              <br />
              <span className="text-foreground text-4xl lg:text-5xl">for Modern India</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              NyayaOne AI unifies eDiscovery, Digital Evidence, Investigation Intelligence,
              Legal Research, and Compliance — powered by advanced AI — built for Indian law
              firms, government agencies, police departments, and enterprises.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link
                href="/onboarding"
                className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-nyaya-500 to-purple-600 text-white font-semibold text-sm hover:opacity-90 transition-all nyaya-glow"
              >
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/demo"
                className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl glass-card border-white/20 text-foreground font-semibold text-sm hover:bg-white/8 transition-all"
              >
                <Play className="w-4 h-4" /> Watch Demo
              </Link>
            </div>

            {/* Client Types */}
            <div className="flex flex-wrap justify-center gap-3">
              {clients.map((c) => {
                const Icon = c.icon;
                return (
                  <div
                    key={c.label}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-xs text-muted-foreground"
                  >
                    <Icon className="w-3 h-3" />
                    {c.label}
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Hero Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 relative"
          >
            <div className="glass-card-elevated rounded-2xl overflow-hidden border-nyaya-500/20">
              <div className="h-8 bg-muted/30 flex items-center px-4 gap-2 border-b border-border">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                </div>
                <div className="flex-1 text-center text-xs text-muted-foreground">
                  app.nyayaone.ai/dashboard
                </div>
              </div>
              <div className="p-6 grid grid-cols-4 gap-4 min-h-64">
                {[
                  { label: "Active Cases", value: "247", change: "+12%", color: "text-blue-400" },
                  { label: "Evidence Items", value: "12,891", change: "+8.3%", color: "text-purple-400" },
                  { label: "AI Insights", value: "1,204", change: "+34%", color: "text-green-400" },
                  { label: "Risk Score", value: "Low", change: "Monitored", color: "text-green-400" },
                ].map((m) => (
                  <div key={m.label} className="glass-card p-4 rounded-xl">
                    <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
                    <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{m.change}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 lg:px-12 border-y border-border">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <p className="text-3xl font-bold gradient-text mb-1">{s.value}</p>
              <p className="text-sm font-medium text-foreground">{s.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.sublabel}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Enterprise-Grade <span className="gradient-text">Legal AI</span> Modules
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Every feature built specifically for the Indian legal ecosystem, with deep AI
              integration and enterprise security from day one.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6 hover:border-white/20 transition-all group"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-foreground">{f.title}</h3>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                      {f.badge}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section id="modules" className="py-16 px-6 lg:px-12 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">
              Complete <span className="gradient-text">Legal Operating System</span>
            </h2>
            <p className="text-muted-foreground">12 integrated modules. One unified platform.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {modules.map((m, i) => (
              <motion.div
                key={m}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2 p-3 glass-card rounded-lg text-sm"
              >
                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                <span className="text-foreground">{m}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-24 px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="ai-panel p-12 rounded-2xl text-center">
            <div className="absolute inset-0 rounded-2xl overflow-hidden">
              <div className="absolute inset-0 grid-bg opacity-30" />
            </div>
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center mx-auto mb-6 nyaya-glow">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold mb-4">
                Built for <span className="gradient-text">Indian Legal Security</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
                Zero-trust architecture, end-to-end encryption, DPDP-compliant data
                residency in India, immutable audit logs, and SOC 2-ready controls.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
                {[
                  { icon: Shield, label: "ISO 27001 Ready" },
                  { icon: Lock, label: "AES-256 Encryption" },
                  { icon: Globe, label: "India Data Residency" },
                  { icon: CheckCircle, label: "DPDP Compliant" },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className="glass-card p-4 rounded-xl">
                      <Icon className="w-5 h-5 text-primary mx-auto mb-2" />
                      <p className="text-xs font-medium">{s.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 lg:px-12 border-t border-border">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to Transform Your <span className="gradient-text">Legal Practice?</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Join 500+ legal professionals across India using NyayaOne AI to work faster, smarter, and more securely.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/onboarding"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-nyaya-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-all nyaya-glow"
            >
              Start Free 30-Day Trial <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl glass-card border-white/20 font-semibold hover:bg-white/8 transition-all"
            >
              Talk to Sales <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6 lg:px-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center">
              <Gavel className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-semibold gradient-text">NyayaOne AI</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2024 NyayaOne AI. Built for Indian Legal Excellence. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
            <Link href="/security" className="hover:text-foreground">Security</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
