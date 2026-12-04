import { Check, Copy, ExternalLink, Plug } from 'lucide-react'
import { useState } from 'react'
import {
  CLAUDE_CONNECTORS_URL,
  MCP_SERVER_NAME,
  claudeCodeCommand,
  cursorInstallUrl,
  mcpUrl,
  vscodeInstallUrl,
} from '../../lib/mcpLinks.ts'
import { accountQuietClass } from './controls.ts'

/**
 * Cómo conectar un agente (Claude, Cursor, VS Code, cualquier cliente MCP) a la
 * búsqueda de JobIt. Como el servidor está hosteado, alcanza con la URL; los
 * botones de un clic la cargan en cada cliente y la configuración manual queda
 * para quien prefiera copiar el JSON o correrlo en su máquina.
 */
const TOOLS: { name: string; description: string }[] = [
  { name: 'search_jobs', description: 'Buscar ofertas filtradas y paginadas.' },
  { name: 'get_job', description: 'Una oferta completa, con su descripción.' },
  { name: 'market_overview', description: 'El tablero resumido.' },
  { name: 'list_filters', description: 'Rubros, departamentos y fuentes.' },
]

/** Un botón de copiar que muestra "Copiado" un par de segundos. */
function useCopy() {
  const [copied, setCopied] = useState(false)

  const copy = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        /* Sin portapapeles queda el texto a la vista para copiar a mano. */
      })
  }

  return { copied, copy }
}

/** Botón de estilo liviano para la fila de conexión en un clic. */
const chipClass =
  'inline-flex items-center justify-center gap-1.5 rounded-xl border border-onpanel/20 px-2.5 py-1.5 text-[0.6875rem] font-medium text-onpanel/80 transition-colors hover:border-sky hover:text-onpanel'

function ConfigBlock({
  hint,
  config,
  copyLabel = 'Copiar la configuración',
}: {
  hint: string
  config: string
  copyLabel?: string
}) {
  const { copied, copy } = useCopy()

  return (
    <div>
      <p className="mt-1 text-[0.6875rem] leading-relaxed text-onpanel/70">
        {hint}
      </p>
      <div className="relative mt-2">
        <pre className="overflow-x-auto rounded-xl border border-onpanel/15 bg-onpanel-wash px-3 py-2.5 text-[0.6875rem] leading-relaxed text-onpanel/85">
          {config}
        </pre>
        <button
          aria-label={copyLabel}
          className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg border border-onpanel/20 bg-panel/80 px-2 py-1 text-[0.625rem] font-medium text-onpanel/80 transition-colors hover:border-sky hover:text-onpanel"
          type="button"
          onClick={() => copy(config)}
        >
          {copied ? (
            <Check aria-hidden className="size-3 text-sky" />
          ) : (
            <Copy aria-hidden className="size-3" />
          )}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>
    </div>
  )
}

export function McpSection() {
  const origin = window.location.origin
  const hostedUrl = mcpUrl(origin)
  const urlCopy = useCopy()

  const hosted = JSON.stringify(
    { mcpServers: { [MCP_SERVER_NAME]: { url: hostedUrl } } },
    null,
    2,
  )

  const local = JSON.stringify(
    {
      mcpServers: {
        [MCP_SERVER_NAME]: {
          command: 'bun',
          args: ['run', '--cwd', '/ruta/a/jobit/mcp', 'start'],
          env: { JOBIT_API_URL: origin },
        },
      },
    },
    null,
    2,
  )

  return (
    <>
      <div className="flex gap-2.5 rounded-xl bg-onpanel-wash px-3 py-2.5">
        <Plug aria-hidden className="mt-0.5 size-4 shrink-0 text-sky" />
        <p className="text-[0.6875rem] leading-relaxed text-onpanel/75">
          Conectá tu agente a JobIt por{' '}
          <strong className="font-medium text-onpanel">MCP</strong> para que
          busque ofertas, vea una ficha entera o pida el resumen del mercado sin
          abrir el buscador.
        </p>
      </div>

      <div>
        <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
          Conectar en un clic
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a className={chipClass} href={cursorInstallUrl(origin)}>
            <ExternalLink aria-hidden className="size-3" />
            Agregar a Cursor
          </a>
          <a className={chipClass} href={vscodeInstallUrl(origin)}>
            <ExternalLink aria-hidden className="size-3" />
            Agregar a VS Code
          </a>
          <a
            className={chipClass}
            href={CLAUDE_CONNECTORS_URL}
            rel="noopener noreferrer"
            target="_blank"
            onClick={() => urlCopy.copy(hostedUrl)}
          >
            {urlCopy.copied ? (
              <Check aria-hidden className="size-3 text-sky" />
            ) : (
              <ExternalLink aria-hidden className="size-3" />
            )}
            Claude
          </a>
          <button
            className={chipClass}
            type="button"
            onClick={() => urlCopy.copy(hostedUrl)}
          >
            {urlCopy.copied ? (
              <Check aria-hidden className="size-3 text-sky" />
            ) : (
              <Copy aria-hidden className="size-3" />
            )}
            {urlCopy.copied ? 'Copiado' : 'Copiar URL'}
          </button>
        </div>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-onpanel/70">
          Claude no tiene enlace de instalación: al tocar «Claude» se copia la
          URL y se abre Configuración de conectores. Ahí, «Agregar conector
          personalizado» y pegala.
        </p>
        <ConfigBlock
          hint="Para Claude Code, un comando en la terminal."
          config={claudeCodeCommand(origin)}
          copyLabel="Copiar el comando"
        />
      </div>

      <details>
        <summary className="cursor-pointer text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase transition-colors hover:text-onpanel">
          Configuración manual
        </summary>
        <div className="mt-2 flex flex-col gap-4">
          <div>
            <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
              Conectar por URL
            </p>
            <ConfigBlock
              hint="Pegá esto en la configuración de servidores MCP de tu cliente (Claude, Cursor, …) y reinicialo. No hace falta clonar nada."
              config={hosted}
            />
          </div>

          <details>
            <summary className="cursor-pointer text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase transition-colors hover:text-onpanel">
              Correrlo en tu máquina
            </summary>
            <ConfigBlock
              hint="Para quien prefiera el servidor local por stdio. Requiere Bun y el repo clonado; ajustá la ruta. Apunta a esta misma API."
              config={local}
            />
          </details>
        </div>
      </details>

      <div>
        <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
          Qué puede hacer
        </p>
        <dl className="mt-2 divide-y divide-onpanel/10 overflow-hidden rounded-xl border border-onpanel/10">
          {TOOLS.map((tool) => (
            <div
              key={tool.name}
              className="flex items-baseline justify-between gap-3 px-3 py-2"
            >
              <dt className="shrink-0 font-mono text-[0.6875rem] font-medium text-sky">
                {tool.name}
              </dt>
              <dd className="min-w-0 text-right text-[0.6875rem] text-onpanel/70">
                {tool.description}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-onpanel-faint">
          Son de solo lectura: el agente no escribe nada ni toca lo guardado en
          este navegador.
        </p>
      </div>

      <a
        className={`${accountQuietClass} w-full`}
        href="https://github.com/faku-org/jobit/tree/develop/mcp"
        rel="noopener noreferrer"
        target="_blank"
      >
        Ver el servidor MCP en GitHub
      </a>
    </>
  )
}
