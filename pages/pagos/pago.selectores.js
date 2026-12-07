// Selectores del flujo de pago dentro de la app (nativo).
// Si la pantalla de pago de la app cambia, se ajusta ESTE archivo.
module.exports = {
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

    campoValor: 'new UiSelector().className("android.widget.EditText")'
};
