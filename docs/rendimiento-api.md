# Rendimiento de la API

Qué tan rápido responde cada ruta pública de la API y cuánto puede tardar
antes de que el benchmark la marque como regresión. El script vive en
[`api/scripts/bench.ts`](../api/scripts/bench.ts) y los presupuestos están en
un solo lugar: la constante `BUDGETS` de ese archivo.

## Cómo correrlo

```bash
bun run bench                    # tabla compacta, feed real si existe
bun run bench -- --json          # mismo resultado en JSON
bun run bench -- --iterations 50 --warmup 10
bun run bench -- --budget-scale 1.5   # multiplica todos los límites
bun run bench -- --feed /ruta/jobs.json
bun run --cwd api bench          # equivalente desde api/
```

- Corre en el mismo proceso: importa la app de Elysia y llama a
  `app.handle(new Request(...))`. No abre puertos ni pasa por nginx.
- Usa `worker/output/jobs.json` si existe (el tablero real). Si no, arma un
  fixture sintético de 900 ofertas en el directorio temporal y lo avisa en la
  primera línea y en `feed.source` del JSON.
- La base es siempre `:memory:` y limpia el limitador de tasa entre pedidos:
  no toca SQLite, ni los archivos de uso, ni mide el 429.
- Por defecto hace 5 pedidos de calentamiento y 20 secuenciales por ruta, y
  reporta p50, p95 y máximo. Falla (código de salida 1) si el p95 supera el
  límite de la ruta o si el estado HTTP no es el esperado.
- Los slugs e ids representativos salen del propio sitemap y de
  `/api/jobs?limit=1` en cada corrida: no hay datos fijos que se venzan.

## Presupuestos (p95)

| Clase     | Límite | Rutas                                                                                                        |
| --------- | ------ | ------------------------------------------------------------------------------------------------------------ |
| `quick`   | 50 ms  | 404, 410, redirecciones, `/pages.css` y `/servicios/:slug` cuando no hay servicios publicados                |
| `html`    | 150 ms | Páginas HTML: ofertas, rubros, departamentos, puestos, empresas, guías, entrevistas, recursos, páginas fijas |
| `heavy`   | 300 ms | `/empresas`, `/sitemap.xml`                                                                                  |
| `mercado` | 800 ms | `/mercado`, `/api/market`, `/api/market.csv`, `/api/market.xlsx`                                             |
| `api`     | 150 ms | Salud y API pública de lectura en JSON, texto o descarga directa                                             |

`mercado` tiene un límite propio y más alto a propósito: las cuatro rutas
arman el informe completo con `buildMarketReport`, que con el feed real de
~4.500 ofertas mide ~480–540 ms de p95 (máximo ~570 ms) en la máquina de
desarrollo porque recorre todas las descripciones con `skillsOf`. El límite de
800 ms marca solo regresiones sobre esa base medida; bajar ese costo (o
sacarlo del event loop) es trabajo aparte.

### Punto de referencia medido (21/12/2026)

Máquina de desarrollo, feed local de 4.568 ofertas y 945 empresas, 5 de
calentamiento y 20 muestras:

- `GET /empresas`: 2.106 ms antes (agrupaba todo el tablero una vez por
  empresa, O(n²)) → 4,5 ms de p50 y 5,1 ms de p95 después.
- `GET /empresas/:slug`: ~8 ms → ~5 ms (un solo agrupado para ficha y
  ofertas en vez de dos).
- `/sitemap.xml` ~28–32 ms; `/empleo/:id` y `/puesto/:slug` ~22–27 ms; el
  resto de las rutas HTML y de API por debajo de 10 ms. Lo más pesado queda
  en las cuatro rutas de mercado (~480–540 ms de p95).

## Qué cubre

Una fila por patrón de ruta:

- **Páginas HTML**: `/emprender`, `/emprender/:slug`, `/servicios`, `/empleo/:id`, `/rubro/:slug`, `/departamento/:slug`,
  `/puesto/:slug`, `/empresas/:slug`, `/publicar`, `/design`, `/press`,
  `/investors`, `/contacto`, `/que-es-jobit`, `/precios`,
  `/donde-buscar-trabajo-en-uruguay`, `/comparativas`,
  `/comparativas/:slug`, las cinco guías (`/trabajo-sin-experiencia`,
  `/primer-empleo`, `/trabajo-para-estudiantes`, `/trabajo-part-time`,
  `/llamados-publicos`), `/entrevista/:slug`, `/entrevista/:slug/:role`,
  `/recursos`, `/recursos/:slug`, `/servicios/:slug`, `/pages.css`.
- **Pesadas**: `/empresas`, `/mercado`, `/sitemap.xml`.
- **Errores y redirecciones**: `/pricing` (301), `/empresa/:slug` (301),
  `/empresas?recuperar=…` (302), `/empleo/:id` vencida (410),
  `/empresas/entrar` (404), ruta inexistente (404).
- **API de lectura**: `/health`, `/ready`, `/api/jobs`, `/api/jobs/:id`,
  `/api/jobs/map`, `/api/jobs.txt`, `/api/search`, `/api/offers/:id/similar`,
  `/api/cli`, `/api/meta`, `/api/empresas`, `/api/empresas/:slug`,
  `/api/content`, `/api/market`, `/api/market/history`, `/api/market.csv`,
  `/api/market.xlsx`, `/api/selftest/duration`.

No se miden los `POST` (`/api/stats`, `/api/events`) porque escriben y no son
lecturas del tablero, ni las rutas de panel, admin o cuenta que exigen sesión.

## Cómo agregar una ruta

1. Agregá una entrada al arreglo `routes` de `api/scripts/bench.ts` con su
   patrón visible, la ruta concreta, la clase de presupuesto (`BUDGETS`) y los
   estados HTTP aceptados.
2. Si necesita un parámetro que sale de los datos, derivalo del sitemap o de
   `/api/jobs` en la parte de descubrimiento, nunca lo escribas fijo.
3. Si la ruta no encaja en ninguna clase, agregá una clase nueva en `BUDGETS`
   con el motivo medido en el comentario.
4. Corré `bun run bench` con el feed real y anotá los números acá.
