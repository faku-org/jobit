import { Elysia, t } from 'elysia'
import { type Limit, clientKey, take } from '../limit.ts'
import { MAX_QUESTION, MIN_QUESTION, answerFaq, faqInfo } from './faq.ts'
import { failureHeaders } from './routes.ts'

/**
 * El asistente de preguntas de una oferta, abierto a quien busca trabajo (sin
 * cuenta). Lo que lo limita: que la oferta sea de una empresa aprobada con plan
 * de IA, el aviso previo aceptado, un tope por IP y el tope diario de la empresa.
 *
 * La pregunta no se guarda ni se registra: no pasa por `events.ts`, no se
 * cachea y no se escribe en ningún log.
 */
const ASK_LIMIT: Limit = { windowMs: 10 * 60_000, max: 10 }

export const aiFaq = new Elysia({ prefix: '/api/ai' })
  /** Si la oferta ofrece el asistente y a quién iría la pregunta: es lo que la
   * web muestra en el aviso antes de dejar escribir. */
  .get(
    '/offers/:id/faq',
    async ({ params, status }) => {
      const info = await faqInfo(params.id)
      if (!info) return status(404, { error: 'no encontrado' })
      return {
        ...info,
        max_question: MAX_QUESTION,
        min_question: MIN_QUESTION,
      }
    },
    { params: t.Object({ id: t.String({ maxLength: 64 }) }) },
  )
  .post(
    '/offers/:id/faq',
    async ({ body, params, request, server, set, status }) => {
      if (body.accepted !== true) {
        return status(422, {
          error: 'primero tenés que aceptar que un tercero procese la pregunta',
        })
      }

      const key = clientKey(
        request,
        server?.requestIP(request)?.address ?? null,
      )
      const allowance = take(`faq:${key}`, ASK_LIMIT)
      if (!allowance.ok) {
        set.headers['retry-after'] = String(allowance.retryAfter)
        return status(429, {
          error: 'hiciste muchas preguntas, probá más tarde',
        })
      }

      const out = await answerFaq(params.id, body.question)
      if (out.ok) return out.value
      if (out.status !== 404 && out.status !== 422) {
        Object.assign(set.headers, failureHeaders(out))
      }
      return status(out.status, { error: out.error })
    },
    {
      params: t.Object({ id: t.String({ maxLength: 64 }) }),
      body: t.Object({
        question: t.String({ maxLength: 1000 }),
        accepted: t.Boolean(),
      }),
    },
  )
