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
