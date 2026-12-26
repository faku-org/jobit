import type { ChangelogEntry } from '../changelog.ts'

/** Importar CV con Ether procesando, burbujas de lo leído, vista previa del perfil y foto del PDF (#305). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Importar tu CV con Ether: burbujas de lo que encuentra, vista previa y foto',
    en: 'Import your CV with Ether: bubbles of what it finds, a preview and your photo',
    pt: 'Importar seu currículo com a Ether: bolhas do que ela encontra, prévia e foto',
  },
  summary: {
    es: 'Al elegir un PDF o texto, Ether aparece procesando el archivo y muestra burbujas con lo que va extrayendo (estudios, cursos, experiencia, idiomas, links, zona y foto). Al terminar ves lo que encontró y cómo quedaría tu perfil antes de sumarlo, incluida la foto si el PDF la trae.',
    en: 'When you choose a PDF or text file, Ether shows up processing it and bubbles with what it extracts (studies, courses, experience, languages, links, area and photo). When it finishes you see what it found and how your profile would look before adding it, including the photo if the PDF has one.',
    pt: 'Ao escolher um PDF ou texto, a Ether aparece processando o arquivo e mostra bolhas com o que vai extraindo (estudos, cursos, experiência, idiomas, links, região e foto). Ao terminar você vê o que ela encontrou e como seu perfil ficaria antes de somar, incluindo a foto se o PDF tiver uma.',
  },
  notes: [
    {
      es: 'La foto se extrae de las imágenes incrustadas del PDF en el navegador, se recorta y comprime a 400 px con el mismo canvas que la foto del perfil, y no se pisa si ya tenías una. Si el PDF no trae foto, se avisa y el flujo sigue igual.',
      en: 'The photo is extracted from the PDF’s embedded images in the browser, cropped and compressed to 400 px with the same canvas as the profile photo, and it does not overwrite one you already had. If the PDF has no photo, it says so and the flow goes on.',
      pt: 'A foto é extraída das imagens embutidas do PDF no navegador, recortada e comprimida para 400 px com o mesmo canvas da foto do perfil, e não substitui uma que você já tinha. Se o PDF não tiver foto, isso é avisado e o fluxo segue igual.',
    },
    {
      es: 'Interno: `lib/pdf.ts` suma `extractPdf` (texto + imagen con `OPS.paintImageXObject`/inline, `ImageKind` a RGBA y `encodePhoto`); `lib/cvImport.ts` arma burbujas, aplicación y filas de `Así quedaría tu perfil`; `ResumeFound` suma `photo` y `mergeReading` la aplica si `resume.photo` está vacío. El onboarding aplica la foto al `draftResume`.',
      en: 'Internal: `lib/pdf.ts` adds `extractPdf` (text + image via `OPS.paintImageXObject`/inline, `ImageKind` to RGBA and `encodePhoto`); `lib/cvImport.ts` builds bubbles, apply and the `This is how your profile would look` rows; `ResumeFound` adds `photo` and `mergeReading` applies it when `resume.photo` is empty. Onboarding applies the photo to `draftResume`.',
      pt: 'Interno: `lib/pdf.ts` soma `extractPdf` (texto + imagem com `OPS.paintImageXObject`/inline, `ImageKind` para RGBA e `encodePhoto`); `lib/cvImport.ts` monta bolhas, aplicação e linhas de `Assim ficaria seu perfil`; `ResumeFound` soma `photo` e `mergeReading` a aplica se `resume.photo` estiver vazio. O onboarding aplica a foto ao `draftResume`.',
    },
  ],
  issues: [305],
  where: {
    view: 'settings',
    section: 'cv',
    check: {
      es: 'En Configuración → Sobre vos → CV, elegí un PDF con texto y foto: Ether procesa con burbujas, después ves “Así quedaría tu perfil” con la foto y podés sumarlo. Sin foto en el PDF, avisa y sigue.',
      en: 'In Settings → About you → CV, pick a PDF with text and a photo: Ether processes it with bubbles, then you see “This is how your profile would look” with the photo and can add it. Without a photo in the PDF, it says so and continues.',
      pt: 'Em Configuração → Sobre você → CV, escolha um PDF com texto e foto: a Ether processa com bolhas, depois você vê “Assim ficaria seu perfil” com a foto e pode somar. Sem foto no PDF, avisa e continua.',
    },
  },
}
