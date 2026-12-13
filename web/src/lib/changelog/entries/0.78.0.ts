import type { ChangelogEntry } from '../changelog.ts'

/** v0.78.0 · Directorio de empresas con destacadas y tarjeta con marca */
export const entry: ChangelogEntry = {
  version: '0.78.0',
  date: '2026-12-13',
  title: {
    es: 'El directorio de empresas muestra a las destacadas y la marca de cada una',
    en: 'The company directory shows featured companies and each brand',
    pt: 'O diretório de empresas mostra as em destaque e a marca de cada uma',
  },
  summary: {
    es: 'Las empresas con sitio verificado aparecen en un panel de destacadas, y cada tarjeta lleva banner o color de marca, bajada, tamaño y, si la empresa los cargó, sus proyectos destacados.',
    en: 'Companies with a verified website appear in a featured panel, and each card carries a banner or brand color, a tagline, a size and, when the company loaded them, its featured projects.',
    pt: 'As empresas com site verificado aparecem num painel de destaque, e cada cartão leva banner ou cor da marca, subtítulo, tamanho e, quando a empresa carregou, seus projetos em destaque.',
  },
  notes: [
    {
      es: 'Interno: `/empresas` se rediseñó sobre la estructura del wireframe (título centrado, panel «Destacadas», fila «Uruguay» con los controles en píldora y grilla de tarjetas) con los tokens de `DESIGN.md`, en claro y oscuro. La tarjeta es un solo enlace: banner o `brand_color`, logo o inicial —el texto sobre el color se elige negro o blanco por contraste WCAG (`textOnColor`), así que una combinación ilegible no se puede construir—, nombre, bajada o rubro y departamento, tamaño y un chip principal que muestra los destacados cargados en el panel o, si no hay, las ofertas abiertas (que con destacados siguen en una línea secundaria). Campos nuevos en `companies` (`tagline`, `size`, `brand_color`, `highlights`), validados en `PATCH /api/empresas/me` y editables en Identidad (#186).',
      en: 'Internal: `/empresas` was redesigned on the wireframe structure (centered title, «Destacadas» panel, «Uruguay» row with pill-shaped controls and a card grid) with the tokens from `DESIGN.md`, in light and dark. The card is a single link: banner or `brand_color`, logo or initial —text on the color is chosen black or white by WCAG contrast (`textOnColor`), so an illegible combination cannot be built—, name, tagline or industry and department, size and a main chip that shows the highlights loaded in the panel or, when there are none, the open offers (which remain on a secondary line when highlights are shown). New columns on `companies` (`tagline`, `size`, `brand_color`, `highlights`), validated in `PATCH /api/empresas/me` and editable under Identity (#186).',
      pt: 'Interno: `/empresas` foi redesenhado sobre a estrutura do wireframe (título centrado, painel «Destacadas», linha «Uruguay» com controles em pílula e grade de cartões) com os tokens do `DESIGN.md`, em claro e escuro. O cartão é um único link: banner ou `brand_color`, logo ou inicial —o texto sobre a cor é escolhido preto ou branco por contraste WCAG (`textOnColor`), então uma combinação ilegível não pode ser construída—, nome, subtítulo ou setor e departamento, tamanho e um chip principal que mostra os destaques carregados no painel ou, se não houver, as vagas abertas (que com destaques continuam numa linha secundária). Novas colunas em `companies` (`tagline`, `size`, `brand_color`, `highlights`), validadas em `PATCH /api/empresas/me` e editáveis em Identidade (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En /empresas: mirar el panel de destacadas, una tarjeta con banner o color de marca y otra sin cuenta, en claro y oscuro, y una con destacados cargados.',
      en: 'On /empresas: look at the featured panel, a card with a banner or brand color and one without an account, in light and dark, and one with highlights loaded.',
      pt: 'Em /empresas: olhar o painel de destaque, um cartão com banner ou cor da marca e outro sem conta, em claro e escuro, e um com destaques carregados.',
    },
  },
}
