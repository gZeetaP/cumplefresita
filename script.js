(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. LIENZO DE DESTELLOS Y CONFETI CELESTE PASTEL
     ======================================================================== */
  const canvas = document.getElementById("sky-particles");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const ambientDots = [];
  const confettiBurst = [];

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientParticles() {
    ambientDots.length = 0;
    const count = prefersReducedMotion ? 10 : 30;
    for (let i = 0; i < count; i++) {
      ambientDots.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1.5 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.15 - Math.random() * 0.35,
        alpha: 0.25 + Math.random() * 0.45,
      });
    }
  }

  function spawnConfettiBurst(originX, originY, amount = 38) {
    if (!canvas || prefersReducedMotion) return;
    const palette = ["#ffffff", "#cbe7ff", "#9ed0f8", "#73b9f1", "#4da0e6", "#e5f3ff"];
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 5.8;
      confettiBurst.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: 5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        color: palette[i % palette.length],
        life: 1,
        decay: 0.01 + Math.random() * 0.01,
        shape: i % 3 === 0 ? "circle" : "petal",
      });
    }
  }

  function animateParticles() {
    if (!ctx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (const d of ambientDots) {
      if (!prefersReducedMotion) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) {
          d.y = h + 10;
          d.x = Math.random() * w;
        }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
      }

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(127, 196, 245, ${d.alpha})`;
      ctx.fill();
    }

    for (let i = confettiBurst.length - 1; i >= 0; i--) {
      const p = confettiBurst[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.11;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0) {
        confettiBurst.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(animateParticles);
  }

  if (canvas && ctx) {
    resizeCanvas();
    initAmbientParticles();
    window.addEventListener("resize", () => {
      resizeCanvas();
      initAmbientParticles();
    });
    requestAnimationFrame(animateParticles);
  }

  /* ========================================================================
     2. RECUERDOS: ANIMACIÓN DE CÁMARA POLAROID EN EL FONDO CON PLUMÓN
     ======================================================================== */
  const memories = [
    {
      src: "https://r2.fivemanage.com/m10wOfsBbd2jLEbtALCU6/goals.png",
      caption: "Me encanta como nos vemoooos",
    },
    {
      src: "https://r2.fivemanage.com/m10wOfsBbd2jLEbtALCU6/primera_llamada_larga.png",
      caption: "Como olvidar nuestra primera llamada larga TT",
    },
    {
      src: "https://r2.fivemanage.com/m10wOfsBbd2jLEbtALCU6/ultima_llamada_larga.png",
      caption: "Nuesta ultima llamada larga wijiji",
    },
  ];

  // Precarga de imágenes para revelado instantáneo
  memories.forEach((item) => {
    const preload = new Image();
    preload.src = item.src;
  });

  const memoriesBtn = document.getElementById("memories-btn");
  const polaroidLayer = document.getElementById("polaroid-bg-layer");
  const cameraFlash = document.getElementById("camera-flash");
  const memoriesFloatingNote = document.getElementById("memories-floating-note");

  let nextMemoryIndex = 0;
  let memoriesNoteTimeout = null;
  let memoriesNoteHideTimeout = null;

  function showFloatingMemoriesNote() {
    if (!memoriesFloatingNote) return;
    window.clearTimeout(memoriesNoteTimeout);
    window.clearTimeout(memoriesNoteHideTimeout);
    memoriesFloatingNote.hidden = false;
    memoriesFloatingNote.classList.remove("is-hiding");
    memoriesFloatingNote.classList.remove("is-popping");
    void memoriesFloatingNote.offsetWidth;
    memoriesFloatingNote.classList.add("is-popping");

    memoriesNoteTimeout = window.setTimeout(() => {
      memoriesFloatingNote.classList.add("is-hiding");
      memoriesNoteHideTimeout = window.setTimeout(() => {
        memoriesFloatingNote.hidden = true;
        memoriesFloatingNote.classList.remove("is-hiding", "is-popping");
      }, 350);
    }, 30000);
  }

  function triggerCameraFlash() {
    if (!cameraFlash || prefersReducedMotion) return;
    cameraFlash.classList.remove("is-flashing");
    // Forzar reflow para reiniciar la animación en cada click
    void cameraFlash.offsetWidth;
    cameraFlash.classList.add("is-flashing");
  }

  function spawnPolaroidInBackground(slotIndex) {
    if (!polaroidLayer) return;

    const existing = polaroidLayer.querySelector(`.polaroid-slot-${slotIndex}`);
    if (existing) existing.remove();

    const memory = memories[slotIndex];

    const shot = document.createElement("div");
    shot.className = `polaroid-shot polaroid-slot-${slotIndex}`;

    const slit = document.createElement("div");
    slit.className = "camera-slit";

    const mask = document.createElement("div");
    mask.className = "polaroid-eject-mask";

    const paper = document.createElement("figure");
    paper.className = "polaroid-paper";

    const photoBox = document.createElement("div");
    photoBox.className = "polaroid-photo-box";

    const img = document.createElement("img");
    img.src = memory.src;
    img.alt = memory.caption;

    const caption = document.createElement("figcaption");
    caption.className = "polaroid-marker";
    caption.textContent = memory.caption;

    photoBox.appendChild(img);
    paper.appendChild(photoBox);
    paper.appendChild(caption);
    mask.appendChild(paper);
    shot.appendChild(slit);
    shot.appendChild(mask);
    polaroidLayer.appendChild(shot);

    // Retirar la ranura de la cámara luego de que sale la foto
    window.setTimeout(() => {
      if (slit.parentNode) slit.remove();
    }, 1850);
  }

  if (memoriesBtn) {
    memoriesBtn.addEventListener("click", () => {
      const rect = memoriesBtn.getBoundingClientRect();

      if (nextMemoryIndex >= memories.length) {
        showFloatingMemoriesNote();
        showLoveSurge();
        spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
        return;
      }

      triggerCameraFlash();
      spawnPolaroidInBackground(nextMemoryIndex);
      spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);

      nextMemoryIndex += 1;
    });
  }

  /* ========================================================================
     3. REACCIÓN DE MUCHO CARIÑO AL TERMINAR LOS RECUERDOS
     ======================================================================== */
  const loveSurgeOverlay = document.getElementById("love-surge-overlay");
  const loveHeartsRain = document.getElementById("love-hearts-rain");
  const LOVE_SURGE_DURATION_MS = 7 * 1000;
  const LOVE_SURGE_FADE_MS = 500;
  let loveSurgeTimeout = null;
  let loveSurgeHideTimeout = null;

  function createLoveHearts() {
    if (!loveHeartsRain) return;
    loveHeartsRain.replaceChildren();

    for (let i = 0; i < 30; i++) {
      const heart = document.createElement("span");
      heart.className = "love-rain-heart";
      heart.textContent = "♡";
      heart.style.setProperty("--heart-left", `${Math.random() * 100}%`);
      heart.style.setProperty("--heart-size", `${18 + Math.random() * 28}px`);
      heart.style.setProperty("--heart-duration", `${4 + Math.random() * 2}s`);
      heart.style.setProperty("--heart-delay", `${Math.random()}s`);
      loveHeartsRain.appendChild(heart);
    }
  }

  function showLoveSurge() {
    if (!loveSurgeOverlay) return;

    window.clearTimeout(loveSurgeTimeout);
    window.clearTimeout(loveSurgeHideTimeout);
    createLoveHearts();
    loveSurgeOverlay.classList.remove("is-fading-out");
    loveSurgeOverlay.hidden = false;

    loveSurgeTimeout = window.setTimeout(() => {
      loveSurgeOverlay.classList.add("is-fading-out");
      loveSurgeHideTimeout = window.setTimeout(() => {
        loveSurgeOverlay.hidden = true;
        loveSurgeOverlay.classList.remove("is-fading-out");
        if (loveHeartsRain) loveHeartsRain.replaceChildren();
      }, LOVE_SURGE_FADE_MS);
    }, LOVE_SURGE_DURATION_MS - LOVE_SURGE_FADE_MS);
  }

  /* ========================================================================
     4. ANIMACIÓN DEL AVIÓN: CHILE -> JAPÓN (7 MIN) -> COREA (+3 MIN)
     ======================================================================== */
  const trailPath = document.getElementById("flight-trail-path");
  const airplane = document.getElementById("airplane");
  const stopPins = document.querySelectorAll(".stop-pin");
  const koreaPin = document.querySelector('.stop-pin[data-stop="corea"]');

  if (trailPath && airplane) {
    const totalLength = trailPath.getTotalLength();
    trailPath.style.strokeDasharray = `${totalLength} ${totalLength}`;
    trailPath.style.strokeDashoffset = `${totalLength}`;

    // Calcular el punto exacto de Japón (662, 138) sobre la curva SVG
    let japanProgress = 0.72;
    let bestDist = Infinity;
    for (let s = 0; s <= 200; s++) {
      const frac = s / 200;
      const pt = trailPath.getPointAtLength(frac * totalLength);
      const dist = Math.hypot(pt.x - 662, pt.y - 138);
      if (dist < bestDist) {
        bestDist = dist;
        japanProgress = frac;
      }
    }

    let progress = 0;
    let holdTimer = 0;
    let lastTimestamp = null;
    let hasStoppedJapan = false;
    let hasStoppedKorea = false;

    // 7 minutos de Chile a Japón + 3 minutos adicionales de Japón a Corea
    const CHILE_TO_JAPAN_MS = 7 * 60 * 1000;
    const JAPAN_TO_KOREA_MS = 3 * 60 * 1000;

    function setActiveStop(stopName) {
      stopPins.forEach((pin) => {
        pin.classList.toggle("is-active", pin.dataset.stop === stopName);
      });
    }

    function updateActiveStopForProgress(p) {
      if (p < japanProgress - 0.04) {
        setActiveStop("chile");
      } else if (p <= japanProgress + 0.05) {
        setActiveStop("japon");
      } else if (p < 0.96) {
        setActiveStop("japon");
      } else {
        setActiveStop("corea");
      }
    }

    function burstAtKoreaPin() {
      if (!koreaPin || prefersReducedMotion) return;
      const rect = koreaPin.getBoundingClientRect();
      spawnConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
    }

    function renderPlaneAt(p) {
      const clamped = Math.max(0, Math.min(1, p));
      const len = clamped * totalLength;
      const point = trailPath.getPointAtLength(len);

      const delta = 2;
      const ahead = trailPath.getPointAtLength(Math.min(totalLength, len + delta));
      const behind = trailPath.getPointAtLength(Math.max(0, len - delta));
      const angleDeg = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;

      const altitudeScale = 0.94 + Math.sin(clamped * Math.PI) * 0.16;

      airplane.setAttribute(
        "transform",
        `translate(${point.x.toFixed(4)}, ${point.y.toFixed(4)}) rotate(${angleDeg.toFixed(3)}) scale(${altitudeScale.toFixed(4)})`
      );

      trailPath.style.strokeDashoffset = `${(totalLength * (1 - clamped)).toFixed(4)}`;
      updateActiveStopForProgress(clamped);
    }

    function tickFlight(timestamp) {
      if (lastTimestamp === null) lastTimestamp = timestamp;
      const dt = Math.min(timestamp - lastTimestamp, 100);
      lastTimestamp = timestamp;

      if (holdTimer > 0) {
        holdTimer -= dt;
      } else {
        if (progress < japanProgress) {
          progress += (dt / CHILE_TO_JAPAN_MS) * japanProgress;
        } else {
          progress += (dt / JAPAN_TO_KOREA_MS) * (1 - japanProgress);
        }

        if (!hasStoppedJapan && progress >= japanProgress) {
          progress = japanProgress;
          hasStoppedJapan = true;
          holdTimer = 2500;
        }

        if (progress >= 1) {
          progress = 1;
          if (!hasStoppedKorea) {
            hasStoppedKorea = true;
            holdTimer = 3500;
            burstAtKoreaPin();
          } else {
            progress = 0;
            hasStoppedJapan = false;
            hasStoppedKorea = false;
            holdTimer = 1000;
          }
        }
        renderPlaneAt(progress);
      }

      requestAnimationFrame(tickFlight);
    }

    renderPlaneAt(prefersReducedMotion ? 1 : 0);
    if (!prefersReducedMotion) {
      requestAnimationFrame(tickFlight);
    }
  }
})();
