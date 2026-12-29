import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'bun:test'
import { DOMAINS } from './egress-proxy'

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
  test('están los de las etapas 1, 2 y 4', () => {
    expect(containers.sort()).toEqual([
      'jobit-alerts.container',
      'jobit-api.container',
      'jobit-lector.container',
      'jobit-mcp.container',
      'jobit-proxy.container',
      'jobit-purge.container',
    ])
  })

  test.each(containers)('%s corre encerrado', (file) => {
    expect(values(file, 'ReadOnly')).toEqual(['true'])
    expect(values(file, 'DropCapability')).toEqual(['all'])
    expect(values(file, 'NoNewPrivileges')).toEqual(['true'])
    expect(values(file, 'AddCapability')).toEqual([])
    // PodmanArgs puede abrir cualquier cosa: solo tapar rutas y pasar las
    // variables que cada unidad recorta de api/.env.
    for (const arg of values(file, 'PodmanArgs')) {
      expect(arg).toMatch(
        /^--security-opt=mask=\/srv\/jobit\/[^ ]+$|^--env-file=%t\/jobit-(alerts|proxy)\.env$/,
      )
    }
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

  test.each(['jobit-purge.container', 'jobit-alerts.container'])(
    '%s no ve la clave ni api/.env',
    (file) => {
      const masked = values(file, 'PodmanArgs').flatMap((arg) =>
        arg.replace('--security-opt=mask=', '').split(':'),
      )
      expect(masked).toContain('/srv/jobit/data/secret.key')
      expect(masked).toContain('/srv/jobit/api/.env')
      expect(values(file, 'EnvironmentFile')).toEqual([])
    },
  )

  // Un archivo nuevo de la API en data/ tiene que taparse en las tareas.
  test.each(['jobit-purge.container', 'jobit-alerts.container'])(
    '%s tapa todo lo que api/.env.example pone en data/',
    (file) => {
      const example = readFileSync(join(dir, '../../api/.env.example'), 'utf8')
      const paths = [...example.matchAll(/^# ([A-Z_]+)=\.\.\/data\/(\S+)$/gm)]
        .filter(([, name]) => name !== 'DB_FILE')
        // Las alertas mandan correo: necesitan su token.
        .filter(
          ([, name]) =>
            name !== 'CLOUDFLARE_EMAIL_TOKEN_FILE' ||
            file !== 'jobit-alerts.container',
        )
        .map(([, , path]) => `/srv/jobit/data/${path}`)
      expect(paths).toContain('/srv/jobit/data/stats-source.token')
      const masked = values(file, 'PodmanArgs').flatMap((arg) =>
        arg.replace('--security-opt=mask=', '').split(':'),
      )
      expect(masked).toEqual(expect.arrayContaining(paths))
    },
  )

  test('la purga no tiene red', () => {
    expect(values('jobit-purge.container', 'Network')).toEqual(['none'])
  })

  test('solo el proxy y el lector tienen salida a internet', () => {
    const outside = containers.filter((file) =>
      values(file, 'Network').includes('jobit-salida.network'),
    )
    expect(outside.sort()).toEqual([
      'jobit-lector.container',
      'jobit-proxy.container',
    ])
  })

  // Dos contenedores en una red se alcanzan: cada par tiene la suya.
  test.each([
    ['jobit-api-proxy.network', ['api', 'proxy']],
    ['jobit-alerts-proxy.network', ['alerts', 'proxy']],
    ['jobit-api-lector.network', ['api', 'lector']],
    ['jobit-interna.network', ['api', 'mcp']],
  ])('%s no tiene internet y junta solo a los suyos', (network, members) => {
    expect(values(network, 'Internal')).toEqual(['true'])
    expect(
      containers
        .filter((file) => values(file, 'Network').includes(network))
        .sort(),
    ).toEqual(members.map((name) => `jobit-${name}.container`))
    if (network !== 'jobit-interna.network') {
      expect(values(network, 'Options')).toEqual(['isolate=strict'])
    }
  })

  test.each([
    ['jobit-proxy.container', '0:20000:4096'],
    ['jobit-lector.container', '0:30000:4096'],
  ])('%s no ve datos ni secretos', (file, map) => {
    for (const volume of values(file, 'Volume')) {
      const [path, , mode] = volume.split(':')
      expect(path).not.toMatch(/\/data\b|\.env/)
      expect(mode).toBe('ro')
    }
    expect(values(file, 'EnvironmentFile')).toEqual([])
    expect(values(file, 'Secret')).toEqual([])
    expect(values(file, 'UIDMap')).toEqual([map])
    expect(values(file, 'GIDMap')).toEqual([map])
  })

  test('la API y las alertas salen por el proxy', () => {
    for (const file of ['jobit-api.container', 'jobit-alerts.container']) {
      expect(values(file, 'Environment')).toContain(
        'HTTPS_PROXY=http://jobit-proxy:3128',
      )
    }
    expect(values('jobit-api.container', 'Environment')).toContain(
      'LECTOR_URL=http://jobit-lector:3310',
    )
  })

  // cambiar.sh lee la lista con sed para avisar antes de tocar nada.
  test('cambiar.sh puede leer la lista de dominios', () => {
    const lines = readFileSync(
      join(dir, '../../api/src/egress-proxy.ts'),
      'utf8',
    )
      .split('\n')
      .flatMap(
        (line) => /^ {2}'([a-z0-9.-]+)',$/.exec(line.trimEnd())?.[1] ?? [],
      )
    expect(lines).toEqual([...DOMAINS])
  })

  // Las alertas reciben solo las variables de una lista. Si el correo empieza a
  // leer otra y no se agrega, deja de andar sin avisar.
  test('las alertas reciben todo lo que lee mail.ts', () => {
    const read = (path: string): string =>
      readFileSync(join(dir, '../..', path), 'utf8')
    const used = [
      ...read('api/src/mail.ts').matchAll(/process\.env\.([A-Z_]+)/g),
    ]
      .map((match) => match[1] ?? '')
      // Solo para desarrollo.
      .filter((name) => name !== 'ADMIN_INSECURE_COOKIES')
    for (const path of [
      'deploy/podman/jobit-alerts.container',
      'deploy/podman/verificar.sh',
    ]) {
      const list = /MAIL_PROVIDER\|[A-Z_|]+/.exec(read(path))?.[0].split('|')
      expect(list).toEqual(expect.arrayContaining(used))
    }
  })
})

describe('jobit-claves', () => {
  const lines = (file: string): string[] =>
    readFileSync(join(dir, 'claves', file), 'utf8')
      .split('\n')
      .filter((line) => line !== '' && !line.startsWith('#'))

  test('corre con su usuario, sin red y sin ver los datos', () => {
    expect(lines('jobit-claves.service')).toEqual(
      expect.arrayContaining([
        'User=jobit-claves',
        'PrivateNetwork=yes',
        'RestrictAddressFamilies=AF_UNIX',
        'ProtectSystem=strict',
        'ReadWritePaths=/run/jobit-claves',
        'InaccessiblePaths=-/srv/jobit -/var/lib/jobit -/var/www',
        'NoNewPrivileges=yes',
        'CapabilityBoundingSet=',
      ]),
    )
  })

  test('a la API le suma el socket y nada más', () => {
    expect(lines('10-claves.conf')).toEqual([
      '[Container]',
      'Volume=/run/jobit-claves:/run/jobit-claves:ro',
      'Environment=CLAVES_SOCKET=/run/jobit-claves/claves.sock',
    ])
  })

  test('su código no importa nada del repo: se copia solo', () => {
    const source = readFileSync(
      join(dir, '../../api/src/claves-server.ts'),
      'utf8',
    )
    const imports = [...source.matchAll(/from '([^']+)'/g)].map((m) => m[1])
    expect(imports).toEqual(['node:fs'])
  })
})
