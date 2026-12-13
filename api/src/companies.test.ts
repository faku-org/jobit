import { Database } from 'bun:sqlite'
import { beforeEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.DB_FILE = ':memory:'

const { closeDb } = await import('./db.ts')
const {
  byId,
  counts,
  create,
  isReservedCompanySlug,
  list,
  remove,
  slugify,
  update,
} = await import('./companies.ts')

beforeEach(closeDb)

describe('slugify', () => {
  test('saca acentos y puntuación', () => {
    expect(slugify('Frigorífico Ñandú S.A.')).toBe('frigorifico-nandu-s-a')
  })

  test('no deja guiones colgando en las puntas', () => {
    expect(slugify('  ¡Acme!  ')).toBe('acme')
  })

  test('sobrevive a un nombre sin una sola letra', () => {
    expect(slugify('¿¡!?')).toBe('')
  })
})

describe('create', () => {
  test('nace pendiente de aprobación', () => {
    const result = create({ name: 'Acme' })
    expect(result.ok && result.value.status).toBe('pending')
  })

  test('exige un nombre', () => {
    const result = create({ name: '   ' })
    expect(result.ok).toBe(false)
  })

  test('los slugs reservados no son de una empresa', () => {
    for (const reserved of ['entrar', 'admin', 'api', 'nueva', 'buscar']) {
      expect(isReservedCompanySlug(reserved)).toBe(true)
      expect(create({ name: reserved }).ok).toBe(false)
    }
    expect(isReservedCompanySlug(' ENTRAR ')).toBe(true)
    expect(isReservedCompanySlug('acme')).toBe(false)
  })

  test('renombrar a un nombre reservado tampoco se acepta', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error(created.error)
    expect(update(created.value.id, { name: 'Entrar' }).ok).toBe(false)
    expect(byId(created.value.id)?.slug).toBe('acme')
  })

  test('dos empresas homónimas no se pisan el slug', () => {
    const first = create({ name: 'Acme' })
    const second = create({ name: 'Acme' })
    expect(first.ok && first.value.slug).toBe('acme')
    expect(second.ok && second.value.slug).toBe('acme-2')
  })

  test('rechaza un sitio que no sea http o https', () => {
    const result = create({ name: 'Acme', website: 'javascript:alert(1)' })
    expect(result.ok).toBe(false)
  })

  test('acepta un sitio normal y lo normaliza', () => {
    const result = create({ name: 'Acme', website: 'https://acme.com' })
    expect(result.ok && result.value.website).toBe('https://acme.com/')
  })

  test('rechaza un correo que no lo parece', () => {
    expect(create({ name: 'Acme', email: 'no-es-un-correo' }).ok).toBe(false)
  })

  test('guarda el correo en minúsculas', () => {
    const result = create({ name: 'Acme', email: 'RRHH@Acme.com' })
    expect(result.ok && result.value.email).toBe('rrhh@acme.com')
  })
})

describe('update', () => {
  test('cambia el estado', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error('no se creó')

    const updated = update(created.value.id, { status: 'approved' })
    expect(updated.ok && updated.value.status).toBe('approved')
  })

  test('el slug sigue al nombre', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error('no se creó')

    const updated = update(created.value.id, { name: 'Beta' })
    expect(updated.ok && updated.value.slug).toBe('beta')
  })

  test('renombrar a lo mismo no le agrega un sufijo al slug', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error('no se creó')

    const updated = update(created.value.id, { name: 'Acme', notes: 'al día' })
    expect(updated.ok && updated.value.slug).toBe('acme')
  })

  test('lo que no se manda queda como estaba', () => {
    const created = create({ name: 'Acme', email: 'rrhh@acme.com' })
    if (!created.ok) throw new Error('no se creó')

    const updated = update(created.value.id, { notes: 'llamar el lunes' })
    expect(updated.ok && updated.value.email).toBe('rrhh@acme.com')
  })

  test('una empresa que no existe no se actualiza', () => {
    expect(update('no-existe', { name: 'Acme' }).ok).toBe(false)
  })

  test('guarda bajada, tamaño, color y destacados normalizados', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error('no se creó')
    expect(created.value.tagline).toBe('')
    expect(created.value.size).toBe('')
    expect(created.value.brand_color).toBe('')
    expect(created.value.highlights).toEqual([])

    const updated = update(created.value.id, {
      tagline: '  Una línea de Acme  ',
      size: '11-50',
      brand_color: '#A4DD00',
      highlights: ['  JobIt ', 'Cortex'],
    })
    expect(updated.ok && updated.value.tagline).toBe('Una línea de Acme')
    expect(updated.ok && updated.value.size).toBe('11-50')
    expect(updated.ok && updated.value.brand_color).toBe('#a4dd00')
    expect(updated.ok && updated.value.highlights).toEqual(['JobIt', 'Cortex'])
    expect(byId(created.value.id)?.highlights).toEqual(['JobIt', 'Cortex'])
  })

  test('rechaza bajada larga, tamaño raro y color que no es #rrggbb', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error('no se creó')
    expect(update(created.value.id, { tagline: 'x'.repeat(61) }).ok).toBe(false)
    expect(update(created.value.id, { size: 'muchos' }).ok).toBe(false)
    expect(update(created.value.id, { brand_color: 'red' }).ok).toBe(false)
    expect(update(created.value.id, { brand_color: '#12345' }).ok).toBe(false)
    expect(update(created.value.id, { brand_color: '#gggggg' }).ok).toBe(false)
    expect(update(created.value.id, { brand_color: 'a4dd00' }).ok).toBe(false)
  })

  test('rechaza más de 3 destacados o alguno fuera de 1 a 24', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error('no se creó')
    expect(
      update(created.value.id, { highlights: ['a', 'b', 'c', 'd'] }).ok,
    ).toBe(false)
    expect(update(created.value.id, { highlights: ['x'.repeat(25)] }).ok).toBe(
      false,
    )
    expect(update(created.value.id, { highlights: ['  '] }).ok).toBe(false)
    expect(update(created.value.id, { highlights: [] }).ok).toBe(true)
  })

  test('migrate() suma las columnas a una base vieja sin perder la fila', () => {
    const dir = mkdtempSync(join(tmpdir(), 'jobit-migrate-'))
    const file = join(dir, 'old.db')
    try {
      const old = new Database(file, { create: true })
      old.run(`CREATE TABLE companies (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL)`)
      old.run(
        `INSERT INTO companies (id, name, slug, created_at, updated_at)
         VALUES ('c1', 'Vieja', 'vieja', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z')`,
      )
      old.close()

      closeDb()
      process.env.DB_FILE = file
      const row = byId('c1')
      expect(row?.name).toBe('Vieja')
      expect(row?.tagline).toBe('')
      expect(row?.size).toBe('')
      expect(row?.brand_color).toBe('')
      expect(row?.highlights).toEqual([])
    } finally {
      closeDb()
      process.env.DB_FILE = ':memory:'
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('list', () => {
  test('las pendientes van primero, que son las que piden acción', () => {
    create({ name: 'Zulu', status: 'approved' })
    create({ name: 'Alfa', status: 'pending' })

    expect(list().map((company) => company.name)).toEqual(['Alfa', 'Zulu'])
  })

  test('filtra por estado', () => {
    create({ name: 'Zulu', status: 'approved' })
    create({ name: 'Alfa', status: 'pending' })

    expect(list({ status: 'approved' }).map((company) => company.name)).toEqual(
      ['Zulu'],
    )
  })

  test('busca por nombre y por correo', () => {
    create({ name: 'Acme', email: 'rrhh@acme.com' })
    create({ name: 'Beta' })

    expect(list({ q: 'acme' }).map((company) => company.name)).toEqual(['Acme'])
    expect(list({ q: 'rrhh@' }).map((company) => company.name)).toEqual([
      'Acme',
    ])
  })
})

describe('counts y remove', () => {
  test('cuenta por estado', () => {
    create({ name: 'Alfa', status: 'pending' })
    create({ name: 'Beta', status: 'approved' })
    create({ name: 'Gama', status: 'approved' })

    expect(counts()).toEqual({ pending: 1, approved: 2, suspended: 0 })
  })

  test('borrar saca la fila y avisa si no había nada', () => {
    const created = create({ name: 'Acme' })
    if (!created.ok) throw new Error('no se creó')

    expect(remove(created.value.id)).toBe(true)
    expect(byId(created.value.id)).toBeNull()
    expect(remove(created.value.id)).toBe(false)
  })
})

describe('redes sociales', () => {
  test('un usuario suelto se arma con la base de cada red', () => {
    const result = create({
      name: 'Acme',
      socials: { instagram: 'acme', linkedin: 'acme' },
    })
    expect(result.ok && result.value.socials.instagram).toBe(
      'https://www.instagram.com/acme',
    )
    expect(result.ok && result.value.socials.linkedin).toBe(
      'https://www.linkedin.com/company/acme',
    )
  })

  test('el arroba de adelante no molesta', () => {
    const result = create({ name: 'Acme', socials: { x: '@acme' } })
    expect(result.ok && result.value.socials.x).toBe('https://x.com/acme')
  })

  test('acepta una URL tal cual, con o sin esquema', () => {
    const withScheme = create({
      name: 'Acme',
      socials: { facebook: 'https://www.facebook.com/acme' },
    })
    const withoutScheme = create({
      name: 'Beta',
      socials: { facebook: 'facebook.com/acme' },
    })
    expect(withScheme.ok && withScheme.value.socials.facebook).toBe(
      'https://www.facebook.com/acme',
    )
    expect(withoutScheme.ok && withoutScheme.value.socials.facebook).toBe(
      'https://facebook.com/acme',
    )
  })

  test('una ruta de LinkedIn se respeta como vino', () => {
    const result = create({ name: 'Acme', socials: { linkedin: 'in/alguien' } })
    expect(result.ok && result.value.socials.linkedin).toBe(
      'https://www.linkedin.com/in/alguien',
    )
  })

  test('WhatsApp arma wa.me con los dígitos', () => {
    const result = create({
      name: 'Acme',
      socials: { whatsapp: '+598 99 123 456' },
    })
    expect(result.ok && result.value.socials.whatsapp).toBe(
      'https://wa.me/59899123456',
    )
  })

  test('rechaza un esquema que no sea http(s)', () => {
    const result = create({
      name: 'Acme',
      socials: { x: 'javascript:alert(1)' },
    })
    expect(result.ok).toBe(false)
  })
})

describe('país, privacidad y dominio', () => {
  test('guarda el país del teléfono y la privacidad por defecto', () => {
    const result = create({
      name: 'Acme',
      phone: '+598 99 123 456',
      phone_country: 'UY',
    })
    expect(result.ok && result.value.phone_country).toBe('UY')
    expect(result.ok && result.value.privacy).toEqual({
      phone: true,
      email: true,
      website: true,
      members: true,
    })
  })

  test('un país que no son dos letras no entra', () => {
    expect(create({ name: 'Acme', phone_country: 'Uruguay' }).ok).toBe(false)
  })

  test('cargar el sitio pide un token nuevo y lo deja sin verificar', () => {
    const result = create({ name: 'Acme', website: 'https://acme.com' })
    expect(result.ok && result.value.website_token).not.toBe('')
    expect(result.ok && result.value.website_verified).toBe(false)
  })

  test('cambiar el dominio invalida la verificación', () => {
    const created = create({ name: 'Acme', website: 'https://acme.com' })
    if (!created.ok) throw new Error('no se creó')
    const firstToken = created.value.website_token

    const updated = update(created.value.id, { website: 'https://otro.com' })
    expect(updated.ok && updated.value.website_token).not.toBe(firstToken)
    expect(updated.ok && updated.value.website_verified).toBe(false)
  })
})
