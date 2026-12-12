"use client";

import { useState } from "react";
import {
  LogIn,
  LogOut,
  Sparkles,
  Ticket,
  UserCheck,
  X,
} from "lucide-react";
import { DEMO_ACCOUNT } from "@/data/seed";
import { UserAccount } from "@/types/event";

interface AccountModalProps {
  currentUser: UserAccount | null;
  activePassCount: number;
  watchedCount: number;
  followedCategoriesCount: number;
  onSignInDemo: () => void;
  onSignInCustom: (payload: {
    name: string;
    email: string;
    affiliation: string;
  }) => void;
  onSignOut: () => void;
  onClose: () => void;
  onToast: (msg: string, ok?: boolean) => void;
}

export function AccountModal({
  currentUser,
  activePassCount,
  watchedCount,
  followedCategoriesCount,
  onSignInDemo,
  onSignInCustom,
  onSignOut,
  onClose,
  onToast,
}: AccountModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [affiliation, setAffiliation] = useState("");

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onSignInCustom({ name, email, affiliation });
    onToast(`Signed in as ${name.trim()}!`);
    onClose();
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
                ? "Account & Personalization"
                : "Sign In to EventPulse GX"}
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
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {currentUser && (
            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--gx-accent)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <div className="flex items-center justify-between gap-3">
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
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-extrabold">
                        {currentUser.name}
                      </span>
                      {currentUser.isDemo && (
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider"
                          style={{
                            backgroundColor: "var(--gx-accent-soft)",
                            color: "var(--gx-accent)",
                          }}
                        >
                          Demo Account
                        </span>
                      )}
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
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div
                  className="rounded-lg border p-2"
                  style={{ borderColor: "var(--gx-border)" }}
                >
                  <div className="text-base font-extrabold">{activePassCount}</div>
                  <div className="text-[10px]" style={{ color: "var(--gx-muted)" }}>
                    My Passes
                  </div>
                </div>
                <div
                  className="rounded-lg border p-2"
                  style={{ borderColor: "var(--gx-border)" }}
                >
                  <div className="text-base font-extrabold">{watchedCount}</div>
                  <div className="text-[10px]" style={{ color: "var(--gx-muted)" }}>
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
                  <div className="text-[10px]" style={{ color: "var(--gx-muted)" }}>
                    Alert Types
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onToast("Signed out.");
                }}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 py-2 text-xs font-bold text-rose-400 transition hover:bg-rose-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}

          {/* Single Presentation Demo Account */}
          {!currentUser?.isDemo && (
            <div
              className="rounded-xl border p-4"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
                <Sparkles
                  className="h-3.5 w-3.5"
                  style={{ color: "var(--gx-accent)" }}
                />
                Presentation Demo Account
              </div>
              <p
                className="mt-1 text-xs leading-relaxed"
                style={{ color: "var(--gx-muted)" }}
              >
                Instant access as <strong>{DEMO_ACCOUNT.name}</strong> (
                {DEMO_ACCOUNT.email}) with pre-loaded QR passes & live updates.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSignInDemo();
                  onToast(`Signed in to Demo Account (${DEMO_ACCOUNT.name})`);
                  onClose();
                }}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                style={{
                  backgroundColor: "var(--gx-accent)",
                  boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                }}
              >
                <Ticket className="h-4 w-4" />
                Continue with Demo Account
              </button>
            </div>
          )}

          {/* Personalize with Own Name / Email */}
          <form
            onSubmit={handleCustomSubmit}
            className="space-y-3 rounded-xl border p-4"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-bg-elevated)",
            }}
          >
            <div className="text-xs font-extrabold uppercase tracking-wider">
              {currentUser
                ? "Switch to Your Own Profile"
                : "Sign In with Your Details"}
            </div>
            <div>
              <label
                className="mb-1 block text-[11px] font-bold"
                style={{ color: "var(--gx-muted)" }}
              >
                Full Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Riya Nair"
                className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-input-bg)",
                  color: "var(--gx-text)",
                }}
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@campus.edu"
                className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-input-bg)",
                  color: "var(--gx-text)",
                }}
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
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                placeholder="e.g. B.Tech CSE, Year 2"
                className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-input-bg)",
                  color: "var(--gx-text)",
                }}
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition hover:opacity-90"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-surface-2)",
              }}
            >
              <LogIn className="h-3.5 w-3.5" />
              Save & Personalize Session
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
