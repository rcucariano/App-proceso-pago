// Page Object de la pantalla de inicio de sesión de la app.
const NativoBase = require('../base/NativoBase');
const sel = require('./login.selectores');

class LoginPage extends NativoBase {

    // La app puede tardar en abrir: esperamos el campo de documento.
    async esperarPantallaLogin(driver) {
        const campoDocumento = await driver.$(`android=${sel.camposTexto}`);
        await campoDocumento.waitForDisplayed({
            timeout: 30000,
            timeoutMsg: 'La app no mostró la pantalla de inicio de sesión'
        });
    }


    async ingresarDocumento(driver, documento) {
        const campos = await this.esperarCampos(driver, sel.indiceCampoDocumento + 1, 10000);
        const campoDocumento = campos[sel.indiceCampoDocumento];

        await campoDocumento.waitForDisplayed({ timeout: 10000 });

        // Se escribe tecla por tecla, como una persona: con setValue el texto
        // queda en el campo, pero la app no lo toma como escritura y no valida
        // la cédula (no aparece la contraseña y "Siguiente" no se habilita).
        await campoDocumento.click();
        await campoDocumento.clearValue();
        for (const caracter of String(documento)) {
            await driver.keys([caracter]);
            await driver.pause(150);
        }
    }


    async ingresarContrasena(driver, contrasena) {
        if (typeof contrasena !== 'string' || contrasena.length === 0) {
            throw new Error('La variable CONTRASENA_PRUEBA no está definida o está vacía');
        }

        // El campo de contraseña aparece después de escribir el documento. Si en
        // unos segundos no aparece, se toca "Siguiente" para avanzar.
        await this.avanzarConSiguienteSiHaceFalta(driver);
        // La validación de la cédula en PRE puede tardar 15 s o más.
        const campos = await this.esperarCampos(driver, sel.indiceCampoContrasena + 1, 45000);
        const campoContrasena = campos[sel.indiceCampoContrasena];

        await campoContrasena.waitForDisplayed({ timeout: 10000 });
        await campoContrasena.setValue(contrasena);
    }


    async clickBotonEntrar(driver) {
        // El teclado puede tapar el botón.
        await this.ocultarTeclado(driver);

        const botonEntrar = await driver.$(`android=${sel.botonEntrar}`);
        await botonEntrar.waitForDisplayed({
            timeout: 20000,
            timeoutMsg: 'No apareció el botón Entrar'
        });
        await driver.waitUntil(
            async () => await botonEntrar.isEnabled(),
            { timeout: 15000, interval: 500, timeoutMsg: 'El botón Entrar no quedó habilitado' }
        );

        await botonEntrar.click();
        await driver.pause(1500);
    }


    // Cambia el país del login ("colombia", "peru") y verifica que el tipo de
    // documento cambió (CC → DNI). Si ya está en ese país, no hace nada.
    async seleccionarPais(driver, pais) {
        const datosPais = sel.paises[String(pais).toLowerCase()];
        if (!datosPais) {
            throw new Error(`País "${pais}" no configurado. Disponibles: ${Object.keys(sel.paises).join(', ')}`);
        }

        const nodos = await this.leerNodos(driver);
        if (nodos.some(this.porTexto(datosPais.nombre))) {
            console.log(`El login ya está en ${datosPais.nombre}.`);
            return;
        }

        await this.tocarNodo(driver, this.porTexto(sel.botonCambiarPais), 'Cambiar país');
        await this.esperarNodo(driver, this.porTexto(sel.tituloSeleccionPais), 'Hoja "Selecciona tu país"');
        await this.tocarNodo(driver, this.porTexto(datosPais.nombre), `país ${datosPais.nombre}`);

        // Al elegir el país, el tipo de documento cambia solo (ej. DNI en Perú).
        await this.esperarNodo(driver, this.porTexto(datosPais.tipoDocumento), `Tipo de documento ${datosPais.tipoDocumento}`);
        console.log(`País del login: ${datosPais.nombre} (documento ${datosPais.tipoDocumento}).`);
    }


    // Flujo completo de inicio de sesión. `pais` por defecto es Colombia (con el
    // que abre la app); para otro país se cambia antes de escribir el documento.
    async iniciarSesion(driver, documento, contrasena, pais = 'colombia') {
        await this.esperarPantallaLogin(driver);
        if (String(pais).toLowerCase() !== 'colombia') {
            await this.seleccionarPais(driver, pais);
        }
        await this.ingresarDocumento(driver, documento);
        await this.ingresarContrasena(driver, contrasena);
        await this.clickBotonEntrar(driver);

        // Después de entrar puede aparecer un aviso a pantalla completa con "X":
        // esperamos a que cargue el inicio o el aviso, y lo cerramos si está.
        await this.cerrarAvisosEmergentes(driver, { espera: 40000 });
    }


    // Versión que muestra el Inicio (ej. "v4.5.36-pre") y paquete de la app abierta.
    async leerVersionApp(driver) {
        const nodo = await this.esperarNodo(driver, (n) => sel.patronVersion.test(n.texto), 'Versión de la app en el Inicio');
        return {
            version: nodo.texto.match(sel.patronVersion)[0],
            paquete: await driver.getCurrentPackage()
        };
    }


    // Si el login falló, el indicador de la pantalla principal nunca aparece.
    // Además se verifica que ya no se ve el formulario (botón Entrar).
    async esperarSesionIniciada(driver) {
        // El aviso emergente puede tapar el inicio: se cierra mientras esperamos.
        await driver.waitUntil(async () => {
            await this.cerrarAvisosEmergentes(driver);
            return (await this.buscarVisible(driver, sel.indicadorSesionIniciada)) !== null;
        }, { timeout: 60000, interval: 1000 }).catch(() => {});

        await this.esperarElemento(
            driver,
            sel.indicadorSesionIniciada,
            'Pagar (pantalla principal)',
            60000
        );

        if (await this.buscarVisible(driver, sel.botonEntrar)) {
            throw new Error('Sigue visible el botón Entrar: la sesión no se inició');
        }
    }


    async avanzarConSiguienteSiHaceFalta(driver) {
        const yaHayContrasena = await driver.waitUntil(
            async () => (await driver.$$(`android=${sel.camposTexto}`)).length > sel.indiceCampoContrasena,
            { timeout: 5000, interval: 500 }
        ).catch(() => false);
        if (yaHayContrasena) return;

        const siguiente = await this.buscarVisible(driver, sel.botonSiguiente);
        if (siguiente) {
            try {
                await this.ocultarTeclado(driver);
                await siguiente.click();
                console.log('La contraseña no apareció sola: se hizo clic en Siguiente.');
            } catch (error) {
                // La validación terminó justo antes del clic y el botón ya no
                // está: la pantalla avanzó sola, seguimos.
            }
        }
    }


    // Espera hasta que haya al menos `cantidad` campos de texto y los devuelve.
    async esperarCampos(driver, cantidad, timeout) {
        let campos = [];
        await driver.waitUntil(
            async () => {
                campos = await driver.$$(`android=${sel.camposTexto}`);
                return campos.length >= cantidad;
            },
            { timeout, interval: 1000, timeoutMsg: `No aparecieron ${cantidad} campos de texto en el login` }
        );
        return campos;
    }
}

module.exports = new LoginPage();
