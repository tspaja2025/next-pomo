"use client";

import {
  AnalyticsRange,
  BASE_ANALYTICS,
  formatMinutesCompact,
} from "@/lib/types";
import { usePomo } from "@/components/pomo-provider";
import { useMemo, useState } from "react";
import { motion } from "motion/react";

const RANGE_OPTIONS: { id: AnalyticsRange; label: string }[] = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all", label: "All time" },
];

export function AnalyticsView() {
  const { sessions, extraFocusMinutesToday, extraIntervalsToday } = usePomo();
  const [range, setRange] = useState<AnalyticsRange>("week");

  const computed = useMemo(() => {
    const base = BASE_ANALYTICS[range];
    const totalMinutes = base.baseMinutes + extraFocusMinutesToday;
    const totalIntervals = base.baseIntervals + extraIntervalsToday;
    const days = base.days.map((d) =>
      d.isToday ? { ...d, minutes: d.minutes + extraFocusMinutesToday } : d,
    );
    const maxMinutes = Math.max(200, ...days.map((d) => d.minutes));
    const avgMinutes = Math.round(
      days.reduce((sum, d) => sum + d.minutes, 0) / days.length,
    );

    return {
      totalFormatted: formatMinutesCompact(totalMinutes),
      totalIntervals,
      streak: `${base.streakDays} days`,
      bestStreak: base.bestStreak,
      subtitle: base.subtitle,
      completionRate: base.completionRate,
      avgFormatted: `Avg ${formatMinutesCompact(avgMinutes)} / day`,
      days: days.map((d) => ({
        ...d,
        pct: Math.min(
          100,
          Math.max(12, Math.round((d.minutes / maxMinutes) * 100)),
        ),
        formatted: formatMinutesCompact(d.minutes),
      })),
    };
  }, [range, extraFocusMinutesToday, extraIntervalsToday]);

  const recentSessions = useMemo(() => sessions.slice(0, 6), [sessions]);

  return (
    <div className="flex-1 flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-baseline justify-between md:flex-col md:items-start gap-1">
          <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
            <span className="md:hidden">Focus analytics</span>
            <span className="hidden md:inline">
              Focus analytics &amp; history
            </span>
          </h1>
          <p className="font-label text-label-md md:font-body md:text-body-md text-light-on-surface-variant">
            <span className="md:hidden">Dec 19 – 25</span>
            <span className="hidden md:inline">
              Dec 19 – Dec 25 · Consistent deep work rhythm
            </span>
          </p>
        </div>

        <div className="w-full md:w-80">
          <div
            role="tablist"
            aria-label="Analytics timeframe"
            className="neu-inset bg-light-surface-container-low rounded-full p-1 grid grid-cols-3 gap-1"
          >
            {RANGE_OPTIONS.map((opt) => {
              const isSelected = range === opt.id;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setRange(opt.id)}
                  className={`relative rounded-full py-1.5 md:py-2 px-2 md:px-4 font-label text-label-md md:text-label-lg whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isSelected
                      ? "text-light-primary"
                      : "text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="analytics-range-pill"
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

      <section
        aria-label="Focus summary"
        className="grid grid-cols-3 gap-2 md:gap-6 items-stretch"
      >
        <div className="neu-extruded md:neu-stage bg-light-surface rounded-[24px] md:rounded-[32px] p-3 md:p-6 flex flex-col justify-between gap-1 md:gap-2 h-full">
          <span className="font-label text-label-sm md:text-label-lg text-light-on-surface-variant">
            <span className="md:hidden">Focus time</span>
            <span className="hidden md:inline">Total focus time</span>
          </span>
          <span className="font-display text-title-lg md:text-headline-lg text-light-on-surface tabular-nums">
            {computed.totalFormatted}
          </span>
          <span className="hidden md:block font-body text-body-md text-light-on-surface-variant">
            {computed.subtitle}
          </span>
        </div>

        <div className="neu-extruded md:neu-stage bg-light-surface rounded-[24px] md:rounded-[32px] p-3 md:p-6 flex flex-col justify-between gap-1 md:gap-2 h-full">
          <span className="font-label text-label-sm md:text-label-lg text-light-on-surface-variant">
            <span className="md:hidden">Intervals</span>
            <span className="hidden md:inline">Completed intervals</span>
          </span>
          <span className="font-display text-title-lg md:text-headline-lg text-light-primary tabular-nums">
            {computed.totalIntervals}
          </span>
          <span className="hidden md:block font-body text-body-md text-light-on-surface-variant">
            {computed.completionRate}
          </span>
        </div>

        <div className="neu-extruded md:neu-stage bg-light-surface rounded-[24px] md:rounded-[32px] p-3 md:p-6 flex flex-col justify-between gap-1 md:gap-2 h-full">
          <span className="font-label text-label-sm md:text-label-lg text-light-on-surface-variant">
            <span className="md:hidden">Streak</span>
            <span className="hidden md:inline">Active streak</span>
          </span>
          <span className="font-display text-title-lg md:text-headline-lg text-light-tertiary tabular-nums">
            {computed.streak}
          </span>
          <span className="hidden md:block font-body text-body-md text-light-on-surface-variant">
            {computed.bestStreak}
          </span>
        </div>
      </section>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        <section
          aria-label="Daily focus chart"
          className="lg:col-span-7 neu-extruded md:neu-stage bg-light-surface rounded-[32px] p-4 md:p-8 flex flex-col gap-4 md:gap-6"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md md:font-headline md:text-headline-md text-light-on-surface">
              <span className="md:hidden">Daily focus</span>
              <span className="hidden md:inline">Daily focus distribution</span>
            </h2>
            <span className="font-label text-label-sm md:text-label-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {computed.avgFormatted}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 md:gap-4 items-end pt-2 md:pt-4">
            {computed.days.map((day) => (
              <div
                key={day.shortLabel}
                title={`${day.shortLabel}: ${day.formatted}`}
                className="flex flex-col items-center gap-1 md:gap-2"
              >
                <span
                  className={`hidden md:inline font-display text-label-sm tabular-nums whitespace-nowrap ${
                    day.isToday
                      ? "text-light-primary"
                      : "text-light-on-surface-variant"
                  }`}
                >
                  {day.formatted}
                </span>

                <div className="neu-inset bg-light-surface-container-low w-5 h-28 md:w-8 md:h-48 rounded-full p-0.5 md:p-1 flex items-end">
                  <div
                    className={`w-full rounded-full transition-all duration-300 ${
                      day.isToday ? "bg-light-tertiary" : "bg-light-primary"
                    }`}
                    style={{ height: `${day.pct}%` }}
                  />
                </div>

                <span
                  className={`font-label text-label-sm md:text-label-md ${
                    day.isToday
                      ? "text-light-primary"
                      : "text-light-on-surface-variant"
                  }`}
                >
                  <span className="md:hidden">{day.tinyLabel}</span>
                  <span className="hidden md:inline">{day.shortLabel}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <aside
          aria-label="Session history"
          className="lg:col-span-5 lg:neu-stage lg:bg-light-surface lg:rounded-[32px] lg:p-8 flex flex-col gap-3 md:gap-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md md:font-headline md:text-headline-md text-light-on-surface">
              <span className="md:hidden">Recent sessions</span>
              <span className="hidden md:inline">Session history</span>
            </h2>
            <span className="hidden md:inline font-label text-label-md text-light-on-surface-variant tabular-nums">
              Recent {recentSessions.length}
            </span>
          </div>

          <ul className="flex flex-col gap-2 md:gap-4">
            {recentSessions.map((entry) => (
              <li
                key={entry.id}
                className="neu-inset bg-light-surface-container-low rounded-[24px] px-4 py-3 md:p-4 flex items-center justify-between gap-3 md:gap-4"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-title-md text-light-on-surface truncate">
                    {entry.title}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    {entry.whenLabel}
                    <span className="hidden md:inline">
                      {" "}
                      · {entry.intervals}{" "}
                      {entry.intervals === 1 ? "interval" : "intervals"}
                    </span>
                  </span>
                </div>
                <span className="font-display text-label-md md:text-label-lg text-light-primary tabular-nums shrink-0">
                  {entry.minutes}m
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </main>
    </div>
  );
}
