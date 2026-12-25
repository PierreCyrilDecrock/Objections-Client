/* Vérifie que chaque fiche du guide est complète et que les textes respectent les règles du projet. */
const D = require("../app/data.js"), G = require("../app/guide.js"), assert = require("assert");
const themes = { v: G.themes.v.map(x => x[0]), a: G.themes.a.map(x => x[0]) }, ids = new Set(), vus = new Map();
const commun = (o, side) => {
  assert(themes[side].includes(o.theme), "thème de " + o.id);
  for (const k of ["clair", "sens", "autre"]) assert(o[k], o.id + " : " + k);
  assert(o.clair.length <= 70, "sens trop long pour la liste : " + o.id);
};
assert.equal(Object.keys(G.plus).length, D.objections.length);
for (const o of D.objections) { assert(G.plus[o.id], "complément de " + o.id); commun({ id: o.id, ...G.plus[o.id] }, o.side); ids.add(o.id); }
for (const o of G.fiches) {
  assert(/^[a-z]+$/.test(o.id) && !ids.has(o.id) && o.id !== "methode", "identifiant " + o.id); ids.add(o.id); commun(o, o.side);
  for (const k of ["t", "q", "ref", "fin"]) assert(o[k], o.id + " : " + k);
  assert(o.dit.length >= 2 && o.non.length === 2 && o.r.length === 3, "listes de " + o.id);
  assert(o.q.endsWith("?"), "question ouverte de " + o.id);
  for (const r of o.r) { assert.equal(r.length, 6, o.id); assert(r.every(Boolean), o.id); assert(r[3].endsWith("?"), "question de " + r[0]); }
  /* Une même phrase à dire ne sert pas deux fois ; le client est vouvoyé. */
  for (const p of [o.q, o.ref, o.non[0], o.fin, ...o.r.flatMap(r => r.slice(3))]) { assert(!vus.has(p), "doublon : " + p); vus.set(p, o.id); assert(!/(?<![\p{L}])(tu|toi|ton|tes)(?![\p{L}])/iu.test(p), "tutoiement du client : " + p); }
}
for (const s of ["v", "a"]) for (const k of themes[s]) assert([...D.objections.map(o => ({ side: o.side, ...G.plus[o.id] })), ...G.fiches].some(o => o.side === s && o.theme === k), "thème vide " + k);
for (const [k] of G.clients) assert(D.chars[k], "caractère " + k);
assert.equal(ids.size, 33); console.log("guide :", ids.size, "objections, OK");
