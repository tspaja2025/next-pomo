export type TimerMode = "focus" | "short" | "long";

export type NavTab = "timer" | "planner" | "stats";

export type AnalyticsRange = "week" | "month" | "all";

export type ChimePreset = "bell" | "wood" | "gong";

export interface PersistedState {
  settings: PomoSettings;
  muted: boolean;
  tasks: TaskItem[];
  timeBlocks: TimeBlock[];
  sessions: SessionLogEntry[];
  activeTaskId: string | null;
  completedPips: number;
  extraFocusMinutesToday: number;
  extraIntervalsToday: number;
}

export interface PomoContextValue {
  activeNav: NavTab;
  setActiveNav: (tab: NavTab) => void;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;

  settings: PomoSettings;
  saveSettings: (next: PomoSettings) => void;
  muted: boolean;
  toggleMuted: () => void;

  mode: TimerMode;
  totalSeconds: number;
  remainingSeconds: number;
  running: boolean;
  completedPips: number;
  switchMode: (mode: TimerMode, autoStart?: boolean) => void;
  toggleRunning: () => void;
  resetTimer: () => void;
  skipInterval: () => void;

  tasks: TaskItem[];
  activeTaskId: string | null;
  activeTask: TaskItem | null;
  addTask: (title: string, intervals?: number) => void;
  toggleTaskDone: (id: string) => void;
  deleteTask: (id: string) => void;
  adjustTaskIntervals: (id: string, delta: number) => void;
  focusOnTask: (id: string) => void;
  clearActiveTask: () => void;

  timeBlocks: TimeBlock[];
  addTimeBlock: (block: Omit<TimeBlock, "id">) => void;

  sessions: SessionLogEntry[];
  extraFocusMinutesToday: number;
  extraIntervalsToday: number;

  toastMessage: string | null;
  dismissToast: () => void;
}

export interface PomoSettings {
  focusMinutes: number;
  shortMinutes: number;
  longMinutes: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  chimeEnabled: boolean;
  chimeSound: ChimePreset;
}

export interface TaskItem {
  id: string;
  title: string;
  totalIntervals: number;
  completedIntervals: number;
  done: boolean;
}

export interface TimeBlock {
  id: string;
  range: string;
  statusLabel: string;
  title: string;
  description: string;
  tone: "primary" | "tertiary" | "muted";
  taskId?: string;
}

export interface SessionLogEntry {
  id: string;
  title: string;
  whenLabel: string;
  intervals: number;
  minutes: number;
  timestamp: number;
}

export interface DayDistribution {
  shortLabel: string;
  tinyLabel: string;
  minutes: number;
  isToday?: boolean;
}

export const DEFAULT_SETTINGS: PomoSettings = {
  focusMinutes: 25,
  shortMinutes: 5,
  longMinutes: 15,
  autoStartBreaks: true,
  autoStartFocus: false,
  chimeEnabled: true,
  chimeSound: "bell",
};

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: "task-roadmap",
    title: "Draft Q1 product roadmap",
    totalIntervals: 3,
    completedIntervals: 2,
    done: false,
  },
  {
    id: "task-api",
    title: "Review API schema changes",
    totalIntervals: 2,
    completedIntervals: 0,
    done: false,
  },
  {
    id: "task-release",
    title: "Write release notes for v2.4",
    totalIntervals: 1,
    completedIntervals: 0,
    done: false,
  },
  {
    id: "task-design",
    title: "Clear design review comments",
    totalIntervals: 2,
    completedIntervals: 2,
    done: true,
  },
];

export const INITIAL_TIME_BLOCKS: TimeBlock[] = [
  {
    id: "block-1",
    range: "09:00 – 10:30",
    statusLabel: "In progress",
    title: "Deep work · Q1 roadmap",
    description: "3 focus intervals with 5m breaks",
    tone: "primary",
    taskId: "task-roadmap",
  },
  {
    id: "block-2",
    range: "11:00 – 12:00",
    statusLabel: "2 intervals",
    title: "API schema review",
    description: "Followed by 15m long break",
    tone: "tertiary",
    taskId: "task-api",
  },
  {
    id: "block-3",
    range: "14:00 – 14:30",
    statusLabel: "1 interval",
    title: "Release notes v2.4",
    description: "Single wrap-up session",
    tone: "muted",
    taskId: "task-release",
  },
];

export const INITIAL_SESSIONS: SessionLogEntry[] = [
  {
    id: "sess-1",
    title: "Draft Q1 product roadmap",
    whenLabel: "Today · 10:15",
    intervals: 2,
    minutes: 50,
    timestamp: 1766657700000,
  },
  {
    id: "sess-2",
    title: "Clear design review comments",
    whenLabel: "Today · 09:10",
    intervals: 2,
    minutes: 50,
    timestamp: 1766653800000,
  },
  {
    id: "sess-3",
    title: "Review API schema changes",
    whenLabel: "Yesterday · 16:20",
    intervals: 1,
    minutes: 25,
    timestamp: 1766593200000,
  },
  {
    id: "sess-4",
    title: "Write release notes for v2.4",
    whenLabel: "Yesterday · 14:05",
    intervals: 1,
    minutes: 25,
    timestamp: 1766585100000,
  },
];

export const BASE_ANALYTICS: Record<
  AnalyticsRange,
  {
    baseMinutes: number;
    baseIntervals: number;
    streakDays: number;
    bestStreak: string;
    subtitle: string;
    completionRate: string;
    days: DayDistribution[];
  }
> = {
  week: {
    baseMinutes: 14 * 60 + 50,
    baseIntervals: 35,
    streakDays: 6,
    bestStreak: "Best streak: 14 consecutive days",
    subtitle: "Up 1h 40m from prior period",
    completionRate: "89% completion rate without skips",
    days: [
      { shortLabel: "Mon", tinyLabel: "M", minutes: 110 },
      { shortLabel: "Tue", tinyLabel: "T", minutes: 165 },
      { shortLabel: "Wed", tinyLabel: "W", minutes: 135 },
      { shortLabel: "Thu", tinyLabel: "T", minutes: 185 },
      { shortLabel: "Fri", tinyLabel: "F", minutes: 100, isToday: true },
      { shortLabel: "Sat", tinyLabel: "S", minutes: 65 },
      { shortLabel: "Sun", tinyLabel: "S", minutes: 130 },
    ],
  },
  month: {
    baseMinutes: 58 * 60 + 20,
    baseIntervals: 140,
    streakDays: 12,
    bestStreak: "Best streak: 14 consecutive days",
    subtitle: "Up 6h 15m from last month",
    completionRate: "91% completion rate without skips",
    days: [
      { shortLabel: "Mon", tinyLabel: "M", minutes: 140 },
      { shortLabel: "Tue", tinyLabel: "T", minutes: 128 },
      { shortLabel: "Wed", tinyLabel: "W", minutes: 176 },
      { shortLabel: "Thu", tinyLabel: "T", minutes: 152 },
      { shortLabel: "Fri", tinyLabel: "F", minutes: 160, isToday: true },
      { shortLabel: "Sat", tinyLabel: "S", minutes: 104 },
      { shortLabel: "Sun", tinyLabel: "S", minutes: 136 },
    ],
  },
  all: {
    baseMinutes: 214 * 60 + 15,
    baseIntervals: 514,
    streakDays: 18,
    bestStreak: "All-time record: 18 consecutive days",
    subtitle: "Across 14 active weeks",
    completionRate: "88% completion rate without skips",
    days: [
      { shortLabel: "Mon", tinyLabel: "M", minutes: 156 },
      { shortLabel: "Tue", tinyLabel: "T", minutes: 170 },
      { shortLabel: "Wed", tinyLabel: "W", minutes: 144 },
      { shortLabel: "Thu", tinyLabel: "T", minutes: 190 },
      { shortLabel: "Fri", tinyLabel: "F", minutes: 130, isToday: true },
      { shortLabel: "Sat", tinyLabel: "S", minutes: 116 },
      { shortLabel: "Sun", tinyLabel: "S", minutes: 148 },
    ],
  },
};

export function formatMinutesCompact(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
