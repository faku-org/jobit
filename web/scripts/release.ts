import { readFileSync, writeFileSync } from 'node:fs'
import { latestVersion } from '../src/lib/changelog/index.ts'

/**
 * Pone la versión de `package.json` en la de la última entrada del changelog.
 * Los PR no tocan `package.json`: la versión se cierra al terminar la tanda.
 */
const path = new URL('../../package.json', import.meta.url)
const manifest = JSON.parse(readFileSync(path, 'utf8')) as { version: string }

if (manifest.version === latestVersion) {
  console.log(`release: ya está en ${latestVersion}`)
} else {
  manifest.version = latestVersion
  writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  console.log(`release: ${latestVersion}`)
}
