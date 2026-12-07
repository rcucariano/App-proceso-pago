# language: es
# Steps: features/step_definitions/retiro.steps.js (+ login.steps.js)
#
# Retiro de dinero del cupo (dispersión). Solo clientes con cupo (contrato Twist)
# y al día: en mora la app no permite retirar.
# Estos escenarios NO envían dinero: llegan hasta "Sí, enviar" y cancelan.
@dispersion @cliente-al-dia @cliente-contrato-twist
Característica: Retiro de dinero desde la app
  Como cliente de Alo Credit con cupo disponible
  Quiero retirar dinero de mi cupo a mi cuenta
  Para tener el dinero disponible en mi banco o billetera

  Antecedentes:
    Dado que el cliente inició sesión en la app con su documento y contraseña

  # ─── Flujo válido ────────────────────────────────────────────────────────────

  @smoke
  Escenario: Retirar otro valor deja listo el envío a la cuenta registrada
    Cuando abre retirar dinero y elige otro valor
    Entonces ve el formulario de retiro con su cuenta de destino
    Cuando escribe el valor a retirar 10000
    Entonces el botón para enviar el retiro está habilitado
    Cuando cancela el retiro
    Entonces vuelve al inicio con la opción de retirar dinero

  Escenario: El retiro ofrece todo el disponible u otro valor
    Cuando abre retirar dinero
    Entonces ve la opción de retirar todo el disponible y la opción otro valor

  # ─── Errores ─────────────────────────────────────────────────────────────────

  @error
  Escenario: No permite retirar más del disponible
    Cuando abre retirar dinero y elige otro valor
    Y escribe un valor mayor al disponible
    Entonces ve el mensaje de rango válido hasta el disponible
    Y el botón para enviar el retiro está deshabilitado

  @error
  Escenario: No permite retirar cero pesos
    Cuando abre retirar dinero y elige otro valor
    Y escribe el valor a retirar 0
    Entonces ve el mensaje de rango válido hasta el disponible
    Y el botón para enviar el retiro está deshabilitado

  # ─── Cuenta de destino ───────────────────────────────────────────────────────

  Escenario: Cambiar la cuenta de destino muestra las cuentas y los bancos
    Cuando abre retirar dinero y elige otro valor
    Y toca cambiar la cuenta de destino
    Entonces ve sus cuentas registradas y la opción de agregar otra cuenta
    Cuando abre la lista de bancos para agregar una cuenta
    Entonces ve los bancos disponibles:
      | BRE-B       |
      | NEQUI       |
      | DAVIPLATA   |
      | BANCOLOMBIA |
      | Otros       |

  # ─── PENDIENTE ───────────────────────────────────────────────────────────────
  # Envío real ("Sí, enviar"): pendiente de confirmar con QA si se puede ejecutar
  # en PRE (descuenta del cupo y transfiere a la cuenta del cliente) y qué
  # pantallas siguen (confirmación, código, comprobante).
