"use client";

import { useState } from "react";
import {
  AlertCircle,
  Archive,
  Bell,
  BellRing,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  Sparkles,
  Ticket,
  Users,
  X,
} from "lucide-react";
import {
  Announcement,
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

interface EventDetailModalProps {
  event: EventItem;
  registrations: Registration[];
  announcements: Announcement[];
  activeEmail: string;
  currentUser: UserAccount | null;
  isFollowingEvent: boolean;
  isFollowingCategory: boolean;
  onToggleFollowEvent: () => void;
  onToggleFollowCategory: () => void;
  onClose: () => void;
  onRegister: (payload: RegisterPayload) => ActionResult;
  onViewPass: (reg: Registration) => void;
}

export function EventDetailModal({
  event,
  registrations,
  announcements,
  activeEmail,
  currentUser,
  isFollowingEvent,
  isFollowingCategory,
  onToggleFollowEvent,
  onToggleFollowCategory,
  onClose,
  onRegister,
  onViewPass,
}: EventDetailModalProps) {
  const [name, setName] = useState(currentUser?.name ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? activeEmail ?? "");
  const [affiliation, setAffiliation] = useState(
    currentUser?.affiliation ?? "B.Tech CSE"
  );
  const [notes, setNotes] = useState("");
  const [customResponses, setCustomResponses] = useState<
    Record<string, string>
  >({});
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const theme = COVER_THEMES[event.coverTheme];
  const past = isEventPast(event);
  const confirmed = getActiveConfirmedCount(registrations, event.id);
  const checkedIn = getCheckedInCount(registrations, event.id);
  const waitlisted = getWaitlistCount(registrations, event.id);
  const seatsLeft = Math.max(0, event.capacity - confirmed);
  const fillPct = Math.min(100, Math.round((confirmed / event.capacity) * 100));
  const isFull = seatsLeft === 0;

  const existingReg = registrations.find(
    (r) =>
      r.eventId === event.id &&
      r.participantEmail.toLowerCase() === email.trim().toLowerCase() &&
      r.status !== "cancelled"
  );

  const eventAnnouncements = announcements.filter(
    (a) => a.eventId === event.id
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (past) return;
    if (!name.trim() || !email.trim()) {
      setFeedback({ ok: false, message: "Please enter your name and email." });
      return;
    }

    const missingRequired = (event.customFields ?? []).find(
      (cf) => cf.required && !(customResponses[cf.label] ?? "").trim()
    );
    if (missingRequired) {
      setFeedback({
        ok: false,
        message: `Please fill in "${missingRequired.label}".`,
      });
      return;
    }

    const result = onRegister({
      eventId: event.id,
      participantName: name,
      participantEmail: email,
      affiliation,
      notes,
      customResponses:
        Object.keys(customResponses).length > 0 ? customResponses : undefined,
    });
    setFeedback({ ok: result.ok, message: result.message });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4">
      <div
        className="gx-card relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
        style={{ borderColor: "var(--gx-accent)" }}
      >
        {/* Top Banner */}
        <div
          className={`relative shrink-0 bg-gradient-to-r ${theme.gradient} px-5 py-4 text-white sm:px-7 sm:py-5`}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ backgroundColor: "var(--gx-accent)" }}
          />
          <button
            onClick={onClose}
            aria-label="Close event details"
            className="absolute right-4 top-4 rounded-xl bg-black/35 p-2 text-white transition hover:bg-black/60"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <span className="rounded-md bg-white/15 px-2.5 py-1 backdrop-blur-sm">
              {event.category}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 backdrop-blur-sm">
              <Globe className="h-3 w-3" /> {event.mode}
            </span>
            {past && (
              <span className="inline-flex items-center gap-1 rounded-md border border-white/30 bg-black/50 px-2.5 py-1">
                <Archive className="h-3 w-3" /> Past / Ended
              </span>
            )}
            <span className="rounded-md bg-black/35 px-2.5 py-1">
              By {event.organiserName}
            </span>
          </div>

          <h2 className="mt-3 pr-8 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {event.title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-white/85">
            {event.tagline}
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 sm:p-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-7">
            <div
              className="grid grid-cols-1 gap-3 rounded-xl border p-4 sm:grid-cols-2"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="rounded-lg p-2"
                  style={{
                    backgroundColor: "var(--gx-accent-soft)",
                    color: "var(--gx-accent)",
                  }}
                >
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <div
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    Date & Time
                  </div>
                  <div className="text-sm font-bold">
                    {formatEventDate(event.date)}
                  </div>
                  <div className="text-xs" style={{ color: "var(--gx-muted)" }}>
                    {event.startTime} – {event.endTime}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div
                  className="rounded-lg p-2"
                  style={{
                    backgroundColor: "var(--gx-accent-soft)",
                    color: "var(--gx-accent)",
                  }}
                >
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <div
                    className="text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    Venue / Location
                  </div>
                  <div className="text-sm font-bold">{event.venue}</div>
                  {!past && (
                    <button
                      onClick={() => downloadICS(event, existingReg?.ticketCode)}
                      className="mt-1 inline-flex items-center gap-1 text-xs font-bold hover:underline"
                      style={{ color: "var(--gx-accent)" }}
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Add to Calendar (.ics)
                    </button>
                  )}
                </div>
              </div>

              {event.organiserContact && (
                <div className="flex items-center gap-2 text-xs sm:col-span-2">
                  <Mail className="h-3.5 w-3.5" style={{ color: "var(--gx-accent)" }} />
                  <span style={{ color: "var(--gx-muted)" }}>Organiser Contact:</span>
                  <span className="font-semibold">{event.organiserContact}</span>
                </div>
              )}
            </div>

            <div>
              <h3
                className="text-xs font-bold uppercase tracking-widest"
                style={{ color: "var(--gx-muted)" }}
              >
                Full Description
              </h3>
              <p className="mt-2 text-sm leading-relaxed opacity-90">
                {event.description}
              </p>
              {event.prerequisites && (
                <div
                  className="mt-3 rounded-xl border px-4 py-3 text-xs"
                  style={{
                    borderColor: "var(--gx-border)",
                    backgroundColor: "var(--gx-accent-soft)",
                  }}
                >
                  <span className="font-bold" style={{ color: "var(--gx-accent)" }}>
                    Prerequisites:{" "}
                  </span>
                  <span>{event.prerequisites}</span>
                </div>
              )}
              {event.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {event.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                      style={{
                        borderColor: "var(--gx-border)",
                        backgroundColor: "var(--gx-surface-2)",
                        color: "var(--gx-muted)",
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {event.speakers.length > 0 && (
              <div>
                <h3
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Speakers & Mentors
                </h3>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {event.speakers.map((sp) => (
                    <div
                      key={sp.id}
                      className="flex items-center gap-3 rounded-xl border p-3"
                      style={{
                        borderColor: "var(--gx-border)",
                        backgroundColor: "var(--gx-bg-elevated)",
                      }}
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold"
                        style={{
                          backgroundColor: "var(--gx-accent-soft)",
                          color: "var(--gx-accent)",
                        }}
                      >
                        {sp.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold">
                          {sp.name}
                        </div>
                        <div
                          className="truncate text-xs"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          {sp.role}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {event.agenda.length > 0 && (
              <div>
                <h3
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Schedule & Agenda
                </h3>
                <div
                  className="mt-2.5 space-y-2.5 border-l-2 pl-4"
                  style={{ borderColor: "var(--gx-border)" }}
                >
                  {event.agenda.map((item) => (
                    <div key={item.id} className="relative">
                      <span
                        className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: "var(--gx-accent)" }}
                      />
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span
                          className="font-mono text-xs font-bold"
                          style={{ color: "var(--gx-accent)" }}
                        >
                          {item.time}
                        </span>
                        <span className="text-sm font-bold">{item.title}</span>
                      </div>
                      {item.speaker && (
                        <div
                          className="text-xs"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          Host: {item.speaker}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {eventAnnouncements.length > 0 && (
              <div>
                <h3
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--gx-muted)" }}
                >
                  <Bell className="h-3.5 w-3.5" style={{ color: "var(--gx-accent)" }} />
                  Organiser Updates ({eventAnnouncements.length})
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  {eventAnnouncements.map((ann) => (
                    <div
                      key={ann.id}
                      className="rounded-xl border p-3.5"
                      style={{
                        borderColor: "var(--gx-border)",
                        backgroundColor: "var(--gx-bg-elevated)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{ann.title}</span>
                        <span
                          className="text-[11px]"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          {formatRelativeTime(ann.createdAt)}
                        </span>
                      </div>
                      <p
                        className="mt-1 text-xs leading-relaxed"
                        style={{ color: "var(--gx-muted)" }}
                      >
                        {ann.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5">
            <div
              className="sticky top-0 rounded-2xl border p-5"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              {past ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Event Archive
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold">
                      Ended
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div
                      className="rounded-xl border p-3"
                      style={{ borderColor: "var(--gx-border)" }}
                    >
                      <div
                        className="text-[11px]"
                        style={{ color: "var(--gx-muted)" }}
                      >
                        Registered
                      </div>
                      <div className="mt-0.5 text-xl font-extrabold">
                        {confirmed} / {event.capacity}
                      </div>
                    </div>
                    <div
                      className="rounded-xl border p-3"
                      style={{ borderColor: "var(--gx-border)" }}
                    >
                      <div
                        className="text-[11px]"
                        style={{ color: "var(--gx-muted)" }}
                      >
                        Checked In
                      </div>
                      <div className="mt-0.5 text-xl font-extrabold text-emerald-400">
                        {checkedIn}
                      </div>
                    </div>
                  </div>

                  {event.highlights && (
                    <div
                      className="rounded-xl border p-3.5 text-xs leading-relaxed"
                      style={{
                        borderColor: "var(--gx-border)",
                        backgroundColor: "var(--gx-surface)",
                      }}
                    >
                      <div
                        className="mb-1 text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: "var(--gx-accent)" }}
                      >
                        Session Highlights & Recap
                      </div>
                      {event.highlights}
                    </div>
                  )}

                  {existingReg ? (
                    <button
                      onClick={() => onViewPass(existingReg)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
                      style={{ backgroundColor: "var(--gx-accent)" }}
                    >
                      <Ticket className="h-4 w-4" />
                      View Your Past QR Pass
                    </button>
                  ) : (
                    <div
                      className="rounded-xl border p-3 text-center text-xs"
                      style={{
                        borderColor: "var(--gx-border)",
                        color: "var(--gx-muted)",
                      }}
                    >
                      Registrations are closed because this event has already
                      concluded.
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      <Users className="h-3.5 w-3.5" />
                      Live Seat Capacity
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--gx-accent-soft)",
                        color: isFull ? "#f59e0b" : "var(--gx-accent)",
                      }}
                    >
                      {isFull
                        ? `Full · ${waitlisted} Waitlisted`
                        : `${seatsLeft} of ${event.capacity} left`}
                    </span>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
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

                  {existingReg ? (
                    <div
                      className="mt-5 rounded-xl border p-4"
                      style={{
                        borderColor: "var(--gx-accent)",
                        backgroundColor: "var(--gx-surface)",
                      }}
                    >
                      <div className="flex items-center gap-2 text-emerald-400">
                        <CheckCircle2 className="h-5 w-5" />
                        <span className="text-sm font-bold">
                          {existingReg.status === "waitlisted"
                            ? "You are on the Waitlist"
                            : existingReg.status === "checked_in"
                            ? "Checked In at Venue"
                            : "You're Registered!"}
                        </span>
                      </div>
                      <p
                        className="mt-1 text-xs"
                        style={{ color: "var(--gx-muted)" }}
                      >
                        Ticket ID:{" "}
                        <span
                          className="font-mono font-bold"
                          style={{ color: "var(--gx-text)" }}
                        >
                          {existingReg.ticketCode}
                        </span>
                      </p>
                      <button
                        onClick={() => onViewPass(existingReg)}
                        className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
                        style={{ backgroundColor: "var(--gx-accent)" }}
                      >
                        <Ticket className="h-4 w-4" />
                        Open QR Event Pass
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold">
                          {isFull
                            ? "Join Automatic Waitlist"
                            : "Reserve Your Seat"}
                        </h4>
                        <span
                          className="inline-flex items-center gap-1 text-[11px] font-bold"
                          style={{ color: "var(--gx-accent)" }}
                        >
                          <Sparkles className="h-3 w-3" /> Instant QR Pass
                        </span>
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-xs font-semibold"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Priya Sharma"
                          className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                          style={{
                            borderColor: "var(--gx-border)",
                            backgroundColor: "var(--gx-input-bg)",
                            color: "var(--gx-text)",
                          }}
                        />
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-xs font-semibold"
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
                          className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                          style={{
                            borderColor: "var(--gx-border)",
                            backgroundColor: "var(--gx-input-bg)",
                            color: "var(--gx-text)",
                          }}
                        />
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-xs font-semibold"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          Role / Department
                        </label>
                        <input
                          type="text"
                          value={affiliation}
                          onChange={(e) => setAffiliation(e.target.value)}
                          placeholder="e.g. B.Tech CSE, Year 3"
                          className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                          style={{
                            borderColor: "var(--gx-border)",
                            backgroundColor: "var(--gx-input-bg)",
                            color: "var(--gx-text)",
                          }}
                        />
                      </div>

                      <div>
                        <label
                          className="mb-1 block text-xs font-semibold"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          Notes / Team Info (Optional)
                        </label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Team name, dietary preference, etc."
                          className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                          style={{
                            borderColor: "var(--gx-border)",
                            backgroundColor: "var(--gx-input-bg)",
                            color: "var(--gx-text)",
                          }}
                        />
                      </div>

                      {(event.customFields ?? []).map((cf) => (
                        <div key={cf.id}>
                          <label
                            className="mb-1 block text-xs font-semibold"
                            style={{ color: "var(--gx-muted)" }}
                          >
                            {cf.label} {cf.required ? "*" : "(Optional)"}
                          </label>
                          {cf.type === "select" ? (
                            <select
                              required={cf.required}
                              value={customResponses[cf.label] ?? ""}
                              onChange={(e) =>
                                setCustomResponses((prev) => ({
                                  ...prev,
                                  [cf.label]: e.target.value,
                                }))
                              }
                              className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                              style={{
                                borderColor: "var(--gx-border)",
                                backgroundColor: "var(--gx-input-bg)",
                                color: "var(--gx-text)",
                              }}
                            >
                              <option value="" className="bg-slate-900 text-white">
                                Select an option...
                              </option>
                              {(cf.options ?? []).map((opt) => (
                                <option
                                  key={opt}
                                  value={opt}
                                  className="bg-slate-900 text-white"
                                >
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={cf.type}
                              required={cf.required}
                              value={customResponses[cf.label] ?? ""}
                              onChange={(e) =>
                                setCustomResponses((prev) => ({
                                  ...prev,
                                  [cf.label]: e.target.value,
                                }))
                              }
                              placeholder={cf.placeholder || `Enter ${cf.label}`}
                              className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                              style={{
                                borderColor: "var(--gx-border)",
                                backgroundColor: "var(--gx-input-bg)",
                                color: "var(--gx-text)",
                              }}
                            />
                          )}
                        </div>
                      ))}

                      {feedback && (
                        <div
                          className={`flex items-start gap-2 rounded-xl p-3 text-xs font-semibold ${
                            feedback.ok
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-rose-500/15 text-rose-400"
                          }`}
                        >
                          {feedback.ok ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          )}
                          <span>{feedback.message}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                        style={{
                          backgroundColor: isFull
                            ? "#d97706"
                            : "var(--gx-accent)",
                        }}
                      >
                        <Clock className="h-4 w-4" />
                        {isFull ? "Join Waitlist" : "Confirm Registration"}
                      </button>
                    </form>
                  )}
                </>
              )}

              {/* Wishlist & Update Notifications */}
              <div
                className="mt-4 space-y-2 border-t pt-4"
                style={{ borderColor: "var(--gx-border)" }}
              >
                <div
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Updates & Upcoming Wishlist
                </div>
                <button
                  type="button"
                  onClick={onToggleFollowEvent}
                  className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition hover:opacity-90"
                  style={
                    isFollowingEvent
                      ? {
                          borderColor: "var(--gx-accent)",
                          backgroundColor: "var(--gx-accent-soft)",
                          color: "var(--gx-accent)",
                        }
                      : {
                          borderColor: "var(--gx-border)",
                          backgroundColor: "var(--gx-surface)",
                          color: "var(--gx-text)",
                        }
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    {isFollowingEvent ? (
                      <BookmarkCheck className="h-3.5 w-3.5" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5" />
                    )}
                    {isFollowingEvent
                      ? "Watching This Event's Updates"
                      : "Register for This Event's Updates"}
                  </span>
                  <span className="text-[10px] uppercase">
                    {isFollowingEvent ? "On" : "Off"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onToggleFollowCategory}
                  className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition hover:opacity-90"
                  style={
                    isFollowingCategory
                      ? {
                          borderColor: "var(--gx-accent)",
                          backgroundColor: "var(--gx-accent-soft)",
                          color: "var(--gx-accent)",
                        }
                      : {
                          borderColor: "var(--gx-border)",
                          backgroundColor: "var(--gx-surface)",
                          color: "var(--gx-text)",
                        }
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    {isFollowingCategory ? (
                      <BellRing className="h-3.5 w-3.5" />
                    ) : (
                      <Bell className="h-3.5 w-3.5" />
                    )}
                    {isFollowingCategory
                      ? `Following Upcoming ${event.category}s`
                      : `Notify Me on Upcoming ${event.category}s`}
                  </span>
                  <span className="text-[10px] uppercase">
                    {isFollowingCategory ? "On" : "Off"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
