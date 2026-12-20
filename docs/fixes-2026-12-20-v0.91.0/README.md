# Fixes 2026-12-20 · v0.91.0

Ofertas directas (`/empleo/:id`, issue
[#280](https://github.com/faku-org/jobit/issues/280)) y sección de desarrollo
para ver y probar esos links ([#281](https://github.com/faku-org/jobit/issues/281)).
Se tilda solo lo verificado con tests o en el navegador. `bun run check` en verde
(api 1534, web 1026, worker 273, mcp 12; 0 fail) y `bun run --cwd web build` OK.
Recorrido en Edge headless por CDP sobre API + Vite de desarrollo
(1280×900 escritorio, 390×844 teléfono).

## Oferta directa

- [x] **1. Íconos y texto desalineados en la isla.** Causa: `api/src/pages/css/brand.css`
      definía un `.grid` global sin capa (`margin: 1rem 0 0`) que le ganaba a la utilidad
      `.grid` de Tailwind; además las reglas de elemento de la ficha (`p`, `h3`, `a`,
      listas) pisaban a las utilidades de la isla y faltaba el reset de `preflight`
      (el `ul` tomaba 40 px de padding y los SVG quedaban inline cayendo a la línea
      base). Ahora la página de marca usa `.brand-grid`, `web/src/islands/job.css`
      importa las utilidades sin capa y agrega un reset mínimo acotado a `#job-fit`,
      `.place-map` y `.place-commute` ([#280](https://github.com/faku-org/jobit/issues/280)).
      Verificado en escritorio y teléfono: los círculos de íconos quedan centrados y el
      texto alineado a la misma línea; `api/src/pages/job-visual.test.ts` cubre el CSS.
- [x] **2. Aura plana (solo un borde fino).** Causa: `web/src/theme.css` usaba
      `html:has([aria-modal='true'])` y el header SSR trae la hoja móvil con
      `aria-modal="true" ... hidden`, así que se tomaba como diálogo abierto y ocultaba
      `::before` y `.aura-glass` del aura. Los selectores ahora piden `:not([hidden])`
      ([#280](https://github.com/faku-org/jobit/issues/280)). Verificado en navegador:
      `.aura` monta con contenido y halo/glass visibles en escritorio y teléfono;
      `job-visual.test.ts` y `job-display.test.ts` lo cubren.
- [x] **3. Signos `????` y `??` sin sentido.** Causa: emojis perdidos de las fuentes
      (BuscoJobs) que llegaban como corridas de `?`. `worker/src/description-text.ts`
      agrega `cleanLostSymbols()` y se aplica en `normalizeDescription`, `plainText` y en
      la meta/JSON-LD de `api/src/pages/job.ts`
      ([#280](https://github.com/faku-org/jobit/issues/280)). Verificado en la ficha:
      la descripción arranca en «Capacitación permanente» y los ítems «Con experiencia en
      ventas…»; tests en `description-text.test.ts`, `normalize.test.ts` y
      `job-display.test.ts`.
- [x] **4. Botones «Buscar en JobIt» y «Abrir esta oferta en JobIt» desalineados.**
      `.keep .btn` ahora lleva `vertical-align: top` en `api/src/pages/css/job.css`
      ([#280](https://github.com/faku-org/jobit/issues/280)). Verificado en navegador:
      los dos botones comparten la misma línea superior.
- [x] **5. Flechas de texto en los chips de «Seguí buscando en JobIt».** Se agregó el
      ícono `chevronRight` en `api/src/pages/icons.ts` y los chips de
      `keepSearching()` en `api/src/pages/job.ts` lo usan como SVG en vez de `→`
      ([#280](https://github.com/faku-org/jobit/issues/280)). Verificado en navegador;
      `job-display.test.ts` chequea el path del chevron.
- [x] **6. Empresa en minúscula («crapsa uruguay»).** Nuevo
      `worker/src/company.ts` (`companyDisplayName`, exportado como
      `@jobit/worker/company`) capitaliza nombres todo en minúscula al normalizar
      (`worker/src/normalize.ts`, `toJob`) y al mostrarlos en la API (`job.ts`,
      `listing.ts`) ([#280](https://github.com/faku-org/jobit/issues/280)). Verificado:
      título y ficha muestran «Crapsa Uruguay»; tests en `company.test.ts`,
      `normalize.test.ts` y `job-display.test.ts`.

## Desarrollo

- [x] **7. Ver la oferta directa y su isla en desarrollo.** `api/src/island.ts`
      acepta `ISLAND_SRC` validado (`/src/islands/job.ts` o `/assets/<nombre>.js`) y lo
      prioriza sobre el manifest; `scripts/dev.ts` le pasa `/src/islands/job.ts` a la
      API; cuando la isla viene de `/src/` la ficha agrega el preámbulo de React Refresh
      (`DEV_REFRESH_PREAMBLE` en `api/src/pages/job.ts`) para que `@vitejs/plugin-react`
      monte sin el `index.html` del tablero
      ([#281](https://github.com/faku-org/jobit/issues/281)). Variable documentada en
      `api/.env.example` y `docs/paginas-indexables.md`. Verificado con API + Vite de
      desarrollo: `/empleo/66f3f46c1b3f` sirve `/src/islands/job.ts`, monta `#job-fit`
      con el aura y el contenido de recomendación; tests en `api/src/island.test.ts` y
      `api/src/pages/job-display.test.ts`.
- [x] **8. Sección «Páginas» con los links directos (solo dev).**
      `web/src/components/dev/DirectLinksOverlay.tsx` (detrás de `import.meta.env.DEV`
      en `web/src/main.tsx`, fuera del bundle de producción) muestra una píldora abajo a
      la izquierda que abre un panel con los grupos «Ficha de oferta directa»
      (`/empleo/:id` con el primer id de `/api/jobs?limit=1` o el de ejemplo),
      «Listados» (puesto, rubro, departamento, Mercado, Empresas) y «Páginas de marca»;
      los links abren en otra pestaña y es accesible por teclado y Escape
      ([#281](https://github.com/faku-org/jobit/issues/281)). Verificado en navegador:
      panel con 11 links, el primero `/empleo/0c1224421c26` con `target="_blank"`; el
      build no contiene el overlay; tests en `web/src/lib/directLinks.test.ts` y
      `web/src/components/dev/DirectLinksOverlay.test.tsx`. Documentado en
      `docs/web.md`.

## Changelog

- [x] Entrada `web/src/lib/changelog/unreleased/ofertas-directas-arreglos.ts`
      (pública, `issues: [280, 281]`), índice regenerado con `bun run changelog`.
