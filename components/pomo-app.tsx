"use client";

import { AppHeader } from "@/components/app-header";
import { PomoProvider, usePomo } from "@/components/pomo-provider";
import { AnimatePresence, motion } from "motion/react";
import { TimerView } from "@/components/timer-view";
import { PlannerView } from "@/components/planner-view";
import { AnalyticsView } from "@/components/analytics-view";
import { NavPills } from "@/components/nav-pills";
import { SettingsModal } from "@/components/settings-modal";

function PomoShell() {
  const { activeNav, toastMessage, dismissToast } = usePomo();

  return (
    <div className="min-h-screen w-full max-w-md md:max-w-6xl mx-auto px-6 md:px-8 py-6 md:py-8 flex flex-col justify-between gap-6 md:gap-8">
      <AppHeader />

      <div className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeNav}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            className="flex-1 flex flex-col"
          >
            {activeNav === "timer" && <TimerView />}
            {activeNav === "planner" && <PlannerView />}
            {activeNav === "stats" && <AnalyticsView />}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="md:hidden pt-1 pb-1 shrink-0">
        <NavPills layoutScope="mobile" compact />
      </div>

      <SettingsModal />

      <AnimatePresence>
        {toastMessage && (
          <motion.button
            type="button"
            onClick={dismissToast}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-40 neu-extruded-sm bg-light-surface text-light-on-surface rounded-full px-5 py-2.5 font-label text-label-md whitespace-nowrap max-w-[90vw] truncate"
          >
            {toastMessage}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PomoApp() {
  return (
    <PomoProvider>
      <PomoShell />
    </PomoProvider>
  );
}
