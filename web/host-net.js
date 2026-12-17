// LOGIFLASH 2026 : connexion des équipes par QR code, côté écran animateur.
// Publie l'état de l'écran (crise, révélation, scores, minuteur) et reçoit les réponses des téléphones.
(() => {
  const API = window.LOGIFLASH_HOST_API;
  const NET = window.LF_NET;
  const DATA = window.LOGIFLASH_DATA;
  if (!API || !NET) return;

  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const KEY = "lf.host.session";

  let session = null;      // { code, token }
  let players = [];
  let answers = [];
  let netOk = null;
  let lastPushed = "";
  let pushTimer = null;
  let lastPushAt = 0;
  let joinUrl = "";
  let busy = false;

  // ───────── État public envoyé aux téléphones ─────────
  function publicState() {
    const st = API.getState();
    const crisis = DATA.crises[st.currentCrisisIdx];
    const solved = st.solvedIds.includes(crisis.id);
    const end = API.podiumOpen();
    const t = API.timer();
    return {
      crisis: crisis.id,
      open: !solved && !end,
      end,
      solution: solved ? crisis.solutionCardIds : null,
      teams: st.teams.map(x => ({ id: x.id, name: x.name, score: x.score })),
      awards: st.awards || {},
      timer: { left: t.left, running: t.running, total: t.total }
    };
  }

  // ───────── Session ─────────
  let sessionP = null;
  function ensureSession() {
    if (!sessionP) {
      sessionP = (async () => {
        let s = null;
        try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
        if (!s?.code || !s?.token) {
          s = await NET.rpc("lf_create", {});
          localStorage.setItem(KEY, JSON.stringify(s));
        }
        session = s;
        await buildJoin();
        return s;
      })().catch(err => { sessionP = null; throw err; });
    }
    return sessionP;
  }

  function newSession() {
    localStorage.removeItem(KEY);
    session = null;
    sessionP = null;
    lastPushed = "";
    return ensureSession();
  }

  async function buildJoin() {
    let base = new URL("join.html", location.href);
    if (!NET.online && /^(localhost|127\.)/.test(location.hostname)) {
      try {
        const info = await (await fetch("local/info", { cache: "no-store" })).json();
        if (info.lanUrl) base = new URL("join.html", info.lanUrl);
      } catch {}
    }
    base.hash = session.code;
    joinUrl = base.toString();
    $("#join-code").textContent = session.code;
    $("#join-url").textContent = joinUrl.replace(/^https?:\/\//, "");
    if (window.QRCode) {
      const svg = await window.QRCode.toString(joinUrl, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0b1222", light: "#ffffff" } });
      $("#join-qr").innerHTML = svg;
    } else {
      $("#join-qr").textContent = "QR indisponible";
    }
  }

  // ───────── Synchronisation ─────────
  async function sync(withState = true) {
    await ensureSession();
    const st = publicState();
    const key = JSON.stringify(st);
    const send = withState && key !== lastPushed;
    try {
      const mine = session;
      const r = await NET.rpc("lf_host_sync", { p_code: mine.code, p_token: mine.token, p_state: send ? st : null });
      if (mine !== session) return; // réponse d'une ancienne partie : on l'ignore
      if (send) { lastPushed = key; lastPushAt = Date.now(); }
      players = r.players || [];
      answers = r.answers || [];
      netOk = true;
    } catch (err) {
      if (err.code === "HOST_DENIED") { await newSession(); }
      netOk = false;
      throw err;
    } finally {
      refreshAll();
    }
  }

  function changed() {
    clearTimeout(pushTimer);
    const wait = Math.max(150, 1000 - (Date.now() - lastPushAt));
    pushTimer = setTimeout(() => sync().catch(() => {}), wait);
  }

  async function loop() {
    if (!busy) {
      busy = true;
      try { await sync(); } catch {}
      busy = false;
    }
    setTimeout(loop, document.hidden ? 6000 : 2000);
  }

  // ───────── Points automatiques à la révélation ─────────
  function pointsFor(crisis, list) {
    const pts = {};
    list.filter(a => a.crisis === crisis.id).forEach(a => {
      const hits = a.cards.filter(id => crisis.solutionCardIds.includes(id)).length;
      pts[a.team] = hits; // 2 cartes justes = +2, 1 carte = +1
    });
    return pts;
  }

  async function onReveal(crisis) {
    for (let i = 0; i < 3; i++) {
      try { await sync(false); break; } catch { await new Promise(r => setTimeout(r, 700)); }
    }
    API.award(crisis.id, pointsFor(crisis, answers));
    API.rerenderSolution();
    changed();
  }

  async function resetAnswers() {
    try {
      await ensureSession();
      await NET.rpc("lf_reset", { p_code: session.code, p_token: session.token });
      answers = [];
      refreshAll();
    } catch {}
  }

  // ───────── Affichage ─────────
  const teamPlayers = id => players.filter(p => p.team === id);
  const currentCrisis = () => DATA.crises[API.getState().currentCrisisIdx];
  const answerOf = (crisisId, teamId) => answers.find(a => a.crisis === crisisId && a.team === teamId);

  function refreshTeams() {
    const crisis = currentCrisis();
    document.querySelectorAll("[data-live-team]").forEach(el => {
      const id = Number(el.dataset.liveTeam);
      const n = teamPlayers(id).length;
      const a = answerOf(crisis.id, id);
      el.innerHTML = `<span title="Joueurs connectés">👥 ${n}</span>${a ? `<span class="live-ok" title="Réponse envoyée par ${esc(a.by)}">✓ réponse</span>` : n ? `<span class="live-wait">en réflexion…</span>` : ""}`;
    });
  }

  function refreshAll() {
    $("#join-count").textContent = players.length;
    refreshTeams();

    const st = API.getState();
    const crisis = currentCrisis();
    const active = st.teams.filter(t => teamPlayers(t.id).length > 0);
    const got = st.teams.filter(t => answerOf(crisis.id, t.id));
    const status = $("#answers-status");
    status.classList.toggle("hidden", st.solvedIds.includes(crisis.id));
    if (players.length === 0) {
      status.innerHTML = `<button type="button" class="answers-join" id="answers-join">📱 Faire rejoindre les équipes (QR code)</button>`;
      $("#answers-join").onclick = openJoin;
    } else {
      status.innerHTML = `<span>Réponses reçues</span><strong>${got.length} / ${active.length || st.teams.length}</strong>
        <span class="answers-dots">${st.teams.map(t => `<i title="${esc(t.name)}" style="--team-color:${t.color}" class="${answerOf(crisis.id, t.id) ? "on" : ""}"></i>`).join("")}</span>`;
    }

    $("#join-teams").innerHTML = st.teams.map(t => {
      const names = teamPlayers(t.id).map(p => p.name);
      return `<div class="join-team" style="--team-color:${t.color}">
        <div class="join-team-head"><i></i><strong>${esc(t.name)}</strong><span>${names.length}</span></div>
        <div class="join-team-names">${names.length ? names.map(esc).join(", ") : "<em>personne pour l'instant</em>"}</div>
      </div>`;
    }).join("");

    const net = $("#join-net");
    if (!NET.configured) net.innerHTML = `<span class="bad">Serveur non configuré (config.js)</span>`;
    else if (netOk === false) net.innerHTML = `<span class="bad">Connexion au serveur perdue, nouvel essai…</span>`;
    else net.innerHTML = NET.online ? `<span class="good">● En ligne : fonctionne en 4G/5G et sur tout Wi-Fi</span>` : `<span class="warn">● Mode local : téléphones sur le même Wi-Fi uniquement</span>`;
    $("#btn-open-join").classList.toggle("offline", netOk === false);
  }

  function renderAnswers(crisis) {
    const box = $("#team-answers");
    if (!box) return;
    const st = API.getState();
    const given = st.awards?.[crisis.id] || {};
    const cardTitle = id => DATA.cards.find(c => c.id === id)?.title || `#${id}`;
    box.innerHTML = st.teams.map(t => {
      const a = answerOf(crisis.id, t.id);
      const pts = given[t.id] || 0;
      const cards = a ? a.cards.map(id => `<span class="ta-card ${crisis.solutionCardIds.includes(id) ? "ok" : "ko"}">${crisis.solutionCardIds.includes(id) ? "✓" : "✗"} ${esc(cardTitle(id))}</span>`).join("") : `<span class="ta-none">pas de réponse</span>`;
      return `<div class="ta-row" style="--team-color:${t.color}"><span class="ta-team"><i></i>${esc(t.name)}</span><span class="ta-cards">${cards}</span><strong class="ta-pts ${pts ? "plus" : ""}">+${pts}</strong></div>`;
    }).join("");
    $("#team-answers-block").classList.toggle("hidden", players.length === 0 && answers.length === 0);
  }

  function openJoin() {
    const d = $("#join-dialog");
    if (!d.open) d.showModal();
    ensureSession().catch(err => { $("#join-net").innerHTML = `<span class="bad">${esc(err.message)}</span>`; });
  }

  async function newGame() {
    // Prévient les téléphones de l'ancienne partie, puis crée un nouveau code / QR.
    try { if (session) await NET.rpc("lf_host_sync", { p_code: session.code, p_token: session.token, p_state: { ...publicState(), crisis: null, open: false, end: false, closed: true } }); } catch {}
    players = []; answers = [];
    $("#join-qr").innerHTML = "";
    $("#join-code").textContent = "····";
    const d = $("#join-dialog"); if (!d.open) d.showModal();
    try { await newSession(); lastPushed = ""; await sync(); } catch (err) { $("#join-net").innerHTML = `<span class="bad">${esc(err.message)}</span>`; }
  }

  window.LF_HOST = { changed, onReveal, resetAnswers, renderAnswers, refreshTeams, newGame };

  $("#btn-open-join").addEventListener("click", openJoin);
  refreshAll();
  if (!NET.configured) return;
  ensureSession().then(() => {
    if (!API.getState().solvedIds.length && !players.length) openJoin();
    loop();
  }).catch(err => {
    refreshAll();
    $("#join-net").innerHTML = `<span class="bad">${esc(err.message)}</span>`;
    setTimeout(loop, 3000);
  });
})();
