"use client";

import { useMemo, useState } from "react";
import { usePomo } from "@/components/pomo-provider";
import { formatMinutesCompact } from "@/lib/types";
import { motion } from "motion/react";
import { Check, Play, Plus, Trash2 } from "lucide-react";

export function PlannerView() {
  const {
    tasks,
    timeBlocks,
    activeTaskId,
    settings,
    addTask,
    toggleTaskDone,
    deleteTask,
    focusOnTask,
  } = usePomo();

  const [newTitle, setNewTitle] = useState("");
  const [mobilePanel, setMobilePanel] = useState<"tasks" | "schedule">("tasks");

  const stats = useMemo(() => {
    let total = 0;
    let completed = 0;
    for (const task of tasks) {
      total += task.totalIntervals;
      completed += task.done
        ? task.totalIntervals
        : Math.min(task.totalIntervals, task.completedIntervals);
    }
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const plannedMinutes = total * settings.focusMinutes;
    return {
      total,
      completed,
      pct,
      plannedFormatted: formatMinutesCompact(plannedMinutes),
    };
  }, [tasks, settings.focusMinutes]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask(newTitle, 1);
    setNewTitle("");
  };

  return (
    <div className="flex-1 flex flex-col gap-6 md:gap-8">
      <section className="neu-extruded md:neu-stage bg-light-surface rounded-[24px] md:rounded-[32px] p-4 md:px-8 md:py-6 flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between md:justify-start gap-2 md:gap-4">
            <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
              Today&apos;s plan
            </h1>
            <span className="font-label text-label-md md:text-label-lg text-light-on-surface-variant">
              Fri, Dec 25
            </span>
          </div>

          <div className="flex items-center justify-between md:justify-start gap-2">
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              <span className="md:hidden">
                {stats.completed} of {stats.total} intervals done
              </span>
              <span className="hidden md:inline">
                {stats.completed} of {stats.total} intervals completed ·{" "}
                {stats.plannedFormatted} planned
              </span>
            </p>
            <span className="md:hidden font-display text-label-md text-light-primary tabular-nums">
              {stats.plannedFormatted}
            </span>
          </div>
        </div>

        <div className="w-full md:w-72 flex flex-col gap-1.5">
          <div className="hidden md:flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Daily goal
            </span>
            <span className="font-display text-label-md text-light-primary tabular-nums">
              {stats.pct}%
            </span>
          </div>
          <div className="neu-inset bg-light-surface-container-low h-2.5 md:h-3 rounded-full overflow-hidden p-0.5">
            <div
              className="bg-light-primary h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, stats.pct)}%` }}
            />
          </div>
        </div>
      </section>

      <div className="lg:hidden w-full">
        <div
          role="tablist"
          aria-label="Planner view"
          className="neu-inset bg-light-surface-container-low rounded-full p-1 grid grid-cols-2 gap-1"
        >
          {(["tasks", "schedule"] as const).map((view) => {
            const isSelected = mobilePanel === view;
            return (
              <button
                key={view}
                role="tab"
                type="button"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setMobilePanel(view)}
                className={`relative rounded-full py-2 px-4 font-label text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isSelected
                    ? "text-light-primary"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="planner-mobile-tab"
                    transition={{
                      type: "spring",
                      stiffness: 480,
                      damping: 36,
                    }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full neu-extruded-sm bg-light-surface"
                  />
                )}
                <span className="relative z-10 capitalize">{view}</span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        <section
          className={`lg:col-span-7 lg:neu-stage lg:bg-light-surface lg:rounded-[32px] lg:p-8 flex flex-col gap-4 md:gap-6 ${
            mobilePanel === "tasks" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="hidden lg:flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Focus tasks
            </h2>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {tasks.length} {tasks.length === 1 ? "item" : "items"}
            </span>
          </div>

          <form
            onSubmit={handleAddSubmit}
            className="neu-inset bg-light-surface-container-low rounded-full p-1 flex items-center gap-2"
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add a focus task..."
              aria-label="New task title"
              className="flex-1 min-w-0 bg-transparent border-0 focus:outline-none focus:ring-0 px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant"
            />
            <button
              type="submit"
              aria-label="Add task"
              className="md:hidden neu-extruded-sm-btn bg-light-surface text-light-primary w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="submit"
              className="hidden md:inline-flex neu-primary bg-light-primary text-light-on-primary rounded-full h-10 px-6 font-label text-label-lg items-center justify-center gap-1.5 shrink-0 whitespace-nowrap active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add task</span>
            </button>
          </form>

          {tasks.length === 0 ? (
            <div className="neu-inset bg-light-surface-container-low rounded-[24px] p-8 text-center">
              <p className="font-title text-title-md text-light-on-surface">
                No tasks planned yet
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Add your first focus task above to start tracking intervals.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {tasks.map((task) => {
                const isActive = activeTaskId === task.id && !task.done;
                const intervalWord =
                  task.totalIntervals === 1 ? "interval" : "intervals";
                const subtitle = task.done
                  ? `${task.completedIntervals}/${task.totalIntervals} ${intervalWord} · Done`
                  : isActive
                    ? `Active · ${task.completedIntervals}/${task.totalIntervals} ${intervalWord}`
                    : `${task.completedIntervals}/${task.totalIntervals} ${intervalWord}`;

                return (
                  <li
                    key={task.id}
                    className={`group rounded-[24px] p-4 flex items-center justify-between gap-3 md:gap-4 transition-all duration-150 ${
                      task.done
                        ? "neu-inset bg-light-surface-container-low opacity-75"
                        : "neu-extruded bg-light-surface"
                    }`}
                  >
                    <div className="flex items-center gap-3 md:gap-4 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task.id)}
                        aria-label={
                          task.done
                            ? `Unmark ${task.title}`
                            : `Mark ${task.title} complete`
                        }
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                          task.done
                            ? "bg-success text-on-success"
                            : "neu-inset-sm bg-light-surface-container-low"
                        }`}
                      >
                        {task.done ? (
                          <Check
                            className="w-4 h-4 stroke-[2.5]"
                            aria-hidden="true"
                          />
                        ) : isActive ? (
                          <span className="w-2.5 h-2.5 rounded-full bg-light-primary" />
                        ) : null}
                      </button>

                      <div className="flex flex-col min-w-0">
                        <span
                          className={`font-title text-title-md text-pretty ${
                            task.done
                              ? "text-light-on-surface-variant line-through"
                              : "text-light-on-surface"
                          }`}
                        >
                          {task.title}
                        </span>
                        <span
                          className={`font-label text-label-sm tabular-nums ${
                            isActive
                              ? "text-light-primary"
                              : "text-light-on-surface-variant"
                          }`}
                        >
                          {subtitle}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        title="Delete task"
                        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-light-on-surface-variant hover:text-light-error w-8 h-8 rounded-full inline-flex items-center justify-center transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>

                      {!task.done && (
                        <button
                          type="button"
                          onClick={() => focusOnTask(task.id)}
                          aria-label={`Focus on ${task.title}`}
                          title={`Start focus on ${task.title}`}
                          className={`neu-extruded-sm-btn bg-light-surface w-9 h-9 md:w-10 md:h-10 rounded-full inline-flex items-center justify-center shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                            isActive
                              ? "text-light-primary"
                              : "text-light-on-surface-variant hover:text-light-on-surface"
                          }`}
                        >
                          <Play
                            className={`w-4 h-4 ${isActive ? "fill-current" : ""}`}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside
          className={`lg:col-span-5 lg:neu-stage lg:bg-light-surface lg:rounded-[32px] lg:p-8 flex flex-col gap-4 md:gap-6 ${
            mobilePanel === "schedule" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="hidden lg:flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Time blocks
            </h2>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {timeBlocks.length} {timeBlocks.length === 1 ? "block" : "blocks"}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {timeBlocks.map((block, index) => {
              const isInProgress = index === 0;
              const timeColor =
                block.tone === "primary"
                  ? "text-light-primary"
                  : block.tone === "tertiary"
                    ? "text-light-tertiary"
                    : "text-light-on-surface-variant";

              const linkedTaskExists = block.taskId
                ? tasks.some((t) => t.id === block.taskId && !t.done)
                : false;

              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => {
                    if (block.taskId && linkedTaskExists) {
                      focusOnTask(block.taskId);
                    }
                  }}
                  disabled={!linkedTaskExists}
                  className={`w-full text-left rounded-[24px] p-4 flex flex-col gap-1 transition-transform duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isInProgress
                      ? "neu-inset bg-light-surface-container-low"
                      : "neu-extruded bg-light-surface"
                  } ${
                    linkedTaskExists
                      ? "hover:brightness-[0.985] active:scale-[0.99]"
                      : "cursor-default"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span
                      className={`font-display text-label-md tabular-nums ${timeColor}`}
                    >
                      {block.range}
                    </span>
                    <span
                      className={`font-label text-label-sm tabular-nums ${
                        isInProgress
                          ? "text-light-primary"
                          : "text-light-on-surface-variant"
                      }`}
                    >
                      {block.statusLabel}
                    </span>
                  </div>
                  <span className="font-title text-title-md text-light-on-surface">
                    {block.title}
                  </span>
                  <span className="hidden md:block font-body text-body-md text-light-on-surface-variant">
                    {block.description}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </main>
    </div>
  );
}
