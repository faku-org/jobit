# web

React 19 + Vite + TailwindCSS v4. La interfaz pública (tablero, fichas,
perfil), el panel de empresa (`empresas.html`) y el panel de administración
(`admin.html`). Guardadas, descartes y preferencias viven en el navegador.

## Local

```bash
bun install                                  # desde la raíz
bun run dev                                  # raíz: API + web (proxy /api a :3000)
bun run --cwd web dev                        # solo la web en :5173
bun run build                                # raíz o web: build en web/dist
```

Sin API levantada la web abre pero el tablero no carga datos: las rutas
`/api`, `/empleo`, `/mercado` y demás las proxea Vite a la API.

## Variables de entorno

Ver [`.env.example`](.env.example): se leen al compilar (`VITE_*`), así que
cambiarlas exige reiniciar el dev o rehacer el build. Copiar a
`web/.env.local`.

## Tests y chequeos

```bash
bun run --cwd web test
bun run --cwd web typecheck
bun run changelog        # regenera el índice desde entries/*.ts (raíz)
```

## Más

- Estructura y entradas: [`docs/web.md`](../docs/web.md)
- Convenciones de interfaz: [`DESIGN.md`](../DESIGN.md)
- Textos e idiomas: [`docs/i18n.md`](../docs/i18n.md)
- Changelog de cada versión: [`docs/changelog.md`](../docs/changelog.md)
