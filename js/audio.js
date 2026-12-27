(() => {
  let audioContext = null;
  let musicTimer = null;
  let noteIndex = 0;

  const melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.00, 698.46,
    523.25, 659.25, 783.99, 1046.50,
    880.00, 783.99, 659.25, 587.33
  ];

  function getContext() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function playTone(frequency, duration, volume, type = "sine") {
    if (localStorage.getItem("northstarSound") === "off") return;

    const ctx = getContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, volume),
      ctx.currentTime + 0.025
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      ctx.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration + 0.03);
  }

  function musicEnabled() {
    const toggle = document.getElementById("musicToggle");
    return toggle ? toggle.checked : true;
  }

  function musicVolume() {
    const slider = document.getElementById("musicVolume");
    return (slider ? Number(slider.value) : 50) / 100 * 0.07;
  }

  function effectsEnabled() {
    const toggle = document.getElementById("effectsToggle");
    return toggle ? toggle.checked : true;
  }

  function effectsVolume() {
    const slider = document.getElementById("effectsVolume");
    return (slider ? Number(slider.value) : 70) / 100 * 0.18;
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function startMusic() {
    getContext();
    stopMusic();

    if (!musicEnabled()) return;

    const playNextNote = () => {
      if (!musicEnabled()) {
        stopMusic();
        return;
      }

      playTone(melody[noteIndex], 0.28, musicVolume(), "sine");
      noteIndex = (noteIndex + 1) % melody.length;
    };

    playNextNote();
    musicTimer = setInterval(playNextNote, 360);
  }

  function effect(name) {
    if (!effectsEnabled()) return;

    const volume = effectsVolume();

    if (name === "gift") {
      playTone(880, 0.12, volume, "sine");
      setTimeout(() => playTone(1174.66, 0.18, volume, "sine"), 100);
    }

    if (name === "jump") {
      playTone(420, 0.13, volume * 0.65, "triangle");
    }

    if (name === "complete") {
      [523.25, 659.25, 783.99, 1046.50].forEach((note, i) => {
        setTimeout(() => playTone(note, 0.35, volume, "sine"), i * 150);
      });
    }
  }
    if (name === "correct") {
      playTone(783.99, 0.12, volume, "sine");
    }

    if (name === "wrong") {
      playTone(220, 0.25, volume, "triangle");
    }

    if (name === "countdown") {
      playTone(659.25, 0.08, volume * 0.6, "sine");
    }

    if (name === "level") {
      [523.25, 659.25, 783.99].forEach((note, i) => {
        setTimeout(() => playTone(note, 0.2, volume, "sine"), i * 120);
      });
    }
  window.northstarAudio = { startMusic, stopMusic, effect };

  document.addEventListener("DOMContentLoaded", () => {
    const music = document.getElementById("musicToggle");
    const effects = document.getElementById("effectsToggle");

    if (music) {
      music.addEventListener("change", () => {
        if (music.checked) startMusic();
        else stopMusic();
      });
    }

    if (effects) {
      effects.addEventListener("change", () => {
        localStorage.setItem("northstarSound", effects.checked ? "on" : "off");
      });
    }
  });
})();
