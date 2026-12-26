"use client";

import { formatTimerSeconds, TimerMode } from "@/lib/types";
import { usePomo } from "@/components/pomo-provider";
import { motion } from "motion/react";
import { Pause, Play, RotateCcw, SkipForward, X } from "lucide-react";

const MODE_OPTIONS: { id: TimerMode; label: string }[] = [
  { id: "focus", label: "Focus" },
  { id: "short", label: "Short break" },
  { id: "long", label: "Long break" },
];

const RADIUS = 105;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function TimerView() {
  const {
    mode,
    settings,
    totalSeconds,
    remainingSeconds,
    running,
    completedPips,
    switchMode,
    toggleRunning,
    resetTimer,
    skipInterval,
    activeTask,
    clearActiveTask,
  } = usePomo();

  const isFocus = mode === "focus";
  const strokeColor = isFocus ? "#BA3E25" : "#006575";
  const progress =
    totalSeconds > 0
      ? Math.min(1, Math.max(0, 1 - remainingSeconds / totalSeconds))
      : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const modeLabel =
    mode === "focus"
      ? "Focus"
      : mode === "short"
        ? "Short break"
        : "Long break";

  const footerNote =
    mode === "focus"
      ? `${settings.focusMinutes}-minute deep work interval`
      : mode === "short"
        ? `${settings.shortMinutes}-minute restorative pause`
        : `${settings.longMinutes}-minute extended recharge`;

  const actionLabel = running
    ? "Pause"
    : isFocus
      ? "Start focus"
      : "Start break";

  return (
    <div className="flex-1 flex flex-col justify-between gap-6 md:gap-8">
      <main className="flex-1 flex items-center justify-center">
        <div className="w-full md:neu-stage md:bg-light-surface md:rounded-[32px] md:px-12 md:py-8 md:max-w-xl flex flex-col items-center gap-8">
          <div className="w-full max-w-md">
            <div
              role="tablist"
              aria-label="Timer modes"
              className="neu-inset bg-light-surface-container-low rounded-full p-1 grid grid-cols-3 gap-1"
            >
              {MODE_OPTIONS.map((opt) => {
                const isSelected = mode === opt.id;
                const activeText =
                  opt.id === "focus"
                    ? "text-light-primary"
                    : "text-light-tertiary";
                return (
                  <button
                    key={opt.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => switchMode(opt.id)}
                    className={`relative rounded-full py-2 px-2 sm:px-4 font-label text-label-md md:text-label-lg whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isSelected
                        ? activeText
                        : "text-light-on-surface-variant hover:text-light-on-surface"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="timer-mode-pill"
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

          <section
            aria-label="Focus countdown"
            className="relative flex items-center justify-center"
          >
            <div className="neu-dial-outer bg-light-surface w-72 h-72 md:w-80 md:h-80 rounded-full p-4 flex items-center justify-center">
              <div className="neu-dial-well bg-light-surface-container-low w-full h-full rounded-full relative flex items-center justify-center">
                <svg
                  className="w-full h-full -rotate-90 p-1"
                  viewBox="0 0 240 240"
                  aria-hidden="true"
                >
                  <circle
                    cx="120"
                    cy="120"
                    r={RADIUS}
                    fill="none"
                    stroke="#D8DEE6"
                    strokeWidth="11"
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r={RADIUS}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    style={{
                      transition:
                        "stroke-dashoffset 300ms cubic-bezier(0.2, 0, 0, 1), stroke 150ms ease",
                    }}
                  />
                </svg>

                {/* Raised Center Island */}
                <div className="neu-dial-center bg-light-surface w-44 h-44 md:w-56 md:h-56 rounded-full absolute flex flex-col items-center justify-center gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant uppercase tracking-wider">
                    {modeLabel}
                  </span>

                  <div
                    role="timer"
                    aria-live="off"
                    className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface tabular-nums"
                  >
                    {formatTimerSeconds(remainingSeconds)}
                  </div>

                  <div
                    className="flex items-center gap-2 pt-1"
                    aria-label={`Session ${completedPips} of 4`}
                  >
                    {[0, 1, 2, 3].map((idx) => {
                      const filled = idx < completedPips;
                      return (
                        <span
                          key={idx}
                          className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full transition-colors duration-150 ${
                            filled
                              ? isFocus
                                ? "bg-light-primary"
                                : "bg-light-tertiary"
                              : "bg-light-surface-container-highest"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            aria-label="Timer controls"
            className="flex items-center justify-center gap-6 md:gap-8 w-full"
          >
            <button
              type="button"
              onClick={resetTimer}
              aria-label="Reset timer"
              title="Reset timer"
              className="neu-extruded-btn bg-light-surface text-light-on-surface-variant hover:text-light-on-surface w-12 h-12 rounded-full inline-flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleRunning}
              className={`neu-primary rounded-full px-8 h-12 font-label text-label-lg inline-flex items-center justify-center gap-2 min-w-41 md:min-w-45 whitespace-nowrap active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface ${
                isFocus
                  ? "bg-light-primary text-light-on-primary focus-visible:ring-light-primary"
                  : "neu-tertiary bg-light-tertiary text-light-on-tertiary focus-visible:ring-light-tertiary"
              }`}
            >
              {running ? (
                <Pause
                  className="w-4.5 h-4.5 fill-current"
                  aria-hidden="true"
                />
              ) : (
                <Play className="w-4.5 h-4.5 fill-current" aria-hidden="true" />
              )}
              <span>{actionLabel}</span>
            </button>

            <button
              type="button"
              onClick={skipInterval}
              aria-label="Skip to next interval"
              title="Skip to next interval"
              className="neu-extruded-btn bg-light-surface text-light-on-surface-variant hover:text-light-on-surface w-12 h-12 rounded-full inline-flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <SkipForward className="w-5 h-5" aria-hidden="true" />
            </button>
          </section>
        </div>
      </main>

      <footer className="flex flex-col items-center justify-center gap-1 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          {footerNote}
          {activeTask && isFocus && (
            <>
              <span className="mx-2 opacity-60" aria-hidden="true">
                ·
              </span>
              <span className="text-light-on-surface font-medium">
                {activeTask.title}
              </span>
              <button
                type="button"
                onClick={clearActiveTask}
                aria-label={`Unlink active task ${activeTask.title}`}
                className="ml-1.5 inline-flex items-center justify-center align-middle text-light-on-surface-variant hover:text-light-primary rounded-full p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </p>
      </footer>
    </div>
  );
}
