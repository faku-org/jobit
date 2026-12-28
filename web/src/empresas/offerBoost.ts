/** Misma regla que `POST /offers/:id/boost/checkout`: publicada y abierta. */
export function offerOpenForBoost(
  offer: { status: string; closes_at: string },
  today: string = new Date().toISOString().slice(0, 10),
): boolean {
  return (
    offer.status === 'published' &&
    (offer.closes_at === '' || offer.closes_at >= today)
  )
}
