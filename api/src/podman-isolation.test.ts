import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'bun:test'

/**
 * Guardarraíles del encierro de docs/contenedores.md.
 *
 * Lo que separa a cada contenedor son unas pocas líneas de deploy/podman/. Un
 * montaje de más o una red de más no rompen nada a la vista: todo sigue
 * andando, solo que el MCP pasa a poder leer la base. Estos tests lo frenan
 * antes; `deploy/podman/verificar.sh` comprueba lo mismo sobre lo que corre.
 */

const dir = join(
  fileURLToPath(new URL('../..', import.meta.url)),
  'deploy/podman',
)
const files = readdirSync(dir)
const containers = files.filter((name) => name.endsWith('.container'))

/** Los valores de una clave de una unidad de Quadlet, en orden. */
function values(file: string, key: string): string[] {
  return readFileSync(join(dir, file), 'utf8')
    .split('\n')
    .filter((line) => line.startsWith(`${key}=`))
    .map((line) => line.slice(key.length + 1))
}

describe('contenedores de Podman', () => {
  test('están los dos de la etapa 1', () => {
    expect(containers.sort()).toEqual([
      'jobit-api.container',
      'jobit-mcp.container',
    ])
  })

  test.each(containers)('%s corre encerrado', (file) => {
    expect(values(file, 'ReadOnly')).toEqual(['true'])
    expect(values(file, 'DropCapability')).toEqual(['all'])
    expect(values(file, 'NoNewPrivileges')).toEqual(['true'])
    expect(values(file, 'AddCapability')).toEqual([])
    expect(values(file, 'PodmanArgs')).toEqual([])
  })

  test.each(containers)('%s fija la imagen por digest', (file) => {
    expect(values(file, 'Image')).toHaveLength(1)
    expect(values(file, 'Image')[0]).toMatch(/@sha256:[0-9a-f]{64}$/)
  })

  test.each(containers)('%s publica solo en loopback', (file) => {
    for (const port of values(file, 'PublishPort')) {
      expect(port).toStartWith('127.0.0.1:')
    }
  })

  test.each(containers)('%s no puede escribir código', (file) => {
    const writable = values(file, 'Volume')
      .filter((volume) => !volume.endsWith(':ro'))
      .map((volume) => volume.split(':')[0] ?? '')
    for (const path of writable) {
      expect(['/srv/jobit/data', '/srv/jobit/worker/output']).toContain(path)
    }
  })

  test('el MCP no ve datos ni secretos', () => {
    const mounts = values('jobit-mcp.container', 'Volume').map(
      (volume) => volume.split(':')[0],
    )
    expect(mounts).toEqual([
      '/srv/jobit/package.json',
      '/srv/jobit/node_modules',
      '/srv/jobit/mcp',
    ])
    expect(values('jobit-mcp.container', 'EnvironmentFile')).toEqual([])
    expect(values('jobit-mcp.container', 'Secret')).toEqual([])
  })

  test('el MCP solo está en la red sin internet', () => {
    expect(values('jobit-mcp.container', 'Network')).toEqual([
      'jobit-interna.network',
    ])
    expect(values('jobit-interna.network', 'Internal')).toEqual(['true'])
  })

  test('el MCP no corre con el UID de jobit', () => {
    expect(values('jobit-mcp.container', 'UserNS')).toEqual([])
    expect(values('jobit-mcp.container', 'UIDMap')).toEqual(['0:10000:4096'])
    expect(values('jobit-mcp.container', 'GIDMap')).toEqual(['0:10000:4096'])
  })
})
