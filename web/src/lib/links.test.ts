import { describe, expect, test } from 'bun:test'
import {
  LINK_KINDS,
  MAX_USERNAME_CHARS,
  type LinkKind,
  cleanUsername,
  detectNetwork,
  hasUsername,
  isBlockedLink,
  linkKindOf,
  looksLikeLink,
  normalizeLinkUrl,
  urlFromUsername,
  usernameFromUrl,
  usernamePrefix,
} from './links.ts'

describe('normalizeLinkUrl', () => {
  test('agrega https, saca la barra final y mantiene la ruta', () => {
    expect(normalizeLinkUrl('github.com/faku/')).toBe('https://github.com/faku')
    expect(normalizeLinkUrl('  https://faku.dev/portfolio/ ')).toBe(
      'https://faku.dev/portfolio',
    )
    expect(normalizeLinkUrl('https://faku.dev/')).toBe('https://faku.dev')
  })

  test('saca parámetros de seguimiento y conserva los demás', () => {
    expect(
      normalizeLinkUrl(
        'https://www.linkedin.com/in/faku/?utm_source=share&utm_medium=x&trk=feed&trkCampaign=share&origReferrer=x',
      ),
    ).toBe('https://linkedin.com/in/faku?origReferrer=x')
    expect(normalizeLinkUrl('https://faku.dev/?utm_campaign=a&fbclid=b')).toBe(
      'https://faku.dev',
    )
    expect(normalizeLinkUrl('https://faku.dev/a/?utm_source=x')).toBe(
      'https://faku.dev/a',
    )
    expect(
      normalizeLinkUrl('https://github.com/faku?_tse=1&gclid=x#seccion'),
    ).toBe('https://github.com/faku')
  })

  test('saca el www. del host', () => {
    expect(normalizeLinkUrl('https://www.faku.dev/portfolio')).toBe(
      'https://faku.dev/portfolio',
    )
    expect(normalizeLinkUrl('www.github.com/faku')).toBe(
      'https://github.com/faku',
    )
  })

  test('solo http y https; sin credenciales embebidas', () => {
    expect(normalizeLinkUrl('javascript:alert(1)')).toBe('')
    expect(normalizeLinkUrl('data:text/html,hola')).toBe('')
    expect(normalizeLinkUrl('ftp://x.com/a')).toBe('')
    expect(normalizeLinkUrl('https://user:pass@github.com/faku')).toBe('')
  })

  test('lo que no es una URL queda vacío', () => {
    expect(normalizeLinkUrl('')).toBe('')
    expect(normalizeLinkUrl('mi portfolio')).toBe('')
    expect(normalizeLinkUrl('localhost')).toBe('')
  })
})

describe('detectNetwork y linkKindOf', () => {
  test('reconoce cada red por dominio, con y sin esquema, y subdominios', () => {
    expect(detectNetwork('https://www.linkedin.com/in/faku')).toBe('linkedin')
    expect(detectNetwork('linkedin.com/in/faku')).toBe('linkedin')
    expect(detectNetwork('https://github.com/faku')).toBe('github')
    expect(detectNetwork('https://gitlab.com/faku')).toBe('gitlab')
    expect(detectNetwork('https://www.behance.net/faku')).toBe('behance')
    expect(detectNetwork('https://dribbble.com/faku')).toBe('dribbble')
    expect(detectNetwork('https://instagram.com/faku')).toBe('instagram')
    expect(detectNetwork('https://x.com/faku')).toBe('x')
    expect(detectNetwork('https://twitter.com/faku')).toBe('x')
    expect(detectNetwork('https://m.youtube.com/@faku')).toBe('youtube')
    expect(detectNetwork('https://www.tiktok.com/@faku')).toBe('tiktok')
    expect(detectNetwork('https://medium.com/@faku')).toBe('medium')
    expect(detectNetwork('https://stackoverflow.com/users/123/faku')).toBe(
      'stackoverflow',
    )
  })

  test('dominios parecidos no cuentan como la red', () => {
    expect(detectNetwork('https://notlinkedin.com/in/x')).toBeNull()
    expect(detectNetwork('https://github.com.evil.dev/faku')).toBeNull()
    expect(detectNetwork('https://faku.dev')).toBeNull()
    expect(detectNetwork('javascript:github.com')).toBeNull()
  })

  test('linkKindOf: lo que no es una red conocida es "otro"', () => {
    expect(linkKindOf('https://www.linkedin.com/in/faku')).toBe('linkedin')
    expect(linkKindOf('https://github.com/faku')).toBe('github')
    expect(linkKindOf('https://faku.dev')).toBe('other')
    expect(linkKindOf('https://notlinkedin.com/in/x')).toBe('other')
  })
})

describe('urlFromUsername', () => {
  test('arma la URL de cada red con usuario', () => {
    expect(urlFromUsername('linkedin', 'faku')).toBe(
      'https://linkedin.com/in/faku',
    )
    expect(urlFromUsername('github', 'faku')).toBe('https://github.com/faku')
    expect(urlFromUsername('gitlab', 'faku')).toBe('https://gitlab.com/faku')
    expect(urlFromUsername('behance', 'faku')).toBe('https://behance.net/faku')
    expect(urlFromUsername('dribbble', 'faku')).toBe(
      'https://dribbble.com/faku',
    )
    expect(urlFromUsername('instagram', 'faku')).toBe(
      'https://instagram.com/faku',
    )
    expect(urlFromUsername('x', 'faku')).toBe('https://x.com/faku')
    expect(urlFromUsername('youtube', 'faku')).toBe('https://youtube.com/@faku')
    expect(urlFromUsername('tiktok', 'faku')).toBe('https://tiktok.com/@faku')
    expect(urlFromUsername('medium', 'faku')).toBe('https://medium.com/@faku')
  })

  test('quita el @ de adelante y los espacios de los bordes', () => {
    expect(urlFromUsername('github', '  @faku ')).toBe(
      'https://github.com/faku',
    )
    expect(urlFromUsername('x', '@@faku')).toBe('https://x.com/faku')
  })

  test('rechaza usuarios con caracteres que no van o espacios', () => {
    expect(urlFromUsername('github', 'fa ku')).toBeNull()
    expect(urlFromUsername('github', 'fa/ku')).toBeNull()
    expect(urlFromUsername('github', 'fa?ku')).toBeNull()
    expect(urlFromUsername('github', 'fa#ku')).toBeNull()
    expect(urlFromUsername('github', '')).toBeNull()
    expect(urlFromUsername('github', '@')).toBeNull()
    expect(urlFromUsername('github', '.faku')).toBeNull()
    expect(urlFromUsername('github', 'faku.')).toBeNull()
    expect(
      urlFromUsername('github', 'a'.repeat(MAX_USERNAME_CHARS + 1)),
    ).toBeNull()
    expect(urlFromUsername('github', 'a'.repeat(MAX_USERNAME_CHARS))).toBe(
      `https://github.com/${'a'.repeat(MAX_USERNAME_CHARS)}`,
    )
  })

  test('stackoverflow y las redes sin usuario no tienen plantilla', () => {
    expect(hasUsername('stackoverflow')).toBe(false)
    expect(hasUsername('portfolio')).toBe(false)
    expect(hasUsername('other')).toBe(false)
    expect(urlFromUsername('stackoverflow', 'faku')).toBeNull()
    expect(urlFromUsername('portfolio', 'faku')).toBeNull()
    expect(hasUsername('github')).toBe(true)
  })

  test('el prefijo fijo muestra el host sin www y el @ cuando va', () => {
    expect(usernamePrefix('linkedin')).toBe('linkedin.com/in/')
    expect(usernamePrefix('github')).toBe('github.com/')
    expect(usernamePrefix('x')).toBe('x.com/')
    expect(usernamePrefix('youtube')).toBe('youtube.com/@')
    expect(usernamePrefix('portfolio')).toBe('')
  })

  test('cleanUsername valida sin armar URL', () => {
    expect(cleanUsername('@faku')).toBe('faku')
    expect(cleanUsername('faku.dev')).toBe('faku.dev')
    expect(cleanUsername('fa ku')).toBeNull()
  })
})

describe('usernameFromUrl', () => {
  test('saca el usuario de una URL de la misma red', () => {
    expect(
      usernameFromUrl('linkedin', 'https://www.linkedin.com/in/faku/'),
    ).toBe('faku')
    expect(usernameFromUrl('linkedin', 'linkedin.com/in/faku?trk=x')).toBe(
      'faku',
    )
    expect(usernameFromUrl('github', 'https://github.com/faku/repo')).toBe(
      'faku',
    )
    expect(usernameFromUrl('youtube', 'https://youtube.com/@faku')).toBe('faku')
    expect(usernameFromUrl('x', 'https://twitter.com/faku')).toBe('faku')
    expect(usernameFromUrl('instagram', 'https://instagram.com/faku.dev')).toBe(
      'faku.dev',
    )
  })

  test('null si la URL es de otra red o no tiene forma de perfil', () => {
    expect(usernameFromUrl('github', 'https://gitlab.com/faku')).toBeNull()
    expect(
      usernameFromUrl('linkedin', 'https://www.linkedin.com/company/x'),
    ).toBeNull()
    expect(usernameFromUrl('linkedin', 'https://www.linkedin.com/')).toBeNull()
    expect(
      usernameFromUrl('youtube', 'https://youtube.com/channel/UC1'),
    ).toBeNull()
    expect(usernameFromUrl('youtube', 'https://youtube.com/faku')).toBeNull()
    expect(
      usernameFromUrl(
        'stackoverflow',
        'https://stackoverflow.com/users/1/faku',
      ),
    ).toBeNull()
    expect(usernameFromUrl('github', 'https://faku.dev/faku')).toBeNull()
  })

  test('decodifica segmentos y no explota con porcentajes rotos', () => {
    expect(usernameFromUrl('github', 'https://github.com/fa%20ku')).toBeNull()
    expect(usernameFromUrl('github', 'https://github.com/%E0%A4%A')).toBeNull()
  })

  test('ida y vuelta: el usuario que sale de la URL vuelve a armar la misma URL', () => {
    for (const kind of [
      'linkedin',
      'github',
      'youtube',
      'tiktok',
      'medium',
      'x',
    ] as LinkKind[]) {
      const url = urlFromUsername(kind, 'faku.dev')
      expect(url).not.toBeNull()
      expect(
        urlFromUsername(kind, usernameFromUrl(kind, url ?? '') ?? ''),
      ).toBe(url)
    }
  })
})

describe('looksLikeLink', () => {
  test('distingue un link de un usuario', () => {
    expect(looksLikeLink('https://github.com/faku')).toBe(true)
    expect(looksLikeLink('www.github.com')).toBe(true)
    expect(looksLikeLink('linkedin.com/in/faku')).toBe(true)
    expect(looksLikeLink('github.com')).toBe(true)
    expect(looksLikeLink('faku')).toBe(false)
    expect(looksLikeLink('  ')).toBe(false)
  })
})

describe('LINK_KINDS', () => {
  test('incluye las redes nuevas y las que ya se guardaban', () => {
    for (const kind of [
      'linkedin',
      'github',
      'portfolio',
      'other',
      'gitlab',
      'behance',
      'dribbble',
      'instagram',
      'x',
      'youtube',
      'tiktok',
      'medium',
      'stackoverflow',
    ]) {
      expect(LINK_KINDS).toContain(kind as LinkKind)
    }
    expect(new Set(LINK_KINDS).size).toBe(LINK_KINDS.length)
  })
})

describe('isBlockedLink', () => {
  test('deja pasar sitios normales y portfolios', () => {
    expect(isBlockedLink('https://github.com/faku')).toBe(false)
    expect(isBlockedLink('https://miweb.com')).toBe(false)
    expect(isBlockedLink('miweb.com/portfolio')).toBe(false)
    expect(isBlockedLink('https://ana.dev/porn')).toBe(false)
  })

  test('bloquea dominios para adultos y sus subdominios', () => {
    expect(isBlockedLink('https://www.pornhub.com/view')).toBe(true)
    expect(isBlockedLink('pornhub.com')).toBe(true)
    expect(isBlockedLink('https://es.xvideos.com/video')).toBe(true)
    expect(isBlockedLink('https://onlyfans.com/ana')).toBe(true)
  })

  test('bloquea los TLDs de adultos', () => {
    expect(isBlockedLink('https://sitio.xxx')).toBe(true)
    expect(isBlockedLink('https://sitio.porn')).toBe(true)
    expect(isBlockedLink('https://sitio.sex')).toBe(true)
    expect(isBlockedLink('https://sitio.adult/a')).toBe(true)
  })

  test('bloquea IPs literales, localhost y hosts locales', () => {
    expect(isBlockedLink('http://127.0.0.1:3000')).toBe(true)
    expect(isBlockedLink('https://192.168.1.10/admin')).toBe(true)
    expect(isBlockedLink('http://[::1]:8080')).toBe(true)
    expect(isBlockedLink('http://localhost:3000')).toBe(true)
    expect(isBlockedLink('localhost')).toBe(true)
    expect(isBlockedLink('http://server.local/x')).toBe(true)
    expect(isBlockedLink('https://api.internal')).toBe(true)
    expect(isBlockedLink('http://abc.onion')).toBe(true)
  })

  test('una URL inválida no se considera bloqueada', () => {
    expect(isBlockedLink('')).toBe(false)
    expect(isBlockedLink('mi portfolio')).toBe(false)
    expect(isBlockedLink('javascript:alert(1)')).toBe(false)
  })
})
