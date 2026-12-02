// Pasos del flujo de pago dentro de la app  →  features/pagos/pago_app.feature
// (también se usan en Antecedentes de la feature del portal).
const { When, Then } = require('@cucumber/cucumber');
const PagoAppPage = require('../../pages/pagos/PagoAppPage');
const PortalConsultaPage = require('../../pages/portal/PortalConsultaPage');

When('paga/pagó en la app con {string} otro valor de {int}', async function (metodo, valor) {
    await PagoAppPage.pagarOtroValor(this.driver, metodo, valor);
});


Then('se abre el portal de pagos para consultar la deuda', async function () {
    await PortalConsultaPage.esperarCarga(this.driver);
});
