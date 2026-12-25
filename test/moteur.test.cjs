const D = require("../app/data.js"), E = require("../app/engine.js");
const assert = require("assert");
let seed = 7; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 1. textes
assert.equal(D.objections.length, 13); let n = 0, seen = {}, long = [];
for (const o of D.objections) { assert.equal(o.r.length, 3); assert(o.fin && o.goal && o.half);
  for (const k of ["q","ref","ras","pro","arg","con","pre","fin"]) { assert(o[k], o.id + k); chk(o[k]); } chk(o.ced[0]);
  for (const r of o.r) { n++; for (const k of ["n","p","h","v","q","ref","arg","pro"]) assert(r[k], o.id + k); [r.q,r.ref,r.arg,r.pro].forEach(chk); } }
function chk(t) { assert(!seen[t], "doublon: " + t); seen[t] = 1; if (t.length > 118) long.push(t.length + " " + t); }
console.log("raisons", n, "situations", n * 4, "| textes > 118 :", long.length); long.forEach(x => console.log("  ", x));
for (const k in D.react) for (const c in D.chars) assert(D.react[k][c] || D.react[k]._, k + c);
// 2. simulations
const bestI = g => { const s = E.value(g); return s.indexOf(Math.max(...s)); };
const pol = { parfait: bestI, hasard: g => Math.floor(rnd() * g.opts.length),
  creuser: g => { const i = g.opts.findIndex(y => y.x === "creuser"); return i < 0 ? 0 : i; },
  longue: g => g.opts.reduce((m, y, i) => y.t.length > g.opts[m].t.length ? i : m, 0),
  argumente: g => { const i = g.opts.findIndex(y => /argumenter|hors/.test(y.x)); return i < 0 ? 0 : i; },
  "80% juste": g => rnd() < .8 ? bestI(g) : Math.floor(rnd() * 4) };
const N = 6000, res = {};
for (const p in pol) for (const level in E.LEVELS) { const c = { win: 0, half: 0, lose: 0 }; let t = 0, by = {};
  for (let i = 0; i < N; i++) { const g = E.newGame({ level }, rnd); while (!g.over) { assert(g.opts.length === 4, JSON.stringify(g)); assert(new Set(g.opts.map(o => o.t)).size === 4); assert(!/undefined|null|\(e\)/.test(g.say + g.opts.map(o => o.t))); E.play(g, pol[p](g), rnd); assert(g.n <= 8); }
    c[g.over]++; t += g.n; g.log.forEach(l => assert(D.why[l.k], "why " + l.k)); E.debrief(g); by[g.c] = (by[g.c] || 0) + (g.over === "win"); }
  res[p + level] = c.win / N; console.log(p.padEnd(10), level.padEnd(8), "gagne", (100*c.win/N).toFixed(0)+"%", "moitié", (100*c.half/N).toFixed(0)+"%", "tours", (t/N).toFixed(1), p === "parfait" ? JSON.stringify(by) : ""); }
let L = 0, T = 0, ph = {}; for (let i = 0; i < N; i++) { const g = E.newGame({ level: "ouvert" }, rnd); while (!g.over) { const b = bestI(g); T++; const q = ph[g.phase] = ph[g.phase] || [0, 0]; q[1]++; if (g.opts.every((y, k) => k === b || y.t.length < g.opts[b].t.length)) { L++; q[0]++; } E.play(g, b, rnd); } }
console.log("bonne réponse = la plus longue :", (100 * L / T).toFixed(0) + "%", JSON.stringify(ph));
for (const l in E.LEVELS) assert(res["parfait" + l] > .95, "parfait " + l);
assert(res.hasardreserve < .15); assert(res.creuserouvert < .2); assert(res.longuereserve < .3); assert(L / T < .4);
console.log("OK");
