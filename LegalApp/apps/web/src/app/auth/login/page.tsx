"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Gavel,
  Eye,
  EyeOff,
  Shield,
  Fingerprint,
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState("");
  const [step, setStep] = useState<"credentials" | "mfa">("credentials");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setIsLoading(false);
    if (step === "credentials") {
      setStep("mfa");
    } else {
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 grid-bg">
      {/* Background Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-nyaya-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-purple-500/8 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-nyaya-500 to-purple-600 flex items-center justify-center mx-auto mb-4 nyaya-glow">
            <Gavel className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold gradient-text">NyayaOne AI</h1>
          <p className="text-sm text-muted-foreground mt-1">Legal Intelligence Platform</p>
        </div>

        {/* Card */}
        <div className="glass-card-elevated p-8 rounded-2xl">
          <div className="mb-6">
            <h2 className="text-lg font-bold">
              {step === "credentials" ? "Sign in to your account" : "Two-Factor Authentication"}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {step === "credentials"
                ? "Enter your credentials to access the platform"
                : "Enter the 6-digit code from your authenticator app"}
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 mb-4">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {step === "credentials" ? (
              <>
                <div>
                  <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="attorney@firm.in"
                      required
                      className="w-full h-11 pl-10 pr-4 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:bg-muted/70"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Password</label>
                    <Link href="/auth/reset" className="text-xs text-primary hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••"
                      required
                      className="w-full h-11 pl-10 pr-11 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:bg-muted/70"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                  Authenticator Code
                </label>
                <input
                  type="text"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  required
                  className="w-full h-14 text-center text-2xl font-mono tracking-widest bg-muted/50 border border-border rounded-xl focus:outline-none focus:border-primary/50"
                />
                <p className="text-[11px] text-muted-foreground mt-2 text-center">
                  Code expires in <span className="text-primary">02:47</span>
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-nyaya-500 to-purple-600 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-60 transition-all"
            >
              {isLoading ? (
                <div className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {step === "credentials" ? (
                    <>Continue <ArrowRight className="w-4 h-4" /></>
                  ) : (
                    <>Verify & Sign In <Shield className="w-4 h-4" /></>
                  )}
                </>
              )}
            </button>
          </form>

          {step === "credentials" && (
            <>
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card px-3 text-xs text-muted-foreground">or</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button className="flex items-center justify-center gap-2 h-10 rounded-xl glass-card hover:bg-white/8 transition-all text-xs text-muted-foreground hover:text-foreground">
                  <Shield className="w-4 h-4 text-blue-400" /> Azure AD SSO
                </button>
                <button className="flex items-center justify-center gap-2 h-10 rounded-xl glass-card hover:bg-white/8 transition-all text-xs text-muted-foreground hover:text-foreground">
                  <Fingerprint className="w-4 h-4 text-green-400" /> Biometric
                </button>
              </div>
            </>
          )}

          {step === "mfa" && (
            <button
              onClick={() => setStep("credentials")}
              className="w-full mt-4 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back to credentials
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-3 mt-6 text-xs text-muted-foreground">
          <Shield className="w-3.5 h-3.5" />
          <span>Zero-trust security · AES-256 encryption · DPDP compliant</span>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          New to NyayaOne?{" "}
          <Link href="/onboarding" className="text-primary hover:underline">
            Request enterprise access
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
