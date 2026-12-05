import { Elysia, t } from 'elysia'
import * as accounts from '../company-accounts.ts'
import type { Company } from '../companies.ts'
import { COMPANY_COOKIE } from '../empresas.ts'
import { loadFeed } from '../feed.ts'
import { AI_KINDS, dailyLimit, textModel } from './config.ts'
import { draftDescription, suggestRequirements } from './drafts.ts'
import { KEY_KINDS, hasKeys, removeKey, saveKey } from './keys.ts'
import { planActive, planUntil } from './plan.ts'
import { textProviderFor, voiceProviderFor } from './providers.ts'
import type { Failure } from './service.ts'

/**
 * Las herramientas de IA de la empresa, desde su panel. Todo exige la sesión
 * de empresa; el plan y el tope diario los aplica `service.ts`.
 *
 * Ninguna respuesta devuelve una clave, ni siquiera la propia de la empresa:
 * `status` solo dice si hay una cargada.
 */
const tokenOf = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

const keyKindSchema = t.Union(KEY_KINDS.map((value) => t.Literal(value)))

const fieldsSchema = {
  title: t.String({ minLength: 3, maxLength: 200 }),
  category: t.Optional(t.String({ maxLength: 60 })),
  department: t.Optional(t.String({ maxLength: 120 })),
  city: t.Optional(t.String({ maxLength: 120 })),
  level: t.Optional(t.String({ maxLength: 20 })),
  remote: t.Optional(t.String({ maxLength: 20 })),
  job_type: t.Optional(t.String({ maxLength: 20 })),
  no_experience: t.Optional(t.Boolean()),
  notes: t.Optional(t.String({ maxLength: 1500 })),
}

/** El fallo de `service.ts` como respuesta HTTP. */
export const failureHeaders = (failure: Failure): Record<string, string> =>
  failure.retryAfter === undefined
    ? {}
    : { 'retry-after': String(failure.retryAfter) }

export const companyOf = (cookie: Record<string, { value?: unknown }>) =>
  accounts.sessionCompany(tokenOf(cookie[COMPANY_COOKIE]?.value))

export const aiCompany = new Elysia({ prefix: '/api/empresas/ai' })
  .guard({
    beforeHandle({ cookie, status }) {
      if (!companyOf(cookie)) return status(401, { error: 'sesión vencida' })
    },
  })
  /** Lo que la web necesita para mostrar o esconder las herramientas. */
  .get('/status', async ({ cookie }) => {
    const company = companyOf(cookie) as Company
    const [text, voice] = await Promise.all([
      textProviderFor(company.id),
      voiceProviderFor(company.id),
    ])
    return {
      plan: { active: planActive(company.id), until: planUntil(company.id) },
      text: text
        ? {
            available: true,
            provider: text.provider.name,
            model: text.provider.model,
            byok: text.byok,
          }
        : { available: false, provider: null, model: textModel(), byok: false },
      voice: voice
        ? {
            available: true,
            provider: voice.provider.name,
            model: voice.provider.model,
            byok: voice.byok,
          }
        : { available: false, provider: null, model: null, byok: false },
      keys: hasKeys(company.id),
      limits: Object.fromEntries(
        AI_KINDS.map((kind) => [kind, dailyLimit(kind)]),
      ),
    }
  })
  .put(
    '/key/:kind',
    async ({ body, cookie, params, status }) => {
      const company = companyOf(cookie) as Company
      const saved = await saveKey(company.id, params.kind, body.key)
      return saved.ok ? { status: 'ok' } : status(422, { error: saved.error })
    },
    {
      params: t.Object({ kind: keyKindSchema }),
      body: t.Object({ key: t.String({ maxLength: 400 }) }),
    },
  )
  .delete(
    '/key/:kind',
    ({ cookie, params }) => {
      const company = companyOf(cookie) as Company
      removeKey(company.id, params.kind)
      return { status: 'ok' }
    },
    { params: t.Object({ kind: keyKindSchema }) },
  )
  .post(
    '/description',
    async ({ body, cookie, set, status }) => {
      const company = companyOf(cookie) as Company
      const out = await draftDescription(company.id, body)
      if (out.ok) return out.value
      Object.assign(set.headers, failureHeaders(out))
      return status(out.status, { error: out.error })
    },
    { body: t.Object(fieldsSchema) },
  )
  .post(
    '/requirements',
    async ({ body, cookie, set, status }) => {
      const company = companyOf(cookie) as Company
      const feed = await loadFeed()
      const board = feed.ok ? feed.value.jobs : []
      const out = await suggestRequirements(company.id, board, {
        ...body,
        excludeId: body.exclude_id,
      })
      if (out.ok) return out.value
      Object.assign(set.headers, failureHeaders(out))
      return status(out.status, { error: out.error })
    },
    {
      body: t.Object({
        ...fieldsSchema,
        description: t.Optional(t.String({ maxLength: 4000 })),
        exclude_id: t.Optional(t.String({ maxLength: 64 })),
      }),
    },
  )
