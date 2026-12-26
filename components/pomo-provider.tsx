"use client";

import { playChime } from "@/lib/audio";
import {
  DEFAULT_SETTINGS,
  formatTimerSeconds,
  INITIAL_SESSIONS,
  INITIAL_TASKS,
  INITIAL_TIME_BLOCKS,
  NavTab,
  PersistedState,
  PomoContextValue,
  PomoSettings,
  SessionLogEntry,
  TaskItem,
  TimeBlock,
  TimerMode,
} from "@/lib/types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const STORAGE_KEY = "pomo-tactile-state-v1";

const PomoContext = createContext<PomoContextValue | null>(null);

function getModeSeconds(mode: TimerMode, settings: PomoSettings): number {
  if (mode === "focus") return settings.focusMinutes * 60;
  if (mode === "short") return settings.shortMinutes * 60;
  return settings.longMinutes * 60;
}

function formatNowTime(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `Today · ${h}:${m}`;
}

export function PomoProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  const [activeNav, setActiveNav] = useState<NavTab>("timer");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [settings, setSettings] = useState<PomoSettings>(DEFAULT_SETTINGS);
  const [muted, setMuted] = useState(false);

  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [timeBlocks, setTimeBlocks] =
    useState<TimeBlock[]>(INITIAL_TIME_BLOCKS);
  const [sessions, setSessions] = useState<SessionLogEntry[]>(INITIAL_SESSIONS);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(
    "task-roadmap",
  );

  // Start at 18:45 remaining out of 25:00 with 2/4 pips to mirror the Stitch design
  const [mode, setMode] = useState<TimerMode>("focus");
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    18 * 60 + 45,
  );
  const [running, setRunning] = useState(false);
  const [completedPips, setCompletedPips] = useState(2);

  const [extraFocusMinutesToday, setExtraFocusMinutesToday] = useState(0);
  const [extraIntervalsToday, setExtraIntervalsToday] = useState(0);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const completeHandledRef = useRef(false);

  const totalSeconds = useMemo(
    () => getModeSeconds(mode, settings),
    [mode, settings],
  );

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  // Load persisted data once on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (parsed.settings) {
            setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
          }
          if (typeof parsed.muted === "boolean") {
            setMuted(parsed.muted);
          }
          if (Array.isArray(parsed.tasks)) {
            setTasks(parsed.tasks);
          }
          if (Array.isArray(parsed.timeBlocks)) {
            setTimeBlocks(parsed.timeBlocks);
          }
          if (Array.isArray(parsed.sessions)) {
            setSessions(parsed.sessions);
          }
          if (
            parsed.activeTaskId === null ||
            typeof parsed.activeTaskId === "string"
          ) {
            setActiveTaskId(parsed.activeTaskId);
          }
          if (typeof parsed.completedPips === "number") {
            setCompletedPips(parsed.completedPips);
          }
          if (typeof parsed.extraFocusMinutesToday === "number") {
            setExtraFocusMinutesToday(parsed.extraFocusMinutesToday);
          }
          if (typeof parsed.extraIntervalsToday === "number") {
            setExtraIntervalsToday(parsed.extraIntervalsToday);
          }
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        settings,
        muted,
        tasks,
        timeBlocks,
        sessions,
        activeTaskId,
        completedPips,
        extraFocusMinutesToday,
        extraIntervalsToday,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    settings,
    muted,
    tasks,
    timeBlocks,
    sessions,
    activeTaskId,
    completedPips,
    extraFocusMinutesToday,
    extraIntervalsToday,
  ]);

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) ?? null,
    [tasks, activeTaskId],
  );

  const advanceInterval = useCallback(
    (logCompletion: boolean) => {
      const shouldChime = logCompletion && settings.chimeEnabled && !muted;
      if (shouldChime) {
        playChime(settings.chimeSound);
      }

      if (mode === "focus") {
        const nextPips = completedPips >= 4 ? 1 : completedPips + 1;
        setCompletedPips(nextPips);

        if (logCompletion) {
          const minutesEarned = settings.focusMinutes;
          const taskTitle = activeTask?.title || "Deep focus session";

          setExtraFocusMinutesToday((prev) => prev + minutesEarned);
          setExtraIntervalsToday((prev) => prev + 1);

          setSessions((prev) => [
            {
              id: `sess-${Date.now()}`,
              title: taskTitle,
              whenLabel: formatNowTime(),
              intervals: 1,
              minutes: minutesEarned,
              timestamp: Date.now(),
            },
            ...prev,
          ]);

          if (activeTaskId) {
            setTasks((prev) =>
              prev.map((t) => {
                if (t.id !== activeTaskId) return t;
                const nextCompleted = t.completedIntervals + 1;
                return {
                  ...t,
                  completedIntervals: nextCompleted,
                  done: nextCompleted >= t.totalIntervals ? true : t.done,
                };
              }),
            );
          }

          showToast(
            `Focus complete (+${minutesEarned}m). Time for a ${
              nextPips === 4 ? "long" : "short"
            } break.`,
          );
        }

        const nextMode: TimerMode = nextPips === 4 ? "long" : "short";
        const nextDur = getModeSeconds(nextMode, settings);
        setMode(nextMode);
        setRemainingSeconds(nextDur);
        const shouldAutoStart = logCompletion && settings.autoStartBreaks;
        setRunning(shouldAutoStart);
        endTimeRef.current = shouldAutoStart
          ? Date.now() + nextDur * 1000
          : null;
      } else {
        if (logCompletion) {
          showToast("Break finished. Ready for your next focus block.");
        }
        const nextDur = getModeSeconds("focus", settings);
        setMode("focus");
        setRemainingSeconds(nextDur);
        const shouldAutoStart = logCompletion && settings.autoStartFocus;
        setRunning(shouldAutoStart);
        endTimeRef.current = shouldAutoStart
          ? Date.now() + nextDur * 1000
          : null;
      }
      completeHandledRef.current = false;
    },
    [mode, settings, muted, completedPips, activeTask, activeTaskId, showToast],
  );

  // Drift-free timer loop
  useEffect(() => {
    if (!running) {
      endTimeRef.current = null;
      return;
    }

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + remainingSeconds * 1000;
    }

    const tick = () => {
      if (!endTimeRef.current) return;
      const diffMs = endTimeRef.current - Date.now();
      const nextSec = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(nextSec);

      if (nextSec <= 0 && !completeHandledRef.current) {
        completeHandledRef.current = true;
        advanceInterval(true);
      }
    };

    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [running, advanceInterval, remainingSeconds]);

  // Update browser tab title while running
  useEffect(() => {
    if (running) {
      const modeName =
        mode === "focus"
          ? "Focus"
          : mode === "short"
            ? "Short break"
            : "Long break";
      document.title = `${formatTimerSeconds(remainingSeconds)} · ${modeName} — Pomo`;
    } else {
      document.title = "Pomo — Tactile Focus Timer";
    }
  }, [running, remainingSeconds, mode]);

  const switchMode = useCallback(
    (nextMode: TimerMode, autoStart = false) => {
      const nextDur = getModeSeconds(nextMode, settings);
      setMode(nextMode);
      setRemainingSeconds(nextDur);
      setRunning(autoStart);
      completeHandledRef.current = false;
      endTimeRef.current = autoStart ? Date.now() + nextDur * 1000 : null;
    },
    [settings],
  );

  const toggleRunning = useCallback(() => {
    setRunning((prev) => {
      const next = !prev;
      if (next) {
        completeHandledRef.current = false;
        endTimeRef.current = Date.now() + remainingSeconds * 1000;
      } else {
        endTimeRef.current = null;
      }
      return next;
    });
  }, [remainingSeconds]);

  const resetTimer = useCallback(() => {
    setRunning(false);
    endTimeRef.current = null;
    completeHandledRef.current = false;
    setRemainingSeconds(getModeSeconds(mode, settings));
  }, [mode, settings]);

  const skipInterval = useCallback(() => {
    advanceInterval(false);
  }, [advanceInterval]);

  const saveSettings = useCallback(
    (next: PomoSettings) => {
      setSettings(next);
      // If paused and timer duration changed, reflect the new length cleanly
      if (!running) {
        const nextTotal = getModeSeconds(mode, next);
        const prevTotal = getModeSeconds(mode, settings);
        if (nextTotal !== prevTotal) {
          setRemainingSeconds(nextTotal);
        }
      }
      showToast("Preferences saved");
    },
    [running, mode, settings, showToast],
  );

  const toggleMuted = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const addTask = useCallback((title: string, intervals = 1) => {
    const clean = title.trim();
    if (!clean) return;
    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: clean,
      totalIntervals: Math.max(1, Math.min(12, intervals)),
      completedIntervals: 0,
      done: false,
    };
    setTasks((prev) => [newTask, ...prev]);
  }, []);

  const toggleTaskDone = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextDone = !t.done;
        return {
          ...t,
          done: nextDone,
          completedIntervals: nextDone
            ? Math.max(t.completedIntervals, t.totalIntervals)
            : Math.min(t.completedIntervals, Math.max(0, t.totalIntervals - 1)),
        };
      }),
    );
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (activeTaskId === id) {
        setActiveTaskId(null);
      }
    },
    [activeTaskId],
  );

  const adjustTaskIntervals = useCallback((id: string, delta: number) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextTotal = Math.max(1, Math.min(12, t.totalIntervals + delta));
        return {
          ...t,
          totalIntervals: nextTotal,
          done: t.completedIntervals >= nextTotal ? t.done : false,
        };
      }),
    );
  }, []);

  const focusOnTask = useCallback(
    (id: string) => {
      setActiveTaskId(id);
      const nextDur = getModeSeconds("focus", settings);
      setMode("focus");
      setRemainingSeconds(nextDur);
      setRunning(true);
      completeHandledRef.current = false;
      endTimeRef.current = Date.now() + nextDur * 1000;
      setActiveNav("timer");
    },
    [settings],
  );

  const clearActiveTask = useCallback(() => {
    setActiveTaskId(null);
  }, []);

  const addTimeBlock = useCallback((block: Omit<TimeBlock, "id">) => {
    setTimeBlocks((prev) => [
      ...prev,
      {
        ...block,
        id: `block-${Date.now()}`,
      },
    ]);
  }, []);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  // Keyboard shortcuts: Space to toggle timer, Escape to close modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && settingsOpen) {
        setSettingsOpen(false);
        return;
      }
      if (settingsOpen) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.code === "Space" && activeNav === "timer") {
        if (tag === "button" || tag === "a") return;
        e.preventDefault();
        toggleRunning();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [settingsOpen, activeNav, toggleRunning]);

  const value = useMemo<PomoContextValue>(
    () => ({
      activeNav,
      setActiveNav,
      settingsOpen,
      openSettings,
      closeSettings,
      settings,
      saveSettings,
      muted,
      toggleMuted,
      mode,
      totalSeconds,
      remainingSeconds,
      running,
      completedPips,
      switchMode,
      toggleRunning,
      resetTimer,
      skipInterval,
      tasks,
      activeTaskId,
      activeTask,
      addTask,
      toggleTaskDone,
      deleteTask,
      adjustTaskIntervals,
      focusOnTask,
      clearActiveTask,
      timeBlocks,
      addTimeBlock,
      sessions,
      extraFocusMinutesToday,
      extraIntervalsToday,
      toastMessage,
      dismissToast,
    }),
    [
      activeNav,
      settingsOpen,
      openSettings,
      closeSettings,
      settings,
      saveSettings,
      muted,
      toggleMuted,
      mode,
      totalSeconds,
      remainingSeconds,
      running,
      completedPips,
      switchMode,
      toggleRunning,
      resetTimer,
      skipInterval,
      tasks,
      activeTaskId,
      activeTask,
      addTask,
      toggleTaskDone,
      deleteTask,
      adjustTaskIntervals,
      focusOnTask,
      clearActiveTask,
      timeBlocks,
      addTimeBlock,
      sessions,
      extraFocusMinutesToday,
      extraIntervalsToday,
      toastMessage,
      dismissToast,
    ],
  );

  return <PomoContext.Provider value={value}>{children}</PomoContext.Provider>;
}

export function usePomo(): PomoContextValue {
  const ctx = useContext(PomoContext);
  if (!ctx) {
    throw new Error("usePomo must be used within a PomoProvider");
  }
  return ctx;
}
