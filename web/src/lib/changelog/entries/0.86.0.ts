import type { ChangelogEntry } from '../changelog.ts'

/** v0.86.0 · El origen detrás de Cloudflare queda bajo test */
export const entry: ChangelogEntry = {
  version: '0.86.0',
  audience: 'internal',
  date: '2026-12-13',
  title: {
    es: 'El origen solo contesta al edge de Cloudflare, ahora con test',
    en: 'The origin only answers the Cloudflare edge, now with a test',
    pt: 'A origem só responde ao edge da Cloudflare, agora com teste',
  },
  summary: {
    es: 'Un test nuevo exige en cada corrida que la configuración de nginx siga incluyendo el gate del edge de Cloudflare (403 a todo lo que venga directo a la IP del servidor) y que ningún location reemplace la cadena de X-Forwarded-For en vez de agregar la suya.',
    en: 'A new test requires on every run that the nginx configuration keeps including the Cloudflare edge gate (403 to anything coming straight at the server IP) and that no location replaces the X-Forwarded-For chain instead of appending its own.',
    pt: 'Um teste novo exige em cada execução que a configuração do nginx continue incluindo o gate do edge da Cloudflare (403 para tudo o que venha direto ao IP do servidor) e que nenhum location substitua a cadeia de X-Forwarded-For em vez de agregar a sua.',
  },
  notes: [
    {
      es: 'Interno: el gate del origen (snippet `cloudflare-edge-gate.conf` generado por el host) ya existía; faltaba que el repo lo cuidara. `api/src/proxy-trust.test.ts` lee `deploy/nginx.conf` y falla si desaparece el include o el 403, o si un `proxy_set_header X-Forwarded-For` deja de usar `$proxy_add_x_forwarded_for`. Quien pide directo a la IP del servidor puede escribir `CF-Connecting-IP` o una primera entrada falsa de `X-Forwarded-For`; con el gate, ese pedido ni llega a la API.',
      en: 'Internal: the origin gate (the host-generated `cloudflare-edge-gate.conf` snippet) already existed; what was missing was the repo guarding it. `api/src/proxy-trust.test.ts` reads `deploy/nginx.conf` and fails if the include or the 403 disappears, or if a `proxy_set_header X-Forwarded-For` stops using `$proxy_add_x_forwarded_for`. Anyone asking the server IP directly can write `CF-Connecting-IP` or a fake first `X-Forwarded-For` entry; with the gate, that request never reaches the API.',
      pt: 'Interno: o gate da origem (snippet `cloudflare-edge-gate.conf` gerado pelo host) já existia; faltava o repositório protegê-lo. `api/src/proxy-trust.test.ts` lê `deploy/nginx.conf` e falha se o include ou o 403 desaparecer, ou se um `proxy_set_header X-Forwarded-For` deixar de usar `$proxy_add_x_forwarded_for`. Quem pede direto ao IP do servidor pode escrever `CF-Connecting-IP` ou uma primeira entrada falsa de `X-Forwarded-For`; com o gate, esse pedido nem chega à API.',
    },
  ],
  issues: [225],
  where: {
    view: 'all',
    check: {
      es: 'No hay nada visible: es un test interno. Si alguien borra el gate de nginx.conf o reemplaza la cadena de X-Forwarded-For, `bun run check` se pone rojo.',
      en: 'Nothing visible: it is an internal test. If someone removes the nginx gate or replaces the X-Forwarded-For chain, `bun run check` goes red.',
      pt: 'Nada visível: é um teste interno. Se alguém apagar o gate do nginx.conf ou substituir a cadeia de X-Forwarded-For, `bun run check` fica vermelho.',
    },
  },
}
