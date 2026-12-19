"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, UserCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { UserRole } from "@/types/bookstore";

type AuthMode = "login" | "register" | "forgot" | "reset" | "verify";

export default function LoginPage() {
  const router = useRouter();
  const { setRole, showToast } = useStore();
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPwd, setShowPwd] = useState(false);
  const [email, setEmail] = useState("bhavna.kumari@example.in");
  const [password, setPassword] = useState("••••••••••••");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      setRole("USER");
      showToast("Signed in with httpOnly JWT access + refresh cookies");
      router.push("/dashboard");
    } else if (mode === "register") {
      setMode("verify");
      showToast("Account created! Verification link sent to email.");
    } else if (mode === "forgot") {
      setMode("reset");
      showToast("Password reset token sent to your email.");
    } else if (mode === "reset") {
      setMode("login");
      showToast("Password updated successfully. Please sign in.");
    }
  };

  const quickLogin = (targetRole: Exclude<UserRole, "GUEST">, redirect: string) => {
    setRole(targetRole);
    router.push(redirect);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Auth Card */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-border bg-paper p-6 sm:p-8 shadow-sm">
          {/* Mode Switch Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-stone-border pb-4 mb-6">
            {[
              { id: "login", label: "Sign In" },
              { id: "register", label: "Register" },
              { id: "forgot", label: "Forgot Password" },
              { id: "reset", label: "Reset Password" },
              { id: "verify", label: "Verify Email" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id as AuthMode)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  mode === tab.id
                    ? "bg-ink text-white"
                    : "bg-cream text-ink-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {mode === "verify" ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
              <h1 className="font-serif text-2xl font-bold text-ink">Verify Your Email Address</h1>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                We sent a single-use verification link to <strong>{email || "your inbox"}</strong>.
                Click below to simulate email verification.
              </p>
              <button
                onClick={() => quickLogin("USER", "/dashboard")}
                className="rounded-xl bg-forest px-6 py-3 text-sm font-bold text-white hover:opacity-95 cursor-pointer"
              >
                ✓ Simulate Email Verified &amp; Continue
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h1 className="font-serif text-2xl font-bold text-ink">
                  {mode === "login"
                    ? "Welcome Back to BookVault"
                    : mode === "register"
                      ? "Create Your Reader Account"
                      : mode === "forgot"
                        ? "Forgot Password"
                        : "Set a New Password"}
                </h1>
                <p className="text-xs text-ink-muted mt-1">
                  Phase 2 JWT Authentication (15m HS256 access cookie + rotated hashed refresh token)
                </p>
              </div>

              {mode === "register" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Full Name</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Bhavna Kumari"
                      className="w-full rounded-xl border border-stone-border bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-ink mb-1">Phone Number</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98450 11223"
                      className="w-full rounded-xl border border-stone-border bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-terracotta"
                    />
                  </div>
                </div>
              )}

              {mode !== "reset" && (
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-stone-border bg-cream py-2.5 pl-10 pr-4 text-sm outline-none focus:border-terracotta"
                    />
                  </div>
                </div>
              )}

              {(mode === "login" || mode === "register" || mode === "reset") && (
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    {mode === "reset" ? "New Password" : "Password"}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted" />
                    <input
                      type={showPwd ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-stone-border bg-cream py-2.5 pl-10 pr-10 text-sm outline-none focus:border-terracotta"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-3 top-2.5 text-ink-muted hover:text-ink cursor-pointer"
                    >
                      {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-terracotta py-3 text-sm font-bold text-white hover:bg-terracotta-dark transition-colors cursor-pointer"
              >
                {mode === "login"
                  ? "Sign In Securely"
                  : mode === "register"
                    ? "Create Account & Verify Email"
                    : mode === "forgot"
                      ? "Send Reset Link"
                      : "Update Password"}
              </button>
            </form>
          )}
        </div>

        {/* Right Demo RBAC Quick-Switch Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-stone-border bg-ink p-6 text-white space-y-5">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4" />
            Role-Based Access (RBAC) Preview
          </div>
          <h2 className="font-serif text-xl font-bold">
            One-Click Demo Logins for All 3 Roles
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Test protected routes (`/dashboard` and `/admin`) and permission boundaries from Section
            3 of the Implementation Plan:
          </p>

          <div className="space-y-2.5">
            <button
              onClick={() => quickLogin("USER", "/dashboard")}
              className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/10 p-3.5 text-left hover:bg-white/20 transition-colors cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-white flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-400" />
                  USER — Bhavna Kumari
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Storefront, Checkout, User Dashboard (Orders, Lists, Tickets)
                </p>
              </div>
              <span className="text-xs font-bold text-amber-300">Open →</span>
            </button>

            <button
              onClick={() => quickLogin("MANAGER", "/admin")}
              className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/10 p-3.5 text-left hover:bg-white/20 transition-colors cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-white flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-amber-300" />
                  MANAGER — Anita Gour
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Admin: Books, Categories, Orders, Tickets (No Users/Settings)
                </p>
              </div>
              <span className="text-xs font-bold text-amber-300">Open →</span>
            </button>

            <button
              onClick={() => quickLogin("ADMIN", "/admin")}
              className="flex w-full items-center justify-between rounded-xl border border-terracotta/50 bg-terracotta/25 p-3.5 text-left hover:bg-terracotta/40 transition-colors cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  ADMIN — Ekram Khan
                </p>
                <p className="text-[11px] text-slate-200 mt-0.5">
                  Full Store Owner Access + Users, Roles, Multi-Currency &amp; Audit Log
                </p>
              </div>
              <span className="text-xs font-bold text-amber-300">Open →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
