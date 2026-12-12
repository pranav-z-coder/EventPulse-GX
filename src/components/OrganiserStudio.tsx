"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpCircle,
  BellRing,
  Calendar,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  MapPin,
  Megaphone,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import {
  Announcement,
  AnnouncementPriority,
  EventItem,
  Registration,
  RegistrationStatus,
} from "@/types/event";
import {
  downloadCSV,
  formatEventDate,
  formatRelativeTime,
  getActiveConfirmedCount,
  getCheckedInCount,
  getWaitlistCount,
  isEventPast,
} from "@/lib/utils";
import { ActionResult } from "@/lib/useEventStore";
import { EventFormModal } from "@/components/EventFormModal";
import { ConfirmModal } from "@/components/ConfirmModal";

interface OrganiserStudioProps {
  events: EventItem[];
  registrations: Registration[];
  announcements: Announcement[];
  onSaveEvent: (
    eventData: Omit<EventItem, "id" | "createdAt"> & { id?: string }
  ) => EventItem;
  onToggleStatus: (eventId: string, status: EventItem["status"]) => void;
  onDeleteEvent: (eventId: string) => void;
  onCheckIn: (idOrCode: string) => ActionResult;
  onToggleCheckIn: (registrationId: string) => ActionResult;
  onRestoreRegistration: (registrationId: string) => ActionResult;
  onPromoteWaitlisted: (registrationId: string) => ActionResult;
  onCancelRegistration: (registrationId: string) => ActionResult;
  onPostAnnouncement: (payload: {
    eventId: string;
    title: string;
    message: string;
    priority: AnnouncementPriority;
    author: string;
  }) => Announcement;
  onToast: (msg: string, ok?: boolean) => void;
}

export function OrganiserStudio({
  events,
  registrations,
  announcements,
  onSaveEvent,
  onToggleStatus,
  onDeleteEvent,
  onCheckIn,
  onToggleCheckIn,
  onRestoreRegistration,
  onPromoteWaitlisted,
  onCancelRegistration,
  onPostAnnouncement,
  onToast,
}: OrganiserStudioProps) {
  const [adminTab, setAdminTab] = useState<
    "events" | "registrations" | "broadcast"
  >("events");
  const [managedEventId, setManagedEventId] = useState<string | null>(null);
  const [managedEventTab, setManagedEventTab] = useState<
    "registrations" | "announcements" | "details"
  >("registrations");

  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [creatingEvent, setCreatingEvent] = useState(false);

  // Confirm modals for accidental click prevention
  const [confirmCancelReg, setConfirmCancelReg] =
    useState<Registration | null>(null);
  const [confirmDeleteEvt, setConfirmDeleteEvt] = useState<EventItem | null>(
    null
  );

  const [ticketInput, setTicketInput] = useState("");
  const [filterEventId, setFilterEventId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | RegistrationStatus>(
    "all"
  );
  const [regSearch, setRegSearch] = useState("");

  const [broadcastEventId, setBroadcastEventId] = useState<string>(
    events[0]?.id ?? ""
  );
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastPriority, setBroadcastPriority] =
    useState<AnnouncementPriority>("schedule");
  const [broadcastAuthor, setBroadcastAuthor] = useState("AWS Cloud Club");

  const managedEvent = useMemo(
    () => events.find((e) => e.id === managedEventId) ?? null,
    [events, managedEventId]
  );

  const kpis = useMemo(() => {
    const published = events.filter((e) => e.status === "published").length;
    const activeRegs = registrations.filter(
      (r) => r.status === "confirmed" || r.status === "checked_in"
    ).length;
    const checkedIn = registrations.filter(
      (r) => r.status === "checked_in"
    ).length;
    const waitlisted = registrations.filter(
      (r) => r.status === "waitlisted"
    ).length;
    const checkInRate =
      activeRegs > 0 ? Math.round((checkedIn / activeRegs) * 100) : 0;
    return { published, activeRegs, checkedIn, waitlisted, checkInRate };
  }, [events, registrations]);

  const getFilteredRegistrations = (forcedEventId?: string) => {
    const q = regSearch.trim().toLowerCase();
    return registrations.filter((r) => {
      if (forcedEventId && r.eventId !== forcedEventId) return false;
      if (
        !forcedEventId &&
        filterEventId !== "all" &&
        r.eventId !== filterEventId
      ) {
        return false;
      }
      if (filterStatus !== "all" && r.status !== filterStatus) return false;
      if (!q) return true;
      return (
        r.participantName.toLowerCase().includes(q) ||
        r.participantEmail.toLowerCase().includes(q) ||
        r.ticketCode.toLowerCase().includes(q) ||
        r.affiliation.toLowerCase().includes(q)
      );
    });
  };

  const handleQuickCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    let code = ticketInput.trim();
    if (code.startsWith("{")) {
      try {
        const parsed = JSON.parse(code) as { ticketCode?: string };
        if (parsed.ticketCode) code = parsed.ticketCode;
      } catch {
        // treat as literal code
      }
    }
    const res = onCheckIn(code);
    onToast(res.message, res.ok);
    if (res.ok) setTicketInput("");
  };

  const handleSendBroadcast = (e: React.FormEvent, overrideEventId?: string) => {
    e.preventDefault();
    const targetId = overrideEventId || broadcastEventId;
    if (!targetId || !broadcastTitle.trim() || !broadcastMessage.trim()) return;
    onPostAnnouncement({
      eventId: targetId,
      title: broadcastTitle,
      message: broadcastMessage,
      priority: broadcastPriority,
      author: broadcastAuthor,
    });
    setBroadcastTitle("");
    setBroadcastMessage("");
    onToast("Live announcement published to all registered participants!");
  };

  const openManageEvent = (
    evt: EventItem,
    tab: "registrations" | "announcements" | "details" = "registrations"
  ) => {
    setManagedEventId(evt.id);
    setManagedEventTab(tab);
    setRegSearch("");
    setFilterStatus("all");
  };

  const renderRosterTable = (
    rows: Registration[],
    showEventColumn: boolean,
    exportName: string
  ) => (
    <div className="space-y-4">
      <div className="gx-card flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: "var(--gx-muted)" }}
          />
          <input
            type="text"
            value={regSearch}
            onChange={(e) => setRegSearch(e.target.value)}
            placeholder="Search attendee name, email, or ticket ID..."
            className="w-full rounded-xl border py-2 pl-10 pr-3 text-sm outline-none"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-input-bg)",
              color: "var(--gx-text)",
            }}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {showEventColumn && (
            <select
              value={filterEventId}
              onChange={(e) => setFilterEventId(e.target.value)}
              className="rounded-xl border px-3 py-2 text-xs font-bold outline-none"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-input-bg)",
                color: "var(--gx-text)",
              }}
            >
              <option value="all" className="bg-slate-900 text-white">
                All Events
              </option>
              {events.map((evt) => (
                <option
                  key={evt.id}
                  value={evt.id}
                  className="bg-slate-900 text-white"
                >
                  {evt.title}
                </option>
              ))}
            </select>
          )}
          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as "all" | RegistrationStatus)
            }
            className="rounded-xl border px-3 py-2 text-xs font-bold outline-none"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-input-bg)",
              color: "var(--gx-text)",
            }}
          >
            <option value="all" className="bg-slate-900 text-white">
              All Statuses
            </option>
            <option value="confirmed" className="bg-slate-900 text-white">
              Confirmed
            </option>
            <option value="checked_in" className="bg-slate-900 text-white">
              Checked In
            </option>
            <option value="waitlisted" className="bg-slate-900 text-white">
              Waitlisted
            </option>
            <option value="cancelled" className="bg-slate-900 text-white">
              Cancelled
            </option>
          </select>
          <button
            onClick={() => downloadCSV(exportName, rows)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white"
            style={{ backgroundColor: "var(--gx-accent)" }}
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="gx-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead
              className="border-b text-xs font-bold uppercase tracking-wider"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
                color: "var(--gx-muted)",
              }}
            >
              <tr>
                <th className="px-4 py-3">Ticket ID</th>
                <th className="px-4 py-3">Participant</th>
                {showEventColumn && <th className="px-4 py-3">Event</th>}
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody
              className="divide-y"
              style={{ borderColor: "var(--gx-border)" }}
            >
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={showEventColumn ? 5 : 4}
                    className="px-4 py-10 text-center text-sm"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    No registrations match the current filters.
                  </td>
                </tr>
              ) : (
                rows.map((reg) => {
                  const evt = events.find((e) => e.id === reg.eventId);
                  const isCheckedIn = reg.status === "checked_in";
                  return (
                    <tr key={reg.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-mono text-xs font-bold">
                        {reg.ticketCode}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold">{reg.participantName}</div>
                        <div
                          className="text-xs"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          {reg.participantEmail} · {reg.affiliation}
                        </div>
                        {reg.customResponses &&
                          Object.keys(reg.customResponses).length > 0 && (
                            <div
                              className="mt-1 flex flex-wrap gap-1.5 text-[11px]"
                              style={{ color: "var(--gx-muted)" }}
                            >
                              {Object.entries(reg.customResponses)
                                .filter(([, val]) => val)
                                .map(([key, val]) => (
                                  <span
                                    key={key}
                                    className="rounded border px-1.5 py-0.5"
                                    style={{
                                      borderColor: "var(--gx-border)",
                                      backgroundColor: "var(--gx-bg-elevated)",
                                    }}
                                  >
                                    <strong>{key}:</strong> {val}
                                  </span>
                                ))}
                            </div>
                          )}
                      </td>
                      {showEventColumn && (
                        <td
                          className="px-4 py-3 text-xs font-semibold"
                          style={{ color: "var(--gx-muted)" }}
                        >
                          {evt?.title ?? "Deleted Event"}
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                          style={{
                            backgroundColor:
                              reg.status === "cancelled"
                                ? "rgba(148, 163, 184, 0.14)"
                                : reg.status === "checked_in"
                                ? "rgba(16, 185, 129, 0.14)"
                                : "var(--gx-accent-soft)",
                            color:
                              reg.status === "cancelled"
                                ? "#94a3b8"
                                : reg.status === "checked_in"
                                ? "#34d399"
                                : "var(--gx-accent)",
                          }}
                        >
                          {reg.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(reg.status === "confirmed" || isCheckedIn) && (
                            <button
                              onClick={() => {
                                const res = onToggleCheckIn(reg.id);
                                onToast(res.message, res.ok);
                              }}
                              title={
                                isCheckedIn
                                  ? "Tap to uncheck / revert check-in"
                                  : "Mark attendee checked in"
                              }
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition"
                              style={
                                isCheckedIn
                                  ? {
                                      backgroundColor: "var(--gx-surface-2)",
                                      color: "var(--gx-muted)",
                                      border: "1px solid var(--gx-border)",
                                      opacity: 0.78,
                                    }
                                  : {
                                      backgroundColor: "var(--gx-accent)",
                                      color: "#ffffff",
                                    }
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {isCheckedIn ? "Checked In (Undo)" : "Check In"}
                            </button>
                          )}

                          {reg.status === "waitlisted" && (
                            <button
                              onClick={() => {
                                const res = onPromoteWaitlisted(reg.id);
                                onToast(res.message, res.ok);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-amber-500"
                            >
                              <ArrowUpCircle className="h-3.5 w-3.5" />
                              Promote
                            </button>
                          )}

                          {reg.status === "cancelled" ? (
                            <button
                              onClick={() => {
                                const res = onRestoreRegistration(reg.id);
                                onToast(res.message, res.ok);
                              }}
                              title="Restore cancelled registration"
                              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition hover:opacity-85"
                              style={{
                                borderColor: "var(--gx-border)",
                                backgroundColor: "var(--gx-surface-2)",
                              }}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirmCancelReg(reg)}
                              title="Cancel registration"
                              className="rounded-lg border border-rose-500/40 p-1.5 text-rose-400 transition hover:bg-rose-500/10"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // FOCUSED INSIDE-EVENT MANAGEMENT VIEW
  if (managedEvent) {
    const evtRegs = getFilteredRegistrations(managedEvent.id);
    const confirmed = getActiveConfirmedCount(registrations, managedEvent.id);
    const checkedIn = getCheckedInCount(registrations, managedEvent.id);
    const waitlisted = getWaitlistCount(registrations, managedEvent.id);
    const evtAnnouncements = announcements.filter(
      (a) => a.eventId === managedEvent.id
    );

    return (
      <div className="space-y-6">
        {/* Back Breadcrumb + Event Header */}
        <div className="gx-card relative overflow-hidden rounded-2xl p-6">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ backgroundColor: "var(--gx-accent)" }}
          />
          <button
            onClick={() => setManagedEventId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold transition hover:opacity-80"
            style={{ color: "var(--gx-accent)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Events
          </button>

          <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] uppercase"
                  style={{
                    backgroundColor: "var(--gx-accent-soft)",
                    color: "var(--gx-accent)",
                  }}
                >
                  {managedEvent.status}
                </span>
                <span>
                  {managedEvent.category} · {managedEvent.mode}
                </span>
                <span style={{ color: "var(--gx-muted)" }}>
                  • {formatEventDate(managedEvent.date)} (
                  {managedEvent.startTime}–{managedEvent.endTime})
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold">
                {managedEvent.title}
              </h1>
              <p
                className="mt-1 flex items-center gap-1.5 text-xs"
                style={{ color: "var(--gx-muted)" }}
              >
                <MapPin className="h-3.5 w-3.5" />
                {managedEvent.venue} · Organiser: {managedEvent.organiserName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setEditingEvent(managedEvent)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition hover:opacity-85"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-surface-2)",
                }}
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit Event
              </button>
              <button
                onClick={() =>
                  onToggleStatus(
                    managedEvent.id,
                    managedEvent.status === "published" ? "draft" : "published"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition hover:opacity-85"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-surface-2)",
                }}
              >
                {managedEvent.status === "published" ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Unpublish
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5 text-emerald-400" /> Publish
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Per-event quick stats */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div
              className="rounded-xl border p-3"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <div className="text-[11px]" style={{ color: "var(--gx-muted)" }}>
                Confirmed Seats
              </div>
              <div className="mt-0.5 text-lg font-extrabold">
                {confirmed} / {managedEvent.capacity}
              </div>
            </div>
            <div
              className="rounded-xl border p-3"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <div className="text-[11px]" style={{ color: "var(--gx-muted)" }}>
                Checked In
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-emerald-400">
                {checkedIn}
              </div>
            </div>
            <div
              className="rounded-xl border p-3"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <div className="text-[11px]" style={{ color: "var(--gx-muted)" }}>
                Waitlisted
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-amber-400">
                {waitlisted}
              </div>
            </div>
          </div>
        </div>

        {/* Sub-tabs inside Manage Event: Registrations / Announcements / Details */}
        <div
          className="flex flex-wrap items-center gap-2 border-b pb-3"
          style={{ borderColor: "var(--gx-border)" }}
        >
          <button
            onClick={() => setManagedEventTab("registrations")}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
            style={
              managedEventTab === "registrations"
                ? { backgroundColor: "var(--gx-accent)", color: "#ffffff" }
                : {
                    backgroundColor: "var(--gx-surface)",
                    color: "var(--gx-muted)",
                    border: "1px solid var(--gx-border)",
                  }
            }
          >
            <Users className="h-4 w-4" />
            Registrations (
            {registrations.filter((r) => r.eventId === managedEvent.id).length})
          </button>
          <button
            onClick={() => setManagedEventTab("announcements")}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
            style={
              managedEventTab === "announcements"
                ? { backgroundColor: "var(--gx-accent)", color: "#ffffff" }
                : {
                    backgroundColor: "var(--gx-surface)",
                    color: "var(--gx-muted)",
                    border: "1px solid var(--gx-border)",
                  }
            }
          >
            <Megaphone className="h-4 w-4" />
            Event Updates ({evtAnnouncements.length})
          </button>
          <button
            onClick={() => setManagedEventTab("details")}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
            style={
              managedEventTab === "details"
                ? { backgroundColor: "var(--gx-accent)", color: "#ffffff" }
                : {
                    backgroundColor: "var(--gx-surface)",
                    color: "var(--gx-muted)",
                    border: "1px solid var(--gx-border)",
                  }
            }
          >
            <Settings2 className="h-4 w-4" />
            Event Info & Agenda
          </button>
        </div>

        {managedEventTab === "registrations" && (
          <>
            <form
              onSubmit={handleQuickCheckIn}
              className="gx-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
              style={{ borderColor: "var(--gx-accent)" }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="rounded-xl p-2 text-white"
                  style={{
                    backgroundColor: "var(--gx-accent)",
                    boxShadow: "0 0 16px -3px var(--gx-accent-glow)",
                  }}
                >
                  <QrCode className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider">
                    Quick Check-In
                  </div>
                  <div className="text-xs" style={{ color: "var(--gx-muted)" }}>
                    Verify Ticket ID or paste QR payload
                  </div>
                </div>
              </div>
              <div className="flex flex-1 gap-2 sm:ml-4">
                <input
                  type="text"
                  value={ticketInput}
                  onChange={(e) => setTicketInput(e.target.value)}
                  placeholder="Enter Ticket ID..."
                  className="flex-1 rounded-xl border px-3.5 py-2 font-mono text-sm outline-none"
                  style={{
                    borderColor: "var(--gx-border)",
                    backgroundColor: "var(--gx-input-bg)",
                    color: "var(--gx-text)",
                  }}
                />
                <button
                  type="submit"
                  className="rounded-xl px-4 py-2 text-xs font-bold text-white"
                  style={{ backgroundColor: "var(--gx-accent)" }}
                >
                  Verify & Check In
                </button>
              </div>
            </form>

            {renderRosterTable(evtRegs, false, managedEvent.title)}
          </>
        )}

        {managedEventTab === "announcements" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={(e) => handleSendBroadcast(e, managedEvent.id)}
              className="gx-card space-y-4 rounded-2xl p-6 lg:col-span-5"
            >
              <h3 className="flex items-center gap-2 text-base font-bold">
                <BellRing
                  className="h-4 w-4"
                  style={{ color: "var(--gx-accent)" }}
                />
                Post Update for {managedEvent.title}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    className="mb-1 block text-xs font-bold"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    Type
                  </label>
                  <select
                    value={broadcastPriority}
                    onChange={(e) =>
                      setBroadcastPriority(
                        e.target.value as AnnouncementPriority
                      )
                    }
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-input-bg)",
                      color: "var(--gx-text)",
                    }}
                  >
                    <option value="schedule" className="bg-slate-900 text-white">
                      Schedule Change
                    </option>
                    <option value="venue" className="bg-slate-900 text-white">
                      Venue Update
                    </option>
                    <option value="urgent" className="bg-slate-900 text-white">
                      Urgent Notice
                    </option>
                    <option value="info" className="bg-slate-900 text-white">
                      General Info
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    className="mb-1 block text-xs font-bold"
                    style={{ color: "var(--gx-muted)" }}
                  >
                    Sender
                  </label>
                  <input
                    value={broadcastAuthor}
                    onChange={(e) => setBroadcastAuthor(e.target.value)}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-input-bg)",
                      color: "var(--gx-text)",
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  className="mb-1 block text-xs font-bold"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Headline *
                </label>
                <input
                  required
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="e.g. Gate opens 15 mins early"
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
                  className="mb-1 block text-xs font-bold"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Message *
                </label>
                <textarea
                  required
                  rows={3}
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Clear instructions for participants..."
                  className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--gx-border)",
                    backgroundColor: "var(--gx-input-bg)",
                    color: "var(--gx-text)",
                  }}
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white"
                style={{ backgroundColor: "var(--gx-accent)" }}
              >
                <Send className="h-4 w-4" />
                Publish Update
              </button>
            </form>

            <div className="gx-card space-y-3 rounded-2xl p-6 lg:col-span-7">
              <h3 className="text-base font-bold">Event Update History</h3>
              {evtAnnouncements.length === 0 ? (
                <p className="text-xs" style={{ color: "var(--gx-muted)" }}>
                  No updates posted for this event yet.
                </p>
              ) : (
                evtAnnouncements.map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-xl border p-4"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-bg-elevated)",
                    }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className="font-bold uppercase"
                        style={{ color: "var(--gx-accent)" }}
                      >
                        {ann.priority}
                      </span>
                      <span style={{ color: "var(--gx-muted)" }}>
                        {formatRelativeTime(ann.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-bold">{ann.title}</div>
                    <p
                      className="mt-1 text-xs"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      {ann.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {managedEventTab === "details" && (
          <div className="gx-card space-y-4 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Event Configuration</h3>
              <button
                onClick={() => setEditingEvent(managedEvent)}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                style={{ backgroundColor: "var(--gx-accent)" }}
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit Full Details
              </button>
            </div>
            <p className="text-sm leading-relaxed opacity-90">
              {managedEvent.description}
            </p>
            {managedEvent.prerequisites && (
              <p className="text-xs" style={{ color: "var(--gx-muted)" }}>
                <strong>Prerequisites:</strong> {managedEvent.prerequisites}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div>
                <div
                  className="mb-2 text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Speakers ({managedEvent.speakers.length})
                </div>
                <div className="space-y-1.5 text-xs">
                  {managedEvent.speakers.map((s) => (
                    <div key={s.id}>
                      <strong>{s.name}</strong> —{" "}
                      <span style={{ color: "var(--gx-muted)" }}>{s.role}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div
                  className="mb-2 text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Agenda Slots ({managedEvent.agenda.length})
                </div>
                <div className="space-y-1.5 text-xs">
                  {managedEvent.agenda.map((a) => (
                    <div key={a.id}>
                      <span
                        className="font-mono font-bold"
                        style={{ color: "var(--gx-accent)" }}
                      >
                        {a.time}
                      </span>{" "}
                      — {a.title}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {(creatingEvent || editingEvent) && (
          <EventFormModal
            initialEvent={editingEvent}
            onClose={() => {
              setCreatingEvent(false);
              setEditingEvent(null);
            }}
            onSave={(data) => {
              const saved = onSaveEvent(data);
              setCreatingEvent(false);
              setEditingEvent(null);
              onToast(`Updated "${saved.title}".`);
            }}
          />
        )}

        {confirmCancelReg && (
          <ConfirmModal
            title="Cancel Participant Registration?"
            description={`Are you sure you want to cancel ${confirmCancelReg.participantName}'s registration (${confirmCancelReg.ticketCode})? If the event is full, the next waitlisted participant will be auto-promoted.`}
            confirmLabel="Yes, Cancel Registration"
            cancelLabel="Keep Registration"
            onConfirm={() => {
              const res = onCancelRegistration(confirmCancelReg.id);
              onToast(res.message, res.ok);
              setConfirmCancelReg(null);
            }}
            onCancel={() => setConfirmCancelReg(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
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
              Organiser & Admin Studio
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Operations Command Center
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--gx-muted)" }}>
              Click any event to manage its registrations & check-ins, or
              create and broadcast live updates.
            </p>
          </div>
          <button
            onClick={() => setCreatingEvent(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
            style={{
              backgroundColor: "var(--gx-accent)",
              boxShadow: "0 0 20px -6px var(--gx-accent-glow)",
            }}
          >
            <Plus className="h-4 w-4" />
            Create Event
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="gx-card rounded-2xl p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--gx-muted)" }}>
            Published Events
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold">{kpis.published}</span>
            <span className="text-xs" style={{ color: "var(--gx-muted)" }}>
              of {events.length} total
            </span>
          </div>
        </div>
        <div className="gx-card rounded-2xl p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--gx-muted)" }}>
            Confirmed Seats
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold">{kpis.activeRegs}</span>
            <span className="text-xs font-bold text-emerald-400">
              Active passes
            </span>
          </div>
        </div>
        <div className="gx-card rounded-2xl p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--gx-muted)" }}>
            Venue Check-Ins
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span
              className="text-2xl font-extrabold"
              style={{ color: "var(--gx-accent)" }}
            >
              {kpis.checkedIn}
            </span>
            <span className="text-xs font-semibold" style={{ color: "var(--gx-muted)" }}>
              {kpis.checkInRate}% turnout
            </span>
          </div>
        </div>
        <div className="gx-card rounded-2xl p-4">
          <div className="text-xs font-semibold" style={{ color: "var(--gx-muted)" }}>
            Waitlist Queue
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-amber-400">
              {kpis.waitlisted}
            </span>
            <span className="text-xs" style={{ color: "var(--gx-muted)" }}>
              Auto-promote ready
            </span>
          </div>
        </div>
      </div>

      {/* Door Check-In Bar */}
      <form
        onSubmit={handleQuickCheckIn}
        className="gx-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center"
        style={{ borderColor: "var(--gx-accent)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="rounded-xl p-2 text-white"
            style={{
              backgroundColor: "var(--gx-accent)",
              boxShadow: "0 0 16px -3px var(--gx-accent-glow)",
            }}
          >
            <QrCode className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider">
              Door Check-In Verifier
            </div>
            <div className="text-xs" style={{ color: "var(--gx-muted)" }}>
              Enter Ticket ID (e.g. EP-2612-AWS1) or paste QR payload
            </div>
          </div>
        </div>
        <div className="flex flex-1 gap-2 sm:ml-4">
          <input
            type="text"
            value={ticketInput}
            onChange={(e) => setTicketInput(e.target.value)}
            placeholder="EP-2612-AWS1"
            className="flex-1 rounded-xl border px-3.5 py-2 font-mono text-sm outline-none"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-input-bg)",
              color: "var(--gx-text)",
            }}
          />
          <button
            type="submit"
            className="rounded-xl px-4 py-2 text-xs font-bold text-white transition hover:opacity-90"
            style={{ backgroundColor: "var(--gx-accent)" }}
          >
            Verify & Check In
          </button>
        </div>
      </form>

      {/* Studio Sub-Tabs */}
      <div
        className="flex flex-wrap items-center gap-2 border-b pb-3"
        style={{ borderColor: "var(--gx-border)" }}
      >
        <button
          onClick={() => setAdminTab("events")}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
          style={
            adminTab === "events"
              ? { backgroundColor: "var(--gx-accent)", color: "#ffffff" }
              : {
                  backgroundColor: "var(--gx-surface)",
                  color: "var(--gx-muted)",
                  border: "1px solid var(--gx-border)",
                }
          }
        >
          <Calendar className="h-4 w-4" />
          Manage Events ({events.length})
        </button>
        <button
          onClick={() => setAdminTab("registrations")}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
          style={
            adminTab === "registrations"
              ? { backgroundColor: "var(--gx-accent)", color: "#ffffff" }
              : {
                  backgroundColor: "var(--gx-surface)",
                  color: "var(--gx-muted)",
                  border: "1px solid var(--gx-border)",
                }
          }
        >
          <Users className="h-4 w-4" />
          All Registrations ({registrations.length})
        </button>
        <button
          onClick={() => setAdminTab("broadcast")}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition"
          style={
            adminTab === "broadcast"
              ? { backgroundColor: "var(--gx-accent)", color: "#ffffff" }
              : {
                  backgroundColor: "var(--gx-surface)",
                  color: "var(--gx-muted)",
                  border: "1px solid var(--gx-border)",
                }
          }
        >
          <Megaphone className="h-4 w-4" />
          Live Announcements ({announcements.length})
        </button>
      </div>

      {/* TAB 1: MANAGE EVENTS */}
      {adminTab === "events" && (
        <div className="space-y-3">
          {events.map((evt) => {
            const confirmed = getActiveConfirmedCount(registrations, evt.id);
            const checkedIn = getCheckedInCount(registrations, evt.id);
            const waitlisted = getWaitlistCount(registrations, evt.id);
            const evtRegs = registrations.filter((r) => r.eventId === evt.id);
            const past = isEventPast(evt);

            return (
              <div
                key={evt.id}
                className="gx-card gx-card-hover flex flex-col justify-between gap-4 rounded-2xl p-5 transition lg:flex-row lg:items-center"
              >
                <div
                  onClick={() => openManageEvent(evt, "registrations")}
                  className="min-w-0 flex-1 cursor-pointer space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase"
                      style={{
                        backgroundColor: "var(--gx-accent-soft)",
                        color: "var(--gx-accent)",
                      }}
                    >
                      {evt.status}
                    </span>
                    {past && evt.status !== "completed" && (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase">
                        Past Date
                      </span>
                    )}
                    <span className="text-xs font-bold">
                      {evt.category} · {evt.mode}
                    </span>
                    <span className="text-xs" style={{ color: "var(--gx-muted)" }}>
                      • {formatEventDate(evt.date)} ({evt.startTime}–{evt.endTime})
                    </span>
                  </div>

                  <h3 className="truncate text-base font-bold hover:underline">
                    {evt.title}
                  </h3>
                  <p className="text-xs" style={{ color: "var(--gx-muted)" }}>
                    {evt.venue} · Organiser: {evt.organiserName}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold">
                    <span>
                      Seats: <strong>{confirmed}/{evt.capacity}</strong>
                    </span>
                    <span>
                      Checked In:{" "}
                      <strong className="text-emerald-400">{checkedIn}</strong>
                    </span>
                    <span>
                      Waitlist:{" "}
                      <strong className="text-amber-400">{waitlisted}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => openManageEvent(evt, "registrations")}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition hover:opacity-90"
                    style={{ backgroundColor: "var(--gx-accent)" }}
                  >
                    <Users className="h-3.5 w-3.5" />
                    Manage & Roster ({evtRegs.length})
                  </button>
                  <button
                    onClick={() =>
                      onToggleStatus(
                        evt.id,
                        evt.status === "published" ? "draft" : "published"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition hover:opacity-85"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-surface-2)",
                    }}
                  >
                    {evt.status === "published" ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-400" /> Publish
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setEditingEvent(evt)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition hover:opacity-85"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-surface-2)",
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => downloadCSV(evt.title, evtRegs)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition hover:opacity-85"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-surface-2)",
                    }}
                  >
                    <Download className="h-3.5 w-3.5" /> CSV
                  </button>
                  <button
                    onClick={() => setConfirmDeleteEvt(evt)}
                    title="Delete event"
                    className="rounded-xl border border-rose-500/40 p-2 text-rose-400 transition hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: ALL REGISTRATIONS */}
      {adminTab === "registrations" &&
        renderRosterTable(
          getFilteredRegistrations(),
          true,
          "filtered-registrations"
        )}

      {/* TAB 3: LIVE ANNOUNCEMENTS */}
      {adminTab === "broadcast" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => handleSendBroadcast(e)}
            className="gx-card space-y-4 rounded-2xl p-6 lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 text-base font-bold">
              <BellRing
                className="h-4 w-4"
                style={{ color: "var(--gx-accent)" }}
              />
              Broadcast Live Update
            </h3>
            <p className="text-xs" style={{ color: "var(--gx-muted)" }}>
              Immediately notify participants on the event page and in their
              My Passes feed.
            </p>

            <div>
              <label
                className="mb-1 block text-xs font-bold"
                style={{ color: "var(--gx-muted)" }}
              >
                Target Event
              </label>
              <select
                value={broadcastEventId}
                onChange={(e) => setBroadcastEventId(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-input-bg)",
                  color: "var(--gx-text)",
                }}
              >
                {events.map((evt) => (
                  <option
                    key={evt.id}
                    value={evt.id}
                    className="bg-slate-900 text-white"
                  >
                    {evt.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  className="mb-1 block text-xs font-bold"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Update Type
                </label>
                <select
                  value={broadcastPriority}
                  onChange={(e) =>
                    setBroadcastPriority(
                      e.target.value as AnnouncementPriority
                    )
                  }
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--gx-border)",
                    backgroundColor: "var(--gx-input-bg)",
                    color: "var(--gx-text)",
                  }}
                >
                  <option value="schedule" className="bg-slate-900 text-white">
                    Schedule Change
                  </option>
                  <option value="venue" className="bg-slate-900 text-white">
                    Venue Update
                  </option>
                  <option value="urgent" className="bg-slate-900 text-white">
                    Urgent Notice
                  </option>
                  <option value="info" className="bg-slate-900 text-white">
                    General Info
                  </option>
                </select>
              </div>
              <div>
                <label
                  className="mb-1 block text-xs font-bold"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Sender Name
                </label>
                <input
                  value={broadcastAuthor}
                  onChange={(e) => setBroadcastAuthor(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--gx-border)",
                    backgroundColor: "var(--gx-input-bg)",
                    color: "var(--gx-text)",
                  }}
                />
              </div>
            </div>

            <div>
              <label
                className="mb-1 block text-xs font-bold"
                style={{ color: "var(--gx-muted)" }}
              >
                Headline *
              </label>
              <input
                required
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                placeholder="e.g. Room shifted to Auditorium B"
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
                className="mb-1 block text-xs font-bold"
                style={{ color: "var(--gx-muted)" }}
              >
                Message *
              </label>
              <textarea
                required
                rows={3}
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Write clear instructions for attendees..."
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--gx-border)",
                  backgroundColor: "var(--gx-input-bg)",
                  color: "var(--gx-text)",
                }}
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
              style={{ backgroundColor: "var(--gx-accent)" }}
            >
              <Send className="h-4 w-4" />
              Publish Live Announcement
            </button>
          </form>

          <div className="gx-card space-y-3 rounded-2xl p-6 lg:col-span-7">
            <h3 className="text-base font-bold">Announcement History</h3>
            <div className="space-y-3">
              {announcements.map((ann) => {
                const evt = events.find((e) => e.id === ann.eventId);
                return (
                  <div
                    key={ann.id}
                    className="rounded-xl border p-4"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-bg-elevated)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className="font-bold"
                        style={{ color: "var(--gx-accent)" }}
                      >
                        {evt?.title ?? "Event"}
                      </span>
                      <span style={{ color: "var(--gx-muted)" }}>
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
              })}
            </div>
          </div>
        </div>
      )}

      {(creatingEvent || editingEvent) && (
        <EventFormModal
          initialEvent={editingEvent}
          onClose={() => {
            setCreatingEvent(false);
            setEditingEvent(null);
          }}
          onSave={(data) => {
            const saved = onSaveEvent(data);
            setCreatingEvent(false);
            setEditingEvent(null);
            onToast(
              editingEvent
                ? `Updated "${saved.title}".`
                : `Created "${saved.title}"!`
            );
          }}
        />
      )}

      {confirmCancelReg && (
        <ConfirmModal
          title="Cancel Participant Registration?"
          description={`Are you sure you want to cancel ${confirmCancelReg.participantName}'s registration (${confirmCancelReg.ticketCode})? If the event is full, the next waitlisted participant will be auto-promoted.`}
          confirmLabel="Yes, Cancel Registration"
          cancelLabel="Keep Registration"
          onConfirm={() => {
            const res = onCancelRegistration(confirmCancelReg.id);
            onToast(res.message, res.ok);
            setConfirmCancelReg(null);
          }}
          onCancel={() => setConfirmCancelReg(null)}
        />
      )}

      {confirmDeleteEvt && (
        <ConfirmModal
          title="Delete Event?"
          description={`Are you sure you want to permanently delete "${confirmDeleteEvt.title}" along with its registrations and announcements?`}
          confirmLabel="Yes, Delete Event"
          cancelLabel="Keep Event"
          onConfirm={() => {
            onDeleteEvent(confirmDeleteEvt.id);
            onToast(`Deleted "${confirmDeleteEvt.title}".`);
            setConfirmDeleteEvt(null);
          }}
          onCancel={() => setConfirmDeleteEvt(null)}
        />
      )}
    </div>
  );
}
