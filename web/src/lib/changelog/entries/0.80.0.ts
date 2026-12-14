import type { ChangelogEntry } from '../changelog.ts'

/** v0.80.0 · Las imágenes subidas se achican y pierden sus metadatos */
export const entry: ChangelogEntry = {
  version: '0.80.0',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'Las imágenes de las empresas se achican y pierden sus metadatos',
    en: 'Company images are resized and lose their metadata',
    pt: 'As imagens das empresas são reduzidas e perdem seus metadados',
  },
  summary: {
    es: 'El logo y el banner que sube una empresa (y el que el sistema baja solo de su sitio) se recodifican al guardar: quedan en WebP, con el tamaño justo para la tarjeta, y sin ningún metadato. Las fotos ya no cargan en la página con el tamaño de la cámara ni con los datos de ubicación pegados.',
    en: 'The logo and banner a company uploads (and the one the system fetches from its website) are re-encoded when saved: they become WebP at the right size for the card, with no metadata at all. Photos no longer load on the page at camera size or with embedded location data.',
    pt: 'O logo e o banner que uma empresa envia (e o que o sistema baixa sozinho do site dela) são recodificados ao salvar: viram WebP no tamanho certo para o cartão, sem nenhum metadado. As fotos não carregam mais na página no tamanho da câmera nem com os dados de localização embutidos.',
  },
  notes: [
    {
      es: 'Interno: un solo pipeline (`api/src/image.ts`) recodifica todo lo que entra — valida por cabecera, decodifica con tope de píxeles y de tiempo, aplica la orientación EXIF, achica sin agrandar (logo 512×512, banner 1600 px) y codifica WebP sin EXIF, XMP, comentarios ni perfil ICC. Nunca se sirven los bytes subidos, así que una foto ya no publica su GPS ni un archivo con basura pegada atrás. La URL guardada lleva un hash del contenido y se sirve con caché inmutable por un año; las URLs viejas sin hash siguen funcionando. Detalle en `docs/imagenes.md` (#186).',
      en: 'Internal: a single pipeline (`api/src/image.ts`) re-encodes everything that comes in — header validation, decode with pixel and time caps, EXIF orientation applied, downscale only (logo 512×512, banner 1600px), WebP out with no EXIF, XMP, comments or ICC profile. Uploaded bytes are never served, so a photo no longer publishes its GPS or a file with junk appended. The stored URL carries a content hash and is served with immutable caching for a year; old hash-less URLs keep working. Details in `docs/imagenes.md` (#186).',
      pt: 'Interno: um único pipeline (`api/src/image.ts`) recodifica tudo o que entra — validação por cabeçalho, decodificação com teto de pixels e de tempo, orientação EXIF aplicada, redução sem ampliação (logo 512×512, banner 1600px), saída em WebP sem EXIF, XMP, comentários ou perfil ICC. Os bytes enviados nunca são servidos, então uma foto não publica mais seu GPS nem um arquivo com lixo anexado. A URL salva carrega um hash do conteúdo e é servida com cache imutável por um ano; as URLs antigas sem hash continuam funcionando. Detalhes em `docs/imagenes.md` (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En /empresas, los logos y banners cargan mucho más rápido que antes, y al guardar una imagen en el panel de empresa el resultado se ve igual pero pesa una fracción.',
      en: 'On /empresas, logos and banners load much faster than before, and saving an image in the company panel looks the same but weighs a fraction.',
      pt: 'Em /empresas, os logos e banners carregam bem mais rápido que antes, e salvar uma imagem no painel da empresa parece igual, mas pesa uma fração.',
    },
  },
}
