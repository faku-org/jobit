import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  BehanceIcon,
  DribbbleIcon,
  GitHubIcon,
  GitLabIcon,
  InstagramIcon,
  LinkedInIcon,
  MediumIcon,
  TikTokIcon,
  XBrandIcon,
  YouTubeIcon,
} from './brandIcons.tsx'

const icons = {
  BehanceIcon,
  DribbbleIcon,
  GitHubIcon,
  GitLabIcon,
  InstagramIcon,
  LinkedInIcon,
  MediumIcon,
  TikTokIcon,
  XBrandIcon,
  YouTubeIcon,
}

describe('marcas de redes', () => {
  for (const [name, Icon] of Object.entries(icons)) {
    test(`${name} es monocromática, con currentColor y sin fondo`, () => {
      const html = renderToStaticMarkup(<Icon className="size-4 text-ink" />)
      expect(html).toContain('fill="currentColor"')
      expect(html).not.toContain('bg-onpanel')
      expect(html).not.toContain('bg-')
      expect(html).not.toMatch(/#[0-9a-fA-F]{3,6}/)
      expect(html).not.toContain('<style')
      expect(html).not.toContain('url(')
    })
  }
})
