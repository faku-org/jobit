# Documentación

Todo lo que hace falta para levantar, usar y mantener JobIt. Cada documento es
una sección y arranca con los pasos para ejecutarla. El resumen de cada
workspace vive en su propio README: [`api/`](../api/README.md),
[`web/`](../web/README.md), [`worker/`](../worker/README.md),
[`mcp/`](../mcp/README.md) y el runbook de producción en
[`deploy/`](../deploy/README.md); las variables de entorno de cada uno están
en su `.env.example`.

| Documento                                                         | Qué cubre                                                                                                                                                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`funciones.md`](funciones.md)                                    | Todo lo que hace JobIt, por tipo de usuario, con qué depende de una clave y qué está apagado.                                                                                              |
| [`api.md`](api.md)                                                | La API: correrla, variables de entorno, endpoints, límites.                                                                                                                                |
| [`rendimiento-api.md`](rendimiento-api.md)                        | Benchmark de toda la API con presupuestos de p95 por ruta: cómo correrlo, límites, qué cubre y cómo agregar una ruta.                                                                      |
| [`web.md`](web.md)                                                | La web: entradas, dev, build, estructura.                                                                                                                                                  |
| [`servicios.md`](servicios.md)                                    | Servicios de emprendedores (#26): qué está hecho y verificado, cómo encenderlos en producción y qué decisiones faltan.                                                                     |
| [`destacados-y-apoyo.md`](destacados-y-apoyo.md)                  | Servicios destacados, apoyo voluntario y la capa de pagos (#33). Describe el estado al 5/11/2026.                                                                                          |
| [`perfil.md`](perfil.md)                                          | El perfil completo: campos, dónde se guarda, import de CV y export JSON.                                                                                                                   |
| [`onboarding.md`](onboarding.md)                                  | La bienvenida y Ether: cuándo aparece, qué pregunta y cómo se vuelve a ver.                                                                                                                |
| [`recomendador.md`](recomendador.md)                              | Cómo puntúa el recomendador: pesos, razones, habilidades y qué nunca sale del navegador.                                                                                                   |
| [`perfil-desde-sitios.md`](perfil-desde-sitios.md)                | Completar el perfil desde GitHub o una web enlazada: opt-in por link, proxy con defensa SSRF, propuestas una por una y nada guardado.                                                      |
| [`privacidad.md`](privacidad.md)                                  | Qué sale del navegador y cómo se apaga: un interruptor por categoría, el modo privado total y el módulo que decide.                                                                        |
| [`analytics.md`](analytics.md)                                    | La analítica propia: qué se guarda (día, sin hora ni identidad), el recorte contra vocabularios, la retención de 395 días y el export del panel.                                           |
| [`sync-dispositivos.md`](sync-dispositivos.md)                    | Sincronizar dispositivos sin cuenta con un QR o un código: el protocolo, la clave derivada en el navegador, qué ve el servidor y cómo vence.                                               |
| [`postulacion.md`](postulacion.md)                                | El mensaje de postulación (plantillas, `mailto`) y las postulaciones con preguntas a ofertas de JobIt: cifrado, retención, conversación, export y copia local.                             |
| [`entrevista-puesto.md`](entrevista-puesto.md)                    | Las guías de entrevista por rubro y puesto: de dónde salen y cómo se agrega una.                                                                                                           |
| [`recursos.md`](recursos.md)                                      | Los recursos por rubro y la política de enlaces pagos.                                                                                                                                     |
| [`search-console.md`](search-console.md)                          | Conectar Google Search Console al panel de administración (opcional).                                                                                                                      |
| [`paginas-indexables.md`](paginas-indexables.md)                  | Las páginas HTML que arma la API para buscadores y sus datos estructurados.                                                                                                                |
| [`worker.md`](worker.md)                                          | Los scrapers, el egress y la agenda.                                                                                                                                                       |
| [`descubrimiento-empleos.md`](descubrimiento-empleos.md)          | Descubrir con Exa las páginas de empleo propias de las empresas y leerlas (ATS, JSON-LD, navegador local + modelo): variables, topes y estado.                                             |
| [`database.md`](database.md)                                      | El esquema SQLite, las migraciones y los respaldos.                                                                                                                                        |
| [`company-panel.md`](company-panel.md)                            | El panel de empresa de punta a punta.                                                                                                                                                      |
| [`empresas-conocida-y-pagina.md`](empresas-conocida-y-pagina.md)  | La marca "Ya trabajaste acá" y la página de cada empresa (#45).                                                                                                                            |
| [`imagenes.md`](imagenes.md)                                      | El pipeline de imágenes subidas: recodifica, achica y borra metadatos; presets; caché por hash.                                                                                            |
| [`ia-empresas.md`](ia-empresas.md)                                | Las herramientas de IA de la empresa: proveedores, BYOK cifrado, topes, caché, video y Zero Data.                                                                                          |
| [`ether.md`](ether.md)                                            | Ether, el asistente de las cuentas premium: rutas, paleta Ctrl+K, topes y qué no guarda.                                                                                                   |
| [`pricing.md`](pricing.md)                                        | Modelo de ingresos y funciones premium: qué es gratis, qué se paga, planes y qué falta decidir.                                                                                            |
| [`metricas-empresa.md`](metricas-empresa.md)                      | Métricas de empresa: embudo (vistas, clics, postulaciones), ventanas comparables, reporte CSV/XLSX y alertas por correo.                                                                   |
| [`metricas-admin.md`](metricas-admin.md)                          | Métricas del panel de admin: fuentes relevadas, definición y caveats de cada número, resumen imprimible y CSV para inversores.                                                             |
| [`deploy.md`](deploy.md)                                          | Puesta en producción (resumen; el detalle está en `deploy/`).                                                                                                                              |
| [`../deploy/selfhost/`](../deploy/selfhost/README.md)             | Levantar tu propia instancia, con plantillas de configuración.                                                                                                                             |
| [`contenedores.md`](contenedores.md)                              | La API y el MCP en contenedores de Podman sin root: qué se lleva quien toma cada parte, el plan por etapas y cómo hacer el cambio.                                                         |
| [`claves.md`](claves.md)                                          | Diseño de la etapa 3: la clave de cifrado en un servicio aparte. Para aprobar, sin código todavía.                                                                                         |
| [`sueldo.md`](sueldo.md)                                          | El sueldo líquido: del nominal a lo que queda, el comparador de guardadas, los parámetros y sus fuentes oficiales.                                                                         |
| [`emprendedores.md`](emprendedores.md)                            | La sección Emprendedores y las páginas `/emprender`: indicadores y sus fuentes oficiales, cada cuánto se actualizan, el mercado por rubro y zona, y qué falta decidir de la asesoría paga. |
| [`traslado.md`](traslado.md)                                      | Cómo llegar a la oferta: líneas de ómnibus, tiempo y costo estimados, tarifas de Montevideo, privacidad del origen y lo pendiente.                                                         |
| [`autoconocimiento.md`](autoconocimiento.md)                      | El test de autoconocimiento laboral (IPIP-50): puntaje, guardado y privacidad.                                                                                                             |
| [`i18n.md`](i18n.md)                                              | La localización: diccionarios, `useT`, cómo se agrega un idioma y qué falta migrar.                                                                                                        |
| [`changelog.md`](changelog.md)                                    | El changelog: entradas tipadas, cada PR agrega la suya, lo nuevo desde la última visita y qué revisa el check.                                                                             |
| [`legal.md`](legal.md)                                            | Qué dicen los términos y la privacidad y dónde se verifica cada afirmación; lo corregido, lo pendiente y la deuda de traducción.                                                           |
| [`brechas.md`](brechas.md)                                        | Qué hacer ante una brecha de datos: contener, guardar evidencia, los plazos de 24 y 72 horas, y las plantillas para la URCDP y las personas.                                               |
| [`auditoria-secciones.md`](auditoria-secciones.md)                | Auditoría de secciones y guardado de todas las pantallas: veredicto por pantalla, botones Guardar a convertir, IA con proveedor libre y plan de PRs.                                       |
| [`faq.md`](faq.md)                                                | Preguntas frecuentes.                                                                                                                                                                      |
| [`campana.md`](campana.md)                                        | La campaña: posicionamiento, audiencias, canales, calendario de 4 semanas, plantillas, outline de presentación y medición.                                                                 |
| [`plan-implementacion.md`](plan-implementacion.md)                | Orden de lo pendiente (roadmap, issues, PRs) y la revisión de UX/accesibilidad.                                                                                                            |
| [`estado-y-expansion.md`](estado-y-expansion.md)                  | Qué está construido hoy, qué fases siguen y qué implica cada una.                                                                                                                          |
| [`roadmap.md`](roadmap.md)                                        | Lo que está pensado y todavía no construido.                                                                                                                                               |
| [`PLAN-pendientes.md`](PLAN-pendientes.md)                        | Plan viejo de los issues 1, 3, 4, 5 y 7. Queda como historial.                                                                                                                             |
| [`integraciones.md`](integraciones.md)                            | Notas sobre integraciones posibles con otros servicios.                                                                                                                                    |
| [`auditoria-ui-2026-12-18.md`](auditoria-ui-2026-12-18.md)        | Auditoría UI (app, panel y admin) con `audit-ui` y `audit-slop`: lo resuelto y lo pendiente.                                                                                               |
| [`fixes-2026-11-22-v0.1.1/`](fixes-2026-11-22-v0.1.1/README.md)   | Lote de fixes y mejoras del 22/11: PDF del CV, perfil completo, postulación, mail.                                                                                                         |
| [`fixes-2026-11-22-v0.6.0/`](fixes-2026-11-22-v0.6.0/README.md)   | Segundo lote del 22/11: aura, springs, postular en un solo modal, corregir el import del CV, Preferencias, gráfica y badge del test.                                                       |
| [`fixes-2026-11-23-v0.12.0/`](fixes-2026-11-23-v0.12.0/README.md) | Lote del 23/11: Preferencias en pestañas y menú en la isla, aura en el modal, localización, treg.to y MCP.                                                                                 |
| [`fixes-2026-11-28-v0.16.0/`](fixes-2026-11-28-v0.16.0/README.md) | Lote del 28/11: auditoría de #3, #4, #13, #14, #32, #37, #45, #47, #73 y cierre de #34 (política, términos, log de nginx).                                                                 |
| [`fixes-2026-11-23-v0.13.0/`](fixes-2026-11-23-v0.13.0/README.md) | Configuración sin scroll: el perfil en la misma barra, sub-secciones y columnas.                                                                                                           |
| [`fixes-2026-11-28-v0.17.0/`](fixes-2026-11-28-v0.17.0/README.md) | Lote del 28/11: análisis del mercado, Search Console, editar ofertas y avisos al admin, caché opcional.                                                                                    |
| [`fixes-2026-12-05-v0.50.0/`](fixes-2026-12-05-v0.50.0/README.md) | Comparar en Guardadas, aura squircle, barra inferior móvil, Servicios apagado por flag y Mercado (hover, mapa de calor, rubro).                                                            |
| [`fixes-2026-12-05-v0.53.0/`](fixes-2026-12-05-v0.53.0/README.md) | Correcciones móviles: filtros dentro de la isla, barra inferior, tablero y Novedades.                                                                                                      |
| [`fixes-2026-12-06-v0.54.0/`](fixes-2026-12-06-v0.54.0/README.md) | Del informe de SEO: rutas inventadas con 404 e idiomas declarados en la portada.                                                                                                           |
| [`fixes-2026-12-08-v0.57.0/`](fixes-2026-12-08-v0.57.0/README.md) | Cuenta: agregar correo, alta del segundo paso y sincronización.                                                                                                                            |
| [`fixes-2026-12-04-v0.29.0/`](fixes-2026-12-04-v0.29.0/README.md) | Mapa opcional (mapcn + MapLibre, carga al clic) y enlaces de traslado en "Dónde se trabaja".                                                                                               |
| [`fixes-2026-12-04-v0.27.0/`](fixes-2026-12-04-v0.27.0/README.md) | App web en iPhone (safe area, íconos de Apple), onboarding con perfil, test, idiomas y rubros detectados, redes por usuario y MCP en un clic.                                              |
| [`fixes-2026-12-04-v0.24.0/`](fixes-2026-12-04-v0.24.0/README.md) | Texto de la descripción legible (párrafos por oración, listas, sin repetidos), lugar junto al cierre e isla "En qué encajás" con el perfil local.                                          |
| [`fixes-2026-12-04-v0.23.0/`](fixes-2026-12-04-v0.23.0/README.md) | Lugar de trabajo con mapa, duración del cargo en el modal y leyes enlazadas a IMPO.                                                                                                        |
| [`fixes-2026-12-04-v0.22.0/`](fixes-2026-12-04-v0.22.0/README.md) | Ficha `/empleo/<id>` rediseñada, contraste AA de los tokens y ajustes de build de la portada.                                                                                              |
| [`fixes-2026-12-05-v0.49.0/`](fixes-2026-12-05-v0.49.0/README.md) | Lote del 5/12: esquinas de escritorio, pruebas locales de Maps y Exa, páginas de marca y pricing.                                                                                          |
| [`fixes-2026-12-12-v0.65.0/`](fixes-2026-12-12-v0.65.0/README.md) | Lote del 12/12: sin blur, enlaces a empresas, filtros, llamados sin abrir, Configuración en 4 grupos, Mercado, login de empresa, `bun dev`.                                                |
| [`fixes-2026-12-13-v0.80.0/`](fixes-2026-12-13-v0.80.0/README.md) | Experiencia de empresa: alta, panel y navegación.                                                                                                                                          |
| [`fixes-2026-12-14-v0.87.2/`](fixes-2026-12-14-v0.87.2/README.md) | La ficha de la oferta, la pantalla de armar el mensaje, Novedades y el feedback.                                                                                                           |
| [`fixes-2026-12-15-v0.88.1/`](fixes-2026-12-15-v0.88.1/README.md) | El panel de feedback: cuenta asociada, contexto, captura y comentarios.                                                                                                                    |
| [`fixes-2026-12-15-v0.88.2/`](fixes-2026-12-15-v0.88.2/README.md) | Auditoría de interfaz: accesibilidad, teclado y design system.                                                                                                                             |
| [`fixes-2026-12-16-v0.90.0/`](fixes-2026-12-16-v0.90.0/README.md) | Lote de 12 anotaciones marcadas en el navegador (issues 261 a 272).                                                                                                                        |
| [`fixes-2026-12-20-v0.90.0/`](fixes-2026-12-20-v0.90.0/README.md) | Lote de anotaciones del 16/12 que quedaba pendiente: Treg con clave por defecto y cupo, fuentes e internacional, test por secciones, Ctrl+K semántico con Ether y onboarding v2 con Ether. |
| [`fixes-2026-12-20-v0.91.0/`](fixes-2026-12-20-v0.91.0/README.md) | Ofertas directas (`/empleo/:id`) y la sección de desarrollo para probar esos enlaces.                                                                                                      |
| [`fixes-2026-12-21-v0.91.0/`](fixes-2026-12-21-v0.91.0/README.md) | Audit OpenAEO: portada con texto sin JS, qué es JobIt, precios, preguntas del comprador, comparativas, JSON-LD y runbook AEO.                                                              |
| [`fixes-2026-12-22-v0.91.0/`](fixes-2026-12-22-v0.91.0/README.md) | Contenido de usuarios, retención y mercado/economía unitaria en el admin.                                                                                                                  |
| [`fixes-2026-12-23-v0.91.0/`](fixes-2026-12-23-v0.91.0/README.md) | Gráficas del design system (`@wefaber/ui`) en Mercado y en el admin, y anotaciones con `@wefaber/annotate`.                                                                                |
| [`fixes-2026-12-23-v0.93.0/`](fixes-2026-12-23-v0.93.0/README.md) | Embeddings fuera del VPS: PC para el lote y Workers AI en vivo.                                                                                                                            |
| [`fixes-2026-12-26-v0.93.0/`](fixes-2026-12-26-v0.93.0/README.md) | Privacidad y términos, aceptación al crear cuenta, descarga de datos, `/emprender` y destacados.                                                                                           |
| [`fixes-2026-12-27-v0.93.0/`](fixes-2026-12-27-v0.93.0/README.md) | robots.txt, llms-full.txt y lectores de IA.                                                                                                                                                |
| [`fixes-2026-12-28-v0.94.0/`](fixes-2026-12-28-v0.94.0/README.md) | IndexNow: clave pública y aviso de ofertas nuevas, cambiadas o retiradas.                                                                                                                  |
| [`fixes-2026-12-29-v0.96.0/`](fixes-2026-12-29-v0.96.0/README.md) | Hallazgos de CodeQL (#471).                                                                                                                                                                |
| [`aeo/`](aeo/README.md)                                           | Visibilidad en asistentes de IA: audit OpenAEO, runbook para repetirlo, plan para Gemini y outreach a listas de terceros.                                                                  |

Para el panorama general ver [`../Architecture.md`](../Architecture.md) y para
las convenciones de interfaz [`../DESIGN.md`](../DESIGN.md).

## Arranque rápido

Requisitos: [Bun](https://bun.sh). Nada más.

```bash
bun install

# Configuración de la API (opcional para lo básico)
cp api/.env.example api/.env

# Panel de admin: en api/.env descomentá ADMIN_INSECURE_COOKIES=true para
# desarrollo sobre http://; la primera cuenta se reclama en /admin con el token
# que la API deja en data/admin-setup.token

# Clave de cifrado: la API la genera sola al arrancar si falta y la base no
# tiene datos cifrados (data/secret.key, gitignoreado). Si ya hay datos
# cifrados y la clave falta o no descifra, no arranca: ver database.md.

# Ofertas de ejemplo
bun run scrape        # o poné un jobs.json en worker/output/
# o bien:
bun run dev           # API en :3000 y web en :5173
```

Abrí `http://localhost:5173`. La web proxea `/api` hacia la API.

`bun run dev` lo levanta todo con el runner `scripts/dev.ts` (la API y la
web): un solo Ctrl+C detiene ambos procesos, sin huérfanos con el puerto
tomado. Arranca en modo callado (solo las URLs y los errores); con
`LOG_LEVEL=info bun run dev` vuelve el detalle de siempre (en PowerShell:
`$env:LOG_LEVEL="info"`). Otros puertos: `DEV_API_PORT` / `DEV_WEB_PORT`.

| URL                                     | Qué es                           |
| --------------------------------------- | -------------------------------- |
| `http://localhost:5173/`                | El tablero.                      |
| `http://localhost:5173/empresas`        | El directorio de empresas (API). |
| `http://localhost:5173/empresas/entrar` | El ingreso al panel de empresa.  |
| `http://localhost:5173/admin`           | El panel de administración.      |

## Comandos de la raíz

```bash
bun run dev          # API + web
bun run dev:api      # solo la API
bun run dev:web      # solo la web
bun run build        # build de la web
bun run typecheck    # tipos de api, web, worker y mcp
bun run lint         # oxlint
bun run check        # typecheck + lint + format:check + tests (gate de commit)
bun run format       # oxfmt
bun run scrape       # trae ofertas
bun run scrape:push  # trae y sube a una API remota
bun run egress       # proxy de salida para el scraper
```

Los que se usan de vez en cuando:

```bash
bun run test                  # solo los tests
bun run format:check          # revisa el formato sin tocar archivos
bun run changelog:new <slug>  # crea el fragmento del changelog de un PR
bun run changelog             # regenera los índices del changelog
bun run release               # cierra la versión (ver changelog.md)
bun run bench                 # benchmark de la API
bun run content               # contenido curado: guías y recursos
bun run push                  # sube el último scrapeo, sin volver a correrlo
bun run embed                 # calcula los vectores de la búsqueda por significado
bun run patrones              # qué piden las ofertas de un puesto
bun run mcp                   # servidor MCP por stdio
```

TypeScript está en `~7.1.2` (compilador nativo): `bun run typecheck` corre
`tsc -b --noEmit` en `web` y `tsc --noEmit` en `api`, `worker` y `mcp`, y
`audit`/`@wefaber/quality` 0.3.0 usa la API de TypeScript 7.
