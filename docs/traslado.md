# Traslado a la oferta

Cómo llegar al lugar de trabajo desde la ficha `/empleo/<id>` y desde el modal
de la oferta: líneas de ómnibus y horario, tiempo estimado y costo en ómnibus,
auto y taxi, y el enlace a Uber. Se apoya en `job.geo` (lat/lng del feed, ver
issue del mapa); si la oferta no tiene coordenadas, quedan los enlaces a Google
Maps con la ciudad y el departamento, sin estimación ni Uber.

## Qué muestra

- **Enlaces**: Google Maps en modo transporte público (ahí están las líneas de
  ómnibus y el horario real), Google Maps en modo auto y el enlace universal de
  Uber con la salida en la ubicación actual y el destino en el trabajo.
- **Estimación**: con el botón **Calcular desde mi ubicación**, el navegador
  pide la ubicación de la persona y calcula distancia en línea recta (haversine)
  y recorrido aproximado (`× 1,3`), y de ahí:
  - ómnibus: 18 km/h + 5 min de espera, boletos STM de una hora;
  - auto: 25 km/h, 8 L/100 km a precio de nafta Súper 95;
  - taxi: 25 km/h, bajada de bandera de 100 m + ficha cada 100 m (tarifa
    diurna de Montevideo).
- **Referencia de tarifas**: boleto STM, taxi y nafta visibles aun sin tocar el
  botón (también en la ficha sin JavaScript).

El cálculo puro y las tarifas viven en `worker/src/commute.ts`
(`@jobit/worker/commute`), compartido por la API y la web. La parte React está
en `web/src/components/job/CommuteBlock.tsx` y se monta en el modal
(`JobOfferPage`) y en la isla de la ficha (`web/src/islands/job.ts` →
`job-commute.tsx`), que se carga recién al tocar **Tiempo y costo**.

## Privacidad (Zero Data Policy)

- La ubicación de la persona se usa solo en memoria del navegador para calcular
  la estimación: no entra en el estado de la app, no se guarda en
  `localStorage` ni en cookies, y no se manda a la API ni a ningún tercero.
- El bloque no hace pedidos de red. Los enlaces externos se abren recién con el
  toque de la persona y llevan solo el destino (Google Maps / Uber resuelven el
  origen en la app); el origen calculado localmente no viaja en la URL.
- Sin JavaScript o sin tocar el botón, la ficha únicamente muestra enlaces y la
  referencia de tarifas.

## Fuentes y supuestos (Montevideo, 2026)

Valores en `COMMUTE_2026` (`worker/src/commute.ts`), cada uno con su fuente en el
comentario:

| Valor                                                             | Fuente                                                                                 |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Boleto STM 1 hora = $ 52                                          | Intendencia de Montevideo, "Tarifas del transporte colectivo urbano" (desde 5/1/2026). |
| Nafta Súper 95 = $ 87,01/L                                        | MIEM; ANCAP, histórico de precios (desde 1/12/2026).                                   |
| Taxi: bajada de bandera $ 70,95 (100 m) + ficha $ 4,13 cada 100 m | Resolución N° 111/026 (IMPO), tarifa diurna de Montevideo.                             |

Supuestos que no son datos oficiales y están rotulados como estimación en la
interfaz: velocidad media urbana (18 km/h ómnibus, 25 km/h auto/taxi), 5 min de
espera, factor de recorrido 1,3, consumo de 8 L/100 km, y tarifas de Montevideo
(en otros departamentos pueden variar). La tarifa nocturna del taxi (+20 %) no
se aplica.

## Pendiente / decisiones externas

- **Líneas de ómnibus propias**: hoy las líneas y el horario real se ven en
  Google Maps (enlace de transporte público). Para listar líneas por oferta sin
  salir a Google hace falta decidir la fuente y el ruteo: GTFS de la STM con
  OpenTripPlanner propio, la API de la IM, o Google Maps Routes API (tiene
  costo y términos). No se agregó dependencia externa para esto.
- **Precio de Uber**: no hay API pública de precios. Se ofrece el deep link
  universal y la estimación de taxi con la tarifa oficial publicada; si se
  quiere un número de Uber, habría que elegir un proveedor de tarifas o un
  acuerdo con Uber.
- **Cobertura de `geo`**: la estimación depende de que el feed traiga lat/lng
  por oferta (geocodificado del worker). Ofertas sin `geo` solo muestran
  enlaces.
- **Ruteo real y tráfico**: la estimación usa distancia en línea recta y
  velocidades medias; para tiempos reales se abre Google Maps.
