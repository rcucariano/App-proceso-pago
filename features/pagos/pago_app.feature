# language: es
# Steps: features/step_definitions/pago.steps.js (+ login.steps.js en Antecedentes)
@pagos
Característica: Iniciar un pago desde la app
  Como cliente de Alo Credit
  Quiero elegir un método de pago y escribir otro valor en la app
  Para continuar el pago en el portal de pagos

  Antecedentes:
    Dado que el cliente inició sesión en la app con su documento y contraseña

  @pse @smoke
  Escenario: La app abre el portal de pagos al pagar otro valor con PSE
    Cuando paga en la app con "PSE" otro valor de 1000
    Entonces se abre el portal de pagos para consultar la deuda
