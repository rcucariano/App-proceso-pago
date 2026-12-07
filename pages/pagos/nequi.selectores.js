// Selectores de la pantalla "¿Cómo completar tu pago?" que muestra la app al
// pagar con Nequi (nativo). A diferencia de PSE, Nequi NO abre el portal web:
// la app muestra las instrucciones y el cliente termina el pago en la app de Nequi.
// Si esta pantalla cambia, se ajusta ESTE archivo.
module.exports = {
    titulo: 'new UiSelector().textMatches("(?i).*c[oó]mo completar tu pago.*")',

    // Monto con formato colombiano: 1000 -> "$1.000".
    monto: (textoMonto) => `new UiSelector().text("${textoMonto}")`,

    servicio: 'new UiSelector().text("Nequi")',
    beneficiario: 'new UiSelector().text("Alo Credit")',
    instrucciones: 'new UiSelector().textMatches("(?i).*abre la app de nequi.*")',

    botonRegresarInicio: 'new UiSelector().textMatches("(?i) *regresar al inicio *")'
};
