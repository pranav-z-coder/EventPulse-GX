"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import {
  AgendaItem,
  CustomFieldType,
  CustomRegistrationField,
  EventCategory,
  EventItem,
  EventMode,
  EventPublishStatus,
  Speaker,
} from "@/types/event";
import { generateId } from "@/lib/utils";

interface EventFormModalProps {
  initialEvent?: EventItem | null;
  onClose: () => void;
  onSave: (
    eventData: Omit<EventItem, "id" | "createdAt"> & { id?: string }
  ) => void;
}

const CATEGORIES: EventCategory[] = [
  "Hackathon",
  "Workshop",
  "Conference",
  "Community",
  "Career",
];
const MODES: EventMode[] = ["In-Person", "Hybrid", "Virtual"];
const THEMES: EventItem["coverTheme"][] = [
  "rose",
  "indigo",
  "emerald",
  "amber",
  "cyan",
  "slate",
];

export function EventFormModal({
  initialEvent,
  onClose,
  onSave,
}: EventFormModalProps) {
  const [title, setTitle] = useState(initialEvent?.title ?? "");
  const [tagline, setTagline] = useState(initialEvent?.tagline ?? "");
  const [description, setDescription] = useState(
    initialEvent?.description ?? ""
  );
  const [category, setCategory] = useState<EventCategory>(
    initialEvent?.category ?? "Workshop"
  );
  const [mode, setMode] = useState<EventMode>(
    initialEvent?.mode ?? "In-Person"
  );
  const [date, setDate] = useState(initialEvent?.date ?? "2026-12-24");
  const [startTime, setStartTime] = useState(
    initialEvent?.startTime ?? "10:00"
  );
  const [endTime, setEndTime] = useState(initialEvent?.endTime ?? "13:00");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [capacity, setCapacity] = useState(initialEvent?.capacity ?? 50);
  const [organiserName, setOrganiserName] = useState(
    initialEvent?.organiserName ?? "AWS Cloud Club"
  );
  const [organiserContact, setOrganiserContact] = useState(
    initialEvent?.organiserContact ?? "cloudclub@campus.edu"
  );
  const [status, setStatus] = useState<EventPublishStatus>(
    initialEvent?.status ?? "published"
  );
  const [coverTheme, setCoverTheme] = useState<EventItem["coverTheme"]>(
    initialEvent?.coverTheme ?? "rose"
  );
  const [tagsRaw, setTagsRaw] = useState(
    initialEvent?.tags.join(", ") ?? "Cloud, Tech, Hands-On"
  );
  const [prerequisites, setPrerequisites] = useState(
    initialEvent?.prerequisites ?? ""
  );
  const [highlights, setHighlights] = useState(
    initialEvent?.highlights ?? ""
  );
  const [speakers, setSpeakers] = useState<Speaker[]>(
    initialEvent?.speakers ?? [{ id: generateId("sp"), name: "", role: "" }]
  );
  const [agenda, setAgenda] = useState<AgendaItem[]>(
    initialEvent?.agenda ?? [
      { id: generateId("ag"), time: "10:00 – 10:30", title: "Welcome & Check-In" },
    ]
  );
  const [customFields, setCustomFields] = useState<
    Array<
      Omit<CustomRegistrationField, "options"> & { optionsRaw: string }
    >
  >(
    initialEvent?.customFields?.map((cf) => ({
      ...cf,
      optionsRaw: cf.options?.join(", ") ?? "",
    })) ?? []
  );

  const inputStyle = {
    borderColor: "var(--gx-border)",
    backgroundColor: "var(--gx-input-bg)",
    color: "var(--gx-text)",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !venue.trim()) return;

    onSave({
      id: initialEvent?.id,
      title: title.trim(),
      tagline: tagline.trim() || "Join us for an interactive live session.",
      description:
        description.trim() || "Full event details and hands-on sessions.",
      category,
      mode,
      date,
      startTime,
      endTime,
      venue: venue.trim(),
      capacity: Math.max(1, Number(capacity) || 1),
      status,
      organiserName: organiserName.trim() || "Organiser Team",
      organiserContact: organiserContact.trim() || undefined,
      coverTheme,
      tags: tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      prerequisites: prerequisites.trim() || undefined,
      highlights: highlights.trim() || undefined,
      speakers: speakers.filter((s) => s.name.trim()),
      agenda: agenda.filter((a) => a.title.trim()),
      customFields: customFields
        .filter((cf) => cf.label.trim())
        .map((cf) => ({
          id: cf.id,
          label: cf.label.trim(),
          type: cf.type,
          required: cf.required,
          placeholder: cf.placeholder?.trim() || undefined,
          options:
            cf.type === "select"
              ? cf.optionsRaw
                  .split(",")
                  .map((o) => o.trim())
                  .filter(Boolean)
              : undefined,
        })),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4">
      <div
        className="gx-card flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl"
        style={{ borderColor: "var(--gx-accent)" }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: "var(--gx-border)" }}
        >
          <div>
            <h2 className="text-lg font-extrabold">
              {initialEvent ? "Edit Event" : "Create & Publish New Event"}
            </h2>
            <p className="text-xs" style={{ color: "var(--gx-muted)" }}>
              Configure schedule, venue, seat capacity, speakers, and status.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 transition hover:opacity-80"
            style={{ color: "var(--gx-muted)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Event Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Serverless Architecture Bootcamp"
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Short Tagline
              </label>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="One-line summary for participants"
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Format / Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as EventMode)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              >
                {MODES.map((m) => (
                  <option key={m} value={m} className="bg-slate-900 text-white">
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Venue / Stream Link *
              </label>
              <input
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Auditorium B / Zoom Link"
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                  Seat Capacity *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as EventPublishStatus)
                  }
                  className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                  style={inputStyle}
                >
                  <option value="published" className="bg-slate-900 text-white">
                    Published
                  </option>
                  <option value="draft" className="bg-slate-900 text-white">
                    Draft
                  </option>
                  <option value="completed" className="bg-slate-900 text-white">
                    Completed / Past
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Organiser / Host
              </label>
              <input
                value={organiserName}
                onChange={(e) => setOrganiserName(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Organiser Contact Email
              </label>
              <input
                value={organiserContact}
                onChange={(e) => setOrganiserContact(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Card Banner Shade
              </label>
              <div className="flex items-center gap-2 pt-1">
                {THEMES.map((t) => {
                  const colors: Record<EventItem["coverTheme"], string> = {
                    rose: "bg-[#fa1e4e]",
                    indigo: "bg-indigo-600",
                    emerald: "bg-emerald-600",
                    amber: "bg-amber-500",
                    cyan: "bg-cyan-500",
                    slate: "bg-zinc-700",
                  };
                  return (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setCoverTheme(t)}
                      className={`h-7 w-7 rounded-full ${colors[t]} transition ${
                        coverTheme === t
                          ? "ring-2 ring-white ring-offset-2 ring-offset-black"
                          : "opacity-70 hover:opacity-100"
                      }`}
                      title={t}
                    />
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Full Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what participants will learn, build, or experience..."
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Tags (comma-separated)
              </label>
              <input
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Prerequisites (Optional)
              </label>
              <input
                value={prerequisites}
                onChange={(e) => setPrerequisites(e.target.value)}
                placeholder="Laptop, basic Git, etc."
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold" style={{ color: "var(--gx-muted)" }}>
                Highlights / Recap Summary (Shown when Completed / Past)
              </label>
              <input
                value={highlights}
                onChange={(e) => setHighlights(e.target.value)}
                placeholder="e.g. 50 attendees checked in · Slides & repo archived"
                className="w-full rounded-xl border px-3.5 py-2 text-sm outline-none"
                style={inputStyle}
              />
            </div>
          </div>

          {/* Speakers */}
          <div
            className="rounded-xl border p-4"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-bg-elevated)",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--gx-muted)" }}
              >
                Speakers / Mentors
              </span>
              <button
                type="button"
                onClick={() =>
                  setSpeakers((prev) => [
                    ...prev,
                    { id: generateId("sp"), name: "", role: "" },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-bold"
                style={{ color: "var(--gx-accent)" }}
              >
                <Plus className="h-3.5 w-3.5" /> Add Speaker
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {speakers.map((sp, idx) => (
                <div key={sp.id} className="flex gap-2">
                  <input
                    value={sp.name}
                    onChange={(e) =>
                      setSpeakers((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Speaker name"
                    className="flex-1 rounded-xl border px-3 py-1.5 text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    value={sp.role}
                    onChange={(e) =>
                      setSpeakers((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, role: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Role / Title"
                    className="flex-1 rounded-xl border px-3 py-1.5 text-xs outline-none"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSpeakers((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Agenda */}
          <div
            className="rounded-xl border p-4"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-bg-elevated)",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--gx-muted)" }}
              >
                Event Schedule / Agenda
              </span>
              <button
                type="button"
                onClick={() =>
                  setAgenda((prev) => [
                    ...prev,
                    { id: generateId("ag"), time: "", title: "" },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-bold"
                style={{ color: "var(--gx-accent)" }}
              >
                <Plus className="h-3.5 w-3.5" /> Add Slot
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {agenda.map((ag, idx) => (
                <div key={ag.id} className="flex gap-2">
                  <input
                    value={ag.time}
                    onChange={(e) =>
                      setAgenda((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, time: e.target.value } : item
                        )
                      )
                    }
                    placeholder="10:30 – 11:30"
                    className="w-36 rounded-xl border px-3 py-1.5 font-mono text-xs outline-none"
                    style={inputStyle}
                  />
                  <input
                    value={ag.title}
                    onChange={(e) =>
                      setAgenda((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Session title"
                    className="flex-1 rounded-xl border px-3 py-1.5 text-xs outline-none"
                    style={inputStyle}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAgenda((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Registration Fields Builder */}
          <div
            className="rounded-xl border p-4"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-bg-elevated)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Custom Registration Fields
                </span>
                <p
                  className="text-[11px]"
                  style={{ color: "var(--gx-muted)" }}
                >
                  Add extra required or optional details participants must enter
                  for this event (e.g. GitHub URL, T-Shirt Size, Team Name).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCustomFields((prev) => [
                    ...prev,
                    {
                      id: generateId("cf"),
                      label: "",
                      type: "text",
                      required: true,
                      placeholder: "",
                      optionsRaw: "",
                    },
                  ])
                }
                className="inline-flex shrink-0 items-center gap-1 text-xs font-bold"
                style={{ color: "var(--gx-accent)" }}
              >
                <Plus className="h-3.5 w-3.5" /> Add Field
              </button>
            </div>

            {customFields.length > 0 && (
              <div className="mt-3 space-y-2.5">
                {customFields.map((cf, idx) => (
                  <div
                    key={cf.id}
                    className="space-y-2 rounded-xl border p-3"
                    style={{
                      borderColor: "var(--gx-border)",
                      backgroundColor: "var(--gx-surface)",
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        value={cf.label}
                        onChange={(e) =>
                          setCustomFields((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, label: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Field label (e.g. GitHub URL, T-Shirt Size)"
                        className="min-w-[180px] flex-1 rounded-xl border px-3 py-1.5 text-xs outline-none"
                        style={inputStyle}
                      />
                      <select
                        value={cf.type}
                        onChange={(e) =>
                          setCustomFields((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    type: e.target.value as CustomFieldType,
                                  }
                                : item
                            )
                          )
                        }
                        className="rounded-xl border px-2.5 py-1.5 text-xs outline-none"
                        style={inputStyle}
                      >
                        <option value="text" className="bg-slate-900 text-white">
                          Text
                        </option>
                        <option value="url" className="bg-slate-900 text-white">
                          URL / Link
                        </option>
                        <option value="number" className="bg-slate-900 text-white">
                          Number
                        </option>
                        <option value="select" className="bg-slate-900 text-white">
                          Dropdown
                        </option>
                      </select>

                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold" style={{ borderColor: "var(--gx-border)" }}>
                        <input
                          type="checkbox"
                          checked={cf.required}
                          onChange={(e) =>
                            setCustomFields((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, required: e.target.checked }
                                  : item
                              )
                            )
                          }
                        />
                        Required
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          setCustomFields((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {cf.type === "select" ? (
                      <input
                        value={cf.optionsRaw}
                        onChange={(e) =>
                          setCustomFields((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, optionsRaw: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Dropdown options (comma-separated, e.g. S, M, L, XL)"
                        className="w-full rounded-xl border px-3 py-1.5 text-xs outline-none"
                        style={inputStyle}
                      />
                    ) : (
                      <input
                        value={cf.placeholder ?? ""}
                        onChange={(e) =>
                          setCustomFields((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, placeholder: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="Optional placeholder hint for participants..."
                        className="w-full rounded-xl border px-3 py-1.5 text-xs outline-none"
                        style={inputStyle}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className="flex items-center justify-end gap-2 border-t pt-4"
            style={{ borderColor: "var(--gx-border)" }}
          >
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2 text-sm font-bold"
              style={{
                borderColor: "var(--gx-border)",
                backgroundColor: "var(--gx-surface-2)",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl px-5 py-2 text-sm font-bold text-white transition hover:opacity-90"
              style={{ backgroundColor: "var(--gx-accent)" }}
            >
              {initialEvent ? "Save Changes" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
