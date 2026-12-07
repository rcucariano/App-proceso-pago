// Pasos del pago con Nequi en la app  →  features/pagos/pago_nequi.feature
// Con Nequi no se abre el portal web: la app muestra "¿Cómo completar tu pago?"
// y el cliente termina el pago en la app de Nequi del teléfono registrado.
// El paso "paga en la app con ... otro valor de ..." está en pago.steps.js.
const assert = require('node:assert/strict');
const { When, Then } = require('@cucumber/cucumber');
const PagoAppPage = require('../../pages/pagos/PagoAppPage');
const InstruccionesNequiPage = require('../../pages/pagos/InstruccionesNequiPage');

// ─── Pagar ────────────────────────────────────────────────────────────────────

// Opción de monto del método: "Pago mínimo" o "Pago total". Se guarda el monto
// que mostraba la app para comparar con la pantalla de instrucciones.
When('paga en la app con {string} la opción {string}', async function (metodo, opcion) {
    this.montoOpcionElegida = await PagoAppPage.pagarConOpcion(this.driver, metodo, opcion);
});


// Igual que "paga en la app ...", pero se espera que la app NO deje avanzar.
When('intenta pagar en la app con {string} otro valor de {int}', async function (metodo, valor) {
    await PagoAppPage.pagarOtroValor(this.driver, metodo, valor);
});


// ─── Pantalla "¿Cómo completar tu pago?" ─────────────────────────────────────

Then('ve las instrucciones para completar el pago con Nequi por {int}', async function (valor) {
    await InstruccionesNequiPage.esperarCarga(this.driver);
    await InstruccionesNequiPage.validarMonto(this.driver, valor);
    await InstruccionesNequiPage.validarServicioYBeneficiario(this.driver);
});


Then('ve las instrucciones de Nequi con el monto de la opción elegida', async function () {
    assert.ok(this.montoOpcionElegida, 'No se guardó el monto de la opción elegida');
    await InstruccionesNequiPage.esperarCarga(this.driver);
    await InstruccionesNequiPage.validarMonto(this.driver, this.montoOpcionElegida);
    await InstruccionesNequiPage.validarServicioYBeneficiario(this.driver);
});


Then('ve el aviso de que el pago puede tardar hasta 10 minutos', async function () {
    await InstruccionesNequiPage.validarAvisoDemora(this.driver);
});


Then('ve los tres pasos para completar el pago en Nequi', async function () {
    await InstruccionesNequiPage.validarPasos(this.driver);
});


Then('no se muestra ningún mensaje de error', async function () {
    await InstruccionesNequiPage.validarSinMensajesDeError(this.driver);
});


When('regresa al inicio desde las instrucciones de pago', async function () {
    await InstruccionesNequiPage.clickRegresarAlInicio(this.driver);
});


// ─── Navegación con el botón atrás de Android ─────────────────────────────────

When('pulsa el botón atrás del sistema', async function () {
    await this.driver.back();
    await this.driver.pause(1500);
});


// Desde el Inicio, atrás cierra la app: lo importante es que NO reaparezcan las
// instrucciones ni la pantalla de pagos (no deben quedar en el historial).
Then('el botón atrás del sistema no lo devuelve a las instrucciones ni a la pantalla de pagos', async function () {
    await this.driver.back();
    await this.driver.pause(2000);

    assert.equal(await InstruccionesNequiPage.estaVisible(this.driver), false,
        'El botón atrás volvió a la pantalla de instrucciones de Nequi');
    assert.equal(await PagoAppPage.sigueEnPantallaDePagos(this.driver), false,
        'El botón atrás volvió a la pantalla de pagos');
});


// ─── Errores ──────────────────────────────────────────────────────────────────

Then('ve el mensaje de que el valor no puede ser mayor al pago total', async function () {
    const mensaje = await PagoAppPage.obtenerMensajeMontoMayorAlTotal(this.driver);
    assert.ok(mensaje, 'No apareció el mensaje "El valor no puede ser mayor al pago total"');
    console.log(`Mensaje mostrado: ${mensaje}`);
});


Then('sigue en la pantalla de pagos sin ir a las instrucciones', async function () {
    // Damos tiempo a una posible navegación (que no debería ocurrir).
    await this.driver.pause(3000);

    assert.equal(await InstruccionesNequiPage.estaVisible(this.driver), false,
        'La app abrió las instrucciones de Nequi con un monto inválido');
    assert.equal(await PagoAppPage.sigueEnPantallaDePagos(this.driver), true,
        'La app salió de la pantalla de pagos');
});
