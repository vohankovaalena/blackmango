(() => {
  "use strict";

  // Konfigurace napojení na Google Tabulku (viz google-apps-script.gs)
  const CONFIG = {
    GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbzO6Lf0STvRM5RguQQcgnGP0T4sgfuJYiYkvv_2it5jg5oEzut1Mkk2mBi5TTqEDt0aoQ/exec"
  };

  // 1. Živý odpočet do začátku oslavy: 30. 1. 2027 14:00 (SEČ / CET)
  const PARTY_START = new Date("2027-01-30T14:00:00+01:00").getTime();
  const PARTY_END = new Date("2027-01-30T17:00:00+01:00").getTime();

  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");
  const cdLabel = document.getElementById("countdown-label");

  function updateCountdown() {
    const now = Date.now();
    const diff = PARTY_START - now;

    if (diff <= 0) {
      if (now <= PARTY_END) {
        cdLabel.textContent = "🎉 Oslava právě probíhá! Krásné 6. narozeniny, Zorko!";
      } else {
        cdLabel.textContent = "💜 Děkujeme všem za úžasnou narozeninovou oslavu!";
      }
      cdDays.textContent = "0";
      cdHours.textContent = "00";
      cdMins.textContent = "00";
      cdSecs.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    cdDays.textContent = String(days);
    cdHours.textContent = String(hours).padStart(2, "0");
    cdMins.textContent = String(mins).padStart(2, "0");
    cdSecs.textContent = String(secs).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 2. Konfety v barvách pozvánky (růžová, fialová, stříbrná, bílá)
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animFrameId = null;

  const CONFETTI_COLORS = [
    "#df4888",
    "#f472b6",
    "#fbcfe8",
    "#7c56bd",
    "#a78bfa",
    "#ddd6fe",
    "#e2e8f0",
    "#ffffff"
  ];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function spawnConfetti(originX, originY, count = 85) {
    const x0 = originX ?? window.innerWidth / 2;
    const y0 = originY ?? window.innerHeight * 0.35;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9.5;
      particles.push({
        x: x0,
        y: y0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        size: 5 + Math.random() * 7,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        shape: Math.random() > 0.35 ? "rect" : "circle",
        alpha: 1,
        gravity: 0.16 + Math.random() * 0.08
      });
    }

    if (!animFrameId) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter((p) => p.alpha > 0.02 && p.y < canvas.height + 40);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      p.alpha -= 0.008;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;

      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      }

      ctx.restore();
    }

    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(animateConfetti);
    } else {
      animFrameId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // Interaktivní akce na dekoracích a tlačítkách
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-action]");
    if (!trigger) return;

    const action = trigger.getAttribute("data-action");
    const rect = trigger.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (action === "confetti") {
      spawnConfetti(cx, cy, 95);
    } else if (action === "disco") {
      document.body.classList.toggle("disco-mode");
      spawnConfetti(cx, cy, 70);
    } else if (action === "pop") {
      trigger.classList.add("popped");
      spawnConfetti(cx, cy, 45);
      setTimeout(() => trigger.classList.remove("popped"), 360);
    }
  });

  // 3. Stažení události do kalendáře (.ics)
  const downloadIcsBtn = document.getElementById("download-ics");
  if (downloadIcsBtn) {
    downloadIcsBtn.addEventListener("click", () => {
      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Zorka Oslava//Narozeniny 6//CS",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:zorka-narozeniny-6-20270130@oslavazorky.cz",
        "DTSTAMP:20261226T170000Z",
        "DTSTART:20270130T130000Z",
        "DTEND:20270130T160000Z",
        "SUMMARY:Oslava 6. narozenin Zorky (Téma: Huntrix)",
        "DESCRIPTION:Zvu tě na mojí oslavu narozenin! Téma: Huntrix. Prosíme o potvrzení účasti na tel. 739 30 40 43 nebo vohankova.alena@gmail.com.",
        "LOCATION:Hernička Palmička\\, Špitálská 331\\, Příbram",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "oslava-zorka-6-narozeniny.ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // 4. RSVP formulář – odesílání do Google Tabulky (Apps Script) se záložním fallbackem
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpResult = document.getElementById("rsvp-result");
  const rsvpPreviewText = document.getElementById("rsvp-preview-text");
  const rsvpError = document.getElementById("rsvp-error");
  const rsvpSubmitBtn = document.getElementById("rsvp-submit-btn");
  const resultBadge = document.getElementById("result-badge");
  const resultIntro = document.getElementById("result-intro");
  const rsvpFallbackBox = document.getElementById("rsvp-fallback-box");
  const sendEmailBtn = document.getElementById("send-email-btn");
  const sendWhatsappBtn = document.getElementById("send-whatsapp-btn");
  const sendSmsBtn = document.getElementById("send-sms-btn");
  const copyRsvpBtn = document.getElementById("copy-rsvp-btn");
  const editRsvpBtn = document.getElementById("edit-rsvp-btn");
  const countsRow = document.getElementById("guest-counts-row");

  const STORAGE_KEY = "zorka_rsvp_2027";

  function toggleCountsVisibility() {
    const attending = rsvpForm.querySelector('input[name="attending"]:checked')?.value;
    countsRow.classList.toggle("hidden", attending === "ne");
  }

  rsvpForm.querySelectorAll('input[name="attending"]').forEach((radio) => {
    radio.addEventListener("change", toggleCountsVisibility);
  });

  function buildMessage(data) {
    const lines = [];
    if (data.attending === "ano") {
      lines.push(`Jméno: ${data.guestName}`);
      lines.push(`Účast: Ano, přijdeme 🎉`);
      lines.push(`Počet dětí: ${data.kidsCount}`);
      const adultText =
        data.adultsCount === "0"
          ? "bez doprovodu (jen vyzvednutí)"
          : `${data.adultsCount} dospělý/dospělí`;
      lines.push(`Doprovod: ${adultText}`);
    } else {
      lines.push(`Jméno: ${data.guestName}`);
      lines.push(`Účast: Bohužel se nemůžeme zúčastnit`);
    }

    if (data.guestNote) {
      lines.push(`Poznámka / vzkaz: ${data.guestNote}`);
    }

    return lines.join("\n");
  }

  function showResult(data, { savedToSheet = false, triggerCelebration = true } = {}) {
    const summary = buildMessage(data);
    const fullMessage = `Ahoj Aleno,\n\nposíláme potvrzení účasti na oslavu 6. narozenin Zorky (30. 1. 2027):\n${summary}`;
    const subject =
      data.attending === "ano"
        ? `Potvrzení účasti – Oslava Zorky (${data.guestName})`
        : `Omluva z oslavy Zorky (${data.guestName})`;

    rsvpPreviewText.textContent = summary;
    sendEmailBtn.href = `mailto:vohankova.alena@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullMessage)}`;
    sendWhatsappBtn.href = `https://wa.me/420739304043?text=${encodeURIComponent(fullMessage)}`;
    sendSmsBtn.href = `sms:+420739304043?body=${encodeURIComponent(fullMessage)}`;

    if (savedToSheet) {
      resultBadge.textContent =
        data.attending === "ano" ? "🎉 Potvrzení uloženo!" : "💜 Děkujeme za zprávu!";
      resultIntro.textContent =
        data.attending === "ano"
          ? "Super, vaše účast je zapsaná v seznamu hostů. Moc se na vás těšíme!"
          : "Vaše odpověď je zapsaná. Škoda, že to nevyjde – uvidíme se jindy!";
      rsvpFallbackBox.classList.add("hidden");
    } else {
      resultBadge.textContent = "💌 Zpráva připravena!";
      resultIntro.textContent = "Vyberte, jak chcete potvrzení poslat mamince Aleně:";
      rsvpFallbackBox.classList.remove("hidden");
    }

    rsvpForm.classList.add("hidden");
    rsvpResult.classList.remove("hidden");

    if (triggerCelebration && data.attending === "ano") {
      spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 95);
    }
  }

  rsvpForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    rsvpError.classList.add("hidden");
    rsvpError.textContent = "";

    const guestNameInput = document.getElementById("guest-name");
    const guestName = guestNameInput.value.trim();

    if (!guestName) {
      guestNameInput.focus();
      guestNameInput.setCustomValidity("Zadejte prosím jméno kamaráda nebo kamarádky.");
      guestNameInput.reportValidity();
      return;
    }
    guestNameInput.setCustomValidity("");

    const data = {
      guestName,
      attending: rsvpForm.querySelector('input[name="attending"]:checked').value,
      kidsCount: document.getElementById("kids-count").value,
      adultsCount: document.getElementById("adults-count").value,
      guestNote: document.getElementById("guest-note").value.trim(),
      website: document.getElementById("hp-website")?.value || ""
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Ignorovat v anonymním režimu
    }

    // Pokud zatím není vložená URL Google Apps Scriptu, zobrazíme záložní odeslání zprávou
    if (!CONFIG.GOOGLE_SCRIPT_URL) {
      showResult(data, { savedToSheet: false, triggerCelebration: true });
      return;
    }

    const originalBtnText = rsvpSubmitBtn.textContent;
    rsvpSubmitBtn.disabled = true;
    rsvpSubmitBtn.textContent = "⏳ Odesílám potvrzení…";

    try {
      const response = await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json().catch(() => ({ status: "ok" }));
      if (result.status === "error") {
        throw new Error(result.message || "Chyba zápisu do tabulky.");
      }

      showResult(data, { savedToSheet: true, triggerCelebration: true });
    } catch (_) {
      rsvpError.textContent =
        "Nepodařilo se spojit s tabulkou. Můžete potvrzení poslat jedním kliknutím níže nebo zavolat na 739 30 40 43.";
      rsvpError.classList.remove("hidden");
      showResult(data, { savedToSheet: false, triggerCelebration: false });
    } finally {
      rsvpSubmitBtn.disabled = false;
      rsvpSubmitBtn.textContent = originalBtnText;
    }
  });

  editRsvpBtn.addEventListener("click", () => {
    rsvpResult.classList.add("hidden");
    rsvpForm.classList.remove("hidden");
  });

  copyRsvpBtn.addEventListener("click", async () => {
    const text = rsvpPreviewText.textContent;
    try {
      await navigator.clipboard.writeText(text);
      const original = copyRsvpBtn.textContent;
      copyRsvpBtn.textContent = "✅ Zkopírováno!";
      setTimeout(() => {
        copyRsvpBtn.textContent = original;
      }, 2000);
    } catch (_) {
      window.prompt("Zkopírujte prosím text zprávy:", text);
    }
  });

  // Obnovit uloženou odpověď, pokud už uživatel formulář vyplnil
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      if (data && data.guestName) {
        document.getElementById("guest-name").value = data.guestName;
        const radio = rsvpForm.querySelector(`input[name="attending"][value="${data.attending}"]`);
        if (radio) radio.checked = true;
        document.getElementById("kids-count").value = data.kidsCount || "1";
        document.getElementById("adults-count").value = data.adultsCount || "1";
        document.getElementById("guest-note").value = data.guestNote || "";
        toggleCountsVisibility();
      }
    }
  } catch (_) {
    // Ignorovat
  }

  // 5. Lightbox pro originální pozvánku
  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");
  const printInviteBtn = document.getElementById("print-invite-btn");

  function openLightbox() {
    lightbox.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.add("hidden");
    document.body.style.overflow = "";
  }

  ["open-lightbox-hero", "open-lightbox-btn", "open-lightbox-img"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", openLightbox);
  });

  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxClose.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });

  if (printInviteBtn) {
    printInviteBtn.addEventListener("click", () => {
      window.print();
    });
  }
})();
