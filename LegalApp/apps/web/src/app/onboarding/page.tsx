"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Gavel,
  Building,
  Users,
  Scale,
  Shield,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Cpu,
  Globe,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const tenantTypes = [
  { id: "law_firm", icon: Scale, label: "Law Firm", desc: "Civil, criminal, corporate litigation" },
  { id: "government", icon: Building, label: "Government Agency", desc: "Regulatory & enforcement agencies" },
  { id: "police", icon: Shield, label: "Police Department", desc: "Cybercrime, forensics units" },
  { id: "corporate", icon: Cpu, label: "Corporate Legal", desc: "In-house legal & compliance teams" },
  { id: "judiciary", icon: Gavel, label: "Judiciary", desc: "Courts & tribunal administration" },
  { id: "investigation", icon: Globe, label: "Investigation Agency", desc: "CBI, ED, private investigators" },
];

const plans = [
  {
    id: "professional",
    name: "Professional",
    price: "₹49,999",
    period: "/month",
    desc: "For small to mid-size firms",
    features: [
      "Up to 25 users",
      "500 GB secure storage",
      "AI Legal Research",
      "Case Management",
      "eDiscovery (up to 10K docs/month)",
      "Standard support",
    ],
    popular: false,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "₹1,49,999",
    period: "/month",
    desc: "For large organizations",
    features: [
      "Unlimited users",
      "10 TB secure storage",
      "Full AI suite (all modules)",
      "Dedicated AI instances",
      "Unlimited eDiscovery",
      "Custom AI models",
      "24/7 priority support",
      "On-premises option",
    ],
    popular: true,
  },
  {
    id: "government",
    name: "Government",
    price: "Custom",
    period: "",
    desc: "For government & law enforcement",
    features: [
      "Sovereign cloud deployment",
      "Air-gapped installation option",
      "Custom compliance modules",
      "CERT-In certified",
      "Dedicated data sovereignty",
      "Government integration APIs",
    ],
    popular: false,
  },
];

const steps = ["Organization Type", "Basic Details", "Choose Plan", "Review & Start"];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedType, setSelectedType] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("enterprise");
  const [formData, setFormData] = useState({
    organizationName: "",
    domain: "",
    adminEmail: "",
    adminName: "",
    phone: "",
    state: "",
    teamSize: "",
  });

  const next = () => setCurrentStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setCurrentStep((s) => Math.max(s - 1, 0));

  const updateForm = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 grid-bg">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-nyaya-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/8 rounded-full blur-3xl" />
      </div>

      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center nyaya-glow">
          <Gavel className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold gradient-text text-lg">NyayaOne AI</span>
      </div>

      {/* Step Progress */}
      <div className="flex items-center gap-2 mb-8 w-full max-w-2xl">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-2 flex-1">
            <div
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all",
                i < currentStep
                  ? "bg-green-500 text-white"
                  : i === currentStep
                  ? "bg-primary text-white"
                  : "bg-white/10 text-muted-foreground"
              )}
            >
              {i < currentStep ? <CheckCircle className="w-4 h-4" /> : i + 1}
            </div>
            <span className={cn("text-xs hidden sm:block", i === currentStep ? "text-foreground font-medium" : "text-muted-foreground")}>
              {step}
            </span>
            {i < steps.length - 1 && (
              <div className={cn("flex-1 h-0.5 rounded-full", i < currentStep ? "bg-green-500" : "bg-white/10")} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl"
      >
        <div className="glass-card-elevated p-8 rounded-2xl">
          {/* Step 0: Organization Type */}
          {currentStep === 0 && (
            <div>
              <h2 className="text-xl font-bold mb-1">Select your organization type</h2>
              <p className="text-sm text-muted-foreground mb-6">
                We'll customize NyayaOne AI for your specific legal context
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {tenantTypes.map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedType(t.id)}
                      className={cn(
                        "p-4 rounded-xl border text-left transition-all",
                        selectedType === t.id
                          ? "border-primary/50 bg-primary/10"
                          : "border-border glass-card hover:border-white/20"
                      )}
                    >
                      <Icon
                        className={cn(
                          "w-6 h-6 mb-2",
                          selectedType === t.id ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      <p className="text-sm font-semibold">{t.label}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{t.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 1: Basic Details */}
          {currentStep === 1 && (
            <div>
              <h2 className="text-xl font-bold mb-1">Organization details</h2>
              <p className="text-sm text-muted-foreground mb-6">Tell us about your organization</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { field: "organizationName", label: "Organization Name", placeholder: "e.g. Sharma & Associates" },
                  { field: "domain", label: "Domain / Website", placeholder: "e.g. sharma-law.in" },
                  { field: "adminEmail", label: "Admin Email", placeholder: "admin@firma.in" },
                  { field: "adminName", label: "Admin Name", placeholder: "Full name" },
                  { field: "phone", label: "Phone Number", placeholder: "+91 98XXXXXXXX" },
                  { field: "state", label: "Primary State", placeholder: "e.g. Maharashtra" },
                ].map((f) => (
                  <div key={f.field}>
                    <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                      {f.label}
                    </label>
                    <input
                      type="text"
                      placeholder={f.placeholder}
                      value={formData[f.field as keyof typeof formData]}
                      onChange={(e) => updateForm(f.field, e.target.value)}
                      className="w-full h-10 px-3 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Choose Plan */}
          {currentStep === 2 && (
            <div>
              <h2 className="text-xl font-bold mb-1">Choose your plan</h2>
              <p className="text-sm text-muted-foreground mb-6">Scale as your practice grows</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={cn(
                      "relative text-left p-5 rounded-xl border transition-all",
                      selectedPlan === plan.id
                        ? "border-primary/50 bg-primary/10"
                        : "border-border glass-card hover:border-white/20"
                    )}
                  >
                    {plan.popular && (
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                        <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                          POPULAR
                        </span>
                      </div>
                    )}
                    <p className="font-bold text-sm">{plan.name}</p>
                    <p className="text-[11px] text-muted-foreground mb-2">{plan.desc}</p>
                    <p className="text-2xl font-bold gradient-text">
                      {plan.price}
                      <span className="text-sm font-normal text-muted-foreground">{plan.period}</span>
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                          <CheckCircle className="w-3 h-3 text-green-400 flex-shrink-0 mt-0.5" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {currentStep === 3 && (
            <div>
              <h2 className="text-xl font-bold mb-1">Ready to get started!</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Review your setup and activate NyayaOne AI
              </p>
              <div className="space-y-4">
                <div className="p-4 glass-card rounded-xl">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Organization
                  </p>
                  <p className="font-semibold">{formData.organizationName || "Your Organization"}</p>
                  <p className="text-xs text-muted-foreground">
                    {tenantTypes.find((t) => t.id === selectedType)?.label ?? "Organization"}
                  </p>
                </div>
                <div className="p-4 glass-card rounded-xl">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Selected Plan
                  </p>
                  <p className="font-semibold">{plans.find((p) => p.id === selectedPlan)?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {plans.find((p) => p.id === selectedPlan)?.price}
                    {plans.find((p) => p.id === selectedPlan)?.period}
                  </p>
                </div>
                <div className="p-4 glass-card rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-green-400" />
                    <p className="text-xs font-semibold text-green-400">Included in your setup</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {["AI Copilot", "eDiscovery Engine", "Evidence Platform", "Legal Research", "Case Management", "Compliance Dashboard"].map((f) => (
                      <div key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CheckCircle className="w-3 h-3 text-green-400" />
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={prev}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card text-sm text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              onClick={currentStep === steps.length - 1 ? () => (window.location.href = "/dashboard") : next}
              disabled={currentStep === 0 && !selectedType}
              className="flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-nyaya-500 to-purple-600 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {currentStep === steps.length - 1 ? (
                <>Activate Platform <Zap className="w-4 h-4" /></>
              ) : (
                <>Continue <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
