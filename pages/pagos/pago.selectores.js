// Selectores del flujo de pago dentro de la app (nativo).
// Si la pantalla de pago de la app cambia, se ajusta ESTE archivo.
module.exports = {
    botonPagar: 'new UiSelector().text("Pagar")',

    // El método ("PSE", "Nequi"...) puede mostrarse con texto adicional
    // ("Pago PSE", "PSE - Débito") o solo como logo con content-desc.
    // Se busca la palabra completa, sin distinguir mayúsculas.
    opcionMetodoTexto: (metodo) =>
        `new UiSelector().textMatches("(?i)(.*[^a-z])?${metodo.toLowerCase()}([^a-z].*)?")`,
    opcionMetodoDescripcion: (metodo) =>
        `new UiSelector().descriptionMatches("(?i)(.*[^a-z])?${metodo.toLowerCase()}([^a-z].*)?")`,

    masOpciones: 'new UiSelector().textMatches("(?i)^ *m[aá]s opciones *$")',

    // El texto puede venir como "Otro valor:", "Pagar otro valor", etc.
    otroValor: 'new UiSelector().textMatches("(?i).*otro +valor.*")',

    campoValor: 'new UiSelector().className("android.widget.EditText")'
};
