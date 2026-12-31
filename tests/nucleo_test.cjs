/* Pruebas del núcleo contra valores conocidos:  node tests/nucleo_test.cjs */
const N = require('../src/nucleo.js'); let f = 0; const ok = (c, m) => { if (!c) f++; console.log(c ? '✓' : '✕', m); };
/* sílabas aproximadas en español: hiatos, diptongos y tildes */
const sil = {casa: 2, hiato: 2, ayuntamiento: 5, 'teléfono': 4, 'evacuación': 4, 'reúne': 3, 'oído': 3, 'río': 2, ciudad: 2, emergencia: 4, '112': 1};
ok(Object.entries(sil).every(([w, n]) => N.silabas(w) === n), 'sílabas: ' + Object.keys(sil).map(w => w + '=' + N.silabas(w)).join(' '));
const C = {elementos: {que: ['fuga'], accion: ['cierre'], donde: ['112'], cuando: ['daremos mas']}, jerga: ['perimetro']};
const a = N.analizaMensaje('Hay una fuga de gas. Cierre las ventanas. Consulte el 112. Daremos más información a las 14:00.', C);
ok(a.palabras === 18 && a.frases === 4 && Math.abs(a.ppf - 4.5) < 1e-9 && Object.values(a.elementos).every(Boolean) && !a.jerga.length, 'aviso: 18 palabras, 4 frases, 4 elementos y sin jerga');
const b = N.analizaMensaje('Se recomienda abandonar el perímetro, en coordinación con el dispositivo, siguiendo instrucciones', C);
ok(b.frases === 1 && b.jerga.join() === 'perímetro' && !b.elementos.que && !N.cumpleMensaje(b).jerga, 'jerga detectada con la palabra original del texto');
ok(N.analizaMensaje('Habrá 14:00 de espera', C).frases === 1 && N.frasesDe('Uno. Dos.\nTres').length === 3, 'frases: punto, salto de línea y horas');
/* reacciones al trauma: plazos del DSM-5-TR (estrés agudo de 3 días a 1 mes; postraumático, más de 1 mes) */
const R = (dias, nsint, deterioro, riesgo = false) => N.clasificaReaccion({dias, nsint, deterioro, riesgo});
ok(R(2, 14, true) === 'esperable' && R(3, 9, true) === 'tea' && R(30, 9, true) === 'tea' && R(30, 8, true) === 'esperable' && R(20, 12, false) === 'esperable', 'estrés agudo: de 3 a 30 días, 9 síntomas y deterioro');
ok(R(31, 5, true) === 'derivar' && R(31, 5, false) === 'esperable' && R(1, 0, false, true) === 'urgente' && R(90, 0, false, true) === 'urgente', 'más de un mes con deterioro: derivar; el riesgo pasa por delante');
/* conducta suicida */
const E = N.evaluaAcciones({plan: true, intento: false, intox: false, medios: true, alta: false}, ['preguntar', 'medios', 'escala']);
ok(E.nec.join() === 'preguntar,privado,acompanar,urgente,medios' && E.hechas.join() === 'preguntar,medios' && E.olvidadas.join() === 'privado,acompanar,urgente' && E.malas.join() === 'escala', 'acciones imprescindibles, olvidadas y contraproducentes');
ok(N.accionesNecesarias({alta: true}).join() === 'preguntar,privado,plan,seguimiento,linea', 'alta: plan de seguridad, seguimiento y teléfonos');
ok(N.PLAN_PASOS.length === 6 && N.PLAN_PASOS[0] === 'alarma' && N.PLAN_PASOS[5] === 'entorno', 'plan de seguridad: seis pasos en el orden de Stanley y Brown');
/* Karasek */
ok(N.cuadranteK(8, 3) === 'tension' && N.cuadranteK(8, 8) === 'activo' && N.cuadranteK(3, 3) === 'pasivo' && N.cuadranteK(3, 8) === 'baja' && N.cuadranteK(5, 5) === 'pasivo' && N.cuadranteK(6, 6) === 'activo', 'cuadrantes de Karasek con corte en 5');
ok(N.isoStrain(8, 3, 4) && !N.isoStrain(8, 3, 6) && !N.isoStrain(8, 7, 2), 'alta tensión con poco apoyo');
const M = {a: {d: -2}, b: {c: 2}, c: {s: 9}}; const m = N.aplicaMedidas({d: 2, c: 9, s: 5}, ['a', 'b', 'c'], M); ok(m.d === 1 && m.c === 10 && m.s === 10, 'medidas acotadas entre 1 y 10');
/* elecciones */
const it = [{ops: [{ok: true}, {ok: false}]}, {ops: [{ok: true}, {ok: false}]}]; const p = N.puntuaElecciones(it, [0, 1]); ok(p.bien === 1 && p.n === 2 && N.puntuaElecciones(it, [0]).faltan === 1, 'puntuación de elecciones');
/* comunes */
ok(Math.abs(N.notaExamen([true, true, false, null]).nota - 10 * 1.75 / 4) < 1e-9, 'nota del simulacro: +1, −0,25 y 0');
const ev = N.bkt(0.2, true, 0.25); ok(ev > 0.2 && N.bkt(0.2, false, 0.25) < ev && N.conOlvido(0.9, 14) < 0.9, 'dominio: sube al acertar y baja con el tiempo');
const fi = N.filtraChivatazo('Piensa en el orden. La respuesta es dar la información. ¿Qué harías tú?', ['Dar la información']); ok(fi.quitadas === 1 && !/información/.test(fi.texto), 'el filtro quita la frase que revela la respuesta');
console.log(f ? f + ' FALLOS' : 'Todo correcto'); process.exit(f ? 1 : 0);
