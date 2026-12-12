"use client";

import { useState } from "react";
import {
  AlertCircle,
  LogIn,
  LogOut,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { UserAccount } from "@/types/event";
import { ActionResult } from "@/lib/useEventStore";

interface AccountModalProps {
  currentUser: UserAccount | null;
  activePassCount: number;
  watchedCount: number;
  followedCategoriesCount: number;
  onLogin: (email: string, password: string) => ActionResult;
  onCreateAccount: (payload: {
    name: string;
    email: string;
    affiliation: string;
    password: string;
  }) => ActionResult;
  onSignOut: () => void;
  onClose: () => void;
  onToast: (msg: string, ok?: boolean) => void;
}

export function AccountModal({
  currentUser,
  activePassCount,
  watchedCount,
  followedCategoriesCount,
  onLogin,
  onCreateAccount,
  onSignOut,
  onClose,
  onToast,
}: AccountModalProps) {
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Create account form
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupAffiliation, setSignupAffiliation] = useState("");
  const [signupPassword, setSignupPassword] = useState("");

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = onLogin(loginEmail, loginPassword);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    onToast(res.message, true);
    onClose();
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (signupPassword.length < 4) {
      setErrorMsg("Password must be at least 4 characters.");
      return;
    }
    const res = onCreateAccount({
      name: signupName,
      email: signupEmail,
      affiliation: signupAffiliation,
      password: signupPassword,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    onToast(res.message, true);
    onClose();
  };

  const inputStyle = {
    borderColor: "var(--gx-border)",
    backgroundColor: "var(--gx-input-bg)",
    color: "var(--gx-text)",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4">
      <div
        className="gx-card relative flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-2xl"
        style={{ borderColor: "var(--gx-accent)" }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{ backgroundColor: "var(--gx-accent)" }}
        />

        {/* Header */}
        <div
          className="flex shrink-0 items-center justify-between border-b px-5 py-4"
          style={{ borderColor: "var(--gx-border)" }}
        >
          <div className="flex items-center gap-2">
            <UserCheck
              className="h-4 w-4"
              style={{
                color: "var(--gx-accent)",
                filter: "drop-shadow(0 0 6px var(--gx-accent-glow))",
              }}
            />
            <h2 className="text-base font-extrabold">
              {currentUser
                ? "My Account"
                : authTab === "login"
                ? "Log In to EventPulse GX"
                : "Create EventPulse GX Account"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close account modal"
            className="rounded-lg p-1.5 transition hover:opacity-80"
            style={{ color: "var(--gx-muted)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {currentUser ? (
            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--gx-accent)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black text-white"
                  style={{
                    backgroundColor: "var(--gx-accent)",
                    boxShadow: "0 0 16px -3px var(--gx-accent-glow)",
                  }}
                >
                  {currentUser.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold">
                    {currentUser.name}
                  </div>
                  <div
                    className="truncate text-xs"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    {currentUser.email}
                  </div>
                  <div
                    className="truncate text-[11px]"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    {currentUser.affiliation}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div
                  className="rounded-lg border p-2"
                  style={{ borderColor: "var(--gx-border)" }}
                >
                  <div className="text-base font-extrabold">
                    {activePassCount}
                  </div>
                  <div
                    className="text-[10px]"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    My Passes
                  </div>
                </div>
                <div
                  className="rounded-lg border p-2"
                  style={{ borderColor: "var(--gx-border)" }}
                >
                  <div className="text-base font-extrabold">{watchedCount}</div>
                  <div
                    className="text-[10px]"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    Watched
                  </div>
                </div>
                <div
                  className="rounded-lg border p-2"
                  style={{ borderColor: "var(--gx-border)" }}
                >
                  <div className="text-base font-extrabold">
                    {followedCategoriesCount}
                  </div>
                  <div
                    className="text-[10px]"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    Alert Types
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setErrorMsg(null);
                  setAuthTab("login");
                  onToast("Signed out. Log in or create a new account.");
                }}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 py-2.5 text-xs font-bold text-rose-400 transition hover:bg-rose-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <>
              {/* Auth Switcher Tabs: Log In | Create Account */}
              <div
                className="grid grid-cols-2 rounded-xl border p-1"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-bg)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("login");
                    setErrorMsg(null);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition"
                  style={
                    authTab === "login"
                      ? {
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                          boxShadow: "0 0 14px -4px var(--gx-accent-glow)",
                        }
                      : { color: "var(--gx-muted)" }
                  }
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("signup");
                    setErrorMsg(null);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition"
                  style={
                    authTab === "signup"
                      ? {
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                          boxShadow: "0 0 14px -4px var(--gx-accent-glow)",
                        }
                      : { color: "var(--gx-muted)" }
                  }
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Create Account
                </button>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-500/15 p-3 text-xs font-semibold text-rose-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {authTab === "login" ? (
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <div>
                    <label
                      className="mb-1 block text-[11px] font-bold"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="pranav.sahu@campus.edu"
                      className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-1 block text-[11px] font-bold"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                    style={{
                      backgroundColor: "var(--gx-accent)",
                      boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                    }}
                  >
                    <LogIn className="h-4 w-4" />
                    Log In
                  </button>

                  <p
                    className="text-center text-[11px]"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    New here?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab("signup");
                        setErrorMsg(null);
                      }}
                      className="font-bold underline"
                      style={{ color: "var(--gx-accent)" }}
                    >
                      Create a new account
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-3">
                  <div>
                    <label
                      className="mb-1 block text-[11px] font-bold"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="e.g. Ananya Verma"
                      className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-1 block text-[11px] font-bold"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="you@campus.edu"
                      className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-1 block text-[11px] font-bold"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      Role / Department
                    </label>
                    <input
                      type="text"
                      value={signupAffiliation}
                      onChange={(e) => setSignupAffiliation(e.target.value)}
                      placeholder="e.g. B.Tech CSE, Year 2"
                      className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-1 block text-[11px] font-bold"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      Password * (min 4 chars)
                    </label>
                    <input
                      type="password"
                      required
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Create a password"
                      className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                      style={inputStyle}
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                    style={{
                      backgroundColor: "var(--gx-accent)",
                      boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                    }}
                  >
                    <UserPlus className="h-4 w-4" />
                    Create Account & Sign In
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
