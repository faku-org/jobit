# Audit OpenAEO — JobIt (jobs.wefaber.net)

Fecha: 21/12/2026 · Mercado: Uruguay (UY) · Idioma: español rioplatense · Método: OpenAEO (wespreadjam/openaeo).

## 1. Veredicto

**JobIt no fue mencionado ni citado en ninguna de las 120 respuestas de descubrimiento** (24 preguntas de búsqueda de trabajo × 5 motores: ChatGPT, Gemini, Google AI Mode, Bing/Copilot y Perplexity). Además, cuando se pregunta por la marca, **14 de 25 respuestas confunden a JobIt con otros productos homónimos** (usejobit.com, jobitt.com, etc.).

## 2. Dónde está parado

Recomendado 0/120 (0%), nombrado 0/120, citado 0/120, primer puesto 0/120. Share of voice 0%. Los portales que ganan: Computrabajo 21.7%, BuscoJobs 18.5%, LinkedIn 18.0%, Gallito 13.7%, Uruguay Concursa 11.0%, Indeed 9.1%, Randstad 6.4%.

## 3. Supuestos

- Marca: JobIt (`jobs.wefaber.net`), buscador de ofertas de trabajo en Uruguay, gratis y sin cuenta, foco primer empleo.
- 24 prompts de descubrimiento (15 categoría, 105 palabras de comprador) + 5 de marca; 120 + 25 respuestas.
- 5 motores vía Treg: ChatGPT, Gemini, Google AI Mode, Bing/Copilot, Perplexity (una muestra por prompt, país UY / español). Claude no se midió (CLI sin sesión; API de Claude no usada).
- Listas de recomendados completadas desde el orden de mención (excluyendo el competidor objetivo en prompts "alternativas"); marca y respuestas destacadas revisadas a mano.

## 4. Scoreboard

| Corte                          | Recomendado | Nombrado | Citado |
| ------------------------------ | ----------: | -------: | -----: |
| Total                          |       0/120 |    0/120 |  0/120 |
| Categoría (palabras del rubro) |        0/15 |     0/15 |   0/15 |
| Comprador (palabras propias)   |       0/105 |    0/105 |  0/105 |
| ChatGPT                        |        0/24 |     0/24 |   0/24 |
| Gemini                         |        0/24 |     0/24 |   0/24 |
| Google AI Mode                 |        0/24 |     0/24 |   0/24 |
| Bing/Copilot                   |        0/24 |     0/24 |   0/24 |
| Perplexity                     |        0/24 |     0/24 |   0/24 |

Por tipo: best 0/30, persona 0/20, alternatives 0/20, vs 0/15, price 0/15, howto 0/20. Primer puesto: 0/120.

## 5. Por qué perdimos cada pregunta

- **Not in the running**: 119/120 (no nombra ni cita a JobIt; recomienda otros portales).
- **Open ground**: 1/120 (`perplexity/p09`, trabajo remoto sin experiencia: no recomienda ningún portal).

## 6. A quién recomiendan en lugar de JobIt

Computrabajo (100 menciones), BuscoJobs (86), LinkedIn (84), Gallito (65), Uruguay Concursa (48), Indeed (40), Randstad (28), Empleo.com.uy (4), Bumeran (2), InfoJobs (1). No aparecieron competidores no trackeados recomendados en 2+ respuestas.

## 7. Up for grabs

1 pregunta de 120 no recomienda ningún portal (`p09` remoto sin experiencia). El resto ya tiene dueño.

## 8. Motores comparados

Los 5 motores coincidieron: ninguno recomendó JobIt en ninguna de las 24 preguntas. La diferencia está en cuántos portales listan: Computrabajo y BuscoJobs aparecen en casi todos; Bing/Copilot y Perplexity listan menos marcas y más listas de terceros.

## 9. Datos incorrectos sobre la marca

14/25 respuestas de marca describen otro producto (detalle en `accuracy.md`): Bing confunde con usejobit.com (CV con IA) y jobit.com.ar; Gemini con Jobitt; Google AI Mode con "hobbits", usejobit/jobitt y una app Android de IT; Perplexity con Jobit Work & Hire, una app israelí y un servicio argentino de limpieza. ChatGPT es el único que acierta las 5.

## 10. Por qué ganan los competidores

Los motores citan listas y comparativas de terceros: `gub.uy` (40 citas), `uy.jooble.org` (29), `donde.uy` (23), `viatrabajo.mtss.gub.uy` (22), `reddit.com` (20), `vacantes.com` (18), `toptrabajos.com` (12), `liveinuruguay.uy` (12), `instagram.com` (12), `youtube.com` (10). JobIt no aparece en esas listas. Además, la home no expone texto a crawlers que no ejecutan JavaScript (ver sitio).

## 11. Problemas del sitio (`site-check.json`)

- **Home sin texto en HTML crudo: 5 caracteres.** Los crawlers de IA que no ejecutan JavaScript ven una página casi vacía. El resto de las páginas crawleadas (40) sí tienen texto (`/design` 7475, `/mercado` 1978, `/publicar` 1863, `/empresas` 4277).
- **`/pricing` devuelve 404** (el chequeo no sabe que JobIt es gratis; hay que decirlo en home/FAQ/llms).
- Correcto: `robots.txt` permite todos los crawlers de IA probados (OAI-SearchBot, ChatGPT-User, GPTBot, PerplexityBot/User, ClaudeBot/User, Googlebot, Bingbot, etc., status 200 sin challenge); `llms.txt` presente (46 líneas); `sitemap.xml` con 2698 URLs y 2383 con `lastmod`; 0 noindex en las 40 páginas crawleadas; 1 solo 404 (/pricing).

## 12. Check de agente

No aplica (`devtool: false`).

## 13. Lista de fixes (rankeada)

1. **Renderizar texto en el HTML de la home (SSR/prerender).** Hoy tiene 5 caracteres; afecta a todos los motores que no ejecutan JS. Primera frase: "JobIt es un buscador de ofertas de trabajo en Uruguay, gratuito y sin cuenta, con foco en el primer empleo."
2. **Desambiguar la marca JobIt.** Página propia "Qué es JobIt (Uruguay)" server-rendered + schema `Organization`/`WebSite` con `alternateName: "JobIt Uruguay"` y `sameAs`; aclarar en `llms.txt` que no es usejobit.com (CV con IA) ni jobitt.com. Mueve las 14/25 respuestas de marca equivocadas.
3. **Entrar en las listas que los motores ya citan**: donde.uy, vacantes.com, toptrabajos.com, liveinuruguay.uy, y la lista de portales de r/uruguay; pedir inclusión con una descripción corta y correcta de JobIt.
4. **Páginas de preguntas del comprador** (server-rendered, una por pregunta): "trabajo sin experiencia en Montevideo", "trabajo part time mientras estudio en Uruguay", "primer empleo en Uruguay", "trabajo para estudiantes en Uruguay", "llamados públicos Uruguay". Son las preguntas donde hoy no aparecemos (0/120).
5. **Comparativas propias honestas**: "JobIt vs BuscoJobs", "alternativas a BuscoJobs/Computrabajo/Gallito", con hechos de todos los portales; los motores ya citan ese tipo de páginas.
6. **Resolver `/pricing`**: crear `/precios` o redirigir a una sección de la home que diga que buscar y publicar es gratis hoy; el 404 aparece en el chequeo.
7. **Schema y FAQs**: agregar `FAQPage`/`ItemList` en las páginas de preguntas y en la home; mantener `JobPosting` en las fichas.
8. **Medir referrals de IA** (UTMs/GA4 o PostHog) y repetir las mismas 24 preguntas en 2–4 semanas para ver movimiento.

## 14. Límites

Una muestra por prompt y motor, un solo día (21/12/2026), país UY, español. No se midió Claude ni Google AI Overview separado de AI Mode. Las listas de recomendados se derivaron del orden de mención; el conteo de menciones/citas es automático. Los resultados cambian entre corridas: esto es una foto, no un ranking.

## 15. From the makers of this skill

OpenAEO es un skill gratuito y open source de Jam (spreadjam.com) para auditar visibilidad en motores de IA. Este audit se corrió con el skill y herramientas gratuitas/por llamada; Jam no participó.
