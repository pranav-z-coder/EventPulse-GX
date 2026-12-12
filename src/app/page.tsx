"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  LogIn,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { useEventStore } from "@/lib/useEventStore";
import { ParticipantHub } from "@/components/ParticipantHub";
import { OrganiserStudio } from "@/components/OrganiserStudio";
import { SettingsPanel } from "@/components/SettingsPanel";
import { NotificationBell } from "@/components/NotificationBell";
import { AccountModal } from "@/components/AccountModal";

type AppSection = "participant" | "organiser" | "settings";

export default function HomePage() {
  const {
    state,
    hydrated,
    setAppearance,
    signInDemo,
    signInCustom,
    signOut,
    toggleFollowEvent,
    toggleFollowCategory,
    markNotificationSeen,
    markAllNotificationsSeen,
    registerForEvent,
    cancelRegistration,
    restoreRegistration,
    toggleCheckIn,
    checkInByIdOrCode,
    promoteWaitlisted,
    saveEvent,
    toggleEventStatus,
    deleteEvent,
    postAnnouncement,
    resetDemoData,
  } = useEventStore();

  const [section, setSection] = useState<AppSection>("participant");
  const [externalEventId, setExternalEventId] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  // Sync Opera GX theme & mode attributes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-gx-theme", state.appearance.theme);
    root.setAttribute("data-gx-mode", state.appearance.mode);
  }, [state.appearance.theme, state.appearance.mode]);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3500);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        state.appearance.gxGrid ? "gx-backdrop-grid" : "gx-backdrop-plain"
      }`}
      style={{ color: "var(--gx-text)" }}
    >
      {/* Opera GX Left Neon Icon Rail (Desktop) */}
      <aside
        className="fixed bottom-0 left-0 top-0 z-40 hidden w-14 flex-col items-center justify-between border-r py-4 md:flex"
        style={{
          borderColor: "var(--gx-border)",
          backgroundColor: "var(--gx-bg-elevated)",
        }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
            style={{
              backgroundColor: "var(--gx-accent)",
              boxShadow: "0 0 18px -4px var(--gx-accent-glow)",
            }}
            title="EventPulse GX"
          >
            <CalendarCheck2 className="h-5 w-5" />
          </div>

          <div
            className="my-1 h-px w-7"
            style={{ backgroundColor: "var(--gx-border)" }}
          />

          <button
            onClick={() => setSection("participant")}
            title="Participant View"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
            style={
              section === "participant"
                ? {
                    backgroundColor: "var(--gx-accent-soft)",
                    color: "var(--gx-accent)",
                    boxShadow: "0 0 16px -3px var(--gx-accent-glow)",
                  }
                : {
                    color: "var(--gx-muted)",
                    filter: "drop-shadow(0 0 4px var(--gx-accent-soft))",
                  }
            }
          >
            {section === "participant" && (
              <span
                className="absolute left-0 h-5 w-[3px] rounded-r"
                style={{
                  backgroundColor: "var(--gx-accent)",
                  boxShadow: "0 0 8px var(--gx-accent)",
                }}
              />
            )}
            <Users
              className="h-4 w-4"
              style={
                section === "participant"
                  ? { filter: "drop-shadow(0 0 6px var(--gx-accent-glow))" }
                  : undefined
              }
            />
          </button>

          <button
            onClick={() => setSection("organiser")}
            title="Organiser / Admin Studio"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
            style={
              section === "organiser"
                ? {
                    backgroundColor: "var(--gx-accent-soft)",
                    color: "var(--gx-accent)",
                    boxShadow: "0 0 16px -3px var(--gx-accent-glow)",
                  }
                : {
                    color: "var(--gx-muted)",
                    filter: "drop-shadow(0 0 4px var(--gx-accent-soft))",
                  }
            }
          >
            {section === "organiser" && (
              <span
                className="absolute left-0 h-5 w-[3px] rounded-r"
                style={{
                  backgroundColor: "var(--gx-accent)",
                  boxShadow: "0 0 8px var(--gx-accent)",
                }}
              />
            )}
            <ShieldCheck
              className="h-4 w-4"
              style={
                section === "organiser"
                  ? { filter: "drop-shadow(0 0 6px var(--gx-accent-glow))" }
                  : undefined
              }
            />
          </button>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            onClick={() => setSection("settings")}
            title="Appearance & Settings"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
            style={
              section === "settings"
                ? {
                    backgroundColor: "var(--gx-accent-soft)",
                    color: "var(--gx-accent)",
                    boxShadow: "0 0 16px -3px var(--gx-accent-glow)",
                  }
                : {
                    color: "var(--gx-muted)",
                    filter: "drop-shadow(0 0 4px var(--gx-accent-soft))",
                  }
            }
          >
            {section === "settings" && (
              <span
                className="absolute left-0 h-5 w-[3px] rounded-r"
                style={{
                  backgroundColor: "var(--gx-accent)",
                  boxShadow: "0 0 8px var(--gx-accent)",
                }}
              />
            )}
            <Settings
              className="h-4 w-4"
              style={
                section === "settings"
                  ? { filter: "drop-shadow(0 0 6px var(--gx-accent-glow))" }
                  : undefined
              }
            />
          </button>
          <span
            className="text-[10px] font-black tracking-widest"
            style={{
              color: "var(--gx-accent)",
              textShadow: "0 0 10px var(--gx-accent-glow)",
            }}
          >
            GX
          </span>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="md:pl-14">
        {/* Top Navbar */}
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md"
          style={{
            borderColor: "var(--gx-border)",
            backgroundColor:
              state.appearance.mode === "dark"
                ? "rgba(10, 10, 16, 0.85)"
                : "rgba(255, 255, 255, 0.88)",
          }}
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl text-white md:hidden"
                style={{
                  backgroundColor: "var(--gx-accent)",
                  boxShadow: "0 0 18px -4px var(--gx-accent-glow)",
                }}
              >
                <CalendarCheck2 className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black tracking-wider uppercase">
                    EventPulse
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-black tracking-widest text-white"
                    style={{
                      backgroundColor: "var(--gx-accent)",
                      boxShadow: "0 0 12px -2px var(--gx-accent-glow)",
                    }}
                  >
                    GX
                  </span>
                </div>
                <p className="text-[11px]" style={{ color: "var(--gx-muted)" }}>
                  Unified Event & Registration Platform
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <NotificationBell
                notifications={state.notifications}
                seenIds={state.seenNotificationIds}
                events={state.events}
                registrations={state.registrations}
                activeEmail={state.activeParticipantEmail}
                followedEventIds={state.followedEventIds}
                followedCategories={state.followedCategories}
                onMarkSeen={markNotificationSeen}
                onMarkAllSeen={markAllNotificationsSeen}
                onToggleFollowCategory={toggleFollowCategory}
                onSelectEvent={(eventId) => {
                  setSection("participant");
                  setExternalEventId(eventId);
                }}
                onToast={showToast}
              />

              <div
                className="flex items-center rounded-xl border p-1"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-bg)",
                }}
              >
                <button
                  onClick={() => setSection("participant")}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition"
                  style={
                    section === "participant"
                      ? {
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                          boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                        }
                      : { color: "var(--gx-muted)" }
                  }
                >
                  <Users className="h-3.5 w-3.5" />
                  Participant
                </button>
                <button
                  onClick={() => setSection("organiser")}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition"
                  style={
                    section === "organiser"
                      ? {
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                          boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                        }
                      : { color: "var(--gx-muted)" }
                  }
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Organiser
                </button>
              </div>

              <button
                onClick={() => setAccountOpen(true)}
                title="Account & Demo Login"
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition hover:opacity-90"
                style={
                  state.currentUser
                    ? {
                        borderColor: "var(--gx-accent)",
                        backgroundColor: "var(--gx-accent-soft)",
                        color: "var(--gx-text)",
                        boxShadow: "0 0 14px -5px var(--gx-accent-glow)",
                      }
                    : {
                        borderColor: "var(--gx-accent)",
                        backgroundColor: "var(--gx-accent)",
                        color: "#ffffff",
                        boxShadow: "0 0 14px -4px var(--gx-accent-glow)",
                      }
                }
              >
                {state.currentUser ? (
                  <>
                    <UserCheck
                      className="h-3.5 w-3.5"
                      style={{
                        color: "var(--gx-accent)",
                        filter: "drop-shadow(0 0 6px var(--gx-accent-glow))",
                      }}
                    />
                    <span className="hidden max-w-[100px] truncate sm:inline">
                      {state.currentUser.name.split(" ")[0]}
                    </span>
                    {state.currentUser.isDemo && (
                      <span
                        className="rounded px-1 py-0.5 text-[9px] font-black uppercase"
                        style={{
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                        }}
                      >
                        Demo
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign In</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setSection("settings")}
                title="Appearance & Settings"
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition"
                style={
                  section === "settings"
                    ? {
                        borderColor: "var(--gx-accent)",
                        backgroundColor: "var(--gx-accent-soft)",
                        color: "var(--gx-accent)",
                        boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                      }
                    : {
                        borderColor: "var(--gx-border)",
                        backgroundColor: "var(--gx-surface)",
                        color: "var(--gx-muted)",
                      }
                }
              >
                <Settings
                  className="h-3.5 w-3.5"
                  style={
                    section === "settings"
                      ? { filter: "drop-shadow(0 0 6px var(--gx-accent-glow))" }
                      : undefined
                  }
                />
                <span className="hidden sm:inline">Settings</span>
              </button>
            </div>
          </div>
        </header>

        {/* Workspace Container */}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          {!hydrated ? (
            <div className="gx-card rounded-2xl p-12 text-center text-sm" style={{ color: "var(--gx-muted)" }}>
              Initializing EventPulse GX workspace...
            </div>
          ) : section === "participant" ? (
            <ParticipantHub
              events={state.events}
              registrations={state.registrations}
              announcements={state.announcements}
              activeEmail={state.activeParticipantEmail}
              currentUser={state.currentUser}
              followedEventIds={state.followedEventIds}
              followedCategories={state.followedCategories}
              externalEventId={externalEventId}
              onClearExternalEvent={() => setExternalEventId(null)}
              onOpenAccount={() => setAccountOpen(true)}
              onToggleFollowEvent={toggleFollowEvent}
              onToggleFollowCategory={toggleFollowCategory}
              onRegister={registerForEvent}
              onCancelRegistration={cancelRegistration}
              onToast={showToast}
            />
          ) : section === "organiser" ? (
            <OrganiserStudio
              events={state.events}
              registrations={state.registrations}
              announcements={state.announcements}
              onSaveEvent={saveEvent}
              onToggleStatus={toggleEventStatus}
              onDeleteEvent={deleteEvent}
              onCheckIn={checkInByIdOrCode}
              onToggleCheckIn={toggleCheckIn}
              onRestoreRegistration={restoreRegistration}
              onPromoteWaitlisted={promoteWaitlisted}
              onCancelRegistration={cancelRegistration}
              onPostAnnouncement={postAnnouncement}
              onToast={showToast}
            />
          ) : (
            <SettingsPanel
              appearance={state.appearance}
              onUpdateAppearance={setAppearance}
              onResetDemo={resetDemoData}
              onToast={showToast}
            />
          )}
        </main>

        <footer
          className="border-t py-5 text-center text-xs"
          style={{
            borderColor: "var(--gx-border)",
            color: "var(--gx-muted)",
          }}
        >
          EventPulse GX · Unified Event Management System · Change neon themes
          anytime in Settings
        </footer>
      </div>

      {/* Account Modal */}
      {accountOpen && (
        <AccountModal
          currentUser={state.currentUser}
          activePassCount={
            state.registrations.filter(
              (r) =>
                r.participantEmail.toLowerCase() ===
                  state.activeParticipantEmail.toLowerCase() &&
                r.status !== "cancelled"
            ).length
          }
          watchedCount={state.followedEventIds.length}
          followedCategoriesCount={state.followedCategories.length}
          onSignInDemo={signInDemo}
          onSignInCustom={signInCustom}
          onSignOut={signOut}
          onClose={() => setAccountOpen(false)}
          onToast={showToast}
        />
      )}

      {/* Global Toast */}
      {toast && (
        <div
          className="gx-card fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-bold shadow-2xl"
          style={{ borderColor: "var(--gx-accent)" }}
        >
          {toast.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
