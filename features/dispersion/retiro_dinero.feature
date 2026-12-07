# language: es
# Steps: features/step_definitions/retiro.steps.js (+ login.steps.js)
#
# Retiro de dinero del cupo (dispersión). Solo clientes con cupo (contrato Twist)
# y al día: en mora la app no permite retirar.
# Estos escenarios NO envían dinero (llegan hasta "Sí, enviar" y cancelan), salvo
# los marcados con @envio-real, que tocan "Sí, enviar".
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

  # el monto preseleccionado es todo el cupo disponible.
  Escenario: El retiro ofrece todo el disponible u otro valor
    Cuando abre retirar dinero
    Entonces ve la opción de retirar todo el disponible y la opción otro valor
    Y el monto preseleccionado es igual al disponible del cupo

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

  # ─── Envío real ──────────────────────────────────────────────────────────────
  # Toca "Sí, enviar" de verdad. La cuenta Nequi no está a nombre del cliente, así
  # que el banco rechaza la transacción y el cupo no se descuenta.
  @error @envio-real
  Escenario: Rechaza el retiro a una cuenta Nequi que no está a nombre del cliente
    Cuando abre retirar dinero y elige otro valor
    Y toca cambiar la cuenta de destino
    Y agrega la cuenta "NEQUI" con el número "3657288379"
    Entonces la cuenta de destino es "Nequi" con el celular "3657288379"
    Cuando escribe el valor a retirar 1000
    Y envía el retiro
    Entonces el retiro es rechazado con el mensaje "la transaccion fue rechazada"
    Y al cerrar el aviso el disponible para retirar no cambia

  # un doble toque en "Sí, enviar" no genera dos retiros. Se usa
  # la cuenta Nequi ajena para que el banco lo rechace y no se mueva dinero.
  # (Observado el 2026-12-07: la confirmación se cierra con el primer toque y no
  # aparece el aviso "Espera un momento antes de volver a intentar el retiro.")
  @error @envio-real
  Escenario: Un doble toque en "Sí, enviar" procesa un solo retiro
    Cuando abre retirar dinero y elige otro valor
    Y toca cambiar la cuenta de destino
    Y agrega la cuenta "NEQUI" con el número "3657288379"
    Y escribe el valor a retirar 1000
    Y toca dos veces seguidas el botón para enviar el retiro
    Entonces la app procesa un solo envío del retiro
    Y el retiro es rechazado con el mensaje "la transaccion fue rechazada"
    Y al cerrar el aviso el disponible para retirar no cambia

  # PENDIENTE: retiro exitoso a la cuenta propia del cliente (descuenta el cupo
  # y transfiere): confirmar con QA si se puede ejecutar en PRE.
