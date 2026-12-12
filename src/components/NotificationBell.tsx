"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  BookmarkCheck,
  CheckCheck,
  Sparkles,
} from "lucide-react";
import {
  EventCategory,
  EventItem,
  NotificationItem,
  Registration,
} from "@/types/event";
import { formatRelativeTime } from "@/lib/utils";

interface NotificationBellProps {
  notifications: NotificationItem[];
  seenIds: string[];
  events: EventItem[];
  registrations: Registration[];
  activeEmail: string;
  followedEventIds: string[];
  followedCategories: EventCategory[];
  onMarkSeen: (id: string) => void;
  onMarkAllSeen: (ids: string[]) => void;
  onToggleFollowCategory: (cat: EventCategory) => boolean;
  onSelectEvent?: (eventId: string) => void;
  onToast: (msg: string, ok?: boolean) => void;
}

const ALL_CATEGORIES: EventCategory[] = [
  "Hackathon",
  "Workshop",
  "Conference",
  "Community",
  "Career",
];

export function NotificationBell({
  notifications,
  seenIds,
  events,
  registrations,
  activeEmail,
  followedEventIds,
  followedCategories,
  onMarkSeen,
  onMarkAllSeen,
  onToggleFollowCategory,
  onSelectEvent,
  onToast,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const registeredEventIds = useMemo(() => {
    const clean = activeEmail.trim().toLowerCase();
    return new Set(
      registrations
        .filter(
          (r) =>
            r.participantEmail.toLowerCase() === clean &&
            r.status !== "cancelled"
        )
        .map((r) => r.eventId)
    );
  }, [registrations, activeEmail]);

  const relevantNotifications = useMemo(() => {
    return notifications
      .filter((n) => {
        if (n.kind === "general") return true;
        if (n.kind === "new_event") {
          return n.category ? followedCategories.includes(n.category) : true;
        }
        if (n.eventId) {
          return (
            registeredEventIds.has(n.eventId) ||
            followedEventIds.includes(n.eventId)
          );
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [
    notifications,
    followedCategories,
    registeredEventIds,
    followedEventIds,
  ]);

  const unseenList = useMemo(
    () => relevantNotifications.filter((n) => !seenIds.includes(n.id)),
    [relevantNotifications, seenIds]
  );

  const hasUnseen = unseenList.length > 0;

  return (
    <div ref={containerRef} className="relative">
      {/* Circular-bordered Bell button with unseen "!" badge */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        title={
          hasUnseen
            ? `${unseenList.length} unseen notification(s)`
            : "Notifications"
        }
        className="relative flex h-9 w-9 items-center justify-center rounded-full border transition hover:opacity-90"
        style={{
          borderColor:
            open || hasUnseen ? "var(--gx-accent)" : "var(--gx-border)",
          backgroundColor: open ? "var(--gx-accent-soft)" : "var(--gx-surface)",
          color: open || hasUnseen ? "var(--gx-accent)" : "var(--gx-muted)",
          boxShadow: hasUnseen
            ? "0 0 14px -4px var(--gx-accent-glow)"
            : undefined,
        }}
      >
        <Bell
          className="h-4 w-4"
          style={
            hasUnseen || open
              ? { filter: "drop-shadow(0 0 6px var(--gx-accent-glow))" }
              : undefined
          }
        />

        {hasUnseen && (
          <span
            className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border text-[10px] font-black leading-none text-white"
            style={{
              backgroundColor: "var(--gx-accent)",
              borderColor: "var(--gx-bg)",
            }}
            title={`${unseenList.length} unseen`}
          >
            !
          </span>
        )}
      </button>

      {open && (
        <div
          className="gx-card fixed right-3 top-16 z-50 flex max-h-[75vh] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl shadow-2xl sm:absolute sm:right-0 sm:top-11 sm:w-96"
          style={{ borderColor: "var(--gx-accent)" }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
            style={{ backgroundColor: "var(--gx-accent)" }}
          />

          {/* Popover Header */}
          <div
            className="flex shrink-0 items-center justify-between border-b px-4 py-3"
            style={{ borderColor: "var(--gx-border)" }}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold">Notifications</span>
              {hasUnseen && (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
                  style={{ backgroundColor: "var(--gx-accent)" }}
                >
                  {unseenList.length} unseen
                </span>
              )}
            </div>

            {hasUnseen && (
              <button
                type="button"
                onClick={() =>
                  onMarkAllSeen(relevantNotifications.map((n) => n.id))
                }
                className="inline-flex items-center gap-1 text-[11px] font-bold transition hover:opacity-80"
                style={{ color: "var(--gx-accent)" }}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all seen
              </button>
            )}
          </div>

          {/* Followed Event Type Wishlist Pills */}
          <div
            className="shrink-0 border-b px-4 py-3"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-bg-elevated)",
            }}
          >
            <div
              className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: "var(--gx-muted)" }}
            >
              <BookmarkCheck
                className="h-3 w-3"
                style={{ color: "var(--gx-accent)" }}
              />
              Notify me for upcoming types:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_CATEGORIES.map((cat) => {
                const active = followedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      const nowFollowing = onToggleFollowCategory(cat);
                      onToast(
                        nowFollowing
                          ? `Subscribed to upcoming ${cat} notifications!`
                          : `Unsubscribed from ${cat} notifications.`
                      );
                    }}
                    className="rounded-lg border px-2 py-1 text-[11px] font-bold transition"
                    style={
                      active
                        ? {
                            borderColor: "var(--gx-accent)",
                            backgroundColor: "var(--gx-accent-soft)",
                            color: "var(--gx-accent)",
                          }
                        : {
                            borderColor: "var(--gx-border)",
                            backgroundColor: "var(--gx-surface)",
                            color: "var(--gx-muted)",
                          }
                    }
                  >
                    {active ? "✓ " : "+ "}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notification Feed */}
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {relevantNotifications.length === 0 ? (
              <div
                className="rounded-xl border p-6 text-center text-xs"
                style={{
                  borderColor: "var(--gx-border)",
                  color: "var(--gx-muted)",
                }}
              >
                No notifications yet. Watch events or follow a category above!
              </div>
            ) : (
              relevantNotifications.map((notif) => {
                const unseen = !seenIds.includes(notif.id);
                const linkedEvent = notif.eventId
                  ? events.find((e) => e.id === notif.eventId)
                  : undefined;

                return (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => {
                      onMarkSeen(notif.id);
                      if (linkedEvent && onSelectEvent) {
                        onSelectEvent(linkedEvent.id);
                        setOpen(false);
                      }
                    }}
                    className="w-full rounded-xl border p-3 text-left transition hover:opacity-95"
                    style={{
                      borderColor: unseen
                        ? "var(--gx-accent)"
                        : "var(--gx-border)",
                      backgroundColor: unseen
                        ? "var(--gx-accent-soft)"
                        : "var(--gx-bg-elevated)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                      <span
                        className="inline-flex items-center gap-1"
                        style={{
                          color: unseen
                            ? "var(--gx-accent)"
                            : "var(--gx-muted)",
                        }}
                      >
                        {unseen && (
                          <span
                            className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[9px] font-black text-white"
                            style={{ backgroundColor: "var(--gx-accent)" }}
                          >
                            !
                          </span>
                        )}
                        {notif.kind === "new_event" ? (
                          <>
                            <Sparkles className="h-3 w-3" /> Upcoming Drop
                          </>
                        ) : (
                          notif.kind.replace("_", " ")
                        )}
                      </span>
                      <span style={{ color: "var(--gx-muted)" }}>
                        {formatRelativeTime(notif.createdAt)}
                      </span>
                    </div>

                    <div className="mt-1 text-xs font-bold">{notif.title}</div>
                    <p
                      className="mt-0.5 text-[11px] leading-relaxed"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      {notif.message}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
