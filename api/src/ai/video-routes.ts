import { Elysia, t } from 'elysia'
import type { Company } from '../companies.ts'
import { companyOf, failureHeaders } from './routes.ts'
import {
  type VideoOutcome,
  type VideoRecord,
  editScript,
  generateAudio,
  generateScript,
  getVideo,
  publicVideo,
  publishVideo,
  readAudio,
  removeVideo,
  unpublishVideo,
} from './video.ts'
import * as offers from '../offers.ts'

/**
 * El video de presentación de un puesto.
 *
 * - `aiVideoCompany`: el panel de la empresa. Sesión de empresa y oferta propia
 *   en todas; el plan y el tope diario los aplica `service.ts`.
 * - `aiVideoPublic`: lo que ve quien mira la oferta. Solo existe si la empresa
 *   publicó el video; el audio de un borrador nunca sale por acá.
 */
const idParams = t.Object({ id: t.String({ maxLength: 64 }) })

/** Lo que el panel necesita de un video: nunca el id de la empresa. */
const view = (video: VideoRecord) => ({
  offer_id: video.offer_id,
  scenes: video.scenes,
  has_audio: video.has_audio,
  published: video.published,
  text_model: video.text_model,
  voice_model: video.voice_model,
  updated_at: video.updated_at,
  published_at: video.published_at,
  audio_url: video.has_audio
    ? `/api/empresas/ai/offers/${video.offer_id}/video/audio`
    : null,
})

export const aiVideoCompany = new Elysia({ prefix: '/api/empresas/ai/offers' })
  .guard({
    beforeHandle({ cookie, status }) {
      if (!companyOf(cookie)) return status(401, { error: 'sesión vencida' })
    },
  })
  .get(
    '/:id/video',
    ({ cookie, params, status }) => {
      const company = companyOf(cookie) as Company
      const offer = offers.byId(params.id)
      if (!offer || offer.company_id !== company.id) {
        return status(404, { error: 'esa oferta no existe' })
      }
      const video = getVideo(params.id)
      return video ? view(video) : { offer_id: params.id, scenes: [] }
    },
    { params: idParams },
  )
  .post(
    '/:id/video/script',
    async ({ cookie, params, set, status }) => {
      const company = companyOf(cookie) as Company
      const out = await generateScript(company.id, params.id)
      if (out.ok) return view(out.value)
      if ('retryAfter' in out) Object.assign(set.headers, failureHeaders(out))
      return status(out.status, { error: out.error })
    },
    { params: idParams },
  )
  .put(
    '/:id/video/script',
    ({ body, cookie, params, status }) => {
      const company = companyOf(cookie) as Company
      const out = editScript(company.id, params.id, body.narration)
      return out.ok ? view(out.value) : status(out.status, { error: out.error })
    },
    {
      params: idParams,
      body: t.Object({
        narration: t.Array(t.String({ maxLength: 600 }), { maxItems: 6 }),
      }),
    },
  )
  .post(
    '/:id/video/audio',
    async ({ cookie, params, set, status }) => {
      const company = companyOf(cookie) as Company
      const out = await generateAudio(company.id, params.id)
      if (out.ok) return view(out.value)
      if ('retryAfter' in out) Object.assign(set.headers, failureHeaders(out))
      return status(out.status, { error: out.error })
    },
    { params: idParams },
  )
  /** La empresa escucha el audio antes de publicar. */
  .get(
    '/:id/video/audio',
    ({ cookie, params, set, status }) => {
      const company = companyOf(cookie) as Company
      const offer = offers.byId(params.id)
      if (!offer || offer.company_id !== company.id) {
        return status(404, { error: 'esa oferta no existe' })
      }
      const audio = readAudio(params.id)
      if (!audio) return status(404, { error: 'todavía no hay audio' })
      set.headers['content-type'] = audio.type
      set.headers['cache-control'] = 'private, no-store'
      return new Response(audio.bytes, {
        headers: set.headers as Record<string, string>,
      })
    },
    { params: idParams },
  )
  .post(
    '/:id/video/publish',
    ({ cookie, params, status }) =>
      answer(
        publishVideo((companyOf(cookie) as Company).id, params.id),
        status,
      ),
    { params: idParams },
  )
  .post(
    '/:id/video/unpublish',
    ({ cookie, params, status }) =>
      answer(
        unpublishVideo((companyOf(cookie) as Company).id, params.id),
        status,
      ),
    { params: idParams },
  )
  .delete(
    '/:id/video',
    ({ cookie, params, status }) => {
      const out = removeVideo((companyOf(cookie) as Company).id, params.id)
      return out.ok
        ? { status: 'ok' }
        : status(out.status, { error: out.error })
    },
    { params: idParams },
  )

function answer(
  out: VideoOutcome<VideoRecord>,
  status: (
    code: 404 | 409 | 403 | 422 | 429 | 502 | 503 | 504,
    body: { error: string },
  ) => unknown,
) {
  return out.ok ? view(out.value) : status(out.status, { error: out.error })
}

export const aiVideoPublic = new Elysia({ prefix: '/api/ai/offers' })
  .get(
    '/:id/video',
    ({ params, status }) => {
      const video = publicVideo(params.id)
      return video ?? status(404, { error: 'no encontrado' })
    },
    { params: idParams },
  )
  .get(
    '/:id/video/audio',
    ({ params, set, status }) => {
      if (!publicVideo(params.id))
        return status(404, { error: 'no encontrado' })
      const audio = readAudio(params.id)
      if (!audio) return status(404, { error: 'no encontrado' })
      set.headers['content-type'] = audio.type
      set.headers['cache-control'] = 'public, max-age=300'
      return new Response(audio.bytes, {
        headers: set.headers as Record<string, string>,
      })
    },
    { params: idParams },
  )

/** Las dos mitades, para montarlas con una sola línea en `index.ts`. */
export const aiVideo = new Elysia().use(aiVideoCompany).use(aiVideoPublic)
