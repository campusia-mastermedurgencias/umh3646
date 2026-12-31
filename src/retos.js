/* ══ Retos de los 6 laboratorios de umh3646: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };

/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {malas: ['paso', 'frase', 'afirma'], poblacion: ['falta', 'cerc', 'ppf', 'afirma'], reacciones: ['clasifica', 'plazo', 'afirma'],
  pap: ['principio', 'persona', 'oec', 'afirma'], suicidio: ['accion', 'plan', 'orden', 'afirma'], estres: ['cuadrante', 'dimension', 'nivel', 'afirma']};
/* tema del programa que trabaja cada plantilla */
const _T = (lab, tema) => Object.fromEntries(['pre', ...PLANTILLAS[lab]].map(p => [p, tema]));
const TEMA_PL = {malas: _T('malas', 'C1'), poblacion: _T('poblacion', 'C2'), reacciones: _T('reacciones', 'E1'), pap: _T('pap', 'E2'), suicidio: _T('suicidio', 'E3'), estres: _T('estres', 'P1')};

const tpl = (t, ...a) => ({t, a});                        // plantilla anidada: se rellena al pintar
const VF = v => v ? LABS.meta.vf.v : LABS.meta.vf.f;
/* reto de clasificación a partir de un banco [{k, txt, …}] y un diccionario de categorías; n = número de opciones */
function deBanco(r, banco, cats, n = 4, por = null) {
  const x = elige(r, banco), otras = mezcla(Object.keys(cats).filter(k => k !== x.k), r).slice(0, n - 1);
  return {tipo: 'om', ...om(r, cats[x.k], otras.map(k => cats[k])), a: [x.txt], solA: [x.txt, cats[x.k], por ? x[por] : ''], clave: [cats[x.k]], data: {i: banco.indexOf(x), k: x.k}};
}
const deAfirma = (r, lista) => { const x = elige(r, lista); return {tipo: 'vf', ok: x.v, a: [x.txt], solA: [x.txt, VF(x.v), x.por], clave: [], data: {i: lista.indexOf(x)}}; };
/* predicción: la primera opción es la adecuada */
const dePre = (r, ops) => ({tipo: 'om', ...om(r, ops[0], ops.slice(1)), solA: [ops[0]], clave: [ops[0]]});
/* elegir entre las tres opciones de un paso o de una persona (la primera es la adecuada) */
const deOps = (r, ops) => ({tipo: 'om', ...om(r, ops[0].txt, ops.slice(1).map(o => o.txt)), solA: [ops[0].txt, ops[0].por], clave: [ops[0].txt]});
/* caso de reacción al trauma de la categoría pedida (la comprueba clasificaReaccion en las pruebas) */
function casoReaccion(r, k) {
  let c;
  if (k === 'urgente') c = {dias: entre(r, 2, 60), nsint: entre(r, 0, 14), deterioro: r() < 0.5, riesgo: true};
  else if (k === 'tea') c = {dias: entre(r, 3, 30), nsint: entre(r, 9, 14), deterioro: true, riesgo: false};
  else if (k === 'derivar') c = {dias: entre(r, 31, 120), nsint: entre(r, 3, 14), deterioro: true, riesgo: false};
  else { const v = elige(r, [0, 1, 2]); c = v === 0 ? {dias: 2, nsint: entre(r, 4, 14), deterioro: r() < 0.5, riesgo: false} : v === 1 ? {dias: entre(r, 3, 30), nsint: entre(r, 2, 8), deterioro: r() < 0.5, riesgo: false} : {dias: entre(r, 31, 120), nsint: entre(r, 1, 6), deterioro: false, riesgo: false}; }
  const R = LABS.reacciones; c.suceso = Math.floor(r() * R.sucesos.length); c.rg = Math.floor(r() * R.riesgos.length);
  return c;
}
const fichaReaccion = c => { const R = LABS.reacciones; return tpl(R.ficha, c.dias, R.sucesos[c.suceso], c.nsint, c.deterioro ? R.estado.si : R.estado.no, c.riesgo ? R.riesgos[c.rg] : ''); };

/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos. Las reglas salen de src/nucleo.js.
   «clave» y «numeros» son lo que el tutor no puede decir. */
const GEN = {
  malas: {
    pre: r => { const o = LABS.malas.guiones[0].pasos.find(p => p.paso === 'K').ops; return {tipo: 'om', ...om(r, o[0].txt, o.slice(1).map(x => x.txt)), solA: [o[0].por], clave: [o[0].txt]}; },
    paso: r => deBanco(r, LABS.malas.guiones.flatMap(g => g.pasos.map(p => ({k: p.paso, txt: p.ops[0].txt}))), LABS.malas.pasos),
    frase: r => { const g = elige(r, LABS.malas.guiones), p = elige(r, g.pasos); return {...deOps(r, p.ops), a: [g.intro, p.sit], data: {g: g.k, paso: p.paso}}; },
    afirma: r => deAfirma(r, LABS.malas.afirma)
  },
  poblacion: {
    pre: r => dePre(r, LABS.poblacion.preOps),
    falta: r => { const E = LABS.poblacion.elementos, x = elige(r, LABS.poblacion.faltas); return {tipo: 'om', ...om(r, E[x.k], Object.keys(E).filter(k => k !== x.k).map(k => E[k])), a: [x.txt], solA: [E[x.k]], clave: [E[x.k]], data: {i: LABS.poblacion.faltas.indexOf(x), k: x.k}}; },
    cerc: r => deBanco(r, LABS.poblacion.cercCasos, LABS.poblacion.principios),
    ppf: r => { const F = entre(r, 2, 8), P = F * entre(r, 8, 40) + entre(r, 0, F - 1), v = redondea(P / F, 1), J = LABS.poblacion.juicio; return {tipo: 'num', ok: v, tolAbs: 0.11, unidad: '', a: [P, F], solA: [P, F, nfr(v), v <= UMBRAL_MSJ.ppf ? J.si : J.no], numeros: [v], data: {P, F}}; },
    afirma: r => deAfirma(r, LABS.poblacion.afirma)
  },
  reacciones: {
    pre: r => dePre(r, LABS.reacciones.preOps),
    clasifica: r => { const C = LABS.reacciones.cats, k = elige(r, CATS_R), c = casoReaccion(r, k); return {tipo: 'om', ...om(r, C[k], CATS_R.filter(x => x !== k).map(x => C[x])), a: [fichaReaccion(c)], solA: [C[k]], clave: [C[k]], data: {c, k}}; },
    plazo: r => { const D = LABS.reacciones.duraciones, k = elige(r, ['tea', 'tept']); return {tipo: 'om', ...om(r, D[k], Object.keys(D).filter(x => x !== k).map(x => D[x])), a: [LABS.reacciones.plazos[k]], solA: [LABS.reacciones.plazos[k], D[k]], clave: [D[k]], data: {k}}; },
    afirma: r => deAfirma(r, LABS.reacciones.afirma)
  },
  pap: {
    pre: r => dePre(r, LABS.pap.preOps),
    principio: r => deBanco(r, LABS.pap.princCasos, LABS.pap.principios),
    persona: r => { const x = elige(r, LABS.pap.personas); return {...deOps(r, x.ops), a: [x.txt], data: {i: LABS.pap.personas.indexOf(x)}}; },
    oec: r => deBanco(r, LABS.pap.oecCasos, LABS.pap.oec, 3),
    afirma: r => deAfirma(r, LABS.pap.afirma)
  },
  suicidio: {
    pre: r => dePre(r, LABS.suicidio.preOps),
    accion: r => { const A = LABS.suicidio.acciones, x = elige(r, LABS.suicidio.casos), k = elige(r, accionesNecesarias(x.c).filter(y => !ACC_BASE.includes(y)));
      return {tipo: 'om', ...om(r, A[k], ACC_MAL.map(m => A[m])), a: [x.txt], solA: [A[k]], clave: [A[k]], data: {i: LABS.suicidio.casos.indexOf(x), k}}; },
    plan: r => deBanco(r, LABS.suicidio.planCasos, LABS.suicidio.pasos),
    orden: r => { const P = LABS.suicidio.pasos, i = entre(r, 0, 4), a = PLAN_PASOS[i], b = PLAN_PASOS[i + 1], otros = mezcla(PLAN_PASOS.filter(x => x !== a && x !== b), r).slice(0, 3);
      return {tipo: 'om', ...om(r, P[b], otros.map(x => P[x])), a: [P[a]], solA: [P[a], P[b]], clave: [P[b]], data: {i}}; },
    afirma: r => deAfirma(r, LABS.suicidio.afirma)
  },
  estres: {
    pre: r => dePre(r, LABS.estres.preOps),
    cuadrante: r => { const Q = LABS.estres.cuadrantes, v = () => elige(r, [1, 2, 3, 4, 6, 7, 8, 9, 10]), d = v(), c = v(), k = cuadranteK(d, c);
      return {tipo: 'om', ...om(r, Q[k], Object.keys(Q).filter(x => x !== k).map(x => Q[x])), a: [tpl(LABS.estres.ficha, d, c)], solA: [Q[k]], clave: [Q[k]], data: {d, c, k}}; },
    dimension: r => deBanco(r, LABS.estres.dimCasos, LABS.estres.dimensiones, 3),
    nivel: r => { const M = LABS.estres.medidas, k = elige(r, Object.keys(M)), ok = M[k].nivel === 'org'; return {tipo: 'vf', ok, a: [M[k].txt], solA: [M[k].txt, VF(ok)], clave: [], data: {k}}; },
    afirma: r => deAfirma(r, LABS.estres.afirma)
  }
};

/* ── Simulacro con el formato de la guía: n preguntas de 4 opciones, todas distintas y repartidas entre los temas ── */
const PL_EXAMEN = () => Object.keys(PLANTILLAS).flatMap(l => PLANTILLAS[l].map(p => [l, p])).filter(([l, p]) => { const g = nuevoReto(l, p, 1); return g.tipo === 'om' && g.opc.length === 4; });
function generaExamen(seed, n = 40) {
  const r = prng(seed), pls = PL_EXAMEN(), labs = [...new Set(pls.map(x => x[0]))], vistos = new Set(), out = []; let i = 0, fallos = 0;
  while (out.length < n && fallos < 4000) {
    const l = labs[i % labs.length], mias = pls.filter(x => x[0] === l), [, p] = elige(r, mias), q = nuevoReto(l, p, Math.floor(r() * 4294967295)), k = l + p + JSON.stringify(q.a) + (q.a.length ? '' : JSON.stringify(q.opc[q.ok]));
    if (vistos.has(k)) { fallos++; if (fallos % 25 === 0) i++; continue; } vistos.add(k); out.push({lab: l, pl: p, seed: q.seed}); i++;
  }
  return mezcla(out, r);
}

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh3646-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh3646-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh3646)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento, examen'],
  ['eventos[].lab', 'texto', 'Laboratorio (malas, poblacion, reacciones, pap, suicidio, estres)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (C1–C2, E1–E3, P1)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['eventos[].nota', 'número', 'Nota del simulacro sobre 10 (solo en «examen»)'], ['eventos[].n', 'entero', 'Preguntas del simulacro'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, casoReaccion, generaExamen, PL_EXAMEN, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
