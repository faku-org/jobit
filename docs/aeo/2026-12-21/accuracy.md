# Chequeo de exactitud de marca (b01–b05)

Fecha: 21/12/2026. 5 preguntas de marca × 5 motores = 25 respuestas.

## Resultado

Solo **11 de 25** respuestas describen correctamente a JobIt (jobs.wefaber.net). Las otras **14** lo confunden con otro producto homónimo o responden por el producto equivocado:

- **ChatGPT**: 5/5 correctas. Cita jobs.wefaber.net y describe bien precio gratis, sin cuenta, buscador de ofertas de Uruguay.
- **Gemini**: 3/5 correctas (b03, b04, b05 citan jobs.wefaber.net). b01 y b02 lo confunden con **Jobitt** (Chile/global, optimización de CV / suscripciones jobitt.com).
- **Bing/Copilot**: 1/5 correcta (b05 cita jobs.wefaber.net/publicar). b01–b04 lo confunden con **usejobit.com** (CV con IA, planes $9.990/$19.990 CLP), **jobit.com.ar** y un software de gestión de trabajos.
- **Google AI Mode**: 1/5 correcta (b03 cita jobs.wefaber.net/empleo). b01 dice que no conoce la marca y la asocia a "hobbits"; b02 responde por usejobit.com/jobitt.com; b04 lo confunde con una app Android de IT ("Findjobit"); b05 dice que no es plataforma principal y mezcla herramientas.
- **Perplexity**: 1/5 correcta (b05 cita jobs.wefaber.net). b01–b04 responden por otros JobIt (app de limpieza argentina, Jobit Work & Hire, app israelí, Jobit.com).

## Fuente del problema

Colisión de nombre: existen varios productos "JobIt"/"Jobitt" con web propia y buenos rankings (usejobit.com, jobitt.com, jobit.com.ar, apps en Play Store). Nuestro `llms.txt` nombra JobIt pero no desambigua contra esos productos; el HTML crudo de la home casi no tiene texto (5 caracteres) y no hay una página "Qué es JobIt Uruguay" server-rendered que los motores puedan citar sin ejecutar JavaScript.

## Fixes

1. Primera línea de home/llms.txt: "JobIt Uruguay (jobs.wefaber.net), buscador de ofertas de trabajo en Uruguay, gratuito y sin cuenta", y aclarar que no es usejobit.com/jobitt.com.
2. Página propia "Qué es JobIt" con texto renderizado en servidor + schema `Organization`/`WebSite` con `alternateName: "JobIt Uruguay"` y `sameAs`.
3. Comparativas/alternativas honestas que nombren a los competidores y aclaren quién es JobIt.
4. Monitorear b01–b05 cada 2–4 semanas después del cambio.
