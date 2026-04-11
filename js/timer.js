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
