"""Prueba de la interfaz de umh3646 con Chromium e IA simulada:  AXE=/ruta/axe.min.js python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, json, os, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; CAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
AXE = pathlib.Path(os.environ.get('AXE', '/tmp/ax/node_modules/axe-core/axe.min.js')); LABS = ['malas', 'poblacion', 'reacciones', 'pap', 'suicidio', 'estres']; ok = True
def check(n, c, x=''):
    global ok; ok &= bool(c); print('✓' if c else '✕', n, x if not c else '')
FUGA = ''
EXPL = {'malas': 'Primero hay que saber qué saben, dar un aviso y decir que ha muerto con palabras claras, sin eufemismos, y dejar silencio para la emoción.', 'poblacion': 'Hay que informar pronto, decir qué hacer con frases cortas y sin jerga, y reconocer lo que no se sabe.', 'reacciones': 'Importa el tiempo en días desde el suceso y el deterioro en la vida diaria; el riesgo suicida pasa por delante.', 'pap': 'No hay que forzar el relato: se busca seguridad, calma, autoeficacia, conexión con la familia y esperanza.', 'suicidio': 'Hay que preguntar directamente, retirar los medios, no fiarse de una escala y dar un plan de seguridad con seguimiento.', 'estres': 'Mucha demanda con poco control desgasta; las medidas organizativas del puesto y el apoyo de los compañeros ayudan más.'}
async def reply(prov, system, user, info): return ('t', 'Piensa en el paso de la conversación. ' + FUGA + ' ¿Qué harías primero?')
async def axe(p, donde):
    await p.wait_for_timeout(600)                                         # fin de la transición de entrada
    if not AXE.exists(): return print('  (sin axe-core: accesibilidad no comprobada)')
    if not await p.evaluate("typeof axe!=='undefined'"): await p.evaluate(AXE.read_text())
    v = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'')).join(' | ')))")
    check('accesibilidad AA: ' + donde, not v, '\n     ' + '\n     '.join(v))
async def main():
    global FUGA
    async with Harness(ROOT/'index.html', reply) as h:
        p = h.page; cap = lambda n: h.shot(str(CAP/(n + '.png'))) if CAP else asyncio.sleep(0)
        if CAP: CAP.mkdir(parents=True, exist_ok=True)
        check('CSP bloquea otros orígenes', await h.csp_bloquea()); check('español por defecto', await p.evaluate('LANG') == 'es'); check('no faltan traducciones', await h.faltan_traducciones() == [], str(await h.faltan_traducciones()))
        check('cuatro autores con ORCID', await p.locator('.fa-autor').count() == 4 and await p.locator('.fa-autor .fa-orcid').count() == 4); await cap('inicio'); await axe(p, 'inicio')
        await h.ctx.set_offline(True)                                   # todo lo que sigue, sin red
        for i, l in enumerate(LABS):
            await p.evaluate(f"go(hubDe('{l}'))"); check(f'{l}: simulador bloqueado hasta predecir', await p.locator(f'#sim-{l} .fa-velo').count() == 1)
            await p.locator(f'#reto-{l} [data-r]').first.click(); await p.click(f'#reto-{l} [data-conf="2"]'); await p.click(f'#reto-{l} [data-act=predice]')
            S = f'#sim-{l} '
            if l == 'malas':
                for k in range(6): await p.select_option(f'#malasS{k}', '0')
                await p.click('#malasOk'); check('malas: seis pasos adecuados', '6/6' in await p.inner_text('#malasOut'))
                await p.select_option('#malasS3', '1'); await p.click('#malasOk'); check('malas: un eufemismo se marca como mejorable', '5/6' in await p.inner_text('#malasOut') and 'Mejorable' in await p.inner_text(S))
            elif l == 'pap':
                for k in range(5): await p.select_option(f'#papS{k}', '0')
                await p.click('#papOk'); check('pap: cinco personas bien atendidas y sus principios', '5/5' in await p.inner_text('#papOut') and 'Esperanza' in await p.inner_text('#papOut'))
            elif l == 'poblacion':
                check('población: el aviso oficial no cumple', await p.locator('#pOut li.no').count() == 7)
                await p.click('#pMejor'); check('población: el aviso reescrito cumple los siete criterios', await p.locator('#pOut li.no').count() == 0 and await p.locator('#pOut li.ok').count() == 7)
                await p.fill('#pTxt', 'Hay una fuga. Cierre las ventanas.'); check('población: se recalcula al escribir', await p.locator('#pOut li.no').count() == 2)
            elif l == 'reacciones':
                check('reacciones: día 2, esperable', 'esperable' in await p.inner_text(S + '.fa-via-fin'))
                await p.evaluate("(()=>{const i=document.querySelector('#sim-reacciones [data-k=dias]');i.value=20;i.dispatchEvent(new Event('input'));const j=document.querySelector('#sim-reacciones [data-k=nsint]');j.value=10;j.dispatchEvent(new Event('input'))})()")
                await p.click(S + '[data-k=deterioro][data-v="1"]'); check('reacciones: día 20, 10 síntomas y deterioro: estrés agudo', 'estrés agudo' in await p.inner_text(S + '.fa-via-fin'))
                await p.click(S + '[data-k=riesgo][data-v="1"]'); check('reacciones: el riesgo pasa por delante', 'inmediata' in await p.inner_text(S + '.fa-via-fin'))
            elif l == 'suicidio':
                for k in ('preguntar', 'privado', 'acompanar', 'urgente', 'escala'): await p.check(S + f'[data-a={k}]')
                await p.click('#uOk'); tx = await p.inner_text('#uOut'); check('suicidio: 4/4 imprescindibles y la escala, contraproducente', '4/4' in tx and 'NICE' in tx, tx)
            elif l == 'estres':
                for k in ('autonomia', 'participa', 'dotacion'): await p.check(S + f'[data-m={k}]')
                tx = await p.inner_text('#eOut'); check('estrés: de alta tensión a activo con tres medidas', 'Alta tensión' in tx and 'Activo' in tx and await p.is_disabled(S + '[data-m=apoyo]'), tx)
            await cap(f'lab{i+1}_{l}'); await axe(p, l + ' (simulador)')
            await p.click(f'#reto-{l} [data-act=comprobado]'); await p.fill(f'#expl-{l}', EXPL.get(l, 'Porque hay riesgo inmediato y cada minuto de tiempo cuenta, el sistema y los recursos deben ajustarse.')); await p.click(f'#reto-{l} [data-act=guardaExpl]')
            check(f'{l}: detecta conceptos', await p.locator(f'#exc-{l} .fa-chip.ok').count() >= 1); await p.click(f'#reto-{l} [data-act=aPractica]')
            for k in range(6):                                          # acierta seis retos
                tipo, sol = await p.evaluate(f"[lab('{l}').cur.reto.tipo, lab('{l}').cur.reto.ok]")
                if tipo == 'num': await p.fill(f'#num-{l}', str(sol).replace('.', ','))
                else: await p.click(f'#reto-{l} [data-r="{str(sol).lower()}"]')
                await p.click(f'#reto-{l} [data-act=responde]')
                if not await p.locator(f'#reto-{l} .fa-fb.ok').count(): check(f'{l}: reto {k} aceptado', False)
                if k < 5: await p.click(f'#reto-{l} [data-act=siguiente]')
            await axe(p, l + ' (práctica)')
        check('36 retos acertados y laboratorios completados', await p.evaluate('hechas().length') == 6)
        # examen
        await p.evaluate('go(HEX)'); await p.click('#exIni'); await cap('examen'); await axe(p, 'examen')
        for i in range(30):
            okk = await p.evaluate("preguntaEx(S.examen.qs[S.examen.resp.length]).ok")
            if i < 15: await p.click(f'[data-ex="{okk}"]'); await p.click('#exOk')
            elif i < 23: await p.click(f'[data-ex="{(okk+1)%4}"]'); await p.click('#exOk')
            else: await p.click('#exBl')
            if i == 10: await p.wait_for_timeout(500); await p.reload(); await p.wait_for_timeout(500); await p.evaluate('go(HEX)'); check('el examen continúa tras recargar', await p.evaluate('S.examen.resp.length') == 11)
        check('nota: 15 bien, 8 mal, 7 en blanco = 4,33', '4,33' in await p.inner_text('#exNota'), await p.inner_text('#exNota')); await cap('nota'); await axe(p, 'nota')
        for n, i in (('ruta', 1), ('progreso', 2), ('profesorado', 'HPROF')): await p.evaluate(f'go({i})'); await cap(n); await axe(p, n)
        await h.ctx.set_offline(False)
        # tutor: la IA intenta revelar la respuesta
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test');localStorage.setItem(APP+'_prov','openai');const L0=lab('malas');L0.cur={reto:nuevoReto('malas','paso',77),motivo:'nueva',shown:Date.now(),pistas:0,resp:null,res:null};go(hubDe('malas'))")
        FUGA = 'La respuesta es ' + await p.evaluate("okTxt(lab('malas').cur.reto)") + '.'
        await p.fill('#tin-malas', 'No sé, mi correo es ana@umh.es'); await p.click('#tutor-malas [data-tut=envia]'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp("S.tutor.malas&&S.tutor.malas.msgs.length===2")
        tx = await p.inner_text('#tmsgs-malas'); check('el código quita la frase que revela la respuesta', 'La respuesta es' not in tx and 'paso de la conversación' in tx, tx); check('el correo sale enmascarado', 'ana@umh.es' not in h.seen[-1]['user']); check('el tutor tiene prohibido orientar casos reales', 'paciente real' in h.seen[-1]['system'])
        # idiomas: todas las pantallas
        for l in ('en', 'pt', 'es'):
            await h.idioma(l); mal = []
            for i in range(await p.evaluate('HPROF') + 1):
                await p.evaluate(f'go({i})'); tx = await p.evaluate("document.querySelector('.screen.on').innerText")
                if 'undefined' in tx or '[object' in tx or 'NaN' in tx: mal.append(i)
                if l == 'en' and any(w in tx for w in (' paciente', ' víctima', 'Laboratorio', 'Siguiente', ' familia ', 'Elige')): mal.append((i, [w for w in (' paciente', ' víctima', 'Laboratorio', 'Siguiente', ' familia ', 'Elige') if w in tx]))
            check(f'todas las pantallas en {l}', not mal, str(mal)); check(f'sin huecos de traducción ({l})', await h.faltan_traducciones() == [])
        await h.idioma('en'); await p.evaluate("go(hubDe('suicidio'))"); await cap('en_suicidio'); await h.idioma('es')
        # móvil
        await p.set_viewport_size({'width': 375, 'height': 800}); mal = []
        for i in range(await p.evaluate('HPROF') + 1):
            await p.evaluate(f'go({i})'); w = await p.evaluate('document.documentElement.scrollWidth')
            if w > 376: mal.append((i, w))
            if i in (0, 3, 4, 7): await cap(f'movil_{i}')
        check('sin desborde en móvil (375 px)', not mal, str(mal))
        await p.evaluate("S.labs={};guarda();go(0)"); await p.click('#btnEjemplo'); await p.wait_for_timeout(500); check('ejemplo de demostración', await p.evaluate('MODO_DEMO'))
        check('sin errores de página', not h.errors, str(h.errors[:5]))
        cdp = await h.ctx.new_cdp_session(p); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await p.reload(); t = await p.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd"); check(f'gama baja (CPU ×4): lista en {t/1000:.1f} s', t < 3000)
    print('TODO CORRECTO' if ok else 'HAY FALLOS'); sys.exit(0 if ok else 1)
asyncio.run(main())
