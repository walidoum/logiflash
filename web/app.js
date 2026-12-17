// LOGIFLASH 2026 : Opération Sauvetage Lean (Édition Rush de Noël)

(() => {
  const DATA = window.LOGIFLASH_DATA;
  const STORAGE_KEY = "logiflash_2026_state_v2";

  // =========================================================================
  // STATE
  // =========================================================================
  const defaultState = () => ({
    currentCrisisIdx: 0,
    solvedIds: [],
    teams: DATA.initialTeams.map(t => ({ ...t })),
    muted: false,
    showHotspots: true,
    timerDuration: 120,
    awards: {}
  });

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const validIds = new Set(DATA.crises.map(c => c.id));
      const safeIdx = Number.isInteger(parsed.currentCrisisIdx) && parsed.currentCrisisIdx >= 0 && parsed.currentCrisisIdx < DATA.crises.length
        ? parsed.currentCrisisIdx
        : 0;
      return {
        ...defaultState(),
        ...parsed,
        currentCrisisIdx: safeIdx,
        teams: Array.isArray(parsed.teams) && parsed.teams.length === 5
          ? parsed.teams
          : DATA.initialTeams.map(t => ({ ...t })),
        awards: parsed.awards && typeof parsed.awards === "object" ? parsed.awards : {},
        solvedIds: Array.isArray(parsed.solvedIds)
          ? parsed.solvedIds.filter(id => validIds.has(id))
          : []
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentCrisisIdx: state.currentCrisisIdx,
        solvedIds: state.solvedIds,
        teams: state.teams,
        muted: state.muted,
        showHotspots: state.showHotspots,
        timerDuration: state.timerDuration,
        awards: state.awards
      }));
    } catch {
      // Ignore private browsing quota errors
    }
    window.LF_HOST?.changed();
  }

  // Runtime-only timer & UI state
  let timerRemaining = state.timerDuration;
  let timerInterval = null;
  let timerRunning = false;
  let activeHotspotId = null;
  let confettiAnimId = null;

  // =========================================================================
  // WEB AUDIO API SOUND ENGINE
  // =========================================================================
  let audioCtx = null;

  function ensureAudio() {
    if (state.muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, duration = 0.12, type = "sine", volume = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const SFX = {
    click()      { tone(540, 0.06, "triangle", 0.045); },
    score()      { tone(587.33, 0.09, "sine", 0.06); tone(880, 0.12, "sine", 0.06, 0.07); },
    timerStart() { tone(440, 0.1, "sine", 0.06); tone(659.25, 0.14, "sine", 0.06, 0.09); },
    timerWarn()  { tone(740, 0.08, "triangle", 0.06); tone(740, 0.08, "triangle", 0.06, 0.12); },
    timerEnd()   {
      tone(523.25, 0.25, "sine", 0.09, 0);
      tone(440, 0.25, "sine", 0.09, 0.22);
      tone(349.23, 0.45, "sine", 0.1, 0.44);
    },
    reveal()     {
      tone(523.25, 0.14, "triangle", 0.07, 0);
      tone(659.25, 0.14, "triangle", 0.07, 0.09);
      tone(783.99, 0.16, "triangle", 0.07, 0.18);
      tone(1046.5, 0.32, "sine", 0.08, 0.28);
    },
    fanfare()    {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.1, 0.2, 0.32, 0.48, 0.6];
      notes.forEach((n, i) => tone(n, i === notes.length - 1 ? 0.5 : 0.14, "triangle", 0.08, times[i]));
    }
  };

  // =========================================================================
  // HELPERS
  // =========================================================================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function getCardById(id) {
    return DATA.cards.find(c => c.id === id);
  }

  function getCategory(key) {
    return DATA.categories[key] || DATA.categories.terrain;
  }

  function formatFrenchDecimal(val) {
    return val.toFixed(1).replace(".", ",");
  }

  function formatTime(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function preloadImages() {
    DATA.crises.forEach(c => {
      const img = new Image();
      img.src = c.image;
    });
  }

  // =========================================================================
  // PROGRESS & FINAL KPI COMPUTATION
  // =========================================================================
  function computeTargetKPI() {
    let leadTime = DATA.kpiBase.leadTime;
    let errorRate = DATA.kpiBase.errorRate;
    let teamHealth = DATA.kpiBase.teamHealth;

    state.solvedIds.forEach(id => {
      const crisis = DATA.crises.find(c => c.id === id);
      if (!crisis) return;
      leadTime += crisis.kpiDelta.leadTime;
      errorRate += crisis.kpiDelta.errorRate;
      teamHealth += crisis.kpiDelta.teamHealth;
    });

    return {
      leadTime: Math.max(14, Math.round(leadTime)),
      errorRate: Math.max(0.5, Math.round(errorRate * 10) / 10),
      teamHealth: Math.min(94, Math.round(teamHealth)),
      solvedCount: state.solvedIds.length
    };
  }

  function updateHeaderProgress() {
    const total = DATA.crises.length;
    const count = state.solvedIds.length;
    $("#header-solved-badge").textContent = `${count} / ${total}`;
    $("#header-progress-dot").classList.toggle("done", count === total);
    $("#btn-open-podium").classList.toggle("ready", count === total);
  }

  function setBar(selector, pct) {
    const el = $(selector);
    el.style.width = `${Math.min(100, Math.max(6, pct))}%`;
    el.classList.remove("mid", "good");
    if (pct >= 75) el.classList.add("good");
    else if (pct >= 38) el.classList.add("mid");
  }

  // Animate the 4 KPI gauges ONLY when the Final Summary & Podium screen opens
  function renderFinalKPIsAnimated() {
    const total = DATA.crises.length;
    const target = computeTargetKPI();
    const mudaInfo = DATA.kpiBase.mudaLevels[Math.min(target.solvedCount, DATA.kpiBase.mudaLevels.length - 1)];

    $("#final-kpi-status").textContent = target.solvedCount === total
      ? `Entrepôt sauvé ! ${total} / ${total} crises résolues`
      : `${target.solvedCount} / ${total} crises résolues`;

    // Muda status & segments
    $("#kpi-muda-val").textContent = mudaInfo.label;
    $("#kpi-muda-val").style.color =
      mudaInfo.tone === "success" ? "#34d399" :
      mudaInfo.tone === "info"    ? "#38bdf8" :
      mudaInfo.tone === "warning" ? "#fbbf24" : "#f87171";
    $("#kpi-muda-count").textContent = `${target.solvedCount}/${total} sauvées`;
    $("#kpi-muda-count").classList.toggle("improved", target.solvedCount > 0);

    $$("#kpi-muda-segments .seg").forEach((seg, idx) => {
      seg.classList.toggle("cleared", idx < target.solvedCount);
    });

    // Reset bars briefly to initial state, then animate to final values
    setBar("#kpi-leadtime-bar", 8);
    setBar("#kpi-error-bar", 8);
    setBar("#kpi-health-bar", 32);

    const ltPct = Math.max(8, Math.round(((72 - target.leadTime) / (72 - 14)) * 100));
    const errPct = Math.max(8, Math.round(((18.0 - target.errorRate) / (18.0 - 0.5)) * 100));
    const healthPct = Math.round(target.teamHealth);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setBar("#kpi-leadtime-bar", ltPct);
        setBar("#kpi-error-bar", errPct);
        setBar("#kpi-health-bar", healthPct);
      });
    });

    // Delta badges
    const ltDiff = target.leadTime - 72;
    const ltDeltaEl = $("#kpi-leadtime-delta");
    ltDeltaEl.textContent = ltDiff === 0 ? "Aucun gain" : `${ltDiff}h (-${Math.round((Math.abs(ltDiff) / 72) * 100)}%)`;
    ltDeltaEl.classList.toggle("improved", ltDiff < 0);

    const errDiff = target.errorRate - 18.0;
    const errDeltaEl = $("#kpi-error-delta");
    errDeltaEl.textContent = errDiff === 0 ? "Aucun gain" : `${formatFrenchDecimal(errDiff)} pts`;
    errDeltaEl.classList.toggle("improved", errDiff < 0);

    const healthDiff = target.teamHealth - 32;
    const healthDeltaEl = $("#kpi-health-delta");
    healthDeltaEl.textContent = healthDiff === 0 ? "Sous tension" : `+${healthDiff} pts`;
    healthDeltaEl.classList.toggle("improved", healthDiff > 0);

    // Smoothly tween numbers from initial crisis state to final state
    const start = { leadTime: 72, errorRate: 18.0, teamHealth: 32 };
    const startTime = performance.now();
    const duration = 900;

    function tick(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const curLT = start.leadTime + (target.leadTime - start.leadTime) * ease;
      const curErr = start.errorRate + (target.errorRate - start.errorRate) * ease;
      const curHealth = start.teamHealth + (target.teamHealth - start.teamHealth) * ease;

      $("#kpi-leadtime-val").textContent = `${Math.round(curLT)}h`;
      $("#kpi-error-val").textContent = `${formatFrenchDecimal(curErr)}%`;
      $("#kpi-health-val").textContent = `${Math.round(curHealth)}%`;

      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // =========================================================================
  // CRISIS STAGE RENDERING
  // =========================================================================
  function renderCrisisPills() {
    const container = $("#crisis-pills");
    container.innerHTML = DATA.crises.map((crisis, idx) => {
      const isSolved = state.solvedIds.includes(crisis.id);
      const isActive = idx === state.currentCrisisIdx;
      return `
        <button type="button"
          class="crisis-pill ${isActive ? "active" : ""} ${isSolved ? "solved" : ""}"
          data-crisis-idx="${idx}">
          <span class="pill-num">${isSolved ? "✓" : crisis.id}</span>
          <span>${crisis.shortTitle}</span>
        </button>
      `;
    }).join("");

    $$(".crisis-pill", container).forEach(btn => {
      btn.addEventListener("click", () => selectCrisis(Number(btn.dataset.crisisIdx)));
    });
  }

  function selectCrisis(idx) {
    state.currentCrisisIdx = (idx + DATA.crises.length) % DATA.crises.length;
    activeHotspotId = null;
    hideCallout();
    saveState();
    renderCrisisPills();
    renderActiveCrisis();
    SFX.click();
  }

  function renderActiveCrisis() {
    const crisis = DATA.crises[state.currentCrisisIdx];
    const isSolved = state.solvedIds.includes(crisis.id);

    const frame = $("#diorama-frame");
    frame.classList.toggle("solved", isSolved);

    const img = $("#crisis-image");
    if (!img.getAttribute("src").endsWith(crisis.image)) {
      img.style.opacity = "0.25";
      img.src = crisis.image;
      img.alt = crisis.title;
      img.onload = () => { img.style.opacity = "1"; };
    }

    const total = DATA.crises.length;
    $("#crisis-status-text").textContent = isSolved
      ? `CRISE MAÎTRISÉE • ${crisis.id}/${total}`
      : `CRISE ACTIVE • ${crisis.id}/${total}`;
    $("#crisis-zone-chip").textContent = crisis.subtitle;

    // Hotspots
    const layer = $("#hotspots-layer");
    layer.classList.toggle("dimmed", !state.showHotspots);
    layer.innerHTML = crisis.hotspots.map((hs, i) => `
      <button type="button"
        class="hotspot-pin ${activeHotspotId === hs.id ? "active" : ""}"
        style="left: ${hs.x}%; top: ${hs.y}%;"
        data-hotspot-id="${hs.id}"
        aria-label="Indice ${i + 1} : ${hs.label}"
        title="${hs.label}">
        ${i + 1}
      </button>
    `).join("");

    $$(".hotspot-pin", layer).forEach(pin => {
      pin.addEventListener("click", (e) => {
        e.stopPropagation();
        const hs = crisis.hotspots.find(h => h.id === pin.dataset.hotspotId);
        if (!hs) return;
        if (activeHotspotId === hs.id) hideCallout();
        else showCallout(hs);
      });
    });

    // Mission brief
    const severityEl = $("#mission-severity");
    severityEl.textContent = isSolved ? "Crise résolue • Plan Lean appliqué" : crisis.severity;
    severityEl.classList.toggle("solved", isSolved);
    $("#mission-title").textContent = crisis.title;
    $("#mission-pitch").textContent = crisis.pitch;

    // Reveal button & Solution panel
    const revealBtn = $("#btn-reveal-solution");
    const solPanel = $("#solution-panel");

    if (isSolved) {
      revealBtn.classList.add("hidden");
      solPanel.classList.remove("hidden");
      renderSolutionContent(crisis);
    } else {
      revealBtn.classList.remove("hidden");
      solPanel.classList.add("hidden");
    }

    const nextBtn = $("#btn-next-after-reveal");
    if (state.currentCrisisIdx === DATA.crises.length - 1 || state.solvedIds.length === DATA.crises.length) {
      nextBtn.textContent = "Voir le Bilan & Podium 🏆";
    } else {
      nextBtn.textContent = "Crise suivante →";
    }
  }

  function renderSolutionContent(crisis) {
    $("#solution-wastes").innerHTML = crisis.wastes.map(w => `<li>${w}</li>`).join("");

    const row = $("#winning-cards-row");
    row.innerHTML = crisis.solutionCardIds.map(id => {
      const card = getCardById(id);
      const cat = getCategory(card.categoryKey);
      return `
        <button type="button" class="mini-winning-card"
          data-zoom-card="${card.id}"
          style="--card-accent: ${cat.color}; --card-accent-bg: ${cat.bg};"
          title="Cliquer pour agrandir la carte">
          <div class="mini-card-top">
            <span class="mini-card-badge">${card.categoryBadge}</span>
            <span class="mini-card-icon">${card.icon}</span>
          </div>
          <strong>${card.title}</strong>
          <span class="mini-card-memo">${card.memo}</span>
        </button>
      `;
    }).join("");

    $$(".mini-winning-card", row).forEach(btn => {
      btn.addEventListener("click", () => openCardZoom(Number(btn.dataset.zoomCard)));
    });

    $("#solution-impact-text").textContent = crisis.impactSummary;
    window.LF_HOST?.renderAnswers(crisis);
  }

  function showCallout(hs) {
    activeHotspotId = hs.id;
    $("#callout-title").textContent = hs.label;
    $("#callout-detail").textContent = hs.detail;
    $("#hotspot-callout").classList.remove("hidden");
    $$(".hotspot-pin").forEach(p => p.classList.toggle("active", p.dataset.hotspotId === hs.id));
    SFX.click();
  }

  function hideCallout() {
    activeHotspotId = null;
    $("#hotspot-callout").classList.add("hidden");
    $$(".hotspot-pin").forEach(p => p.classList.remove("active"));
  }

  function revealCurrentSolution() {
    const crisis = DATA.crises[state.currentCrisisIdx];
    if (!state.solvedIds.includes(crisis.id)) {
      state.solvedIds.push(crisis.id);
      saveState();
      stopTimer();
      SFX.reveal();
      window.LF_HOST?.onReveal(crisis);
      updateHeaderProgress();
      renderCrisisPills();
      renderActiveCrisis();
    }
  }

  function hideCurrentSolution() {
    const crisis = DATA.crises[state.currentCrisisIdx];
    state.solvedIds = state.solvedIds.filter(id => id !== crisis.id);
    const given = state.awards[crisis.id] || {};
    state.teams.forEach(t => { t.score = Math.max(0, t.score - (given[t.id] || 0)); });
    delete state.awards[crisis.id];
    saveState();
    renderTeams();
    updateHeaderProgress();
    renderCrisisPills();
    renderActiveCrisis();
    SFX.click();
  }

  // =========================================================================
  // TIMER (2 MIN / 3 MIN + WEB AUDIO)
  // =========================================================================
  function renderTimer() {
    $("#timer-display").textContent = formatTime(timerRemaining);
    const pct = (timerRemaining / state.timerDuration) * 100;
    $("#timer-progress-fill").style.width = `${Math.max(0, pct)}%`;

    const widget = $("#timer-widget");
    widget.classList.toggle("warning", timerRemaining > 0 && timerRemaining <= 30);
    widget.classList.toggle("expired", timerRemaining === 0);

    $("#timer-icon-play").classList.toggle("hidden", timerRunning);
    $("#timer-icon-pause").classList.toggle("hidden", !timerRunning);

    $$(".preset-btn").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.seconds) === state.timerDuration);
    });
    window.LF_HOST?.changed();
  }

  function startTimer() {
    if (timerRemaining <= 0) timerRemaining = state.timerDuration;
    timerRunning = true;
    SFX.timerStart();
    renderTimer();

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      timerRemaining = Math.max(0, timerRemaining - 1);
      if (timerRemaining === 30 || timerRemaining === 10) SFX.timerWarn();
      if (timerRemaining === 0) {
        stopTimer();
        SFX.timerEnd();
      }
      renderTimer();
    }, 1000);
  }

  function stopTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    timerInterval = null;
    renderTimer();
  }

  function toggleTimer() {
    if (timerRunning) stopTimer();
    else startTimer();
  }

  function resetTimer(newDuration = state.timerDuration) {
    stopTimer();
    state.timerDuration = newDuration;
    timerRemaining = newDuration;
    saveState();
    renderTimer();
  }

  // =========================================================================
  // SCOREBOARD DES 5 GROUPES
  // =========================================================================
  function renderTeams() {
    const grid = $("#teams-grid");
    grid.innerHTML = state.teams.map(team => `
      <div class="team-chip" data-team-id="${team.id}" style="--team-color: ${team.color}">
        <div class="team-meta">
          <input type="text" class="team-name-input" value="${escapeAttr(team.name)}"
            data-rename-team="${team.id}" aria-label="Nom de l'équipe ${team.id}" maxlength="18" />
          <div class="team-score">${team.score} <small>${team.score <= 1 ? "pt" : "pts"}</small></div>
          <div class="team-live" data-live-team="${team.id}"></div>
        </div>
        <div class="team-btns">
          <button type="button" class="score-btn minus" data-score-team="${team.id}" data-delta="-1" title="Retirer 1 point">-1</button>
          <button type="button" class="score-btn" data-score-team="${team.id}" data-delta="1" title="Ajouter 1 point">+1</button>
          <button type="button" class="score-btn plus2" data-score-team="${team.id}" data-delta="2" title="Ajouter 2 points">+2</button>
        </div>
      </div>
    `).join("");

    $$("[data-score-team]", grid).forEach(btn => {
      btn.addEventListener("click", () => adjustScore(Number(btn.dataset.scoreTeam), Number(btn.dataset.delta)));
    });

    window.LF_HOST?.refreshTeams();

    $$("[data-rename-team]", grid).forEach(input => {
      input.addEventListener("change", () => {
        const id = Number(input.dataset.renameTeam);
        const team = state.teams.find(t => t.id === id);
        if (team) {
          team.name = input.value.trim() || `Groupe ${id}`;
          input.value = team.name;
          saveState();
        }
      });
    });
  }

  function adjustScore(teamId, delta) {
    const team = state.teams.find(t => t.id === teamId);
    if (!team) return;
    team.score = Math.max(0, team.score + delta);
    saveState();
    renderTeams();

    const chip = $(`.team-chip[data-team-id="${teamId}"]`);
    if (chip) {
      chip.classList.add("score-bump");
      setTimeout(() => chip.classList.remove("score-bump"), 260);
    }
    if (delta > 0) SFX.score();
    else SFX.click();
  }

  // =========================================================================
  // ZOOM CARTE GAGNANTE (RECTO ÉPURÉ)
  // =========================================================================
  function openCardZoom(cardId) {
    const card = getCardById(cardId);
    if (!card) return;
    const cat = getCategory(card.categoryKey);
    $("#card-zoom-title").textContent = `Solution Lean #${card.code}`;
    $("#card-zoom-body").innerHTML = `
      <div class="zoom-solution-card" style="--card-color: ${cat.color}; --card-bg: ${cat.bg};">
        <div class="zoom-card-head">
          <span class="zoom-card-badge">${card.categoryBadge}</span>
          <span style="font-family:var(--font-mono); color:var(--text-muted); font-weight:800;">#${card.code}</span>
        </div>
        <div class="zoom-card-icon">${card.icon}</div>
        <h3 class="zoom-card-title">${card.title}</h3>
        <p class="zoom-card-def">${card.definition}</p>
      </div>
    `;
    $("#card-zoom-dialog").showModal();
  }

  // =========================================================================
  // BILAN FINAL (4 KPI AVANT/APRÈS) + PODIUM CONFETTIS
  // =========================================================================
  function openPodium() {
    const sorted = [...state.teams].sort((a, b) => b.score - a.score || a.id - b.id);
    const [first, second, third, ...rest] = sorted;
    const ptLabel = (n) => `${n} ${n <= 1 ? "pt" : "pts"}`;

    $("#podium-stage").innerHTML = `
      <div class="podium-step rank-2">
        <div class="podium-medal">🥈</div>
        <div class="podium-team-name">${escapeAttr(second.name)}</div>
        <div class="podium-pts">${ptLabel(second.score)}</div>
      </div>
      <div class="podium-step rank-1">
        <div class="podium-medal">🏆</div>
        <div class="podium-team-name">${escapeAttr(first.name)}</div>
        <div class="podium-pts">${ptLabel(first.score)}</div>
      </div>
      <div class="podium-step rank-3">
        <div class="podium-medal">🥉</div>
        <div class="podium-team-name">${escapeAttr(third.name)}</div>
        <div class="podium-pts">${ptLabel(third.score)}</div>
      </div>
    `;

    $("#podium-rest").innerHTML = rest.map((team, idx) => `
      <div class="podium-rest-row">
        <span>#${idx + 4} • ${escapeAttr(team.name)}</span>
        <span>${ptLabel(team.score)}</span>
      </div>
    `).join("");

    $("#podium-dialog").showModal();
    window.LF_HOST?.changed();
    renderFinalKPIsAnimated();
    SFX.fanfare();
    launchConfetti();
  }

  function launchConfetti() {
    const canvas = $("#confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#fbbf24", "#10b981", "#3b82f6", "#06b6d4", "#f97316", "#ef4444", "#a855f7"];
    const pieces = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.4,
      w: 7 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 3.8,
      vy: 2.5 + Math.random() * 4.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    cancelAnimationFrame(confettiAnimId);
    let frames = 0;

    function draw() {
      frames++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;

      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.rot += p.vrot;
        if (p.y < canvas.height + 30) alive++;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });

      if (alive > 0 && frames < 340) {
        confettiAnimId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    confettiAnimId = requestAnimationFrame(draw);
  }

  // =========================================================================
  // EVENTS & KEYBOARD SHORTCUTS
  // =========================================================================
  function updateMuteUI() {
    const btn = $("#btn-mute");
    btn.classList.toggle("muted", state.muted);
    btn.setAttribute("aria-pressed", String(state.muted));
    $("#icon-sound-on").classList.toggle("hidden", state.muted);
    $("#icon-sound-off").classList.toggle("hidden", !state.muted);
  }

  function bindEvents() {
    $("#btn-open-podium").addEventListener("click", openPodium);
    $("#btn-more-confetti").addEventListener("click", () => {
      SFX.fanfare();
      launchConfetti();
    });

    $$("[data-close-dialog]").forEach(btn => {
      btn.addEventListener("click", () => {
        const dlg = $(`#${btn.dataset.closeDialog}`);
        if (dlg && dlg.open) dlg.close();
      });
    });

    $$("dialog").forEach(dlg => {
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
      dlg.addEventListener("close", () => {
        if (dlg.id === "podium-dialog") cancelAnimationFrame(confettiAnimId);
        window.LF_HOST?.changed();
      });
    });

    $("#btn-mute").addEventListener("click", () => {
      state.muted = !state.muted;
      saveState();
      updateMuteUI();
      if (!state.muted) SFX.click();
    });

    $("#btn-fullscreen").addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    function restartGame(newCode) {
      const names = state.teams.map(t => t.name);
      const muted = state.muted;
      state = defaultState();
      state.muted = muted;
      if (!newCode) state.teams.forEach((t, i) => { t.name = names[i] || t.name; }); // mêmes équipes : on garde les noms
      $$("dialog").forEach(d => d.open && d.close());
      saveState();
      resetTimer(120);
      updateMuteUI();
      updateHeaderProgress();
      renderCrisisPills();
      renderActiveCrisis();
      renderTeams();
      if (newCode) window.LF_HOST?.newGame();
      else window.LF_HOST?.resetAnswers();
      SFX.click();
    }
    const openRestart = () => $("#restart-dialog").showModal();
    $("#btn-reset-all").addEventListener("click", openRestart);
    $("#btn-podium-restart").addEventListener("click", openRestart);
    $("#btn-restart-same").addEventListener("click", () => restartGame(false));
    $("#btn-restart-new").addEventListener("click", () => restartGame(true));

    $("#btn-prev-crisis").addEventListener("click", () => selectCrisis(state.currentCrisisIdx - 1));
    $("#btn-next-crisis").addEventListener("click", () => selectCrisis(state.currentCrisisIdx + 1));

    $("#btn-toggle-hotspots").addEventListener("click", () => {
      state.showHotspots = !state.showHotspots;
      saveState();
      const btn = $("#btn-toggle-hotspots");
      btn.classList.toggle("active", state.showHotspots);
      btn.setAttribute("aria-pressed", String(state.showHotspots));
      $("#hotspots-layer").classList.toggle("dimmed", !state.showHotspots);
      if (!state.showHotspots) hideCallout();
      SFX.click();
    });

    $("#callout-close").addEventListener("click", hideCallout);
    $("#diorama-frame").addEventListener("click", (e) => {
      if (!e.target.closest(".hotspot-pin") && !e.target.closest(".hotspot-callout")) {
        hideCallout();
      }
    });

    $$(".preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        resetTimer(Number(btn.dataset.seconds));
        SFX.click();
      });
    });
    $("#btn-timer-toggle").addEventListener("click", toggleTimer);
    $("#btn-timer-reset").addEventListener("click", () => {
      resetTimer(state.timerDuration);
      SFX.click();
    });

    $("#btn-reveal-solution").addEventListener("click", revealCurrentSolution);
    $("#btn-hide-solution").addEventListener("click", hideCurrentSolution);
    $("#btn-next-after-reveal").addEventListener("click", () => {
      if (state.currentCrisisIdx === DATA.crises.length - 1 || state.solvedIds.length === DATA.crises.length) {
        openPodium();
      } else {
        selectCrisis(state.currentCrisisIdx + 1);
      }
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const anyDialogOpen = $$("dialog").some(d => d.open);

      if (e.key.toLowerCase() === "m") {
        $("#btn-mute").click();
        return;
      }
      if (e.key.toLowerCase() === "f" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        $("#btn-fullscreen").click();
        return;
      }

      if (anyDialogOpen) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectCrisis(state.currentCrisisIdx - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        selectCrisis(state.currentCrisisIdx + 1);
      } else if (e.code === "Space") {
        e.preventDefault();
        toggleTimer();
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        revealCurrentSolution();
      }
    });
  }

  // =========================================================================
  // INIT
  // =========================================================================
  // Pont vers host-net.js (connexion des équipes par QR code).
  window.LOGIFLASH_HOST_API = {
    getState: () => state,
    timer: () => ({ left: timerRemaining, running: timerRunning, total: state.timerDuration }),
    podiumOpen: () => $("#podium-dialog").open,
    award(crisisId, points) {
      if (state.awards[crisisId]) return false;
      state.awards[crisisId] = points;
      state.teams.forEach(t => { t.score += points[t.id] || 0; });
      saveState();
      renderTeams();
      if (Object.values(points).some(p => p > 0)) SFX.score();
      return true;
    },
    rerenderSolution() {
      const crisis = DATA.crises[state.currentCrisisIdx];
      if (state.solvedIds.includes(crisis.id)) renderSolutionContent(crisis);
    }
  };

  function init() {
    preloadImages();
    updateMuteUI();
    $("#btn-toggle-hotspots").classList.toggle("active", state.showHotspots);
    $("#btn-toggle-hotspots").setAttribute("aria-pressed", String(state.showHotspots));

    updateHeaderProgress();
    renderCrisisPills();
    renderActiveCrisis();
    renderTimer();
    renderTeams();
    bindEvents();
  }

  init();
})();
