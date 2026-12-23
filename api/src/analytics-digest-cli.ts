import {
  loadAnalyticsDigest,
  renderAnalyticsDigest,
} from './analytics-digest.ts'

export interface DigestArgs {
  days: number
  format: 'md' | 'json'
  out?: string
  help: boolean
}

export const HELP = `Uso: bun run --cwd api analytics:digest [--days 30] [--format md|json] [--out archivo]

Lee la analítica propia y, si está configurada, Google Search Console.
No agrega datos nuevos ni scripts al navegador.

  --days N         Ventana en días (1 a 395; default 30; GSC hasta 90)
  --format md|json Salida Markdown (default) o JSON completo
  --out ARCHIVO    Guarda la salida en un archivo en vez de stdout
`

export function parseDigestArgs(argv: readonly string[]): DigestArgs {
  let days = 30
  let format: 'md' | 'json' = 'md'
  let out: string | undefined
  let help = false

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? ''
    switch (arg) {
      case '--help':
      case '-h':
        help = true
        break
      case '--days': {
        const raw = argv[index + 1]
        if (raw === undefined) throw new Error('falta el valor de --days')
        index += 1
        const value = Number(raw)
        if (!Number.isInteger(value) || value < 1 || value > 395)
          throw new Error('--days tiene que ser un entero entre 1 y 395')
        days = value
        break
      }
      case '--format': {
        const raw = argv[index + 1]
        if (raw !== 'md' && raw !== 'json')
          throw new Error('--format tiene que ser md o json')
        index += 1
        format = raw
        break
      }
      case '--out': {
        const raw = argv[index + 1]
        if (!raw) throw new Error('falta el valor de --out')
        index += 1
        out = raw
        break
      }
      default:
        throw new Error(`argumento desconocido: ${arg}`)
    }
  }

  return { days, format, out, help }
}

if (import.meta.main) {
  try {
    const args = parseDigestArgs(process.argv.slice(2))
    if (args.help) {
      process.stdout.write(HELP)
    } else {
      const digest = await loadAnalyticsDigest(args.days)
      const output =
        args.format === 'json'
          ? `${JSON.stringify(digest, null, 2)}\n`
          : renderAnalyticsDigest(digest)
      if (args.out) {
        await Bun.write(args.out, output)
        console.error(`analytics:digest → ${args.out}`)
      } else {
        process.stdout.write(output)
      }
    }
  } catch (cause) {
    console.error(cause instanceof Error ? cause.message : String(cause))
    process.exit(1)
  }
}
