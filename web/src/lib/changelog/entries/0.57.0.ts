import type { ChangelogEntry } from '../changelog.ts'

/** v0.57.0 · Dispositivos con sesión abierta, correo confirmado y sync que no se traba */
export const entry: ChangelogEntry = {
  version: '0.57.0',
  audience: 'public',
  date: '2026-12-08',
  title: {
    es: 'Tus dispositivos, el correo confirmado y un sync que no se traba',
    en: 'Your devices, a confirmed email and a sync that does not get stuck',
    pt: 'Seus dispositivos, o e-mail confirmado e um sync que não trava',
  },
  summary: {
    es: 'La pestaña Cuenta lista los navegadores con la sesión abierta, para ordenarlos, ponerles nombre y cerrar uno o todos los demás. El correo ahora se confirma con un código de seis cifras, y la sincronización dejó de quedarse trabada cuando cambia la clave del servidor.',
    en: 'The Account tab lists the browsers that are signed in, so you can sort them, name them and sign out one or all the others. The email is now confirmed with a six-digit code, and sync no longer gets stuck when the server key changes.',
    pt: 'A aba Conta lista os navegadores com a sessão aberta, para ordená-los, dar um nome e encerrar um ou todos os outros. O e-mail agora se confirma com um código de seis dígitos, e a sincronização deixou de travar quando a chave do servidor muda.',
  },
  notes: [
    {
      es: 'Dispositivos: cada sesión muestra navegador y sistema ("Chrome · Windows"), el país y las fechas de inicio y último uso. Se ordena por último uso, inicio, nombre, navegador o país. Se puede ponerle un nombre propio, cerrar la sesión de uno o de todos los demás.',
      en: 'Devices: each session shows the browser and system ("Chrome · Windows"), the country and the sign-in and last-use dates. Sort by last use, sign-in, name, browser or country. You can give one a name of your own, and sign out one device or all the others.',
      pt: 'Dispositivos: cada sessão mostra o navegador e o sistema ("Chrome · Windows"), o país e as datas de início e último uso. Ordene por último uso, início, nome, navegador ou país. Dá para dar um nome próprio e encerrar um dispositivo ou todos os outros.',
    },
    {
      es: 'Privacidad: del user agent y de la IP no se guarda nada. Se resumen en el momento (navegador, sistema) y el país sale de la cabecera del edge. Todo se borra al cerrar la sesión. La política de privacidad y Architecture.md lo dicen.',
      en: 'Privacy: nothing is stored from the user agent or the IP. They are summarized on the spot (browser, system) and the country comes from the edge header. All of it is deleted when the session closes. The privacy policy and Architecture.md say so.',
      pt: 'Privacidade: nada do user agent nem do IP é guardado. Eles são resumidos na hora (navegador, sistema) e o país vem do cabeçalho do edge. Tudo é apagado quando a sessão se fecha. A política de privacidade e o Architecture.md dizem isso.',
    },
    {
      es: 'Correo: guardar uno nuevo lo deja pendiente hasta confirmar un código de seis cifras que llega a esa casilla (vence en 15 minutos, cinco intentos, un reenvío por minuto). El anterior sigue valiendo hasta entonces. Los correos que ya estaban guardados aparecen como "Falta confirmar".',
      en: 'Email: saving a new one leaves it pending until you confirm a six-digit code sent to that address (15 minutes, five tries, one resend per minute). The previous one stays valid until then. Emails that were already saved show as "Needs confirming".',
      pt: 'E-mail: salvar um novo o deixa pendente até confirmar um código de seis dígitos enviado a esse endereço (15 minutos, cinco tentativas, um reenvio por minuto). O anterior continua valendo até lá. Os e-mails já salvos aparecem como "Falta confirmar".',
    },
    {
      es: 'Sync: cambiar el perfil con la sincronización prendida disparaba un bucle de pedidos que terminaba en "demasiadas peticiones" y dejaba la cuenta sin sincronizar; ahora un cambio es un solo envío. Además, si el servidor cambiaba de clave de cifrado, lo ya guardado no se podía leer y el interruptor quedaba trabado con un error. Ahora se lee como vacío y el próximo envío lo pisa. Y si un envío falla, se avisa en vez de callarlo.',
      en: 'Sync: changing the profile with sync on triggered a request loop that ended in "too many requests" and left the account unsynced; now a change is a single send. Also, when the server changed its encryption key, what was already saved could not be read and the switch got stuck on an error. Now it reads as empty and the next send overwrites it. And if a send fails, you are told instead of it failing silently.',
      pt: 'Sync: mudar o perfil com a sincronização ligada disparava um loop de pedidos que terminava em "muitas requisições" e deixava a conta sem sincronizar; agora uma mudança é um único envio. Além disso, quando o servidor trocava a chave de cifragem, o que já estava salvo não podia ser lido e o interruptor travava com um erro. Agora ele é lido como vazio e o próximo envio o sobrescreve. E se um envio falhar, você é avisado em vez de falhar em silêncio.',
    },
  ],
  issues: [173],
  where: {
    view: 'settings',
    section: 'cuenta',
    check: {
      es: 'Entrá a tu cuenta desde dos navegadores: en Configuración → Cuenta aparecen los dos, el actual marcado. Ponele nombre a uno, ordená la lista y cerrá el otro desde el primero. Cargá un correo: pide el código antes de darlo por válido.',
      en: 'Sign in from two browsers: in Settings → Account both show up, the current one marked. Name one, sort the list and sign the other out from the first. Add an email: it asks for the code before counting it as valid.',
      pt: 'Entre pela conta em dois navegadores: em Configurações → Conta aparecem os dois, o atual marcado. Dê um nome a um, ordene a lista e encerre o outro a partir do primeiro. Adicione um e-mail: ele pede o código antes de valer.',
    },
  },
}
