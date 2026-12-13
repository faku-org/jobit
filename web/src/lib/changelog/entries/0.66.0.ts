import type { ChangelogEntry } from '../changelog.ts'

/** v0.66.0 · Enlaces a publicar en la app y entrada al panel de empresa más clara */
export const entry: ChangelogEntry = {
  version: '0.66.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Publicar una oferta ahora se encuentra desde la app',
    en: 'Posting a job can now be found from the app',
    pt: 'Publicar uma vaga agora pode ser encontrado no app',
  },
  summary: {
    es: 'La app principal suma un enlace discreto a publicar ofertas en el encabezado y al final de la página, para quien contrata y llegaba buscando trabajo. La pantalla de ingreso de empresas cuenta qué se hace desde el panel (publicar ofertas, ver postulaciones y seguir métricas), enlaza a publicar gratis para quien todavía no tiene cuenta, y recuperar el acceso quedó como un paso propio y claro. Los botones de entrar y recuperar ya no se deshabilitan con el formulario incompleto: si falta algo, se avisa qué falta y se marca el campo.',
    en: 'The main app gains a discreet link to post jobs in the header and at the bottom of the page, for anyone hiring who arrived looking for work. The company sign-in screen now explains what the panel is for (publishing offers, seeing applications and following metrics), links to posting for free for anyone without an account yet, and recovering access became its own clear step. The sign-in and recovery buttons are no longer disabled while the form is incomplete: if something is missing, it says what is missing and marks the field.',
    pt: 'O app principal ganha um link discreto para publicar vagas no cabeçalho e no final da página, para quem contrata e chegou procurando trabalho. A tela de entrada das empresas agora explica para que serve o painel (publicar vagas, ver candidaturas e acompanhar métricas), linka para publicar grátis para quem ainda não tem conta, e recuperar o acesso virou uma etapa própria e clara. Os botões de entrar e recuperar não ficam mais desabilitados com o formulário incompleto: se falta algo, ele avisa o que falta e marca o campo.',
  },
  notes: [
    {
      es: 'En la isla el enlace se ve en pantallas anchas y cuando no está compacta; en el celular queda siempre al final de la página, y en las páginas propias también junto a «Volver a las ofertas». En Configuración no hay pie porque esa página tiene alto fijo y no scrollea.',
      en: 'In the island the link shows on wide screens and when it is not compact; on phones it is always at the bottom of the page, and on standalone pages also next to “Back to jobs”. Settings has no footer because that page has a fixed height and does not scroll.',
      pt: 'Na ilha, o link aparece em telas largas e quando não está compacta; no celular fica sempre no final da página, e nas páginas próprias também ao lado de “Voltar às vagas”. Configurações não tem rodapé porque essa página tem altura fixa e não rola.',
    },
  ],
  issues: [15, 186],
  where: {
    view: 'all',
    check: {
      es: 'En el encabezado y al final de la página está «¿Contratás? Publicá gratis» llevando a /publicar. En /empresas, sin completar nada, Entrar responde qué campo falta y lleva el foco ahí; «Olvidé la contraseña» abre el paso de recuperación con sus dos caminos y el botón Volver.',
      en: 'The header and the bottom of the page show “Hiring? Post for free” leading to /publicar. On /empresas, with nothing filled in, Sign in says which field is missing and moves focus there; “I forgot my password” opens the recovery step with its two paths and the Go back button.',
      pt: 'No cabeçalho e no final da página está “Contratando? Publique grátis” levando a /publicar. Em /empresas, sem preencher nada, Entrar responde qual campo falta e leva o foco até ele; “Esqueci a senha” abre a etapa de recuperação com seus dois caminhos e o botão Voltar.',
    },
  },
}
