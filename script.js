const timeEl = document.getElementById("time");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const resetBtn = document.getElementById("reset");

let seconds = 0;
let interval = null;

function updateTimer() {
  seconds++;

  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const formattedTime =
    String(hours).padStart(2, "0") + ":" +
    String(mins).padStart(2, "0") + ":" +
    String(secs).padStart(2, "0");

  timeEl.textContent = formattedTime;
}

startBtn.addEventListener("click", () => {
  if (interval !== null) return;

  interval = setInterval(updateTimer, 1000);
});

stopBtn.addEventListener("click", () => {
  clearInterval(interval);
  interval = null;
});

resetBtn.addEventListener("click", () => {
  clearInterval(interval);
  interval = null;
  seconds = 0;
  timeEl.textContent = "00:00:00";
});

const toggleBtn = document.getElementById("toggle");

toggleBtn.addEventListener("click", () => {

  if(interval === null){
      interval = setInterval(updateTimer,1000);
      toggleBtn.textContent = "❚❚";
  } 
  else{
      clearInterval(interval);
      interval = null;
      toggleBtn.textContent = "▶";
  }

});