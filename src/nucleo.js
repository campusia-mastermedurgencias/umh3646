/* ══ Núcleo de umh3646: lógica pura, sin DOM. Se prueba en Node (tests/nucleo_test.cjs).
   Todo lo que la app afirma con números sale de aquí, no de la IA. Los casos son ficticios y los modelos, simplificaciones docentes. ══ */

/* PRNG reproducible (mulberry32): misma semilla → mismos datos, mismos ensayos, mismos retos */
function prng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const redondea = (x, d = 2) => { const f = 10 ** d; return Math.round(x * f) / f; };

/* ── 2. Descriptiva (cuantiles como el tipo 7 de R) ── */
const suma = a => a.reduce((x, y) => x + y, 0);
const media = a => a.length ? suma(a) / a.length : NaN;
function cuantil(a, p) { const b = a.slice().sort((x, y) => x - y), h = (b.length - 1) * p, i = Math.floor(h); return b[i] + (h - i) * ((i + 1 < b.length ? b[i + 1] : b[i]) - b[i]); }

/* ══ DOMINIO DE LA ASIGNATURA ══ */

/* ── 3. Elecciones con una opción adecuada por paso (entrevista SPIKES de Baile et al., 2000; albergue de primeros auxilios psicológicos) ── */
const SPIKES = ['S', 'P', 'I', 'K', 'E', 'S2'];
function puntuaElecciones(items, elegidas) {                // items[i].ops[j].ok; elegidas[i] = índice elegido o nada
  const r = items.map((it, i) => { const e = elegidas[i]; return {elegida: e, ok: e !== undefined && e !== null && !!(it.ops[e] && it.ops[e].ok)}; });
  return {r, bien: r.filter(x => x.ok).length, n: r.length, faltan: r.filter(x => x.elegida === undefined || x.elegida === null).length};
}

/* ── 4. Aviso a la población: palabras por frase, palabras largas y elementos del mensaje (criterios docentes, sin fórmulas de lecturabilidad) ──
   Sílabas aproximadas por grupos vocálicos (hiato si se juntan dos vocales fuertes o hay vocal débil con tilde): vale para español;
   en inglés y portugués el recuento de palabras largas es solo orientativo. */
const _sin = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const VOC = 'aeiouáéíóúüàèìòùâêîôûãõ', FUERTE = 'aeoáéóàèòâêôãõ', TILDE_D = 'íúìù';
function silabas(w) { let n = 0, pv = null; for (const ch of String(w).toLowerCase()) { if (VOC.includes(ch)) { if (pv === null || (FUERTE.includes(pv) && FUERTE.includes(ch)) || TILDE_D.includes(pv) || TILDE_D.includes(ch)) n++; pv = ch; } else pv = null; } return Math.max(1, n); }
const palabrasDe = t => String(t || '').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || [];
const frasesDe = t => String(t || '').split(/[.!?]+(?=\s|$)|\n+/).filter(x => palabrasDe(x).length);
const UMBRAL_MSJ = {ppf: 20, largas: 15};       // docentes: frases de 20 palabras o menos de media, ≤ 15 % de palabras de 4+ sílabas
const _norm = s => _sin(s).replace(/[^\p{L}\p{N}]/gu, ' ');      // misma longitud que el texto: las posiciones coinciden
function analizaMensaje(texto, claves) {                    // claves = {elementos: {que, accion, donde, cuando: [prefijos]}, jerga: [prefijos]}
  const T = String(texto || ''), P = palabrasDe(T), F = frasesDe(T), sil = P.map(silabas), n = P.length, tn = ' ' + _norm(T) + ' ';
  const pos = k => tn.indexOf(' ' + _norm(k).trim()), tiene = k => pos(k) >= 0;
  const palabra = k => { const i = pos(k); let e = i + _norm(k).trim().length; while (e < T.length && /[\p{L}\p{N}]/u.test(T[e])) e++; return T.slice(i, e); };
  const elementos = Object.fromEntries(Object.entries(claves.elementos).map(([k, l]) => [k, l.some(tiene)]));
  return {palabras: n, frases: F.length, ppf: F.length ? n / F.length : 0, maxFrase: Math.max(0, ...F.map(f => palabrasDe(f).length)),
    largas: n ? sil.filter(x => x >= 4).length / n * 100 : 0,
    elementos, jerga: [...new Set((claves.jerga || []).filter(tiene).map(palabra))]};
}
const cumpleMensaje = a => ({frases: a.frases > 0 && a.ppf <= UMBRAL_MSJ.ppf, largas: a.largas <= UMBRAL_MSJ.largas, elementos: Object.values(a.elementos).every(Boolean), jerga: !a.jerga.length});

/* ── 5. Reacciones al trauma: esquema docente con los plazos del DSM-5-TR (estrés agudo de 3 días a 1 mes; estrés postraumático, más de 1 mes).
   El diagnóstico lo hace un profesional: aquí solo se decide qué respuesta toca. ── */
const CATS_R = ['esperable', 'tea', 'derivar', 'urgente'];
function clasificaReaccion({dias, nsint, deterioro, riesgo}) {
  if (riesgo) return 'urgente';
  if (dias < 3) return 'esperable';
  if (dias <= 30) return nsint >= 9 && deterioro ? 'tea' : 'esperable';
  return deterioro && nsint >= 1 ? 'derivar' : 'esperable';
}

/* ── 6. Conducta suicida: acciones imprescindibles según la situación (esquema docente a partir de NICE NG225, Dazzi 2014 y Stanley 2012/2018) ── */
const ACC_BASE = ['preguntar', 'privado'], ACC_MAL = ['escala', 'promesa', 'sola'];
function accionesNecesarias(c) {                            // c = {plan, intento, intox, medios, alta}
  const nec = [...ACC_BASE];
  if (c.plan || c.intento || c.intox) nec.push('acompanar', 'urgente');
  if (c.medios) nec.push('medios');
  if (c.alta) nec.push('plan', 'seguimiento', 'linea');
  return nec;
}
function evaluaAcciones(c, marcadas) {
  const nec = accionesNecesarias(c);
  return {nec, hechas: nec.filter(k => marcadas.includes(k)), olvidadas: nec.filter(k => !marcadas.includes(k)), malas: marcadas.filter(k => ACC_MAL.includes(k))};
}
const PLAN_PASOS = ['alarma', 'propias', 'distraer', 'ayuda', 'profesionales', 'entorno'];   // orden de Stanley y Brown (2012)

/* ── 7. Estrés laboral: modelo demanda-control-apoyo (Karasek, 1979), escalas de 1 a 10 con corte docente en 5 ── */
const CORTE_K = 5;
const cuadranteK = (d, c) => d > CORTE_K ? (c > CORTE_K ? 'activo' : 'tension') : (c > CORTE_K ? 'baja' : 'pasivo');
const isoStrain = (d, c, s) => cuadranteK(d, c) === 'tension' && s <= CORTE_K;
function aplicaMedidas(base, medidas, cat) {
  let {d, c, s} = base; medidas.forEach(k => { const m = cat[k] || {}; d = clamp(d + (m.d || 0), 1, 10); c = clamp(c + (m.c || 0), 1, 10); s = clamp(s + (m.s || 0), 1, 10); });
  return {d, c, s};
}

/* ── 10. Examen con las reglas de la guía: +1 acierto, −penal fallo, 0 en blanco; nota sobre 10 (mínimo 0) ── */
function notaExamen(oks, penal = 0.25) {                  // oks: true, false o null (en blanco)
  const bien = oks.filter(x => x === true).length, mal = oks.filter(x => x === false).length, puntos = bien - penal * mal;
  return {bien, mal, blanco: oks.length - bien - mal, puntos, nota: oks.length ? Math.max(0, puntos / oks.length * 10) : 0};
}

/* ── 11. Puntuación de los retos ──
   V/F: +1 acierto, −1 error, 0 sin responder. Opción múltiple con n opciones: +1, −1/(n−1), 0 (como los exámenes de opción múltiple con penalización).
   Emparejar: +1 / 0. «num» (respuesta numérica con tolerancia): +1 / 0. «pos»: +1 / 0. */
const nOpc = item => Array.isArray(item.opc) ? item.opc.length : item.opc && item.opc.es ? item.opc.es.length : 0;
function numOk(item, resp) {
  const v = typeof resp === 'number' ? resp : parseFloat(String(resp).replace(',', '.'));
  if (!isFinite(v)) return false;
  const tol = item.tolAbs !== undefined ? item.tolAbs : Math.abs(item.ok) * (item.tolRel !== undefined ? item.tolRel : 0.05);
  return Math.abs(v - item.ok) <= tol + 1e-9;
}
function puntuaItem(item, resp) {
  if (resp === null || resp === undefined || resp === '') return 0;
  if (item.tipo === 'vf') return resp === item.ok ? 1 : -1;
  if (item.tipo === 'om') return resp === item.ok ? 1 : -1 / (nOpc(item) - 1);
  if (item.tipo === 'emp') { const tot = item.pares.length, bien = item.pares.filter((p, i) => resp[i] === i).length; return bien === tot ? 1 : 0; }
  if (item.tipo === 'comp' || item.tipo === 'pos') return resp === item.ok ? 1 : 0;
  if (item.tipo === 'num') return numOk(item, resp) ? 1 : 0;
  return 0;
}
const esCorrecta = (item, resp) => puntuaItem(item, resp) === 1;

/* ── 12. Modelo de dominio por tema: BKT simplificado con olvido ──
   p = probabilidad de dominio. Acierto/fallo actualizan con deslizamiento (S) y adivinanza (G) del tipo de ítem; luego aprendizaje (T).
   Olvido: con el paso de los días p decae hacia el valor inicial (semivida de 14 días). */
const BKT = {p0: 0.2, T: 0.15, S: 0.1, semivida: 14};
const adivina = item => item.tipo === 'vf' ? 0.5 : item.tipo === 'om' ? 1 / nOpc(item) : item.tipo === 'pos' ? 1 / 8 : item.tipo === 'num' ? 0.02 : 0.1;
function bkt(p, ok, G) {
  const S = BKT.S, post = ok ? p * (1 - S) / (p * (1 - S) + (1 - p) * G) : p * S / (p * S + (1 - p) * (1 - G));
  return clamp(post + (1 - post) * BKT.T, 0.01, 0.99);
}
function conOlvido(p, dias) { if (!(dias > 0)) return p; const f = 0.5 ** (dias / BKT.semivida); return BKT.p0 + (p - BKT.p0) * f; }
/* dominio actual de cada tema a partir del historial de respuestas [{tema, ok, G, ts}] (ordenado por ts) */
function dominios(hist, temas, ahora = Date.now()) {
  const d = {}; temas.forEach(t => d[t] = {p: BKT.p0, n: 0, ultimo: 0});
  for (const h of hist) { const x = d[h.tema]; if (!x) continue; if (x.ultimo) x.p = conOlvido(x.p, (h.ts - x.ultimo) / 864e5); x.p = bkt(x.p, h.ok, h.G); x.n++; x.ultimo = h.ts; }
  for (const k in d) if (d[k].ultimo) d[k].p = conOlvido(d[k].p, (ahora - d[k].ultimo) / 864e5);
  return d;
}
/* siguiente misión: la del tema con menos dominio entre las no completadas; si todas están hechas, la de dominio más bajo (repaso espaciado).
   Devuelve el motivo para enseñárselo al estudiante. */
function siguienteMision(misiones, dom, hechas) {
  const pend = misiones.filter(m => !hechas.includes(m.id)), base = pend.length ? pend : misiones;
  const conP = base.map(m => ({m, p: Math.min(...m.temas.map(t => dom[t] ? dom[t].p : BKT.p0))})).sort((a, b) => a.p - b.p || misiones.indexOf(a.m) - misiones.indexOf(b.m));
  if (!conP.length) return null;
  return {id: conP[0].m.id, p: conP[0].p, motivo: pend.length ? 'pendiente_menor_dominio' : 'repaso_menor_dominio'};
}
/* reparto Leitner para el entrenador: caja 1..5, intervalos en días */
const LEITNER = [0, 1, 2, 4, 8, 16];
function cajaNueva(caja, ok) { return ok ? Math.min(5, (caja || 1) + 1) : 1; }
function tocaRepasar(c, ahora = Date.now()) { return !c || (ahora - c.ts) / 864e5 >= LEITNER[c.caja]; }

/* ── 13. Tutor: filtro de chivatazos. Se eliminan las frases que contengan la respuesta (término o cifra) ── */
const _n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function filtraChivatazo(texto, prohibidos = [], numeros = []) {
  const frases = String(texto || '').split(/(?<=[.!?¿¡\n])\s+/);
  let quitadas = 0;
  const ok = frases.filter(f => {
    const nf = _n(f);
    const malT = prohibidos.some(p => p && _n(p).length > 2 && nf.includes(_n(p)));
    const malN = numeros.some(x => { const v = Number(x); if (!isFinite(v) || v === 0) return false; return (f.match(/\d+(?:[.,]\d+)?/g) || []).some(m => Math.abs(parseFloat(m.replace(',', '.')) - v) / Math.abs(v) < 0.02); });
    const malO = /\b(opci[oó]n|option|op[cç][aã]o)\s*[a-e1-5]\b|\b(la|the|a)\s+respuesta\s+(correcta\s+)?es\b|\bthe\s+(correct\s+)?answer\s+is\b|\ba\s+resposta\s+(correta\s+)?[eé]\b/i.test(f);
    if (malT || malN || malO) { quitadas++; return false; } return true;
  });
  return {texto: ok.join(' ').trim(), quitadas};
}

/* ── 14. Ganancia de aprendizaje normalizada (Hake): g = (post − pre) / (máx − pre) ── */
function gananciaNorm(pre, post, max) { if (max - pre <= 0) return null; return redondea((post - pre) / (max - pre), 2); }

if (typeof module !== 'undefined') module.exports = {prng, clamp, redondea, suma, media, cuantil, SPIKES, puntuaElecciones, silabas, palabrasDe, frasesDe, UMBRAL_MSJ, analizaMensaje, cumpleMensaje, CATS_R, clasificaReaccion, ACC_BASE, ACC_MAL, accionesNecesarias, evaluaAcciones, PLAN_PASOS, CORTE_K, cuadranteK, isoStrain, aplicaMedidas, notaExamen, nOpc, numOk, puntuaItem, esCorrecta, BKT, adivina, bkt, conOlvido, dominios, siguienteMision, LEITNER, cajaNueva, tocaRepasar, filtraChivatazo, gananciaNorm};
