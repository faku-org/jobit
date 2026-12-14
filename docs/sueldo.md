# Sueldo líquido

Del sueldo nominal que publica una oferta a lo que queda cada mes, y de ahí al
comparador de guardadas: cuánto rinde cada oferta después de aportes, IRPF y el
viaje al trabajo. Todo se calcula en el navegador y no viaja a ningún lado. La
situación familiar y el viaje se recuerdan en este navegador
(`jobit.salary.v1`), para la próxima visita y para mostrar el líquido directo
en la ficha; el sueldo nominal no se guarda.

- [Cómo se llega](#cómo-se-llega)
- [La fórmula](#la-fórmula)
- [Parámetros y fuentes](#parámetros-y-fuentes)
- [Casos testigo](#casos-testigo)
- [Qué no cubre](#qué-no-cubre)
- [Mantenerlo al día](#mantenerlo-al-día)

## Cómo se llega

Una página propia, `?view=salary` (vista `salary` en `lib/url.ts`), que se abre
desde la ficha de una oferta con el botón **Ver cuánto te queda**: si la oferta
publica sueldo en pesos, el nominal llega ya escrito. Ese botón va debajo de los
chips, alineado a la izquierda, y al lado muestra lo que queda al mes calculado
con la última configuración guardada (sin abrir la calculadora). Tiene dos áreas,
como pide `DESIGN.md`:

| Área            | Qué hace                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------- |
| **Calculadora** | Sueldo nominal, situación familiar y viaje; el desglose completo del mes.                          |
| **Comparador**  | Hasta cuatro guardadas que publiquen sueldo en pesos, lado a lado, con la misma situación y viaje. |

También se llega al comparador desde Guardadas: el botón **Comparar** activa
la selección (casilla en cada tarjeta, de 2 a 4, `lib/compareSelection.ts`) y
**Comparar (n)** abre la misma página en el área Comparador, con solo lo marcado
(`compareIds` en `App.tsx`; no va a la URL). Volver lleva a Guardadas con la
selección intacta.

Las guardadas salen de `hooks/useJobPrefs.ts` (localStorage); las ofertas detrás
de sus ids se piden con `lib/jobsCache.ts`, las que ya pasaron por una lista sin
volver a la red.

La pantalla está rotulada como **estimación** en dos lugares: la línea bajo el
total y el bloque de fuentes. No es una liquidación oficial.

## La fórmula

Todo en pesos por mes. La implementación es `web/src/lib/salary/estimate.ts`;
los números viven en `web/src/lib/salary/params-2026.ts`.

1. **Aportes BPS.** 15 % del nominal, con tope: sobre lo que pasa el tope no hay
   aporte jubilatorio.
2. **FRL.** 0,10 % del nominal, sin tope.
3. **FONASA.** Una tasa sobre el nominal completo según dos cosas: si la
   remuneración pasa 2,5 BPC y la situación familiar.

   | Situación              | Hasta 2,5 BPC | Más de 2,5 BPC |
   | ---------------------- | ------------- | -------------- |
   | Sin cónyuge, sin hijos | 3 %           | 4,5 %          |
   | Sin cónyuge, con hijos | 3 %           | 6 %            |
   | Con cónyuge, sin hijos | 5 %           | 6,5 %          |
   | Con cónyuge, con hijos | 5 %           | 8 %            |

4. **IRPF.** Dos pasos, como la retención mensual de DGI:

   - **Escala** sobre el ingreso nominal, marginal por tramos: los primeros
     7 BPC no pagan; después 10 %, 15 %, 24 %, 25 %, 27 %, 31 % y 36 %.
   - **Crédito por deducciones**: al impuesto anterior se le resta el 14 % (u
     8 % si el nominal pasa 15 BPC) de la suma de aportes BPS, FONASA, FRL y el
     ficto por hijo ($ 11.440 cada uno). Si da negativo, el impuesto es cero.

5. **Líquido** = nominal − BPS − FRL − FONASA − IRPF.
6. **Traslado**: boleto STM × viajes por día × días por mes, o kilómetros ×
   consumo × precio del litro. No se descuenta del sueldo: se resta del líquido
   para decir lo que queda en el bolsillo.

## Parámetros y fuentes

Cada valor y su URL están en el comentario que lo acompaña en
`params-2026.ts`. Todo lo de abajo se confirmó en la fuente oficial el 4 de
diciembre de 2026:

| Valor                                            | Fuente                                                   |
| ------------------------------------------------ | -------------------------------------------------------- |
| BPC 2026 = **$ 6.864**                           | Decreto N° 11/026 (IMPO); BPS, "Valores actuales".       |
| Aporte jubilatorio personal **15 %**             | BPS, "Tasas".                                            |
| Tope de aportes = **$ 288.836** (nivel C)        | BPS, "Valores actuales" (Topes art. 7 y 8, Ley 16.713).  |
| FRL personal **0,10 %**                          | BPS, "Fondo de Reconversión Laboral".                    |
| Tasas FONASA (3 % a 8 %)                         | BPS, "Tasas Fonasa".                                     |
| Escala del IRPF 2026 y MNIG 48.048               | BPS, Comunicado R 5/2026.                                |
| Tasa de deducciones 14 % / 8 %                   | BPS, Comunicado R 5/2026; DGI, "IRPF para trabajadores". |
| Ficto por hijo **$ 11.440** al mes               | BPS, Comunicado R 5/2026 (20 BPC anuales).               |
| Boleto STM 1 hora **$ 52** desde el 5/1/2026     | Intendencia de Montevideo, "Tarifas del transporte".     |
| Nafta Súper 95 **$ 87,01**/litro desde 1/12/2026 | MIEM; ANCAP, histórico de precios.                       |

**Lo que queda como supuesto y no como dato oficial:**

- El **consumo del auto** (litros cada 100 km) es un campo que cada persona
  completa; el valor inicial, 8, es un número habitual y no sale de una tabla
  oficial.
- El **tope de aportes** se toma como el máximo que publica BPS. Para quien
  entró al mercado de trabajo después del 1/12/2023 rige el Sistema Previsional
  Común (Ley 20.130), cuyos niveles son 144.418 y 288.836: usar el tope más alto
  puede descontar de más en los sueldos que quedan en el medio, nunca de menos.
- La tasa "con cónyuge" supone lo mismo que dice BPS en su nota: la cobertura
  médica no se tiene por sí mismo.

## Casos testigo

Los mismos números están en `web/src/lib/salary/estimate.test.ts`.

| Caso                                | Nominal   | BPS    | FRL | FONASA        | IRPF   | Líquido | Traslado | Queda   |
| ----------------------------------- | --------- | ------ | --- | ------------- | ------ | ------- | -------- | ------- |
| Sin cónyuge ni hijos, sin traslado  | $ 30.000  | 4.500  | 30  | 1.350 (4,5 %) | 0      | 24.120  | 0        | 24.120  |
| Con cónyuge y 2 hijos, ómnibus 2×22 | $ 60.000  | 9.000  | 60  | 4.800 (8 %)   | 0      | 46.140  | 2.288    | 43.852  |
| Con cónyuge, sin hijos              | $ 120.000 | 18.000 | 120 | 7.800 (6,5 %) | 9.223  | 84.857  | 0        | 84.857  |
| Sin cónyuge, 2 hijos                | $ 100.000 | 15.000 | 100 | 6.000 (6 %)   | 606    | 78.294  | 0        | 78.294  |
| Sin cónyuge ni hijos, sobre el tope | $ 400.000 | 43.325 | 400 | 18.000        | 76.636 | 261.639 | 0        | 261.639 |

En el cuarto caso, los mismos $ 100.000 sin hijos a cargo pagan $ 4.019 de
IRPF: el ficto por hijo es lo que mueve el impuesto, no los aportes.

## Qué no cubre

- **Aguinaldo y salario vacacional**, que se gravan aparte.
- **Horas extra, comisiones, presentismo, viáticos** y cualquier otra partida.
- **Mes incompleto**: licencia, faltas, ingreso a mitad de mes.
- **Otras deducciones** que aparecen en la liquidación: préstamos, sindicato,
  CJPPU, Fondo de Solidaridad, anticipo de IRPF, retenciones de otro empleador.
- **El formulario 3100** de cada persona: si declaró otra situación familiar, la
  retención real es la de ese formulario.
- **Sueldos en dólares**: no entran en el comparador, que solo suma pesos.

## Mantenerlo al día

1. Cuando BPS o el Poder Ejecutivo publican un valor nuevo (BPC en enero, topes y
   tarifas del boleto cuando se ajustan), se cambia el número en
   `params-2026.ts` y se actualiza el comentario con la URL de la publicación.
2. Si cambia el año, el archivo pasa a `params-<año>.ts` y se actualiza
   `PARAMS_YEAR`, que es lo que la pantalla dice en el aviso de estimación.
3. Cada cambio de número se acompaña de su caso en `estimate.test.ts`, con la
   cuenta hecha a mano.
4. Este documento se actualiza en el mismo PR.
