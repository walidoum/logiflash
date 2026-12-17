// LOGIFLASH : appels au serveur (Supabase en ligne, ou serveur local de test).
// Seule la clé publique (publishable / anon) est utilisée : elle ne donne accès qu'aux fonctions lf_*.
window.LF_NET = (() => {
  const cfg = window.LOGIFLASH_CONFIG || {};
  const online = !!(cfg.url && cfg.key);
  const MESSAGES = {
    NO_GAME: "Partie introuvable : rescannez le QR code de l'écran.",
    NAME_REQUIRED: "Entrez votre prénom.",
    BAD_TEAM: "Choisissez une équipe.",
    FULL: "La partie est complète.",
    NOT_JOINED: "Session expirée : rejoignez à nouveau.",
    CLOSED: "Trop tard : la solution est déjà révélée.",
    BAD_CARDS: "Choisissez exactement 2 cartes différentes.",
    TOO_MANY: "Trop de parties créées, réessayez dans une minute.",
    HOST_DENIED: "Session animateur expirée."
  };

  async function rpc(fn, args = {}) {
    let res;
    try {
      if (online) {
        const headers = { "content-type": "application/json", apikey: cfg.key };
        if (cfg.key.startsWith("eyJ")) headers.authorization = `Bearer ${cfg.key}`; // ancienne clé anon (JWT)
        res = await fetch(`${cfg.url.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, { method: "POST", headers, body: JSON.stringify(args), cache: "no-store" });
      } else {
        res = await fetch(`local/rpc/${fn}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(args), cache: "no-store" });
      }
    } catch {
      const err = new Error("Connexion perdue, nouvel essai…");
      err.code = "NETWORK";
      throw err;
    }
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const raw = (body && body.message) || `HTTP_${res.status}`;
      const err = new Error(MESSAGES[raw] || raw);
      err.code = raw;
      throw err;
    }
    return body;
  }

  return { rpc, online, configured: online || cfg.local === true };
})();
