import { Check, Copy, Download, Printer } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'

/**
 * Los códigos de respaldo, para guardarlos en papel o en un archivo: se
 * pueden descargar (.txt), copiar (con confirmación) e imprimir. La hoja
 * impresa lleva solo los códigos, el nombre de la empresa y la fecha: el
 * resto de la pantalla no sale.
 */
export function BackupCodes({
  codes,
  companyName,
}: {
  codes: string[]
  companyName: string
}) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const today = new Date().toLocaleDateString()

  const text = codes.join('\n')

  const download = () => {
    const body = `${companyName}\n${today}\n\n${text}\n`
    const url = URL.createObjectURL(
      new Blob([body], { type: 'text/plain;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = t('panel.codes.fileName')
    link.click()
    URL.revokeObjectURL(url)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const button =
    'inline-flex items-center gap-1.5 rounded-xl border border-sky/70 bg-surface px-3 py-2 text-xs font-medium text-ink hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .backup-codes-print, .backup-codes-print * { visibility: visible; }
          .backup-codes-print { position: absolute; inset: 0; }
        }
      `}</style>
      <div className="backup-codes-print">
        <p className="hidden print:block text-sm text-black">
          {companyName} · {today}
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-1.5">
          {codes.map((value) => (
            <li
              key={value}
              className="rounded-lg bg-mist px-2 py-1 font-mono text-xs tracking-wide text-ink print:rounded-none print:bg-white print:text-black"
            >
              {value}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button className={button} type="button" onClick={download}>
          <Download aria-hidden className="size-4" />
          {t('panel.codes.download')}
        </button>
        <button className={button} type="button" onClick={copy}>
          {copied ? (
            <Check aria-hidden className="size-4 text-emerald-700" />
          ) : (
            <Copy aria-hidden className="size-4" />
          )}
          {t('panel.codes.copy')}
        </button>
        <button className={button} type="button" onClick={() => window.print()}>
          <Printer aria-hidden className="size-4" />
          {t('panel.codes.print')}
        </button>
        <span aria-live="polite" className="text-xs text-emerald-700">
          {copied ? t('panel.codes.copied') : ''}
        </span>
      </div>
    </>
  )
}
