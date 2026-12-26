import type { ChangelogEntry } from '../changelog.ts'

/** La portada pide las ofertas una sola vez y ya no muestra el detalle técnico del error (#335). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'La portada carga las ofertas de una sola vez',
    en: 'The home loads offers just once',
    pt: 'A página inicial carrega as vagas uma só vez',
  },
  summary: {
    es: 'Al abrir JobIt, el primer pedido de ofertas competía con la consulta de la versión del tablero: si la versión llegaba primero, el pedido se cancelaba y se volvía a hacer. Ahora el primer pedido sigue en camino y la portada no queda en un error técnico.',
    en: 'When opening JobIt, the first offers request raced the board version check: if the version arrived first, the request was cancelled and sent again. Now the first request stays on its way and the home no longer shows a technical error.',
    pt: 'Ao abrir o JobIt, o primeiro pedido de vagas competia com a consulta da versão do tabuleiro: se a versão chegasse primeiro, o pedido era cancelado e refeito. Agora o primeiro pedido segue o caminho e a página inicial não fica em um erro técnico.',
  },
  notes: [
    {
      es: 'Si falla la carga de las ofertas queda el título y el botón Reintentar, sin el detalle de la API en pantalla.',
      en: 'If loading offers fails, the title and Try again button remain, without the API detail on screen.',
      pt: 'Se o carregamento das vagas falhar, ficam o título e o botão Tentar de novo, sem o detalhe da API na tela.',
    },
    {
      es: 'Interno: `useJobs` estrena la versión de `/api/meta` sobre el `pending` en vuelo sin reemplazarlo, así el efecto no limpia el `AbortController` y no aborta el primer `/api/jobs` (Nginx registraba ese corte como 499). `resync` en `useJobs.ts` cubre la transición y `useJobs.test.ts` verifica que el `pending` sea el mismo objeto; el estado de error de la portada ya no imprime `La API respondió <status>`.',
      en: 'Internal: `useJobs` adopts the `/api/meta` version over the in-flight `pending` without replacing it, so the effect does not clean up the `AbortController` and does not abort the first `/api/jobs` (Nginx logged that close as 499). `resync` in `useJobs.ts` covers the transition and `useJobs.test.ts` checks that `pending` is the same object; the home error state no longer prints `La API respondió <status>`.',
      pt: 'Interno: `useJobs` adota a versão de `/api/meta` sobre o `pending` em voo sem substituí-lo, então o efeito não limpa o `AbortController` e não aborta o primeiro `/api/jobs` (o Nginx registrava esse corte como 499). `resync` em `useJobs.ts` cobre a transição e `useJobs.test.ts` verifica que o `pending` é o mesmo objeto; o estado de erro da página inicial não imprime mais `La API respondió <status>`.',
    },
  ],
  issues: [335],
  where: {
    view: 'all',
    check: {
      es: 'Abrí la portada con el almacenamiento vacío: las ofertas cargan sin mostrar «La API respondió 499»; si se fuerza un error de red, queda el título y Reintentar.',
      en: 'Open the home with empty storage: offers load without showing “La API respondió 499”; if a network error is forced, the title and Try again remain.',
      pt: 'Abra a página inicial com o armazenamento vazio: as vagas carregam sem mostrar «La API respondió 499»; se for forçado um erro de rede, ficam o título e Tentar de novo.',
    },
  },
}
