// Pasos del flujo de pago dentro de la app  →  features/pago_app.feature
const { When, Then } = require('@cucumber/cucumber');
const PagoAppPage = require('../../pages/pagos/PagoAppPage');
const PortalConsultaPage = require('../../pages/portal/PortalConsultaPage');

When('selecciona/seleccionó en la app pagar con PSE un valor de {int}', async function (valor) {
    await PagoAppPage.clickBotonPagar(this.driver);

    // Al tocar PSE se despliegan "Pago mínimo" y "Más opciones".
    await PagoAppPage.seleccionarPSE(this.driver);
    await PagoAppPage.clickMasOpciones(this.driver);

    await PagoAppPage.clickOtroValor(this.driver);
    await PagoAppPage.ingresarValorPago(this.driver, valor);

    // Confirmar: la app abre el portal de pagos en Chrome.
    await PagoAppPage.clickBotonPagar(this.driver);
});


Then('se abre el portal de pagos para consultar la deuda', async function () {
    await PortalConsultaPage.esperarCarga(this.driver);
});
