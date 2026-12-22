# GEO: que Gemini nombre a JobIt

Issue [#332](https://github.com/faku-org/jobit/issues/332). Al 21/12/2026 Gemini
recomienda BuscoJobs, Gallito, Indeed, Uruguay Concursa y Randstad, y no nombra a
JobIt. El audit de ese día dio 0/120 ([informe](2026-12-21/report.md)).

## Por qué pasa

1. **Las fuentes que citan no nos tienen.** Los motores arman la respuesta con
   listas de terceros y JobIt no figura en ninguna. Es la causa principal y no se
   arregla desde el sitio.
2. **El nombre se confunde** con usejobit.com, jobitt.com y otros (14/25).
3. **El sitio no tenía una página que respondiera la pregunta** «¿en qué páginas
   busco trabajo en Uruguay?». Eso es lo que cambia ahora.

## Qué vería un rastreador (revisado en producción el 21/12/2026)

| Chequeo                                       | Resultado                                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `robots.txt`                                  | Permite todo salvo `/api/` (con `/api/jobs.txt` abierto). No bloquea a ningún bot de IA ni a `Google-Extended`                             |
| Portada y páginas AEO con user agents de IA   | 200 en HTML. La prueba sale de nuestra IP: no demuestra que Cloudflare deje pasar al bot real                                              |
| `llms.txt`, `sitemap.xml`, `/pricing` → 301   | Bien                                                                                                                                       |
| Límite de lectura                             | **Corregido.** Los bots de IA compartían el tope de una persona (120 por minuto) y al pasarse recibían 429; ahora usan el de Google (1200) |
| `Accept: text/html, text/plain` en la portada | **Corregido.** nginx devolvía el listado en texto, sin decir qué es JobIt; ahora recibe el HTML                                            |

`Google-Extended` es una regla de `robots.txt`, no un user agent: Google rastrea
con Googlebot. No hace falta nombrarlo mientras `User-agent: *` permita todo.

## Qué cambió en el sitio

- `/donde-buscar-trabajo-en-uruguay`: respuesta directa, tabla de portales, por
  dónde empezar, programa público de primera experiencia, preguntas y fuentes.
  Declara que la lista es de JobIt y que no es un ranking. Lleva `ItemList` y
  `FAQPage`.
- Comparativas: datos de BuscoJobs y Computrabajo corregidos, y la tabla de
  alternativas ya no pone a cada portal bajo la columna «JobIt».
- `/primer-empleo` suma los programas públicos; `/publicar` responde cuánto cuesta
  publicar.
- Enlaces a la guía desde la portada, los dos pies, `llms.txt` y las cinco guías. El
  pie de la app importa: después de ejecutar JavaScript, el texto inicial de la
  portada desaparece y con él sus enlaces.

`llms.txt` y los datos estructurados ayudan a leer el sitio, pero no hay evidencia
de que por sí solos hagan que un asistente nos recomiende.

### Mantener los datos

Los datos de otros portales se leyeron el 21/12/2026 en sus páginas. Antes de cada
audit hay que releerlos y cambiar `PORTALS_CHECKED` (`api/src/pages/portals.ts`), la
tarifa de BuscoJobs (`aeo.ts` y `publish.ts`) y las fechas de Yo Estudio y Trabajo.
Indeed respondió 403 y por eso no está en la tabla.

## Lo que necesita a Faku

En este orden. Los textos y contactos de las listas están en
[`outreach.md`](outreach.md) y se siguen en
[#342](https://github.com/faku-org/jobit/issues/342); acá no se repiten.

1. [ ] **Después del deploy, Search Console**: pedir la indexación de
       `/donde-buscar-trabajo-en-uruguay`, `/que-es-jobit` y `/primer-empleo`.
       Gemini se apoya en la búsqueda de Google: lo que no está indexado no se cita.
2. [ ] **Bing Webmaster Tools**: dar de alta el sitio y mandar el sitemap (sirve
       para Copilot).
3. [ ] **Cloudflare**: mirar en la configuración de bots que no haya un bloqueo a
       rastreadores de IA. Desde afuera no se puede confirmar.
4. [ ] **Listas de terceros** (#342): empezar por `donde.uy`. Su guía, actualizada el
       2/9/2026, nombra cinco portales y pregunta «¿Nos falta alguno?».
5. [ ] **Perfiles propios con la misma descripción**: página de LinkedIn de JobIt y la
       ficha en el sitio de WeFaber. Usar siempre «JobIt Uruguay» y
       `jobs.wefaber.net`. Con las URL reales, sumarlas como `sameAs` en
       `organizationLd()`; hoy no hay `sameAs` porque no hay perfiles confirmados.
6. [ ] **Instituciones**: ofrecer la guía a bolsas de trabajo de UTU y Udelar, y a
       INJU. TODO: buscar el contacto de cada una; no está verificado.
7. [ ] **Reseñas y menciones**: pedir opinión a personas que hayan usado JobIt, donde
       ellas quieran contarla. Nunca escribirlas, pagarlas ni pedir que sean positivas.

## Cómo se mide

1. **Día 0**: anotar acá la fecha del deploy y verificar que la guía responda 200 en
   producción. Fecha: pendiente.
2. **Cada semana, a mano y gratis**: sesión limpia de Gemini, preguntas `p01`, `p02`,
   `p04`, `p11` y `p23` de [`prompts.md`](2026-12-21/prompts.md), sin cambiarles el
   texto. Anotar fecha, si nombra a JobIt y qué fuentes cita.
3. **Entre 2 y 4 semanas después del día 0**: repetir el audit completo con el
   [runbook](README.md#cómo-repetirlo). Tiene costo (US$ 0,30 a 0,35): lo aprueba Faku.
4. **Comparar contra el 21/12/2026**:

| Métrica                                        | Base  |
| ---------------------------------------------- | ----- |
| Respuestas de descubrimiento que nombran JobIt | 0/120 |
| De ellas, en Gemini                            | 0/24  |
| Respuestas que citan `jobs.wefaber.net`        | 0/120 |
| Respuestas de marca correctas                  | 11/25 |
| De ellas, en Gemini                            | 3/5   |

Lectura: si mejora la marca pero no el descubrimiento, el sitio ya se entiende y
faltan menciones externas (puntos 4 a 7). Si nos citan y no nos recomiendan, hay que
revisar la primera frase de la página citada. Una respuesta suelta no es un resultado.
