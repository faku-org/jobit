import { Elysia, t } from 'elysia'
import { SESSION_COOKIE } from './account.ts'
import * as applications from './applications.ts'
import * as accounts from './company-accounts.ts'
import * as conversation from './conversation.ts'
import type { Company } from './companies.ts'
import { COMPANY_COOKIE } from './empresas.ts'
import * as offers from './offers.ts'
import * as questions from './offer-questions.ts'
import { type CookieJar, tokenOf } from './session.ts'
import * as users from './users.ts'

/**
 * Las postulaciones con preguntas: las rutas de las dos puntas (quien busca y
 * la empresa) y nada más. La lógica vive en `offer-questions.ts` y
 * `applications.ts`; acá solo se decide quién puede qué.
 *
 * Es un plugin aparte, con rutas completas, para no tocar `empresas.ts`: las
 * de la empresa cuelgan de `/api/empresas` porque ahí tiene su cookie
 * (`jobit_company`, path propio) y el rate limit del panel.
 */

const NO_SESSION = 'sesión vencida'
const NO_OFFER = 'esa oferta no existe'

const companyOf = (cookie: unknown): Company | null =>
  accounts.sessionCompany(tokenOf((cookie as CookieJar)[COMPANY_COOKIE]?.value))

const userOf = (cookie: unknown): users.User | null =>
  users.sessionUser(tokenOf((cookie as CookieJar)[SESSION_COOKIE]?.value))

/** La oferta, solo si es de esa empresa. La ajena responde igual que la que no existe. */
const ownOffer = (offerId: string, company: Company): offers.Offer | null => {
  const offer = offers.byId(offerId)
  return offer && offer.company_id === company.id ? offer : null
}

/** Lo que se puede ver sin cuenta: la oferta publicada de una empresa aprobada. */
const visibleOffer = (offerId: string): offers.Offer | null => {
  const offer = offers.byId(offerId)
  return offer &&
    offer.status === 'published' &&
    offer.company_status === 'approved'
    ? offer
    : null
}

/** El filtro del panel: un objeto `{pregunta: respuesta}` en JSON, o nada. */
const parseFilter = (raw: string | undefined): questions.AnswerFilter => {
  if (!raw) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {}
    }
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    )
  } catch {
    return {}
  }
}

type ConversationAction = 'propose' | 'accept' | 'decline' | 'cut'

/** Proponer, aceptar, rechazar o cortar la conversación, desde una punta. */
const conversationAct = (
  applicationId: string,
  from: conversation.Side,
  action: ConversationAction,
  body: { block?: boolean },
) =>
  action === 'propose'
    ? conversation.propose(applicationId, from)
    : action === 'accept'
      ? conversation.accept(applicationId, from)
      : action === 'decline'
        ? conversation.decline(applicationId, from)
        : conversation.cut(applicationId, from, body.block === true)

const applyBody = t.Object({
  answers: t.Optional(t.Record(t.String(), t.String({ maxLength: 400 }))),
  message: t.Optional(t.String({ maxLength: applications.MAX_MESSAGE * 2 })),
})

const questionsBody = t.Object({
  questions: t.Array(t.Any(), { maxItems: questions.MAX_QUESTIONS }),
})

export const postulaciones = new Elysia()
  /**
   * Quien busca ve las preguntas y los requisitos antes de postularse, sin
   * cuenta: decidir si le cierran no tiene por qué costar un registro. Una
   * oferta sin preguntas, ajena, borrador o de una empresa no aprobada
   * contesta lo mismo: lista vacía.
   */
  .get('/api/offers/:id/questions', ({ params }) => ({
    questions: visibleOffer(params.id) ? questions.forOffer(params.id) : [],
  }))
  /** Las de la empresa: leer y reemplazar, siempre acotado a su oferta. */
  .get('/api/empresas/offers/:id/questions', ({ params, cookie, status }) => {
    const company = companyOf(cookie)
    if (!company) return status(401, { error: NO_SESSION })
    if (!ownOffer(params.id, company)) {
      return status(404, { error: NO_OFFER })
    }
    return { questions: questions.forOffer(params.id) }
  })
  .put(
    '/api/empresas/offers/:id/questions',
    ({ params, body, cookie, status }) => {
      const company = companyOf(cookie)
      if (!company) return status(401, { error: NO_SESSION })
      if (!ownOffer(params.id, company)) {
        return status(404, { error: NO_OFFER })
      }

      const saved = questions.save(params.id, body.questions)
      return saved.ok
        ? { questions: saved.value }
        : status(422, { error: saved.error })
    },
    { body: questionsBody },
  )
  /**
   * Postularse desde JobIt pide cuenta (buscar y el aviso original no). Las
   * respuestas y el mensaje se guardan cifrados; `unmet` le dice a la persona
   * qué requisitos no cumple, pero decidir es de la empresa.
   */
  .post(
    '/api/offers/:id/apply',
    async ({ params, body, cookie, status }) => {
      const user = userOf(cookie)
      if (!user)
        return status(401, { error: 'entrá con tu cuenta para postularte' })

      const sent = await applications.submit(params.id, user.id, body)
      if (sent.ok) return status(201, sent.value)
      return status(
        sent.error === 'esa oferta no existe'
          ? 404
          : sent.error === 'ya te postulaste a esta oferta'
            ? 409
            : 422,
        { error: sent.error },
      )
    },
    { body: applyBody },
  )
  /** Lo de la persona: sus postulaciones (sin respuestas) y los avisos. */
  .get('/api/me/applications', ({ cookie, status }) => {
    const user = userOf(cookie)
    if (!user) return status(401, { error: 'sesión vencida' })
    return {
      applications: applications.forUser(user.id),
      notices: applications.noticesFor(user.id),
    }
  })
  /** El detalle de una postulación propia, con las respuestas: para
   * exportársela uno mismo. Solo su dueño; el resto, 404. */
  .get('/api/me/applications/:id', async ({ params, cookie, status }) => {
    const user = userOf(cookie)
    if (!user) return status(401, { error: 'sesión vencida' })
    const detail = await applications.forUserDetail(user.id, params.id)
    return detail ? detail : status(404, { error: 'esa postulación no existe' })
  })
  /** Retirar la postulación la borra del servidor. */
  .delete('/api/me/applications/:id', ({ params, cookie, status }) => {
    const user = userOf(cookie)
    if (!user) return status(401, { error: 'sesión vencida' })
    return applications.withdraw(params.id, user.id)
      ? { ok: true }
      : status(404, { error: 'esa postulación no existe' })
  })
  .delete('/api/me/application-notices/:id', ({ params, cookie, status }) => {
    const user = userOf(cookie)
    if (!user) return status(401, { error: 'sesión vencida' })
    return applications.dismissNotice(params.id, user.id)
      ? { ok: true }
      : status(404, { error: 'ese aviso no existe' })
  })
  /**
   * El panel de la empresa: las postulaciones de una oferta suya, con los
   * requisitos que no cumplen marcados. `filter` es un JSON `{pregunta:
   * respuesta}`; uno que no se entiende se ignora en vez de romper el listado.
   */
  .get(
    '/api/empresas/offers/:id/applications',
    async ({ params, query, cookie, status }) => {
      const company = companyOf(cookie)
      if (!company) return status(401, { error: NO_SESSION })
      if (!ownOffer(params.id, company)) {
        return status(404, { error: NO_OFFER })
      }
      return {
        questions: questions.forOffer(params.id),
        applications: await applications.listForOffer(
          params.id,
          parseFilter(query.filter),
        ),
      }
    },
    { query: t.Object({ filter: t.Optional(t.String({ maxLength: 2000 })) }) },
  )
  /**
   * Descarte en bloque: los ids que se marcaron, o todas las que no cumplen un
   * requisito. Solo toca postulaciones de esa oferta; cada una borra y avisa
   * igual que el descarte de a una.
   */
  .post(
    '/api/empresas/offers/:id/applications/discard',
    async ({ params, body, cookie, status }) => {
      const company = companyOf(cookie)
      if (!company) return status(401, { error: NO_SESSION })
      if (!ownOffer(params.id, company)) {
        return status(404, { error: NO_OFFER })
      }

      const ids = new Set(body.ids ?? [])
      if (body.unmet === true) {
        for (const found of await applications.listForOffer(params.id)) {
          if (found.unmet.length > 0) ids.add(found.id)
        }
      }
      return { discarded: applications.discardMany(params.id, [...ids]) }
    },
    {
      body: t.Object({
        ids: t.Optional(t.Array(t.String(), { maxItems: 500 })),
        unmet: t.Optional(t.Boolean()),
      }),
    },
  )
  /**
   * La empresa descarta una postulación de una oferta suya: se borra del
   * servidor y la persona recibe un aviso. La de otra empresa responde 404.
   */
  .delete('/api/empresas/applications/:id', ({ params, cookie, status }) => {
    const company = companyOf(cookie)
    if (!company) return status(401, { error: NO_SESSION })

    const offerId = applications.offerOf(params.id)
    if (!offerId || !ownOffer(offerId, company)) {
      return status(404, { error: 'esa postulación no existe' })
    }
    applications.discard(params.id)
    return { ok: true }
  })
  /**
   * La conversación de una postulación (`conversation.ts`): la ve y la escribe
   * cada punta solo en la suya. Conservarla (que sobreviva a la purga) pide
   * que las dos acepten: una propone y la otra acepta; cualquiera la corta.
   */
  .get(
    '/api/me/applications/:id/conversation',
    async ({ params, cookie, status }) => {
      const user = userOf(cookie)
      if (!user) return status(401, { error: 'sesión vencida' })
      if (applications.ownerOf(params.id) !== user.id) {
        return status(404, { error: 'esa postulación no existe' })
      }
      const thread = await conversation.thread(params.id)
      return thread
        ? thread
        : status(404, { error: 'esa postulación no existe' })
    },
  )
  .post(
    '/api/me/applications/:id/conversation/messages',
    async ({ params, body, cookie, status }) => {
      const user = userOf(cookie)
      if (!user) return status(401, { error: 'sesión vencida' })
      if (applications.ownerOf(params.id) !== user.id) {
        return status(404, { error: 'esa postulación no existe' })
      }
      const sent = await conversation.send(params.id, 'applicant', body.body)
      return sent.ok
        ? status(201, sent.value)
        : status(sent.error === 'esa postulación no existe' ? 404 : 422, {
            error: sent.error,
          })
    },
    {
      body: t.Object({ body: t.String({ maxLength: conversation.MAX_BODY }) }),
    },
  )
  .post(
    '/api/me/applications/:id/conversation/:action',
    async ({ params, body, cookie, status }) => {
      const user = userOf(cookie)
      if (!user) return status(401, { error: 'sesión vencida' })
      if (applications.ownerOf(params.id) !== user.id) {
        return status(404, { error: 'esa postulación no existe' })
      }
      const acted = conversationAct(params.id, 'applicant', params.action, body)
      if (!acted.ok) {
        return status(acted.error === 'esa postulación no existe' ? 404 : 422, {
          error: acted.error,
        })
      }
      return (
        (await conversation.thread(params.id)) ??
        status(404, { error: 'esa postulación no existe' })
      )
    },
    {
      body: t.Object({ block: t.Optional(t.Boolean()) }),
      params: t.Object({
        id: t.String(),
        action: t.Union([
          t.Literal('propose'),
          t.Literal('accept'),
          t.Literal('decline'),
          t.Literal('cut'),
        ]),
      }),
    },
  )
  .get(
    '/api/empresas/applications/:id/conversation',
    async ({ params, cookie, status }) => {
      const company = companyOf(cookie)
      if (!company) return status(401, { error: NO_SESSION })
      const offerId = applications.offerOf(params.id)
      if (!offerId || !ownOffer(offerId, company)) {
        return status(404, { error: 'esa postulación no existe' })
      }
      const thread = await conversation.thread(params.id)
      return thread
        ? thread
        : status(404, { error: 'esa postulación no existe' })
    },
  )
  .post(
    '/api/empresas/applications/:id/conversation/messages',
    async ({ params, body, cookie, status }) => {
      const company = companyOf(cookie)
      if (!company) return status(401, { error: NO_SESSION })
      const offerId = applications.offerOf(params.id)
      if (!offerId || !ownOffer(offerId, company)) {
        return status(404, { error: 'esa postulación no existe' })
      }
      const sent = await conversation.send(params.id, 'company', body.body)
      return sent.ok
        ? status(201, sent.value)
        : status(sent.error === 'esa postulación no existe' ? 404 : 422, {
            error: sent.error,
          })
    },
    {
      body: t.Object({ body: t.String({ maxLength: conversation.MAX_BODY }) }),
    },
  )
  .post(
    '/api/empresas/applications/:id/conversation/:action',
    async ({ params, body, cookie, status }) => {
      const company = companyOf(cookie)
      if (!company) return status(401, { error: NO_SESSION })
      const offerId = applications.offerOf(params.id)
      if (!offerId || !ownOffer(offerId, company)) {
        return status(404, { error: 'esa postulación no existe' })
      }
      const acted = conversationAct(params.id, 'company', params.action, body)
      if (!acted.ok) {
        return status(acted.error === 'esa postulación no existe' ? 404 : 422, {
          error: acted.error,
        })
      }
      return (
        (await conversation.thread(params.id)) ??
        status(404, { error: 'esa postulación no existe' })
      )
    },
    {
      body: t.Object({ block: t.Optional(t.Boolean()) }),
      params: t.Object({
        id: t.String(),
        action: t.Union([
          t.Literal('propose'),
          t.Literal('accept'),
          t.Literal('decline'),
          t.Literal('cut'),
        ]),
      }),
    },
  )
