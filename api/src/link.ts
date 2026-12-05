import { Elysia, t } from 'elysia'
import * as sync from './sync.ts'

/**
 * Sincronizar dispositivos sin cuenta. Ninguna ruta pide sesión ni la mira: lo
 * que autoriza es un token que solo conocen los navegadores enlazados y que
 * acá se compara por su sha256. Ver `docs/sync-dispositivos.md`.
 */
const TOKEN_HEADER = 'x-link-token'

const pairBody = t.Object({
  lookup: t.String({ maxLength: 64 }),
  wrapped: t.String({ maxLength: 512 }),
})
const claimBody = t.Object({ lookup: t.String({ maxLength: 64 }) })
const blobBody = t.Object({ blob: t.String({ maxLength: 800_000 }) })

const FAILURES = {
  invalid: [422, 'el pedido no es válido'],
  full: [429, 'hay demasiados enlaces ahora mismo, probá más tarde'],
  taken: [409, 'ese código ya está en uso, generá otro'],
  missing: [404, 'el código no existe, venció o ya se usó'],
} as const satisfies Record<sync.LinkFailure, readonly [number, string]>

export const link = new Elysia({ prefix: '/api/link' })
  .onAfterHandle(({ set }) => {
    set.headers['cache-control'] = 'no-store'
  })
  .onError(({ set }) => {
    set.headers['cache-control'] = 'no-store'
  })
  .post(
    '/pair',
    ({ body, status }) => {
      const created = sync.createPairing(body.lookup, body.wrapped)
      if (!created.ok) {
        const [code, error] = FAILURES[created.error]
        return status(code, { error })
      }
      return status(201, { ttl_seconds: created.value.ttlSeconds })
    },
    { body: pairBody },
  )
  .post(
    '/claim',
    ({ body, status }) => {
      const claimed = sync.claimPairing(body.lookup)
      if (!claimed.ok) {
        const [code, error] = FAILURES[claimed.error]
        return status(code, { error })
      }
      return { wrapped: claimed.value }
    },
    { body: claimBody },
  )
  .post(
    '/cancel',
    ({ body }) => {
      sync.cancelPairing(body.lookup)
      return { status: 'ok' }
    },
    { body: claimBody },
  )
  .get('/blob', ({ headers, status }) => {
    const found = sync.pullLinked(headers[TOKEN_HEADER] ?? '')
    if (!found.ok) {
      const [code, error] = FAILURES[found.error]
      return status(code, { error })
    }
    return found.value
  })
  .put(
    '/blob',
    ({ headers, body, status }) => {
      const saved = sync.pushLinked(headers[TOKEN_HEADER] ?? '', body.blob)
      if (!saved.ok) {
        const [code, error] = FAILURES[saved.error]
        return status(code, { error })
      }
      return { version: saved.value }
    },
    { body: blobBody },
  )
  .delete('/blob', ({ headers }) => {
    sync.clearLinked(headers[TOKEN_HEADER] ?? '')
    return { status: 'ok' }
  })
