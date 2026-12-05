/**
 * Los valores con los que se estima el sueldo líquido en 2026, cada uno con su
 * fuente oficial en el comentario de al lado. Cuando una institución publica un
 * valor nuevo, se cambia acá y se agrega su prueba: la calculadora no tiene
 * números escritos en otro lado.
 *
 * Las fuentes y lo que el cálculo no cubre están en `docs/sueldo.md`.
 */

/** Situación familiar: lo único que cambia la tasa de FONASA. */
export type FamilySituation =
  | 'alone'
  | 'alone-children'
  | 'couple'
  | 'couple-children'

/** Un tramo del IRPF: hasta esa cantidad de BPC, a esa tasa. El último no tiene
 * techo y le queda el resto. */
export interface IrpfBracket {
  upToBpc: number | null
  rate: number
}

export interface SalaryParams {
  year: number
  /** Base de Prestaciones y Contribuciones. */
  bpc: number
  /** Aporte jubilatorio personal y el tope sobre el que se paga. */
  jubilatorio: { rate: number; ceiling: number }
  /** Fondo de Reconversión Laboral, personal. */
  frlRate: number
  /** FONASA personal: la tasa depende de si la remuneración pasa 2,5 BPC y de
   * la situación familiar. */
  fonasa: {
    thresholdBpc: number
    upTo: Record<FamilySituation, number>
    above: Record<FamilySituation, number>
  }
  irpf: {
    /** Escala mensual progresional, marginal por tramos. */
    brackets: IrpfBracket[]
    /** Tasa que se aplica a las deducciones (14 % o 8 %). */
    deductionRateLow: number
    deductionRateHigh: number
    /** Desde cuántas BPC nominales rige la tasa alta. */
    deductionThresholdBpc: number
    /** Ficto mensual por hijo menor a cargo (20 BPC anuales). */
    childDeduction: number
  }
  /** Ir al trabajo. */
  commute: {
    /** Boleto de una hora con tarjeta STM, ida. */
    busFare: number
    /** Nafta Súper 95 por litro, precio máximo al público. */
    fuelPerLitre: number
  }
}

/** Cuánto rinde el cálculo: es lo que se dice en pantalla y en el doc. */
export const PARAMS_YEAR = 2026

export const PARAMS_2026: SalaryParams = {
  year: PARAMS_YEAR,
  // Decreto N° 11/026, artículo 1: fija la BPC en $ 6.864 desde el 1/1/2026.
  // https://www.impo.com.uy/bases/decretos/11-2026
  // Confirmado además en BPS, "Valores actuales":
  // https://www.bps.gub.uy/5478/valores-actuales.html
  bpc: 6_864,

  jubilatorio: {
    // BPS, "Tasas": aporte personal (montepío) jubilatorio de 15 %.
    // https://www.bps.gub.uy/835/tasas.html
    rate: 0.15,
    // Tope art. 7 y 8 de la Ley 16.713, nivel C ("C"), noviembre y diciembre
    // de 2026: $ 288.836. Sobre lo que pasa ese tope no hay aporte
    // jubilatorio. BPS, "Valores actuales":
    // https://www.bps.gub.uy/5478/valores-actuales.html
    ceiling: 288_836,
  },

  // BPS, Fondo de Reconversión Laboral: el aporte personal de dependientes es
  // 0,10 % desde el 1/1/2019 (antes era 0,125 %).
  // https://www.bps.gub.uy/10322/fondo-reconversion-laboral-frl.html
  frlRate: 0.001,

  fonasa: {
    // BPS, "Tasas Fonasa": la franja se define con todas las remuneraciones
    // gravadas del mes, sin el aguinaldo.
    // https://www.bps.gub.uy/10314/tasas-fonasa.html
    thresholdBpc: 2.5,
    // Remuneración hasta 2,5 BPC ($ 17.160): 3 % sin cónyuge, 5 % con cónyuge.
    upTo: {
      alone: 0.03,
      'alone-children': 0.03,
      couple: 0.05,
      'couple-children': 0.05,
    },
    // Remuneración mayor a 2,5 BPC: 4,5 %, 6 %, 6,5 % y 8 % según la
    // situación familiar (la tasa "con cónyuge" supone que la cobertura
    // médica no la tiene por sí mismo).
    above: {
      alone: 0.045,
      'alone-children': 0.06,
      couple: 0.065,
      'couple-children': 0.08,
    },
  },

  irpf: {
    // BPS, Comunicado R 5/2026, "IRPF ejercicio 2026: valores mensuales",
    // escala mensual progresional de rentas (BPC $ 6.864):
    // hasta 7 BPC 0 %; más de 7 a 10, 10 %; más de 10 a 15, 15 %; más de 15 a
    // 30, 24 %; más de 30 a 50, 25 %; más de 50 a 75, 27 %; más de 75 a 115,
    // 31 %; más de 115, 36 %.
    // https://www.bps.gub.uy/23860/2026---comunicado-r-5---valores-escalas-irpf-2026.html
    brackets: [
      { upToBpc: 7, rate: 0 },
      { upToBpc: 10, rate: 0.1 },
      { upToBpc: 15, rate: 0.15 },
      { upToBpc: 30, rate: 0.24 },
      { upToBpc: 50, rate: 0.25 },
      { upToBpc: 75, rate: 0.27 },
      { upToBpc: 115, rate: 0.31 },
      { upToBpc: null, rate: 0.36 },
    ],
    // El mismo comunicado, "tasa fija mensual de deducciones": 14 % hasta
    // 15 BPC ($ 102.960) y 8 % por encima.
    // https://www.bps.gub.uy/23860/2026---comunicado-r-5---valores-escalas-irpf-2026.html
    deductionRateLow: 0.14,
    deductionRateHigh: 0.08,
    deductionThresholdBpc: 15,
    // Ficto por hijo menor a cargo: 20 BPC anuales = $ 11.440 al mes.
    // BPS, comunicado R 5/2026, "valores mensuales para determinar
    // deducciones"; DGI, "IRPF para trabajadores dependientes".
    // https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/irpf-para-trabajadores-dependientes
    childDeduction: 11_440,
  },

  commute: {
    // Intendencia de Montevideo, "Tarifas del transporte colectivo urbano":
    // a partir del 5/1/2026 el viaje de 1 hora con tarjeta STM cuesta $ 52
    // (en efectivo, $ 64).
    // https://www.montevideo.gub.uy/tipo/area-tematica/sistema-de-transporte-metropolitano/tarifas-del-transporte-colectivo-urbano
    busFare: 52,
    // Precio máximo al público de la nafta Súper 95 desde el 1/12/2026:
    // $ 87,01 por litro. MIEM, "Baja 3,8 % el precio de la nafta…".
    // https://www.gub.uy/ministerio-industria-energia-mineria/comunicacion/noticias/baja-38-precio-nafta-gasoil-se-mantiene-sin-cambios-diciembre
    // ANCAP, histórico de precios de combustibles:
    // https://www.ancap.com.uy/10564/1/historicoprecios-combustibles.html
    fuelPerLitre: 87.01,
  },
}
