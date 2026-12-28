# JobIt — instrucciones para agentes

JobIt es un buscador de ofertas de trabajo de Uruguay, pensado para el primer empleo. Buscar, filtrar, guardar y descartar funciona sin cuenta y vive en el navegador. El servidor guarda empresas y ofertas propias, cuentas (las que publican y las de usuario, que son opcionales), postulaciones y servicios; el detalle está en "Almacenamiento" de `Architecture.md`. Producto principal de WeFaber.

Extiende los estándares de la casa: `~/.claude/standards/DESIGN.md` y `~/.claude/standards/ARCHITECTURE.md`. Este archivo solo agrega lo específico de JobIt.

## Leer antes de trabajar

| Si vas a tocar…            | Leé primero                                                                                                |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Cualquier cosa             | [docs/README.md](docs/README.md) (índice), [Architecture.md](Architecture.md)                              |
| Interfaz, pantallas, copy  | [DESIGN.md](DESIGN.md), luego `~/.claude/standards/DESIGN.md`                                              |
| Servidor, datos, deploy    | [Architecture.md](Architecture.md), [docs/deploy.md](docs/deploy.md), [deploy/README.md](deploy/README.md) |
| Base de datos, migraciones | [docs/database.md](docs/database.md)                                                                       |
| API                        | [docs/api.md](docs/api.md)                                                                                 |
| Panel de empresa, métricas | [docs/company-panel.md](docs/company-panel.md), [docs/metricas-empresa.md](docs/metricas-empresa.md)       |
| Scrapers, agenda, egress   | [docs/worker.md](docs/worker.md)                                                                           |
| Perfil, recomendador       | [docs/perfil.md](docs/perfil.md), [docs/recomendador.md](docs/recomendador.md)                             |
| Textos / idiomas           | [docs/i18n.md](docs/i18n.md)                                                                               |
| Prioridades y pendientes   | [docs/roadmap.md](docs/roadmap.md), [docs/plan-implementacion.md](docs/plan-implementacion.md)             |

## Stack y comandos

Bun (nunca npm/npx/yarn/pnpm) · TypeScript `strict` · React 19 + Vite + TailwindCSS v4 (`web/`) · Elysia sobre Bun (`api/`) · SQLite (`api/`, `data/jobit.db`) · scrapers (`worker/`) · servidor MCP (`mcp/`) · oxlint · oxfmt · RuneIcons (`runeicons-react`, vía `web/src/lib/icons.tsx`) como único set de íconos.

```bash
bun install
bun run dev          # api + web (el worker va aparte: bun run scrape)
bun run check        # typecheck + lint + format:check + test — debe pasar antes de cada commit
bun run build        # web
bun run format       # oxfmt
```

La API corre con `bun run --cwd api start`.

## Reglas

- **Zero Data Policy.** Buscar trabajo no pide cuenta ni deja nada en el servidor. Nada de IP, user agent ni historial de inicios. El uso va sin identificador, con el día y nunca la hora, recortado contra vocabularios. Ver "Privacidad" en `Architecture.md`.
- **Tres identidades que no se cruzan** (`jobit_admin`, `jobit_session`, `jobit_company`), cada una con su cookie y su tabla. No mezclar rutas ni sesiones.
- **Tokens de sesión**: solo se guarda el sha256. Cookies `HttpOnly`; `Secure` salvo en desarrollo.
- **2FA obligatorio para empresas**. La clave de cifrado vive en `JOBIT_SECRET_KEY_FILE` (default: `secret.key` junto a la base): al arrancar se genera sola solo si falta y la base no tiene datos cifrados; con ciphertext existente y clave ausente o errónea, la API no arranca. Verificar con `bun run --cwd api key:check` y `/ready` (`api/src/secret-key.ts`).
- **Decisiones cerradas** (no revertir sin una ADR): Better Auth descartado, email opcional en cuentas de usuario, verificación de dominio por DNS TXT, panel de empresa como bundle propio. Ver "Decisiones que conviene no revertir" en `Architecture.md`.
- **Lo que edita la app va a SQLite**, no a `worker/output/jobs.json` (se reescribe entero y no tiene transacciones).
- **Migraciones**: tabla nueva en el esquema; columna agregada a una tabla existente también en `migrate()` (ver `docs/database.md`). Nunca editar una migración ya aplicada.
- **Secciones y guardado**: ninguna pantalla con scroll largo; más de un tema → secciones con menú a la izquierda como Configuración. Todo se guarda solo, sin botón "Guardar". Ver `DESIGN.md`.
- **UI**: tokens de `DESIGN.md`, sin colores ad hoc. Solo RuneIcons, importados de `web/src/lib/icons.tsx`. Todo texto nuevo pasa por el diccionario (`useT`, `docs/i18n.md`), no literales en componentes. Pasar el "Checklist antes de dar una pantalla por terminada" de `DESIGN.md`.
- **Docs al día**: si el comportamiento cambia, se actualiza el doc en el mismo PR.
- **Secretos**: nunca en el repo ni en logs. Los del servidor viven en `/srv/jobit/data/` y `/srv/jobit/api/.env`.
- **Nombre**: la marca es WeFaber. No agregar referencias a la marca anterior.

## Entrega

- Ramas: `develop` es la rama base y de integración; `main` es producción. Rama → commit → PR contra `develop` → revisión de Faku → merge. Nada llega a `main` sin revisar.
- Un push a `main` dispara `.github/workflows/deploy.yml` en el runner self-hosted. Nunca desplegar a mano. Verificar el deploy con la página real y `/ready`, no con el estado del workflow.
- Commits: `<tipo>(<alcance>): <mensaje> [v<versión>]`, la versión sale de `package.json`. Identidad: `user.name "Faku"`, `user.email "hola@facupresa.com"`, trailer `Co-authored-by: Ether <ether@wefaber.net>`.
- Antes de commitear: `bun run check` en verde, la rama al día con `origin/develop` y la versión de `package.json` no tomada por otro PR abierto.
- Cada PR agrega su entrada al changelog: un fragmento nuevo en `web/src/lib/changelog/unreleased/<slug>.ts`, sin versión ni fecha (`bun run changelog:new` lo crea), con el texto adentro en es, en y pt y `audience` obligatorio (`'public'` si lo nota quien busca o publica, `'internal'` si es solo ops/dev/docs/admin: no sale en Novedades, ni en el punto de novedades, ni en el bundle público; sí en el repo y en la pestaña Changelog de `/admin`, con la marca «Interno»; las notas «Interno:» de una entrada pública no se muestran en público), y `bun run changelog` para regenerar los índices (el completo y el público, que es el que importa la app), que no se versionan. No se toca `package.json`: al cerrar la tanda, `bun run release` calcula la versión y mueve los fragmentos a `entries/<versión>--<slug>.ts`, en un PR a `develop` antes de promover a `main`. El check falla si falta. Ver `docs/changelog.md`.
- Textos de la interfaz: cada zona nueva va al lado de las de su grupo en `web/src/lib/locales/*.ts`, nunca al final del archivo; lo que es de una versión va en su entrada del changelog, no en el diccionario.
- Lotes de correcciones: `docs/fixes-<AAAA-MM-DD>-v<versión>/README.md`, con checkbox por ítem; se tilda solo lo verificado.
- Ramas paralelas: una rama en la carpeta principal o un worktree dentro de `.claude/worktrees/`. Nunca carpetas hermanas.

## Skills del proyecto

Viven en `.claude/skills/` (hoy: `swiss-apple-motion`). Ninguna debe ser global.
