# Servicios: estado, cómo encenderlos y decisiones pendientes (#26)

Estado al 2026-12-21, sobre `develop` (`09e2aaf9`). El código de la épica está
completo y probado; la sección sigue **apagada en producción** y quedan
decisiones de producto y acciones de Faku. Este documento es el parte de
estado; [`destacados-y-apoyo.md`](destacados-y-apoyo.md) tiene el detalle de
#33 y algunas líneas quedaron viejas (nombres de antes, PR #58 ya mergeada,
pantallas que ya existen).

## 1. Qué está hecho y verificado

| Pieza                                                                                                                       | Dónde                                                                                         | Estado                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Cuentas de persona (handle, contraseña, email opcional cifrado, códigos de respaldo, 2FA TOTP, borrado real)                | `api/src/users.ts`, `account.ts`, `web/src/components/service/AccountPanel.tsx`               | funcionando                                                                                        |
| Modelo y CRUD de servicios (skills, precios, extras, horarios; estados draft/pending/published/suspended)                   | `api/src/services.ts`, `publish.ts`, `web/src/components/service/ServiceForm.tsx`             | funcionando, con tests                                                                             |
| Moderación previa (heurísticas, MinHash, coherencia con rubros/puestos, denuncias)                                          | `api/src/moderation.ts`, `web/src/admin/Services.tsx`, pestaña Servicios de `/admin`          | funcionando                                                                                        |
| Lista, ficha, filtros y calificaciones                                                                                      | `web/src/components/service/Services.tsx`, `ServiceModal.tsx`, `Reviews.tsx`                  | funcionando                                                                                        |
| SEO: `/servicios/:slug`, JSON-LD, sitemap                                                                                   | `api/src/site.ts`, `api/src/pages/service.ts`                                                 | funcionando (la API la sirve aunque el flag esté apagado)                                          |
| Lista indexable: `/servicios` y `/servicios/rubro/:slug` (sin contenido o con menos de tres, `noindex` y fuera del sitemap) | `api/src/pages/services-directory.ts`                                                         | funcionando, con tests                                                                             |
| Destacados, apoyo voluntario y capa de pagos                                                                                | `api/src/boosts.ts`, `support.ts`, `payments.ts`, `payments-routes.ts`; `/admin` → Destacados | hechos; pagos apagados por defecto                                                                 |
| Eventos y métricas del dueño                                                                                                | `web/src/lib/events.ts`, `api/src/metrics.ts`, `web/src/components/service/MyServices.tsx`    | `service_search` y `service_view` salen del navegador; `service_contact` **no se emite** (ver 2.E) |

Verificado en producción el 2026-12-21 sin acceso al servidor (solo HTTP público):

- `GET https://jobs.wefaber.net/api/services` → `200` con `total: 0` (no hay servicios publicados).
- El bundle público (`/assets/main-Ca5sBDQK.js`) trae las pestañas `all`, `saved`, `market` (`grid-cols-3`) y no contiene `service_view` ni `service_search`: el flag está apagado.
- `GET /api/payments/boost` → `{"available":false}` y `GET /api/support` → `{"url":null}`: sin pasarela ni enlace de apoyo configurados.
- `GET /servicios/no-existe` → `404` (la ruta existe).

No verificable desde afuera (hace falta acceso al VPS): contenido de
`/srv/jobit/api/.env`, si `SUPPORT_URL` está definido, y si hay servicios en
`draft`/`pending`/`published` en la base. Para mirarlo:

```bash
sudo -u jobit sqlite3 /srv/jobit/data/jobit.db \
  "select status, count(*) from services group by status;"
```

## 2. Decisiones de Faku y qué bloquea cada una

### A. Encender la sección en producción

El código ya está; es una decisión de salida. El flag se lee al compilar
(`web/src/lib/features.ts`), y el workflow de deploy ahora toma la variable de
repositorio `VITE_SERVICES_ENABLED` y se la pasa al build.

1. En GitHub: `Settings → Secrets and variables → Actions → Variables → New repository variable`.
2. Nombre `VITE_SERVICES_ENABLED`, valor `true` (cualquier otro valor o ausente = apagado).
3. Volver a correr `Deploy` (`workflow_dispatch`) o esperar el próximo push a `main`.
4. Verificar con la sección 4.

En local: `VITE_SERVICES_ENABLED=true bun run build` o copiar
`web/.env.example` a `web/.env.local` con `VITE_SERVICES_ENABLED=true` y
`bun run dev`.

No hace falta tocar código ni el `.env` del servidor: el flag es del bundle
web, no de la API.

### B. Cobro en vivo del destacado (dLocal Go)

El proveedor está implementado, apagado por defecto y **sin ventas**. Bloqueado
por decisiones fiscales y de producto:

1. CFE (Comprobante Fiscal Electrónico, DGI) definido.
2. Formulario 5000 para persona física definido.
3. Precio por día (`BOOST_PRICE_PER_DAY_UYU`, entero en pesos).
4. Reescribir `web/terminos.html`: hoy dice que no se cobra por destacar.
5. Definir quién paga el destacado (depende de la decisión D).

Cuando estén las 5 condiciones, en `/srv/jobit/api/.env` (nunca en el repo):

```bash
DLOCALGO_API_KEY=...          # live
DLOCALGO_SECRET_KEY=...       # live
PAYMENTS_PUBLIC_URL=https://jobs.wefaber.net
BOOST_PRICE_PER_DAY_UYU=...
DLOCALGO_BASE_URL=https://api.dlocalgo.com   # sin esto, sandbox
```

y reiniciar `jobit-api`. `GET /api/payments/boost` tiene que pasar a
`{"available":true,...}`. El webhook es `POST /api/webhooks/dlocalgo` (público,
firma `HMAC-SHA256(apiKey + cuerpo crudo)`). Un reembolso marca la orden pero
no revoca el destacado: lo apaga el admin a mano.

### C. Correlación opt-in de #32

No implementada y **no se puede hacer sin las decisiones de política** que ya
estaban escritas en el issue: permiso separado de `shareStats`, apagado por
defecto, id pseudónimo con HMAC y sal rotativa, y si apagar el permiso borra
las filas correlacionadas o se declara que no se puede desincronizar hacia
atrás. El resto de #32 (eventos recortados sin usuario, `service_daily`,
métricas del dueño, corte del panel de Uso) está hecho. La redacción de
`web/privacidad.html` para esa correlación depende de esta decisión.

### D. Quién puede publicar servicios

Hoy: **cuenta de persona** (`users`), separada de las cuentas de empresa
(`companies`). `web/terminos.html` ya lo dice así ("cualquier persona con
cuenta puede publicar"). Si Faku decide que solo emprendimientos con cuenta de
empresa publiquen, hay que cambiarlo en código; lo que quedaría trabado:

- Quién paga un destacado (persona o empresa) y qué datos de facturación/CFE se piden.
- La pantalla del dueño para pedir o renovar destacados (hoy solo el admin los
  otorga a mano en `/admin` → Destacados; ver `web/src/admin/Boosts.tsx`).

### E. Canal de contacto de la ficha (bloqueante para abrir)

La ficha hoy **no tiene canal de contacto**: el modelo de servicio no guarda
teléfono, WhatsApp, correo ni enlace, `ServiceForm.tsx` no los pide y
`ServiceModal.tsx` muestra "JobIt no guarda datos de contacto de quien publica:
lo que haya para escribirle está en la ficha", pero no hay nada en la ficha
para escribirle. Por eso `service_contact` no se emite y el contador de
contactos del dueño siempre da 0. `terminos.html` dice que JobIt "muestra el
servicio y la forma de contactarlo", así que además hay que alinear el texto.

Decidir el canal antes de abrir: por ejemplo enlace o número público en el
servicio, o mensaje por JobIt (esto último sería dato personal nuevo y pide
revisión de Zero Data). Con canal definido, emitir `service_contact` (solo
servicio y rubro, sin texto libre) y destrabar las métricas de contacto.

## 3. Qué se cambió en este PR

- `.github/workflows/deploy.yml`: el paso `Build` recibe
  `VITE_SERVICES_ENABLED` desde la variable de repositorio. Ausente = apagado
  (el default no cambia nada). Antes no había forma soportada de pasarlo al
  build de producción.
- `docs/web.md`: pasos de producción y alcance real del flag.
- Este documento y su fila en `docs/README.md`.
- Fragmento de changelog interno (no sale en Novedades).

## 4. Checklist después de encender

1. En `https://jobs.wefaber.net` hay 4 pestañas (Ofertas, Servicios, Guardadas, Mercado) en escritorio y teléfono.
2. `/?view=services` muestra la lista y `/?service=<slug>` abre la ficha (y el botón atrás vuelve).
3. Crear cuenta de persona, publicar un servicio y verlo en `/admin` → Servicios como pendiente; aprobarlo y comprobar que aparece en la lista.
4. La ficha pública `/servicios/<slug>` responde 200 y el sitemap incluye la URL.
5. La ficha suma `service_view` y una búsqueda con filtros suma `service_search` (panel `/admin` → Uso, contadores de servicios).
6. Destacar a mano desde `/admin` → Destacados: sube en la lista y muestra la etiqueta de destacado.
7. `curl -sS https://jobs.wefaber.net/api/services` devuelve los servicios publicados.
