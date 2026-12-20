import { useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useId, useMemo, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { type RadarInput, radarGeometry, toPoints } from '../../lib/radar.ts'
import { TRAITS, type TraitScore, phraseText } from '../../lib/selfTest.ts'

const SIZE = { width: 400, height: 310 }
const CENTER = { x: SIZE.width / 2, y: 158 }

/**
 * Los cinco rasgos en un polígono. SVG propio, con los colores del tema: se
 * ve igual de bien en claro y en oscuro porque no hay un solo color suelto.
 *
 * El dibujo es decorativo para el lector de pantalla (`aria-hidden`): lo que
 * lee es la tabla de abajo, con el mismo contenido. La entrada es un resorte
 * que corre una sola vez; con "reducir movimiento" el polígono aparece ya
 * completo.
 *
 * `scores` son solo los rasgos medidos. Los cinco ejes se dibujan siempre, pero
 * un rasgo sin medir queda sin punto y con el rótulo apagado, y con menos de
 * cinco no hay polígono: cada punto lleva un radio hasta el centro y nada más.
 * Unir tres puntos sueltos dibujaría una forma que nadie midió.
 */
export function Radar({ scores }: { scores: TraitScore[] }) {
  const t = useT()
  const captionId = useId()
  const reduced = useReducedMotion()
  const geometry = useMemo(() => {
    const inputs: RadarInput[] = TRAITS.map((trait) => ({
      key: trait.key,
      percent: scores.find((score) => score.key === trait.key)?.percent ?? null,
    }))
    return radarGeometry(inputs, { center: CENTER, radius: 104, labelGap: 18 })
  }, [scores])

  const spring = useSpring(reduced ? 1 : 0, {
    stiffness: 120,
    damping: 15,
    mass: 0.9,
  })
  const [progress, setProgress] = useState(reduced ? 1 : 0)
  useMotionValueEvent(spring, 'change', setProgress)

  useEffect(() => {
    if (reduced) spring.jump(1)
    else spring.set(1)
  }, [reduced, spring])

  /* El resorte se pasa un poco de 1 (rebota): el polígono respira, pero los
     puntos nunca salen del anillo exterior de manera visible. */
  const shown = Math.max(0, progress)
  const dots = geometry.axisDots(shown)

  return (
    <figure className="m-0">
      <svg
        aria-hidden
        className="mx-auto block h-auto w-full max-w-md overflow-visible"
        viewBox={`0 0 ${SIZE.width} ${SIZE.height}`}
      >
        {geometry.rings.map((ring) => (
          <polygon
            key={ring.level}
            fill="none"
            points={ring.points}
            stroke="var(--color-sky)"
            strokeOpacity={ring.level === 50 ? 0.9 : 0.5}
            strokeWidth={ring.level === 50 ? 1.25 : 1}
          />
        ))}
        {geometry.axes.map((axis) => (
          <line
            key={axis.key}
            stroke="var(--color-sky)"
            strokeOpacity={0.5}
            x1={CENTER.x}
            x2={axis.end.x}
            y1={CENTER.y}
            y2={axis.end.y}
          />
        ))}

        {geometry.complete ? (
          <polygon
            fill="var(--color-brand)"
            fillOpacity={0.22}
            points={toPoints(dots.flatMap((dot) => (dot ? [dot] : [])))}
            stroke="var(--color-brand)"
            strokeLinejoin="round"
            strokeWidth={2.25}
          />
        ) : (
          dots.map((dot, index) =>
            dot ? (
              <line
                key={geometry.axes[index]?.key}
                stroke="var(--color-brand)"
                strokeLinecap="round"
                strokeWidth={2.25}
                x1={CENTER.x}
                x2={dot.x}
                y1={CENTER.y}
                y2={dot.y}
              />
            ) : null,
          )
        )}
        {dots.map((dot, index) =>
          dot ? (
            <circle
              key={geometry.axes[index]?.key}
              cx={dot.x}
              cy={dot.y}
              fill="var(--color-brand)"
              r={4}
              stroke="var(--color-surface)"
              strokeWidth={1.5}
            />
          ) : null,
        )}

        {geometry.axes.map((axis) => (
          <text
            key={axis.key}
            dominantBaseline="middle"
            fill={
              axis.percent === null ? 'var(--color-muted)' : 'var(--color-ink)'
            }
            fontSize={12}
            fontWeight={600}
            textAnchor={axis.anchor}
            x={axis.labelAt.x}
            y={axis.labelAt.y + Math.sin(axis.angle) * 4}
          >
            {t(axis.labelKey)}
          </text>
        ))}
      </svg>

      <figcaption className="sr-only" id={captionId}>
        {t('selftest.chart.caption')}
      </figcaption>
      {/* El recorte de sr-only no alcanza a una tabla: va en un div. */}
      <div className="sr-only">
        <table aria-labelledby={captionId}>
          <thead>
            <tr>
              <th scope="col">{t('selftest.chart.trait')}</th>
              <th scope="col">{t('selftest.chart.score')}</th>
              <th scope="col">{t('selftest.chart.reading')}</th>
            </tr>
          </thead>
          <tbody>
            {TRAITS.map((trait) => {
              const score = scores.find((entry) => entry.key === trait.key)
              return (
                <tr key={trait.key}>
                  <th scope="row">{t(trait.label)}</th>
                  <td>{score ? score.percent : '—'}</td>
                  <td>
                    {score ? phraseText(score, t) : t('selftest.chart.pending')}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
