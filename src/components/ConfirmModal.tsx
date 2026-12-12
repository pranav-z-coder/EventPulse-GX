"use client";

import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  title,
  description,
  confirmLabel = "Yes, Confirm",
  cancelLabel = "Keep It",
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        className="gx-card relative w-full max-w-sm overflow-hidden rounded-2xl p-5"
        style={{ borderColor: danger ? "#ef4444" : "var(--gx-accent)" }}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{ backgroundColor: danger ? "#ef4444" : "var(--gx-accent)" }}
        />
        <button
          onClick={onCancel}
          aria-label="Close confirmation"
          className="absolute right-3.5 top-3.5 rounded-lg p-1.5 transition hover:opacity-80"
          style={{ color: "var(--gx-muted)" }}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: danger
                ? "rgba(239, 68, 68, 0.15)"
                : "var(--gx-accent-soft)",
              color: danger ? "#f87171" : "var(--gx-accent)",
            }}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="pr-5">
            <h3 className="text-base font-extrabold">{title}</h3>
            <p
              className="mt-1.5 text-xs leading-relaxed"
              style={{ color: "var(--gx-muted)" }}
            >
              {description}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border px-3.5 py-2 text-xs font-bold transition hover:opacity-85"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-surface-2)",
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl px-4 py-2 text-xs font-bold text-white transition hover:opacity-90"
            style={{
              backgroundColor: danger ? "#dc2626" : "var(--gx-accent)",
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
