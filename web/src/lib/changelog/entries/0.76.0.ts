import type { ChangelogEntry } from '../changelog.ts'

/** v0.76.0 · Logo solo, límite de cambios, caché y auditoría SEO */
export const entry: ChangelogEntry = {
  version: '0.76.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'El logo de la empresa sale solo de su sitio, y el panel pone un tope a los cambios',
    en: 'The company logo comes from its own site, and the panel caps changes',
    pt: 'O logo da empresa vem sozinho do seu site, e o painel limita as mudanças',
  },
  summary: {
    es: 'Al crear la cuenta o cargar el sitio por primera vez, JobIt busca el ícono de la empresa en su web y lo usa como logo, si tiene buen tamaño; un logo subido a mano siempre gana. El panel de empresa acepta hasta 60 cambios cada 10 minutos y 10 correos por hora, y avisa cuándo volver a probar. Las respuestas públicas del tablero llevan ETag, así que volver a pedirlas sin cambios cuesta casi nada. Los títulos de las guías de recursos y de entrevista por puesto ya entran en lo que muestra un buscador. Además: el tablero ya no pide sin parar la página que falló, un código del segundo paso vale una sola vez, y un llamado figura abierto desde la medianoche de Uruguay y no desde las 21 h del día anterior (#204).',
    en: 'When an account is created or its website is set for the first time, JobIt looks for the company icon on that site and uses it as the logo if it is large enough; a logo uploaded by hand always wins. The company panel accepts up to 60 changes every 10 minutes and 10 emails per hour, and says when to try again. Public board responses carry an ETag, so asking again with no changes costs almost nothing. The titles of the resource guides and the per-role interview guides now fit what a search engine shows. Also: the board no longer re-requests a page that failed over and over, a second-step code works only once, and a public call shows as open from midnight in Uruguay rather than 9 p.m. the day before (#204).',
    pt: 'Ao criar a conta ou cadastrar o site pela primeira vez, o JobIt procura o ícone da empresa no site e o usa como logo, se tiver bom tamanho; um logo enviado à mão sempre vence. O painel da empresa aceita até 60 mudanças a cada 10 minutos e 10 e-mails por hora, e avisa quando tentar de novo. As respostas públicas do quadro levam ETag, então pedir de novo sem mudanças custa quase nada. Os títulos dos guias de recursos e de entrevista por cargo agora cabem no que um buscador mostra. Além disso: o quadro não pede mais sem parar a página que falhou, um código do segundo passo vale uma só vez, e um concurso aparece aberto a partir da meia-noite do Uruguai e não das 21 h do dia anterior (#204).',
  },
  notes: [
    {
      es: 'Interno: el logo se trae con el mismo lector seguro de enlaces (solo IP públicas, conexión fijada, tope de bytes y de tiempo) y solo acepta PNG, JPG, WEBP o GIF de 48 px o más (`api/src/logo.ts`; `JOBIT_LOGO_AUTO=false` lo apaga). El tope del panel es por empresa (`api/src/empresas.ts`). La caché está en `api/src/http-cache.ts` y deja afuera todo lo del panel. Suma una auditoría SEO que recorre el sitemap (`seo-audit.test.ts`) y una prueba del recorrido entero de una empresa, del alta a la oferta archivada (`empresas-flow.test.ts`). Los límites de intentos ya no se pueden saltear mandando un `X-Forwarded-For` propio: se usa `CF-Connecting-IP` y, sin Cloudflare, la última entrada, la que agrega nginx (`api/src/limit.ts`). El envío de correo tiene un tiempo máximo de 10 segundos y los rebotes se comparan sin mayúsculas (`api/src/mail.ts`) (#204).',
      en: 'Internal: the logo is fetched with the same safe link reader (public IPs only, pinned connection, byte and time caps) and only PNG, JPG, WEBP or GIF of 48 px or more is accepted (`api/src/logo.ts`; `JOBIT_LOGO_AUTO=false` turns it off). The panel cap is per company (`api/src/empresas.ts`). The cache lives in `api/src/http-cache.ts` and leaves everything in the panel out. Adds an SEO audit that walks the sitemap (`seo-audit.test.ts`) and a test of a company’s whole journey, from sign-up to an archived offer (`empresas-flow.test.ts`). Attempt limits can no longer be bypassed by sending one’s own `X-Forwarded-For`: `CF-Connecting-IP` is used and, without Cloudflare, the last entry, the one nginx appends (`api/src/limit.ts`). Mail sending has a 10-second timeout and bounces are compared case-insensitively (`api/src/mail.ts`) (#204).',
      pt: 'Interno: o logo é buscado com o mesmo leitor seguro de links (só IPs públicos, conexão fixada, limite de bytes e de tempo) e só aceita PNG, JPG, WEBP ou GIF de 48 px ou mais (`api/src/logo.ts`; `JOBIT_LOGO_AUTO=false` o desliga). O limite do painel é por empresa (`api/src/empresas.ts`). O cache fica em `api/src/http-cache.ts` e deixa de fora tudo do painel. Soma uma auditoria de SEO que percorre o sitemap (`seo-audit.test.ts`) e um teste do percurso inteiro de uma empresa, do cadastro à vaga arquivada (`empresas-flow.test.ts`). Os limites de tentativas não podem mais ser contornados enviando um `X-Forwarded-For` próprio: usa-se `CF-Connecting-IP` e, sem Cloudflare, a última entrada, a que o nginx acrescenta (`api/src/limit.ts`). O envio de e-mail tem um tempo máximo de 10 segundos e os rebotes são comparados sem maiúsculas (`api/src/mail.ts`) (#204).',
    },
  ],
  issues: [204],
  where: {
    view: 'all',
    check: {
      es: 'En el panel de empresa: crear una cuenta con el sitio de la empresa y ver que el logo aparece solo. Hacer muchos cambios seguidos y ver el aviso para probar en unos minutos.',
      en: 'In the company panel: create an account with the company website and see the logo appear by itself. Make many changes in a row and see the notice to try again in a few minutes.',
      pt: 'No painel da empresa: criar uma conta com o site da empresa e ver o logo aparecer sozinho. Fazer muitas mudanças seguidas e ver o aviso para tentar de novo em alguns minutos.',
    },
  },
}
