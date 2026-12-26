"use client";

import { NavTab } from "@/lib/types";
import { BarChart3, ListChecks, Timer } from "lucide-react";
import { usePomo } from "@/components/pomo-provider";
import { motion } from "motion/react";

const NAV_ITEMS: { id: NavTab; label: string; Icon: React.ElementType }[] = [
  { id: "timer", label: "Timer", Icon: Timer },
  { id: "planner", label: "Planner", Icon: ListChecks },
  { id: "stats", label: "Stats", Icon: BarChart3 },
];

export function NavPills({
  layoutScope,
  compact = false,
}: {
  layoutScope: "desktop" | "mobile";
  compact?: boolean;
}) {
  const { activeNav, setActiveNav } = usePomo();

  return (
    <nav
      aria-label="Primary navigation"
      className={`neu-inset bg-light-surface-container-low rounded-full p-1 grid grid-cols-3 gap-1 ${
        compact ? "w-full max-w-sm mx-auto" : ""
      }`}
    >
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeNav === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => setActiveNav(id)}
            className={`relative rounded-full inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              compact
                ? "py-2 px-2 text-label-md min-h-10"
                : "py-2 px-6 text-label-lg"
            } ${
              isActive
                ? "text-light-primary"
                : "text-light-on-surface-variant hover:text-light-on-surface"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`nav-active-pill-${layoutScope}`}
                transition={{
                  type: "spring",
                  stiffness: 480,
                  damping: 36,
                }}
                aria-hidden="true"
                className="absolute inset-0 rounded-full neu-extruded-sm bg-light-surface"
              />
            )}
            <Icon
              className="relative z-10 w-4 h-4 shrink-0"
              aria-hidden="true"
            />
            <span className="relative z-10 font-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
