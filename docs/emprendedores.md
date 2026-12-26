# Emprendedores

La sección para quien tiene o está por abrir un negocio (issue
[#162](https://github.com/faku-org/jobit/issues/162)): indicadores oficiales, el
mercado visto desde quien contrata y una asesoría con IA que todavía no existe.

- App: `/?view=business`, con la sección en el ancla (`#monotributo`). Se llega
  desde el menú de la isla y la paleta (Ctrl+K).
- Páginas indexables (issue [#411](https://github.com/faku-org/jobit/issues/411)):
  `/emprender` (`api/src/pages/business.ts`) y `/emprender/<sector>`
  (`api/src/pages/sectors.ts`). Se llega desde el pie, `/publicar` y `/mercado`.
  La dirección anterior, `/emprendedores`, responde 301 a `/emprender`.

## Secciones de la app

| Ancla         | Qué muestra                                                                    |
| ------------- | ------------------------------------------------------------------------------ |
| `pais`        | Empresas, PIB, empleo y población; enlace a los sectores de `/emprender`.      |
| `precios`     | IPC y cotizaciones del BCU (dólar, euro, real, peso argentino, UI).            |
| `sueldos`     | Salario mínimo (vigente y anunciado), BPC y aporte jubilatorio.                |
| `irpf`        | La escala mensual para dependientes; enlaza a la calculadora de sueldo.        |
| `impuestos`   | IVA, IRAE e IVA mínimo (literal E).                                            |
| `monotributo` | Aporte mensual de una unipersonal sin empleados y topes anuales.               |
| `mercado`     | Ofertas, sueldos y puestos por rubro y departamento, con los datos de Mercado. |
| `asesoria`    | Qué haría la asesoría y qué guardaría, marcada "En preparación".               |

Una sección por vez, con índice a la izquierda y pestañas en el teléfono, como
Configuración (`web/src/components/business/`).

## Páginas indexables

- `/emprender`: Uruguay hoy, sectores, precios, sueldos, impuestos, monotributo,
  contratar y preguntas. Todo el contenido viaja en el HTML y la sección visible
  la decide el ancla con CSS (`api/src/pages/sections.ts`, `css/sections.css`).
- `/emprender/<sector>`: empresas, evolución de diez años, actividades, las
  ofertas del rubro más parecido (desde tres) y preguntas.
- El desplegable de sector es un formulario: `/emprender?sector=x` redirige (302)
  a `/emprender/x`. No hace falta JavaScript.
- Un sector entra al sitemap y se indexa si tiene 2.000 empresas o más y algo que
  mostrar además del total: más de una actividad o un rubro de ofertas
  (`isIndexableSector`). Los demás se ven, con `noindex`.

## De dónde salen los números

Los valores fijos viven en `worker/src/business-indicators.ts` y los usan la app
y la página indexable. El IRPF no se copia: sale de
`web/src/lib/salary/params-2026.ts` (ver [`sueldo.md`](sueldo.md)). Cada valor
lleva su enlace oficial, desde cuándo rige y el día en que se verificó.

| Dato                   | Fuente                                     | Cuándo cambia                            |
| ---------------------- | ------------------------------------------ | ---------------------------------------- |
| Población              | INE, Censo 2023                            | Con el próximo censo                     |
| PIB                    | BCU, Cuentas Nacionales                    | Cada trimestre                           |
| Actividad y empleo     | INE, Encuesta Continua de Hogares          | Cada mes                                 |
| Empresas del país      | INE, Demografía de Empresas                | Cada trimestre                           |
| Empresas por sector    | INE, Anuario, tablas 4.1.1 y 4.1.2         | Una vez al año                           |
| Salario mínimo 2027    | Presidencia, anuncio del 16/12/2026        | Cuando salga el decreto                  |
| IPC                    | INE, publicación mensual                   | Cada mes, los primeros días              |
| Tipo de cambio y UI    | BCU, servicio web de cotizaciones          | Solo: la API lo pide cada hora           |
| Salario mínimo         | IMPO, Decreto 319/025                      | Con cada decreto (enero y julio de 2026) |
| BPC                    | BPS, Valores actuales                      | 1 de enero                               |
| IRPF                   | BPS, Comunicado R 5/2026                   | 1 de enero                               |
| Aporte jubilatorio     | BPS, Tasas                                 | Sin fecha fija                           |
| IVA, IRAE              | IMPO, Texto Ordenado 2023, Títulos 10 y 4  | Sin fecha fija                           |
| IVA mínimo (literal E) | DGI, cuota y tope de ingresos              | 1 de enero                               |
| Monotributo            | BPS (aportes) y DGI (topes)                | 1 de enero                               |
| Mercado                | `/api/market`, el mismo informe de Mercado | Con cada scrapeo                         |

### Actualizar un valor

1. Abrí la fuente (`source.url`) y leé el valor ahí. Una nota de prensa no
   alcanza.
2. Cambialo en `worker/src/business-indicators.ts` con su `from` (o `period`),
   su `reviewBy` y `INDICATORS_VERIFIED`. Esa fecha es una sola para todo el
   archivo: al moverla, revisá todas las fuentes.
3. `bun run check`.

`reviewBy` es el día desde el que puede haber un valor más nuevo. Pasada esa
fecha, la app y la página avisan solas "Puede haber un valor más nuevo". No hay
un aviso a nosotros: el 1 de enero de 2027 vencen casi todos juntos, y el IPC
antes, a principios de cada mes.

### Actualizar los sectores

`worker/src/business-sectors.ts` copia las tablas 4.1.1 (empresas, diez años) y
4.1.2 (personas) del Anuario del INE, sumadas por sección CIIU. Con un anuario
nuevo: bajá las dos tablas, cambiá `SECTOR_YEARS`, `SECTOR_YEAR`,
`SECTORS_VERIFIED`, las URLs y los números. El test comprueba que las sumas den
los totales que publica el INE.

El total del directorio anual y el del informe trimestral de Demografía de
Empresas cuentan distinto y no se comparan; la página lo dice.

### Tipo de cambio

`GET /api/indicators/rates` (`api/src/bcu.ts`) le pide al BCU los últimos diez
días y se queda con la última cotización de cada moneda, porque los fines de
semana solo cotiza la UI. Guarda la respuesta una hora en memoria; si el BCU
falla, sigue con la última (que lleva su fecha) y reintenta a los cinco minutos.
Sin ninguna, contesta 503 y la app ofrece reintentar y el enlace al BCU. El
pedido sale del servidor y no lleva nada de quien mira.

### Mercado

No hay scraping nuevo. `/api/market` acepta `department` además de `category`.
La mediana de un puesto aparece desde cinco sueldos publicados. Los sueldos de
relleno (11.111, 111.111), que un portal manda en más de cien avisos, no cuentan:
el filtro está en `monthlyPayOf` (`worker/src/salary.ts`) y vale también para
Mercado y el histórico.

### Pendiente de verificar

Se dice en pantalla, sin número:

- Fonasa, FRL y Fondo de Garantía a cargo de la empresa.
- Aportes de monotributo para sociedades de hecho: el PDF de BPS no deja claro
  qué columna es cada etapa.

Del 2027 solo se muestra el salario mínimo anunciado por Presidencia, dicho como
anuncio: al 26/12/2026 no encontramos el decreto publicado, ni el valor de la
BPC de 2027.

## Cómo se obtiene el rol

En esta versión no hay rol: la sección es pública y no pide cuenta. Las tres
identidades (`jobit_admin`, `jobit_session`, `jobit_company`) quedan como están y
**no se agrega una cuarta**.

La propuesta para la asesoría paga es colgarla de la cuenta de empresa: el plan
ya está pensado en `companies` ([`pricing.md`](pricing.md)) y una unipersonal se
registra como cualquier empresa, con su 2FA. La cuenta de usuario
(`jobit_session`) no sirve para esto: mezclaría a quien busca trabajo con quien
paga.

## Asesoría con IA

No está construida: no hay cobro, formulario ni lista de espera. Lo que podría
guardar, según la Zero Data Policy:

| Dato                                | ¿Se guarda? |
| ----------------------------------- | ----------- |
| Plan de la empresa                  | Sí          |
| Consultas usadas, por empresa y día | Sí          |
| La pregunta y la respuesta          | No          |
| Facturación o datos del negocio     | No          |
| Hora, IP o persona que preguntó     | No          |

## Qué falta decidir (Faku)

- Precio, medio de cobro y tope mensual de la asesoría.
- Si la asesoría se cuelga de la cuenta de empresa, como se propone acá.
- Quién revisa los valores a principios de cada mes y el 1 de enero.
