# api

Bun + Elysia + SQLite. Sirve el tablero de ofertas, las cuentas, el panel de
empresa, el panel de administración y las páginas indexables. Buscar trabajo
no pide cuenta: el servidor guarda cuentas, empresas, postulaciones cifradas,
feedback y contadores anónimos por día (ver
[Privacidad](../Architecture.md#privacidad-zero-data-policy)).

## Local

```bash
bun install                                  # desde la raíz
cp api/.env.example api/.env                 # opcional: todo tiene default local
bun run --cwd api dev                        # API con hot reload en :3000
bun run --cwd api start                      # API sin hot reload
bun run dev                                  # raíz: API + web juntas
```

La clave de cifrado (`secret.key`, 32 bytes) se genera sola al arrancar si
falta y la base no tiene datos cifrados todavía; con datos cifrados, una
clave ausente o errónea impide arrancar. Detalle y respaldo:
[`docs/database.md`](../docs/database.md#respaldo).

## Variables de entorno

Ver [`.env.example`](.env.example), agrupado por área (servidor, archivos,
clave, panel, correo, pagos, IA, búsqueda). Sin `.env` la API corre igual
con defaults locales.

## Tests y chequeos

```bash
bun run --cwd api test        # bun test (src/*.test.ts)
bun run --cwd api typecheck
bun run --cwd api key:check   # verifica que la clave descifra lo existente
curl -fsS http://127.0.0.1:3000/health   # vivo
curl -fsS http://127.0.0.1:3000/ready    # base + clave listas (deploy)
```

## Más

- Endpoints y variables: [`docs/api.md`](../docs/api.md)
- Esquema y respaldo: [`docs/database.md`](../docs/database.md)
- Panel de empresa: [`docs/company-panel.md`](../docs/company-panel.md)
