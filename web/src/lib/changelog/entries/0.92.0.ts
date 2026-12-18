import type { ChangelogEntry } from '../changelog.ts'

/** v0.91.0 · Cómo llegar a la oferta: líneas, tiempo y costo desde tu ubicación */
export const entry: ChangelogEntry = {
  version: '0.92.0',
  audience: 'public',
  date: '2026-12-18',
  title: {
    es: 'Cómo llegar a la oferta, con tiempo y costo',
    en: 'How to get to the offer, with time and cost',
    pt: 'Como chegar à vaga, com tempo e custo',
  },
  summary: {
    es: 'La ficha y el modal suman un bloque «Cómo llegar» con Google Maps para ver las líneas de ómnibus y el horario, el enlace a Uber y una estimación de tiempo y costo en ómnibus, auto y taxi. Si tocás «Calcular desde mi ubicación», el cálculo usa tu ubicación solo en este navegador: no se guarda ni se envía a JobIt. La referencia de tarifas de Montevideo está visible aunque no la uses.',
    en: 'The offer sheet and modal gain a “Getting there” block with Google Maps to see bus lines and schedules, a link to Uber and an estimate of time and cost by bus, car and taxi. If you tap “Calculate from my location”, the calculation uses your location only in this browser: it is not stored or sent to JobIt. Montevideo fare references are visible even if you do not use it.',
    pt: 'A ficha e o modal ganham um bloco «Como chegar» com Google Maps para ver as linhas de ônibus e o horário, o link para o Uber e uma estimativa de tempo e custo de ônibus, carro e táxi. Se tocar em «Calcular a partir da minha localização», o cálculo usa sua localização só neste navegador: não é guardada nem enviada ao JobIt. A referência de tarifas de Montevidéu fica visível mesmo sem usar.',
  },
  notes: [
    {
      es: 'Interno: `worker/src/commute.ts` (`@jobit/worker/commute`) concentra haversine, recorrido aproximado, estimación y tarifas `COMMUTE_2026` (boleto STM $ 52, nafta $ 87,01/L, taxi Resolución 111/026: $ 70,95 + $ 4,13 cada 100 m). `CommuteBlock` se monta en `JobOfferPage` y en la isla `job-commute.tsx` de la ficha, que `islands/job.ts` carga al clic; sin clic no baja nada. La API solo renderiza enlaces, la nota de tarifas y el botón con `geo`. La ubicación se usa en memoria del navegador y el origen no viaja en las URLs. Claves `offer.commute.*` en los tres idiomas; `docs/traslado.md` documenta fuentes, supuestos y lo pendiente (GTFS STM/OTP o Google Routes API, y precio de Uber).',
      en: 'Internal: `worker/src/commute.ts` (`@jobit/worker/commute`) holds haversine, approximate route distance, fare/estimate math and `COMMUTE_2026` (STM ticket $ 52, fuel $ 87.01/L, taxi Resolution 111/026: $ 70.95 + $ 4.13 every 100 m). `CommuteBlock` mounts in `JobOfferPage` and in the sheet’s `job-commute.tsx` island, loaded by `islands/job.ts` on click; nothing downloads before that click. The API only renders links, the fare note and the button when `geo` exists. Location stays in browser memory and the origin never travels in URLs. `offer.commute.*` keys in all three languages; `docs/traslado.md` documents sources, assumptions and pending work (STM GTFS/OTP or Google Routes API, and Uber pricing).',
      pt: 'Interno: `worker/src/commute.ts` (`@jobit/worker/commute`) concentra haversine, percurso aproximado, estimativa e tarifas `COMMUTE_2026` (bilhete STM $ 52, combustível $ 87,01/L, táxi Resolução 111/026: $ 70,95 + $ 4,13 a cada 100 m). `CommuteBlock` monta em `JobOfferPage` e na ilha `job-commute.tsx` da ficha, carregada por `islands/job.ts` ao clicar; antes do clique nada é baixado. A API só renderiza links, a nota de tarifas e o botão quando há `geo`. A localização fica na memória do navegador e a origem não vai nas URLs. Chaves `offer.commute.*` nos três idiomas; `docs/traslado.md` documenta fontes, suposições e o que falta (GTFS STM/OTP ou Google Routes API, e preço do Uber).',
    },
  ],
  issues: [115],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta con ubicación geocodificada y tocá «Calcular desde mi ubicación» en «Cómo llegar»: aparecen los minutos y el costo estimados de ómnibus, auto y taxi, y los enlaces a líneas de ómnibus, auto y Uber. El origen no se guarda al recargar.',
      en: 'Open an offer with a geocoded location and tap “Calculate from my location” under “Getting there”: estimated minutes and cost for bus, car and taxi show up, plus the bus lines, car and Uber links. The origin is not kept after reloading.',
      pt: 'Abra uma vaga com localização geocodificada e toque em «Calcular a partir da minha localização» em «Como chegar»: aparecem os minutos e o custo estimados de ônibus, carro e táxi, e os links para linhas de ônibus, carro e Uber. A origem não fica guardada ao recarregar.',
    },
  },
}
