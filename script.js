(() => {
  "use strict";

  const content = window.GIFT_CONTENT;
  const scenes = Array.from(document.querySelectorAll("[data-scene]"))
    .filter((scene) => content.countdownEnabled || scene.dataset.scene !== "1");
  const progressFill = document.getElementById("progress-fill");
  const progressLabel = document.getElementById("progress-label");
  const sceneCount = scenes.length;
  let currentScene = 0;
  let countdownTimer;

  function createSnow() {
    const snow = document.getElementById("snow");
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 45; index += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.style.setProperty("--left", `${Math.random() * 100}%`);
      flake.style.setProperty("--size", `${2 + Math.random() * 3}px`);
      flake.style.setProperty("--opacity", `${0.25 + Math.random() * 0.6}`);
      flake.style.setProperty("--duration", `${8 + Math.random() * 13}s`);
      flake.style.setProperty("--delay", `${Math.random() * -20}s`);
      fragment.appendChild(flake);
    }
    snow.appendChild(fragment);
  }

  function showScene(index, animate = true) {
    if (index < 0 || index >= sceneCount || index === currentScene) return;
    const previous = scenes[currentScene];
    const next = scenes[index];
    const revealLetter = index === 4 && !document.getElementById("letter-card").classList.contains("is-revealed");

    if (!animate) {
      previous.hidden = true;
      next.hidden = false;
      next.classList.add("is-active");
      currentScene = index;
      updateProgress();
      if (revealLetter) window.setTimeout(() => document.getElementById("letter-card").classList.add("is-revealed"), 80);
      return;
    }

    previous.classList.add("is-leaving");
    window.setTimeout(() => {
      previous.hidden = true;
      previous.classList.remove("is-active", "is-leaving");
      next.hidden = false;
      next.classList.add("is-active");
      currentScene = index;
      updateProgress();
      if (revealLetter) window.setTimeout(() => document.getElementById("letter-card").classList.add("is-revealed"), 80);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 240);
  }

  function updateProgress() {
    progressFill.style.width = `${((currentScene + 1) / sceneCount) * 100}%`;
    progressLabel.textContent = `sorpresa ${currentScene + 1} de ${sceneCount}`;
  }

  function getSceneIndex(sceneId) {
    return scenes.findIndex((scene) => scene.dataset.scene === sceneId);
  }

  function updateCountdown() {
    if (content.countdownPreviewComplete) {
      ["days", "hours", "minutes", "seconds"].forEach((unit) => {
        document.getElementById(unit).textContent = "00";
      });
      document.getElementById("arrived-message").hidden = false;
      document.getElementById("countdown-caption").textContent = "La magia ya está aquí.";
      return;
    }

    const now = new Date();
    const christmasEve = new Date(now.getFullYear(), 11, 24);
    const isChristmasEve = now.getMonth() === 11 && now.getDate() === 24;
    if (now >= christmasEve && !isChristmasEve) christmasEve.setFullYear(christmasEve.getFullYear() + 1);

    const remaining = Math.max(0, christmasEve.getTime() - now.getTime());
    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    document.getElementById("days").textContent = String(days).padStart(2, "0");
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
    document.getElementById("arrived-message").hidden = !isChristmasEve;
    document.getElementById("countdown-caption").textContent = isChristmasEve
      ? "La magia ya está aquí."
      : "Falta poquito para la magia...";
  }

  function renderLetter() {
    const letterContent = document.getElementById("letter-content");
    const fragment = document.createDocumentFragment();
    [...content.letter, content.signature].forEach((text, index) => {
      const paragraph = document.createElement("p");
      paragraph.className = "letter-paragraph";
      paragraph.textContent = text;
      if (index === content.letter.length) paragraph.classList.add("letter-paragraph--signature");
      fragment.appendChild(paragraph);
    });
    letterContent.appendChild(fragment);
  }

  function renderMemories() {
    const grid = document.getElementById("memory-grid");
    const fragment = document.createDocumentFragment();

    content.memories.slice(0, 6).forEach((memory, index) => {
      const card = document.createElement("article");
      card.className = "memory-card";

      const input = document.createElement("input");
      input.className = "upload-input";
      input.type = "file";
      input.accept = "image/*";
      input.id = `memory-upload-${index}`;
      input.setAttribute("aria-label", `Elegir foto para el recuerdo ${index + 1}`);

      const photo = document.createElement("button");
      photo.className = `memory-photo memory-photo--${memory.scene}`;
      photo.type = "button";
      photo.setAttribute("aria-label", `Añadir una foto: ${memory.caption}`);
      photo.setAttribute("aria-controls", input.id);
      photo.innerHTML = '<span class="memory-photo__icon" aria-hidden="true">✳</span><span class="memory-photo__label">añadir foto</span>';
      const image = document.createElement("img");
      image.className = "memory-photo__image";
      image.alt = `Fotografía: ${memory.caption}`;
      image.hidden = true;
      photo.prepend(image);
      if (memory.image) {
        image.src = memory.image;
        image.hidden = false;
        photo.querySelector(".memory-photo__icon").hidden = true;
        photo.querySelector(".memory-photo__label").textContent = "cambiar foto";
        image.addEventListener("error", () => {
          const status = document.getElementById("memory-status");
          status.textContent = `No se pudo cargar la foto "${memory.image}". Revisa la ruta en content.js.`;
          status.hidden = false;
        }, { once: true });
      }
      photo.addEventListener("click", () => input.click());
      input.addEventListener("change", () => {
        const file = input.files && input.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
          const status = document.getElementById("memory-status");
          status.textContent = "El archivo elegido no parece ser una imagen. Prueba con JPG, PNG o WEBP.";
          status.hidden = false;
          input.value = "";
          return;
        }
        const status = document.getElementById("memory-status");
        status.hidden = true;
        const reader = new FileReader();
        reader.addEventListener("load", () => {
          photo.classList.add("memory-photo--uploaded");
          image.src = reader.result;
          image.hidden = false;
          photo.querySelector(".memory-photo__icon").hidden = true;
          photo.querySelector(".memory-photo__label").textContent = "cambiar foto";
          photo.setAttribute("aria-label", `Cambiar foto: ${memory.caption}`);
        });
        reader.addEventListener("error", () => {
          status.textContent = "No se pudo abrir esa imagen. Elige otro archivo e inténtalo de nuevo.";
          status.hidden = false;
        });
        reader.readAsDataURL(file);
        input.value = "";
      });

      const caption = document.createElement("span");
      caption.className = "memory-caption";
      caption.contentEditable = "true";
      caption.setAttribute("role", "textbox");
      caption.setAttribute("aria-label", `Editar texto del recuerdo ${index + 1}`);
      caption.setAttribute("spellcheck", "false");
      caption.textContent = memory.caption;
      caption.addEventListener("input", () => {
        image.alt = `Fotografía: ${caption.textContent.trim() || `recuerdo ${index + 1}`}`;
      });

      card.append(input, photo, caption);
      fragment.appendChild(card);
    });

    grid.appendChild(fragment);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    switch (button.dataset.action) {
      case "next":
        showScene(currentScene + 1);
        break;
      case "back":
        showScene(currentScene - 1);
        break;
      case "reveal-letter":
        showScene(getSceneIndex("4"));
        break;
      case "restart":
        document.getElementById("gift-box").classList.remove("is-open");
        document.getElementById("gift-box").disabled = false;
        document.getElementById("gift-hint").hidden = false;
        document.getElementById("letter-preview").hidden = true;
        document.getElementById("letter-card").classList.remove("is-revealed");
        showScene(0);
        break;
      default:
        break;
    }
  });

  document.getElementById("gift-box").addEventListener("click", (event) => {
    const box = event.currentTarget;
    if (box.classList.contains("is-open")) return;
    box.classList.add("is-open");
    box.disabled = true;
    document.getElementById("gift-hint").hidden = true;
    window.setTimeout(() => {
      document.getElementById("letter-preview").hidden = false;
    }, 420);
  });

  createSnow();
  updateProgress();
  renderLetter();
  renderMemories();
  if (content.countdownEnabled) {
    updateCountdown();
    if (!content.countdownPreviewComplete) {
      countdownTimer = window.setInterval(updateCountdown, 1000);
      window.addEventListener("pagehide", () => window.clearInterval(countdownTimer), { once: true });
    }
  }
})();
