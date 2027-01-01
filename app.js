/* =========================================================
   New Year Gift - app logic
   You should not need to change this file.
   Change text, pictures, date and colors in settings.js.
   ========================================================= */

(function () {
  "use strict";

  const S = window.GIFT_SETTINGS;
  const $ = (sel) => document.querySelector(sel);

  /* ---------------------------------------------------------
     iPhone-style emojis
     These emojis show as iPhone images on every device.
     --------------------------------------------------------- */
  const EMOJI_CODES = {
    "😂": "1f602",
    "😉": "1f609",
    "🌚": "1f31a",
    "🤍": "1f90d",
    "🎁": "1f381",
    "🥳": "1f973",
    "✨": "2728",
    "🎉": "1f389"
  };
  const EMOJI_RE = new RegExp("(" + Object.keys(EMOJI_CODES).join("|") + ")", "gu");
  const EMOJI_CDN = "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/";

  function emojiHtml(text) {
    return String(text).replace(EMOJI_RE, (ch) =>
      `<img class="iphone-emoji" src="${EMOJI_CDN}${EMOJI_CODES[ch]}.png" alt="${ch}" draggable="false">`
    );
  }

  /* ---------------------------------------------------------
     Pictures, with a friendly box if a file is missing
     --------------------------------------------------------- */
  function pictureHtml(src, alt, cls) {
    return `<div class="pic ${cls || ""}">
      <img data-fallback src="${src}" alt="${alt}">
      <div class="img-missing hidden">
        <span>Picture not added yet</span>
        <code>${src}</code>
        <span class="img-missing-hint">Put this file in the images folder.</span>
      </div>
    </div>`;
  }

  function wireImages(root) {
    root.querySelectorAll("img[data-fallback]").forEach((img) => {
      const fail = () => {
        img.classList.add("hidden");
        const box = img.parentElement && img.parentElement.querySelector(".img-missing");
        if (box) box.classList.remove("hidden");
      };
      img.addEventListener("error", fail);
      if (img.complete && img.naturalWidth === 0) fail();
    });

    root.querySelectorAll("img.iphone-emoji").forEach((img) => {
      img.addEventListener("error", () => {
        const span = document.createElement("span");
        span.textContent = img.alt;
        img.replaceWith(span);
      });
    });
  }

  /* ---------------------------------------------------------
     Colors from settings.js
     --------------------------------------------------------- */
  function applyColors() {
    const root = document.documentElement;
    Object.keys(S.colors || {}).forEach((key) => {
      const name = "--" + key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
      root.style.setProperty(name, S.colors[key]);
    });
  }

  /* ---------------------------------------------------------
     Screens
     --------------------------------------------------------- */
  function showScreen(name) {
    document.querySelectorAll(".screen").forEach((s) => {
      s.classList.toggle("active", s.id === "screen-" + name);
    });
    window.scrollTo(0, 0);
    if (name === "main") startCountdown();
  }

  /* =========================================================
     OPENING
     ========================================================= */
  let step = 1;
  let noAttempts = 0;

  const el = {
    box: $("#openingBox"),
    picWrap: $("#openPicWrap"),
    text: $("#openText"),
    yes: $("#btnYes"),
    no: $("#btnNo"),
    cont: $("#btnContinue")
  };

  el.yes.textContent = S.opening.yesText;
  el.no.textContent = S.opening.noText;

  function resetNo() {
    el.no.classList.remove("dodging");
    el.no.style.left = "";
    el.no.style.top = "";
    el.no.style.transform = "";
  }

  function pulse(node) {
    node.classList.remove("pop");
    void node.offsetWidth;
    node.classList.add("pop");
  }

  function renderOpening(animate) {
    const cfg = S.opening["step" + step];

    el.picWrap.innerHTML = pictureHtml(cfg.image, "Opening picture " + step, "pic-opening");
    wireImages(el.picWrap);

    el.text.innerHTML = emojiHtml(cfg.text);
    wireImages(el.text);

    el.yes.classList.toggle("hidden", step === 4);
    el.no.classList.toggle("hidden", step >= 3);
    el.cont.classList.toggle("hidden", step !== 4);
    el.cont.textContent = S.opening.step4.continueText;

    resetNo();
    if (step === 2) noAttempts = 0;

    if (animate) pulse(el.box);
  }

  function goStep(n) {
    step = n;
    renderOpening(true);
  }

  el.yes.addEventListener("click", () => {
    if (step < 4) goStep(4);
  });

  el.cont.addEventListener("click", () => {
    if (step === 4) showScreen("main");
  });

  /* The "No" button: moves away on the first try, gives up on the next try. */
  function handleNo(e) {
    e.preventDefault();
    if (step === 1) {
      goStep(2);
      return;
    }
    if (step === 2) {
      noAttempts++;
      if (noAttempts === 1) dodgeNo(e);
      else goStep(3);
    }
  }

  function dodgeNo(e) {
    const btn = el.no;
    const rect = btn.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const pad = 14;
    const px = typeof e.clientX === "number" && e.clientX > 0 ? e.clientX : rect.left + w / 2;
    const py = typeof e.clientY === "number" && e.clientY > 0 ? e.clientY : rect.top + h / 2;

    let x = 0;
    let y = 0;
    let tries = 0;
    do {
      x = pad + Math.random() * Math.max(1, window.innerWidth - w - pad * 2);
      y = pad + Math.random() * Math.max(1, window.innerHeight - h - pad * 2);
      tries++;
    } while (Math.hypot(x + w / 2 - px, y + h / 2 - py) < 150 && tries < 30);

    btn.classList.add("dodging");
    btn.style.left = x + "px";
    btn.style.top = y + "px";
    btn.style.transform = "rotate(" + (Math.random() * 24 - 12).toFixed(1) + "deg)";
  }

  el.no.addEventListener("pointerdown", handleNo);
  el.no.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") handleNo(e);
  });

  /* =========================================================
     COUNTDOWN
     ========================================================= */
  let countdownTimer = null;
  let celebrated = false;

  function buildCountdown() {
    const L = S.countdown.labels;
    const cells = [
      ["cdDays", L.days],
      ["cdHours", L.hours],
      ["cdMinutes", L.minutes],
      ["cdSeconds", L.seconds]
    ];
    $("#countGrid").innerHTML = cells
      .map(([id, label]) =>
        `<div class="count-cell"><span class="count-num" id="${id}">00</span><span class="count-label">${label}</span></div>`
      )
      .join("");
  }

  function pad(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function startCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }

    const target = new Date(S.countdown.target);
    const grid = $("#countGrid");
    const zero = $("#zeroText");

    const tick = () => {
      let diff = target.getTime() - Date.now();

      if (!isFinite(diff) || diff <= 0) {
        grid.classList.add("hidden");
        zero.textContent = S.countdown.zeroText;
        zero.classList.remove("hidden");
        if (!celebrated) {
          celebrated = true;
          confetti();
        }
        if (countdownTimer) {
          clearInterval(countdownTimer);
          countdownTimer = null;
        }
        return;
      }

      grid.classList.remove("hidden");
      zero.classList.add("hidden");

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      $("#cdDays").textContent = pad(days);
      $("#cdHours").textContent = pad(hours);
      $("#cdMinutes").textContent = pad(minutes);
      $("#cdSeconds").textContent = pad(seconds);
    };

    tick();
    if (target.getTime() - Date.now() > 0) {
      countdownTimer = setInterval(tick, 1000);
    }
  }

  function confetti() {
    const layer = $("#confettiLayer");
    const colors = ["#ffb347", "#ff7a59", "#ffd166", "#f78fb3", "#ffffff", "#ffb38a"];
    for (let i = 0; i < 70; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.width = 6 + Math.random() * 6 + "px";
      piece.style.height = 10 + Math.random() * 8 + "px";
      piece.style.animationDelay = Math.random() * 0.8 + "s";
      piece.style.animationDuration = 2.6 + Math.random() * 2 + "s";
      piece.style.setProperty("--spin", Math.random() * 720 - 360 + "deg");
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 5600);
    }
  }

  /* =========================================================
     SURPRISE CARDS
     ========================================================= */
  function buildSurprises() {
    const wrap = $("#surprises");
    wrap.innerHTML = "";

    S.surprises.forEach((item, i) => {
      const card = document.createElement("article");
      card.className = "card" + (i === 0 ? "" : " hidden");
      card.innerHTML = `
        <button class="card-cover" type="button" aria-label="Open surprise ${i + 1}">
          <span class="cover-gift">${emojiHtml("🎁")}</span>
          <span class="cover-text">${S.surpriseCover.text}</span>
          <span class="cover-count">${S.surpriseCover.count.replace("{n}", i + 1).replace("{total}", S.surprises.length)}</span>
        </button>
        <div class="card-inner">
          <p class="card-text">${emojiHtml(item.text)}</p>
          ${pictureHtml(item.image, "Surprise " + (i + 1), "pic-medium")}
        </div>`;
      wireImages(card);
      card.querySelector(".card-cover").addEventListener("click", () => openCard(card));
      wrap.appendChild(card);
    });

    const last = $("#lastSurprise");
    last.classList.add("hidden");
    last.classList.remove("show");
    last.innerHTML = `
      <p class="card-text">${emojiHtml(S.lastSurprise.text)}</p>
      ${pictureHtml(S.lastSurprise.image, "Last surprise", "pic-medium")}
      <button type="button" class="btn btn-yes" id="btnLastYes">${S.lastSurprise.yesText}</button>`;
    wireImages(last);
    last.querySelector("#btnLastYes").addEventListener("click", openWish);
  }

  function openCard(card) {
    if (card.classList.contains("open")) return;
    card.classList.add("open");

    const next = card.nextElementSibling;
    setTimeout(() => {
      if (next && next.classList.contains("card")) {
        next.classList.remove("hidden");
        next.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        revealLast();
      }
    }, 650);
  }

  function revealLast() {
    const last = $("#lastSurprise");
    last.classList.remove("hidden");
    requestAnimationFrame(() => {
      last.classList.add("show");
      last.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  /* =========================================================
     WISH: pink gift card envelope
     ========================================================= */
  let wishOpen = false;

  function buildWish() {
    $("#wishText").innerHTML = emojiHtml(S.wish.text);
    wireImages($("#wishText"));
    $("#wishHint").textContent = S.lastSurprise.hint;
  }

  function openWish() {
    showScreen("wish");
    wishOpen = false;
    const env = $("#envelope");
    env.classList.remove("opened", "card-up");
    $("#wishHint").classList.remove("hidden");
  }

  function tapEnvelope() {
    if (wishOpen) return;
    wishOpen = true;
    const env = $("#envelope");
    env.classList.add("opened");                    // flap opens, threads fade
    $("#wishHint").classList.add("hidden");
    setTimeout(() => env.classList.add("card-up"), 480); // then the card slides out
  }

  $("#envelope").addEventListener("click", tapEnvelope);
  $("#envelope").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      tapEnvelope();
    }
  });

  /* =========================================================
     SNOW
     ========================================================= */
  function startSnow() {
    const canvas = $("#snow");
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let flakes = [];

    function makeFlake(anywhere) {
      const r = 1.2 + Math.random() * 2.6;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: r,
        speed: (0.25 + Math.random() * 0.75) * (S.snow.speed || 1) * r * 0.55,
        sway: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.45
      };
    }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const base = Math.round((S.snow.count || 70) * Math.min(1, Math.max(0.55, w / 900)));
      flakes = Array.from({ length: base }, () => makeFlake(true));
    }

    function draw(animate) {
      ctx.clearRect(0, 0, w, h);
      ctx.shadowColor = "rgba(190, 110, 80, 0.25)";
      ctx.shadowBlur = 3;
      ctx.fillStyle = "#ffffff";

      flakes.forEach((f) => {
        if (animate) {
          f.y += f.speed;
          f.phase += 0.012;
          if (f.y > h + 12) {
            f.y = -10;
            f.x = Math.random() * w;
          }
        }
        const x = f.x + Math.sin(f.phase) * f.sway * 10;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function frame() {
      draw(true);
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", () => {
      resize();
      if (reduced) draw(false);
    });

    resize();
    if (reduced) draw(false);
    else requestAnimationFrame(frame);
  }

  /* =========================================================
     START
     ========================================================= */
  applyColors();
  buildCountdown();
  buildSurprises();
  buildWish();
  renderOpening(false);
  startSnow();

  $("#greetTitle").textContent = S.greeting.title;
  $("#greetSub").textContent = S.greeting.subtitle;

  /* =========================================================
     Android app: save the app on the phone (PWA)
     ========================================================= */

  /* Save the files for offline use. Works only on a web link (https), not file:// */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  /* "Install app" button: the browser offers this when it can install */
  let installEvent = null;
  const installBtn = $("#installBtn");
  const alreadyApp =
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e;
    if (installBtn && !alreadyApp) installBtn.classList.remove("hidden");
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      installBtn.classList.add("hidden");
      if (!installEvent) return;
      installEvent.prompt();
      try {
        await installEvent.userChoice;
      } catch (err) {
        /* she closed the box - that is fine */
      }
      installEvent = null;
    });
  }

  window.addEventListener("appinstalled", () => {
    if (installBtn) installBtn.classList.add("hidden");
  });
})();
