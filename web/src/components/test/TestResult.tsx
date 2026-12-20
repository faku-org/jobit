import {
  ArrowLeft,
  ArrowRight,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from '../../lib/icons.tsx'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { badgeModel } from '../../lib/badge.ts'
import { rubroLabel } from '../../lib/rubros.ts'
import {
  READING,
  SECTION_COUNT,
  TRAITS,
  type SectionId,
  type TraitScore,
  phraseText,
  sectionOf,
  standouts,
  suggestRubros,
} from '../../lib/selfTest.ts'
import type { Facet } from '../../lib/types.ts'
import { Badge } from './Badge.tsx'
import { Card, Notice } from './parts.tsx'
import { SECTION_ICONS } from './sectionIcons.ts'
import {
  dangerButton,
  primaryButton,
  secondaryButton,
  titleClass,
} from './testStyles.ts'
import { Radar } from './Radar.tsx'

interface TestResultProps {
  /** Los rasgos con puntaje: los de las secciones completas, o los cinco de un
   * resultado importado. Nunca hay uno inventado. */
  scores: TraitScore[]
  /** Las secciones que todavía no tienen puntaje. Vacío con el test entero. */
  pending: SectionId[]
  categories: Facet[]
  headingRef: React.RefObject<HTMLHeadingElement | null>
  onHub: () => void
  onOpenSection: (id: SectionId) => void
  onExploreCategory: (slug: string) => void
  onRestart: () => void
  onStartErase: () => void
}

/**
 * El resultado. Con las cinco secciones es el de siempre; con menos es un
 * resultado parcial que lo dice, muestra solo los rasgos medidos y ofrece lo
 * que falta para completarlo. Lo que no se respondió no aparece como un número.
 */
export function TestResult({
  scores,
  pending,
  categories,
  headingRef,
  onHub,
  onOpenSection,
  onExploreCategory,
  onRestart,
  onStartErase,
}: TestResultProps) {
  const t = useT()
  const locale = useLocale()
  const labelOf = (slug: string): string => {
    const facet = categories.find((entry) => entry.value === slug)
    return facet === undefined ? slug : rubroLabel(facet.value, facet.label, t)
  }
  const partial = scores.length < TRAITS.length
  const done = SECTION_COUNT - pending.length
  const rubros = suggestRubros(scores)
  const top = partial ? [] : standouts(scores)
  const badge = partial ? null : badgeModel(scores, locale)

  return (
    <div className="space-y-4">
      <Card>
        <h1 ref={headingRef} className={titleClass} tabIndex={-1}>
          {partial
            ? t('selftest.result.partialTitle')
            : t('selftest.result.title')}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {partial
            ? t('selftest.result.partialLead', {
                done,
                total: SECTION_COUNT,
              })
            : t('selftest.result.lead')}
        </p>
        <div className="mt-4">
          <Notice />
        </div>
      </Card>

      {partial && pending.length > 0 ? (
        <Card label={t('selftest.result.pending.title')}>
          <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-ink">
            <Sparkles aria-hidden className="size-4 text-brand" />
            {t('selftest.result.pending.title')}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            {t('selftest.result.pending.hint')}
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {pending.map((id) => {
              const section = sectionOf(id)
              const Icon = SECTION_ICONS[id]
              return (
                <li
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-sky/70 px-3.5 py-2.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink">
                    <Icon aria-hidden className="size-4 shrink-0 text-brand" />
                    <span className="min-w-0">
                      <span className="block font-medium">
                        {t(section.title)}
                      </span>
                      <span className="block text-xs text-muted">
                        {t('selftest.result.pending.trait', {
                          trait: t(
                            TRAITS.find((entry) => entry.key === section.trait)
                              ?.label ?? 'selftest.chart.trait',
                          ),
                        })}
                      </span>
                    </span>
                  </span>
                  <button
                    className={secondaryButton}
                    type="button"
                    onClick={() => onOpenSection(id)}
                  >
                    {t('selftest.section.start')}
                    <span className="sr-only"> {t(section.title)}</span>
                    <ArrowRight aria-hidden className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
      ) : null}

      <Card label={t('selftest.chart.card')}>
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          {t('selftest.chart.title')}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          {partial ? t('selftest.chart.partialHint') : t('selftest.chart.hint')}
        </p>
        <div className="mt-3">
          <Radar scores={scores} />
        </div>
      </Card>

      <Card label={t('selftest.traits.card')}>
        <ul className="space-y-5">
          {TRAITS.map((trait) => {
            const score = scores.find((entry) => entry.key === trait.key)
            if (!score) return null
            const highlighted = top.some((entry) => entry.key === trait.key)
            return (
              <li key={trait.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-sm font-semibold text-ink">
                    {t(trait.label)}
                    {highlighted ? (
                      <span className="ml-2 rounded-full bg-mist px-2 py-0.5 text-caption font-medium text-soft">
                        {t('selftest.traits.highlight')}
                      </span>
                    ) : null}
                  </h2>
                  <span className="text-xs text-muted tabular-nums">
                    {score.percent} / 100
                  </span>
                </div>

                <div
                  aria-label={t('selftest.traitAria', {
                    trait: t(trait.label),
                    percent: score.percent,
                    phrase: phraseText(score, t),
                  })}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={score.percent}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-mist"
                  role="meter"
                >
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${score.percent}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-caption text-muted">
                  <span>{t(trait.low)}</span>
                  <span>{t(trait.high)}</span>
                </div>

                <p className="mt-2 text-xs font-semibold text-ink">
                  {phraseText(score, t)}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-soft">
                  {t(READING[trait.key][score.level])}
                </p>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card label={t('selftest.rubros.card')}>
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          {t('selftest.rubros.title')}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          {t('selftest.rubros.hint')}{' '}
          {partial ? t('selftest.rubros.partialHint') : null}
        </p>
        {rubros.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {rubros.map((rubro) => (
              <button
                key={rubro.slug}
                className="inline-flex min-h-10 pointer-coarse:min-h-11 items-center gap-2 rounded-full border border-sky/60 px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                type="button"
                onClick={() => onExploreCategory(rubro.slug)}
              >
                <Search aria-hidden className="size-3.5 text-brand" />
                {labelOf(rubro.slug)}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-sky/60 px-3.5 py-3 text-xs leading-relaxed text-muted">
            {partial
              ? t('selftest.rubros.partialEmpty')
              : t('selftest.rubros.empty')}
          </p>
        )}
      </Card>

      {badge ? (
        <Card label={t('selftest.badge.card')}>
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            {t('selftest.badge.card')}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            {t('selftest.badge.hint')}
          </p>
          <div className="mt-4">
            <Badge model={badge} />
          </div>
        </Card>
      ) : partial ? (
        <Card label={t('selftest.badge.card')}>
          <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight text-ink">
            <Lock aria-hidden className="size-4 text-muted" />
            {t('selftest.badge.card')}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            {t('selftest.badge.locked')}
          </p>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button className={primaryButton} type="button" onClick={onHub}>
          <ArrowLeft aria-hidden className="size-4" />
          {t('selftest.section.back')}
        </button>
        <button className={secondaryButton} type="button" onClick={onRestart}>
          <RotateCcw aria-hidden className="size-4" />
          {t('selftest.repeat')}
        </button>
        <button className={dangerButton} type="button" onClick={onStartErase}>
          <Trash2 aria-hidden className="size-4" />
          {t('selftest.erase')}
        </button>
      </div>
    </div>
  )
}
