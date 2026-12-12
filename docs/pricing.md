# Pricing y funciones premium

**Estado: propuesta.** Hoy JobIt no cobra nada: buscar es gratis y publicar
también. Este documento fija el modelo antes de escribir la primera línea de
cobro, para que las herramientas de IA no nazcan con el precio puesto de
apuro. Los números de la sección "Qué falta decidir" son de Faku.

## El principio

Quien busca trabajo no paga nunca, no crea cuenta y no deja datos. El ingreso
viene del lado que publica —empresas, emprendedores y oficios— y paga solo lo
que cuesta plata por uso: las herramientas de IA (tokens, voz, análisis). Lo que
no cuesta por uso queda gratis, porque además es lo que trae a quien busca, que
es lo que hace valioso el lado que paga.

Corolario: **el plan no cambia nada de lo que ve quien busca**. Ni una oferta
destacada que no esté rotulada, ni un resultado escondido. Un aviso pago se
marca como pago en la ficha (`rel="sponsored"`), no se disfraza.

## Qué es gratis y qué se paga

| Función                                              | Gratis | Pro | Por qué                                                       |
| ---------------------------------------------------- | :----: | :-: | ------------------------------------------------------------- |
| Tablero, búsqueda, filtros, guardadas, postulaciones |   sí   | sí  | Cero costo marginal: vive en el navegador de quien busca.     |
| Publicar ofertas y servicios                         |   sí   | sí  | Es la puerta de entrada del lado que paga.                    |
| Panel con vistas, postulaciones y palabras clave     |   sí   | sí  | Contadores agregados (`offer_daily`), sin costo por consulta. |
| Métricas comparables, embudo y reporte exportable    |   —    | sí  | Más trabajo de servidor y almacenamiento por período.         |
| Perfil público completo                              |   sí   | sí  | Ya existe; el feed de novedades es lo que se paga.            |
| Feed de novedades en el perfil                       |   —    | sí  | Se mantiene y se modera; suma superficie pública.             |
| Learning paths de evaluación (LearnIt)               |   —    | sí  | Corre modelos y guarda intentos por persona.                  |
| Análisis automático de postulaciones                 |   —    | sí  | Un modelo por postulación, con su explicación.                |
| Video de presentación por puesto (voz sintetizada)   |   —    | sí  | Minutos de voz: el costo más caro de todos.                   |
| FAQ con respuestas en el momento                     |   —    | sí  | Tokens por conversación.                                      |
| Borradores de descripciones y requisitos             |   —    | sí  | Tokens por generación.                                        |

## Los planes

Tres, y no más:

1. **Gratis.** Todo lo de la columna gratis, sin límite de ofertas activas.
   Sin tarjeta, sin prueba que vence.
2. **Pro.** Las funciones con IA, con una bolsa mensual de uso y un tope por
   función para que un error no se coma el mes. Pensado para una empresa chica,
   un emprendedor o un oficio que publica seguido.
3. **A medida.** Para cámaras, gremios, cadenas o ATS que publican por varias
   empresas: cupo de empresas, facturación única y las integraciones de la
   sección de alianzas (`/investors`).

La bolsa de uso se mide en **unidades comprensibles**, no en tokens: "análisis
de postulaciones", "minutos de video", "conversaciones de FAQ". Adentro se
traduce a tokens con el precio del proveedor; hacia afuera, nadie tiene que
saber qué es un token. El costo de los proveedores de IA entra en el precio del
plan (ver `roadmap.md`, sección 9: solo laboratorios de Estados Unidos).

## Cómo se cobra

- **Moneda:** precio en pesos uruguayos, con el equivalente en dólares a la
  tasa del día para quien factura afuera. Nunca dos listas de precios distintas.
- **Medio:** un procesador con suscripciones y facturación recurrente en
  Uruguay. Se decide entre los que emiten comprobante válido ante DGI
  (e-factura/CFE) sin desarrollo propio; el nombre se elige con Faku.
- **Ciclo:** mensual y anual (el anual con dos meses de descuento es la
  convención del mercado y baja la mora).
- **Cobro fallido:** tres reintentos en una semana y el plan vuelve a Gratis sin
  borrar nada. Lo que se publicó sigue publicado; lo que se pagó por uso no se
  devenga de nuevo.
- **Baja:** desde el panel, en un clic, sin llamar a nadie ni escribir un correo.

## Cómo se aplica en el producto

- **El plan vive en la base**, en la fila de la empresa (`companies`), con la
  fecha de corte y la bolsa del mes. Una tabla nueva solo para el historial de
  facturas, que no se mezcla con el panel.
- **El límite se cuenta del lado del servidor**, en la API que hace la llamada
  al modelo. El navegador puede mostrar "te quedan 12 de 30", pero no decide:
  una petición sin cupo se rechaza en la API aunque el cliente diga que sí.
- **Cada herramienta declara qué gasta** antes de llamar al proveedor, y el
  consumo se anota con el día y la empresa, nunca con la persona que publicó.
- **Nada de esto toca lo que ve quien busca.** El plan no entra en el ranking
  del tablero ni en el recomendador.
- **Prueba:** el Pro se puede probar una vez por empresa, con la bolsa del mes
  y sin tarjeta. Si no se convierte, no pasa nada: no hay cobro sorpresa.

## Qué no cambia

Zero Data sigue igual. Pagar no agrega seguimiento de quien busca: las métricas
del panel son contadores por oferta y por día (`offer_daily`), no una fila por
persona. La facturación guarda los datos de la empresa que contrata, que son
datos comerciales suyos y se pueden exportar y borrar como el resto de la
cuenta.

## Qué falta decidir

Estas son decisiones de Faku, no del código:

1. **Precio del Pro**: propuesta para arrancar, US$ 19 al mes con 30 análisis de
   postulaciones y 5 minutos de video; el resto de las herramientas dentro de la
   misma bolsa.
2. **Bolsa y topes por función**: cuánto entra en el Pro y qué pasa al agotarla
   (comprar extra o esperar el mes).
3. **Descuento anual**: dos meses, o el que convenga frente a la mora.
4. **Procesador de pagos**: el que emita CFE sin desarrollo propio. Para el destacado ya hay un
   primer proveedor implementado y apagado por defecto (dLocal Go, sandbox-ready); el vivo espera
   esa misma decisión de CFE — ver `docs/destacados-y-apoyo.md`, sección 5.1.
5. **Qué herramienta sale primero**: el orden natural es análisis de
   postulaciones, después FAQ, y el video último, que es el más caro.

## Orden de implementación

1. **Ahora:** este documento y el modelo en `/investors` y `/press`. Nada de
   cobro ni de límites en el código.
2. **Cuando haya precio:** columna de plan y de bolsa en `companies`, migración
   en `migrate()` y el medidor en la API, con la primera herramienta (análisis
   de postulaciones) apagada por defecto.
3. **Después:** el cobro recurrente, la factura y la pantalla de plan en el
   panel de empresa, con baja en un clic.
4. **Al final:** las demás herramientas de IA, una por una, cada una con su
   costo declarado.

El catálogo de funciones premium vive acá hasta que exista código que lo
consuma: no se agrega una lista de planes al bundle antes de tener precios y un
límite que cobrar.
