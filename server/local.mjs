// Serveur de test et de secours : sert le jeu et exécute le MÊME SQL que Supabase (PGlite, rôle anon).
//   npm run local        → http://localhost:4182/  (téléphones : même Wi-Fi uniquement)
import http from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

const PORT = Number(process.env.PORT || 4182);
const WEB = fileURLToPath(new URL("../web/", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".json": "application/json" };
const lan = Object.values(networkInterfaces()).flat().find(i => i.family === "IPv4" && !i.internal)?.address;
const lanUrl = lan ? `http://${lan}:${PORT}/` : null;

export const ARGS = {
  lf_create: [], lf_host_sync: ["p_code", "p_token", "p_state"], lf_reset: ["p_code", "p_token"],
  lf_join: ["p_code", "p_name", "p_team", "p_token"], lf_lobby: ["p_code"], lf_state: ["p_code", "p_token"], lf_answer: ["p_code", "p_token", "p_cards"]
};

export async function openDb() {
  const db = new PGlite();
  await db.exec("create role anon nologin; create role authenticated nologin;");
  await db.exec(await readFile(new URL("../supabase/setup.sql", import.meta.url), "utf8"));
  await db.exec("set role anon"); // mêmes droits qu'un navigateur sur Supabase
  return {
    raw: db,
    async rpc(fn, args = {}) {
      const names = ARGS[fn];
      if (!names) throw new Error("UNKNOWN_FUNCTION");
      const used = names.filter(n => n in args);
      const cast = n => (n === "p_state" ? "::jsonb" : n === "p_cards" ? "::int[]" : n === "p_team" ? "::int" : "");
      const sql = `select public.${fn}(${used.map((n, i) => `${n} => $${i + 1}${cast(n)}`).join(", ")}) as r`;
      const vals = used.map(n => (n === "p_state" && args[n] != null ? JSON.stringify(args[n]) : args[n]));
      const { rows } = await db.query(sql, vals);
      return rows[0].r;
    }
  };
}

const send = (res, status, body) => { res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" }); res.end(JSON.stringify(body)); };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = await openDb();
  const queue = []; let running = false; // PGlite : une requête à la fois
  const run = (fn, args) => new Promise((resolve, reject) => { queue.push({ fn, args, resolve, reject }); pump(); });
  async function pump() {
    if (running) return; running = true;
    while (queue.length) { const j = queue.shift(); try { j.resolve(await db.rpc(j.fn, j.args)); } catch (e) { j.reject(e); } }
    running = false;
  }
  http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    try {
      if (url.pathname === "/config.js") { res.writeHead(200, { "content-type": "text/javascript", "cache-control": "no-store" }); return res.end("window.LOGIFLASH_CONFIG = { local: true };\n"); }
      if (url.pathname === "/local/info") return send(res, 200, { local: true, lanUrl });
      if (url.pathname.startsWith("/local/rpc/") && req.method === "POST") {
        let body = "";
        for await (const c of req) { body += c; if (body.length > 20000) return send(res, 413, { message: "TOO_LARGE" }); }
        try { return send(res, 200, await run(url.pathname.slice(11), JSON.parse(body || "{}"))); }
        catch (e) { return send(res, 400, { message: e.message }); }
      }
      let file = path.normalize(path.join(WEB, decodeURIComponent(url.pathname)));
      if (!file.startsWith(WEB)) return send(res, 403, {});
      if (file.endsWith(path.sep)) file += "index.html";
      if (!existsSync(file) || !statSync(file).isFile()) return send(res, 404, { message: "Introuvable" });
      res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
      createReadStream(file).pipe(res);
    } catch { if (!res.headersSent) send(res, 500, { message: "Erreur serveur" }); else res.end(); }
  }).listen(PORT, () => {
    console.log(`\n  LOGIFLASH 2026, mode local`);
    console.log(`  Écran animateur : http://localhost:${PORT}/`);
    console.log(`  Téléphones (même Wi-Fi) : ${lanUrl ?? "aucun réseau"}join.html\n`);
  });
}
