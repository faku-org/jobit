# Descubrimiento de páginas de empleo (Exa)

Los portales que scrapeamos no listan lo que las empresas publican solo en su
propio sitio ("Trabajá con nosotros"). Este paso las **descubre** con la API de
búsqueda de Exa. Solo encuentra páginas: scrapearlas es un paso posterior. No
está enganchado al deploy ni a ninguna agenda; se corre a mano.

## Correrlo

```bash
$env:EXA_API_KEY = "..."          # PowerShell; nunca va al repo
bun run --cwd worker discover:careers
bun run --cwd worker discover:careers --max-searches 15 --max-usd 0.5
```

| Variable / flag                       | Default                     | Qué hace                                            |
| ------------------------------------- | --------------------------- | --------------------------------------------------- |
| `EXA_API_KEY`                         | obligatoria                 | Clave de Exa (header `x-api-key`).                  |
| `--max-searches` / `EXA_MAX_SEARCHES` | `120`                       | Tope duro de búsquedas por corrida.                 |
| `--max-usd` / `EXA_MAX_USD`           | `1`                         | Corta cuando el `costDollars` acumulado lo alcanza. |
| `--out`                               | `output/careers-pages.json` | Archivo de salida (relativo a `worker/`).           |

## Cómo funciona

- Una búsqueda por combinación rubro × departamento (12 × 9 = 108 posibles),
  recorridas en diagonal para que un tope chico igual cubra rubros y
  departamentos distintos. Cada búsqueda cuesta ~US$0,007; 120 ≈ US$0,84.
- Request: `query` + `contents.highlights` + `objective` + `userLocation: {country: "UY"}`.
  El `objective` pide la página propia de la empresa y excluye portales.
- Se normaliza por dominio registrable (`www.rrhh.anda.com.uy` → `anda.com.uy`) y
  se descartan portales, agregadores y redes
  ([`blocklist.ts`](../worker/src/discovery/blocklist.ts); agregar ahí lo que se cuele)
  y los dominios con ccTLD de otro país (`.cl`, `.es`, `.ar`...), salvo los de
  `FOREIGN_ALLOWLIST`.
- Los ATS multi-tenant (Gupy, Lever, Humand, Greenhouse, BambooHR...) se deduplican
  por **inquilino**, no por el dominio del proveedor: `fnc.gupy.io`,
  `lever.co/acme`. Lista en [`ats.ts`](../worker/src/discovery/ats.ts); una URL del
  proveedor sin inquilino se descarta.
- `429`: respeta `Retry-After` (o backoff exponencial, 3 reintentos). `402`: corta
  limpio y guarda lo encontrado. Timeout o error de red: se reintenta con backoff y,
  si la búsqueda no responde, se salta; tres seguidas sin respuesta cortan la
  corrida. En todos los casos el archivo se escribe con lo ya encontrado.
- Salida `worker/output/careers-pages.json` (ignorado por git), mezclada con la
  corrida anterior: `domain`, `url`, `title`, `company` (estimado del título),
  `query` (la que la encontró primero), `first_seen`, `last_seen`.

## Límites conocidos

- `company` es una heurística sobre el título; revisar antes de usarlo en la UI.
- Algunas URLs son llamados puntuales o PDF (organismos públicos), no la página
  de empleos. El paso de scraping tendrá que filtrarlas.
