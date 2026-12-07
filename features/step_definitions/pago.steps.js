// Pasos del flujo de pago dentro de la app  →  features/pagos/pago_app.feature
// (también se usan en Antecedentes de la feature del portal).
const { When, Then } = require('@cucumber/cucumber');
const PagoAppPage = require('../../pages/pagos/PagoAppPage');
const InstruccionesNequiPage = require('../../pages/pagos/InstruccionesNequiPage');

When('paga/pagó en la app con {string} otro valor de {int}', async function (metodo, valor) {
    await PagoAppPage.pagarOtroValor(this.driver, metodo, valor);
});


// ─── Nequi: el pago se completa en la app de Nequi, no en el portal web ───────
Then('ve las instrucciones para completar el pago con Nequi por {int}', async function (valor) {
    await InstruccionesNequiPage.esperarCarga(this.driver);
    await InstruccionesNequiPage.validarDatosDelPago(this.driver, valor);
});


When('regresa al inicio desde las instrucciones de pago', async function () {
    await InstruccionesNequiPage.clickRegresarAlInicio(this.driver);
});


// ─── EN DESUSO (2026-12-07) ───────────────────────────────────────────────────
// La app ya no abre el portal en "Consultar Deuda" sino directo en el modal
// Confirmar Pago (ver portal.steps.js). Se conserva por si otra prueba lo usa.
//
// const { Then } = require('@cucumber/cucumber');
// const PortalConsultaPage = require('../../pages/portal/PortalConsultaPage');
//
// Then('se abre el portal de pagos para consultar la deuda', async function () {
//     await PortalConsultaPage.esperarCarga(this.driver);
// });
// ──────────────────────────────────────────────────────────────────────────────
