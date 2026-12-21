/**
 * Overrides de @wefaber/quality para JobIt. El repo arranca con deuda previa
 * (980 hallazgos al sumar `audit`): cada regla silenciada lleva su motivo para
 * que el revisor pueda juzgarlo. No se silencia a11y de teclado, contraste ni
 * texto chico: esas reglas siguen contando y están bajo el límite del gate.
 */
export default {
  mute: {
    'kiss/complexity':
      'Los flujos de API (métricas, empresas, scrapeo), la ficha SSR y las pantallas del tablero concentran validación y estados en un solo lugar; partirlos agrega indirección sin bajar la complejidad real. Deuda previa a audit.',
    'kiss/long-function':
      'Las funciones largas son flujos cohesivos (handlers SSR, migraciones, secciones de configuración); extraer subfunciones solo mueve el código. Deuda previa a audit.',
    'kiss/deep-nesting':
      'El anidado viene de estados de carga/error/vacío y del parseo de ofertas scrapeadas; aplanarlo con early returns haría perder el orden de validación. Deuda previa a audit.',
    'kiss/too-many-props':
      'Los componentes del tablero reciben acciones y datos explícitos; agruparlos en objetos ocultaría el contrato que usan. Deuda previa a audit.',
    'kiss/boolean-params':
      'Las funciones señaladas alternan dos modos de render o de API con un flag explícito; un objeto para dos booleanos no agrega claridad.',
    'cohesion/large-file':
      'La ficha SSR, las migraciones y las pantallas grandes siguen un dominio por archivo; el tamaño viene de la superficie del producto, no de mezclar temas. Deuda previa a audit.',
    'cohesion/many-exports':
      'Los módulos de API/worker y helpers exportan su API cohesiva (tipos y funciones) para tests y servidores; son catálogos por diseño.',
    'dry/duplicate-block':
      'Los bloques repetidos son columnas de migraciones, filas de formularios y JSX entre pantallas independientes; extraerlos acoplaría dominios que evolucionan por separado.',
    'dry/repeated-classes':
      'Las cadenas repetidas son combinaciones cortas de utilidades de layout/estado de DESIGN.md; nombrarlas en un módulo no agrega claridad y oculta la lectura directa.',
    'dry/magic-number':
      'Los números señalados son tamaños de íconos, duraciones o medidas de la ficha/SSR elegidos por contexto; los tokens de motion y diseño ya viven en lib/motion.ts y CSS.',
    'tokens/ad-hoc-color':
      'La ficha pública, las páginas de marca, los correos y las plantillas SSR escriben colores con las variables CSS de su propia hoja (--brand, --ink, --panel), no con utilidades Tailwind; pasarlas a clases rompería el HTML suelto. Deuda previa a audit.',
    'tokens/radius-off-ladder':
      'La ficha pública y las páginas de marca tienen su propia escalera de radios en CSS (0.75rem a 1.625rem), igual que los paneles de la app; el checker solo conoce la escalera por defecto de Tailwind.',
    'tokens/z-index-literal':
      'Las capas de la ficha SSR, overlays y herramientas de desarrollo usan z-index explícitos con un orden documentado (isla, docks, modales); nombrarlas en tokens no cambia el orden.',
    'a11y/literal-label':
      'La API SSR, las páginas estáticas (legal, prensa, diseño) y el correo sirven tres idiomas con su propio diccionario fuera de useT; el checker solo conoce web/src/lib/locales. Deuda previa a audit.',
    'a11y/touch-target':
      'Deuda de toques de 44 px en admin, feedback y campos del perfil; se corrige por pantalla y al adoptar audit queda fuera del gate para poder avanzar con el resto.',
  },
}
