"use client";

import {
  Grid,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
} from "lucide-react";
import { AppearanceSettings, BrightnessMode, GxThemeId } from "@/types/event";
import { GX_THEMES } from "@/lib/utils";

interface SettingsPanelProps {
  appearance: AppearanceSettings;
  onUpdateAppearance: (patch: Partial<AppearanceSettings>) => void;
  onResetDemo: () => void;
  onToast: (msg: string, ok?: boolean) => void;
}

const THEME_LIST = Object.values(GX_THEMES);

export function SettingsPanel({
  appearance,
  onUpdateAppearance,
  onResetDemo,
  onToast,
}: SettingsPanelProps) {
  const selectTheme = (theme: GxThemeId) => {
    onUpdateAppearance({ theme });
    onToast(`Applied "${GX_THEMES[theme].name}" theme!`);
  };

  const selectMode = (mode: BrightnessMode) => {
    onUpdateAppearance({ mode });
    onToast(`Switched to ${mode === "dark" ? "Dark" : "Light"} mode`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Opera GX Settings Header */}
      <div className="gx-card relative overflow-hidden rounded-2xl p-6">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, transparent, var(--gx-accent), transparent)",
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
              <Sliders className="h-3.5 w-3.5" />
              GX Control & Appearance
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-widest uppercase">
              Settings
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--gx-muted)" }}>
              Customize your neon theme combo, brightness mode, and cyber grid
              backdrop.
            </p>
          </div>
          <div
            className="flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-surface-2)",
            }}
          >
            <Sparkles className="h-4 w-4" style={{ color: "var(--gx-accent)" }} />
            <span>Auto-saved to browser</span>
          </div>
        </div>
      </div>

      {/* THEMES SECTION (Opera GX style) */}
      <section className="gx-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--gx-muted)" }}>
            <Palette className="h-4 w-4" style={{ color: "var(--gx-accent)" }} />
            Themes
          </h2>
          <span className="text-xs" style={{ color: "var(--gx-muted)" }}>
            Select a neon combo preset
          </span>
        </div>

        {/* 4 Opera GX Theme Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {THEME_LIST.map((t) => {
            const active = appearance.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTheme(t.id)}
                className={`group relative flex flex-col overflow-hidden rounded-xl border p-3.5 text-left transition ${
                  active ? "gx-neon-ring" : "hover:border-slate-500/60"
                }`}
                style={{
                  backgroundColor: "var(--gx-bg-elevated)",
                  borderColor: active ? t.accent : "var(--gx-border)",
                }}
              >
                {/* Mini Opera GX Window Mockup */}
                <div
                  className="relative h-24 w-full overflow-hidden rounded-lg border bg-[#0b0b12] p-2.5"
                  style={{
                    borderColor: active ? t.accent : "#252536",
                    boxShadow: active ? `inset 0 0 24px -10px ${t.glow}` : undefined,
                  }}
                >
                  {/* Top Neon Edge */}
                  <div
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{ backgroundColor: t.accent }}
                  />
                  {/* Left Sidebar Squares like Opera GX screenshot */}
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex flex-col gap-1.5">
                      <span
                        className="h-2 w-2 rounded-[2px]"
                        style={{ backgroundColor: t.accent }}
                      />
                      <span
                        className="h-2 w-2 rounded-[2px] opacity-75"
                        style={{ backgroundColor: t.accent }}
                      />
                      <span
                        className="h-2 w-2 rounded-[2px] opacity-50"
                        style={{ backgroundColor: t.accent }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-1.5 w-8 rounded-full opacity-70"
                        style={{ backgroundColor: t.accent }}
                      />
                      <span className="h-1.5 w-4 rounded-full bg-white/15" />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold">{t.name}</div>
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--gx-muted)" }}
                    >
                      {t.subtitle}
                    </div>
                  </div>
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded-full border"
                    style={{
                      borderColor: active ? t.accent : "var(--gx-border)",
                    }}
                  >
                    {active && (
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: t.accent }}
                      />
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Light / Dark Segmented Bar */}
        <div className="pt-2">
          <div
            className="mb-2 text-xs font-bold uppercase tracking-widest"
            style={{ color: "var(--gx-muted)" }}
          >
            Appearance Mode
          </div>
          <div
            className="grid grid-cols-2 overflow-hidden rounded-xl border p-1"
            style={{
              borderColor: "var(--gx-border)",
              backgroundColor: "var(--gx-bg)",
            }}
          >
            <button
              type="button"
              onClick={() => selectMode("light")}
              className="flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition"
              style={
                appearance.mode === "light"
                  ? {
                      backgroundColor: "var(--gx-accent)",
                      color: "#ffffff",
                      boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                    }
                  : { color: "var(--gx-muted)" }
              }
            >
              <Sun className="h-4 w-4" />
              Light
            </button>
            <button
              type="button"
              onClick={() => selectMode("dark")}
              className="flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition"
              style={
                appearance.mode === "dark"
                  ? {
                      backgroundColor: "var(--gx-accent)",
                      color: "#ffffff",
                      boxShadow: "0 0 16px -4px var(--gx-accent-glow)",
                    }
                  : { color: "var(--gx-muted)" }
              }
            >
              <Moon className="h-4 w-4" />
              Dark
            </button>
          </div>
        </div>
      </section>

      {/* WALLPAPER / SHADED GRID SECTION */}
      <section className="gx-card rounded-2xl p-6 space-y-4">
        <h2
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--gx-muted)" }}
        >
          <Grid className="h-4 w-4" style={{ color: "var(--gx-accent)" }} />
          Wallpapers & Shaders
        </h2>

        <div
          className="flex items-center justify-between rounded-xl border p-4"
          style={{
            borderColor: "var(--gx-border)",
            backgroundColor: "var(--gx-bg-elevated)",
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{
                backgroundColor: "var(--gx-accent-soft)",
                color: "var(--gx-accent)",
              }}
            >
              <Monitor className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold">GX Cyber Grid & Neon Glow</div>
              <div className="text-xs" style={{ color: "var(--gx-muted)" }}>
                Shaded perspective grid with ambient accent lighting
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateAppearance({ gxGrid: !appearance.gxGrid })
            }
            className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition"
            style={{
              borderColor: appearance.gxGrid
                ? "var(--gx-accent)"
                : "var(--gx-border)",
              backgroundColor: appearance.gxGrid
                ? "var(--gx-accent)"
                : "var(--gx-surface-2)",
            }}
            aria-label="Toggle GX Cyber Grid"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                appearance.gxGrid ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </section>

      {/* DATA & DEMO CONTROLS */}
      <section className="gx-card rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold">Demo Workspace Reset</h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--gx-muted)" }}>
              Restore initial upcoming & past events, sample registrations, and
              announcements (keeps your selected GX theme).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetDemo();
              onToast("Demo events & registrations restored.");
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition hover:opacity-90"
            style={{
              borderColor: "var(--gx-accent)",
              color: "var(--gx-accent)",
              backgroundColor: "var(--gx-accent-soft)",
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </button>
        </div>
      </section>
    </div>
  );
}
