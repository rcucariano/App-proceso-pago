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
    # TRZDR-130 CH-001: se prueba la app de PRE y no la de producción.
    Y la app abierta corresponde al ambiente de pruebas configurado

  # Cliente de Perú: antes de escribir el documento se cambia el país del login
  # (Colombia → Perú) y se ingresa con DNI. El país sale de la base de clientes.
  @cliente-peru
  Escenario: Inicio de sesión exitoso con un cliente de Perú
    Dado que el cliente inició sesión en la app con su documento y contraseña
    Entonces ve la pantalla principal con la opción Pagar
