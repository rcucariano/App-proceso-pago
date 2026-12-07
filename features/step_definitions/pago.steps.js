// Pasos del flujo de pago dentro de la app  →  features/pagos/pago_app.feature
// (también se usan en la feature del portal y en pago_nequi.feature).
const { When } = require('@cucumber/cucumber');
const PagoAppPage = require('../../pages/pagos/PagoAppPage');

When('paga/pagó en la app con {string} otro valor de {int}', async function (metodo, valor) {
    await PagoAppPage.pagarOtroValor(this.driver, metodo, valor);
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
