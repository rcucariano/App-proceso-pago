// Pasos del inicio de sesión en la app  →  features/login/login.feature
// (también se usan en Antecedentes de las features de pagos y portal).
const assert = require('node:assert/strict');
const { Given, Then } = require('@cucumber/cucumber');
const ambiente = require('../../config/ambientes');
const LoginPage = require('../../pages/login/LoginPage');

Given('que el cliente inició sesión en la app con su documento y contraseña', async function () {
    // El país sale del cliente elegido (data/clientes.js): Colombia por defecto.
    await LoginPage.iniciarSesion(this.driver, this.datos.documento, this.datos.contrasena, this.datos.pais);
});


Then('ve la pantalla principal con la opción Pagar', async function () {
    await LoginPage.esperarSesionIniciada(this.driver);
});


// Protección: que no se esté probando en la app de otro ambiente (ej. producción).
Then('la app abierta corresponde al ambiente de pruebas configurado', async function () {
    const { version, paquete } = await LoginPage.leerVersionApp(this.driver);
    console.log(`App: ${paquete} ${version} (ambiente ${ambiente.nombre})`);
    assert.equal(paquete, ambiente.appPackage, 'La app abierta no es la del ambiente configurado');
    if (ambiente.sufijoVersion) {
        assert.ok(version.endsWith(ambiente.sufijoVersion),
            `La versión "${version}" no termina en "${ambiente.sufijoVersion}"`);
    }
});
