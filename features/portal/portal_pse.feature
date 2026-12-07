# language: es
# Steps: features/step_definitions/portal.steps.js (+ login.steps.js y pago.steps.js en Antecedentes)
@portal @pse
Característica: Pago en el portal Alo Pay con PSE
  Como cliente de Alo Credit
  Quiero confirmar mi pago en el portal y elegir mi banco en PSE
  Para completar el abono a mi deuda

  # La app abre el portal ya identificado y directo en el modal Confirmar Pago,
  # con el valor y el método de pago elegidos en la app.
  Antecedentes:
    Dado que el cliente inició sesión en la app con su documento y contraseña

  @smoke
  Escenario: Pagar otro valor con PSE usando Bancolombia QA
    Cuando pagó en la app con "PSE" otro valor de 1000
    Entonces el modal Confirmar Pago muestra el valor 1000
    Cuando elige el banco "BANCOLOMBIA QA" de PSE
    Y confirma el pago
    Entonces es redirigido a la pasarela de PSE

  @regresion
  Esquema del escenario: Pagar distintos valores en el portal con PSE
    Cuando pagó en la app con "PSE" otro valor de <valor>
    Entonces el modal Confirmar Pago muestra el valor <valor>
    Cuando elige el banco "<banco>" de PSE
    Y confirma el pago
    Entonces es redirigido a la pasarela de PSE

    Ejemplos:
      | valor | banco          |
      | 5000  | BANCOLOMBIA QA |
