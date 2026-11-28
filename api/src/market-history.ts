import { type MarketDay, readHistory } from '@jobit/worker/history'

/**
 * La serie diaria del mercado para la vista del analista: el histórico que
 * escribe el worker (`worker/src/history.ts`), recortado a lo que se grafica.
 *
 * Sigue siendo solo agregados. De cada día salen el total, la mediana de
 * sueldo y el conteo por rubro; los puestos y departamentos se quedan en el
 * archivo porque nada los muestra todavía y multiplicarían el peso de la
 * respuesta por el largo de la serie.
 */
export interface HistoryDay {
  day: string
  total: number
  withSalary: number
  medianSalary: number | null
  categories: Record<string, number>
}

export interface MarketHistory {
  days: HistoryDay[]
}

/** Seis meses alcanzan para ver una tendencia sin cargar toda la serie. */
export const MAX_DAYS = 180

export function trim(
  rows: MarketDay[],
  limit: number = MAX_DAYS,
): HistoryDay[] {
  return rows.slice(-limit).map((row) => ({
    day: row.day,
    total: row.total,
    withSalary: row.withSalary,
    medianSalary: row.salary?.median ?? null,
    categories: Object.fromEntries(
      Object.entries(row.categories).map(([slug, group]) => [
        slug,
        group.count,
      ]),
    ),
  }))
}

export async function marketHistory(
  limit: number = MAX_DAYS,
): Promise<MarketHistory> {
  return { days: trim(await readHistory(), limit) }
}
