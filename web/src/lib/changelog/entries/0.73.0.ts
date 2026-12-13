import type { ChangelogEntry } from '../changelog.ts'

/** v0.73.0 · Cloudflare Access delante del panel, verificado también en el origen */
export const entry: ChangelogEntry = {
  version: '0.73.0',
  audience: 'internal',
  date: '2026-12-12',
  title: {
    es: 'El panel de administración suma Cloudflare Access, verificado también en el servidor',
    en: 'The admin panel adds Cloudflare Access, verified at the server too',
    pt: 'O painel de administração soma o Cloudflare Access, verificado também no servidor',
  },
  summary: {
    es: 'Delante de `/admin` y de `/api/admin` puede ir una aplicación de Cloudflare Access (Zero Trust): Cloudflare autentica a la persona antes de dejar pasar el pedido y la API vuelve a verificar su JWT (firma, audiencia, emisor y vencimiento) en el origen, sobre las cuentas del panel con segundo paso obligatorio, que no cambian. Sin esas variables no se verifica nada (así corre en local); con una sola, `/api/admin` queda cerrado en vez de abierto en silencio (#186).',
    en: 'In front of `/admin` and `/api/admin` there can now be a Cloudflare Access (Zero Trust) application: Cloudflare authenticates the person before letting the request through, and the API re-verifies its JWT (signature, audience, issuer and expiry) at the origin, on top of the panel accounts with their mandatory second step, which do not change. With none of the settings the API verifies nothing (as in local development); with only one of them, `/api/admin` stays closed instead of silently open (#186).',
    pt: 'Diante de `/admin` e de `/api/admin` pode haver um aplicativo do Cloudflare Access (Zero Trust): o Cloudflare autentica a pessoa antes de deixar a solicitação passar e a API verifica seu JWT novamente (assinatura, audience, emissor e validade) na origem, sobre as contas do painel com segundo passo obrigatório, que não mudam. Sem nenhuma configuração, nada é verificado (como em desenvolvimento local); só com uma delas, `/api/admin` fica fechado em vez de aberto em silêncio (#186).',
  },
  notes: [
    {
      es: 'Interno: la verificación vive en `api/src/cf-access.ts` (`CF_ACCESS_TEAM_DOMAIN` + `CF_ACCESS_AUD`, sin dependencia nueva: Web Crypto y `fetch` al JWKS del equipo, cacheado una hora). Corre antes de cualquier ruta de `/api/admin` —incluidas las que no piden sesión— y contesta un 403 genérico; el token y la identidad del JWT no se guardan ni se loguean, y la audiencia nunca sale en el log. El arranque anuncia siempre qué quedó configurado. El paso a paso para darla de alta está en `deploy/README.md` (#186).',
      en: 'Internal: verification lives in `api/src/cf-access.ts` (`CF_ACCESS_TEAM_DOMAIN` + `CF_ACCESS_AUD`, no new dependency: Web Crypto and `fetch` against the team JWKS, cached for an hour). It runs before any `/api/admin` route —including the unauthenticated ones— and answers a generic 403; the token and the JWT identity are neither stored nor logged, and the audience never reaches the log. Startup always announces what ended up configured. The step-by-step to set it up is in `deploy/README.md` (#186).',
      pt: 'Interno: a verificação vive em `api/src/cf-access.ts` (`CF_ACCESS_TEAM_DOMAIN` + `CF_ACCESS_AUD`, sem dependência nova: Web Crypto e `fetch` ao JWKS do time, em cache por uma hora). Ela roda antes de qualquer rota de `/api/admin` —inclusive as sem sessão— e responde um 403 genérico; o token e a identidade do JWT não são guardados nem registrados, e o audience nunca vai ao log. A inicialização sempre anuncia o que ficou configurado. O passo a passo para ativá-la está em `deploy/README.md` (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Sin cambios visibles en la pantalla: en producción, /admin pide primero el ingreso de Cloudflare (código por correo o el proveedor elegido) y recién después usuario, contraseña y código del panel; sin completar el primero, la API contesta 403.',
      en: 'No visible screen changes: in production, /admin asks for the Cloudflare sign-in first (email code or the chosen provider) and only then username, password and panel code; without completing the first, the API answers 403.',
      pt: 'Sem mudanças visíveis na tela: em produção, /admin pede primeiro o acesso do Cloudflare (código por e-mail ou o provedor escolhido) e só depois usuário, senha e código do painel; sem completar o primeiro, a API responde 403.',
    },
  },
}
