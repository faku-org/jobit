import type { ChangelogEntry } from '../changelog.ts'

/** v0.81.0 · Cabecera y pie con vida en todo el sitio, y enlaces que no saltan a producción */
export const entry: ChangelogEntry = {
  version: '0.81.0',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'La cabecera y el pie ahora se parecen a JobIt, y los enlaces no saltan a producción',
    en: 'The header and footer now look like JobIt, and links no longer jump to production',
    pt: 'O cabeçalho e o rodapé agora parecem com o JobIt, e os links não saltam para produção',
  },
  summary: {
    es: 'Todas las páginas del servidor (/publicar, /empresas, las fichas) y el panel de empresa comparten una cabecera pegajosa de vidrio con la marca, el beta y pastillas de navegación, como la isla de la app. El pie suma un bloque de marca con la promesa Zero Data y cuatro columnas útiles en la app, el panel y las páginas. Y navegar en local ya no redirige a jobs.wefaber.net: los enlaces internos van relativos.',
    en: 'Every server page (/publicar, /empresas, job pages) and the company panel now share a sticky glass header with the brand mark, the beta pill and navigation pills, like the app island. The footer gains a brand block with the Zero Data promise and four useful columns in the app, the panel and the server pages. And browsing locally no longer redirects to jobs.wefaber.net: internal links are relative.',
    pt: 'Todas as páginas do servidor (/publicar, /empresas, as fichas) e o painel de empresas compartilham um cabeçalho fixo de vidro com a marca, o selo beta e pílulas de navegação, como a ilha do app. O rodapé ganha um bloco de marca com a promessa Zero Data e quatro colunas úteis no app, no painel e nas páginas. E navegar em local não redireciona mais para jobs.wefaber.net: os links internos são relativos.',
  },
  notes: [
    {
      es: 'Cabecera única: la marca en squircle con "JobIt" y el beta, las pastillas Buscar ofertas / Empresas / Publicar ofertas en las páginas del servidor, y en el panel la empresa con su logo y estado, sus secciones y Salir. Es pegajosa y de vidrio (`surface-glass`, tinte al 80% con fallback sólido sin blur, con transparencia reducida o con colores forzados), en los dos temas y en el teléfono. El pie deja de ser una línea: bloque de marca con la promesa, la nota Zero Data, el correo, y las columnas Buscar trabajo, Empresas, Emprendimientos y servicios y JobIt, con el crédito a WeFaber al final.',
      en: 'One header: the squircle brand mark with "JobIt" and the beta pill, the Search jobs / Companies / Post a job pills on server pages, and in the panel the company with its logo and status, its sections and Sign out. It sticks and is glass (`surface-glass`, 80% tint with a solid fallback without blur, with reduced transparency or forced colours), in both themes and on phones. The footer is no longer one line: a brand block with the promise, the Zero Data note, the email, and the Find a job, Companies, Ventures and services and JobIt columns, with the WeFaber credit at the end.',
      pt: 'Um só cabeçalho: a marca em squircle com "JobIt" e o selo beta, as pílulas Buscar vagas / Empresas / Publicar vagas nas páginas do servidor e, no painel, a empresa com seu logo e estado, suas seções e Sair. É fixo e de vidro (`surface-glass`, tom de 80% com fallback sólido sem blur, com transparência reduzida ou cores forçadas), nos dois temas e no celular. O rodapé deixa de ser uma linha: bloco de marca com a promessa, a nota Zero Data, o e-mail e as colunas Buscar trabalho, Empresas, Empreendimentos e serviços e JobIt, com o crédito ao WeFaber no final.',
    },
    {
      es: 'Enlaces locales: en desarrollo, los enlaces de navegación (cabecera, pie, botones, formularios, paginación) apuntaban a https://jobs.wefaber.net y sacaban a quien probaba del entorno local. Ahora son relativos y se quedan donde estés probando. Siguen absolutos, como corresponde, el canonical, og:url, el sitemap, el JSON-LD y los correos. Un test nuevo en la API falla si un href de las páginas del servidor vuelve a apuntar a producción (#186).',
      en: 'Local links: in development, navigation links (header, footer, buttons, forms, pagination) pointed at https://jobs.wefaber.net and took whoever was testing out of their local environment. They are now relative and stay wherever you are testing. Canonical, og:url, the sitemap, JSON-LD and emails stay absolute, as they should. A new API test fails if a server-page href ever points at production again (#186).',
      pt: 'Links locais: em desenvolvimento, os links de navegação (cabeçalho, rodapé, botões, formulários, paginação) apontavam para https://jobs.wefaber.net e tiravam quem testava do ambiente local. Agora são relativos e ficam onde você estiver testando. Canonical, og:url, sitemap, JSON-LD e e-mails seguem absolutos, como devem. Um novo teste na API falha se um href das páginas do servidor voltar a apontar para produção (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En local: abrí /publicar y /empresas, el panel en /empresas/entrar y la home; la cabecera es la misma en todas, el pie tiene las cuatro columnas, y ningún enlace salta a jobs.wefaber.net.',
      en: 'Locally: open /publicar and /empresas, the panel at /empresas/entrar and the home page; the header is the same everywhere, the footer shows the four columns, and no link jumps to jobs.wefaber.net.',
      pt: 'Em local: abra /publicar e /empresas, o painel em /empresas/entrar e a home; o cabeçalho é o mesmo em todas, o rodapé mostra as quatro colunas e nenhum link salta para jobs.wefaber.net.',
    },
  },
}
