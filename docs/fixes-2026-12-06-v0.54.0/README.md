# Fixes 2026-12-06 · v0.54.0

Salen del informe SEO/ASO medido el 6/12/2026 (`SEO-ASO-2026-12-06.md`).
Tilda solo lo verificado.

## SEO de jobs.wefaber.net

- [~] Soft 404: una ruta inventada devolvía 200 con la app. Cambio en
  `deploy/nginx.conf` (`try_files ... =404` + `error_page 404 /index.html`).
  Falta verificar en producción: `curl -I https://jobs.wefaber.net/zz-no-existe-xyz`
  debe dar 404, y `/` y las fichas siguen en 200.
- [~] hreflang: la home declara `es-UY`, `en` y `x-default`. Falta que
  `jobit.wefaber.net` (repo `wefaber/sitios/jobit-site`) declare los mismos
  tres enlaces: sin reciprocidad Google ignora el par.
- [ ] LCP de 4,4 s en móvil: el elemento lo pinta JavaScript (2,3 s de retraso
      de render) y el chunk de `useLocale` (174 KB) trae los tres idiomas. Ver
      si `en` y `pt` pueden cargarse bajo demanda.
- [ ] IndexNow: ningún host sirve la clave. Sin un emisor que avise al
      publicar o retirar ofertas, servir la clave sola no mueve nada; decidir
      si se agrega el emisor.

## Fuera de este repo

- [ ] Soft 404 en kit, learnit, graph, nexus, apolo, libraria, dataminers y
      checklist.
- [ ] ether (sin rastrear) y apolo (rastreado sin indexar).
