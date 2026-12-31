# umh3646 · Actuación psicológica en medicina de emergencias

Seis laboratorios interactivos y un simulacro de examen para la asignatura 3646 del Máster Universitario en Medicina de Urgencias-Emergencias (UMH). Un solo fichero (`index.html`) que funciona en el navegador, sin cuenta y sin clave de IA. En español, inglés y portugués.

**Usar la app:** https://campusia-mastermedurgencias.github.io/umh3646/

> **Para aprender, no para atender.** Los casos son ficticios y los esquemas, simplificaciones docentes. No sirve para decidir sobre pacientes reales ni debe contener datos de pacientes. Es una iniciativa de innovación docente, no una web oficial del máster.

## Qué hace

Cada laboratorio sigue el mismo ciclo: **predice**, **experimenta**, **explica** y **practica** con retos que genera y corrige el código.

| Laboratorio | Simulador | Fuente |
|---|---|---|
| Malas noticias | Dos conversaciones en seis pasos | SPIKES (Baile et al., 2000) |
| Avisar a la población | Reescribir un aviso; el código mide frases, palabras largas, jerga y los cuatro elementos | CERC (Reynolds y Seeger, 2005; CDC) |
| Reacciones al trauma | Días, síntomas, deterioro y riesgo: qué respuesta toca | Plazos del DSM-5-TR; Bonanno (2004) |
| Primeros auxilios psicológicos | Cinco personas en un albergue | Hobfoll et al. (2007); OMS (2011); Rose et al. (2002) |
| Conducta suicida | Acciones imprescindibles y contraproducentes en seis casos | NICE NG225 (2022); Dazzi et al. (2014); Stanley y Brown (2012); Stanley et al. (2018) |
| Estrés del equipo | Modelo demanda-control-apoyo y medidas | Karasek (1979); Maslach et al. (2001) |

El **simulacro** sigue las reglas de la guía: 30 preguntas de cuatro opciones, −0,25 por fallo y 0 en blanco. El examen pesa el 60 % de la nota (foro, 20 %; ejercicios prácticos, 20 %). No es el examen oficial ni usa sus preguntas.

## Contenido y revisión

La guía de la UMH (curso 2026-27) no publica resultados de aprendizaje. La app usa como tales, copiadas literalmente, las dos frases de su objetivo y dos de sus competencias (6162 y 6165, y 6136). **Temas, casos, retos, pistas y textos son propuestas pendientes de revisión por el profesorado.** El panel del profesorado permite descargar `labs.json`, corregirlo y volver a cargarlo.

Algunos laboratorios tratan la muerte, el trauma y el suicidio. La app recuerda el 024 (línea de atención a la conducta suicida, España) y el 112.

## IA y privacidad

La IA es opcional. Con la clave del estudiante se activa un tutor socrático inspirado en Kestin et al. (2025, doi:10.1038/s41598-025-97652-6); el código elimina las frases que revelan la respuesta. Todo se guarda en el navegador. Solo con el tutor sale hacia el proveedor el reto y lo que se escribe, con los datos personales enmascarados y tras un aviso.

## Límites

- Los esquemas de reacciones al trauma y de conducta suicida son simplificaciones docentes: no diagnostican ni estiman el riesgo de una persona.
- El analizador de avisos busca palabras clave y cuenta sílabas de forma aproximada; sus umbrales son docentes. En inglés y portugués, el recuento de palabras largas es solo orientativo.
- Los efectos de las medidas en el modelo de Karasek son valores docentes, no medidos.
- No se ha probado con estudiantes ni con claves de IA reales.

## Desarrollo

```bash
python3 build.py
node tests/nucleo_test.cjs && node tests/retos_test.cjs
python3 tests/smoke_test.py      # necesita Playwright; axe-core opcional
```

## Autoría

- Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Universidad Miguel Hernández de Elche
- Francisco Javier Fernández Sánchez ([0000-0001-7013-2189](https://orcid.org/0000-0001-7013-2189)), Universidad Miguel Hernández de Elche
- Purificación Bernabeu Juan ([0000-0002-1031-2177](https://orcid.org/0000-0002-1031-2177)), Universidad Miguel Hernández de Elche (profesorado externo)
- Jesús Rodríguez Marín ([0000-0002-9892-8039](https://orcid.org/0000-0002-9892-8039)), Universidad Miguel Hernández de Elche (profesorado externo)

## Investigación

La app no produce por sí sola evidencia publicable. Para publicar resultados hacen falta la aprobación del OEP de la UMH, consentimiento informado y, idealmente, un prerregistro en OSF.

## Licencia

MIT. Véase `LICENSE`.
