// Pasos del portal de pagos y la redirección a PSE  →  features/portal/portal_pse.feature
const assert = require('node:assert/strict');
const { When, Then } = require('@cucumber/cucumber');
const PortalPagoPage = require('../../pages/portal/PortalPagoPage');
const ConfirmarPagoModal = require('../../pages/portal/ConfirmarPagoModal');

// ─── EN DESUSO (2026-12-07) ───────────────────────────────────────────────────
// Desde la app v4.5.36 el portal abre ya identificado y directo en el modal
// Confirmar Pago, así que la pantalla "Consultar Deuda" y la elección de "otro
// valor" en el portal ya no aparecen en el flujo desde la app. Se conservan
// comentados por si otra prueba vuelve a entrar al portal por la consulta.
// Para reactivarlos, descomentar también el require de PortalConsultaPage.
//
// const PortalConsultaPage = require('../../pages/portal/PortalConsultaPage');
//
// When('consulta la deuda en el portal con tipo de documento {string}', async function (tipoDocumento) {
//     // Pantalla de consulta: contexto nativo.
//     await PortalConsultaPage.esperarCarga(this.driver);
//     await PortalConsultaPage.seleccionarTipoDocumento(this.driver, tipoDocumento);
//
//     // Se usa el mismo documento con el que se inició sesión en la app.
//     await PortalConsultaPage.ingresarDocumento(this.driver, this.datos.documento);
//     await PortalConsultaPage.clickConsultarDeuda(this.driver);
//
//     // Desde aquí Chrome no expone el contenido a UiAutomator2: pasamos al HTML real.
//     await PortalPagoPage.activarContextoWeb(this.driver);
//     this.enContextoWeb = true;
// });
//
//
// When('en el portal elige otro valor por {int} y presiona Pagar', async function (valor) {
//     await PortalPagoPage.clickOtroValor(this.driver);
//     await PortalPagoPage.ingresarValorPago(this.driver, valor);
//     await PortalPagoPage.clickBotonPagar(this.driver);
// });
// ──────────────────────────────────────────────────────────────────────────────


// La app abre el portal ya identificado y directo en el modal Confirmar Pago
// (con el valor y el método elegidos en la app). Si aún estamos en contexto
// nativo (recién salimos de la app), pasamos al HTML del portal.
Then('el modal Confirmar Pago muestra el valor {int}', async function (valor) {
    if (!this.enContextoWeb) {
        await PortalPagoPage.activarContextoWeb(this.driver);
        this.enContextoWeb = true;
    }

    await ConfirmarPagoModal.esperarApertura(this.driver);

    const monto = await ConfirmarPagoModal.obtenerMonto(this.driver);
    assert.equal(monto.valor, valor, `El modal muestra "${monto.texto}" y se esperaba ${valor}`);
});


When('elige el método de pago {string}', async function (metodo) {
    await ConfirmarPagoModal.seleccionarMetodoPago(this.driver, metodo);
});


When('elige el banco {string} de PSE', async function (banco) {
    await ConfirmarPagoModal.seleccionarBancoPSE(this.driver, banco);
});


When('confirma el pago', async function () {
    // El correo viene precargado y no se modifica.
    this.urlDespuesDeConfirmar = await ConfirmarPagoModal.confirmarPago(this.driver);
});


Then('es redirigido a la pasarela de PSE', async function () {
    const url = this.urlDespuesDeConfirmar;
    assert.ok(url, 'No se obtuvo la URL después de confirmar el pago');
    assert.ok(
        !PortalPagoPage.esUrlDePagos(url),
        `Se esperaba salir del portal hacia PSE, pero la URL sigue siendo: ${url}`
    );

    // Validación estricta cuando el dominio de PSE está configurado para el ambiente.
    if (this.ambiente.dominioPSE) {
        assert.ok(
            url.includes(this.ambiente.dominioPSE),
            `Se esperaba la pasarela ${this.ambiente.dominioPSE}, pero la URL es: ${url}`
        );
    }
});
