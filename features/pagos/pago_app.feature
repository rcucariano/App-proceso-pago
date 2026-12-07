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
    Entonces el modal Confirmar Pago muestra el valor 1000

  # Con Nequi no se abre el portal: la app muestra las instrucciones y el pago
  # se termina en la app de Nequi del teléfono registrado.
  @nequi @smoke
  Escenario: La app muestra las instrucciones de Nequi al pagar otro valor
    Cuando paga en la app con "Nequi" otro valor de 100
    Entonces ve las instrucciones para completar el pago con Nequi por 100
    Cuando regresa al inicio desde las instrucciones de pago
    Entonces ve la pantalla principal con la opción Pagar
