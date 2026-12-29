import { decrypt, encrypt } from '../crypto.ts'
import type { Result } from '../types.ts'
import { db } from '../db.ts'

/**
 * BYOK: la empresa trae su propia clave y reemplaza la de JobIt para sus
 * pedidos. Se guarda cifrada con crypto.ts (AES-256-GCM) y sin clave de cifrado
 * configurada no se guarda nada: falla cerrado, nunca en claro.
 *
 * Ninguna función de acá devuelve la clave hacia afuera del proceso: la API
 * solo dice si hay una cargada.
 */
export const KEY_KINDS = ['text', 'voice'] as const
export type KeyKind = (typeof KEY_KINDS)[number]

const COLUMN: Record<KeyKind, string> = {
  text: 'byok_text_enc',
  voice: 'byok_voice_enc',
}

const MIN_KEY = 8
const MAX_KEY = 300

/** Mismo formato que las claves de empresa: sin espacios y de largo acotado. */
export function isValidKey(raw: string): boolean {
  const key = raw.trim()
  return key.length >= MIN_KEY && key.length <= MAX_KEY && !/\s/.test(key)
}

export async function saveKey(
  companyId: string,
  kind: KeyKind,
  raw: string,
): Promise<Result<true>> {
  const key = raw.trim()
  if (!isValidKey(key)) {
    return { ok: false, error: 'la clave no tiene un formato válido' }
  }

  const sealed = await encrypt(key)
  if (!sealed.ok) return sealed

  db().run(
    `INSERT INTO company_ai (company_id, ${COLUMN[kind]}, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(company_id) DO UPDATE SET
       ${COLUMN[kind]} = excluded.${COLUMN[kind]},
       updated_at = excluded.updated_at`,
    [companyId, sealed.value, new Date().toISOString()],
  )
  return { ok: true, value: true }
}

export const removeKey = (companyId: string, kind: KeyKind): boolean =>
  db().run(
    `UPDATE company_ai SET ${COLUMN[kind]} = '', updated_at = ? WHERE company_id = ? AND ${COLUMN[kind]} != ''`,
    [new Date().toISOString(), companyId],
  ).changes > 0

/** Si hay una clave propia cargada, sin descifrarla. */
export function hasKeys(companyId: string): Record<KeyKind, boolean> {
  const row = db()
    .query<{ text: string; voice: string }, [string]>(
      `SELECT byok_text_enc AS text, byok_voice_enc AS voice
         FROM company_ai WHERE company_id = ?`,
    )
    .get(companyId)
  return { text: !!row?.text, voice: !!row?.voice }
}

/** La clave en claro, solo para armar el cliente del proveedor. Null si no hay
 * o si no se puede descifrar (cambió la clave del servidor). */
export async function loadKey(
  companyId: string,
  kind: KeyKind,
): Promise<string | null> {
  const row = db()
    .query<{ sealed: string }, [string]>(
      `SELECT ${COLUMN[kind]} AS sealed FROM company_ai WHERE company_id = ?`,
    )
    .get(companyId)
  if (!row?.sealed) return null

  const opened = await decrypt(row.sealed, 'ia')
  return opened.ok ? opened.value : null
}
