/**
 * Excepciones documentadas de @wefaber/slop para JobIt (DESIGN.md › Slop
 * check). Cada señal silenciada es intencional o un falso positivo del
 * detector y lleva su motivo para que el revisor pueda juzgarlo.
 */
export default {
  mute: {
    'components/frosted-glass':
      'El vidrio esmerilado es de la casa (DESIGN.md › Slop check y Vidrio esmerilado); JobIt lo mantiene a propósito, solo en superficies flotantes.',
    'color/gradient-surface':
      'Los selectores de color codifican el valor con gradientes, las máscaras que esfuman el borde del scroll y la del pie usan gradientes, y el anillo y el cometa del aura son gradientes (DESIGN.md › Slop check).',
    'components/card-grid':
      'Son grillas funcionales (métricas, selects de filtros, formularios de admin), no la tríada de tarjetas de una landing (DESIGN.md › Slop check).',
  },
}
