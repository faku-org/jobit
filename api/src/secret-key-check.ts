import { clavesSocket } from './crypto.ts'
import { checkWithClaves, verifySecretKey } from './secret-key.ts'

/**
 * `bun run --cwd api key:check`: verifica, sin generar ni tocar nada, que la
 * clave configurada descifra los datos cifrados que ya existen en la base.
 * Sale con código 1 si hay ciphertext y la clave falta, es inválida o no
 * descifra una muestra. Con `CLAVES_SOCKET` le pregunta a `jobit-claves` por
 * todos los valores, no solo una muestra. Nunca imprime la clave.
 */
if (clavesSocket()) {
  const found = await checkWithClaves(undefined, true)
  if (!found.ok) {
    console.error(`[jobit] no se descifra: ${found.failed.join(', ')}`)
    process.exit(1)
  }
  console.log(`[jobit] ${found.checked} datos cifrados, todos se descifran`)
  process.exit(0)
}

const checked = verifySecretKey()
const origin =
  checked.mode === 'file'
    ? (checked.path ?? 'secret.key')
    : checked.mode === 'inline'
      ? 'JOBIT_SECRET_KEY'
      : 'base en memoria'
const columns =
  checked.encryptedColumns.length > 0
    ? `; datos cifrados en ${checked.encryptedColumns.join(', ')}`
    : '; sin datos cifrados todavía'

if (checked.ok) {
  console.log(`[jobit] clave de cifrado ok (${origin})${columns}`)
} else {
  console.error(`[jobit] clave de cifrado NO válida (${origin})${columns}`)
  if (checked.error) console.error(`[jobit] ${checked.error}`)
  process.exit(1)
}
