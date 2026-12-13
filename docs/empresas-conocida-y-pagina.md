# Empresas: "Ya trabajaste acá" y `/empresas/<slug>` (#45)

Cierra los dos criterios que quedaban abiertos de la issue #45 (el filtro por
experiencia, el filtro por rubro y el stand ya estaban en `develop`, #46).

## "Ya trabajaste acá"

Una marca en la tarjeta (`JobCard`) y en la ficha (`JobModal`) cuando la oferta es
de una empresa que la persona cargó con "¿Trabajaste acá?" en el stand. **No
filtra**: el filtro "De mi experiencia" sigue siendo el que filtra.

- Matching: `isWorkedAt(company, slugs)` en `web/src/lib/employers.ts`. Normaliza el
  nombre de la oferta con el mismo `employerSlug` que usa el stand al guardar en
  `prefs.companies`, así "ACME S.A." y "acme s a" son la misma. No hay segunda
  normalización.
- UI: `WorkedBadge` (ícono + texto "Ya trabajaste acá", no depende del color). Va
  en la fila de empresa y ubicación, que ya hace `flex-wrap`: a 375 px baja de
  línea sin desbordar.
- Zero Data: `prefs.companies` vive en el navegador y la marca se calcula ahí. La
  API no recibe ni devuelve nada nuevo; no se sabe qué empresas cargó nadie.

## `/empresas/<slug>`

Página HTML servida por la API (`api/src/employer-page.ts`, ruta en `site.ts`),
igual que `/puesto/` o `/servicios/`.

- Sale de las mismas ofertas que el stand (`employerProfile` + `employerJobs`, que
  usa el mismo agrupado, así el conteo y el listado no se desfasan).
- Contenido: cantidad de ofertas, tabla resumen (departamentos, modalidad, sueldo
  mensual mediano si hay al menos 5 avisos con sueldo, como en el stand), puestos
  más buscados, y las 50 ofertas más recientes con enlace a su ficha. CTA a la app
  filtrada (`/?company=<slug>`).
- SEO: canonical, Open Graph, y JSON-LD `Organization` con `name` y, solo si la
  empresa tiene cuenta aprobada con sitio web, `url`. No se inventa nada más
  (logo, dirección, empleados). El tablero tiene ofertas de terceros, así que no se
  marca `JobPosting` acá.
- Empresa que no existe o sin ofertas: 404 con la página de "No encontramos eso".
- Sitemap: se agregan las empresas con **2 o más ofertas** (`MIN_SITEMAP_OFFERS`).
  Con una sola, la página repite la ficha de esa oferta; la dirección sigue
  respondiendo pero no se anuncia.
- Infra: en `deploy/nginx.conf`, `= /empresas` y el prefijo `/empresas/`
  van a la API (singular `/empresa/` también, para el 301 de abajo) y
  `"/empresa/"` + `"/empresas"` en la lista `PROXY` de `web/vite.config.ts`.
- La dirección vieja en singular, `/empresa/<slug>`, redirige **301** a
  `/empresas/<slug>` conservando la query (la contesta la API en `site.ts`).
  El canonical, el sitemap y los enlaces de la app usan la plural.
- El directorio de empresas vive en `/empresas` (v0.75.0, #186), servido por
  la API: misma regla de publicidad que esta página (estar en el tablero con
  ofertas), sin cuentas pendientes/suspendidas/desactivadas; la aprobada
  suma su logo. Busca con `?q=`, ordena con `?orden=nombre|ofertas` y pagina
  de a 50 (`?pagina=`). `api/src/employer-directory.ts`.
- La tarjeta del directorio (v0.78.0) es un solo enlace a la ficha, sobre
  superficie de token con vidrio: la marca entra solo en dos lugares — el
  recuadro inserto de arriba (imagen del banner, o lavado decorativo del
  `brand_color`, o el azul de JobIt) y el cuadrado del logo solapado abajo a
  la izquierda (sin logo, la inicial en tinta JobIt) — y abajo nombre, bajada
  o rubro · departamento, chip de tamaño y chip principal. Ese chip muestra los
  destacados (`highlights`, hasta 3) si la empresa los cargó, o las ofertas
  abiertas; con destacados, las ofertas igual se ven en una línea secundaria.
  Las empresas sin cuenta (la mayoría, del scraper) usan la inicial sobre el
  cuadrado y el recuadro en azul JobIt. Ningún texto va sobre colores de
  marca (regla «marca invitada» en `DESIGN.md`). Arriba de la grilla, el panel «Destacadas» muestra hasta 4 con
  cuenta aprobada, sitio verificado y ofertas abiertas, por cantidad de
  ofertas; sin candidatas el panel no aparece (siguen en la grilla). La
  bajada, el tamaño y los destacados también salen en el resumen de esta
  página cuando la cuenta los cargó. Campos y validación en
  `docs/company-panel.md` («Bajada, tamaño, color y destacados»).
- El panel con sesión de esa empresa vive en `/empresas/<slug>/admin`
  (v0.75.0, #186), el mismo bundle que el ingreso en `/empresas/entrar`: en
  nginx lo sirven `= /empresas/entrar` y un regex
  `~ ^/empresas/[^/]+/admin/?$` (sin `^~` en el prefijo `/empresas/`, o el
  regex nunca se evaluaría), y en desarrollo el plugin de rutas de Vite.
  Detalle de direcciones y redirecciones en `docs/company-panel.md`.
- En la página pública queda marcado, después de las ofertas, el lugar de
  una futura sección «Publicaciones» de la empresa (un comentario en el
  HTML de `employerPageHtml`, sin texto visible).
- Desde la app: el stand (`EmployerModal`) enlaza a la página pública.

### Arreglo de paso

`layout()` serializaba el JSON-LD con `JSON.stringify` a secas. Con nombres de
empresa scrapeados, un `</script>` en el nombre cerraba el bloque. Ahora se escapa
`<` como `<`.

## No hecho

- Aviso "¿Ya trabajaste en X?" al agregar una empresa al CV/perfil: hoy no existe
  ningún flujo que agregue empresas desde el CV (`CvImport` no lee empresas), solo
  el botón del stand. Hacerlo requiere extraer empresas del PDF; queda como
  seguimiento si se quiere.

## Tests

- `api/src/employer-page.test.ts`: la página (canonical, Organization, resumen,
  sueldo con/sin datos), sitio solo con cuenta aprobada, 404, sitemap y mínimo,
  escape de `</script>`.
- `api/src/employer-directory.test.ts`: el directorio (filtro por estado de la
  cuenta, búsqueda, orden, paginación, escape), el 301 singular→plural y el
  302 de los enlaces viejos de ingreso a `/empresas/entrar`.
- `web/src/lib/employers.test.ts`: matching por slug normalizado y casos borde.
