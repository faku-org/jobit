# Anotaciones 2026-12-16 · v0.90.0

Lote de 12 notas marcadas en el navegador con la herramienta de anotaciones
(issues [#261](https://github.com/faku-org/jobit/issues/261) a
[#272](https://github.com/faku-org/jobit/issues/272)). Se tilda solo lo
verificado con tests o en el navegador; el recorrido visual se hizo en Chromium
con Playwright sobre el servidor de desarrollo (escritorio 1440×900 y teléfono
390×844). `typecheck`, `lint`, `format:check`, `test` (api 1513, web 1012, worker 259,
mcp 12) y `build` en verde.

## Diseño

- [x] Aura: en reposo cubre todos los bordes (anillo de 360°) y al activarse
      gira como cometa desmarcando el resto; en táctil se activa sola
      (anotación 1, [#261](https://github.com/faku-org/jobit/issues/261)). Anillo
      `--aura-ring` y cometa `--aura-comet` en `theme.css`; verificado en
      escritorio (reposo quieto y hover girando) y en teléfono (`(hover: none)`).
- [x] Chip de la oferta («Medio horario» y demás): borde parejo, sin peso
      extra abajo (anotación 2, [#262](https://github.com/faku-org/jobit/issues/262)).
      `ring-1` pasa a `outline-1 -outline-offset-1`; verificado abierto en la ficha
      (outline 1 px parejo, sin `box-shadow`).
- [x] «Esta app» pasa a su propia categoría en Configuración
      (anotación 9, [#269](https://github.com/faku-org/jobit/issues/269)). Grupo
      `esta-app`, índice con 5 grupos y tests de `settings-groups`; verificado en
      navegador.
- [x] Redes con iconos reales de las marcas y favicon en los enlaces propios
      (anotación 11, [#271](https://github.com/faku-org/jobit/issues/271)). Marcas
      locales en `brandIcons.tsx` y `SiteFavicon`; verificado en navegador (marcas
      en la lista y botones, favicon real en un sitio con `/favicon.ico`).

## Bugs

- [x] Icono gigante en Configuración → Qué buscás y en Mercado (anotación 4,
      [#264](https://github.com/faku-org/jobit/issues/264)). En Configuración
      los iconos ya medían 12–16 px en la base; en Mercado el `Sparkles` del pie
      de fuentes pasaba de `inline` a `inline-block` (medía 728 px) y ahora
      mide 12 px. Verificado en navegador en ambas vistas.
- [x] «Pausar y seguir después» del test vuelve a la sección anterior en vez
      de mandar a ofertas (anotación 8,
      [#268](https://github.com/faku-org/jobit/issues/268)). Verificado en
      navegador: desde Configuración → Autoconocimiento, pausar vuelve a
      `?view=settings#autoconocimiento` con esa tarjeta activa.

## Mejoras

- [x] El submenú de Configuración marca la sección actual según el scroll
      (anotación 3, [#263](https://github.com/faku-org/jobit/issues/263)).
      `activeSectionAt` usa la línea de anclaje real de cada tarjeta
      (`scroll-padding` + `scroll-margin`), así al entrar por un enlace del índice
      queda marcada la tarjeta destino y no la anterior; tests en
      `settings-groups.test.ts` y verificado clickeando enlaces del índice en
      navegador.
- [x] El onboarding se puede volver a ver en cualquier momento sin borrar
      datos (anotación 12, parte 1,
      [#272](https://github.com/faku-org/jobit/issues/272)). Botón en Privacidad,
      render cubierto por test; verificado en navegador: al pulsarlo aparece la
      bienvenida del recorrido sin tocar los datos.
- [x] Bloqueo de sitios maliciosos o pornográficos al cargar enlaces
      (anotación 11, [#271](https://github.com/faku-org/jobit/issues/271)).
      `isBlockedLink` en `links.ts`, aplicado en `LinksField` y en `linkRead`, con
      tests de `links` y `linkRead`; verificado en navegador: `pornhub.com/ana`
      muestra «Ese sitio no se puede cargar como enlace por seguridad.»

## Herramienta de anotaciones

- [x] Tool rehecha como componentes React editables bajo
      `web/src/components/dev/annotate/`, con tokens, tipografía, sombras e
      íconos de JobIt y montaje solo en desarrollo; mantiene la key
      `wefaber:annotate:v1` y el formato de export. Suma edición de tipo y
      nota. Verificado en build: no aparece en `dist`.

## Pendientes de producto (largo plazo)

- [ ] Treg: clave por defecto con cupo para todos los usuarios, atada a planes
      premium (anotación 5,
      [#265](https://github.com/faku-org/jobit/issues/265))
- [ ] Fuentes: proveedores faltantes y preparación para modo internacional
      (anotación 6,
      [#266](https://github.com/faku-org/jobit/issues/266))
- [ ] Test: separar en secciones (Personal, Trabajo, etc.), poder elegir cuál
      hacer y aclarar que completar más suma (anotación 7,
      [#267](https://github.com/faku-org/jobit/issues/267))
- [ ] Ctrl+K: búsqueda semántica global de ofertas con embeddings, con Ether
      como asistente para planes premium (anotación 10,
      [#270](https://github.com/faku-org/jobit/issues/270))
- [ ] Onboarding v2: Ether acompaña el recorrido y comenta (anotación 12,
      parte 2, [#272](https://github.com/faku-org/jobit/issues/272))
