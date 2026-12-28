import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'Ofertas de empleo destacadas',
    en: 'Featured job offers',
    pt: 'Vagas em destaque',
  },
  summary: {
    es: 'Una oferta publicada en JobIt puede aparecer primero en la lista, siempre marcada como «Destacada», para quien tiene preferencias que encajan. Sin perfil se ven todas. Hoy no se cobra.',
    en: 'A job published on JobIt can show first in the list, always labelled "Featured", for people whose preferences match. Without a profile you see them all. Nothing is charged today.',
    pt: 'Uma vaga publicada no JobIt pode aparecer primeiro na lista, sempre marcada como «Destaque», para quem tem preferências compatíveis. Sem perfil você vê todas. Hoje não há cobrança.',
  },
  notes: [
    {
      es: 'El admin la destaca desde Destacados → Empleos. El pago desde el panel de empresa (dLocal Go) queda apagado hasta configurar claves y precio.',
      en: 'Admins feature it from Featured → Jobs. Paying from the company panel (dLocal Go) stays off until keys and price are set.',
      pt: 'O admin destaca em Destaques → Vagas. O pagamento pelo painel da empresa (dLocal Go) fica desligado até configurar chaves e preço.',
    },
    {
      es: 'Interno: el botón Destacar no aparece en una oferta cerrada. Las métricas cuentan un servicio y una empresa como clientes distintos aunque compartan el id.',
      en: 'Internal: the Feature button stays hidden on a closed job. Metrics count a service and a company as separate customers even when they share an id.',
      pt: 'Interno: o botão Destacar não aparece numa vaga encerrada. As métricas contam um serviço e uma empresa como clientes distintos mesmo com o mesmo id.',
    },
  ],
  issues: [399],
  where: {
    view: 'all',
    check: {
      es: 'Una oferta destacada aparece arriba de la lista con la marca «Destacado».',
      en: 'A featured job sits at the top of the list with the "Featured" label.',
      pt: 'Uma vaga em destaque aparece no topo da lista com a marca «Destaque».',
    },
  },
}
