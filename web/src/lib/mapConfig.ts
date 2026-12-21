/**
 * Estilos propios del mapa, si el build los configura. Sin ellos, MapLibre
 * usa los mosaicos de CARTO/OpenStreetMap recién cuando la persona abre el
 * mapa (la ficha o el mapa de búsqueda): el aviso de privacidad lo dice.
 *
 * Un estilo propio es una URL a un style.json servido desde este mismo sitio
 * (por ejemplo, un extracto de Uruguay con un servidor de mosaicos propio).
 * Se piden los dos (claro y oscuro) para no mezclar orígenes entre temas.
 */
export const MAP_STYLES: { light?: string; dark?: string } = {
  light: import.meta.env.VITE_MAP_STYLE_LIGHT?.trim() || undefined,
  dark: import.meta.env.VITE_MAP_STYLE_DARK?.trim() || undefined,
}

export const MAP_HAS_OWN_STYLES = Boolean(MAP_STYLES.light && MAP_STYLES.dark)
