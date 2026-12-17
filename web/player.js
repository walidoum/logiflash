// LOGIFLASH 2026 : page téléphone d'une équipe (rejoindre par QR code, choisir 2 cartes Lean par crise).
(() => {
  const DATA = window.LOGIFLASH_PLAYER_DATA;
  const NET = window.LF_NET;
  const app = document.getElementById("app");
  const toastEl = document.getElementById("toast");

  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const cardById = id => DATA.cards.find(c => c.id === id);
  const cat = key => DATA.categories[key] || { color: "#94a3b8", bg: "rgba(148,163,184,.14)", label: "" };

  let code = (location.hash.replace(/^#\/?/, "") || new URLSearchParams(location.search).get("c") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const KEY = () => `lf.player.${code}`;
  let me = load();               // { token, name, team }
  let view = me ? "game" : "join";
  let srv = null;                // dernier état reçu
  let srvKey = "";
  let pick = [];                 // cartes choisies localement
  let pickCrisis = null;
  let editing = false;           // l'équipe a déjà répondu mais on modifie
  let sending = false;
  let joinTeam = me ? me.team : null;
  let pollTimer = null;
  let polling = true;
  let failures = 0;
  let stateAt = 0;
  let draftName = null;
  let lobby = null;              // { teams, counts } pour l'écran « rejoindre »

  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY()) || "null"); return v && v.token ? v : null; } catch { return null; }
  }
  function save() { try { localStorage.setItem(KEY(), JSON.stringify(me)); } catch {} }

  function toast(msg, ms = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => toastEl.classList.add("hidden"), ms);
  }
  function vibrate(p) { try { navigator.vibrate?.(p); } catch {} }

  const teamInfo = id => {
    const base = DATA.teams.find(t => t.id === id) || DATA.teams[0];
    const live = (srv?.state?.teams || lobby?.teams || []).find?.(t => t.id === id);
    return { ...base, name: live?.name || base.name, score: live?.score ?? 0 };
  };

  // ───────── Écran 1 : rejoindre ─────────
  function renderNoCode() {
    app.innerHTML = `
      <div class="p-join">
        ${logo()}
        <h1 class="p-h1">Rejoindre la partie</h1>
        <p class="p-muted">Scannez le QR code affiché à l'écran, ou entrez le code de la partie.</p>
        <form id="code-form" class="p-form">
          <input id="code-input" class="p-input p-input-code" inputmode="latin" autocomplete="off" autocapitalize="characters" maxlength="6" placeholder="CODE" aria-label="Code de la partie" />
          <button class="p-btn" type="submit">Continuer</button>
        </form>
      </div>`;
    document.getElementById("code-form").addEventListener("submit", e => {
      e.preventDefault();
      const v = document.getElementById("code-input").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (v.length < 4) return toast("Le code fait 4 caractères.");
      location.hash = v;
      location.reload();
    });
  }

  function renderJoin() {
    const name = draftName ?? me?.name ?? "";
    app.innerHTML = `
      <div class="p-join">
        ${logo()}
        <div class="p-code-chip">Partie <strong>${esc(code)}</strong></div>
        <h1 class="p-h1">Opération Sauvetage Lean</h1>
        <p class="p-muted">Votre équipe choisit les 2 bonnes cartes Lean pour sauver l'entrepôt du rush de Noël.</p>
        <form id="join-form" class="p-form" novalidate>
          <label class="p-label" for="name-input">Votre prénom</label>
          <input id="name-input" class="p-input" maxlength="20" autocomplete="given-name" enterkeyhint="done" placeholder="Ex. Sylvie" value="${esc(name)}" />
          <span class="p-label">Votre équipe</span>
          <div class="p-teams" role="radiogroup" aria-label="Équipe">
            ${DATA.teams.map(t => {
              const info = teamInfo(t.id);
              return `<button type="button" role="radio" aria-checked="${joinTeam === t.id}" class="p-team ${joinTeam === t.id ? "on" : ""}" data-team="${t.id}" style="--tc:${t.color}">
                <span class="p-team-dot"></span><span>${esc(info.name)}</span><span class="p-team-count">${lobby?.counts?.[t.id] ? `${lobby.counts[t.id]} 👤` : ""}</span><span class="p-team-check">✓</span>
              </button>`;
            }).join("")}
          </div>
          <button class="p-btn p-btn-big" id="join-btn" type="submit">${me ? "Changer d'équipe" : "Rejoindre"}</button>
          ${me ? `<button class="p-link" type="button" id="cancel-join">Annuler</button>` : ""}
        </form>
      </div>`;
    document.getElementById("name-input").addEventListener("input", e => { draftName = e.target.value; });
    app.querySelectorAll("[data-team]").forEach(b => b.addEventListener("click", () => {
      joinTeam = Number(b.dataset.team);
      app.querySelectorAll("[data-team]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
      vibrate(8);
    }));
    document.getElementById("cancel-join")?.addEventListener("click", () => { view = "game"; render(true); });
    document.getElementById("join-form").addEventListener("submit", async e => {
      e.preventDefault();
      const n = document.getElementById("name-input").value.trim();
      if (!n) return toast("Entrez votre prénom.");
      if (!joinTeam) return toast("Choisissez votre équipe.");
      const btn = document.getElementById("join-btn");
      btn.disabled = true; btn.textContent = "Connexion…";
      try {
        const r = await NET.rpc("lf_join", { p_code: code, p_name: n, p_team: joinTeam, p_token: me?.token ?? null });
        me = { token: r.token, name: n, team: joinTeam };
        save();
        view = "game";
        vibrate(20);
        srvKey = "";
        await poll(true);
      } catch (err) {
        toast(err.message);
        btn.disabled = false; btn.textContent = me ? "Changer d'équipe" : "Rejoindre";
      }
    });
  }

  function logo() {
    return `<div class="p-logo"><svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect width="36" height="36" rx="10" fill="url(#g)"/><path d="M18 7L28 12.5V23.5L18 29L8 23.5V12.5L18 7Z" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M13.5 21L17 24L23 17" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><defs><linearGradient id="g" x1="0" y1="0" x2="36" y2="36"><stop stop-color="#2563eb"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs></svg><span>LOGIFLASH <em>2026</em></span></div>`;
  }

  // ───────── Écran 2 : la partie ─────────
  function header() {
    const t = teamInfo(me.team);
    return `
      <header class="p-top" style="--tc:${t.color}">
        <div class="p-top-team"><span class="p-team-dot"></span><div><strong>${esc(t.name)}</strong><small>${esc(me.name)} · <button class="p-link-sm" id="change-team" type="button">changer</button></small></div></div>
        <div class="p-top-score"><strong>${t.score}</strong><small>${t.score > 1 ? "pts" : "pt"}</small></div>
      </header>`;
  }

  function cardTile(c, opts = {}) {
    const idx = pick.indexOf(c.id);
    const classes = ["p-card", opts.selectable ? "selectable" : "", idx >= 0 && opts.selectable ? "on" : "", opts.good ? "good" : "", opts.bad ? "bad" : ""].join(" ");
    return `<button type="button" class="${classes}" data-card="${c.id}" ${opts.selectable ? "" : "disabled"} aria-pressed="${idx >= 0}">
      ${idx >= 0 && opts.selectable ? `<span class="p-card-num">${idx + 1}</span>` : ""}
      <span class="p-card-icon">${c.icon}</span>
      <strong class="p-card-title">${esc(c.title)}</strong>
      <span class="p-card-memo">${esc(c.memo)}</span>
    </button>`;
  }

  // Ordre mélangé, différent à chaque crise, mais identique pour tous les membres d'une même équipe.
  function shuffled(crisisId) {
    let h = 2166136261;
    for (const ch of `${code}:${crisisId}:${me.team}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rnd = () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const list = [...DATA.cards];
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }

  function timerChip(st) {
    if (!st.timer || (!st.timer.running && !(st.timer.left > 0 && st.timer.left < st.timer.total))) return "";
    return `<div class="p-timer ${st.timer.running ? "run" : ""}" id="p-timer">⏱ <span>${fmt(timerLeft(st))}</span></div>`;
  }
  function timerLeft(st) {
    const t = st.timer;
    if (!t) return 0;
    return Math.max(0, Math.round(t.left - (t.running ? (Date.now() - stateAt) / 1000 : 0)));
  }
  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  function renderGame() {
    if (!srv) { app.innerHTML = `<div class="p-center"><div class="p-spinner"></div><p class="p-muted">Connexion à la partie…</p></div>`; return; }
    const st = srv.state || {};
    const crisis = DATA.crises.find(c => c.id === st.crisis);
    const mates = `<footer class="p-mates"><span>Votre équipe (${srv.mates.length})</span> ${srv.mates.map(esc).join(" · ")}</footer>`;

    if (st.closed) {
      app.innerHTML = `<div class="p-join">${logo()}<h1 class="p-h1">Partie terminée</h1><p class="p-muted">L'animateur a lancé une nouvelle partie. Scannez le nouveau QR code affiché à l'écran.</p></div>`;
      polling = false; clearTimeout(pollTimer); return;
    }
    if (st.end) { app.innerHTML = header() + renderEnd(st) + mates; bindCommon(); return; }
    if (!crisis) {
      app.innerHTML = header() + `<main class="p-main"><div class="p-wait"><div class="p-spinner"></div><h2>Vous êtes dans l'équipe !</h2><p class="p-muted">Regardez l'écran : la première crise arrive.</p></div></main>` + mates;
      bindCommon(); return;
    }
    if (pickCrisis !== crisis.id) { pickCrisis = crisis.id; pick = []; editing = false; window.scrollTo(0, 0); }

    const total = DATA.crises.length;
    const answer = srv.answer;
    const revealed = !st.open;
    let body = `
      <section class="p-crisis">
        <div class="p-crisis-img"><img src="${esc(crisis.image)}" alt="" /><span class="p-chip">Crise ${crisis.id}/${total}</span>${timerChip(st)}</div>
        <h2>${esc(crisis.title.replace(/^Crise \d+ — /, ""))}</h2>
        <p class="p-pitch">${esc(crisis.pitch)}</p>
      </section>`;

    if (revealed) {
      const sol = Array.isArray(st.solution) ? st.solution : [];
      const pts = st.awards?.[crisis.id]?.[me.team];
      const mine = answer?.cards || [];
      const hits = mine.filter(id => sol.includes(id)).length;
      const verdict = !answer ? { cls: "none", t: "Pas de réponse envoyée", s: "Votre équipe n'a pas validé de cartes à temps." }
        : hits === 2 ? { cls: "win", t: "Bravo, duo parfait !", s: "Les 2 cartes sont les bonnes." }
        : hits === 1 ? { cls: "mid", t: "Presque !", s: "1 carte sur 2 est la bonne." }
        : { cls: "lose", t: "Raté cette fois", s: "Aucune des 2 cartes n'était attendue." };
      body += `
        <section class="p-result ${verdict.cls}">
          <div class="p-result-pts">${pts != null ? `+${pts}` : "…"}<small>${pts != null ? (pts > 1 ? "pts" : "pt") : ""}</small></div>
          <div><h3>${verdict.t}</h3><p>${verdict.s}</p></div>
        </section>
        <h3 class="p-sub">La solution Lean</h3>
        <div class="p-cards">${sol.map(id => cardById(id)).filter(Boolean).map(c => cardTile(c, { good: true })).join("")}</div>
        ${answer ? `<h3 class="p-sub">Votre réponse</h3><div class="p-cards">${mine.map(id => cardById(id)).filter(Boolean).map(c => cardTile(c, { good: sol.includes(c.id), bad: !sol.includes(c.id) })).join("")}</div>` : ""}
        <p class="p-muted p-center-text">Regardez l'écran : crise suivante dans un instant.</p>`;
    } else if (answer && !editing) {
      body += `
        <section class="p-sent">
          <div class="p-sent-icon">✓</div>
          <div><h3>Réponse de l'équipe envoyée</h3><p>par ${esc(answer.by)} · modifiable jusqu'à la révélation</p></div>
        </section>
        <div class="p-cards">${answer.cards.map(id => cardById(id)).filter(Boolean).map(c => cardTile(c, {})).join("")}</div>
        <button class="p-btn p-btn-ghost" id="edit-answer" type="button">Modifier la réponse</button>`;
    } else {
      body += `
        <div class="p-instr"><strong>Choisissez 2 cartes Lean</strong><span>Une seule réponse par équipe : mettez-vous d'accord !</span></div>
        <div class="p-cards">${shuffled(crisis.id).map(c => cardTile(c, { selectable: true })).join("")}</div>
        <div class="p-dock">
          <button class="p-btn p-btn-big" id="send-answer" type="button" ${pick.length === 2 && !sending ? "" : "disabled"}>
            ${sending ? "Envoi…" : pick.length === 2 ? "Valider pour l'équipe" : `Choisissez ${2 - pick.length} carte${2 - pick.length > 1 ? "s" : ""}`}
          </button>
          ${editing ? `<button class="p-link" id="cancel-edit" type="button">Garder la réponse actuelle</button>` : ""}
        </div>`;
    }
    app.innerHTML = header() + `<main class="p-main">${body}</main>` + mates;
    bindCommon();

    app.querySelectorAll(".p-card.selectable").forEach(b => b.addEventListener("click", () => {
      const id = Number(b.dataset.card);
      if (pick.includes(id)) pick = pick.filter(x => x !== id);
      else if (pick.length < 2) pick = [...pick, id];
      else pick = [pick[1], id];
      vibrate(8);
      renderGame();
    }));
    document.getElementById("send-answer")?.addEventListener("click", sendAnswer);
    document.getElementById("edit-answer")?.addEventListener("click", () => { editing = true; pick = [...(answer?.cards || [])]; renderGame(); });
    document.getElementById("cancel-edit")?.addEventListener("click", () => { editing = false; pick = []; renderGame(); });
  }

  function renderEnd(st) {
    const teams = [...(st.teams || [])].sort((a, b) => b.score - a.score || a.id - b.id);
    const rank = teams.findIndex(t => t.id === me.team) + 1;
    const medal = ["🏆", "🥈", "🥉"][rank - 1] || "🎄";
    return `<main class="p-main">
      <section class="p-end"><div class="p-end-medal">${medal}</div><h2>${rank ? `${rank}${rank === 1 ? "re" : "e"} place` : "Fin de la mission"}</h2><p class="p-muted">Mission LOGIFLASH terminée. Regardez le podium à l'écran !</p></section>
      <ol class="p-rank">${teams.map(t => {
        const base = DATA.teams.find(x => x.id === t.id) || {};
        return `<li class="${t.id === me.team ? "me" : ""}" style="--tc:${base.color}"><span class="p-team-dot"></span><span>${esc(t.name)}</span><strong>${t.score}</strong></li>`;
      }).join("")}</ol>
    </main>`;
  }

  function bindCommon() {
    document.getElementById("change-team")?.addEventListener("click", () => { view = "join"; joinTeam = me.team; render(true); });
  }

  async function sendAnswer() {
    if (pick.length !== 2 || sending) return;
    sending = true; renderGame();
    try {
      await NET.rpc("lf_answer", { p_code: code, p_token: me.token, p_cards: pick });
      vibrate([20, 40, 20]);
      toast("Réponse envoyée à l'écran ✓");
      editing = false; pick = [];
      srvKey = "";
      await poll(true);
    } catch (err) {
      toast(err.message);
    } finally {
      sending = false; renderGame();
    }
  }

  function render(force) {
    if (!code) return renderNoCode();
    if (view === "join") return renderJoin();
    renderGame();
  }

  // ───────── Synchronisation ─────────
  async function poll(once) {
    if (!me || !code) return;
    try {
      const r = await NET.rpc("lf_state", { p_code: code, p_token: me.token });
      failures = 0;
      toastEl.dataset.net === "1" && (toastEl.classList.add("hidden"), toastEl.dataset.net = "");
      const k = JSON.stringify(r);
      if (r.team !== me.team || r.name !== me.name) { me.team = r.team; me.name = r.name; save(); }
      if (k !== srvKey) {
        const prevCrisis = srv?.state?.crisis, prevOpen = srv?.state?.open;
        srv = r; srvKey = k; stateAt = Date.now();
        if (prevCrisis != null && (prevCrisis !== srv.state.crisis || prevOpen !== srv.state.open)) vibrate(40);
        if (view === "game" && !sending) renderGame();
        if (prevOpen === true && srv.state?.open === false) document.querySelector(".p-result, .p-end")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } catch (err) {
      if (err.code === "NOT_JOINED" || err.code === "NO_GAME") {
        me = null; try { localStorage.removeItem(KEY()); } catch {}
        view = "join"; srv = null; render(true); toast(err.message, 4000);
        return;
      }
      failures++;
      if (failures >= 2) { toastEl.dataset.net = "1"; toast("Connexion instable… on réessaie", 3000); }
    }
    if (once) return;
  }

  function loop() {
    clearTimeout(pollTimer);
    const base = document.hidden ? 8000 : 2000;
    const delay = Math.min(10000, base * Math.pow(1.6, Math.min(failures, 4))) + Math.random() * 600;
    if (!polling) return;
    pollTimer = setTimeout(async () => { await poll(); if (polling) loop(); }, delay);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { poll(true); loop(); } });

  setInterval(() => {
    const el = document.querySelector("#p-timer span");
    if (el && srv?.state) {
      const left = timerLeft(srv.state);
      el.textContent = fmt(left);
      el.parentElement.classList.toggle("warn", left <= 30 && left > 0);
    }
  }, 500);

  if (!NET.configured) {
    app.innerHTML = `<div class="p-center"><p>Le jeu n'est pas encore relié à son serveur (config.js).</p></div>`;
    return;
  }
  async function loadLobby() {
    if (!code || view !== "join") return;
    try {
      lobby = await NET.rpc("lf_lobby", { p_code: code });
      if (view === "join" && !document.activeElement?.matches("input")) renderJoin();
    } catch (err) {
      if (err.code === "NO_GAME") { toast(err.message, 5000); }
    }
  }
  setInterval(loadLobby, 5000);
  render(true);
  loadLobby();
  if (me) poll(true).then(loop); else loop();
})();
