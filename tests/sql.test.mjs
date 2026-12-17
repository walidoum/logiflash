// Vérifie la logique serveur (même SQL que Supabase, exécuté sous le rôle anon).
import test from "node:test";
import assert from "node:assert/strict";
import { openDb } from "../server/local.mjs";

const db = await openDb();
const fails = async (p, code) => assert.rejects(p, e => e.message.includes(code));

test("tables fermées au navigateur", async () => {
  await assert.rejects(db.raw.query("select * from public.lf_answers"));
  await assert.rejects(db.raw.query("select public.lf_hash('x')"));
});

test("partie complète : rejoindre, répondre, secret entre équipes", async () => {
  const g = await db.rpc("lf_create", {});
  assert.match(g.code, /^[A-Z2-9]{4}$/);
  const state = { crisis: 1, open: true, end: false, teams: [{ id: 1, name: "Rennes", score: 0 }], awards: {} };
  await db.rpc("lf_host_sync", { p_code: g.code, p_token: g.token, p_state: state });
  await fails(db.rpc("lf_host_sync", { p_code: g.code, p_token: "faux", p_state: state }), "HOST_DENIED");

  const lobby = await db.rpc("lf_lobby", { p_code: g.code.toLowerCase() });
  assert.equal(lobby.teams[0].name, "Rennes");
  const a = await db.rpc("lf_join", { p_code: g.code, p_name: "  Léa  ", p_team: 1 });
  const b = await db.rpc("lf_join", { p_code: g.code, p_name: "Sam", p_team: 2 });
  const a2 = await db.rpc("lf_join", { p_code: g.code, p_name: "Max", p_team: 1 });
  await fails(db.rpc("lf_join", { p_code: g.code, p_name: "X", p_team: 7 }), "BAD_TEAM");
  await fails(db.rpc("lf_join", { p_code: "ZZZZ", p_name: "X", p_team: 1 }), "NO_GAME");
  assert.deepEqual((await db.rpc("lf_lobby", { p_code: g.code })).counts, { 1: 2, 2: 1 });

  await fails(db.rpc("lf_answer", { p_code: g.code, p_token: a.token, p_cards: [1, 1] }), "BAD_CARDS");
  await fails(db.rpc("lf_answer", { p_code: g.code, p_token: a.token, p_cards: [1, 11] }), "BAD_CARDS");
  await fails(db.rpc("lf_answer", { p_code: g.code, p_token: a.token, p_cards: [1, 2, 3] }), "BAD_CARDS");
  await db.rpc("lf_answer", { p_code: g.code, p_token: a.token, p_cards: [1, 5] });
  await db.rpc("lf_answer", { p_code: g.code, p_token: a2.token, p_cards: [1, 2] }); // un coéquipier modifie
  await db.rpc("lf_answer", { p_code: g.code, p_token: b.token, p_cards: [3, 4] });

  const sa = await db.rpc("lf_state", { p_code: g.code, p_token: a.token });
  assert.deepEqual(sa.answer, { cards: [1, 2], by: "Max" });
  assert.equal(sa.name, "Léa");
  assert.deepEqual(sa.mates, ["Léa", "Max"]);
  assert.ok(!JSON.stringify(sa).includes("Sam"), "un joueur ne voit pas les autres équipes");
  assert.ok(!JSON.stringify(sa).includes("[3,4]"));

  const host = await db.rpc("lf_host_sync", { p_code: g.code, p_token: g.token });
  assert.equal(host.answers.length, 2);
  assert.equal(host.players.length, 3);

  await db.rpc("lf_host_sync", { p_code: g.code, p_token: g.token, p_state: { ...state, open: false } });
  await fails(db.rpc("lf_answer", { p_code: g.code, p_token: a.token, p_cards: [7, 8] }), "CLOSED");

  // Changer d'équipe garde le même jeton
  const moved = await db.rpc("lf_join", { p_code: g.code, p_name: "Léa", p_team: 3, p_token: a.token });
  assert.equal(moved.token, a.token);
  assert.equal((await db.rpc("lf_state", { p_code: g.code, p_token: a.token })).team, 3);
  await fails(db.rpc("lf_state", { p_code: g.code, p_token: "inconnu" }), "NOT_JOINED");

  await db.rpc("lf_reset", { p_code: g.code, p_token: g.token });
  assert.equal((await db.rpc("lf_host_sync", { p_code: g.code, p_token: g.token })).answers.length, 0);
});
