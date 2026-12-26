"use client";

import { playChime } from "@/lib/audio";
import { ChimePreset, DEFAULT_SETTINGS, PomoSettings } from "@/lib/types";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { usePomo } from "@/components/pomo-provider";
import { Minus, Plus, X } from "lucide-react";

const CHIME_OPTIONS: { id: ChimePreset; label: string }[] = [
  { id: "bell", label: "Bell" },
  { id: "wood", label: "Woodblock" },
  { id: "gong", label: "Soft gong" },
];

const STEPPER_CONFIG: {
  key: "focusMinutes" | "shortMinutes" | "longMinutes";
  label: string;
  mobileSub: string;
  delta: number;
  min: number;
  max: number;
}[] = [
  {
    key: "focusMinutes",
    label: "Focus",
    mobileSub: "Deep work block",
    delta: 5,
    min: 5,
    max: 60,
  },
  {
    key: "shortMinutes",
    label: "Short break",
    mobileSub: "Quick pause",
    delta: 1,
    min: 1,
    max: 30,
  },
  {
    key: "longMinutes",
    label: "Long break",
    mobileSub: "After 4 intervals",
    delta: 5,
    min: 5,
    max: 45,
  },
];

function TactileSwitch({
  checked,
  onToggle,
  ariaLabel,
}: {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`neu-inset w-12 h-7 rounded-full p-1 flex items-center shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
        checked
          ? "bg-light-primary justify-end"
          : "bg-light-surface-container-high justify-start"
      }`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className="neu-extruded-sm bg-light-surface w-5 h-5 rounded-full block"
      />
    </button>
  );
}

export function SettingsModal() {
  const { settingsOpen, closeSettings, settings, saveSettings } = usePomo();

  return (
    <AnimatePresence>
      {settingsOpen && (
        <SettingsModalDialog
          key="settings-dialog"
          initialSettings={settings}
          onClose={closeSettings}
          onSave={saveSettings}
        />
      )}
    </AnimatePresence>
  );
}

function SettingsModalDialog({
  initialSettings,
  onClose,
  onSave,
}: {
  initialSettings: PomoSettings;
  onClose: () => void;
  onSave: (next: PomoSettings) => void;
}) {
  const [draft, setDraft] = useState<PomoSettings>(initialSettings);
  const [savedFlash, setSavedFlash] = useState(false);

  // Lock background scroll while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const adjust = (
    key: "focusMinutes" | "shortMinutes" | "longMinutes",
    delta: number,
    min: number,
    max: number,
  ) => {
    setDraft((prev) => ({
      ...prev,
      [key]: Math.min(max, Math.max(min, prev[key] + delta)),
    }));
  };

  const handleSelectChime = (preset: ChimePreset) => {
    setDraft((prev) => ({ ...prev, chimeSound: preset }));
    playChime(preset);
  };

  const handleReset = () => {
    setDraft((prev) => ({
      ...prev,
      focusMinutes: DEFAULT_SETTINGS.focusMinutes,
      shortMinutes: DEFAULT_SETTINGS.shortMinutes,
      longMinutes: DEFAULT_SETTINGS.longMinutes,
    }));
  };

  const handleSave = () => {
    onSave(draft);
    setSavedFlash(true);
    window.setTimeout(() => {
      onClose();
    }, 380);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-light-surface-dim/75 backdrop-blur-[2px]"
      />

      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        className="relative z-10 neu-modal bg-light-surface rounded-[32px] p-6 sm:p-8 w-full max-w-lg flex flex-col gap-6 sm:gap-8 max-h-[92vh] overflow-y-auto"
      >
        <header className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="settings-modal-title"
              className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface"
            >
              Settings &amp; preferences
            </h2>
            <p className="hidden sm:block font-body text-body-md text-light-on-surface-variant">
              Customize interval durations, transitions, and completion chime.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="neu-extruded-btn bg-light-surface text-light-on-surface-variant hover:text-light-on-surface w-10 h-10 sm:w-11 sm:h-11 rounded-full inline-flex items-center justify-center shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-2">
          <h3 className="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">
            Interval lengths
          </h3>

          <div className="neu-inset bg-light-surface-container-low rounded-[24px] p-4 sm:p-6 flex flex-col sm:grid sm:grid-cols-3 gap-4">
            {STEPPER_CONFIG.map((item) => {
              const val = draft[item.key];
              return (
                <div
                  key={item.key}
                  className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-2"
                >
                  <div className="flex flex-col sm:items-center">
                    <span className="font-title text-title-md sm:font-label sm:text-label-lg text-light-on-surface whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className="sm:hidden font-body text-body-md text-light-on-surface-variant">
                      {item.mobileSub}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        adjust(item.key, -item.delta, item.min, item.max)
                      }
                      disabled={val <= item.min}
                      aria-label={`Decrease ${item.label.toLowerCase()} minutes`}
                      className="neu-extruded-sm-btn bg-light-surface text-light-on-surface w-9 h-9 sm:w-8 sm:h-8 rounded-full inline-flex items-center justify-center shrink-0 active:scale-95 disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <span className="font-display text-title-md sm:text-title-lg text-light-on-surface tabular-nums w-16 text-center whitespace-nowrap">
                      {val} min
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        adjust(item.key, item.delta, item.min, item.max)
                      }
                      disabled={val >= item.max}
                      aria-label={`Increase ${item.label.toLowerCase()} minutes`}
                      className="neu-extruded-sm-btn bg-light-surface text-light-on-surface w-9 h-9 sm:w-8 sm:h-8 rounded-full inline-flex items-center justify-center shrink-0 active:scale-95 disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">
            Flow &amp; sound
          </h3>

          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-body text-body-lg sm:font-title sm:text-title-md text-light-on-surface">
                Auto-start breaks
              </span>
              <span className="hidden sm:block font-body text-body-md text-light-on-surface-variant">
                Begin short or long break as soon as focus ends
              </span>
            </div>
            <TactileSwitch
              checked={draft.autoStartBreaks}
              onToggle={() =>
                setDraft((p) => ({
                  ...p,
                  autoStartBreaks: !p.autoStartBreaks,
                }))
              }
              ariaLabel="Auto-start breaks"
            />
          </div>

          <div className="hidden sm:flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-title text-title-md text-light-on-surface">
                Auto-start focus
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                Start the next focus block automatically after a break
              </span>
            </div>
            <TactileSwitch
              checked={draft.autoStartFocus}
              onToggle={() =>
                setDraft((p) => ({
                  ...p,
                  autoStartFocus: !p.autoStartFocus,
                }))
              }
              ariaLabel="Auto-start focus"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-body text-body-lg sm:font-title sm:text-title-md text-light-on-surface">
                Completion chime
              </span>
              <span className="hidden sm:block font-body text-body-md text-light-on-surface-variant">
                Play a gentle tone when an interval finishes
              </span>
            </div>
            <TactileSwitch
              checked={draft.chimeEnabled}
              onToggle={() =>
                setDraft((p) => ({
                  ...p,
                  chimeEnabled: !p.chimeEnabled,
                }))
              }
              ariaLabel="Completion chime"
            />
          </div>

          <div className="w-full pt-1">
            <div
              role="tablist"
              aria-label="Chime sound"
              className="neu-inset bg-light-surface-container-low rounded-full p-1 grid grid-cols-3 gap-1"
            >
              {CHIME_OPTIONS.map((opt) => {
                const isSelected = draft.chimeSound === opt.id;
                return (
                  <button
                    key={opt.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleSelectChime(opt.id)}
                    className={`relative rounded-full py-1.5 sm:py-2 px-2 sm:px-4 font-label text-label-md sm:text-label-lg whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isSelected
                        ? "text-light-primary"
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="chime-preset-pill"
                        transition={{
                          type: "spring",
                          stiffness: 480,
                          damping: 36,
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full neu-extruded-sm bg-light-surface"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-4 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="neu-extruded-btn bg-light-surface text-light-on-surface rounded-full h-12 px-4 sm:px-6 font-label text-label-lg inline-flex items-center justify-center whitespace-nowrap active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="sm:hidden">Reset</span>
            <span className="hidden sm:inline">Reset defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="neu-primary bg-light-primary text-light-on-primary rounded-full h-12 px-4 sm:px-8 font-label text-label-lg inline-flex items-center justify-center whitespace-nowrap active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
          >
            <span className="sm:hidden">
              {savedFlash ? "Saved" : "Save changes"}
            </span>
            <span className="hidden sm:inline">
              {savedFlash ? "Saved" : "Save preferences"}
            </span>
          </button>
        </footer>
      </motion.section>
    </div>
  );
}
