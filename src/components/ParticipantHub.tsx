"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  Bell,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Filter,
  Globe,
  History,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import {
  Announcement,
  EventCategory,
  EventItem,
  Registration,
  UserAccount,
} from "@/types/event";
import {
  COVER_THEMES,
  downloadICS,
  formatEventDate,
  formatRelativeTime,
  getActiveConfirmedCount,
  getCheckedInCount,
  getWaitlistCount,
  isEventPast,
} from "@/lib/utils";
import { ActionResult, RegisterPayload } from "@/lib/useEventStore";
import { EventDetailModal } from "@/components/EventDetailModal";
import { TicketPassModal } from "@/components/TicketPassModal";
import { ConfirmModal } from "@/components/ConfirmModal";

interface ParticipantHubProps {
  events: EventItem[];
  registrations: Registration[];
  announcements: Announcement[];
  activeEmail: string;
  currentUser: UserAccount | null;
  followedEventIds: string[];
  followedCategories: EventCategory[];
  externalEventId?: string | null;
  onClearExternalEvent?: () => void;
  onOpenAccount: () => void;
  onToggleFollowEvent: (eventId: string) => boolean;
  onToggleFollowCategory: (cat: EventCategory) => boolean;
  onRegister: (payload: RegisterPayload) => ActionResult;
  onCancelRegistration: (id: string) => ActionResult;
  onToast: (msg: string, ok?: boolean) => void;
}

const CATEGORIES: ("All" | EventCategory)[] = [
  "All",
  "Hackathon",
  "Workshop",
  "Conference",
  "Community",
  "Career",
];

export function ParticipantHub({
  events,
  registrations,
  announcements,
  activeEmail,
  currentUser,
  followedEventIds,
  followedCategories,
  externalEventId,
  onClearExternalEvent,
  onOpenAccount,
  onToggleFollowEvent,
  onToggleFollowCategory,
  onRegister,
  onCancelRegistration,
  onToast,
}: ParticipantHubProps) {
  const [subTab, setSubTab] = useState<"explore" | "passes">("explore");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | EventCategory
  >("All");
  const [timelineFilter, setTimelineFilter] = useState<
    "upcoming" | "past" | "all"
  >("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "all" | "open" | "waitlist"
  >("all");
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [passTarget, setPassTarget] = useState<{
    event: EventItem;
    registration: Registration;
  } | null>(null);
  const [confirmCancelTarget, setConfirmCancelTarget] = useState<{
    reg: Registration;
    eventTitle: string;
  } | null>(null);

  useEffect(() => {
    if (!externalEventId) return;
    const match = events.find((e) => e.id === externalEventId);
    if (match) {
      setSubTab("explore");
      setSelectedEvent(match);
    }
    onClearExternalEvent?.();
  }, [externalEventId, events, onClearExternalEvent]);

  // Visible events to participants: published OR completed (past)
  const visibleEvents = useMemo(
    () => events.filter((e) => e.status === "published" || e.status === "completed"),
    [events]
  );

  const counts = useMemo(() => {
    const past = visibleEvents.filter((e) => isEventPast(e)).length;
    const upcoming = visibleEvents.length - past;
    return { total: visibleEvents.length, upcoming, past };
  }, [visibleEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleEvents
      .filter((e) => {
        const past = isEventPast(e);
        if (timelineFilter === "upcoming" && past) return false;
        if (timelineFilter === "past" && !past) return false;

        if (selectedCategory !== "All" && e.category !== selectedCategory) {
          return false;
        }
        const confirmed = getActiveConfirmedCount(registrations, e.id);
        const isFull = confirmed >= e.capacity;
        if (availabilityFilter === "open" && (isFull || past)) return false;
        if (availabilityFilter === "waitlist" && (!isFull || past)) return false;

        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.tagline.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.organiserName.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const aPast = isEventPast(a);
        const bPast = isEventPast(b);
        if (aPast !== bPast) return aPast ? 1 : -1;
        return aPast
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date);
      });
  }, [
    visibleEvents,
    timelineFilter,
    searchQuery,
    selectedCategory,
    availabilityFilter,
    registrations,
  ]);

  const myRegistrations = useMemo(() => {
    const clean = activeEmail.trim().toLowerCase();
    return registrations.filter(
      (r) =>
        r.participantEmail.toLowerCase() === clean && r.status !== "cancelled"
    );
  }, [registrations, activeEmail]);

  const myEventIds = useMemo(
    () => new Set(myRegistrations.map((r) => r.eventId)),
    [myRegistrations]
  );

  const myAnnouncements = useMemo(
    () =>
      announcements
        .filter((a) => myEventIds.has(a.eventId))
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [announcements, myEventIds]
  );

  const handleOpenPass = (reg: Registration) => {
    const evt = events.find((e) => e.id === reg.eventId);
    if (evt) setPassTarget({ event: evt, registration: reg });
  };

  const handleCancel = (regId: string) => {
    const res = onCancelRegistration(regId);
    onToast(res.message, res.ok);
  };

  return (
    <div className="space-y-6">
      {/* GX Hero Strip */}
      <div className="gx-card relative overflow-hidden rounded-2xl p-6">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, var(--gx-accent), transparent 80%)",
          }}
        />
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest"
              style={{
                backgroundColor: "var(--gx-accent-soft)",
                color: "var(--gx-accent)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Participant Command Hub
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {subTab === "explore"
                ? "Explore Upcoming & Past Events"
                : "My Passes & Live Updates"}
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--gx-muted)" }}>
              {subTab === "explore"
                ? "Inspect full schedules, venues, speakers, past event recaps, and grab instant QR passes."
                : "Access your digital QR tickets, download calendar invites, and track live organiser updates."}
            </p>
          </div>

          <div
            className="flex shrink-0 items-center gap-1.5 rounded-xl border p-1"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-bg)",
            }}
          >
            <button
              onClick={() => setSubTab("explore")}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
              style={
                subTab === "explore"
                  ? {
                      backgroundColor: "var(--gx-accent)",
                      color: "#ffffff",
                      boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                    }
                  : { color: "var(--gx-muted)" }
              }
            >
              <Search className="h-3.5 w-3.5" />
              Explore ({counts.total})
            </button>
            <button
              onClick={() => setSubTab("passes")}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
              style={
                subTab === "passes"
                  ? {
                      backgroundColor: "var(--gx-accent)",
                      color: "#ffffff",
                      boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                    }
                  : { color: "var(--gx-muted)" }
              }
            >
              <Ticket className="h-3.5 w-3.5" />
              My Passes
              {myRegistrations.length > 0 && (
                <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {myRegistrations.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {subTab === "explore" ? (
        <>
          {/* Filter Toolbar with Timeline (Upcoming / Past / All) */}
          <div className="gx-card space-y-3 rounded-2xl p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  style={{ color: "var(--gx-muted)" }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search events by title, venue, host, description, or tag..."
                  className="w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm outline-none transition"
                  style={{
                    borderColor: "var(--gx-border)",
                    backgroundColor: "var(--gx-input-bg)",
                    color: "var(--gx-text)",
                  }}
                />
              </div>

              {/* Timeline Filter Pills: All / Upcoming / Past & Ended */}
              <div
                className="flex items-center gap-1 rounded-xl border p-1"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-bg)",
                }}
              >
                <button
                  onClick={() => setTimelineFilter("all")}
                  className="rounded-lg px-3 py-1.5 text-xs font-bold transition"
                  style={
                    timelineFilter === "all"
                      ? {
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                        }
                      : { color: "var(--gx-muted)" }
                  }
                >
                  All ({counts.total})
                </button>
                <button
                  onClick={() => setTimelineFilter("upcoming")}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition"
                  style={
                    timelineFilter === "upcoming"
                      ? {
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                        }
                      : { color: "var(--gx-muted)" }
                  }
                >
                  <Sparkles className="h-3 w-3" />
                  Upcoming ({counts.upcoming})
                </button>
                <button
                  onClick={() => setTimelineFilter("past")}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition"
                  style={
                    timelineFilter === "past"
                      ? {
                          backgroundColor: "var(--gx-accent)",
                          color: "#ffffff",
                        }
                      : { color: "var(--gx-muted)" }
                  }
                >
                  <History className="h-3 w-3" />
                  Past / Ended ({counts.past})
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className="rounded-lg border px-3 py-1 text-xs font-bold transition"
                      style={
                        active
                          ? {
                              borderColor: "var(--gx-accent)",
                              backgroundColor: "var(--gx-accent-soft)",
                              color: "var(--gx-accent)",
                            }
                          : {
                              borderColor: "var(--gx-border)",
                              backgroundColor: "var(--gx-surface-2)",
                              color: "var(--gx-muted)",
                            }
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div
                className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-input-bg)",
                }}
              >
                <Filter className="h-3.5 w-3.5" style={{ color: "var(--gx-muted)" }} />
                <select
                  value={availabilityFilter}
                  onChange={(e) =>
                    setAvailabilityFilter(
                      e.target.value as "all" | "open" | "waitlist"
                    )
                  }
                  className="bg-transparent text-xs font-bold outline-none"
                  style={{ color: "var(--gx-text)" }}
                >
                  <option value="all" className="bg-slate-900 text-white">
                    All Availability
                  </option>
                  <option value="open" className="bg-slate-900 text-white">
                    Open Seats Only
                  </option>
                  <option value="waitlist" className="bg-slate-900 text-white">
                    Waitlist Only
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Event Grid */}
          {filteredEvents.length === 0 ? (
            <div className="gx-card rounded-2xl border-dashed p-12 text-center">
              <p className="text-base font-bold">No matching events found</p>
              <p className="mt-1 text-sm" style={{ color: "var(--gx-muted)" }}>
                Try switching the timeline filter (Upcoming / Past / All) or
                clearing your search.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredEvents.map((evt) => {
                const theme = COVER_THEMES[evt.coverTheme];
                const past = isEventPast(evt);
                const confirmed = getActiveConfirmedCount(registrations, evt.id);
                const checkedIn = getCheckedInCount(registrations, evt.id);
                const waitlisted = getWaitlistCount(registrations, evt.id);
                const seatsLeft = Math.max(0, evt.capacity - confirmed);
                const fillPct = Math.min(
                  100,
                  Math.round((confirmed / evt.capacity) * 100)
                );
                const isFull = seatsLeft === 0;
                const myReg = myRegistrations.find((r) => r.eventId === evt.id);

                return (
                  <article
                    key={evt.id}
                    style={
                      {
                        "--card-accent": theme.accent,
                        "--card-glow": theme.glow,
                      } as React.CSSProperties
                    }
                    className={`gx-card gx-card-hover group relative flex flex-col overflow-hidden rounded-2xl transition ${
                      past ? "opacity-90" : ""
                    }`}
                  >
                    {/* Per-card matching hover neon background aura */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background: `radial-gradient(circle at 50% 15%, ${theme.soft}, transparent 75%)`,
                      }}
                    />

                    {/* Shaded Neon Card Header */}
                    <div
                      className={`relative bg-gradient-to-br ${theme.gradient} px-5 pb-5 pt-5 text-white`}
                    >
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                        style={{
                          backgroundColor: past ? "#64748b" : theme.accent,
                        }}
                      />
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-white/15 px-2 py-0.5 backdrop-blur-sm">
                            {evt.category}
                          </span>
                          {past && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-white/25 bg-black/50 px-2 py-0.5 text-slate-200">
                              <Archive className="h-3 w-3" /> Ended
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-md bg-black/35 px-2 py-0.5 backdrop-blur-sm">
                          <Globe className="h-3 w-3" />
                          {evt.mode}
                        </span>
                      </div>

                      <h3 className="mt-3 line-clamp-2 text-lg font-extrabold leading-snug">
                        {evt.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-white/80">
                        {evt.tagline}
                      </p>
                    </div>

                    <div className="relative flex flex-1 flex-col justify-between p-5">
                      <div className="space-y-3">
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center gap-2 font-semibold">
                            <Calendar
                              className="h-3.5 w-3.5 shrink-0 transition"
                              style={{
                                color: theme.accent,
                                filter: `drop-shadow(0 0 6px ${theme.glow})`,
                              }}
                            />
                            <span>
                              {formatEventDate(evt.date)} · {evt.startTime}–
                              {evt.endTime}
                            </span>
                          </div>
                          <div
                            className="flex items-center gap-2"
                            style={{ color: "var(--gx-muted)" }}
                          >
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 transition"
                              style={{
                                color: theme.accent,
                                filter: `drop-shadow(0 0 5px ${theme.glow})`,
                              }}
                            />
                            <span className="truncate">{evt.venue}</span>
                          </div>
                          <div
                            className="flex items-center gap-2"
                            style={{ color: "var(--gx-muted)" }}
                          >
                            <Users
                              className="h-3.5 w-3.5 shrink-0 transition"
                              style={{
                                color: theme.accent,
                                filter: `drop-shadow(0 0 5px ${theme.glow})`,
                              }}
                            />
                            <span>Host: {evt.organiserName}</span>
                          </div>
                        </div>

                        <p
                          className="line-clamp-2 text-xs leading-relaxed"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          {evt.description}
                        </p>

                        {/* Capacity or Past Recap Strip */}
                        <div
                          className="rounded-xl border p-3"
                          style={{
                            borderColor: "var(--gx-border)",
                            backgroundColor: "var(--gx-bg-elevated)",
                          }}
                        >
                          {past ? (
                            <div className="space-y-1 text-xs">
                              <div className="flex items-center justify-between font-bold">
                                <span style={{ color: "var(--gx-muted)" }}>
                                  Event Concluded
                                </span>
                                <span className="text-emerald-400">
                                  {checkedIn > 0
                                    ? `${checkedIn} attended`
                                    : `${confirmed} registered`}
                                </span>
                              </div>
                              {evt.highlights && (
                                <p
                                  className="line-clamp-1 text-[11px]"
                                  style={{ color: "var(--gx-muted)" }}
                                >
                                  {evt.highlights}
                                </p>
                              )}
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-between text-xs">
                                <span style={{ color: "var(--gx-muted)" }}>
                                  {confirmed}/{evt.capacity} seats filled
                                </span>
                                <span
                                  className="font-bold"
                                  style={{
                                    color: isFull
                                      ? "#f59e0b"
                                      : seatsLeft <= 3
                                      ? "var(--gx-accent)"
                                      : "#10b981",
                                  }}
                                >
                                  {isFull
                                    ? `Waitlist (${waitlisted})`
                                    : `${seatsLeft} left`}
                                </span>
                              </div>
                              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${fillPct}%`,
                                    backgroundColor: isFull
                                      ? "#f59e0b"
                                      : "var(--gx-accent)",
                                  }}
                                />
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-2 pt-1">
                        {myReg ? (
                          <>
                            <button
                              onClick={() => handleOpenPass(myReg)}
                              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              {past
                                ? "Past QR Pass"
                                : myReg.status === "waitlisted"
                                ? "Waitlisted · Pass"
                                : "View QR Pass"}
                            </button>
                            <button
                              onClick={() => setSelectedEvent(evt)}
                              className="rounded-xl border px-3.5 py-2.5 text-xs font-bold transition hover:opacity-85"
                              style={{
                                borderColor: "var(--gx-border)",
                                backgroundColor: "var(--gx-surface-2)",
                              }}
                            >
                              View Details
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setSelectedEvent(evt)}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                            style={{
                              backgroundColor: past
                                ? "var(--gx-surface-2)"
                                : "var(--gx-accent)",
                              color: past ? "var(--gx-text)" : "#ffffff",
                              border: past
                                ? "1px solid var(--gx-border)"
                                : "none",
                            }}
                          >
                            {past
                              ? "View Details & Recap"
                              : isFull
                              ? "View Details & Join Waitlist"
                              : "View Details & Register"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const nowFollowing = onToggleFollowEvent(evt.id);
                            onToast(
                              nowFollowing
                                ? `Watching "${evt.title}" for updates!`
                                : `Stopped watching "${evt.title}".`
                            );
                          }}
                          title={
                            followedEventIds.includes(evt.id)
                              ? "Watching event updates (click to remove)"
                              : "Wishlist & notify me on updates for this event"
                          }
                          className="rounded-xl border p-2.5 transition hover:opacity-90"
                          style={
                            followedEventIds.includes(evt.id)
                              ? {
                                  borderColor: "var(--gx-accent)",
                                  backgroundColor: "var(--gx-accent-soft)",
                                  color: "var(--gx-accent)",
                                }
                              : {
                                  borderColor: "var(--gx-border)",
                                  backgroundColor: "var(--gx-surface-2)",
                                  color: "var(--gx-muted)",
                                }
                          }
                        >
                          {followedEventIds.includes(evt.id) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* MY PASSES & UPDATES VIEW */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="gx-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
              {currentUser ? (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold">
                      Welcome, {currentUser.name}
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
                  <div className="text-xs" style={{ color: "var(--gx-muted)" }}>
                    {currentUser.email} · {currentUser.affiliation}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-sm font-bold">Not Signed In</div>
                  <div className="text-xs" style={{ color: "var(--gx-muted)" }}>
                    Sign in with the Demo Account or your own email to view your passes.
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={onOpenAccount}
                className="shrink-0 rounded-xl px-4 py-2 text-xs font-bold text-white transition hover:opacity-90"
                style={{
                  backgroundColor: "var(--gx-accent)",
                  boxShadow: "0 0 14px -4px var(--gx-accent-glow)",
                }}
              >
                {currentUser ? "Switch / Account" : "Sign In"}
              </button>
            </div>

            {myRegistrations.length === 0 ? (
              <div className="gx-card rounded-2xl border-dashed p-10 text-center">
                <Ticket
                  className="mx-auto h-8 w-8"
                  style={{ color: "var(--gx-muted)" }}
                />
                <p className="mt-2 text-sm font-bold">
                  No active registrations for this email
                </p>
                <p className="mt-1 text-xs" style={{ color: "var(--gx-muted)" }}>
                  Explore events and register to receive your instant QR pass.
                </p>
                <button
                  onClick={() => setSubTab("explore")}
                  className="mt-4 rounded-xl px-4 py-2 text-xs font-bold text-white"
                  style={{ backgroundColor: "var(--gx-accent)" }}
                >
                  Browse Events
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {myRegistrations.map((reg) => {
                  const evt = events.find((e) => e.id === reg.eventId);
                  if (!evt) return null;
                  const past = isEventPast(evt);

                  return (
                    <div
                      key={reg.id}
                      className="gx-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                            style={{
                              backgroundColor: "var(--gx-accent-soft)",
                              color: "var(--gx-accent)",
                            }}
                          >
                            {reg.status.replace("_", " ")}
                          </span>
                          {past && (
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase">
                              Ended
                            </span>
                          )}
                          <span
                            className="font-mono text-xs font-semibold"
                            style={{ color: "var(--gx-muted)" }}
                          >
                            {reg.ticketCode}
                          </span>
                        </div>
                        <h3
                          onClick={() => setSelectedEvent(evt)}
                          className="cursor-pointer truncate text-base font-bold hover:underline"
                        >
                          {evt.title}
                        </h3>
                        <div
                          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatEventDate(evt.date)} · {evt.startTime}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {evt.venue}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          onClick={() => handleOpenPass(reg)}
                          className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition hover:opacity-90"
                          style={{ backgroundColor: "var(--gx-accent)" }}
                        >
                          <Ticket className="h-3.5 w-3.5" />
                          QR Pass
                        </button>
                        <button
                          onClick={() => downloadICS(evt, reg.ticketCode)}
                          title="Add to Calendar"
                          className="rounded-xl border p-2 transition hover:opacity-80"
                          style={{
                            borderColor: "var(--gx-border)",
                            backgroundColor: "var(--gx-surface-2)",
                          }}
                        >
                          <CalendarPlus className="h-4 w-4" />
                        </button>
                        {!past && (
                          <button
                            onClick={() =>
                              setConfirmCancelTarget({
                                reg,
                                eventTitle: evt.title,
                              })
                            }
                            title="Cancel registration"
                            className="rounded-xl border border-rose-500/40 p-2 text-rose-400 transition hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="gx-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <Bell className="h-4 w-4" style={{ color: "var(--gx-accent)" }} />
                  Live Event Updates
                </h2>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--gx-accent-soft)",
                    color: "var(--gx-accent)",
                  }}
                >
                  {myAnnouncements.length} updates
                </span>
              </div>
              <p className="mt-1 text-xs" style={{ color: "var(--gx-muted)" }}>
                Real-time schedule shifts, venue alerts, and announcements for
                your registered events.
              </p>

              <div className="mt-4 space-y-3">
                {myAnnouncements.length === 0 ? (
                  <p
                    className="rounded-xl border p-4 text-center text-xs"
                    style={{
                      borderColor: "var(--gx-border)",
                      color: "var(--gx-muted)",
                    }}
                  >
                    No announcements for your registered events yet.
                  </p>
                ) : (
                  myAnnouncements.map((ann) => {
                    const evt = events.find((e) => e.id === ann.eventId);
                    return (
                      <div
                        key={ann.id}
                        className="rounded-xl border p-3.5"
                        style={{
                          borderColor: "var(--gx-border)",
                          backgroundColor: "var(--gx-bg-elevated)",
                        }}
                      >
                        <div
                          className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider"
                          style={{ color: "var(--gx-accent)" }}
                        >
                          <span className="truncate">{evt?.title}</span>
                          <span className="shrink-0" style={{ color: "var(--gx-muted)" }}>
                            {formatRelativeTime(ann.createdAt)}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-bold">{ann.title}</div>
                        <p
                          className="mt-1 text-xs leading-relaxed"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          {ann.message}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          registrations={registrations}
          announcements={announcements}
          activeEmail={activeEmail}
          currentUser={currentUser}
          isFollowingEvent={followedEventIds.includes(selectedEvent.id)}
          isFollowingCategory={followedCategories.includes(
            selectedEvent.category
          )}
          onToggleFollowEvent={() => {
            const nowFollowing = onToggleFollowEvent(selectedEvent.id);
            onToast(
              nowFollowing
                ? `Watching "${selectedEvent.title}" for updates!`
                : `Stopped watching "${selectedEvent.title}".`
            );
          }}
          onToggleFollowCategory={() => {
            const nowFollowing = onToggleFollowCategory(selectedEvent.category);
            onToast(
              nowFollowing
                ? `Subscribed to upcoming ${selectedEvent.category} event drops!`
                : `Unsubscribed from ${selectedEvent.category} alerts.`
            );
          }}
          onClose={() => setSelectedEvent(null)}
          onRegister={(payload) => {
            const res = onRegister(payload);
            onToast(res.message, res.ok);
            return res;
          }}
          onViewPass={(reg) => {
            setPassTarget({ event: selectedEvent, registration: reg });
          }}
        />
      )}

      {passTarget && (
        <TicketPassModal
          event={passTarget.event}
          registration={passTarget.registration}
          onClose={() => setPassTarget(null)}
        />
      )}

      {confirmCancelTarget && (
        <ConfirmModal
          title="Cancel Registration?"
          description={`Are you sure you want to cancel your registration (${confirmCancelTarget.reg.ticketCode}) for "${confirmCancelTarget.eventTitle}"? If the event is full, your seat may be auto-assigned to the waitlist.`}
          confirmLabel="Yes, Cancel Pass"
          cancelLabel="Keep Pass"
          onConfirm={() => {
            handleCancel(confirmCancelTarget.reg.id);
            setConfirmCancelTarget(null);
          }}
          onCancel={() => setConfirmCancelTarget(null)}
        />
      )}
    </div>
  );
}
