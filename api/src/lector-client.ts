/**
 * La API en contenedores no sale a internet: lo que visita sitios ajenos lo hace
 * `lector.ts`, en otro contenedor. Sin `LECTOR_URL` (desarrollo, systemd) no se
 * usa y todo se hace en este proceso, como siempre.
 */
export const lectorUrl = (): string => (process.env.LECTOR_URL ?? '').trim()

/** null si el lector no contesta o rechaza el pedido. */
export async function askLector<T>(
  path: 'page' | 'image' | 'txt',
  body: Record<string, string>,
  budget: number,
): Promise<T | null> {
  try {
    const response = await fetch(`${lectorUrl()}/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      // Un segundo más que el lector, para que conteste él su propio timeout.
      signal: AbortSignal.timeout(budget + 1000),
    })
    return response.ok ? ((await response.json()) as T) : null
  } catch {
    return null
  }
}
