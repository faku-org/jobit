# AEO / visibilidad en asistentes de IA

Cómo aparecemos cuando alguien le pregunta a ChatGPT, Gemini, Perplexity,
Google AI Mode o Bing/Copilot por trabajo en Uruguay. El audit se corre con el
skill open source [OpenAEO](https://github.com/wespreadjam/openaeo) (MIT).

## Auditorías

- [`2026-12-21/`](2026-12-21/report.md): primer audit. JobIt apareció en **0/120**
  respuestas de descubrimiento (24 preguntas × 5 motores) y **14/25** respuestas
  de marca lo confundieron con otro JobIt. Guarda también
  [`accuracy.md`](2026-12-21/accuracy.md), [`competitors.md`](2026-12-21/competitors.md),
  [`prompts.md`](2026-12-21/prompts.md) y [`site-check.json`](2026-12-21/site-check.json).

## Plan vigente

- [`geo-gemini.md`](geo-gemini.md): por qué Gemini no nombra a JobIt, qué se cambió
  en el sitio, qué acciones externas necesitan a Faku y cómo se mide.
- [`outreach.md`](outreach.md): textos y destinos para entrar en listas de terceros.

## Outreach a listas de terceros

Kit listo para enviar (contactos verificados, mensajes por destino y tabla de
seguimiento): [`outreach.md`](outreach.md). El envío es manual de Faku (issue
[#342](https://github.com/faku-org/jobit/issues/342)).

## Cómo repetirlo

Después de que los fixes estén en producción hay que esperar 2 a 4 semanas y
repetir **las mismas 24 preguntas** (y las 5 de marca) con el mismo método:

1. Abrí `prompts.md` de la última corrida y no cambies el texto de las
   preguntas; una corrida con preguntas distintas no se compara.
2. Copiá el skill OpenAEO (`skills/openaeo/scripts/score_answers.py` y
   `site_check.py`) a una carpeta de trabajo, por ejemplo
   `E:/Proyectos/_scratch/jobit-aeo`.
3. Para cada motor, corré las 29 preguntas. La forma usada en el audit del
   21/12/2026 fue con el CLI de Treg (`treg call <endpoint> --json --data '{…}'`):
   - ChatGPT: `treg.ai-search.chatgpt.scrape` con
     `{"q": preg, "country": "UY", "language": "es"}`
   - Gemini: `treg.ai-search.gemini.scrape` con los mismos parámetros
   - Google AI Mode: `cloro.google.serp.ai_mode` con
     `{"prompt": preg, "gl": "UY", "include": {"markdown": true}}`
   - Bing/Copilot: `cloro.bing.serp.ai_mode` con
     `{"prompt": preg, "country": "UY", "include": {"markdown": true}}`
   - Perplexity: `perplexity.web.answer.fast` con
     `{"preset": "fast", "input": preg, "max_steps": 1, "max_output_tokens": 512}`
     Si algún endpoint cambió, [`outreach.md`](outreach.md) y `treg catalog search`
     muestran alternativas. Una muestra por pregunta y motor; anotar costo
     aproximado (el audit de diciembre salió ~US$0,65 con pruebas).
4. Guardá cada respuesta en `aeo/answers/<motor>/<id>.md` (el texto de la
   respuesta y las fuentes), con los ids `p01`–`p24` y `b01`–`b05`.
5. Corré el scoring:

   ```bash
   python <ruta-openaeo>/scripts/score_answers.py aeo
   ```

   El script detecta marcas y dominios citados. Después se completan las listas
   `recommended` en `results.json` seguido de `references/scoring.md` y se vuelve
   a correr. Para la auditoría de diciembre las listas se armaron desde el orden
   de mención, excluyendo el competidor objetivo en las preguntas de
   "alternativas".

6. Corré el chequeo del sitio:

   ```bash
   python <ruta-openaeo>/scripts/site_check.py jobs.wefaber.net --crawl 40 --pricing /precios --out aeo/site-check.json
   ```

7. Compará `results.json` de las dos fechas: mencionado, recomendado, citado,
   share of voice por marca y el hueco entre preguntas de rubro y de comprador.
   Una sola respuesta es una muestra; no prometas posiciones.

Costo aproximado de una repetición completa con los 5 motores: US$0,30–0,35
(145 llamadas; ver los precios actuales en Treg antes de correr).

## Medición

La Zero Data Policy no cambia: buscar trabajo no deja cuenta, IP, user agent ni
historial en el servidor. Para medir tráfico desde asistentes de IA sin romperla:

- En los perfiles y pedidos de inclusión usar enlaces con UTM
  (`?utm_source=chatgpt`, `gemini`, `perplexity`, `copilot`, `google_ai`) cuando
  la plataforma lo permita; la app no persiste esos parámetros.
- Revisar agregados (Search Console, logs agregados del servidor o el panel de
  analytics propio, que ya guarda solo conteos diarios sin identidad) y no
  incorporar cookies de terceros ni píxeles para AEO.
- Repetir las mismas preguntas cada 2–4 semanas y anotar la fecha en
  `docs/aeo/`.

## Páginas que sostienen el AEO

- `/donde-buscar-trabajo-en-uruguay`: qué portales hay, qué pide cada uno y por
  dónde empezar. Es la página canónica para «páginas para buscar trabajo en Uruguay».
- `/que-es-jobit`: definición y desambiguación contra otros JobIt.
- `/precios` (y `/pricing` → 301): buscar gratis, publicar gratis hoy.
- `/trabajo-sin-experiencia`, `/primer-empleo`, `/trabajo-para-estudiantes`,
  `/trabajo-part-time`, `/llamados-publicos`: preguntas del comprador con
  `FAQPage` e `ItemList`.
- `/comparativas` y sus hijas: JobIt vs BuscoJobs, vs Computrabajo, vs Gallito y
  alternativas a BuscoJobs.
- `web/index.html`: texto inicial dentro de `#root` visible sin JavaScript y
  `Organization` con `alternateName` y `disambiguatingDescription`.
- `llms.txt`: desambiguación y enlaces a todas las páginas anteriores.
