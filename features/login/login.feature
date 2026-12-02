# language: es
# Steps: features/step_definitions/login.steps.js
@login
Característica: Inicio de sesión en la app Alo Credit
  Como cliente de Alo Credit
  Quiero iniciar sesión con mi documento y contraseña
  Para acceder a las opciones de mi crédito

  @smoke
  Escenario: Inicio de sesión exitoso
    Dado que el cliente inició sesión en la app con su documento y contraseña
    Entonces ve la pantalla principal con la opción Pagar
