// Selectores del portal web de pagos (Alo Pay), separados por pantalla.
// Si una pantalla del portal cambia, se ajusta SOLO su sección.

// El dominio del portal depende del ambiente: está en config/ambientes.js.

// ─── Consulta de deuda (contexto NATIVO: UiAutomator lee la vista de Chrome) ───
const consulta = {
    botonConsultarDeuda: 'new UiSelector().textMatches("(?i) *consultar deuda *")',

    // Chrome expone el <select> como Spinner; si no, se busca por la opción por defecto.
    desplegableTipoDocumento: 'new UiSelector().className("android.widget.Spinner")',
    tipoDocumentoPorDefecto: 'new UiSelector().textMatches("(?i).*c[eé]dula de ciudadan[ií]a.*")',

    // Las opciones se ven como "Cédula de Ciudadanía (CC)":
    //   - con un código ("CC", "CE", "PA"...) se busca la que contiene "(CC)";
    //   - con el nombre ("Cédula de Ciudadanía") se busca la que empieza así.
    opcionTipoDocumento(tipoDocumento) {
        const valor = String(tipoDocumento).trim();
        if (/^[A-Z]{2,4}$/.test(valor)) {
            return `new UiSelector().textContains("(${valor})")`;
        }
        return `new UiSelector().textStartsWith("${valor}")`;
    },

    // Campo "Número de Documento", en orden de preferencia.
    campoDocumentoPorId: 'new UiSelector().resourceIdMatches(".*login-dni.*")',
    camposTexto: 'new UiSelector().className("android.widget.EditText")',
    idBarraDireccionChrome: 'url_bar', // EditText de Chrome que NO es el campo.
    etiquetaDocumento: '(?i).*n[uú]mero de documento.*',
    textosQueNoSonCampos: /consultar deuda|pagar/i
};

// ─── Pantalla de pago /payments (contexto WEB, selectores CSS) ────────────────
// El portal dibuja DOS versiones de cada control: "-desktop" (oculta en el
// celular) y "-mobile" (la visible). Por eso se busca por el INICIO del
// data-testid (^=) y WebBase se queda con la copia visible.
const pago = {
    opcionOtroValor: '[data-testid^="payments-custom-payment-card"]',
    campoOtroValor: '[data-testid^="payments-custom-amount-input"]',
    botonPagar: '[data-testid^="payments-continue-button"]'
};

// ─── Modal "Confirmar Pago" (contexto WEB) ────────────────────────────────────
const modal = {
    contenedor: '[data-testid="payments-checkout-modal"]',
    monto: '[data-testid="payments-checkout-amount"]',
    metodoPago: (metodo) => `[data-testid="payments-method-option-button-${metodo.toUpperCase()}"]`,
    listaBancosPSE: '[data-testid="payments-pse-bank-select"]',
    // Botón de confirmación del modal ("Ir a PSE" cuando el método es PSE).
    botonConfirmar: '[data-testid="payments-checkout-submit-button"]'
};

module.exports = { consulta, pago, modal };
