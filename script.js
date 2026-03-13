const timeEl = document.getElementById("time");
const sessionLabelEl = document.getElementById("session-label");
const workBtn = document.getElementById("work");
const breakBtn = document.getElementById("break");
const resetBtn = document.getElementById("reset");
const toggleBtn = document.getElementById("toggle");
const progressCircle = document.getElementById("progressCircle");
const workDurationSelect = document.getElementById("work-duration");
const breakDurationSelect = document.getElementById("break-duration");
const longBreakDurationSelect = document.getElementById("long-break-duration");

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

function formatTime(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return (
    String(hrs).padStart(2, "0") + ":" +
    String(mins).padStart(2, "0") + ":" +
    String(secs).padStart(2, "0")
  );
}

function getDurationForMode(mode, settings) {
  if (mode === "longBreak") return settings.longBreakMinutes * 60;
  if (mode === "shortBreak") return settings.shortBreakMinutes * 60;
  return settings.workMinutes * 60;
}

function getModeLabel(mode) {
  if (mode === "longBreak") return "Long Break";
  if (mode === "shortBreak") return "Break";
  return "Work";
}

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

    const duration = getDurationForMode(state.mode, state.settings);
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

function requestNotificationPermission() {
  if (typeof Notification === "undefined" || Notification.permission === "granted") return;
  if (Notification.permission === "denied") return;

  Notification.requestPermission().catch(() => {});
}

function notify(message) {
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    new Notification(message);
  }

  // simple beep using AudioContext
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.value = 440;
    gain.gain.value = 0.15;

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.15);

    osc.onended = () => {
      ctx.close();
    };
  } catch {
    // ignore if Web Audio isn't available
  }
}

function updateSettingsFromUI() {
  state.settings.workMinutes = Number(workDurationSelect.value);
  state.settings.shortBreakMinutes = Number(breakDurationSelect.value);
  state.settings.longBreakMinutes = Number(longBreakDurationSelect.value);

  // If the timer is not running, update remaining to match current mode's duration
  if (!state.running) {
    state.remaining = getDurationForMode(state.mode, state.settings);
  }

  saveState();
}

function updateUI() {
  sessionLabelEl.textContent = getModeLabel(state.mode);
  timeEl.textContent = formatTime(state.remaining);

  const duration = getDurationForMode(state.mode, state.settings);
  const elapsed = duration - state.remaining;
  const progress = Math.min(1, Math.max(0, elapsed / duration));
  progressCircle.style.setProperty("--progress", `${(progress * 360).toFixed(2)}deg`);

  toggleBtn.textContent = state.running ? "❚❚" : "▶";

  // sync selects
  workDurationSelect.value = String(state.settings.workMinutes);
  breakDurationSelect.value = String(state.settings.shortBreakMinutes);
  longBreakDurationSelect.value = String(state.settings.longBreakMinutes);

  saveState();
}

function getNextMode() {
  if (state.mode === "work") {
    return state.workCyclesCompleted + 1 >= state.settings.longBreakCycle ? "longBreak" : "shortBreak";
  }
  return "work";
}

function advanceSession(overflowSeconds = 0) {
  const prevMode = state.mode;

  if (state.mode === "work") {
    state.workCyclesCompleted += 1;
  }

  state.mode = getNextMode();
  if (state.mode === "work") {
    // reset cycle counter after long break
    state.workCyclesCompleted = 0;
  }

  const duration = getDurationForMode(state.mode, state.settings);
  state.remaining = Math.max(0, duration - overflowSeconds);
  state.lastUpdated = Date.now();

  notify(`Time's up! ${getModeLabel(prevMode)} ended. Starting ${getModeLabel(state.mode)}.`);
}

function tick() {
  if (!state.running) return;

  const now = Date.now();
  const elapsedSec = Math.floor((now - state.lastUpdated) / 1000);
  if (elapsedSec <= 0) return;

  state.remaining -= elapsedSec;
  state.lastUpdated = now;

  if (state.remaining <= 0) {
    const overflow = Math.abs(state.remaining);
    advanceSession(overflow);
  }

  updateUI();
}

let tickInterval = null;
function startClock() {
  if (state.running) return;
  state.running = true;
  state.lastUpdated = Date.now();

  if (!tickInterval) {
    tickInterval = setInterval(tick, 1000);
  }

  updateUI();
}

function pauseClock() {
  if (!state.running) return;
  state.running = false;
  updateUI();
}

function resetClock() {
  state.running = false;
  state.mode = "work";
  state.workCyclesCompleted = 0;
  state.remaining = getDurationForMode(state.mode, state.settings);
  state.lastUpdated = Date.now();
  updateUI();
}

function switchMode(mode) {
  if (!["work", "shortBreak", "longBreak"].includes(mode)) return;
  state.mode = mode;
  state.remaining = getDurationForMode(mode, state.settings);
  state.lastUpdated = Date.now();
  updateUI();
}

function toggleClock() {
  if (state.running) pauseClock();
  else startClock();
}

workBtn.addEventListener("click", () => switchMode("work"));
breakBtn.addEventListener("click", () => switchMode("shortBreak"));
resetBtn.addEventListener("click", resetClock);
toggleBtn.addEventListener("click", toggleClock);

workDurationSelect.addEventListener("change", () => {
  updateSettingsFromUI();
});
breakDurationSelect.addEventListener("change", () => {
  updateSettingsFromUI();
});
longBreakDurationSelect.addEventListener("change", () => {
  updateSettingsFromUI();
});

window.addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLInputElement || event.target.isContentEditable) return;

  const key = event.key.toLowerCase();
  if (key === " " || key === "spacebar" || key === "enter") {
    event.preventDefault();
    toggleClock();
  } else if (key === "r") {
    resetClock();
  } else if (key === "w") {
    switchMode("work");
  } else if (key === "b") {
    switchMode("shortBreak");
  }
});

requestNotificationPermission();
loadState();
updateUI();

if (state.running && !tickInterval) {
  tickInterval = setInterval(tick, 1000);
}
