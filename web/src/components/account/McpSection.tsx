import { Check, Copy, ExternalLink, Plug } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import {
  CLAUDE_CONNECTORS_URL,
  MCP_SERVER_NAME,
  PUBLIC_ORIGIN,
  claudeCodeCommand,
  cursorInstallUrl,
  mcpUrl,
  vscodeInstallUrl,
} from '../../lib/mcpLinks.ts'
import { Tabs, type TabOption } from '../ui/Tabs.tsx'
import { accountQuietClass } from './controls.ts'

/** Las dos formas de la configuración manual; una sola JSON a la vez. */
type ManualMode = 'url' | 'local'

/**
 * Cómo conectar un agente (Claude, Cursor, VS Code, cualquier cliente MCP) a la
 * búsqueda de JobIt. Como el servidor está hosteado, alcanza con la URL; los
 * botones de un clic la cargan en cada cliente y la configuración manual queda
 * para quien prefiera copiar el JSON o correrlo en su máquina.
 */
const TOOLS: { name: string; key: MessageKey }[] = [
  { name: 'search_jobs', key: 'mcp.tool.search' },
  { name: 'get_job', key: 'mcp.tool.job' },
  { name: 'market_overview', key: 'mcp.tool.market' },
  { name: 'list_filters', key: 'mcp.tool.filters' },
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
  copyLabel,
}: {
  hint: string
  config: string
  copyLabel?: string
}) {
  const { copied, copy } = useCopy()
  const t = useT()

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
          aria-label={copyLabel ?? t('mcp.copyConfig')}
          className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg border border-onpanel/20 bg-panel/80 px-2 py-1 text-[0.625rem] font-medium text-onpanel/80 transition-colors hover:border-sky hover:text-onpanel"
          type="button"
          onClick={() => copy(config)}
        >
          {copied ? (
            <Check aria-hidden className="size-3 text-sky" />
          ) : (
            <Copy aria-hidden className="size-3" />
          )}
          {copied ? t('mcp.copied') : t('mcp.copy')}
        </button>
      </div>
    </div>
  )
}

export function McpSection() {
  const t = useT()
  const origin = PUBLIC_ORIGIN
  const hostedUrl = mcpUrl(origin)
  const urlCopy = useCopy()
  const [manualMode, setManualMode] = useState<ManualMode>('url')

  const hosted = JSON.stringify(
    { mcpServers: { [MCP_SERVER_NAME]: { url: hostedUrl } } },
    null,
    2,
  )

  /* A mano y compacto (args y env en una línea): con JSON.stringify ocupa
     ~300px y el bloque de la pestaña no entra en la altura de la columna. */
  const local = [
    '{',
    '  "mcpServers": {',
    `    "${MCP_SERVER_NAME}": {`,
    '      "command": "bun",',
    '      "args": ["run", "--cwd", "/ruta/a/jobit/mcp", "start"],',
    `      "env": { "JOBIT_API_URL": "${origin}" }`,
    '    }',
    '  }',
    '}',
  ].join('\n')

  const manualOptions: TabOption<ManualMode>[] = [
    { value: 'url', label: t('mcp.tabUrl') },
    { value: 'local', label: t('mcp.tabLocal') },
  ]

  return (
    <>
      <div className="flex gap-2.5 rounded-xl bg-onpanel-wash px-3 py-2.5">
        <Plug aria-hidden className="mt-0.5 size-4 shrink-0 text-sky" />
        <p className="text-[0.6875rem] leading-relaxed text-onpanel/75">
          {t('mcp.intro')}
        </p>
      </div>

      <div>
        <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
          {t('mcp.oneClick')}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a className={chipClass} href={cursorInstallUrl(origin)}>
            <ExternalLink aria-hidden className="size-3" />
            {t('mcp.addTo', { client: 'Cursor' })}
          </a>
          <a className={chipClass} href={vscodeInstallUrl(origin)}>
            <ExternalLink aria-hidden className="size-3" />
            {t('mcp.addTo', { client: 'VS Code' })}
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
            {urlCopy.copied ? t('mcp.copied') : t('mcp.copyUrl')}
          </button>
        </div>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-onpanel/70">
          {t('mcp.claudeNote')}
        </p>
        <ConfigBlock
          hint={t('mcp.claudeCode')}
          config={claudeCodeCommand(origin)}
          copyLabel={t('mcp.copyCommand')}
        />
      </div>

      <div>
        <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
          {t('mcp.manual')}
        </p>
        <Tabs
          className="mt-2"
          fill
          label={t('mcp.manual')}
          layoutId="mcp-manual-tabs"
          options={manualOptions}
          value={manualMode}
          onChange={setManualMode}
        />
        {manualMode === 'url' ? (
          <ConfigBlock hint={t('mcp.byUrlHint')} config={hosted} />
        ) : (
          <ConfigBlock hint={t('mcp.localHint')} config={local} />
        )}
      </div>

      <div>
        <p className="text-[0.6875rem] font-semibold tracking-wide text-onpanel-muted uppercase">
          {t('mcp.tools')}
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
                {t(tool.key)}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[0.6875rem] leading-relaxed text-onpanel-faint">
          {t('mcp.readOnly')}
        </p>
      </div>

      <a
        className={`${accountQuietClass} w-full`}
        href="https://github.com/faku-org/jobit/tree/develop/mcp"
        rel="noopener noreferrer"
        target="_blank"
      >
        {t('mcp.github')}
      </a>
    </>
  )
}
