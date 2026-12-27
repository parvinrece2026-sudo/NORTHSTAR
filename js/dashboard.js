
const questButtons = document.querySelectorAll(".quest-button");
const totalQuests = 4;

let completed = JSON.parse(
  localStorage.getItem("northstarQuests") || "[]"
);

let soundEnabled =
  localStorage.getItem("northstarSound") !== "off";

let giftsRecovered = Number(
  localStorage.getItem("northstarGifts") || 0
);

let starPoints = Number(
  localStorage.getItem("northstarPoints") || 0
);

// DASHBOARD

function updateDashboard() {
  const count = completed.length;

  document.getElementById("missionCount").innerHTML =
    `${count} <em>/ ${totalQuests}</em>`;

  document.getElementById("missionCounter").textContent =
    `${count} / ${totalQuests}`;

  document.getElementById("giftCount").innerHTML =
    `${giftsRecovered} <em>/ 20</em>`;

  document.getElementById("giftProgress").style.width =
    `${Math.min(giftsRecovered / 20 * 100, 100)}%`;

  document.getElementById("starCount").textContent = starPoints;

  document.getElementById("levelCount").textContent =
    String(Math.floor(count / 2) + 1).padStart(2, "0");

  questButtons.forEach((button, index) => {
    const done = completed.includes(index);

    button.textContent = done ? "COMPLETED ✓" : "START";
    button.classList.toggle("completed", done);
    button.disabled = done;
  });

  document.querySelectorAll(".achievement").forEach(
    (item, index) => {
      item.classList.toggle(
        "unlocked",
        completed.includes(index)
      );
    }
  );

  localStorage.setItem(
    "northstarQuests",
    JSON.stringify(completed)
  );

  localStorage.setItem(
    "northstarGifts",
    String(giftsRecovered)
  );

  localStorage.setItem(
    "northstarPoints",
    String(starPoints)
  );
}

// LIVE GIFT COUNTER

window.northstarGiftCollected = function () {
  if (giftsRecovered < 20) {
    giftsRecovered++;
    updateDashboard();
  }
};

// MISSION COMPLETION

window.northstarMissionComplete = function (
  questIndex,
  giftCount,
  points
) {
  if (!completed.includes(questIndex)) {
    completed.push(questIndex);

    starPoints += points;

    updateDashboard();

    const message = document.getElementById("gameMessage");

    if (message) {
      message.textContent =
        "Wonderful work! Your Christmas adventure continues!";
    }
  }
};

// GAME LAUNCH

function launchNorthstar() {
  const gameScreen = document.getElementById("gameScreen");

  document.getElementById("lightPuzzle").hidden = true;
  document.getElementById("northstarPuzzle").hidden = true;

  gameScreen.hidden = false;

  gameScreen.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  if (typeof window.northstarStartGame === "function") {
    window.northstarStartGame();
  }
}

document.getElementById("playButton").addEventListener(
  "click",
  launchNorthstar
);

// MISSION BUTTONS

questButtons.forEach(button => {
  button.addEventListener("click", () => {
    const quest = Number(button.dataset.quest);

    if (completed.includes(quest)) return;

    if (quest === 0 || quest === 1) {
      launchNorthstar();
    }
  });
});

// PAUSE GAME

document.getElementById("pauseGameButton").addEventListener(
  "click",
  () => {
    if (typeof window.northstarPauseGame === "function") {
      window.northstarPauseGame();
    }
  }
);

// RESTART GAME

document.getElementById("restartGameButton").addEventListener(
  "click",
  () => {
    if (typeof window.northstarStartGame === "function") {
      window.northstarStartGame();
    }
  }
);

// EXIT GAME

document.getElementById("exitGameButton").addEventListener(
  "click",
  () => {
    document.getElementById("gameScreen").hidden = true;

    document.getElementById("overview").scrollIntoView({
      behavior: "smooth"
    });
  }
);

// SOUND

const soundButton = document.getElementById("soundButton");

function updateSoundButton() {
  soundButton.textContent =
    soundEnabled ? "♫ Sound: ON" : "♫ Sound: OFF";
}

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;

  localStorage.setItem(
    "northstarSound",
    soundEnabled ? "on" : "off"
  );

  updateSoundButton();
});

// NAVIGATION

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});


// ======================================
// MISSION 3: FROZEN LIGHT CIRCUIT
// ======================================

const lightRounds = [
  { length: 5, time: 25, mode: "NORMAL", speed: 650 },
  { length: 7, time: 30, mode: "REVERSE ORDER", speed: 500 },
  { length: 9, time: 40, mode: "DECOY FLASHES", speed: 400 }
];

let lightRound = 0;
let lightSequence = [];
let lightInput = [];
let lightPlayback = [];
let lightPlaying = false;
let lightTimeLeft = 0;
let lightMistakes = 0;
let lightTimer = null;
let lightReplayTimer = null;

const lightButtons = document.querySelectorAll(".magic-light");
const lightStatus = document.getElementById("lightStatus");
const lightProgress = document.getElementById("lightProgress");
const lightStartButton = document.getElementById("startLightPuzzle");

function showLight(index) {
  const button = document.querySelector(
    `.magic-light[data-light="${index}"]`
  );

  if (!button) return;

  button.classList.add("active");

  setTimeout(() => {
    button.classList.remove("active");
  }, 350);
}

function getLightExpected() {
  const settings = lightRounds[lightRound];

  return settings.mode === "REVERSE ORDER"
    ? [...lightSequence].reverse()
    : [...lightSequence];
}

function updateLightStatus() {
  lightProgress.textContent =
    `ROUND ${lightRound + 1}/3 | ` +
    `STEPS ${lightInput.length}/${lightSequence.length} | ` +
    `MISTAKES ${lightMistakes}/3 | ` +
    `TIME ${lightTimeLeft}s`;
}

function startLightTimer() {
  clearInterval(lightTimer);

  lightTimer = setInterval(() => {
    lightTimeLeft--;
    updateLightStatus();

    if (lightTimeLeft <= 0) {
      clearInterval(lightTimer);
      lightTimer = null;
      lightPlaying = false;

      lightStatus.textContent =
        "TIME UP! The frozen circuit has shut down.";

      lightStartButton.textContent = "RESTART CIRCUIT";
    }
  }, 1000);
}

function playLightSequence() {
  clearInterval(lightTimer);
  lightPlaying = true;
  lightInput = [];

  const settings = lightRounds[lightRound];

  lightStatus.textContent =
    settings.mode === "REVERSE ORDER"
      ? "MEMORIZE THE LIGHTS. ENTER THEM BACKWARDS!"
      : settings.mode === "DECOY FLASHES"
        ? "WARNING: IGNORE THE DECOY FLASHES!"
        : "MEMORIZE THE LIGHT SEQUENCE!";

  updateLightStatus();

  let step = 0;

  function next() {
    if (step >= lightPlayback.length) {
      lightPlaying = false;

      lightStatus.textContent =
        settings.mode === "REVERSE ORDER"
          ? "YOUR TURN! REPEAT THE LIGHTS BACKWARDS."
          : settings.mode === "DECOY FLASHES"
            ? "YOUR TURN! IGNORE THE DECOYS YOU SAW."
            : "YOUR TURN! REPEAT THE SEQUENCE.";

      startLightTimer();
      return;
    }

    const item = lightPlayback[step];

    showLight(item.index);

    if (item.decoy) {
      lightStatus.textContent = "DECOY FLASH! DO NOT COUNT IT!";
    }

    step++;

    lightReplayTimer = setTimeout(
      next,
      settings.speed
    );
  }

  lightReplayTimer = setTimeout(next, 600);
}

function replayLightSequence() {
  clearInterval(lightTimer);
  lightTimer = null;

  clearTimeout(lightReplayTimer);

  lightReplayTimer = setTimeout(
    playLightSequence,
    600
  );
}

function startLightPuzzle() {
  if (completed.includes(2)) return;

  clearInterval(lightTimer);
  clearTimeout(lightReplayTimer);

  lightRound = 0;
  lightMistakes = 0;

  lightStartButton.textContent = "RESTART CIRCUIT";

  beginLightRound();
}

function beginLightRound() {
  clearInterval(lightTimer);
  clearTimeout(lightReplayTimer);

  lightInput = [];
  lightSequence = [];
  lightPlayback = [];
  lightMistakes = 0;
  lightPlaying = true;

  const settings = lightRounds[lightRound];

  lightTimeLeft = settings.time;

  for (let i = 0; i < settings.length; i++) {
    lightSequence.push(
      Math.floor(Math.random() * 4)
    );
  }

  lightPlayback = lightSequence.map(index => ({
    index,
    decoy: false
  }));

  // Final round: insert extra flashes that must be ignored.
  if (settings.mode === "DECOY FLASHES") {
    const expanded = [];

    lightSequence.forEach((index, position) => {
      expanded.push({ index, decoy: false });

      if (position === 1 || position === 4 || position === 7) {
        let decoyIndex = Math.floor(Math.random() * 4);

        expanded.push({
          index: decoyIndex,
          decoy: true
        });
      }
    });

    lightPlayback = expanded;
  }

  lightStatus.textContent =
    `FROZEN CIRCUIT — ROUND ${lightRound + 1}: ${settings.mode}`;

  lightProgress.textContent =
    `Memorize ${settings.length} lights. ${settings.time} seconds available.`;

  lightReplayTimer = setTimeout(
    playLightSequence,
    800
  );
}

lightStartButton.addEventListener(
  "click",
  startLightPuzzle
);
lightButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (lightPlaying || completed.includes(2)) return;
    if (!lightTimer) return;

    const selected = Number(button.dataset.light);

    showLight(selected);

    const expected = getLightExpected();
    const position = lightInput.length;

    // WRONG LIGHT
    if (selected !== expected[position]) {

      if (window.northstarAudio) {
        window.northstarAudio.effect("wrong");
      }

      lightMistakes++;
      lightInput = [];

      if (lightMistakes >= 3) {
        clearInterval(lightTimer);
        lightTimer = null;
        lightPlaying = false;

        lightStatus.textContent =
          "CIRCUIT OVERLOADED! Three mistakes used.";

        lightStartButton.textContent = "TRY AGAIN";
        return;
      }

      lightStatus.textContent =
        `WRONG LIGHT! Mistake ${lightMistakes}/3.`;

      updateLightStatus();
      replayLightSequence();
      return;
    }

    // CORRECT LIGHT
    if (window.northstarAudio) {
      window.northstarAudio.effect("correct");
    }

    lightInput.push(selected);
    updateLightStatus();

    // ROUND COMPLETED
    if (lightInput.length === expected.length) {
      clearInterval(lightTimer);
      lightTimer = null;
      lightPlaying = true;

      lightRound++;

      // FINAL MISSION COMPLETED
      if (lightRound >= lightRounds.length) {

        if (window.northstarAudio) {
          window.northstarAudio.effect("complete");
        }

        lightStatus.textContent =
          "ALL FROZEN CIRCUITS RESTORED!";

        lightProgress.textContent =
          "MISSION 3 COMPLETE — 700 POINTS!";

        lightPlaying = false;
        lightStartButton.textContent = "COMPLETED";

        window.northstarMissionComplete(2, 0, 700);
        return;
      }

      // NEXT ROUND
      if (window.northstarAudio) {
        window.northstarAudio.effect("level");
      }

      lightStatus.textContent =
        "CIRCUIT RESTORED! PREPARING THE NEXT CHALLENGE...";

      lightReplayTimer = setTimeout(
        beginLightRound,
        1400
      );
    }
  });
});
// ======================================
// MISSION 4: NORTHSTAR CONSTELLATION
// ======================================

const starRounds = [
  { length: 4, time: 25, mode: "DISCOVER" },
  { length: 5, time: 25, mode: "REVERSE ORBIT" },
  { length: 7, time: 35, mode: "MIRRORED CONSTELLATION" }
];

const starPatterns = [
  [2, 0, 4, 1],
  [3, 1, 4, 0, 2],
  [2, 4, 0, 3, 1, 4, 2]
];

let starRound = 0;
let starSequence = [];
let starInput = [];
let starPlaying = false;
let starTimeLeft = 0;
let starMistakes = 0;
let starTimer = null;
let starReplayTimer = null;

const starButtons = document.querySelectorAll(".north-star");
const starStatus = document.getElementById("starStatus");
const starProgress = document.getElementById("starProgress");
const starStartButton = document.getElementById("startNorthstar");

function showNorthStar(index) {
  const button = document.querySelector(
    `.north-star[data-star="${index}"]`
  );

  if (!button) return;

  button.classList.add("active");

  setTimeout(() => {
    button.classList.remove("active");
  }, 400);
}

function getExpectedStarSequence() {
  const settings = starRounds[starRound];

  if (settings.mode === "REVERSE ORBIT") {
    return [...starSequence].reverse();
  }

  if (settings.mode === "MIRRORED CONSTELLATION") {
    return starSequence.map(index => 4 - index);
  }

  return [...starSequence];
}

function updateStarStatus() {
  starProgress.textContent =
    `ROUND ${starRound + 1}/3 | ` +
    `STARS ${starInput.length}/${starSequence.length} | ` +
    `MISTAKES ${starMistakes}/3 | ` +
    `TIME ${starTimeLeft}s`;
}

function startStarTimer() {
  clearInterval(starTimer);

  starTimer = setInterval(() => {
    starTimeLeft--;
    updateStarStatus();

    if (starTimeLeft <= 0) {
      clearInterval(starTimer);
      starTimer = null;
      starPlaying = false;

      starStatus.textContent =
        "CONSTELLATION LOST! THE NORTHSTAR IS FADING.";

      starStartButton.textContent = "RESTART TRIAL";
    }
  }, 1000);
}

function playStarSequence() {
  clearInterval(starTimer);
  starPlaying = true;
  starInput = [];

  const settings = starRounds[starRound];

  starStatus.textContent =
    settings.mode === "REVERSE ORBIT"
      ? "MEMORIZE THE STARS. TRACE THEM BACKWARDS!"
      : settings.mode === "MIRRORED CONSTELLATION"
        ? "WARNING! THE FINAL CONSTELLATION IS MIRRORED!"
        : "OBSERVE THE CONSTELLATION CAREFULLY!";

  updateStarStatus();

  let step = 0;

  function next() {
    if (step >= starSequence.length) {
      starPlaying = false;

      starStatus.textContent =
        settings.mode === "REVERSE ORBIT"
          ? "TRACE THE CONSTELLATION BACKWARDS!"
          : settings.mode === "MIRRORED CONSTELLATION"
            ? "TRACE THE MIRRORED STAR POSITIONS!"
            : "YOUR TURN! REBUILD THE CONSTELLATION.";

      startStarTimer();
      return;
    }

    showNorthStar(starSequence[step]);

    step++;

    starReplayTimer = setTimeout(next, 650);
  }

  starReplayTimer = setTimeout(next, 700);
}

function startNorthstar() {
  if (completed.includes(3)) return;

  clearInterval(starTimer);
  clearTimeout(starReplayTimer);

  starRound = 0;
  starMistakes = 0;

  starStartButton.textContent = "RESTART TRIAL";

  beginStarRound();
}

function beginStarRound() {
  clearInterval(starTimer);
  clearTimeout(starReplayTimer);

  starInput = [];
  starMistakes = 0;
  starPlaying = true;

  const settings = starRounds[starRound];

  starSequence = starPatterns[starRound].slice();
  starTimeLeft = settings.time;

  starStatus.textContent =
    `NORTHSTAR TRIAL — ROUND ${starRound + 1}: ${settings.mode}`;

  starProgress.textContent =
    `Discover ${settings.length} stars. ${settings.time} seconds available.`;

  starReplayTimer = setTimeout(
    playStarSequence,
    800
  );
}

starStartButton.addEventListener(
  "click",
  startNorthstar
);

starButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (starPlaying || completed.includes(3)) return;
    if (!starTimer) return;

    const selected = Number(button.dataset.star);

    showNorthStar(selected);

    const expected = getExpectedStarSequence();
    const position = starInput.length;

    // WRONG STAR
    if (selected !== expected[position]) {

      if (window.northstarAudio) {
        window.northstarAudio.effect("wrong");
      }

      starMistakes++;
      starInput = [];

      if (starMistakes >= 3) {
        clearInterval(starTimer);
        starTimer = null;
        starPlaying = false;

        starStatus.textContent =
          "CONSTELLATION LOST! THREE MISTAKES USED.";

        starStartButton.textContent = "TRY AGAIN";
        return;
      }

      starStatus.textContent =
        `WRONG STAR! Mistake ${starMistakes}/3.`;

      updateStarStatus();

      clearInterval(starTimer);
      starTimer = null;

      clearTimeout(starReplayTimer);

      starReplayTimer = setTimeout(
        playStarSequence,
        600
      );

      return;
    }

    // CORRECT STAR
    if (window.northstarAudio) {
      window.northstarAudio.effect("correct");
    }

    starInput.push(selected);
    updateStarStatus();

    // ROUND COMPLETED
    if (starInput.length === expected.length) {
      clearInterval(starTimer);
      starTimer = null;
      starPlaying = true;

      starRound++;

      // FINAL MISSION COMPLETED
      if (starRound >= starRounds.length) {

        if (window.northstarAudio) {
          window.northstarAudio.effect("complete");
        }

        starStatus.textContent =
          "THE NORTHSTAR HAS BEEN RESTORED!";

        starProgress.textContent =
          "FINAL MISSION COMPLETE — 1000 POINTS!";

        starPlaying = false;
        starStartButton.textContent = "COMPLETED";

        window.northstarMissionComplete(3, 0, 1000);
        return;
      }

      // NEXT ROUND
      if (window.northstarAudio) {
        window.northstarAudio.effect("level");
      }

      starStatus.textContent =
        "CONSTELLATION DISCOVERED! NEXT ORBIT APPROACHING...";

      starReplayTimer = setTimeout(
        beginStarRound,
        1400
      );
    }
  });
});
// OPEN MISSION 4

questButtons[3].addEventListener("click", () => {
  if (completed.includes(3)) return;

  clearInterval(starTimer);
  clearTimeout(starReplayTimer);
  starTimer = null;
  starPlaying = false;

  document.getElementById("gameScreen").hidden = true;
  document.getElementById("lightPuzzle").hidden = true;

  const puzzle = document.getElementById("northstarPuzzle");
  puzzle.hidden = false;

  puzzle.scrollIntoView({ behavior: "smooth" });
});

// EXIT MISSION 4

document.getElementById("exitNorthstarButton").addEventListener(
  "click",
  () => {
    clearInterval(starTimer);
    clearTimeout(starReplayTimer);

    starTimer = null;
    starPlaying = false;

    document.getElementById("northstarPuzzle").hidden = true;

    document.getElementById("overview").scrollIntoView({
      behavior: "smooth"
    });
  }
);

// INITIALIZE

updateDashboard();
updateSoundButton();

// ======================================
// MISSION 3: RESTORE CHRISTMAS LIGHTS
// ======================================

questButtons[2].addEventListener("click", () => {
  if (completed.includes(2)) return;

  if (typeof window.northstarPauseGame === "function") {
    window.northstarPauseGame();
  }

  clearInterval(lightTimer);
  clearTimeout(lightReplayTimer);

  lightTimer = null;
  lightPlaying = false;

  document.getElementById("gameScreen").hidden = true;
  document.getElementById("northstarPuzzle").hidden = true;

  const puzzle = document.getElementById("lightPuzzle");
  puzzle.hidden = false;

  puzzle.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

// EXIT MISSION 3

document.getElementById("exitPuzzleButton").addEventListener("click", () => {
  clearInterval(lightTimer);
  clearTimeout(lightReplayTimer);

  lightTimer = null;
  lightPlaying = false;

  document.getElementById("lightPuzzle").hidden = true;

  document.getElementById("overview").scrollIntoView({
    behavior: "smooth"
  });
});

