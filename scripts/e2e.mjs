// Partie de test : écran animateur + 5 vrais téléphones (WebKit) + joueurs simulés par l'API.
//   npm run local   (dans un autre terminal), puis   node scripts/e2e.mjs [dossier-captures] [nb-simulés]
import { webkit, devices } from "playwright";
const BASE = process.env.BASE || "http://localhost:4182/";
const SHOTS = process.argv[2] || "shots";
const BOTS = Number(process.argv[3] || 37);
const errors = [];
const rpc = async (fn, args) => {
  const r = await fetch(new URL(`local/rpc/${fn}`, BASE), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(args) });
  const b = await r.json(); if (!r.ok) throw new Error(b.message); return b;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const watch = (page, who) => { page.on("pageerror", e => errors.push(`${who}: ${e.message}`)); page.on("console", m => m.type() === "error" && errors.push(`${who}: ${m.text()}`)); };

const browser = await webkit.launch();
const hostCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const host = await hostCtx.newPage(); watch(host, "écran");
await host.goto(BASE);
await host.waitForFunction(() => /^[A-Z2-9]{4}$/.test(document.querySelector("#join-code")?.textContent || ""));
const code = await host.textContent("#join-code");
console.log("Code partie :", code);

const phones = [];
for (let i = 0; i < 5; i++) {
  const ctx = await browser.newContext({ ...devices["iPhone 14"] });
  const p = await ctx.newPage(); watch(p, `tél${i + 1}`);
  await p.goto(new URL(`join.html#${code}`, BASE).toString());
  await p.fill("#name-input", ["Léa", "Sam", "Inès", "Hugo", "Yanis"][i]);
  await p.click(`[data-team="${i + 1}"]`);
  if (i === 0) await p.screenshot({ path: `${SHOTS}/1_tel_rejoindre.png` });
  await p.click("#join-btn");
  await p.waitForSelector(".p-top");
  phones.push(p);
}
// Joueurs simulés (API) répartis dans les 5 équipes, qui interrogent le serveur comme un téléphone
const bots = [];
for (let i = 0; i < BOTS; i++) bots.push({ ...(await rpc("lf_join", { p_code: code, p_name: `Bot${i + 1}`, p_team: (i % 5) + 1 })) });
let polling = true, polls = 0, pollErr = 0;
const botLoop = async b => { while (polling) { try { await rpc("lf_state", { p_code: code, p_token: b.token }); polls++; } catch { pollErr++; } await sleep(1800 + Math.random() * 600); } };
bots.forEach(b => botLoop(b));

await sleep(2500);
await host.screenshot({ path: `${SHOTS}/2_ecran_qr.png` });
const count = Number(await host.textContent("#join-count"));
console.log("Joueurs vus par l'écran :", count);
await host.click('#join-dialog [data-close-dialog="join-dialog"].btn-reveal');

// Crise 1 : solution [1,2]. Équipe 1 juste (+2), équipe 2 une carte (+1), équipe 3 fausse, équipe 4 modifie, équipe 5 rien.
const pickAndSend = async (p, ids) => { for (const id of ids) await p.click(`.p-card[data-card="${id}"]`); await p.click("#send-answer"); await p.waitForSelector(".p-sent"); };
await phones[0].click('.p-card[data-card="1"]'); await phones[0].click('.p-card[data-card="2"]');
await phones[0].screenshot({ path: `${SHOTS}/3_tel_choix.png`, fullPage: false });
await phones[0].click("#send-answer"); await phones[0].waitForSelector(".p-sent");
await pickAndSend(phones[1], [1, 5]);
await pickAndSend(phones[2], [9, 10]);
await pickAndSend(phones[3], [3, 4]);
await phones[3].click("#edit-answer"); await pickAndSend(phones[3], [2, 7]); // [3,4] désélectionnées ? non : on repart de la réponse
await phones[0].screenshot({ path: `${SHOTS}/4_tel_envoye.png` });
await sleep(2600);
await host.screenshot({ path: `${SHOTS}/5_ecran_reponses.png` });
const status = await host.textContent("#answers-status");
console.log("Statut écran :", status.replace(/\s+/g, " ").trim());

await host.click("#btn-reveal-solution");
await host.waitForFunction(() => document.querySelectorAll(".ta-row").length === 5);
await sleep(800);
const scores = await host.$$eval(".team-chip .team-score", els => els.map(e => parseInt(e.textContent)));
console.log("Scores après crise 1 :", scores.join(" / "));
await host.screenshot({ path: `${SHOTS}/6_ecran_revelation.png` });
await phones[0].waitForSelector(".p-result", { timeout: 8000 });
await phones[1].waitForSelector(".p-result", { timeout: 8000 });
await phones[0].screenshot({ path: `${SHOTS}/7_tel_resultat.png` });
await phones[1].screenshot({ path: `${SHOTS}/7b_tel_resultat_partiel.png` });
const blocked = await rpc("lf_answer", { p_code: code, p_token: bots[0].token, p_cards: [1, 2] }).then(() => "ACCEPTÉ (bug)", e => e.message);
console.log("Réponse après révélation :", blocked);

// Crise 2 + minuteur
await host.click("#btn-next-after-reveal");
await host.click("#btn-timer-toggle");
await phones[2].waitForFunction(() => document.querySelector(".p-chip")?.textContent.includes("2/4"), null, { timeout: 8000 });
await sleep(2500);
await phones[2].screenshot({ path: `${SHOTS}/8_tel_crise2_minuteur.png` });
const timerTxt = await phones[2].textContent("#p-timer").catch(() => "aucun");
console.log("Minuteur sur téléphone :", timerTxt);
// Masquer/Rejouer retire les points
await pickAndSend(phones[0], [3, 4]);
await sleep(2300);
await host.click("#btn-reveal-solution"); await sleep(1200);
const s2 = await host.$$eval(".team-chip .team-score", els => els.map(e => parseInt(e.textContent)));
await host.click("#btn-hide-solution"); await sleep(400);
const s3 = await host.$$eval(".team-chip .team-score", els => els.map(e => parseInt(e.textContent)));
console.log("Crise 2 révélée :", s2.join("/"), "→ après Masquer :", s3.join("/"));
await host.click("#btn-reveal-solution"); await sleep(1000);

// Podium
await host.click("#btn-open-podium");
await phones[0].waitForSelector(".p-end", { timeout: 8000 });
await phones[0].screenshot({ path: `${SHOTS}/9_tel_fin.png` });
polling = false;
console.log(`Interrogations simulées : ${polls} (erreurs ${pollErr})`);
console.log(errors.length ? "ERREURS :\n" + errors.join("\n") : "Aucune erreur");
await browser.close();
process.exit(0);
