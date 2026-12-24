(() => {
  "use strict";

  // ===========================
  // 1. DEFAULT CONTENT & URL PERSONALIZATION
  // ===========================
  const PRESETS = {
    warm:
      "May your holidays sparkle with warmth, laughter, and cozy moments surrounded by the people who mean the most to you. Wishing you peace, joy, and bright beginnings in the new year!",
    family:
      "There is no greater gift than having you in my life. Wishing you a cozy, love-filled Christmas packed with laughter, warm memories, and everything that makes your heart happy.",
    friends:
      "So grateful for your friendship this year and always! Wishing you a Merry Christmas filled with good food, big laughs, and unforgettable holiday moments.",
    romantic:
      "You make every season feel magical, especially this one. Merry Christmas, my love—here’s to cozy nights, sparkling lights, and many more holidays together.",
    work:
      "Wishing you a wonderful Christmas and a restful holiday break! Thank you for a great year of collaboration—may the new year bring you continued success and happiness.",
    faith:
      "May the peace, hope, and wonder of Christmas fill your home and heart today. Wishing you abundant blessings, grace, and joy throughout the coming year.",
    fun:
      "Wishing you a Christmas filled with endless hot cocoa, twinkling lights, great company, and gifts that actually fit! Have the merriest, brightest holiday season ever!",
    short:
      "Wishing you a magical Merry Christmas and a joyful New Year filled with love, health, and happiness!"
  };

  const state = {
    to: "Friend",
    from: "Someone Special",
    msg: PRESETS.warm,
    isOpen: false,
    lightModeIndex: 0,
    lightModes: ["festive", "gold", "aurora"],
    flurryBoost: 0,
    windTarget: 0.25,
    windCurrent: 0.25
  };

  const els = {
    stars: document.getElementById("stars"),
    snowCanvas: document.getElementById("snow-canvas"),
    fxCanvas: document.getElementById("fx-canvas"),
    envelopeWrapper: document.getElementById("envelope-wrapper"),
    openCardBtn: document.getElementById("open-card-btn"),
    greetingCard: document.getElementById("greeting-card"),
    envelopeTo: document.getElementById("envelope-to"),
    cardTo: document.getElementById("card-to"),
    cardMsg: document.getElementById("card-message"),
    cardFrom: document.getElementById("card-from"),
    treeTrigger: document.getElementById("tree-trigger"),
    btnMusic: document.getElementById("btn-music"),
    btnLights: document.getElementById("btn-lights"),
    btnFlurry: document.getElementById("btn-flurry"),
    btnPersonalize: document.getElementById("btn-personalize"),
    btnSparkle: document.getElementById("btn-sparkle"),
    btnReplay: document.getElementById("btn-replay"),
    modalBackdrop: document.getElementById("modal-backdrop"),
    modalClose: document.getElementById("modal-close"),
    personalizeForm: document.getElementById("personalize-form"),
    inputTo: document.getElementById("input-to"),
    inputFrom: document.getElementById("input-from"),
    inputMsg: document.getElementById("input-msg"),
    shareUrl: document.getElementById("share-url"),
    btnCopyLink: document.getElementById("btn-copy-link"),
    presetChips: document.getElementById("preset-chips")
  };

  const WISH_SALT = "merry-xmas-2026-snow-magic";

  function xorBytes(bytes, keyStr) {
    const keyBytes = new TextEncoder().encode(keyStr);
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
    }
    return out;
  }

  function encodeWishPayload(payload) {
    const json = JSON.stringify(payload);
    const bytes = xorBytes(new TextEncoder().encode(json), WISH_SALT);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeWishPayload(token) {
    try {
      let base64 = token.replace(/-/g, "+").replace(/_/g, "/");
      while (base64.length % 4) base64 += "=";
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const json = new TextDecoder().decode(xorBytes(bytes, WISH_SALT));
      const data = JSON.parse(json);
      return data && typeof data === "object" ? data : null;
    } catch {
      return null;
    }
  }

  function readParams() {
    const params = new URLSearchParams(window.location.search);
    const encoded = (params.get("w") || "").trim();
    if (encoded) {
      const data = decodeWishPayload(encoded);
      if (data) {
        if (typeof data.t === "string" && data.t.trim()) state.to = data.t.trim().slice(0, 40);
        if (typeof data.f === "string" && data.f.trim()) state.from = data.f.trim().slice(0, 40);
        if (typeof data.m === "string" && data.m.trim()) state.msg = data.m.trim().slice(0, 260);
        return;
      }
    }

    // Fallback for plain query links if shared manually
    const to = (params.get("to") || "").trim();
    const from = (params.get("from") || "").trim();
    const msg = (params.get("msg") || "").trim();
    if (to) state.to = to.slice(0, 40);
    if (from) state.from = from.slice(0, 40);
    if (msg) state.msg = msg.slice(0, 260);
  }

  function renderWishText() {
    const recipient = state.to || "Friend";
    els.envelopeTo.textContent = recipient === "Friend" ? "For You" : `For ${recipient}`;
    els.cardTo.textContent = `Dear ${recipient},`;
    els.cardMsg.textContent = state.msg || PRESETS.warm;
    els.cardFrom.textContent = state.from || "Someone Special";
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.search = "";
    const payload = {};
    const to = els.inputTo.value.trim();
    const from = els.inputFrom.value.trim();
    const msg = els.inputMsg.value.trim();
    if (to) payload.t = to;
    if (from) payload.f = from;
    if (msg && msg !== PRESETS.warm) payload.m = msg;
    if (Object.keys(payload).length > 0) {
      url.searchParams.set("w", encodeWishPayload(payload));
    }
    return url.toString();
  }

  // ===========================
  // 2. TWINKLING STARFIELD
  // ===========================
  function createStars() {
    const frag = document.createDocumentFragment();
    const count = Math.min(95, Math.floor(window.innerWidth / 14));
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "star";
      const size = (Math.random() * 2.2 + 1).toFixed(1);
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.top = `${(Math.random() * 68).toFixed(2)}%`;
      s.style.setProperty("--dur", `${(Math.random() * 3.5 + 2).toFixed(2)}s`);
      s.style.setProperty("--delay", `${(Math.random() * 4).toFixed(2)}s`);
      frag.appendChild(s);
    }
    els.stars.appendChild(frag);
  }

  // ===========================
  // 3. LAYERED SNOWFALL & SPARKLE FX CANVASES
  // ===========================
  const snowCtx = els.snowCanvas.getContext("2d");
  const fxCtx = els.fxCanvas.getContext("2d");
  let width = 0;
  let height = 0;
  let flakes = [];
  let sparkles = [];
  let shootingStars = [];

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    [els.snowCanvas, els.fxCanvas].forEach((canvas) => {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    });

    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initSnowflakes();
  }

  function initSnowflakes() {
    const count = Math.min(160, Math.max(70, Math.floor(width / 9)));
    flakes = Array.from({ length: count }, () => {
      const layer = Math.random(); // 0 = far, 1 = foreground bokeh
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer > 0.85 ? Math.random() * 3.4 + 2.4 : Math.random() * 2 + 0.8,
        speedY: layer > 0.85 ? Math.random() * 1.1 + 0.85 : Math.random() * 0.85 + 0.35,
        swayAmp: Math.random() * 0.9 + 0.25,
        swayFreq: Math.random() * 0.015 + 0.005,
        phase: Math.random() * Math.PI * 2,
        alpha: layer > 0.85 ? Math.random() * 0.35 + 0.45 : Math.random() * 0.55 + 0.25
      };
    });
  }

  function spawnSparkleBurst(x, y, count = 28) {
    const palette = ["#ffe8a3", "#ffd166", "#ffffff", "#ff6b6b", "#72efdd", "#f7d070"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = Math.random() * 4.4 + 1.4;
      sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: Math.random() * 3.2 + 1.4,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
        decay: Math.random() * 0.018 + 0.014,
        twinkle: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnShootingStar() {
    if (shootingStars.length >= 2) return;
    shootingStars.push({
      x: Math.random() * width * 0.7 + width * 0.15,
      y: Math.random() * height * 0.28 + 20,
      vx: (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 6 + 7),
      vy: Math.random() * 2.5 + 2.2,
      life: 1
    });
  }

  let tick = 0;
  function animate() {
    tick++;
    state.windCurrent += (state.windTarget - state.windCurrent) * 0.03;
    if (state.flurryBoost > 0.01) {
      state.flurryBoost *= 0.985;
    } else {
      state.flurryBoost = 0;
    }

    // Draw Snow
    snowCtx.clearRect(0, 0, width, height);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const boost = 1 + state.flurryBoost * 2.6;
      f.y += f.speedY * boost;
      f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp + state.windCurrent * boost;

      if (f.y > height + 10) {
        f.y = -10;
        f.x = Math.random() * width;
      }
      if (f.x > width + 10) f.x = -10;
      if (f.x < -10) f.x = width + 10;

      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(240, 248, 255, ${f.alpha})`;
      snowCtx.fill();
    }

    // Draw Sparkles & Shooting Stars
    fxCtx.clearRect(0, 0, width, height);

    if (Math.random() < 0.0045) {
      spawnShootingStar();
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.life -= 0.025;

      const grad = fxCtx.createLinearGradient(st.x, st.y, st.x - st.vx * 8, st.y - st.vy * 8);
      grad.addColorStop(0, `rgba(255, 248, 220, ${st.life})`);
      grad.addColorStop(1, "rgba(255, 248, 220, 0)");

      fxCtx.strokeStyle = grad;
      fxCtx.lineWidth = 2;
      fxCtx.beginPath();
      fxCtx.moveTo(st.x, st.y);
      fxCtx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
      fxCtx.stroke();

      if (st.life <= 0) shootingStars.splice(i, 1);
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055; // gentle gravity
      p.vx *= 0.985;
      p.life -= p.decay;
      p.twinkle += 0.25;

      if (p.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      const alpha = Math.max(0, p.life * (0.75 + 0.25 * Math.sin(p.twinkle)));
      fxCtx.save();
      fxCtx.globalAlpha = alpha;
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      // 4-point star sparkle
      const r = p.size;
      fxCtx.translate(p.x, p.y);
      fxCtx.moveTo(0, -r * 1.4);
      fxCtx.quadraticCurveTo(0, 0, r * 1.4, 0);
      fxCtx.quadraticCurveTo(0, 0, 0, r * 1.4);
      fxCtx.quadraticCurveTo(0, 0, -r * 1.4, 0);
      fxCtx.quadraticCurveTo(0, 0, 0, -r * 1.4);
      fxCtx.fill();
      fxCtx.restore();
    }

    requestAnimationFrame(animate);
  }

  // ===========================
  // 4. WEB AUDIO MUSIC BOX ("We Wish You a Merry Christmas")
  // ===========================
  const musicBox = {
    ctx: null,
    isPlaying: false,
    userMuted: false,
    timerId: null,
    step: 0,
    // Frequency map (Hz)
    N: {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0,
      A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
    },
    // [note, beats]
    melody: [
      ["G4", 1],
      ["C5", 1], ["C5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 0.5],
      ["A4", 1], ["A4", 1], ["A4", 1],
      ["D5", 1], ["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 0.5],
      ["B4", 1], ["G4", 1], ["G4", 1],
      ["E5", 1], ["E5", 0.5], ["F5", 0.5], ["E5", 0.5], ["D5", 0.5],
      ["C5", 1], ["A4", 1], ["G4", 0.5], ["G4", 0.5],
      ["A4", 1], ["D5", 1], ["B4", 1],
      ["C5", 2], [null, 1]
    ],
    playNote(freq, durationSec) {
      if (!this.ctx || this.ctx.state !== "running" || !freq) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const overGain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.5, durationSec * 1.4));

      overGain.gain.setValueAtTime(0.0001, now);
      overGain.gain.exponentialRampToValueAtTime(0.028, now + 0.015);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + Math.max(0.55, durationSec * 1.5));
      overtone.stop(now + 0.36);
    },
    scheduleNext() {
      if (!this.isPlaying) return;
      const [noteName, beats] = this.melody[this.step % this.melody.length];
      const beatMs = 420;
      const durationMs = beats * beatMs;
      if (noteName) {
        this.playNote(this.N[noteName], durationMs / 1000);
      }
      this.step = (this.step + 1) % this.melody.length;
      this.timerId = window.setTimeout(() => this.scheduleNext(), durationMs);
    },
    async start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.userMuted = false;
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") {
        try {
          await this.ctx.resume();
        } catch {
          // Browser blocked autoplay until first user gesture
        }
      }
      if (this.ctx.state !== "running") {
        updateMusicButton();
        return;
      }
      if (this.isPlaying) {
        updateMusicButton();
        return;
      }
      this.isPlaying = true;
      this.scheduleNext();
      updateMusicButton();
    },
    stop() {
      this.userMuted = true;
      this.isPlaying = false;
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
      updateMusicButton();
    },
    toggle() {
      if (this.isPlaying || !this.userMuted) this.stop();
      else this.start();
    },
    initAutoplay() {
      // Try starting immediately on page load
      this.start();

      // If browser autoplay policy suspends AudioContext until first gesture,
      // start seamlessly on the very first interaction unless user muted it.
      const unlock = (e) => {
        if (this.userMuted) {
          removeUnlockListeners();
          return;
        }
        // Let the dedicated Music toggle button handle its own click
        if (e.target && e.target.closest && e.target.closest("#btn-music")) {
          removeUnlockListeners();
          return;
        }
        this.start().then(() => {
          if (this.isPlaying) removeUnlockListeners();
        });
      };

      const removeUnlockListeners = () => {
        window.removeEventListener("pointerdown", unlock, true);
        window.removeEventListener("keydown", unlock, true);
        window.removeEventListener("touchstart", unlock, true);
      };

      window.addEventListener("pointerdown", unlock, true);
      window.addEventListener("keydown", unlock, true);
      window.addEventListener("touchstart", unlock, true);
    }
  };

  function updateMusicButton() {
    const active = musicBox.isPlaying || !musicBox.userMuted;
    els.btnMusic.setAttribute("aria-pressed", String(active));
    els.btnMusic.querySelector(".pill-label").textContent = active ? "Music On" : "Music Off";
  }

  // ===========================
  // 5. CARD & INTERACTION HANDLERS
  // ===========================
  function openGreetingCard() {
    if (state.isOpen) return;
    state.isOpen = true;
    els.envelopeWrapper.classList.add("is-hidden");
    els.greetingCard.classList.add("is-open");
    els.greetingCard.setAttribute("aria-hidden", "false");

    const rect = els.greetingCard.getBoundingClientRect();
    const cx = rect.left + rect.width / 2 || width / 2;
    const cy = rect.top + rect.height / 2 || height / 2;
    spawnSparkleBurst(cx, cy, 46);
    setTimeout(() => spawnSparkleBurst(cx - 110, cy - 60, 22), 200);
    setTimeout(() => spawnSparkleBurst(cx + 110, cy - 50, 22), 340);
  }

  function replayCard() {
    state.isOpen = false;
    els.greetingCard.classList.remove("is-open");
    els.greetingCard.setAttribute("aria-hidden", "true");
    els.envelopeWrapper.classList.remove("is-hidden");
  }

  function cycleTreeLights() {
    state.lightModeIndex = (state.lightModeIndex + 1) % state.lightModes.length;
    const mode = state.lightModes[state.lightModeIndex];
    document.body.dataset.lights = mode;

    const rect = els.treeTrigger.getBoundingClientRect();
    spawnSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.35, 30);
  }

  function triggerFlurry() {
    state.flurryBoost = 1.4;
    spawnSparkleBurst(width * 0.5, height * 0.25, 24);
  }

  // Modal controls
  function openModal() {
    els.inputTo.value = state.to === "Friend" ? "" : state.to;
    els.inputFrom.value = state.from === "Someone Special" ? "" : state.from;
    els.inputMsg.value = state.msg;
    els.shareUrl.value = buildShareUrl();
    els.modalBackdrop.classList.add("is-open");
    els.modalBackdrop.setAttribute("aria-hidden", "false");
    els.inputTo.focus();
  }

  function closeModal() {
    els.modalBackdrop.classList.remove("is-open");
    els.modalBackdrop.setAttribute("aria-hidden", "true");
  }

  function bindEvents() {
    window.addEventListener("resize", resizeCanvases);

    // Subtle wind responds to pointer X position
    window.addEventListener("pointermove", (e) => {
      const normalized = (e.clientX / Math.max(width, 1)) - 0.5;
      state.windTarget = normalized * 1.4;
    });

    // Click anywhere on background to launch holiday sparkles
    document.addEventListener("click", (e) => {
      if (e.target.closest("button, input, textarea, .modal, .envelope-card")) return;
      spawnSparkleBurst(e.clientX, e.clientY, 22);
    });

    els.openCardBtn.addEventListener("click", openGreetingCard);
    els.openCardBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGreetingCard();
      }
    });

    els.treeTrigger.addEventListener("click", cycleTreeLights);
    els.btnLights.addEventListener("click", cycleTreeLights);
    els.btnFlurry.addEventListener("click", triggerFlurry);
    els.btnMusic.addEventListener("click", () => musicBox.toggle());

    els.btnSparkle.addEventListener("click", () => {
      spawnSparkleBurst(width * 0.3, height * 0.35, 30);
      setTimeout(() => spawnSparkleBurst(width * 0.7, height * 0.3, 30), 160);
      setTimeout(() => spawnSparkleBurst(width * 0.5, height * 0.45, 36), 320);
      state.flurryBoost = 0.9;
    });

    els.btnReplay.addEventListener("click", replayCard);

    // Personalize modal
    els.btnPersonalize.addEventListener("click", openModal);
    els.modalClose.addEventListener("click", closeModal);
    els.modalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.modalBackdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && els.modalBackdrop.classList.contains("is-open")) {
        closeModal();
      }
    });

    [els.inputTo, els.inputFrom, els.inputMsg].forEach((input) => {
      input.addEventListener("input", () => {
        els.shareUrl.value = buildShareUrl();
      });
    });

    els.presetChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      const key = chip.dataset.preset;
      if (PRESETS[key]) {
        els.inputMsg.value = PRESETS[key];
        els.shareUrl.value = buildShareUrl();
        els.presetChips.querySelectorAll(".chip").forEach((btn) => {
          btn.classList.toggle("is-active", btn === chip);
        });
      }
    });

    els.btnCopyLink.addEventListener("click", async () => {
      const url = buildShareUrl();
      els.shareUrl.value = url;
      try {
        await navigator.clipboard.writeText(url);
        els.btnCopyLink.textContent = "Copied!";
      } catch {
        els.shareUrl.select();
        document.execCommand("copy");
        els.btnCopyLink.textContent = "Copied!";
      }
      setTimeout(() => {
        els.btnCopyLink.textContent = "Copy";
      }, 1800);
    });

    els.personalizeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.to = els.inputTo.value.trim() || "Friend";
      state.from = els.inputFrom.value.trim() || "Someone Special";
      state.msg = els.inputMsg.value.trim() || PRESETS.warm;
      renderWishText();
      window.history.replaceState({}, "", buildShareUrl());
      closeModal();
      replayCard();
    });
  }

  // ===========================
  // INIT
  // ===========================
  readParams();
  renderWishText();
  createStars();
  resizeCanvases();
  bindEvents();
  musicBox.initAutoplay();
  animate();
})();

