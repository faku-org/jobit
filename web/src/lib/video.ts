/**
 * Cliente del video público de una oferta (/api/ai/offers/:id/video). Solo
 * existe si la empresa lo publicó: cualquier falla se lee como "sin video".
 */

export interface PublicVideoScene {
  kind: 'intro' | 'about' | 'requirements' | 'close'
  title: string
  caption: string
  narration: string
}

export interface PublicVideo {
  scenes: PublicVideoScene[]
  audio_url: string
  voice_model: string
}

export async function getPublicVideo(
  offerId: string,
  signal?: AbortSignal,
): Promise<PublicVideo | null> {
  try {
    const response = await fetch(
      `/api/ai/offers/${encodeURIComponent(offerId)}/video`,
      { signal },
    )
    if (!response.ok) return null
    const body = (await response.json()) as PublicVideo
    return body.scenes?.length > 0 && body.audio_url ? body : null
  } catch {
    return null
  }
}
