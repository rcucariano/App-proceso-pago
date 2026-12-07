// Selectores de la pantalla "¿Cómo completar tu pago?" que muestra la app al
// pagar con Nequi (nativo). A diferencia de PSE, Nequi NO abre el portal web:
// la app muestra las instrucciones y el cliente termina el pago en la app de Nequi.
// Si esta pantalla cambia, se ajusta ESTE archivo.
module.exports = {
    titulo: 'new UiSelector().textMatches("(?i).*c[oó]mo completar tu pago.*")',

    // Fila "Monto a pagar": etiqueta, subtítulo y monto con formato colombiano.
    etiquetaMonto: 'new UiSelector().text("Monto a pagar")',
    etiquetaSaldoRestante: 'new UiSelector().text("Saldo restante")',
    monto: (textoMonto) => `new UiSelector().text("${textoMonto}")`,

    servicio: 'new UiSelector().text("Nequi")',
    logoNequi: 'new UiSelector().description("Logo de Nequi")',
    beneficiario: 'new UiSelector().text("Alo Credit")',

    // Aviso con ícono de reloj.
    iconoReloj: 'new UiSelector().description("Reloj")',
    avisoDemora: 'new UiSelector().text("Los pagos pueden tardar hasta 10 minutos en reflejarse.")',
    avisoConexion: 'new UiSelector().text("Asegúrate de tener conexión a internet.")',

    // Instrucciones: título y los tres pasos, en orden.
    tituloInstrucciones: 'new UiSelector().text("Instrucciones:")',
    pasos: [
        'Abre la app de NEQUI en el dispositivo asociado al número telefónico suministrado.',
        'Revisa los datos de cobro.',
        'Paga para culminar la transacción.'
    ],
    paso: (texto) => `new UiSelector().text("${texto}")`,

    botonRegresarInicio: 'new UiSelector().textMatches("(?i) *regresar al inicio *")',

    // Textos que indicarían un error en pantalla (para "no muestra un error").
    textoDeError: 'new UiSelector().textMatches("(?i).*(error|no pudimos|algo sali[oó] mal|intenta(lo)? de nuevo).*")'
};
