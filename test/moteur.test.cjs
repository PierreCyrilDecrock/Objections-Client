const D = require("../app/data.js"), E = require("../app/engine.js");
const assert = require("assert");
let seed = 7; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 1. textes
assert.equal(D.objections.length, 13); let n = 0, seen = {}, long = [];
for (const o of D.objections) { assert.equal(o.r.length, 3); assert(o.fin && o.goal && o.half);
  for (const k of ["q","ref","ras","pro","arg","con","pre","fin"]) { assert(o[k], o.id + k); chk(o[k]); } chk(o.ced[0]);
  for (const r of o.r) { n++; for (const k of ["n","p","h","v","q","ref","arg","pro"]) assert(r[k], o.id + k); [r.q,r.ref,r.arg,r.pro].forEach(chk); assert(!/\(e\)/.test(r.arg + r.pro), "accord visible dans les fiches : " + r.n); } }
D.pool.accueil.forEach(chk);
for (const o of D.objections) { const m = D.more[o.id]; assert(m && m.q.length >= 2 && m.ref.length && m.arg.length && m.fin.length && m.r.length === 3, "variantes de " + o.id);
  for (const k of ["q", "ref", "arg", "fin"]) m[k].forEach(chk); for (const l of m.r) { assert.equal(l.length, 3); l.forEach(chk); } }
for (const s of ["v", "a"]) { assert.equal(D.more.doute[s].length, 4); for (const l of D.more.doute[s]) { assert.equal(l.length, 2); l.forEach(chk); } }
for (const s of ["v", "a"]) for (const o of D.objections.filter(x => x.side === s)) assert(D.second[s].some(x => x[0] !== o.id && !x[2].includes(o.id)), "deuxième objection pour " + o.id);
function chk(t) { assert(!seen[t], "doublon: " + t); seen[t] = 1; if (t.length > 118) long.push(t.length + " " + t); }
console.log("raisons", n, "situations", n * 4, "| textes > 118 :", long.length); long.forEach(x => console.log("  ", x));
for (const k in D.react) for (const c in D.chars) assert(D.react[k][c] || D.react[k]._, k + c);
// 2. simulations
const bestI = g => { const s = E.value(g); return s.indexOf(Math.max(...s)); };
const pol = { parfait: bestI, hasard: g => Math.floor(rnd() * g.opts.length),
  creuser: g => { const i = g.opts.findIndex(y => y.x === "creuser"); return i < 0 ? 0 : i; },
  longue: g => g.opts.reduce((m, y, i) => y.t.length > g.opts[m].t.length ? i : m, 0),
  argumente: g => { const i = g.opts.findIndex(y => /argumenter|hors/.test(y.x)); return i < 0 ? 0 : i; },
  /* La même recette pour tous, sans tenir compte du caractère : elle ne doit pas suffire */
  recette: g => { const ordre = { vague: g.warm ? ["creuser"] : ["reformuler", "creuser"], indice: ["creuser"], repli: ["creuser", "accueillir"], raison: ["argumenter", "prouver"], doute: ["rassurer", "prouver"], signal: ["conclure"] }[g.phase];
    for (const x of ordre) { const i = g.opts.findIndex(y => y.x === x); if (i >= 0) return i; } return 0; },
  "80% juste": g => rnd() < .8 ? bestI(g) : Math.floor(rnd() * 4) };
const N = 6000, res = {};
for (const p in pol) for (const level in E.LEVELS) { const c = { win: 0, half: 0, lose: 0 }; let t = 0, by = {};
  for (let i = 0; i < N; i++) { const g = E.newGame({ level }, rnd); while (!g.over) { assert(g.opts.length === 4, JSON.stringify(g)); assert(new Set(g.opts.map(o => o.t)).size === 4); assert(!/undefined|null|\((e|Il|il)\)/.test(g.say + g.opts.map(o => o.t))); E.play(g, pol[p](g), rnd); assert(g.n <= E.MAX); }
    c[g.over]++; t += g.n; g.log.forEach(l => assert(D.why[l.k], "why " + l.k)); E.debrief(g); by[g.c] = (by[g.c] || 0) + (g.over === "win"); }
  res[p + level] = c.win / N; console.log(p.padEnd(10), level.padEnd(8), "gagne", (100*c.win/N).toFixed(0)+"%", "moitié", (100*c.half/N).toFixed(0)+"%", "tours", (t/N).toFixed(1), p === "parfait" ? JSON.stringify(by) : ""); }
let L = 0, T = 0, ph = {}; for (let i = 0; i < N; i++) { const g = E.newGame({ level: "ouvert" }, rnd); while (!g.over) { const b = bestI(g); T++; const q = ph[g.phase] = ph[g.phase] || [0, 0]; q[1]++; if (g.opts.every((y, k) => k === b || y.t.length < g.opts[b].t.length)) { L++; q[0]++; } E.play(g, b, rnd); } }
console.log("bonne réponse = la plus longue :", (100 * L / T).toFixed(0) + "%", JSON.stringify(ph));
for (const l in E.LEVELS) assert(res["parfait" + l] > .95, "parfait " + l);
assert(res.recetteouvert < .8); assert(res.recettereserve < .35); assert(res.recettecoriace < .15);
assert(res.hasardreserve < .15); assert(res.creuserouvert < .2); assert(res.longuereserve < .3); assert(L / T < .4);
// 3. règles de caractère et imprévus
const tour = (g, x) => { let i = g.opts.findIndex(y => y.x === x); assert(i >= 0, x + " absent en phase " + g.phase); return E.play(g, i, rnd); };
const partie = (c, o = {}) => E.newGame({ level: "ouvert", force: ["commission", 0, c], precise: false, event: null, ...o }, rnd);
let g = tour(partie("presse"), "creuser"); assert.equal(g.phase, "raison");
g = tour(partie("analytique", { precise: true }), "argumenter"); assert.equal(g.phase, "raison"); assert(!g.opts.some(y => y.x === "argumenter" && y.t === g.log[0].t)); tour(g, "prouver"); assert.notEqual(g.phase, "raison");
g = tour(partie("bavard", { precise: true }), "argumenter"); assert.equal(g.phase, "raison"); tour(tour(g, "reformuler"), "argumenter"); assert.notEqual(g.phase, "raison");
g = tour(partie("analytique", { event: "repli" }), "creuser"); assert.equal(g.phase, "repli"); tour(g, "accueillir"); assert.equal(g.phase, "raison");
g = tour(partie("presse", { precise: true, event: "second" }), "argumenter"); assert.equal(g.phase, "raison"); assert(g.two && g.two[0] !== "commission"); tour(g, "argumenter"); assert.equal(g.phase, "signal"); tour(g, "conclure"); assert.equal(g.over, "win");
// 4. formulations : une partie du même client ne propose pas la même phrase, et on voit moins de phrases connues
let deja = 0, tous = 0; for (let k = 0; k < 150; k++) { let seen = [], recent = []; const vus = new Set();
  for (let i = 0; i < 30; i++) { const p = E.newGame({ side: "v", level: "reserve", recent: recent.slice(-6), seen }, rnd); recent.push([p.o, p.r]);
    while (!p.over) { const b = bestI(p), t = p.opts[b].t; if (i >= 10) { tous++; if (vus.has(t)) deja++; } vus.add(t); E.play(p, b, rnd); }
    seen = [...seen, ...p.log.map(x => x.t)].slice(-200); } }
console.log("meilleure réponse déjà vue, parties 11 à 30 :", (100 * deja / tous).toFixed(0) + "%"); assert(deja / tous < .35);
// 5. clients ratés
const fin = over => ({ o: "cher", r: 1, c: "bavard", f: 1, name: "Mme Roux", age: 50, look: 3, what: "visite une maison", over });
let q = E.review([], fin("lose"), 1); assert.equal(q.length, 1);
assert.equal(E.comeback(q, { side: "a" }, 3, false), null); assert(E.comeback(q, { side: "a" }, 4, false)); assert.equal(E.comeback(q, { side: "a" }, 4, true), null);
assert.equal(E.comeback(q, { side: "v" }, 4, false), null); assert.equal(E.comeback(q, { side: "a", obj: "travaux" }, 4, false), null); assert(E.comeback(q, { side: "m" }, 4, false));
const retour = E.newGame({ level: "ouvert", force: ["cher", 1, "bavard"], who: q[0] }, rnd); assert.equal(retour.name, "Mme Roux"); assert.equal(retour.what, "visite une maison"); assert(retour.back);
assert.equal(E.review(q, fin("win"), 2, true).length, 1); q = E.review(q, fin("half"), 5); assert.equal(q.length, 1); assert.equal(q[0].miss, 2); assert.equal(q[0].due, 8);
assert.equal(E.review(q, fin("win"), 8).length, 0);
console.log("OK");
