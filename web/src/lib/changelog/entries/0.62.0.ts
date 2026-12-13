import type { ChangelogEntry } from '../changelog.ts'

/** v0.62.0 · Servicios: métricas del dueño y administración de destacados */
export const entry: ChangelogEntry = {
  version: '0.62.0',
  audience: 'public',
  date: '2026-12-09',
  title: {
    es: 'Métricas de tus servicios, sin saber quién miró',
    en: 'Metrics for your services, without knowing who looked',
    pt: 'Métricas dos seus serviços, sem saber quem olhou',
  },
  summary: {
    es: 'Quien publica un servicio ahora puede ver sus métricas en Mis servicios: visitas y contactos por día, en contadores agregados como siempre (nunca quién miró qué). La sección Servicios además empezó a contar sus búsquedas y visitas en las estadísticas anónimas del sitio, con el mismo recorte de siempre. En administración se suma la pantalla de Destacados para otorgar y quitar visibilidad destacada sin tocar la base a mano (#26, #8).',
    en: 'Whoever publishes a service can now see its metrics in My services: views and contacts per day, in aggregated counters as always (never who looked at what). The Services section also started counting its searches and views in the site\u2019s anonymous statistics, with the same trimming as always. Admin gains a Featured screen to grant and remove featured visibility without hand-editing the database (#26, #8).',
    pt: 'Quem publica um serviço agora pode ver suas métricas em Meus serviços: visualizações e contatos por dia, em contadores agregados como sempre (nunca quem olhou o quê). A seção Serviços também começou a contar suas buscas e visitas nas estatísticas anônimas do site, com o mesmo recorte de sempre. A administração ganha uma tela de Destaques para conceder e remover visibilidade destacada sem editar o banco na mão (#26, #8).',
  },
  notes: [
    {
      es: 'Interno: se agregó el export de analítica para administración (GET /api/admin/analytics/export), retención de 395 días con poda diaria de los registros de uso, y el evento anónimo section_view recortado contra la lista cerrada de vistas. Sigue sin construirse el contacto dentro de la ficha de servicio (hoy no hay canal de contacto que contar), el cobro de destacados en vivo (bloqueado por CFE/precio/claves de Faku) y la correlación opt-in de #32 (decisión de Faku).',
      en: 'Internal: an admin analytics export was added (GET /api/admin/analytics/export), 395-day retention with daily pruning of usage records, and the anonymous section_view event trimmed against the closed list of views. Still not built: in-card service contact (there is no contact channel to count yet), live featured billing (blocked on Faku\u2019s CFE/pricing/keys) and the opt-in correlation from #32 (Faku\u2019s decision).',
      pt: 'Interno: foi adicionada a exportação de analítica para administração (GET /api/admin/analytics/export), retenção de 395 dias com limpeza diária dos registros de uso, e o evento anônimo section_view recortado contra a lista fechada de visões. Continua sem construir: contato dentro do cartão de serviço (ainda não há canal de contato para contar), cobrança de destaques ao vivo (bloqueada por CFE/preço/chaves de Faku) e a correlação opt-in de #32 (decisão de Faku).',
    },
  ],
  issues: [26, 8],
  where: {
    view: 'all',
    check: {
      es: 'Con la sección Servicios habilitada y una cuenta con servicios publicados: Mis servicios muestra el botón Métricas con totales y barras por día. En el panel de administración, la pestaña Destacados otorga y quita destacados.',
      en: 'With the Services section enabled and an account with published services: My services shows the Metrics button with totals and per-day bars. In the admin panel, the Featured tab grants and removes featured placements.',
      pt: 'Com a seção Serviços habilitada e uma conta com serviços publicados: Meus serviços mostra o botão Métricas com totais e barras por dia. No painel de administração, a aba Destaques concede e remove destaques.',
    },
  },
}
