// Selectores del flujo de pago dentro de la app (nativo).
// Si la pantalla de pago de la app cambia, se ajusta ESTE archivo.
module.exports = {
    // Pestaña "Pagar" de la barra inferior. Se busca por descripción (su ícono)
    // porque con el cliente en mora el Inicio muestra OTRO botón "Pagar" en la
    // tarjeta de "Pago vencido", y el texto solo no los distingue.
    pestanaPagar: 'new UiSelector().description("Pagar")',

    // Botón "Pagar" que confirma el pago dentro de la pantalla de pagos (va
    // antes que la pestaña en el árbol, por eso el texto alcanza aquí).
    botonPagar: 'new UiSelector().text("Pagar")',

    // Cada método ("PSE", "Nequi"...) es una fila clicable que contiene su logo
    // (content-desc, ej. "PSE") y/o su nombre (text, ej. "Nequi"). Hay que tocar
    // la FILA: tocar solo el logo no la despliega. XPath porque UiSelector no
    // permite subir al contenedor.
    filaMetodo: (metodo) =>
        `//*[@text="${metodo}" or @content-desc="${metodo}"]/ancestor::*[@focusable="true"][1]`,

    masOpciones: 'new UiSelector().textMatches("(?i)^ *m[aá]s opciones *$")',

    // El texto puede venir como "Otro valor:", "Pagar otro valor", etc.
    otroValor: 'new UiSelector().textMatches("(?i).*otro +valor.*")',

    campoValor: 'new UiSelector().className("android.widget.EditText")',

    // Opciones de monto del método desplegado: "Pago mínimo" (visible al abrir
    // el método) y "Pago total" (dentro de "Más opciones"). El monto de cada
    // opción es el texto que está justo después de su etiqueta.
    opcionMonto: (opcion) => `new UiSelector().text("${opcion}")`,
    montoDeOpcion: (opcion) => `//*[@text="${opcion}"]/following-sibling::*[1]`,

    // Validación de "Otro valor" cuando supera la deuda:
    // "El valor no puede ser mayor al pago total ($507.953)".
    mensajeMontoMayorAlTotal: 'new UiSelector().textStartsWith("El valor no puede ser mayor al pago total")',

    // Texto propio del método Nequi en la pantalla de pagos (para saber que
    // seguimos en ella).
    descripcionNequi: 'new UiSelector().text("Paga usando tu número de teléfono")'
};
