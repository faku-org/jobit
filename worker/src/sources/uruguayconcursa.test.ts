import { describe, expect, test } from 'bun:test'
import { parsePeriodo, uruguayconcursa } from './uruguayconcursa.ts'

/**
 * Forma real del listado de Uruguay Concursa, recortada a los campos que
 * `parseDetail` lee. El primero es un llamado "Próximo" real (UdelaR,
 * listado del 2026-12-12): las inscripciones todavía no abrieron.
 */
const PROXIMO_OTRO_ORGANISMO = {
  LlaId: '44219',
  LlaTit: 'ASISTENTE',
  CarNom: '',
  Inciso: 'Universidad de la República',
  UnidadEjecutora: 'Centro Universitario Región Litoral Norte',
  LlaEstWeb: 'Próximo',
  LlaFchApeIns: '2026-12-14',
  LlaFchCieIns: '2027-02-15',
  PeriodoInscripciones: '14/12/2026 - 15/02/2027',
  LlaNum: '9123/2026',
  LlaOtrOrg: true,
  puedePostularse: false,
  DatosOO: {
    LLaOOPerDenFun: 'Asistente del Centro Universitario Región Litoral Norte.',
    LLaOOPerReqEsp: 'Título universitario.',
  },
}

/** Administración central: el caso reportado, apertura el 26/01/2027. */
const PROXIMO_ADMINISTRACION_CENTRAL = {
  LlaId: '44093',
  LlaTit: 'Gestor/a administrativo/a',
  CarNom: '',
  Inciso: 'Ministerio de Trabajo y Seguridad Social',
  UnidadEjecutora: 'Varias Dependencias',
  LlaEstWeb: 'Próximo',
  LlaFchApeIns: '2027-01-26',
  LlaFchCieIns: '2027-02-20',
  PeriodoInscripciones: '26/01/2027 - 20/02/2027',
  LlaNum: '0081/2027',
  LlaLugDes: 'Juncal 1511. Departamento de Montevideo.',
  LlaCarHor: '40 horas semanales efectivas de labor.',
  LlaRet: '$64.017,32 nominales a valores de Enero 2026.',
  LlaReqExc: 'Bachillerato completo.',
  LlaTieCon: '12 meses en carácter Provisorio.',
  TipTarDsc: 'Administrativas',
  TipVinDsc: 'Provisoriato',
  LlaOtrOrg: false,
  listaOrganismoCantPuestos: [{ LlaOrgCntPue: 3 }],
}

describe('apertura de inscripciones', () => {
  test('un llamado Próximo de otro organismo trae apertura y cierre', () => {
    const detail = uruguayconcursa.parseDetail(PROXIMO_OTRO_ORGANISMO)
    expect(detail?.opens_at).toBe('2026-12-14T00:00:00.000Z')
    expect(detail?.closes_at).toBe('2027-02-15T23:59:59.000Z')
  })

  test('un llamado Próximo de la administración central abre el 26/01/2027', () => {
    const detail = uruguayconcursa.parseDetail(PROXIMO_ADMINISTRACION_CENTRAL)
    expect(detail?.opens_at).toBe('2027-01-26T00:00:00.000Z')
    expect(detail?.closes_at).toBe('2027-02-20T23:59:59.000Z')
  })

  test('sin fechas estructuradas, la ventana de PeriodoInscripciones alcanza', () => {
    const detail = uruguayconcursa.parseDetail({
      ...PROXIMO_ADMINISTRACION_CENTRAL,
      LlaFchApeIns: undefined,
      LlaFchCieIns: undefined,
    })
    expect(detail?.opens_at).toBe('2027-01-26T00:00:00.000Z')
    expect(detail?.closes_at).toBe('2027-02-20T23:59:59.000Z')
  })

  test('sin ninguna fecha publicada no hay apertura inventada', () => {
    const detail = uruguayconcursa.parseDetail({
      ...PROXIMO_ADMINISTRACION_CENTRAL,
      LlaFchApeIns: undefined,
      LlaFchCieIns: undefined,
      PeriodoInscripciones: undefined,
    })
    expect(detail?.opens_at).toBeNull()
    expect(detail?.closes_at).toBeNull()
  })

  test('tolera basura', () => {
    expect(uruguayconcursa.parseDetail(null)).toBeNull()
    expect(parsePeriodo(undefined)).toEqual({ opens: null, closes: null })
    expect(parsePeriodo('sin fechas')).toEqual({ opens: null, closes: null })
  })
})
