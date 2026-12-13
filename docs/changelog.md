# Changelog y novedades

Cada versión que sale a producción queda anotada, con lo que trae, dónde
probarla y qué mirar. La misma fuente alimenta las dos caras: en desarrollo, una
página que se recorre entera con un **Probar** por entrada; en producción, lo
nuevo desde la última visita.

- [Cómo está hecho](#cómo-está-hecho)
- [Público o interno](#público-o-interno)
- [Cada PR agrega su entrada](#cada-pr-agrega-su-entrada)
- [Por qué no choca con otros PR](#por-qué-no-choca-con-otros-pr)
- [Las dos caras](#las-dos-caras)
- [Qué revisa el check](#qué-revisa-el-check)

## Cómo está hecho

**Una entrada por archivo**: `web/src/lib/changelog/entries/<versión>.ts`. El
texto va adentro, en los tres idiomas, así una versión no toca los diccionarios.

```ts
import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.42.0', // la misma del nombre del archivo
  audience: 'public', // 'public' o 'internal', obligatorio (ver abajo)
  date: '2026-12-05', // AAAA-MM-DD, el día del release
  title: { es: '…', en: '…', pt: '…' },
  summary: { es: '…', en: '…', pt: '…' },
  notes: [{ es: '…', en: '…', pt: '…' }], // el detalle técnico
  issues: [134], // issues y PRs, solo el número
  where: {
    // dónde probarlo
    view: 'changelog', // una vista de `lib/url.ts`
    section: 'agentes', // ancla de Configuración, si aplica
    check: { es: '…', en: '…', pt: '…' }, // qué mirar al llegar
  },
}
```

El generador emite dos índices, porque el de la app no puede filtrar en tiempo
de ejecución: si importara todas y descartara las internas al renderizar, el
texto interno igual viajaría en el JS que recibe cualquier visitante.

- `web/src/lib/changelog/index.ts`: todas, públicas e internas. Solo lo
  importan `/admin` y las pruebas.
- `web/src/lib/changelog/public.ts`: solo las `audience: 'public'`, y es el
  que importa la app, así que lo interno ni siquiera entra al bundle público.

Ambos los genera `bun run changelog`, **no se editan a mano** y **no se
versionan**: los arma solo `bun run dev`, `build`, `typecheck`, `test` y
`release`, así dos PR nunca chocan en ese archivo. Los tipos y las
ayudas (`entriesSince`, `isNewer`, `whereHref`, `publicNotes`) viven en
`web/src/lib/changelog/changelog.ts`, y `web/src/lib/changelog.ts` es el punto de
entrada que importa la app.

## Público o interno

Cada entrada declara `audience` y elegir es obligatorio: sin el campo el
typecheck y la prueba del changelog no pasan.

- **`'public'`**: lo que una persona que busca trabajo o una empresa que
  publica nota —una pantalla, un correo que recibe, un aviso nuevo—. Sale en
  Novedades, enciende el punto de novedades y marca el chip «Nuevo».
- **`'internal'`**: solo ops, desarrollo, infraestructura, documentación o el
  panel de administración, sin efecto visible para quien busca o publica
  (setup y claves, `.env.example` y READMEs, deploy y workflows, la puerta de
  Cloudflare al servidor, el panel y las métricas de `/admin`, un arreglo de
  `bun run dev`). No sale en ninguna superficie pública: ni en la lista de
  Novedades, ni en el punto o el chip, ni en el bundle de la app. Sí queda en
  el repo y en `/admin`, pestaña **Changelog**, con la marca «Interno».

Si una versión mezcla las dos cosas, queda `'public'` y su texto público habla
solo de la parte visible: el detalle interno va en una nota que empieza con
`Interno:` (es/pt) o `Internal:` (en). Esas notas no se muestran en público
(`publicNotes`), aunque la entrada sí; en `/admin` se ven, sin el prefijo.

El sitemap, los feeds, las páginas del servidor y el MCP no leen el changelog,
así que no hay otra superficie que filtrar: lo público y lo interno viven solo
en la app y en `/admin`.

`where` es la única forma de llevar a alguien a probar algo:

| Campo     | Qué es                                                                   |
| --------- | ------------------------------------------------------------------------ |
| `view`    | Una de las vistas de `?view=` (`all`, `news`, `settings`, `changelog`…). |
| `section` | El ancla de una tarjeta de Configuración (`?view=settings#fuentes`).     |
| `check`   | La frase que dice qué mirar. Se muestra siempre, también en producción.  |

## Cada PR agrega su entrada

1. Creamos el archivo `web/src/lib/changelog/entries/<versión>.ts` con la
   entrada, en **un solo commit** ("chore(release): v0.42.0" o similar).
2. Nada más: el índice se genera solo al correr `dev`, `build`, `typecheck`,
   `test` o `changelog`.
3. **No se toca `package.json`**: la versión de la app sale de la entrada más
   nueva. Cuando cierra la tanda, `bun run release` pone esa versión en el
   `package.json`.

Escribí para quien usa la app, no para quien la programa: el `notes` es el único
lugar donde el detalle técnico tiene sentido. Si el cambio no se nota desde la
interfaz (un refactor, un test, un deploy), la entrada igual va, pero con
`audience: 'internal'`: queda en el repo y en `/admin`, y de eso se encarga
«Público o interno».

## Por qué no choca con otros PR

Con el esquema viejo todos los PR agregaban su entrada al principio del mismo
array, sus claves al final de los mismos tres diccionarios y subían la misma
línea de `package.json`: tres conflictos garantizados en cada tanda paralela.

Ahora:

- **la entrada** es un archivo nuevo por versión → no hay línea compartida;
- **el texto** vive en ese archivo, no en `locales/*.ts` → los diccionarios no
  crecen con cada release;
- **la versión** sale de la entrada, no de `package.json` → ninguna rama edita
  ese archivo;
- **el índice** no está en el repo: lo escribe `bun run changelog` antes de cada
  `dev`, `build`, `typecheck`, `test` y `release`, así que no hay archivo
  compartido que resolver.

## Las dos caras

- **Desarrollo.** El menú de Preferencias de la isla lleva a **Novedades de
  JobIt**, con el historial público completo y, en cada entrada, el botón
  `Probar` que abre su vista y su ancla.
- **Administración.** La pestaña **Changelog** de `/admin` lista todas las
  entradas, públicas e internas, con la marca «Interno» en estas últimas. Es
  la única pantalla que muestra lo interno.
- **Producción.** Abrir esa página anota la versión que la persona vio
  (`changelogSeen` en `web/src/hooks/useJobPrefs.ts`, localStorage, como el resto
  de lo suyo). Mientras haya algo publicado después de esa versión, el botón de
  Preferencias muestra un punto y la entrada lleva el chip `Nuevo`. Una
  instalación nueva se anota la versión del momento y no anuncia historial
  viejo; borrar los datos borra también lo visto.

La página cierra con **Llevalo a tu agente**: los enlaces de un clic a Cursor y
VS Code y el conector de Claude, armados con `web/src/lib/mcpLinks.ts`. La misma
búsqueda por MCP, sin cuenta. Los enlaces apuntan siempre al MCP público
(`PUBLIC_ORIGIN`, `https://jobs.wefaber.net`; se cambia con `VITE_PUBLIC_ORIGIN`
al compilar), nunca al origen de la página, así que en desarrollo también sirven.
La configuración manual es un selector de dos pestañas («Por URL» | «En tu máquina»)
con una sola JSON visible a la vez.

Nada de esto sale del navegador: qué versión leyó cada persona no se manda a
ningún lado (Zero Data Policy). Ver "Privacidad" en `Architecture.md`.

## Qué revisa el check

`web/src/lib/changelog.test.ts` corre con el resto de `bun run check` y falla
si:

- hay un archivo de entrada que el índice no tiene, o al revés (el índice se
  regenera antes de la prueba, así que un archivo suelto es un archivo que no
  entró al `bun run changelog`);
- el nombre del archivo no coincide con la `version` de la entrada;
- una versión se repite o el índice no está ordenado de la más nueva a la más
  vieja (pasá `bun run changelog`);
- una fecha no es un día real;
- un `view` no existe en `lib/url.ts`, o un `section` no es una sección de
  Configuración (`view` tiene que ser `settings` en ese caso);
- falta el texto en español, inglés o portugués;
- una entrada no nombra ningún issue o PR;
- el `package.json` va por delante de la última entrada, que sería un release
  sin notas;
- una entrada no declara `audience`, o declara algo distinto de `'public'` e
  `'internal'`;
- el índice público (`public.ts`) tiene una entrada que no es pública, o le
  falta una que sí lo es —y las internas históricas (v0.84.0, v0.85.0, v0.85.1…)
  quedan fijadas como internas para que una reclasificación sea a propósito—;
- una nota «Interno:» de una entrada pública llegaría a mostrarse en público,
  o `entriesSince` anunciara una entrada interna como nueva.

También cubre `isNewer`, `entriesSince`, `publicNotes` y el formato de la
fecha, que es lo que decide qué se anuncia como nuevo.
