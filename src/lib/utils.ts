import { EventItem, GxThemeId, Registration } from "@/types/event";

export function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
}

export function generateTicketCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const num = Math.floor(1000 + Math.random() * 9000);
  return `EP-${num}-${suffix}`;
}

export function isEventPast(event: EventItem): boolean {
  if (event.status === "completed") return true;
  if (!event.date) return false;
  const endStr = `${event.date}T${event.endTime || "23:59"}:00`;
  const endTs = new Date(endStr).getTime();
  if (Number.isNaN(endTs)) return false;
  return endTs < Date.now();
}

export function getActiveConfirmedCount(
  registrations: Registration[],
  eventId: string
): number {
  return registrations.filter(
    (r) =>
      r.eventId === eventId &&
      (r.status === "confirmed" || r.status === "checked_in")
  ).length;
}

export function getWaitlistCount(
  registrations: Registration[],
  eventId: string
): number {
  return registrations.filter(
    (r) => r.eventId === eventId && r.status === "waitlisted"
  ).length;
}

export function getCheckedInCount(
  registrations: Registration[],
  eventId: string
): number {
  return registrations.filter(
    (r) => r.eventId === eventId && r.status === "checked_in"
  ).length;
}

export function formatEventDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatRelativeTime(isoStr: string): string {
  const diffMs = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function downloadICS(event: EventItem, ticketCode?: string): void {
  const cleanDate = event.date.replace(/-/g, "");
  const start = event.startTime.replace(":", "") + "00";
  const end = event.endTime.replace(":", "") + "00";
  const description = [
    event.tagline,
    ticketCode ? `Ticket Pass: ${ticketCode}` : "",
    `Organiser: ${event.organiserName}`,
  ]
    .filter(Boolean)
    .join("\\n");

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EventPulse//Full Event Management System//EN",
    "BEGIN:VEVENT",
    `UID:${event.id}@eventpulse.app`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART:${cleanDate}T${start}`,
    `DTEND:${cleanDate}T${end}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${event.venue}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCSV(
  eventTitle: string,
  registrations: Registration[]
): void {
  const headers = [
    "Ticket Code",
    "Participant Name",
    "Email",
    "Affiliation",
    "Status",
    "Registered At",
    "Checked In At",
    "Notes",
    "Custom Details",
  ];
  const escape = (val: string | undefined) => {
    const str = (val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };
  const rows = registrations.map((r) => {
    const customSummary = r.customResponses
      ? Object.entries(r.customResponses)
          .filter(([, v]) => v)
          .map(([k, v]) => `${k}: ${v}`)
          .join(" | ")
      : "";
    return [
      escape(r.ticketCode),
      escape(r.participantName),
      escape(r.participantEmail),
      escape(r.affiliation),
      escape(r.status),
      escape(r.registeredAt),
      escape(r.checkedInAt ?? ""),
      escape(r.notes ?? ""),
      escape(customSummary),
    ].join(",");
  });
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${eventTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-attendees.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const GX_THEMES: Record<
  GxThemeId,
  {
    id: GxThemeId;
    name: string;
    subtitle: string;
    accent: string;
    accentHover: string;
    glow: string;
    cardEdge: string;
    dots: string;
  }
> = {
  "gx-classic": {
    id: "gx-classic",
    name: "GX Classic",
    subtitle: "Black + Crimson Neon",
    accent: "#fa1e4e",
    accentHover: "#ff3360",
    glow: "rgba(250, 30, 78, 0.35)",
    cardEdge: "from-[#fa1e4e] to-[#7f1d1d]",
    dots: "#fa1e4e",
  },
  ultraviolet: {
    id: "ultraviolet",
    name: "Ultraviolet",
    subtitle: "Obsidian + Violet Neon",
    accent: "#a855f7",
    accentHover: "#c084fc",
    glow: "rgba(168, 85, 247, 0.35)",
    cardEdge: "from-[#a855f7] to-[#4c1d95]",
    dots: "#a855f7",
  },
  "sub-zero": {
    id: "sub-zero",
    name: "Sub Zero",
    subtitle: "Midnight + Ice Blue",
    accent: "#0ea5e9",
    accentHover: "#38bdf8",
    glow: "rgba(14, 165, 233, 0.35)",
    cardEdge: "from-[#0ea5e9] to-[#1e3a8a]",
    dots: "#0ea5e9",
  },
  frutti: {
    id: "frutti",
    name: "Frutti Di Mare",
    subtitle: "Deep Navy + Coral Neon",
    accent: "#ff6b6b",
    accentHover: "#ff8787",
    glow: "rgba(255, 107, 107, 0.35)",
    cardEdge: "from-[#ff6b6b] to-[#9a3412]",
    dots: "#ff6b6b",
  },
};

export const COVER_THEMES: Record<
  EventItem["coverTheme"],
  { gradient: string; accent: string; glow: string; soft: string }
> = {
  indigo: {
    gradient: "from-violet-950/90 via-indigo-950/90 to-[#11101d]",
    accent: "#818cf8",
    glow: "rgba(129, 140, 248, 0.55)",
    soft: "rgba(129, 140, 248, 0.16)",
  },
  emerald: {
    gradient: "from-emerald-950/90 via-teal-950/90 to-[#0e1419]",
    accent: "#10b981",
    glow: "rgba(16, 185, 129, 0.55)",
    soft: "rgba(16, 185, 129, 0.16)",
  },
  amber: {
    gradient: "from-amber-950/90 via-orange-950/90 to-[#161013]",
    accent: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.55)",
    soft: "rgba(245, 158, 11, 0.16)",
  },
  rose: {
    gradient: "from-[#3a0c1d] via-[#1f0a16] to-[#0f0d15]",
    accent: "#fa1e4e",
    glow: "rgba(250, 30, 78, 0.55)",
    soft: "rgba(250, 30, 78, 0.16)",
  },
  cyan: {
    gradient: "from-sky-950/90 via-cyan-950/90 to-[#0c131d]",
    accent: "#06b6d4",
    glow: "rgba(6, 182, 212, 0.55)",
    soft: "rgba(6, 182, 212, 0.16)",
  },
  slate: {
    gradient: "from-zinc-900 via-slate-900 to-[#0b0b12]",
    accent: "#94a3b8",
    glow: "rgba(148, 163, 184, 0.45)",
    soft: "rgba(148, 163, 184, 0.14)",
  },
};
