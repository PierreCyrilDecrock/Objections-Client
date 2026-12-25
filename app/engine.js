/* Moteur du jeu : aucune dépendance au navigateur. rnd = fonction aléatoire entre 0 et 1. */
const ENGINE = (() => {
  const D = typeof DATA !== "undefined" ? DATA : require("./data.js");
  const MAX = 10;
  const LEVELS = {
    ouvert:  { t: "Ouvert",  trust: 45, up: 1,    down: 0.8, event: 0.25, d: "Il t'écoute. Son caractère est affiché, peu d'imprévus." },
    reserve: { t: "Réservé", trust: 35, up: 1,    down: 1,   event: 0.5, d: "Tu dois gagner sa confiance. Une partie sur deux réserve un imprévu." },
    coriace: { t: "Coriace", trust: 28, up: 0.95, down: 1.3, event: 0.75, d: "Caractère caché, imprévus fréquents, peu de droit à l'erreur." }
  };
  const WIN = 60, HALF = 44;
  const pick = (a, r) => a[Math.floor(r() * a.length)];
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const O = g => D.objections.find(o => o.id === g.o);
  const R = g => O(g).r[g.r];
  /* Objection en cours : la deuxième, une fois qu'elle est arrivée, tant qu'elle n'est pas levée */
  const now = g => { const [o, i] = g.two && g.phase === "raison" ? g.two : [g.o, g.r], ob = D.objections.find(x => x.id === o); return [ob, ob.r[i]]; };
  const gen = (s, g) => s.replace(/\(e\)/g, g.f ? "e" : "").replace(/\(Il\)/g, g.f ? "Elle" : "Il").replace(/\(il\)/g, g.f ? "elle" : "il");
  const join = (...a) => a.filter(Boolean).join(" ");

  /* Petite phrase d'introduction, jamais deux fois la même dans une partie */
  const intro = (g, r) => { const l = D.chars[g.c].say.filter(x => !g.used.includes(x)), x = l.length ? pick(l, r) : ""; g.used.push(x); return x; };

  /* Toutes les façons de dire un texte : l'original, puis les variantes de D.more */
  const FIELD = { q: 0, arg: 1, pro: 2 };
  const ways = (ob, k, i) => { const m = D.more[ob.id] || {};
    return i === undefined ? [ob[k], ...(m[k] || [])] : [ob.r[i][k], ...(m.r && m.r[i] && k in FIELD ? [m.r[i][FIELD[k]]] : [])]; };
  const waysDoubt = (s, i, k) => [D.pool.doute[s][i][k], D.more.doute[s][i][k === "ras" ? 0 : 1]];

  /* Clients ratés : ils reviennent BACK parties plus tard, jusqu'à être convaincus. n = nombre de parties jouées */
  const BACK = 3, QUEUE = 12;
  const same = (x, g) => x.o === g.o && x.r === g.r && x.c === g.c;
  function review(list, g, n, again) {
    const old = list.find(x => same(x, g)), rest = list.filter(x => !same(x, g));
    if (g.over === "win") return again ? list : rest;
    const { o, r, c, f, name, age, look, what } = g;
    return [...rest, { o, r, c, f, name, age, look, what, due: n + BACK, miss: (old ? old.miss : 0) + 1 }].slice(-QUEUE);
  }
  /* Le client qui doit revenir maintenant, s'il correspond au choix de l'accueil. Jamais deux de suite. */
  function comeback(list, opt, n, last) {
    if (last) return null;
    return list.filter(x => { const o = D.objections.find(y => y.id === x.o);
      return o && o.r[x.r] && x.due <= n && (opt.obj ? x.o === opt.obj : !["v", "a"].includes(opt.side) || o.side === opt.side); }).sort((a, b) => a.due - b.due)[0] || null;
  }

  /* Compétence la moins maîtrisée, dès qu'il y a assez d'essais */
  function weakest(skill) {
    let w = null, m = 0.75;
    for (const k in D.skills) { const s = (skill || {})[k]; if (s && s[1] >= 3 && s[0] / s[1] < m) { m = s[0] / s[1]; w = k; } }
    return w;
  }

  function newGame(opt, r) {
    const side = opt.side === "v" || opt.side === "a" ? opt.side : (r() < 8 / 13 ? "v" : "a");
    let list = D.objections.filter(o => o.side === side);
    if (opt.obj) list = D.objections.filter(o => o.id === opt.obj);
    const recent = opt.recent || [];
    let all = [];
    for (const o of list) for (let i = 0; i < 3; i++) for (const c in D.chars) all.push([o.id, i, c]);
    const weak = r() < 0.6 ? weakest(opt.skill) : null;
    let ch = null;
    if (weak === "confiance") ch = ["mefiant"];
    if (weak === "viser") ch = ["mefiant", "analytique"];
    if (ch) all = all.filter(x => ch.includes(x[2]));
    const fresh = all.filter(x => !recent.some(y => y[0] === x[0] && y[1] === x[1]));
    const [o, i, c] = opt.force || pick(fresh.length ? fresh : all, r);
    const ob = D.objections.find(x => x.id === o), re = ob.r[i];
    const precise = opt.precise !== undefined ? opt.precise : r() < (weak === "repondre" ? 0.8 : weak === "creuser" || weak === "confiance" ? 0 : 0.3);
    const f = r() < 0.5 ? 1 : 0, a = re.a || [32, 68];
    const L = LEVELS[opt.level] || LEVELS.ouvert;
    /* Imprévu : une deuxième objection, ou un client qui se referme après son premier indice */
    const events = [];
    if (weak !== "rassurer") events.push("second");
    if (!precise && c !== "presse") events.push("repli");
    const event = opt.event !== undefined ? opt.event : events.length && r() < L.event ? pick(events, r) : null;
    const g = {
      event, two: null, retry: false, back: false, seen: opt.seen || [],
      o, r: i, c, f, level: LEVELS[opt.level] ? opt.level : "ouvert", precise,
      name: pick(D.people[f ? "f" : "m"], r), age: a[0] + Math.floor(r() * (a[1] - a[0] + 1)), look: Math.floor(r() * 1e6),
      what: re.b || (ob.side === "v" ? pick(["vend un appartement", "vend une maison"], r) : pick(["visite un appartement", "visite une maison"], r)),
      trust: L.trust + (precise ? 14 : 0), pat: { presse: 2, bavard: 4, mefiant: 3, analytique: 3 }[c],
      phase: precise ? "raison" : "vague", end: weak === "conclure" ? "signal" : weak === "rassurer" ? "doute" : r() < 0.5 ? "doute" : "signal",
      doubt: Math.floor(r() * 4), warm: false, reform: false, asked: false, slip: 0, n: 0, used: [], log: [], over: null, opts: []
    };
    if (opt.who) { for (const k of ["f", "name", "age", "look", "what"]) g[k] = opt.who[k]; g.back = true; }
    g.say = gen(join(pick(D.chars[c].open[ob.side], r), precise ? re.p : pick(ob.open, r)), g);
    g.opts = options(g, r);
    return g;
  }

  /* Effet d'un réflexe dans l'état actuel. t = confiance, p = patience, k = clé de réaction et d'explication */
  function judge(g, x) {
    const c = g.c, P = g.phase, soft = c === "analytique" || c === "mefiant";
    const bad = { ceder: { t: -7, p: 0, k: "ced" }, pression: { t: -14, p: -1, k: "pre" } }[x];
    if (bad) return bad;
    if (P === "repli") {
      if (x === "accueillir") return { t: 9, p: 0, k: "accueilok", ok: 1, to: "raison", sk: ["confiance", 1] };
      if (x === "creuser") return { t: -10, p: -1, k: "insiste", sk: ["confiance", 0] };
    }
    if (x === "accueillir") return { t: -4, p: 0, k: "accueiltot", sk: ["creuser", 0] };
    if (P === "vague" || P === "indice" || P === "repli") {
      if (x === "creuser") return P === "indice" ? { t: 9, p: 0, k: "dig2ok", ok: 1, to: "raison", sk: ["creuser", 1] }
        : c === "mefiant" && !g.warm ? { t: -10, p: -1, k: "evasif", sk: ["confiance", 0] }
        : c === "presse" ? { t: 17, p: 0, k: "digvite", ok: 1, to: "raison", sk: ["creuser", 1] }
        : { t: 8, p: 0, k: "digok", ok: 1, to: g.event === "repli" ? "repli" : "indice", sk: ["creuser", 1] };
      if (x === "reformuler") {
        if (P === "vague" && c === "mefiant" && !g.warm) return { t: 9, p: 0, k: "refok", ok: 1, sk: ["confiance", 1] };
        if (g.warm) return { t: -3, p: -1, k: "refbis" };
        return c === "presse" ? { t: -8, p: -1, k: "refvite" } : { t: 3, p: 0, k: "refok", ok: 1 };
      }
      if (x === "fermee") return { t: -4, p: -1, k: "fermee", sk: ["creuser", 0] };
      if (x === "rassurer") return c === "mefiant" && !g.warm ? { t: 2, p: 0, k: "rasconf" } : { t: -3, p: 0, k: "creux", sk: ["creuser", 0] };
      if (x === "prouver") return { t: -5, p: -1, k: "protot", sk: ["creuser", 0] };
      if (x === "conclure") return { t: -10, p: -1, k: "contot", sk: ["creuser", 0] };
      return { t: -8, p: -1, k: "argtot", sk: ["creuser", 0] };
    }
    if (P === "raison") {
      /* La bonne forme fait avancer. La mauvaise coûte cher et laisse l'objection entière. */
      const good = { t: g.retry || g.two ? 6 : 12, p: 0, k: "bon", ok: 1, to: "fin", sk: ["viser", 1] };
      const miss = w => ({ t: -14, p: -1, k: w === "moyenRef" ? "perdu" : "moyen", w, retry: 1, sk: ["viser", 0] });
      if (x === "reformuler") return g.reform ? { t: -3, p: -1, k: "refbis" } : c === "presse" ? { t: -8, p: -1, k: "refvite" } : { t: c === "bavard" ? 7 : 3, p: 0, k: "refraison", ok: 1 };
      if (x === "argumenter") return soft ? miss("moyenPreuve") : c === "bavard" && !g.reform ? miss("moyenRef") : good;
      if (x === "prouver") return soft ? good : miss("moyenArg");
      if (x === "hors") return { t: -7, p: 0, k: "hors", sk: ["repondre", 0] };
      if (x === "creuser") return { t: -6, p: -1, k: "over", sk: ["repondre", 0] };
      if (x === "conclure") return { t: -9, p: -1, k: "contot", sk: ["conclure", 0] };
      return { t: -4, p: 0, k: "creux", sk: ["repondre", 0] };
    }
    if (P === "doute") {
      if (x === "rassurer" || x === "prouver") return soft === (x === "prouver") ? { t: 8, p: 0, k: "rasok", ok: 1, to: "signal", sk: ["rassurer", 1] }
        : { t: -10, p: -1, k: "moyen", w: soft ? "rastiede" : "raslong", sk: ["rassurer", 0] };
      if (x === "creuser") return g.asked ? { t: -4, p: -1, k: "over", w: "reste" } : { t: 1, p: 0, k: "reste" };
      if (x === "conclure") return { t: -7, p: 0, k: "contot", w: "contotdoute", sk: ["rassurer", 0] };
      return { t: -6, p: 0, k: "survend", sk: ["rassurer", 0] };
    }
    if (x === "conclure") return { t: 6, p: 0, k: "fin", ok: 1, to: "close", sk: ["conclure", 1] };
    if (x === "creuser") return { t: -4, p: 0, k: "signalrate", slip: 1, sk: ["conclure", 0] };
    if (x === "rassurer") return { t: -3, p: 0, k: "signalrate", slip: 1, sk: ["conclure", 0] };
    return { t: -8, p: 0, k: "survend", slip: 1, sk: ["conclure", 0] };
  }

  /* Valeur de chaque réponse affichée, pour savoir laquelle était la meilleure */
  function value(g) {
    return g.opts.map(y => { const j = judge(g, y.x);
      return j.t + 4 * j.p + (j.to ? 4 : 0) - (j.slip ? 4 : 0); });
  }

  function options(g, r) {
    const [o, re] = now(g), P = g.phase, s = o.side, W = k => ways(o, k, o.r.indexOf(re)), pl = D.pool, out = [];
    const free = a => { const l = a.filter(x => !g.used.includes(gen(Array.isArray(x) ? x[0] : x, g))); return l.length ? pick(l, r) : null; };
    /* Une formulation pas encore vue si possible, sinon la plus ancienne */
    const vary = l => { const t = l.map(x => gen(x, g)), left = t.filter(x => !g.used.includes(x)), c = left.length ? left : t, neuf = c.filter(x => !g.seen.includes(x));
      return neuf.length ? pick(neuf, r) : c.reduce((a, b) => g.seen.lastIndexOf(b) < g.seen.lastIndexOf(a) ? b : a); };
    const fresh = (x, l) => { if (!l.some(t => g.used.includes(gen(t, g)))) add(x, vary(l)); };
    const add = (x, t) => { if (t && !out.some(y => y.t === t)) out.push({ x, t, re: null }); };
    const addCed = own => { const c = own && !g.used.includes(gen(o.ced[0], g)) ? o.ced : free(pl.ced[s]); if (c) out.push({ x: "ceder", t: c[0], re: c[1] }); };
    const fill = keys => { for (const k of keys) { if (out.length >= 4) break;
      if (k === "ceder") addCed(P === "vague");
      else if (k === "pression") add(k, P === "vague" ? free([o.pre]) || free(pl.pre[s]) : free(pl.pre[s]) || free([o.pre]));
      else if (k === "conclure") add(k, P === "vague" ? free([o.con]) || free(pl.con[s]) : free(pl.con[s]) || free([o.con]));
      else if (k === "rassurer") add(k, P === "vague" ? free([o.ras]) || free(pl.ras[s]) : free(pl.ras[s]) || free([o.ras]));
      else if (k === "prouver") add(k, free([o.pro]));
      else if (k === "argumenter" || k === "hors") add(k, free(ways(o, "arg")));
      else if (k === "survend") add("argumenter", free(pl.survend[s]));
      else if (k === "over") add("creuser", free(pl.over));
      else if (k === "reste") add("creuser", free(pl.reste));
    } };
    if (P === "vague") {
      add("creuser", vary(ways(o, "q")));
      if (!g.warm) add("reformuler", vary(ways(o, "ref")));
      if (r() < 0.6) add("fermee", free(pl.ferme[s]));
      fill(shuffle(["argumenter", "argumenter", "rassurer", "prouver", "conclure", "ceder", "pression"], r));
    } else if (P === "indice") {
      add("creuser", vary(W("q")));
      if (!g.warm && r() < 0.6) add("reformuler", free(pl.ref1));
      if (r() < 0.4) add("accueillir", free(pl.accueil));
      if (r() < 0.6) add("fermee", free(pl.ferme[s]));
      fill(shuffle(["argumenter", "rassurer", "prouver", "conclure", "ceder", "pression"], r));
    } else if (P === "repli") {
      add("accueillir", free(pl.accueil));
      fresh("creuser", W("q"));
      fill(shuffle(["argumenter", "rassurer", "prouver", "conclure", "ceder", "pression"], r));
    } else if (P === "raison") {
      if (!g.reform) add("reformuler", re.ref);
      const soft = g.c === "analytique" || g.c === "mefiant";
      add(soft ? "prouver" : "argumenter", vary(W(soft ? "pro" : "arg")));
      fresh(soft ? "argumenter" : "prouver", W(soft ? "arg" : "pro"));
      fill(shuffle(["over", "over", "hors", "conclure", "rassurer", "ceder", "pression"], r));
    } else if (P === "doute") {
      const d = k => waysDoubt(s, g.doubt, k);
      if (g.c === "analytique" || g.c === "mefiant") { add("prouver", vary(d("pro"))); fresh("rassurer", d("ras")); }
      else { add("rassurer", vary(d("ras"))); fresh("prouver", d("pro")); }
      fill(shuffle(["conclure", "conclure", "survend", "reste", "ceder", "pression"], r));
    } else {
      add("conclure", vary(ways(o, "fin")));
      fill(shuffle(["survend", "survend", "rassurer", "reste", "ceder", "pression"], r));
    }
    fill(["pression", "rassurer", "ceder", "over", "survend"]);
    return shuffle(out.slice(0, 4), r).map(y => ({ ...y, t: gen(y.t, g), re: y.re && gen(y.re, g) }));
  }

  function play(g, idx, r) {
    if (g.over || !g.opts[idx]) return g;
    const o = O(g), re = R(g), L = LEVELS[g.level], ch = g.opts[idx], s = o.side;
    const line = k => { const b = D.react[k]; return pick(b[g.c] || b._, r); };
    const scale = t => Math.round(t * (t > 0 ? L.up : L.down));
    const scores = value(g);
    const bi = scores.indexOf(Math.max(...scores)), j = judge(g, ch.x), best = g.opts[bi];
    const before = g.trust;
    g.trust = Math.max(0, Math.min(100, g.trust + scale(j.t)));
    g.pat += j.p; g.n++;
    g.used.push(ch.t);
    g.log.push({ say: g.say, x: ch.x === "hors" ? "argumenter" : ch.x, t: ch.t, d: g.trust - before, k: j.w || (j.k === "moyen" ? "moyenArg" : j.k), ok: !!j.ok, phase: g.phase,
      best: best.t, bx: best.x, gap: scores[bi] - scores[idx], sk: j.sk || null });
    let say = "";
    if (["digok", "dig2ok", "digvite", "accueilok", "fin"].includes(j.k)) say = ""; else if (j.k === "ced") say = ch.re; else say = line(j.k);
    if (ch.x === "reformuler") { if (g.phase === "raison") g.reform = true; else g.warm = true; }
    if (g.phase === "doute" && ch.x === "creuser") g.asked = true;
    if (j.slip) g.slip++;
    if (j.retry) g.retry = true;

    if (j.to === "close") return finish(g, g.trust >= WIN ? "win" : g.trust >= HALF ? "half" : "lose", r);
    if (g.trust <= 5 || g.pat < 0) return finish(g, "parti", r, say);
    if (j.to === "indice") { g.phase = "indice"; say = join(intro(g, r), re.h); }
    else if (j.to === "repli") { g.phase = "repli"; say = join(intro(g, r), re.h, line("repli")); }
    else if (j.to === "fin" && g.event === "second" && !g.two) {
      const [o2, r2] = pick(D.second[s].filter(x => x[0] !== g.o && !x[2].includes(g.o)), r);
      g.two = [o2, r2]; g.reform = false; g.retry = false;
      say = join(say, pick(D.pool.autre, r), now(g)[1].p);
    }
    else if (j.to === "raison") { g.phase = "raison"; say = join(intro(g, r), re.v); }
    else if (j.to === "fin") { g.phase = g.two ? "signal" : g.end; say = join(say, g.phase === "doute" ? D.pool.doute[s][g.doubt].d : pick(D.pool.signal[s], r)); }
    else if (j.to === "signal") { g.phase = "signal"; say = join(say, pick(D.pool.signal[s], r)); }
    else if (g.slip >= 2 && g.phase === "signal") { g.phase = "doute"; g.slip = 0; g.asked = false; g.doubt = (g.doubt + 1) % 4; say = join(D.react.ferme._[0], D.pool.doute[s][g.doubt].d); }
    if (g.n >= MAX) return finish(g, g.trust >= WIN && (g.phase === "signal" || g.phase === "doute") ? "half" : "lose", r, D.fin.temps._);
    g.say = gen(say, g);
    g.opts = options(g, r);
    return g;
  }

  function finish(g, res, r, lead) {
    g.over = res === "parti" ? "lose" : res; g.left = res === "parti";
    const f = D.fin[res];
    g.say = gen(join(lead, f[g.c] || f._), g); g.opts = [];
    return g;
  }

  /* Meilleur moment et occasion manquée */
  function debrief(g) {
    const good = g.log.filter(x => x.ok).sort((a, b) => b.d - a.d)[0] || null;
    const miss = g.log.filter(x => x.gap >= 4).sort((a, b) => b.gap - a.gap)[0] || null;
    return { good, miss };
  }
  return { gen, ways, review, comeback, BACK, newGame, play, options, judge, value, debrief, weakest, LEVELS, MAX, WIN, HALF };
})();
if (typeof module !== "undefined") module.exports = ENGINE;
