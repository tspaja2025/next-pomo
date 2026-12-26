"use client";

import { BellOff, BellRing, SlidersHorizontal } from "lucide-react";
import { NavPills } from "@/components/nav-pills";
import { usePomo } from "@/components/pomo-provider";

export function AppHeader() {
  const { muted, toggleMuted, openSettings, setActiveNav } = usePomo();

  return (
    <header className="flex items-center justify-between gap-4 shrink-0">
      <button
        type="button"
        onClick={() => setActiveNav("timer")}
        className="flex items-center gap-2 shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        aria-label="Go to Pomo timer"
      >
        <div className="neu-extruded-sm bg-light-surface w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0">
          <span
            className="w-3 h-3 md:w-3.5 md:h-3.5 rounded-full bg-light-primary"
            aria-hidden="true"
          />
        </div>
        <span className="font-headline text-headline-md md:text-headline-lg text-light-on-surface whitespace-nowrap shrink-0">
          Pomo
        </span>
      </button>

      <div className="hidden md:block shrink-0">
        <NavPills layoutScope="desktop" />
      </div>

      <div className="flex items-center gap-2 md:gap-4 shrink-0">
        <button
          type="button"
          onClick={toggleMuted}
          aria-label={
            muted ? "Unmute completion chime" : "Mute completion chime"
          }
          aria-pressed={muted}
          title={muted ? "Unmute chime" : "Mute chime"}
          className="neu-extruded-btn bg-light-surface text-light-on-surface-variant hover:text-light-on-surface w-11 h-11 md:w-12 md:h-12 rounded-full inline-flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          {muted ? (
            <BellOff className="w-4.5 h-4.5 md:w-5 md:h-5" aria-hidden="true" />
          ) : (
            <BellRing
              className="w-4.5 h-4.5 md:w-5 md:h-5"
              aria-hidden="true"
            />
          )}
        </button>

        <button
          type="button"
          onClick={openSettings}
          aria-label="Open settings and preferences"
          title="Settings"
          className="neu-extruded-btn bg-light-surface text-light-on-surface-variant hover:text-light-on-surface w-11 h-11 md:w-12 md:h-12 rounded-full inline-flex items-center justify-center active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <SlidersHorizontal
            className="w-4.5 h-4.5 md:w-5 md:h-5"
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}
