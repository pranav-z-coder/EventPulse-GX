export type EventCategory =
  | "Hackathon"
  | "Workshop"
  | "Conference"
  | "Community"
  | "Career";

export type EventMode = "In-Person" | "Hybrid" | "Virtual";

export type EventPublishStatus = "published" | "draft" | "completed";

export type RegistrationStatus =
  | "confirmed"
  | "waitlisted"
  | "checked_in"
  | "cancelled";

export type AnnouncementPriority = "info" | "schedule" | "venue" | "urgent";

export type GxThemeId = "gx-classic" | "ultraviolet" | "sub-zero" | "frutti";
export type BrightnessMode = "dark" | "light";

export interface AppearanceSettings {
  theme: GxThemeId;
  mode: BrightnessMode;
  gxGrid: boolean;
}

export interface AgendaItem {
  id: string;
  time: string;
  title: string;
  speaker?: string;
}

export interface Speaker {
  id: string;
  name: string;
  role: string;
}

export type CustomFieldType = "text" | "number" | "url" | "select";

export interface CustomRegistrationField {
  id: string;
  label: string;
  type: CustomFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface EventItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: EventCategory;
  mode: EventMode;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  venue: string;
  capacity: number;
  status: EventPublishStatus;
  organiserName: string;
  organiserContact?: string;
  coverTheme: "indigo" | "emerald" | "amber" | "rose" | "cyan" | "slate";
  tags: string[];
  prerequisites?: string;
  highlights?: string;
  speakers: Speaker[];
  agenda: AgendaItem[];
  customFields?: CustomRegistrationField[];
  createdAt: string;
}

export interface Registration {
  id: string;
  ticketCode: string;
  eventId: string;
  participantName: string;
  participantEmail: string;
  affiliation: string;
  notes?: string;
  customResponses?: Record<string, string>;
  status: RegistrationStatus;
  registeredAt: string;
  checkedInAt?: string;
}

export interface Announcement {
  id: string;
  eventId: string;
  title: string;
  message: string;
  priority: AnnouncementPriority;
  createdAt: string;
  author: string;
}

export type NotificationKind =
  | "general"
  | "announcement"
  | "new_event"
  | "waitlist";

export interface NotificationItem {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  eventId?: string;
  category?: EventCategory;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  affiliation: string;
  password: string;
  createdAt: string;
}

export interface EventPulseState {
  events: EventItem[];
  registrations: Registration[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  seenNotificationIds: string[];
  followedEventIds: string[];
  followedCategories: EventCategory[];
  accounts: UserAccount[];
  currentUser: UserAccount | null;
  activeParticipantEmail: string;
  appearance: AppearanceSettings;
}
