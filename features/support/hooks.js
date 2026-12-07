// Hooks: lo que pasa antes y después de cada escenario.
const { BeforeAll, Before, After, Status } = require('@cucumber/cucumber');
const { seleccionarCliente, validarConfiguracionClientes, enmascarar } = require('../../data/clientes');
const { crearDriver } = require('./driver');
const ambiente = require('../../config/ambientes');
const WebBase = require('../../pages/base/WebBase');

const contextoWeb = new WebBase();

// Antes de todo: si no hay de dónde sacar cédula y contraseña, no tiene sentido arrancar.
BeforeAll(function () {
    const origen = validarConfiguracionClientes();
    console.log(`Ambiente: ${ambiente.nombre} (${ambiente.appPackage}) · Clientes: ${origen}`);
});


// Antes de cada escenario: elegimos el cliente según su perfil (PERFIL_CLIENTE o
// etiquetas @cliente-...) y abrimos la app con una sesión nueva de Appium.
Before(async function ({ pickle }) {
    this.datos = seleccionarCliente(pickle.tags.map((t) => t.name));

    // Solo el documento enmascarado: la contraseña nunca va a consola ni al reporte.
    const resumen = `Cliente: ${enmascarar(this.datos.documento)} (${this.datos.origen}` +
        (this.datos.perfiles.length ? `; perfiles: ${this.datos.perfiles.join(', ')}` : '') + ')';
    console.log(`\n${resumen}`);
    this.attach(resumen, 'text/plain');

    this.driver = await crearDriver();
});


// Después de cada escenario: si falló, adjuntamos evidencia al reporte;
// luego cerramos la sesión.
After(async function ({ result }) {
    if (!this.driver) return;

    if (result && result.status === Status.FAILED) {
        try {
            const captura = await this.driver.takeScreenshot();
            this.attach(Buffer.from(captura, 'base64'), 'image/png');
        } catch (error) {
            this.attach(`No se pudo tomar la captura: ${error.message}`, 'text/plain');
        }

        try {
            if (this.enContextoWeb) {
                const texto = await this.driver.execute(() => document.body.innerText);
                this.attach(`URL: ${await this.driver.getUrl()}\n\n${texto}`, 'text/plain');
            } else {
                this.attach(await this.driver.getPageSource(), 'text/plain');
            }
        } catch (error) {
            // La evidencia es opcional; no tapamos el error original.
        }
    }

    if (this.enContextoWeb) {
        await contextoWeb.volverAContextoNativo(this.driver);
    }

    // MANTENER_SESION=1 deja la app abierta para revisar la pantalla a mano.
    if (process.env.MANTENER_SESION !== '1') {
        await this.driver.deleteSession();
    }
});
