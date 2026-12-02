# language: es
# Steps: features/step_definitions/portal.steps.js (+ login.steps.js y pago.steps.js en Antecedentes)
@portal @pse
Característica: Pago en el portal Alo Pay con PSE
  Como cliente de Alo Credit
  Quiero confirmar mi pago en el portal y elegir mi banco en PSE
  Para completar el abono a mi deuda

  Antecedentes:
    Dado que el cliente inició sesión en la app con su documento y contraseña
    Y pagó en la app con "PSE" otro valor de 1000

  @smoke
  Escenario: Pagar otro valor con PSE usando Bancolombia QA
    Cuando consulta la deuda en el portal con tipo de documento "CC"
    Y en el portal elige otro valor por 1000 y presiona Pagar
    Entonces el modal Confirmar Pago muestra el valor 1000
    Cuando elige el método de pago "PSE"
    Y elige el banco "BANCOLOMBIA QA" de PSE
    Y confirma el pago
    Entonces es redirigido a la pasarela de PSE

  @regresion
  Esquema del escenario: Pagar distintos valores en el portal con PSE
    Cuando consulta la deuda en el portal con tipo de documento "<tipoDocumento>"
    Y en el portal elige otro valor por <valor> y presiona Pagar
    Entonces el modal Confirmar Pago muestra el valor <valor>
    Cuando elige el método de pago "PSE"
    Y elige el banco "<banco>" de PSE
    Y confirma el pago
    Entonces es redirigido a la pasarela de PSE

    Ejemplos:
      | valor | tipoDocumento | banco          |
      | 5000  | CC            | BANCOLOMBIA QA |
