// Génère web/player-data.js depuis web/data.js : ce que les téléphones ont besoin d'afficher,
// SANS les solutions (cartes gagnantes, crise de chaque carte, gaspillages, résumé d'impact).
//   node scripts/make-player-data.mjs
import { readFile, writeFile } from "node:fs/promises";
import vm from "node:vm";

const src = await readFile(new URL("../web/data.js", import.meta.url), "utf8");
const box = { window: {} };
vm.runInNewContext(src, box);
const D = box.window.LOGIFLASH_DATA;

const out = {
  categories: Object.fromEntries(Object.entries(D.categories).map(([k, c]) => [k, { label: c.label, color: c.color, bg: c.bg }])),
  cards: D.cards.map(c => ({ id: c.id, code: c.code, title: c.title, categoryKey: c.categoryKey, categoryBadge: c.categoryBadge, memo: c.memo, definition: c.definition, icon: c.icon })),
  crises: D.crises.map(c => ({
    id: c.id, shortTitle: c.shortTitle, title: c.title, subtitle: c.subtitle, pitch: c.pitch,
    image: c.image.replace(/assets\/(.+)\.png.*$/, "assets/mini_$1.jpg")
  })),
  teams: D.initialTeams.map(t => ({ id: t.id, name: t.name, color: t.color }))
};
for (const c of out.cards) if (c.icon.includes("<script") || /on\w+=/.test(c.icon)) throw new Error("Icône suspecte");

await writeFile(new URL("../web/player-data.js", import.meta.url),
  `// Généré par scripts/make-player-data.mjs (ne pas modifier à la main).\nwindow.LOGIFLASH_PLAYER_DATA = ${JSON.stringify(out, null, 1)};\n`);
console.log(`player-data.js : ${out.cards.length} cartes, ${out.crises.length} crises`);
