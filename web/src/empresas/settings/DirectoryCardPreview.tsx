import { isHexColor } from './color.ts'

/**
 * Vista previa chica de la tarjeta del directorio (`/empresas`), para ver el
 * color de marca en vivo mientras se elige. Espeja en React la tarjeta real
 * de `api/src/employer-directory.ts` (`entryCard`) y su CSS en
 * `api/src/pages/css/brand.css` (`.dir-card`, `.dir-bannerslot`, `.dir-wash`,
 * `.dir-logotile`, `.dir-body`): recuadro de banner inserto con resplandor
 * del color (o del azul de JobIt si no hay), cuadrado de logo solapado con la
 * imagen o la inicial, y nombre/bajada/chips en tokens del sistema. La línea
 * de ofertas de la tarjeta real no va: el panel no conoce el conteo.
 */
export function DirectoryCardPreview({
  name,
  tagline,
  sizeLabel,
  highlights,
  logoUrl,
  bannerUrl,
  brandColor,
}: {
  name: string
  tagline: string
  sizeLabel: string
  highlights: string[]
  logoUrl: string
  bannerUrl: string
  brandColor: string
}) {
  const brand = isHexColor(brandColor) ? brandColor.trim().toLowerCase() : ''
  const wash = `color-mix(in srgb, ${brand || 'var(--color-brand)'} 60%, transparent)`
  const washSoft = `color-mix(in srgb, ${brand || 'var(--color-brand)'} 38%, transparent)`
  const initial = ([...name.trim()][0] ?? '?').toUpperCase()
  const joinedHighlights = highlights.filter(Boolean).join(', ')

  return (
    <article className="w-full max-w-sm rounded-2xl border border-sky/60 bg-surface text-ink shadow-[var(--shadow-card)]">
      <div className="flex flex-col p-2">
        <span className="relative block h-[5.75rem] overflow-hidden rounded-lg bg-wash">
          {bannerUrl ? (
            <img
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              src={bannerUrl}
            />
          ) : (
            <span
              aria-hidden
              className="absolute inset-0"
              style={{
                background: `radial-gradient(120% 150% at 18% 0%, ${wash}, transparent 62%), radial-gradient(100% 130% at 88% 100%, ${washSoft}, transparent 58%)`,
              }}
            />
          )}
        </span>

        <span className="relative z-10 -mt-7 ml-2 grid size-14 place-items-center rounded-[26%] border border-sky/60 bg-onpanel p-[0.45rem] shadow-[var(--shadow-card)]">
          {logoUrl ? (
            <img
              alt=""
              className="max-h-full max-w-full object-contain"
              src={logoUrl}
            />
          ) : (
            <span
              aria-hidden
              className="text-display-sm leading-none font-bold text-panel"
            >
              {initial}
            </span>
          )}
        </span>

        <span className="flex min-w-0 flex-col items-start px-2 pt-[0.55rem] pb-[0.4rem]">
          <span className="max-w-full truncate text-base leading-[1.3] font-bold">
            {name.trim() || ' '}
          </span>
          {tagline.trim() ? (
            <span className="mt-[0.15rem] max-w-full truncate text-sm leading-[1.35] text-muted">
              {tagline.trim()}
            </span>
          ) : null}
          {sizeLabel || joinedHighlights ? (
            <span className="mt-2.5 flex max-w-full flex-wrap gap-1.5">
              {sizeLabel ? (
                <span className="inline-flex max-w-full items-center rounded-full border border-sky/60 px-2.5 py-[0.15rem] text-xs leading-[1.45] font-semibold">
                  <span className="truncate">{sizeLabel}</span>
                </span>
              ) : null}
              {joinedHighlights ? (
                <span className="inline-flex max-w-full items-center rounded-full bg-panel px-2.5 py-[0.15rem] text-xs leading-[1.45] font-semibold text-onpanel">
                  <span className="truncate">{joinedHighlights}</span>
                </span>
              ) : null}
            </span>
          ) : null}
        </span>
      </div>
    </article>
  )
}
