# language: es
# Steps: features/step_definitions/nequi.steps.js (+ pago.steps.js y login.steps.js)
# Casos tomados de AM-717 (features/app/pago_directo.feature e instrucciones_nequi.feature).
#
# Con Nequi la app NO abre el portal web: muestra "¿Cómo completar tu pago?" y el
# cliente termina el pago en la app de Nequi del teléfono registrado.
# OJO: cada escenario que llega a las instrucciones crea un cobro pendiente en
# Nequi (PRE) para el cliente de prueba.
@pagos @nequi @AM-717
Característica: Pago con Nequi desde la app
  Como cliente de Alo Credit
  Quiero pagar mi crédito con Nequi desde la app
  Para completar el pago en la app de Nequi de mi teléfono

  Antecedentes:
    Dado que el cliente inició sesión en la app con su documento y contraseña

  # ─── Flujos válidos ──────────────────────────────────────────────────────────

  @smoke @AM-720 @AM-721
  Escenario: Pagar otro valor con Nequi muestra las instrucciones completas
    Cuando paga en la app con "Nequi" otro valor de 100
    Entonces ve las instrucciones para completar el pago con Nequi por 100
    Y ve el aviso de que el pago puede tardar hasta 10 minutos
    Y ve los tres pasos para completar el pago en Nequi
    Cuando regresa al inicio desde las instrucciones de pago
    Entonces ve la pantalla principal con la opción Pagar
    Y el botón atrás del sistema no lo devuelve a las instrucciones ni a la pantalla de pagos

  @AM-720
  Esquema del escenario: Las instrucciones usan el monto de la opción elegida
    Cuando paga en la app con "Nequi" la opción "<opcion>"
    Entonces ve las instrucciones de Nequi con el monto de la opción elegida

    Ejemplos:
      | opcion      |
      | Pago mínimo |
      | Pago total  |

  @regresion @AM-721
  Esquema del escenario: El monto se muestra con formato de pesos
    Cuando paga en la app con "Nequi" otro valor de <valor>
    Entonces ve las instrucciones para completar el pago con Nequi por <valor>

    Ejemplos:
      | valor |
      | 1000  |
      | 99900 |

  # ─── Navegación ──────────────────────────────────────────────────────────────

  @navegacion @AM-721
  Escenario: El botón atrás desde las instrucciones lleva al inicio
    Cuando paga en la app con "Nequi" otro valor de 100
    Entonces ve las instrucciones para completar el pago con Nequi por 100
    Cuando pulsa el botón atrás del sistema
    Entonces ve la pantalla principal con la opción Pagar
    Y el botón atrás del sistema no lo devuelve a las instrucciones ni a la pantalla de pagos

  # ─── Errores y casos límite ──────────────────────────────────────────────────

  @error @smoke @CH-005
  Escenario: No permite pagar un valor mayor al pago total
    Cuando intenta pagar en la app con "Nequi" otro valor de 9999999
    Entonces ve el mensaje de que el valor no puede ser mayor al pago total
    Y sigue en la pantalla de pagos sin ir a las instrucciones

  @error @CH-004
  Escenario: Un segundo pago con Nequi en curso muestra las instrucciones sin error
    Cuando paga en la app con "Nequi" otro valor de 100
    Y regresa al inicio desde las instrucciones de pago
    Y paga en la app con "Nequi" otro valor de 100
    Entonces ve las instrucciones para completar el pago con Nequi por 100
    Y no se muestra ningún mensaje de error
