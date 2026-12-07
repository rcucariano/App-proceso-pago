// Pasos del retiro de dinero (dispersión)  →  features/dispersion/retiro_dinero.feature
const assert = require('node:assert/strict');
const { When, Then } = require('@cucumber/cucumber');
const RetiroPage = require('../../pages/dispersion/RetiroPage');

// ─── Abrir el retiro ──────────────────────────────────────────────────────────

When('abre retirar dinero', async function () {
    this.disponible = await RetiroPage.leerDisponible(this.driver);
    await RetiroPage.abrirRetiro(this.driver);
});


When('abre retirar dinero y elige otro valor', async function () {
    this.disponible = await RetiroPage.leerDisponible(this.driver);
    await RetiroPage.abrirRetiro(this.driver);
    await RetiroPage.elegirOtroValor(this.driver);
});


Then('ve la opción de retirar todo el disponible y la opción otro valor', async function () {
    assert.ok(await RetiroPage.veOpcionDeMonto(this.driver, this.disponible.texto),
        `No se ve la opción de monto ${this.disponible.texto} (todo el disponible)`);
    assert.ok(await RetiroPage.veOpcionDeMonto(this.driver, 'Otro Valor'), 'No se ve la opción "Otro Valor"');
});


// ─── Modal "¿Cuánto quieres transferir?" ─────────────────────────────────────

Then('ve el formulario de retiro con su cuenta de destino', async function () {
    const destino = await RetiroPage.leerCuentaDestino(this.driver);
    console.log(`Destino del retiro: ${destino.cuenta} (${destino.celular})`);
});


When('escribe el valor a retirar {int}', async function (valor) {
    await RetiroPage.escribirValor(this.driver, valor);
});


When('escribe un valor mayor al disponible', async function () {
    await RetiroPage.escribirValor(this.driver, this.disponible.valor + 1);
});


Then('el botón para enviar el retiro está habilitado', async function () {
    assert.equal(await RetiroPage.botonEnviarHabilitado(this.driver), true,
        'El botón "Sí, enviar" está deshabilitado con un monto válido');
    assert.equal(await RetiroPage.leerMensajeRango(this.driver), null,
        'Se muestra el mensaje de rango con un monto válido');
});


Then('ve el mensaje de rango válido hasta el disponible', async function () {
    const esperado = `Monto válido: $1 a ${this.disponible.texto}`;
    assert.equal(await RetiroPage.leerMensajeRango(this.driver), esperado);
    console.log(`Mensaje mostrado: ${esperado}`);
});


Then('el botón para enviar el retiro está deshabilitado', async function () {
    assert.equal(await RetiroPage.botonEnviarHabilitado(this.driver), false,
        'El botón "Sí, enviar" está habilitado con un monto inválido');
});


When('cancela el retiro', async function () {
    await RetiroPage.cancelar(this.driver);
});


Then('vuelve al inicio con la opción de retirar dinero', async function () {
    await RetiroPage.esperarNodo(this.driver, RetiroPage.porTexto('Retirar dinero'), 'Tarjeta "Retirar dinero" del Inicio');
    const nodos = await RetiroPage.leerNodos(this.driver);
    assert.equal(nodos.some(RetiroPage.porTexto('¿Cuánto quieres transferir?')), false, 'El modal de retiro sigue abierto');
});


// ─── Cuenta de destino ────────────────────────────────────────────────────────

When('toca cambiar la cuenta de destino', async function () {
    await RetiroPage.tocarCambiarCuenta(this.driver);
});


Then('ve sus cuentas registradas y la opción de agregar otra cuenta', async function () {
    assert.ok(await RetiroPage.veOpcionAgregarCuenta(this.driver), 'No se ve "+ Agregar otra cuenta"');
});


When('abre la lista de bancos para agregar una cuenta', async function () {
    await RetiroPage.abrirListaDeBancos(this.driver);
});


Then('ve los bancos disponibles:', async function (tabla) {
    const esperados = tabla.raw().map(([banco]) => banco);
    const mostrados = await RetiroPage.leerBancos(this.driver);
    console.log(`Bancos mostrados: ${mostrados.join(', ')}`);
    assert.deepEqual(mostrados, esperados);
});
