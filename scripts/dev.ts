/**
 * Runner de desarrollo: levanta la API y la web y deja que UN Ctrl+C pare
 * todo.
 *
 * Reemplaza a `bun run --filter '*' dev`, que no sirve para esto: en Windows
 * Ctrl+C (y `taskkill` sin `/F`) no llega a los procesos hijos que Bun
 * spawneó — quedan `vite`/`node` huérfanos con el puerto tomado y la
 * terminal colgada hasta cerrarla a la fuerza. Acá cada hijo se spawnea
 * directo, su salida se reenvía con prefijo, y ante SIGINT/SIGTERM/SIGHUP se
 * mata el ÁRBOL completo de cada uno (`taskkill /T /F` en Windows, grupo de
 * procesos en Unix) antes de salir.
 *
 * Ruido: por defecto `LOG_LEVEL=warn`. Los hijos reciben ese nivel (la API
 * omite su banner de detalle, Vite baja a `logLevel: warn`), este runner
 * descarta el eco de comandos de Bun (`$ bun run ...`, `Exited with code 0`)
 * y los avisos repetidos de `--hot` por archivos fuera del workspace, y deja
 * solo las URLs, los errores y lo que haya que mirar. `LOG_LEVEL=info`
 * (o `debug`) vuelve a mostrar todo como antes.
 *
 * Puertos: `DEV_API_PORT` / `DEV_WEB_PORT` (defecto 3000 / 5173). Al
 * `bun run dev` de cada workspace se le pasa el `PORT` y el proxy que le
 * toca, así no se pisan entre sí ni hace falta exportar nada.
 */

import { join } from 'node:path'

const IS_WINDOWS = process.platform === 'win32'

export type LogLevel = 'error' | 'warn' | 'info' | 'debug'

const LEVELS: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
}

/** Nivel pedido por entorno; lo que no se reconoce cae a `warn` en el runner. */
export function parseLevel(raw: string | undefined): LogLevel {
  const value = raw?.toLowerCase()
  return value === 'error' ||
    value === 'warn' ||
    value === 'info' ||
    value === 'debug'
    ? value
    : 'warn'
}

/**
 * Líneas que son ruido del andamiaje, no del programa: el eco `$ ...` que
 * Bun imprime al correr cada script, su `Exited with code 0` de los pre/post
 * y el aviso de `--hot` repetido una vez por cada archivo que la API importa
 * desde `worker/` (fuera de su directorio, así que nunca los va a mirar: es
 * el mismo aviso 13 veces). Los errores de verdad no matchean ninguno.
 */
export function isNoisyLine(line: string): boolean {
  return (
    /^\$ /.test(line) ||
    line.includes('Exited with code 0') ||
    line.includes('is not in the project directory and will not be watched')
  )
}

interface ChildSpec {
  name: string
  cwd: string
  env: Record<string, string>
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Mata el árbol de un hijo. En Windows no hay señal que llegue a un proceso
 * de consola hijo (`taskkill` sin `/F` no lo toca, verificado), así que es
 * siempre `taskkill /T /F` sobre el hijo directo: el árbol muere entero.
 */
function killTree(pid: number, force: boolean): void {
  if (IS_WINDOWS) {
    Bun.spawnSync(['taskkill', '/PID', String(pid), '/T', '/F'], {
      stdout: 'ignore',
      stderr: 'ignore',
    })
    return
  }
  const signal = force ? 'SIGKILL' : 'SIGTERM'
  try {
    /** Grupo completo: los hijos se spawnearon `detached`, son su líder. */
    process.kill(-pid, signal)
  } catch {
    try {
      process.kill(pid, signal)
    } catch {
      /** Ya salió: nada que matar. */
    }
  }
}

async function main(): Promise<void> {
  const level = parseLevel(process.env.LOG_LEVEL)
  const debug = level === 'debug'
  const apiPort = Number(process.env.DEV_API_PORT ?? process.env.PORT ?? 3000)
  const webPort = Number(process.env.DEV_WEB_PORT ?? 5173)

  const specs: ChildSpec[] = [
    {
      name: 'api',
      cwd: join(import.meta.dir, '..', 'api'),
      env: {
        LOG_LEVEL: level,
        PORT: String(apiPort),
        /* La ficha `/empleo/:id` se pide por Vite, que sirve la isla como
         * entrada de su dev server: sin manifest, la API necesita esta pista
         * para incluir el `<script>` y que JobFit, aura y mapa carguen en
         * desarrollo. */
        ISLAND_SRC: process.env.ISLAND_SRC ?? '/src/islands/job.ts',
        ...((process.env.CORS_ORIGIN ?? '') === ''
          ? { CORS_ORIGIN: `http://localhost:${webPort}` }
          : {}),
      },
    },
    {
      name: 'web',
      cwd: join(import.meta.dir, '..', 'web'),
      env: {
        LOG_LEVEL: level,
        PORT: String(webPort),
        API_URL: process.env.API_URL ?? `http://127.0.0.1:${apiPort}`,
      },
    },
  ]

  interface Child {
    spec: ChildSpec
    proc: ReturnType<typeof Bun.spawn>
  }
  const children: Child[] = []
  let stopping = false

  const forceKillAll = (): void => {
    for (const child of children) killTree(child.proc.pid, true)
  }

  const shutdown = async (exitCode: number): Promise<void> => {
    if (stopping) {
      forceKillAll()
      process.exit(exitCode || 130)
    }
    stopping = true
    for (const child of children) killTree(child.proc.pid, false)
    await Promise.race([
      Promise.all(children.map((child) => child.proc.exited)),
      sleep(3000),
    ])
    forceKillAll()
    process.exit(exitCode)
  }

  /** Segundo Ctrl+C: no esperar, matar y salir. */
  const onSignal = (signal: NodeJS.Signals): void => {
    void shutdown(signal === 'SIGINT' ? 130 : 143)
  }
  process.on('SIGINT', onSignal)
  process.on('SIGTERM', onSignal)
  process.on('SIGHUP', onSignal)

  const emit = (
    name: string,
    line: string,
    stream: { write: (text: string) => void },
  ): void => {
    if (!debug && isNoisyLine(line)) return
    stream.write(`${name.padEnd(4)} ${line}\n`)
  }

  const pump = async (
    name: string,
    stream: ReadableStream<Uint8Array> | null,
    out: { write: (text: string) => void },
  ): Promise<void> => {
    if (!stream) return
    const decoder = new TextDecoder()
    let buffer = ''
    try {
      for await (const chunk of stream) {
        buffer += decoder.decode(chunk, { stream: true })
        let at = buffer.indexOf('\n')
        while (at >= 0) {
          emit(name, buffer.slice(0, at).replace(/\r$/, ''), out)
          buffer = buffer.slice(at + 1)
          at = buffer.indexOf('\n')
        }
      }
    } catch {
      /** El stream se cortó porque el hijo murió: el resto ya se imprimió. */
    }
    buffer += decoder.decode()
    if (buffer) emit(name, buffer.replace(/\r$/, ''), out)
  }

  for (const spec of specs) {
    const proc = Bun.spawn(['bun', 'run', 'dev'], {
      cwd: spec.cwd,
      env: { ...process.env, ...spec.env },
      stdin: 'ignore',
      stdout: 'pipe',
      stderr: 'pipe',
      /**
       * Grupo propio siempre: si el hijo comparte la consola, en Windows el
       * Ctrl+C del terminal le llega a él también, el wrapper (`bun run dev`)
       * muere al instante y su nieto (el `node` de Vite) queda huérfano
       * antes de que este runner alcance a matar el árbol. Así el único que
       * recibe la señal es el runner, que mata cada árbol entero.
       */
      detached: true,
    })
    children.push({ spec, proc })
    void pump(spec.name, proc.stdout, process.stdout)
    void pump(spec.name, proc.stderr, process.stderr)
    void proc.exited.then((code) => {
      if (stopping) return
      console.error(
        `${spec.name} salió (código ${code}), deteniendo dev. ` +
          '¿Puerto ocupado o error arriba?',
      )
      void shutdown(code > 0 ? code : 1)
    })
  }

  console.log(`web  http://localhost:${webPort}`)
  console.log(`api  http://127.0.0.1:${apiPort}`)
  if (level === 'warn') {
    console.log('dev  Ctrl+C detiene todo · LOG_LEVEL=info para ver el detalle')
  }
}

if (import.meta.main) {
  await main()
}
