const STORAGE_KEY = "pomodoroState";
const DEFAULT_SETTINGS = {
  workMinutes: 25,
  shortBreakMinutes: 10,
  longBreakMinutes: 20,
  longBreakCycle: 4,
};

let state = {
  mode: "work", // "work" | "shortBreak" | "longBreak"
  remaining: DEFAULT_SETTINGS.workMinutes * 60,
  running: false,
  lastUpdated: Date.now(),
  workCyclesCompleted: 0,
  settings: { ...DEFAULT_SETTINGS },
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;

    state.mode = ["work", "shortBreak", "longBreak"].includes(parsed.mode)
      ? parsed.mode
      : "work";
    state.running = Boolean(parsed.running);
    state.lastUpdated = Number(parsed.lastUpdated) || Date.now();
    state.workCyclesCompleted = Number(parsed.workCyclesCompleted) || 0;

    state.settings = {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {}),
    };

    // Sanitize durations
    const sanitize = (n, fallback) => {
      const value = Number(n);
      return Number.isFinite(value) && value > 0 ? value : fallback;
    };

    state.settings.workMinutes = sanitize(state.settings.workMinutes, DEFAULT_SETTINGS.workMinutes);
    state.settings.shortBreakMinutes = sanitize(state.settings.shortBreakMinutes, DEFAULT_SETTINGS.shortBreakMinutes);
    state.settings.longBreakMinutes = sanitize(state.settings.longBreakMinutes, DEFAULT_SETTINGS.longBreakMinutes);
    state.settings.longBreakCycle = Math.max(1, Math.floor(state.settings.longBreakCycle) || DEFAULT_SETTINGS.longBreakCycle);

    let duration;
    if (state.mode === "longBreak") duration = state.settings.longBreakMinutes * 60;
    else if (state.mode === "shortBreak") duration = state.settings.shortBreakMinutes * 60;
    else duration = state.settings.workMinutes * 60;

    const storedRemaining = Number(parsed.remaining);
    state.remaining = Number.isFinite(storedRemaining) ? Math.max(0, storedRemaining) : duration;

    if (state.running) {
      const elapsed = Math.floor((Date.now() - state.lastUpdated) / 1000);
      state.remaining -= elapsed;
      state.lastUpdated = Date.now();

      while (state.remaining <= 0) {
        // If we run past the end, move to next session (could jump multiple sessions)
        const overflow = Math.abs(state.remaining);
        advanceSession(overflow);
      }
    }
  } catch {
    // ignore malformed data
  }
}
