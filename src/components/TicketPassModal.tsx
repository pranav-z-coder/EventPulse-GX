"use client";

import { useState } from "react";
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Ticket,
  X,
} from "lucide-react";
import { EventItem, Registration } from "@/types/event";
import { QrCodeBadge } from "@/components/QrCodeBadge";
import { COVER_THEMES, downloadICS, formatEventDate } from "@/lib/utils";

interface TicketPassModalProps {
  event: EventItem;
  registration: Registration;
  onClose: () => void;
}

export function TicketPassModal({
  event,
  registration,
  onClose,
}: TicketPassModalProps) {
  const [copied, setCopied] = useState(false);
  const theme = COVER_THEMES[event.coverTheme];

  const qrPayload = JSON.stringify({
    app: "EventPulse",
    ticketCode: registration.ticketCode,
    eventId: event.id,
    name: registration.participantName,
    status: registration.status,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(registration.ticketCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const statusLabel = {
    confirmed: "Confirmed Seat",
    checked_in: "Checked In",
    waitlisted: "Waitlisted",
    cancelled: "Cancelled",
  }[registration.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4">
      <div
        className="gx-card relative flex max-h-[88vh] w-full max-w-sm flex-col overflow-hidden rounded-2xl"
        style={{ borderColor: "var(--gx-accent)" }}
      >
        {/* Fixed Compact Header */}
        <div
          className={`relative shrink-0 bg-gradient-to-r ${theme.gradient} px-5 py-3.5 text-white`}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ backgroundColor: "var(--gx-accent)" }}
          />
          <button
            onClick={onClose}
            aria-label="Close pass"
            className="absolute right-3 top-3 rounded-lg bg-black/35 p-1.5 text-white transition hover:bg-black/60"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-white/85">
            <Ticket className="h-3 w-3" style={{ color: "var(--gx-accent)" }} />
            EventPulse GX Digital Pass
          </div>
          <h3 className="mt-1 pr-7 text-base font-extrabold leading-snug line-clamp-2">
            {event.title}
          </h3>
          <p className="mt-0.5 text-[11px] text-white/80">
            Hosted by {event.organiserName}
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="flex flex-col items-center text-center">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: "var(--gx-accent-soft)",
                color: "var(--gx-accent)",
              }}
            >
              <CheckCircle2 className="h-3 w-3" />
              {statusLabel}
            </span>

            <div className="mt-3">
              <QrCodeBadge value={qrPayload} size={128} />
            </div>

            <div
              className="mt-2.5 flex items-center gap-2 rounded-lg border px-2.5 py-1"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-bg-elevated)",
              }}
            >
              <span className="font-mono text-xs font-bold tracking-wider">
                {registration.ticketCode}
              </span>
              <button
                onClick={handleCopy}
                className="rounded p-0.5 transition hover:opacity-80"
                style={{ color: "var(--gx-muted)" }}
                title="Copy ticket code"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <p className="mt-1 text-[10px]" style={{ color: "var(--gx-muted)" }}>
              Present this QR code or Ticket ID at check-in.
            </p>
          </div>

          <div
            className="my-3.5 border-t border-dashed"
            style={{ borderColor: "var(--gx-border)" }}
          />

          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: "var(--gx-muted)" }}>Attendee</span>
              <span className="truncate font-bold">
                {registration.participantName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: "var(--gx-muted)" }}>Email</span>
              <span className="truncate">{registration.participantEmail}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span style={{ color: "var(--gx-muted)" }}>Affiliation</span>
              <span className="truncate">{registration.affiliation}</span>
            </div>
            <div className="flex items-start justify-between gap-3 pt-0.5">
              <span
                className="flex shrink-0 items-center gap-1"
                style={{ color: "var(--gx-muted)" }}
              >
                <Clock className="h-3 w-3" /> When
              </span>
              <span className="text-right font-semibold">
                {formatEventDate(event.date)} · {event.startTime}–{event.endTime}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span
                className="flex shrink-0 items-center gap-1"
                style={{ color: "var(--gx-muted)" }}
              >
                <MapPin className="h-3 w-3" /> Venue
              </span>
              <span className="text-right font-semibold">{event.venue}</span>
            </div>
          </div>
        </div>

        {/* Fixed Compact Footer */}
        <div
          className="flex shrink-0 gap-2 border-t px-5 py-3"
          style={{
            borderColor: "var(--gx-border)",
            backgroundColor: "var(--gx-bg-elevated)",
          }}
        >
          <button
            onClick={() => downloadICS(event, registration.ticketCode)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition hover:opacity-85"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-surface-2)",
            }}
          >
            <CalendarPlus
              className="h-3.5 w-3.5"
              style={{ color: "var(--gx-accent)" }}
            />
            Add to Calendar
          </button>
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-bold text-white transition hover:opacity-90"
            style={{ backgroundColor: "var(--gx-accent)" }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
