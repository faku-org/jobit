import { createCtx } from '../careers/http.ts'
import { readOptions } from '../careers/options.ts'
import { scrapeCareers } from '../careers/scrape.ts'
import { sourceIdOf, toDetail, toStub } from '../careers/stubs.ts'
import type { RawOffer } from '../careers/types.ts'
import type { JobDetail, JobStub, Source } from '../types.ts'

/**
 * Ofertas publicadas en el sitio propio de cada empresa, descubiertas con Exa
 * (`bun run discover:careers`) y leídas por `careers/scrape.ts`. APAGADA por
 * defecto: solo entra al pipeline con `JOBIT_CAREERS=1`.
 */
export const sitioPropioEnabled = (
  env: Record<string, string | undefined> = process.env,
): boolean => env.JOBIT_CAREERS === '1'

/** Lo recolectado en esta corrida, por source_id: lo que `fetchDetail` entrega. */
const collected = new Map<string, RawOffer>()

export const sitioPropio: Source = {
  id: 'sitio_propio',

  async collect(onProgress) {
    const { state } = await scrapeCareers(
      readOptions(process.env),
      createCtx({ log: onProgress }),
    )
    collected.clear()
    const stubs: JobStub[] = []
    for (const page of Object.values(state.pages)) {
      for (const offer of page.offers) {
        collected.set(sourceIdOf(page, offer), offer)
        stubs.push(toStub(page, offer))
      }
    }
    return stubs
  },

  // La lista ya trae todo: no hay una segunda request por oferta.
  async fetchDetail(stub) {
    return collected.get(stub.source_id) ?? null
  },

  parseDetail(raw): JobDetail | null {
    const offer = raw as Partial<RawOffer> | null
    return offer && typeof offer.description === 'string'
      ? toDetail(offer as RawOffer)
      : null
  },
}
