// Pasos del portal de pagos y la redirección a PSE  →  features/portal_pse.feature
const assert = require('node:assert/strict');
const { When, Then } = require('@cucumber/cucumber');
const PortalConsultaPage = require('../../pages/portal/PortalConsultaPage');
const PortalPagoPage = require('../../pages/portal/PortalPagoPage');
const ConfirmarPagoModal = require('../../pages/portal/ConfirmarPagoModal');

When('consulta la deuda en el portal con tipo de documento {string}', async function (tipoDocumento) {
    // Pantalla de consulta: contexto nativo.
    await PortalConsultaPage.esperarCarga(this.driver);
    await PortalConsultaPage.seleccionarTipoDocumento(this.driver, tipoDocumento);

    // Se usa el mismo documento con el que se inició sesión en la app.
    await PortalConsultaPage.ingresarDocumento(this.driver, this.datos.documento);
    await PortalConsultaPage.clickConsultarDeuda(this.driver);

    // Desde aquí Chrome no expone el contenido a UiAutomator2: pasamos al HTML real.
    await PortalPagoPage.activarContextoWeb(this.driver);
    this.enContextoWeb = true;
});


When('en el portal elige otro valor por {int} y presiona Pagar', async function (valor) {
    await PortalPagoPage.clickOtroValor(this.driver);
    await PortalPagoPage.ingresarValorPago(this.driver, valor);
    await PortalPagoPage.clickBotonPagar(this.driver);
});


Then('el modal Confirmar Pago muestra el valor {int}', async function (valor) {
    await ConfirmarPagoModal.esperarApertura(this.driver);

    const monto = await ConfirmarPagoModal.obtenerMonto(this.driver);
    assert.equal(monto.valor, valor, `El modal muestra "${monto.texto}" y se esperaba ${valor}`);
});


When('selecciona el método de pago {string} y el banco {string}', async function (metodo, banco) {
    await ConfirmarPagoModal.seleccionarMetodoPago(this.driver, metodo);

    if (metodo.toUpperCase() === 'PSE') {
        await ConfirmarPagoModal.seleccionarBancoPSE(this.driver, banco);
    }
});


When('presiona Ir a PSE', async function () {
    // El correo viene precargado y no se modifica.
    this.urlDespuesDePSE = await ConfirmarPagoModal.clickIrAPSE(this.driver);
});


Then('es redirigido a la pasarela de PSE', async function () {
    assert.ok(this.urlDespuesDePSE, 'No se obtuvo la URL después de Ir a PSE');
    assert.ok(
        !PortalPagoPage.esUrlDePagos(this.urlDespuesDePSE),
        `Se esperaba salir del portal hacia PSE, pero la URL sigue siendo: ${this.urlDespuesDePSE}`
    );
});
