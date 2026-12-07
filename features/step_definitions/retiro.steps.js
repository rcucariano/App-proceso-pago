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


Then('el monto preseleccionado es igual al disponible del cupo', async function () {
    const tienes = await RetiroPage.leerTienesDisponible(this.driver);
    console.log(`Tienes Disponible: ${tienes.texto} · opción de monto: ${this.disponible.texto}`);
    assert.equal(this.disponible.valor, tienes.valor,
        `El monto de la opción (${this.disponible.texto}) no es el disponible del cupo (${tienes.texto})`);
    assert.ok(await RetiroPage.veOpcionDeMonto(this.driver, tienes.texto),
        `No se ve la opción de retirar ${tienes.texto}`);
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


When('agrega la cuenta {string} con el número {string}', async function (banco, numero) {
    await RetiroPage.agregarCuenta(this.driver, banco, numero);
});


// El celular se muestra en grupos: "3657288379" -> "Cel: 365 728 8379".
Then('la cuenta de destino es {string} con el celular {string}', async function (cuenta, numero) {
    const destino = await RetiroPage.leerCuentaDestino(this.driver);
    const celular = String(numero).replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
    assert.equal(destino.cuenta, `Tu cuenta ${cuenta}`);
    assert.equal(destino.celular, `Cel: ${celular}`);
});


// ─── Envío real ───────────────────────────────────────────────────────────────

When('envía el retiro', async function () {
    await RetiroPage.enviarRetiro(this.driver);
});


Then('el retiro es rechazado con el mensaje {string}', async function (textoEsperado) {
    const rechazo = await RetiroPage.esperarRechazo(this.driver);
    console.log(`Respuesta: ${rechazo.titulo} — ${rechazo.mensaje}`);
    assert.ok(rechazo.mensaje.includes(textoEsperado),
        `El mensaje de rechazo no contiene "${textoEsperado}": "${rechazo.mensaje}"`);
});


Then('al cerrar el aviso el disponible para retirar no cambia', async function () {
    await RetiroPage.cerrarRechazo(this.driver);
    const nodos = await RetiroPage.leerNodos(this.driver);
    assert.equal(nodos.some(RetiroPage.porTexto('Hubo un problema')), false, 'El aviso de rechazo sigue abierto');
    const ahora = await RetiroPage.leerDisponible(this.driver);
    assert.equal(ahora.valor, this.disponible.valor,
        `El disponible cambió tras el rechazo: antes ${this.disponible.texto}, ahora ${ahora.texto}`);
});


When('toca dos veces seguidas el botón para enviar el retiro', async function () {
    const ms = await RetiroPage.enviarRetiroConDobleToque(this.driver);
    assert.ok(ms < 2000, `Los dos toques tardaron ${ms} ms (deben ser < 2 s)`);
    this.observacionEnvios = await RetiroPage.observarEnvios(this.driver);
});


// Lo que se puede ver en la app: un solo "Enviando a tu ..." y un solo resultado.
// (Que el backend registre una sola orden se valida en las pruebas de API.)
Then('la app procesa un solo envío del retiro', async function () {
    const { envios, esperaReintento, rechazado } = this.observacionEnvios;
    console.log(`Envíos mostrados: ${envios} · resultado: ${rechazado ? 'rechazo' : 'sin resultado'}` +
        (esperaReintento ? ' · se mostró "Espera un momento..."' : ''));
    assert.ok(rechazado, 'No apareció el resultado del retiro');
    assert.equal(envios, 1, `La app mostró ${envios} envíos (pantallas "Enviando a tu ...")`);
});
