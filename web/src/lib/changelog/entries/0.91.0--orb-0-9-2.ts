import type { ChangelogEntry } from '../changelog.ts'

/** Orbe de Ether actualizado a @wefaber/orb 0.9.2: sin errores WebGPU en desarrollo (#302). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'El orbe de Ether sin el error de WebGPU en desarrollo',
    en: 'Ether’s orb without the WebGPU error in development',
    pt: 'O orbe da Ether sem o erro de WebGPU em desenvolvimento',
  },
  summary: {
    es: 'Actualizamos `@wefaber/orb` a 0.9.2 para que el orbe de Ether deje de lanzar `Canvas not configured` mientras se monta en desarrollo.',
    en: 'We updated `@wefaber/orb` to 0.9.2 so Ether’s orb stops throwing `Canvas not configured` while mounting in development.',
    pt: 'Atualizamos `@wefaber/orb` para 0.9.2 para que o orbe da Ether deixe de lançar `Canvas not configured` enquanto monta em desenvolvimento.',
  },
  notes: [
    {
      es: 'En React StrictMode dos renderers WebGPU se solapan sobre el mismo canvas y el `destroy()` del reemplazado desconfiguraba el contexto del vivo; 0.9.2 solo desconfigura el contexto si el renderer sigue siendo su dueño.',
      en: 'Under React StrictMode two WebGPU renderers overlap on the same canvas and the replaced one’s `destroy()` unconfigured the live context; 0.9.2 only unconfigures the context when the renderer still owns it.',
      pt: 'No React StrictMode dois renderers WebGPU se sobrepõem no mesmo canvas e o `destroy()` do substituído desconfigurava o contexto do ativo; 0.9.2 só desconfigura o contexto quando o renderer ainda é o dono.',
    },
    {
      es: 'Interno: dependencia `@wefaber/orb` de `^0.9.1` a `^0.9.2` (`web/package.json` y `bun.lock`), con el fix de `wefaber/kit#75`.',
      en: 'Internal: `@wefaber/orb` dependency bumped from `^0.9.1` to `^0.9.2` (`web/package.json` and `bun.lock`), carrying the `wefaber/kit#75` fix.',
      pt: 'Interno: dependência `@wefaber/orb` de `^0.9.1` para `^0.9.2` (`web/package.json` e `bun.lock`), com a correção de `wefaber/kit#75`.',
    },
  ],
  issues: [302],
  where: {
    view: 'all',
    check: {
      es: 'Con `bun run dev`, abrí el tablero y entrá al onboarding (`?dev=onboarding`): la consola no debe mostrar `GPUCanvasContext.getCurrentTexture: Canvas not configured`.',
      en: 'With `bun run dev`, open the dashboard and enter the onboarding (`?dev=onboarding`): the console must not show `GPUCanvasContext.getCurrentTexture: Canvas not configured`.',
      pt: 'Com `bun run dev`, abra o painel e entre no onboarding (`?dev=onboarding`): o console não deve mostrar `GPUCanvasContext.getCurrentTexture: Canvas not configured`.',
    },
  },
}
