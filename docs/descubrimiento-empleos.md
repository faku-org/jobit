# Descubrimiento de páginas de empleo (Exa)

Los portales que scrapeamos no listan lo que las empresas publican solo en su
propio sitio ("Trabajá con nosotros"). Este paso las **descubre** con la API de
búsqueda de Exa. Solo encuentra páginas: scrapearlas es un paso posterior. No
está enganchado al deploy ni a ninguna agenda; se corre a mano.

## Correrlo

```bash
$env:JOBIT_EXA_TOKEN = "..."      # PowerShell; nunca va al repo
bun run --cwd worker discover:careers
bun run --cwd worker discover:careers --max-searches 15 --max-usd 0.5
```

| Variable / flag                           | Default | Qué hace                                                                       |
| ----------------------------------------- | ------- | ------------------------------------------------------------------------------ |
| `--max-pages` / `JOBIT_CAREERS_MAX_PAGES` | `60`    | Páginas leídas por corrida (primero las nunca leídas, después las más viejas). |
| `JOBIT_LLM_URL`                           | vacía   | URL base (…/v1) del modelo que lee las páginas renderizadas.                   |
| `JOBIT_LLM_MODEL`                         | vacía   | Modelo a usar.                                                                 |
| `JOBIT_LLM_TOKEN`                         | vacía   | Clave, si el proveedor la pide.                                                |
| `--max-render` / `JOBIT_RENDER_MAX_PAGES` | `40`    | Páginas renderizadas por corrida.                                              |

Concurrencia 3, un pedido por segundo por host, timeout de 15 s. El error de una
página no corta la corrida. Una página con oferta se vuelve a leer a las 12 h;
sin ofertas o con error, a las 72 h.

### Estado por dominio

`careers-state.json` guarda, por dominio: `checked_at`, `status`
(`ok`, `no-offers`, `unstructured`, `needs-render`, `blocked-robots`, `error`),
`strategy`, `error`, `failures` y las ofertas vigentes con su `first_seen`.

### Duplicados y vencimiento

- La deduplicación contra los portales es la de siempre (título + empresa +
  lugar); ahora la empresa ignora sufijos legales ("Super S.A." = "Super"). Gana
  la oferta con la descripción más larga y la otra queda como enlace alternativo.
- Una oferta que desaparece de la página sale de `jobs.json` en la corrida
  siguiente. Si la página falla (error, robots, o necesita renderizado y no hay),
  se conservan sus ofertas hasta 3 corridas seguidas fallidas.
- Sin fecha en el sitio, la oferta se fecha con la primera vez que se vio, no
  con la fecha de cada corrida.

### Límites

- Gupy: solo se vio el caso vacío (FNC sin búsquedas); los campos se leen según
  el esquema público de Gupy.
- Humand, TeamTailor, Factorial y similares renderizan en el navegador: sin
  modelo configurado quedan `needs-render`.
- El navegador abre una página a la vez y solo alcanza direcciones públicas. Los
  saltos de un redirect no se interceptan; la URL final sí se revisa.
- Se mandan al modelo hasta 60.000 caracteres por página.
- Solo se lee lo que carga al abrir: un listado paginado queda en su primera
  tanda, y algunos bloques que aparecen tarde no llegan.
- El modelo puede devolver `mailto:` como enlace de postulación: se descarta y la
  oferta apunta a la página de empleo.
