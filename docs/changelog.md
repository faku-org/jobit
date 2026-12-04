# Changelog y novedades

Cada versión que sale a producción queda anotada, con lo que trae, dónde
probarla y qué mirar. La misma fuente alimenta las dos caras: en desarrollo, una
página que se recorre entera con un **Probar** por entrada; en producción, lo
nuevo desde la última visita.

- [Cómo está hecho](#cómo-está-hecho)
- [Cada PR agrega su entrada](#cada-pr-agrega-su-entrada)
- [Las dos caras](#las-dos-caras)
- [Qué revisa el check](#qué-revisa-el-check)

## Cómo está hecho

Todo vive en [`web/src/lib/changelog.ts`](../web/src/lib/changelog.ts): un array
de entradas tipadas, de la más nueva a la más vieja. La primera es la que está
en la calle y tiene que coincidir con la versión de `package.json` de la raíz.

```ts
{
  version: '0.29.0',                 // la misma de package.json, sin la v
  date: '2026-12-04',                // AAAA-MM-DD, el día del release
  title: 'changelog.v0330.title',    // claves del diccionario, nunca texto
  summary: 'changelog.v0330.summary',
  notes: ['changelog.v0330.note'],   // el detalle técnico, opcional en cantidad
  issues: [134],                     // issues y PRs, solo el número
  where: {
    view: 'changelog',               // una vista de `lib/url.ts`
    section: 'agentes',              // ancla de Configuración, si aplica
    check: 'changelog.v0330.check',  // qué mirar al llegar
  },
}
```

El texto no va en la entrada: va en `web/src/lib/locales/{es,en,pt}.ts` bajo
`changelog.*`, así el mismo listado se lee en los tres idiomas. La interfaz
(`web/src/components/changelog/ChangelogPage.tsx`) solo arma tarjetas con esos
datos.

`where` es la única forma de llevar a alguien a probar algo:

| Campo     | Qué es                                                                   |
| --------- | ------------------------------------------------------------------------ |
| `view`    | Una de las vistas de `?view=` (`all`, `news`, `settings`, `changelog`…). |
| `section` | El ancla de una sub-sección de Configuración (`?view=settings#fuentes`). |
| `check`   | La frase que dice qué mirar. Se muestra siempre, también en producción.  |

`whereHref()` escribe esa dirección (`?view=settings#agentes`) y es lo que se
muestra en la tarjeta. En desarrollo, `Probar` la abre dentro de la app.

## Cada PR agrega su entrada

El PR que cambia el comportamiento:

1. Sube `version` en el `package.json` de la raíz.
2. Agrega su entrada al principio de `CHANGELOG`, con la misma versión.
3. Suma sus claves en los tres diccionarios (`es`, `en`, `pt`):

```ts
'changelog.v0300.title': 'El título corto, en una línea',
'changelog.v0300.summary': 'Qué cambia para quien usa la app, en dos o tres líneas.',
'changelog.v0300.note': 'Cómo está hecho o qué conviene saber. Opcional, pero va.',
'changelog.v0300.check': 'Abrí X y mirá Y.',
```

Escribí para quien usa la app, no para quien la programa: el `note` es el único
lugar donde el detalle técnico tiene sentido. Si el cambio no se nota desde la
interfaz (un refactor, un test), no merece entrada propia.

## Las dos caras

- **Desarrollo.** El menú de Preferencias de la isla lleva a **Novedades de
  JobIt**, con el historial completo y, en cada entrada, el botón `Probar` que
  abre su vista y su ancla. Es la forma de recorrer lo que se entregó sin
  instalar nada.
- **Producción.** Abrir esa página anota la versión que la persona vio
  (`changelogSeen` en `web/src/hooks/useJobPrefs.ts`, localStorage, como el resto
  de lo suyo). Mientras haya algo publicado después de esa versión, el botón de
  Preferencias muestra un punto y la entrada lleva el chip `Nuevo`. Una
  instalación nueva se anota la versión del momento y no anuncia historial
  viejo; borrar los datos borra también lo visto.

La página cierra con **Llevalo a tu agente**: los enlaces de un clic a Cursor y
VS Code y el conector de Claude, armados con `web/src/lib/mcpLinks.ts`. La misma
búsqueda por MCP, sin cuenta.

Nada de esto sale del navegador: qué versión leyó cada persona no se manda a
ningún lado (Zero Data Policy). Ver "Privacidad" en `Architecture.md`.

## Qué revisa el check

`web/src/lib/changelog.test.ts` corre con el resto de `bun run check` y falla
si:

- la versión de `package.json` no tiene entrada, o es la primera de la lista;
- una versión se repite o las entradas no están de la más nueva a la más vieja;
- una fecha no es un día real;
- un `view` no existe en `lib/url.ts`, o un `section` no es una sección de
  Configuración (`view` tiene que ser `settings` en ese caso);
- falta una clave en español, inglés o portugués;
- una entrada no nombra ningún issue o PR.

También cubre `isNewer`, `entriesSince` y el formato de la fecha, que es lo que
decide qué se anuncia como nuevo.
