// Pasos del inicio de sesión en la app  →  features/login/login.feature
// (también se usan en Antecedentes de las features de pagos y portal).
const { Given, Then } = require('@cucumber/cucumber');
const LoginPage = require('../../pages/login/LoginPage');

Given('que el cliente inició sesión en la app con su documento y contraseña', async function () {
    // El país sale del cliente elegido (data/clientes.js): Colombia por defecto.
    await LoginPage.iniciarSesion(this.driver, this.datos.documento, this.datos.contrasena, this.datos.pais);
});


Then('ve la pantalla principal con la opción Pagar', async function () {
    await LoginPage.esperarSesionIniciada(this.driver);
});
