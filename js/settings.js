(() => {
  const $ = id => document.getElementById(id);

  const controls = {
    music: $("musicToggle"),
    musicVolume: $("musicVolume"),
    effects: $("effectsToggle"),
    effectsVolume: $("effectsVolume"),
    graphics: $("graphicsQuality")
  };

  const defaults = {
    music: true,
    musicVolume: 50,
    effects: true,
    effectsVolume: 70,
    graphics: "medium"
  };

  function load(key, fallback) {
    const value = localStorage.getItem("northstarSetting_" + key);
    return value === null ? fallback : value;
  }

  controls.music.checked = load("music", defaults.music) === "true";
  controls.musicVolume.value = load("musicVolume", defaults.musicVolume);
  controls.effects.checked = load("effects", defaults.effects) === "true";
  controls.effectsVolume.value = load("effectsVolume", defaults.effectsVolume);
  controls.graphics.value = load("graphics", defaults.graphics);

  function save(key, value) {
    localStorage.setItem("northstarSetting_" + key, String(value));
  }

  controls.music.addEventListener("change", () => {
    save("music", controls.music.checked);
  });

  controls.musicVolume.addEventListener("input", () => {
    save("musicVolume", controls.musicVolume.value);
  });

  controls.effects.addEventListener("change", () => {
    localStorage.setItem(
      "northstarSound",
      controls.effects.checked ? "on" : "off"
    );
    save("effects", controls.effects.checked);

    const button = $("soundButton");
    if (button) {
      button.textContent = controls.effects.checked
        ? "♫ Sound: ON"
        : "♫ Sound: OFF";
    }
  });

  controls.effectsVolume.addEventListener("input", () => {
    save("effectsVolume", controls.effectsVolume.value);
  });

  controls.graphics.addEventListener("change", () => {
    save("graphics", controls.graphics.value);
    window.dispatchEvent(new CustomEvent("northstarGraphicsChange", {
      detail: { quality: controls.graphics.value }
    }));
  });

  const soundButton = $("soundButton");

  if (soundButton) {
    soundButton.addEventListener("click", () => {
      setTimeout(() => {
        controls.effects.checked =
          localStorage.getItem("northstarSound") !== "off";
        save("effects", controls.effects.checked);
      }, 0);
    });
  }
})();
