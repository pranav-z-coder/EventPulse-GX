"use client";

import { useCallback, useEffect, useState } from "react";
import { INITIAL_STATE } from "@/data/seed";
import {
  Announcement,
  AnnouncementPriority,
  AppearanceSettings,
  EventCategory,
  EventItem,
  EventPulseState,
  NotificationItem,
  Registration,
  UserAccount,
} from "@/types/event";
import {
  generateId,
  generateTicketCode,
  getActiveConfirmedCount,
} from "@/lib/utils";

const STORAGE_KEY = "eventpulse_state_v6";
const CHANNEL_NAME = "eventpulse_sync_v6";

export interface RegisterPayload {
  eventId: string;
  participantName: string;
  participantEmail: string;
  affiliation: string;
  notes?: string;
  customResponses?: Record<string, string>;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  registration?: Registration;
}

export function useEventStore() {
  const [state, setState] = useState<EventPulseState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<EventPulseState>;
        if (parsed && Array.isArray(parsed.events)) {
          setState({
            ...INITIAL_STATE,
            ...parsed,
            appearance: {
              ...INITIAL_STATE.appearance,
              ...(parsed.appearance ?? {}),
            },
            notifications: parsed.notifications ?? INITIAL_STATE.notifications,
            seenNotificationIds:
              parsed.seenNotificationIds ?? INITIAL_STATE.seenNotificationIds,
            followedEventIds:
              parsed.followedEventIds ?? INITIAL_STATE.followedEventIds,
            followedCategories:
              parsed.followedCategories ?? INITIAL_STATE.followedCategories,
            currentUser:
              parsed.currentUser !== undefined
                ? parsed.currentUser
                : INITIAL_STATE.currentUser,
            accounts:
              Array.isArray(parsed.accounts) && parsed.accounts.length > 0
                ? parsed.accounts
                : INITIAL_STATE.accounts,
          });
        }
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      }
    } catch {
      // Fall back to initial seed state
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as EventPulseState);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", handleStorage);

    let bc: BroadcastChannel | null = null;
    if ("BroadcastChannel" in window) {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (event) => {
        if (event.data && Array.isArray(event.data.events)) {
          setState(event.data as EventPulseState);
        }
      };
    }

    return () => {
      window.removeEventListener("storage", handleStorage);
      bc?.close();
    };
  }, []);

  const commit = useCallback(
    (updater: (prev: EventPulseState) => EventPulseState) => {
      setState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          if ("BroadcastChannel" in window) {
            const bc = new BroadcastChannel(CHANNEL_NAME);
            bc.postMessage(next);
            bc.close();
          }
        } catch {
          // ignore
        }
        return next;
      });
    },
    []
  );

  const setAppearance = useCallback(
    (patch: Partial<AppearanceSettings>) => {
      commit((prev) => ({
        ...prev,
        appearance: { ...prev.appearance, ...patch },
      }));
    },
    [commit]
  );

  const setActiveParticipantEmail = useCallback(
    (email: string) => {
      commit((prev) => ({
        ...prev,
        activeParticipantEmail: email.trim().toLowerCase(),
      }));
    },
    [commit]
  );

  const loginWithAccount = useCallback(
    (email: string, password: string): ActionResult => {
      const cleanEmail = email.trim().toLowerCase();
      const match = state.accounts.find(
        (a) => a.email.toLowerCase() === cleanEmail
      );
      if (!match) {
        return {
          ok: false,
          message: "No account found with that email. Create a new account instead.",
        };
      }
      if (match.password !== password) {
        return { ok: false, message: "Incorrect password. Please try again." };
      }

      commit((prev) => ({
        ...prev,
        currentUser: match,
        activeParticipantEmail: match.email,
      }));
      return { ok: true, message: `Welcome back, ${match.name}!` };
    },
    [commit, state.accounts]
  );

  const createAccount = useCallback(
    (payload: {
      name: string;
      email: string;
      affiliation: string;
      password: string;
    }): ActionResult => {
      const cleanEmail = payload.email.trim().toLowerCase();
      const exists = state.accounts.some(
        (a) => a.email.toLowerCase() === cleanEmail
      );
      if (exists) {
        return {
          ok: false,
          message: "An account with this email already exists. Please log in.",
        };
      }

      const newAcc: UserAccount = {
        id: generateId("acc"),
        name: payload.name.trim(),
        email: cleanEmail,
        affiliation: payload.affiliation.trim() || "Member",
        password: payload.password,
        createdAt: new Date().toISOString(),
      };

      commit((prev) => ({
        ...prev,
        accounts: [newAcc, ...prev.accounts],
        currentUser: newAcc,
        activeParticipantEmail: cleanEmail,
      }));

      return { ok: true, message: `Account created! Welcome, ${newAcc.name}.` };
    },
    [commit, state.accounts]
  );

  const signOut = useCallback(() => {
    commit((prev) => ({
      ...prev,
      currentUser: null,
      activeParticipantEmail: "",
    }));
  }, [commit]);

  const toggleFollowEvent = useCallback(
    (eventId: string): boolean => {
      let following = false;
      commit((prev) => {
        const exists = prev.followedEventIds.includes(eventId);
        following = !exists;
        return {
          ...prev,
          followedEventIds: exists
            ? prev.followedEventIds.filter((id) => id !== eventId)
            : [...prev.followedEventIds, eventId],
        };
      });
      return following;
    },
    [commit]
  );

  const toggleFollowCategory = useCallback(
    (category: EventCategory): boolean => {
      let following = false;
      commit((prev) => {
        const exists = prev.followedCategories.includes(category);
        following = !exists;
        return {
          ...prev,
          followedCategories: exists
            ? prev.followedCategories.filter((c) => c !== category)
            : [...prev.followedCategories, category],
        };
      });
      return following;
    },
    [commit]
  );

  const markNotificationSeen = useCallback(
    (notifId: string) => {
      commit((prev) =>
        prev.seenNotificationIds.includes(notifId)
          ? prev
          : {
              ...prev,
              seenNotificationIds: [...prev.seenNotificationIds, notifId],
            }
      );
    },
    [commit]
  );

  const markAllNotificationsSeen = useCallback(
    (notifIds: string[]) => {
      commit((prev) => ({
        ...prev,
        seenNotificationIds: Array.from(
          new Set([...prev.seenNotificationIds, ...notifIds])
        ),
      }));
    },
    [commit]
  );

  const registerForEvent = useCallback(
    (payload: RegisterPayload): ActionResult => {
      const cleanEmail = payload.participantEmail.trim().toLowerCase();
      const targetEvent = state.events.find((e) => e.id === payload.eventId);
      if (!targetEvent) {
        return { ok: false, message: "Event not found." };
      }

      const duplicate = state.registrations.find(
        (r) =>
          r.eventId === payload.eventId &&
          r.participantEmail.toLowerCase() === cleanEmail &&
          r.status !== "cancelled"
      );
      if (duplicate) {
        return {
          ok: false,
          message: `You are already registered (${duplicate.status.replace("_", " ")}).`,
          registration: duplicate,
        };
      }

      const confirmedCount = getActiveConfirmedCount(
        state.registrations,
        payload.eventId
      );
      const isFull = confirmedCount >= targetEvent.capacity;

      const newReg: Registration = {
        id: generateId("reg"),
        ticketCode: generateTicketCode(),
        eventId: payload.eventId,
        participantName: payload.participantName.trim(),
        participantEmail: cleanEmail,
        affiliation: payload.affiliation.trim() || "Independent",
        notes: payload.notes?.trim() || undefined,
        customResponses: payload.customResponses,
        status: isFull ? "waitlisted" : "confirmed",
        registeredAt: new Date().toISOString(),
      };

      commit((prev) => ({
        ...prev,
        activeParticipantEmail: cleanEmail,
        registrations: [newReg, ...prev.registrations],
      }));

      return {
        ok: true,
        message: isFull
          ? "Event is at capacity — you have been added to the automatic waitlist!"
          : "Seat confirmed! Your digital QR pass is ready.",
        registration: newReg,
      };
    },
    [commit, state.events, state.registrations]
  );

  const cancelRegistration = useCallback(
    (registrationId: string): ActionResult => {
      let promotedName: string | null = null;
      let targetEventTitle = "";

      commit((prev) => {
        const reg = prev.registrations.find((r) => r.id === registrationId);
        if (!reg) return prev;
        const wasConfirmed =
          reg.status === "confirmed" || reg.status === "checked_in";
        const evt = prev.events.find((e) => e.id === reg.eventId);
        targetEventTitle = evt?.title ?? "Event";

        let updatedRegs = prev.registrations.map((r) =>
          r.id === registrationId ? { ...r, status: "cancelled" as const } : r
        );

        let updatedAnnouncements = prev.announcements;
        let updatedNotifications = prev.notifications;

        if (wasConfirmed) {
          const waitlisted = updatedRegs
            .filter((r) => r.eventId === reg.eventId && r.status === "waitlisted")
            .sort(
              (a, b) =>
                new Date(a.registeredAt).getTime() -
                new Date(b.registeredAt).getTime()
            );

          if (waitlisted.length > 0) {
            const nextInLine = waitlisted[0];
            promotedName = nextInLine.participantName;
            updatedRegs = updatedRegs.map((r) =>
              r.id === nextInLine.id ? { ...r, status: "confirmed" as const } : r
            );
            const title = "Waitlist Seat Auto-Promoted";
            const message = `A seat opened up for ${targetEventTitle} and ${nextInLine.participantName} has been automatically promoted to Confirmed.`;
            updatedAnnouncements = [
              {
                id: generateId("ann"),
                eventId: reg.eventId,
                title,
                message,
                priority: "info",
                createdAt: new Date().toISOString(),
                author: "EventPulse Auto-Waitlist",
              },
              ...updatedAnnouncements,
            ];
            updatedNotifications = [
              {
                id: generateId("notif"),
                kind: "waitlist",
                eventId: reg.eventId,
                title,
                message,
                createdAt: new Date().toISOString(),
              },
              ...updatedNotifications,
            ];
          }
        }

        return {
          ...prev,
          registrations: updatedRegs,
          announcements: updatedAnnouncements,
          notifications: updatedNotifications,
        };
      });

      return {
        ok: true,
        message: promotedName
          ? `Registration cancelled. ${promotedName} was auto-promoted from the waitlist.`
          : "Registration cancelled.",
      };
    },
    [commit]
  );

  const restoreRegistration = useCallback(
    (registrationId: string): ActionResult => {
      const reg = state.registrations.find((r) => r.id === registrationId);
      if (!reg) return { ok: false, message: "Registration not found." };
      const evt = state.events.find((e) => e.id === reg.eventId);
      const confirmedCount = getActiveConfirmedCount(
        state.registrations,
        reg.eventId
      );
      const nextStatus =
        evt && confirmedCount >= evt.capacity ? "waitlisted" : "confirmed";

      commit((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.id === registrationId
            ? { ...r, status: nextStatus, checkedInAt: undefined }
            : r
        ),
      }));

      return {
        ok: true,
        message:
          nextStatus === "waitlisted"
            ? `Restored ${reg.participantName} to Waitlist (event is at capacity).`
            : `Restored ${reg.participantName} to Confirmed!`,
      };
    },
    [commit, state.events, state.registrations]
  );

  const toggleCheckIn = useCallback(
    (registrationId: string): ActionResult => {
      const match = state.registrations.find((r) => r.id === registrationId);
      if (!match) {
        return { ok: false, message: "Registration not found." };
      }
      if (match.status === "cancelled") {
        return {
          ok: false,
          message: "Cancelled registrations cannot be checked in.",
        };
      }
      if (match.status === "waitlisted") {
        return {
          ok: false,
          message: `${match.participantName} is on the waitlist. Promote them first.`,
        };
      }

      if (match.status === "checked_in") {
        commit((prev) => ({
          ...prev,
          registrations: prev.registrations.map((r) =>
            r.id === match.id
              ? { ...r, status: "confirmed" as const, checkedInAt: undefined }
              : r
          ),
        }));
        return {
          ok: true,
          message: `Unchecked ${match.participantName} (${match.ticketCode}) back to Confirmed.`,
        };
      }

      const checkedInAt = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.id === match.id
            ? { ...r, status: "checked_in" as const, checkedInAt }
            : r
        ),
      }));
      return {
        ok: true,
        message: `Checked in ${match.participantName} (${match.ticketCode})!`,
      };
    },
    [commit, state.registrations]
  );

  const checkInByIdOrCode = useCallback(
    (idOrCode: string): ActionResult => {
      const normalized = idOrCode.trim().toUpperCase();
      const match = state.registrations.find(
        (r) => r.id === idOrCode || r.ticketCode.toUpperCase() === normalized
      );
      if (!match) {
        return { ok: false, message: `No ticket found matching "${idOrCode}".` };
      }
      if (match.status === "cancelled") {
        return { ok: false, message: `Ticket ${match.ticketCode} is cancelled.` };
      }
      if (match.status === "waitlisted") {
        return {
          ok: false,
          message: `${match.participantName} is currently on the waitlist. Promote them first.`,
        };
      }
      if (match.status === "checked_in") {
        return {
          ok: true,
          message: `${match.participantName} (${match.ticketCode}) is already checked in.`,
          registration: match,
        };
      }

      const checkedInAt = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.id === match.id
            ? { ...r, status: "checked_in" as const, checkedInAt }
            : r
        ),
      }));

      return {
        ok: true,
        message: `Checked in ${match.participantName} (${match.ticketCode})!`,
        registration: { ...match, status: "checked_in", checkedInAt },
      };
    },
    [commit, state.registrations]
  );

  const promoteWaitlisted = useCallback(
    (registrationId: string): ActionResult => {
      const reg = state.registrations.find((r) => r.id === registrationId);
      if (!reg) return { ok: false, message: "Registration not found." };

      commit((prev) => ({
        ...prev,
        registrations: prev.registrations.map((r) =>
          r.id === registrationId ? { ...r, status: "confirmed" as const } : r
        ),
      }));

      return {
        ok: true,
        message: `${reg.participantName} promoted to Confirmed!`,
      };
    },
    [commit, state.registrations]
  );

  const saveEvent = useCallback(
    (
      eventData: Omit<EventItem, "id" | "createdAt"> & { id?: string }
    ): EventItem => {
      const isEdit = Boolean(eventData.id);
      const saved: EventItem = {
        ...eventData,
        id: eventData.id ?? generateId("evt"),
        createdAt: isEdit
          ? state.events.find((e) => e.id === eventData.id)?.createdAt ??
            new Date().toISOString()
          : new Date().toISOString(),
      };

      commit((prev) => {
        const shouldNotifyNew =
          !isEdit && saved.status === "published";
        const nextNotifs: NotificationItem[] = shouldNotifyNew
          ? [
              {
                id: generateId("notif"),
                kind: "new_event",
                eventId: saved.id,
                category: saved.category,
                title: `New ${saved.category} Published`,
                message: `${saved.title} (${saved.date}) is now live — ${saved.capacity} seats available.`,
                createdAt: new Date().toISOString(),
              },
              ...prev.notifications,
            ]
          : prev.notifications;

        return {
          ...prev,
          events: isEdit
            ? prev.events.map((e) => (e.id === saved.id ? saved : e))
            : [saved, ...prev.events],
          notifications: nextNotifs,
        };
      });

      return saved;
    },
    [commit, state.events]
  );

  const toggleEventStatus = useCallback(
    (eventId: string, status: EventItem["status"]) => {
      commit((prev) => {
        const target = prev.events.find((e) => e.id === eventId);
        const becamePublished =
          target && target.status !== "published" && status === "published";

        const nextNotifs: NotificationItem[] =
          becamePublished && target
            ? [
                {
                  id: generateId("notif"),
                  kind: "new_event",
                  eventId: target.id,
                  category: target.category,
                  title: `New ${target.category} Open`,
                  message: `${target.title} has been published and is open for registration.`,
                  createdAt: new Date().toISOString(),
                },
                ...prev.notifications,
              ]
            : prev.notifications;

        return {
          ...prev,
          events: prev.events.map((e) =>
            e.id === eventId ? { ...e, status } : e
          ),
          notifications: nextNotifs,
        };
      });
    },
    [commit]
  );

  const deleteEvent = useCallback(
    (eventId: string) => {
      commit((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== eventId),
        registrations: prev.registrations.filter((r) => r.eventId !== eventId),
        announcements: prev.announcements.filter((a) => a.eventId !== eventId),
        notifications: prev.notifications.filter((n) => n.eventId !== eventId),
        followedEventIds: prev.followedEventIds.filter((id) => id !== eventId),
      }));
    },
    [commit]
  );

  const postAnnouncement = useCallback(
    (payload: {
      eventId: string;
      title: string;
      message: string;
      priority: AnnouncementPriority;
      author: string;
    }): Announcement => {
      const ann: Announcement = {
        id: generateId("ann"),
        eventId: payload.eventId,
        title: payload.title.trim(),
        message: payload.message.trim(),
        priority: payload.priority,
        author: payload.author.trim() || "Organiser Team",
        createdAt: new Date().toISOString(),
      };
      const evt = state.events.find((e) => e.id === payload.eventId);

      commit((prev) => ({
        ...prev,
        announcements: [ann, ...prev.announcements],
        notifications: [
          {
            id: generateId("notif"),
            kind: "announcement",
            eventId: payload.eventId,
            category: evt?.category,
            title: evt ? `${evt.title}: ${ann.title}` : ann.title,
            message: ann.message,
            createdAt: ann.createdAt,
          },
          ...prev.notifications,
        ],
      }));
      return ann;
    },
    [commit, state.events]
  );

  const resetDemoData = useCallback(() => {
    commit((prev) => ({
      ...INITIAL_STATE,
      appearance: prev.appearance,
    }));
  }, [commit]);

  return {
    state,
    hydrated,
    setAppearance,
    setActiveParticipantEmail,
    loginWithAccount,
    createAccount,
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
  };
}
