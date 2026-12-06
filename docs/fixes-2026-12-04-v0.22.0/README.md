# Correcciones 2026-12-04 · v0.22.0

Ficha `/empleo/<id>` rediseñada, accesibilidad y rendimiento de la portada
(PageSpeed mobile: Rendimiento 94, Accesibilidad 78, Prácticas 96).

Leyenda: `[ ]` pendiente · `[~]` parcial · `[x]` hecho y verificado.

## Ficha `/empleo/<id>`

- [x] Cabecera como el modal: título, empresa, lugar y fecha con íconos Lucide
- [x] Chips con el mismo estilo y orden que `JobChips`
- [x] Sueldo y cierre destacados (el cierre marca hoy, mañana y cerrada)
- [x] Descripción con formato: viñetas, títulos y pares "Etiqueta: valor"
- [x] Sección **Requisitos** aparte: caja con borde, ítems con tilde
- [x] Botón de postularse fijo abajo
- [x] Tokens de `DESIGN.md`, claro y oscuro con `prefers-color-scheme`
- [x] Verificado en 375 px y en escritorio, claro y oscuro
- [x] JSON-LD (`jobPostingLd`) y meta sin cambios (tests)

## Retención

- [x] Bloque "Seguí buscando en JobIt": búsqueda con `category` y `department`
- [x] Enlaces a `/puesto/`, `/rubro/` y `/departamento/` de la oferta
- [x] Hasta 4 ofertas parecidas desde el feed ya cargado (`similarJobs`)
- [~] La SPA solo lee `category`, `department`, `q`, `level`, etc.; no hay filtro
  por puesto exacto, así que "Buscar" usa rubro y departamento

## Accesibilidad

- [x] Páginas con `layout()`: contraste AA (verificado con script), enlaces
      subrayados, `<main id="main">` y enlace "Ir al contenido"
- [x] SPA: `<main>` presente (ya estaba en `App.tsx`)
- [x] SPA: tokens claros `muted`, `soft` y `faint` subidos a AA (antes 2,5:1, 3,8:1
      y 1,8:1 sobre `mist`); nuevo token `link` para texto de enlace (antes
      `text-brand`, 3:1)
- [x] Auditoría de contraste del tablero en 375 px, claro: 544 textos, 0 fallos
      (un falso positivo: la pastilla animada de la pestaña activa)
- [ ] Revisar el tema oscuro y alto contraste del tablero con la misma auditoría
- [ ] El Lighthouse de Accesibilidad sin `<main>` salió del 530 de Cloudflare;
      re-medir cuando el sitio responda

## Rendimiento de la portada

- [x] `build.target: 'es2022'` y sin polyfill de modulepreload
- [~] "JavaScript antiguo" (10 KiB): el build no trae helpers de transpilado ni
  polyfills (verificado en `dist`); el origen puede ser de terceros. Re-medir
- [ ] CSS bloqueante (~140 ms): es un solo archivo de 78 KB; inline del crítico
      queda para otra tarea
- [ ] Caché ineficiente (7 KiB): `/assets/` ya es `immutable` en
      `deploy/nginx.conf`; lo que queda sin caché larga son `logo.png`, `og.png`,
      `apple-touch-icon.png` y `site.webmanifest`. Se resuelve en `deploy/`, no se
      tocó
- [ ] Speed Index 6,2 s: no se reprodujo; depende de la red de la medición
