const questButtons = document.querySelectorAll(".quest-button");
const totalQuests = 4;

let completed = JSON.parse(localStorage.getItem("northstarQuests") || "[]");
let soundEnabled = localStorage.getItem("northstarSound") !== "off";

function updateDashboard() {
  const count = completed.length;
  document.getElementById("missionCount").innerHTML = `${count} <em>/ ${totalQuests}</em>`;
  document.getElementById("missionCounter").textContent = `${count} / ${totalQuests}`;

  document.getElementById("giftCount").innerHTML = `${count * 5} <em>/ 20</em>`;
  document.getElementById("giftProgress").style.width = `${count * 25}%`;
  document.getElementById("starCount").textContent = count * 100;
  document.getElementById("levelCount").textContent = String(Math.floor(count / 2) + 1).padStart(2, "0");

  questButtons.forEach((button, index) => {
    const done = completed.includes(index);
    button.textContent = done ? "COMPLETED ✓" : "START";
    button.classList.toggle("completed", done);
    button.disabled = done;
  });

  document.querySelectorAll(".achievement").forEach((item, index) => {
    item.classList.toggle("unlocked", completed.includes(index));
  });

  localStorage.setItem("northstarQuests", JSON.stringify(completed));
}

questButtons.forEach(button => {
  button.addEventListener("click", () => {
    const quest = Number(button.dataset.quest);
    if (completed.includes(quest)) return;

    completed.push(quest);
    updateDashboard();

    document.getElementById("gameMessage").textContent =
      "Mission recorded! Your adventure progress has been saved.";
  });
});

document.getElementById("playButton").addEventListener("click", () => {
  document.getElementById("gameMessage").textContent =
    "Welcome, explorer! The playable Christmas world is coming next.";
});

const soundButton = document.getElementById("soundButton");

function updateSoundButton() {
  soundButton.textContent = soundEnabled ? "♫ Sound: ON" : "♫ Sound: OFF";
}

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem("northstarSound", soundEnabled ? "on" : "off");
  updateSoundButton();
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

updateDashboard();
updateSoundButton();
