import type { ChangelogEntry } from '../changelog.ts'

/** v0.27.0 · JobIt en el iPhone */
export const entry: ChangelogEntry = {
  version: '0.27.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'JobIt en el iPhone',
    en: 'JobIt on the iPhone',
    pt: 'JobIt no iPhone',
  },
  summary: {
    es: 'Instalada como app web respeta la isla y el borde del iPhone. El onboarding arma el perfil y ofrece el test, las redes se cargan con tu usuario y el servidor MCP se agrega en un clic.',
    en: "Installed as a web app it respects the iPhone's notch and edges. Onboarding now builds your profile and offers the test, links load from your handle and the MCP server is added in one click.",
    pt: 'Instalado como app web respeita a ilha e a borda do iPhone. O onboarding monta o perfil e oferece o teste, as redes carregam com o seu usuário e o servidor MCP é adicionado em um clique.',
  },
  notes: [
    {
      es: 'Los HTML llevan viewport-fit=cover y la barra y el contenido respetan el safe area; el onboarding y la carga del CV pasaron al diccionario.',
      en: 'Every HTML carries viewport-fit=cover and the bar and content respect the safe area; onboarding and CV import moved into the dictionary.',
      pt: 'Os HTML levam viewport-fit=cover e a barra e o conteúdo respeitam a safe area; o onboarding e a importação do CV passaram para o dicionário.',
    },
  ],
  issues: [120, 130, 133],
  where: {
    view: 'settings',
    section: 'agentes',
    check: {
      es: 'Abrí Configuración → Agentes y probá «Agregar a Cursor» o copiar la URL del servidor.',
      en: 'Open Settings → Agents and try “Add to Cursor” or copy the server URL.',
      pt: 'Abra Configurações → Agentes e teste «Adicionar ao Cursor» ou copie a URL do servidor.',
    },
  },
}
