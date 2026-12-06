# Correcciones 2026-12-04 · v0.27.0

Lote de Faku tras instalar JobIt como app web en iPhone (Safari). Issues
#120 a #132. Este PR cubre la primera tanda; el resto queda en su issue.

Leyenda: `[ ]` pendiente · `[~]` parcial · `[x]` hecho y verificado.

## PWA en iPhone (#120)

- [x] `viewport-fit=cover` en todos los HTML: los `env(safe-area-inset-*)` ya
      usados pasan a valer algo. Barra superior y `<main>` con
      `safe-area-inset-top` (status bar `black-translucent`)
- [~] Pill del pie concéntrico con el borde del iPhone (`float-pill`,
  `float-pill-action`: el radio crece con el inset; sin inset, igual que
  antes). Verificado solo por el CSS compilado: falta probar en un iPhone
- [~] Íconos para Apple: `apple-touch-icon` opaco de 180 px, metas
  `apple-mobile-web-app-*`, íconos maskable con zona segura en el manifest,
  `theme_color` coherente. Generados con `bun run --cwd web icons`
  (`web/scripts/icons.ts`, sharp). Falta verlos en el springboard

## Onboarding (#121, #122, #123, #126)

- [x] El idioma del onboarding (curso `ingles-*`) aparece en Datos → Idiomas
      con su nivel (#121). `lib/languages.ts`; migración única al leer.
      Verificado por el estado guardado y tests, no mirando Datos
- [x] Sin zoom al tocar campos en iOS: 16 px en pantallas táctiles (#121). Verificado
      con emulación táctil (16 px computados), no en iPhone
- [x] Paso de perfil opcional: nombre, ubicación, idiomas, puesto (#122)
- [x] Test de autoconocimiento ofrecido en el onboarding (#123)
- [ ] Importar un resultado externo (BuscoJobs) — #123, depende del formato
- [x] Rubros detectados por la experiencia, primero y marcados (#126)
- [x] Ubicaciones ordenadas por la del perfil y vecinas (#126)

## Perfil

- [x] Redes: detectar la red por dominio; botones por red que piden solo el
      usuario (#124). Verificado en navegador a 375 px. lucide no trae
      íconos de marca: los chips van con texto
- [ ] Ofrecer leer los sitios enlazados para completar el perfil — #125, PR propio

## Agentes

- [~] MCP: botones "Agregar a Cursor", "Agregar a VS Code", instrucciones de
  conector para Claude y copiar URL (#130). Tests de los enlaces; falta
  verlos en navegador y probar el enlace de Cursor contra su doc

## Fuera de este PR (PR propio cada uno)

- [ ] Herramienta de sueldo líquido y comparador de ofertas (#127, con #115)
- [ ] Fuentes por API: Treg y otras con clave del usuario (#128)
- [ ] Sincronizar dispositivos con QR o código, opción en el onboarding (#129)
- [ ] Privacidad granular y modo ZDR (#131)
- [ ] Revisión de Términos, Cookies y Privacidad (#132), después de #131 y #129
      para que describa lo que existe
