(() => {
  const openButton = document.getElementById("open-settings-button");
  const overlay = document.getElementById("settings-overlay");
  const closeButton = document.getElementById("settings-close-button");
  const paletteGrid = document.getElementById("settings-palette-grid");
  const navigationButton = document.getElementById("settings-interface-colors");
  if (!openButton || !overlay || !closeButton || !paletteGrid || !navigationButton) return;

  const palettes = [
    ["ocean", "Deep Ocean"], ["ember", "Ember"], ["forest", "Forest"],
    ["green", "Green"], ["yellow", "Yellow"], ["red", "Red"],
    ["blue", "Blue"], ["purple", "Purple"], ["light", "Light"],
    ["dark", "Dark"], ["turquoise", "Turquoise"], ["gray", "Gray"]
  ];
  const paletteClasses = palettes.map(([key]) => "palette-" + key);
  const storageKey = "alfacodenow.interfacePalette";
  let activePalette = "ocean";

  try {
    const savedPalette = localStorage.getItem(storageKey);
    if (palettes.some(([key]) => key === savedPalette)) activePalette = savedPalette;
  } catch (error) {
    console.warn("Interface palette preference could not be read:", error);
  }

  function applyPalette(key) {
    if (!palettes.some(([palette]) => palette === key)) return;
    document.body.classList.remove(...paletteClasses);
    document.body.classList.add("palette-" + key);
    activePalette = key;
    try {
      localStorage.setItem(storageKey, key);
    } catch (error) {
      console.warn("Interface palette preference could not be saved:", error);
    }
    renderPalettes();
  }

  function renderPalettes() {
    paletteGrid.replaceChildren();
    palettes.forEach(([key, name]) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "settings-palette-card palette-" + key + (key === activePalette ? " is-selected" : "");
      card.setAttribute("aria-pressed", String(key === activePalette));

      const title = document.createElement("span");
      title.className = "settings-palette-card-title";
      const label = document.createElement("span");
      label.textContent = name;
      title.appendChild(label);
      if (key === activePalette) {
        const selected = document.createElement("small");
        selected.textContent = "Selected";
        title.appendChild(selected);
      }

      const strip = document.createElement("span");
      strip.className = "color-strip";
      strip.setAttribute("aria-hidden", "true");
      for (let index = 0; index < 6; index += 1) {
        const chip = document.createElement("span");
        chip.className = "color-chip";
        strip.appendChild(chip);
      }
      card.append(title, strip);
      card.addEventListener("click", () => applyPalette(key));
      paletteGrid.appendChild(card);
    });
  }

  function openSettings() {
    overlay.hidden = false;
    closeButton.focus();
  }
  function closeSettings() {
    overlay.hidden = true;
    openButton.focus();
  }

  openButton.addEventListener("click", openSettings);
  closeButton.addEventListener("click", closeSettings);
  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeSettings();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) closeSettings();
  });
  navigationButton.addEventListener("click", () => {
    navigationButton.setAttribute("aria-current", "page");
  });

  document.body.classList.add("palette-" + activePalette);
  renderPalettes();
})();
