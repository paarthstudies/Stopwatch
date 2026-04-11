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
