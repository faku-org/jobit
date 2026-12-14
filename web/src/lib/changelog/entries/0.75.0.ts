import type { ChangelogEntry } from '../changelog.ts'

/** v0.75.0 · Las empresas viven en /empresas: directorio, ficha y panel */
export const entry: ChangelogEntry = {
  version: '0.75.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Las empresas viven en /empresas: directorio, ficha y panel propio',
    en: 'Companies live at /empresas: directory, page and their own panel',
    pt: 'As empresas ficam em /empresas: diretório, página e painel próprio',
  },
  summary: {
    es: '/empresas es ahora el directorio público de empresas con ofertas abiertas (logo si la empresa tiene cuenta aprobada, rubro, departamento y cantidad de ofertas), con buscador, orden por nombre o por ofertas y paginación. La página pública de cada empresa se mudó de /empresa/<slug> a /empresas/<slug> (la dirección vieja redirige para siempre), el panel con sesión vive en /empresas/<slug>/admin y el ingreso —login, alta y recuperación— en /empresas/entrar; los enlaces viejos de recuperación sobre /empresas siguen funcionando y llevan ahí (#186).',
    en: '/empresas is now the public directory of companies with open jobs (logo when the company has an approved account, sector, department and open-offer count), with search, sorting by name or by open offers, and pagination. Each company’s public page moved from /empresa/<slug> to /empresas/<slug> (the old address redirects permanently), the signed-in panel lives at /empresas/<slug>/admin, and sign-in —login, registration and recovery— at /empresas/entrar; old recovery links on /empresas still work and land there (#186).',
    pt: '/empresas agora é o diretório público de empresas com vagas abertas (logo quando a empresa tem conta aprovada, setor, departamento e número de vagas), com busca, ordenação por nome ou por vagas e paginação. A página pública de cada empresa saiu de /empresa/<slug> para /empresas/<slug> (o endereço antigo redireciona para sempre), o painel com sessão fica em /empresas/<slug>/admin e o acesso —login, cadastro e recuperação— em /empresas/entrar; os links antigos de recuperação em /empresas continuam funcionando e chegam lá (#186).',
  },
  notes: [
    {
      es: 'Interno: en producción nginx sirve `empresas.html` en `/empresas/entrar` (=) y en `/empresas/<slug>/admin` (regex antes del prefijo `/empresas/` sin `^~`, o el regex nunca se evaluaría); el directorio y la pública van a la API, y `/empresa/` también, para el 301. En desarrollo hace lo mismo el plugin de rutas y un bypass del proxy en `web/vite.config.ts`. Los slugs entrar/admin/api/nueva/buscar quedan reservados y el alta los rechaza (#186).',
      en: 'Internal: in production nginx serves `empresas.html` at `/empresas/entrar` (=) and at `/empresas/<slug>/admin` (a regex ahead of the `/empresas/` prefix without `^~`, or the regex would never be evaluated); the directory and the public page go to the API, as does `/empresa/`, for the 301. In development the page-routes plugin and a proxy bypass in `web/vite.config.ts` do the same. The slugs entrar/admin/api/nueva/buscar are reserved and registration rejects them (#186).',
      pt: 'Interno: em produção o nginx serve `empresas.html` em `/empresas/entrar` (=) e em `/empresas/<slug>/admin` (um regex antes do prefixo `/empresas/` sem `^~`, ou o regex nunca seria avaliado); o diretório e a página pública vão para a API, assim como `/empresa/`, para o 301. Em desenvolvimento o plugin de rotas e um bypass do proxy em `web/vite.config.ts` fazem o mesmo. Os slugs entrar/admin/api/nueva/buscar ficam reservados e o cadastro os rejeita (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Abrí /empresas: está el directorio, con buscador y orden. Abrí la ficha de una empresa y probá la dirección vieja /empresa/<slug>: llegás a la nueva. En /empresas/entrar entrá a tu cuenta: la dirección queda en /empresas/<tu-empresa>/admin.',
      en: 'Open /empresas: there is the directory, with search and sorting. Open a company page and try the old /empresa/<slug> address: you land on the new one. At /empresas/entrar sign in: the address becomes /empresas/<your-company>/admin.',
      pt: 'Abra /empresas: está o diretório, com busca e ordenação. Abra a página de uma empresa e teste o endereço antigo /empresa/<slug>: você chega ao novo. Em /empresas/entrar entre na sua conta: o endereço fica em /empresas/<sua-empresa>/admin.',
    },
  },
}
