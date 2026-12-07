// Page Object del flujo de pago dentro de la app (pantalla principal → Pagar).
const NativoBase = require('../base/NativoBase');
const sel = require('./pago.selectores');

class PagoAppPage extends NativoBase {

    // Pestaña "Pagar" de la barra inferior: abre los métodos de pago.
    async abrirPestanaPagar(driver) {
        // Mientras esperamos la pestaña (el inicio puede tardar en cargar), se
        // revisa en cada vuelta si apareció el aviso emergente con "Cerrar": puede
        // salir unos segundos DESPUÉS de que el inicio ya cargó.
        await driver.waitUntil(async () => {
            await this.cerrarAvisosEmergentes(driver);
            return (await this.buscarVisible(driver, sel.pestanaPagar)) !== null;
        }, { timeout: 40000, interval: 1000 }).catch(() => {
            // Si no aparece, clickElemento imprime el diagnóstico y falla.
        });

        // Margen por si el aviso aparece justo ahora.
        await driver.pause(1500);
        await this.cerrarAvisosEmergentes(driver);

        await this.clickElemento(driver, sel.pestanaPagar, 'pestaña Pagar', 15000);
    }


    // Botón "Pagar" de la pantalla de pagos: confirma el pago.
    async confirmarPago(driver) {
        await this.clickElemento(driver, sel.botonPagar, 'Pagar');
    }


    // Selecciona el método de pago ("PSE", "Nequi"...); esto despliega sus opciones.
    async seleccionarMetodoPago(driver, metodo) {
        const fila = await driver.$(sel.filaMetodo(metodo));

        try {
            await fila.waitForDisplayed({ timeout: 15000 });
        } catch (error) {
            await this.imprimirTextosPantalla(driver, `NO SE ENCONTRÓ EL MÉTODO: ${metodo}`);
            throw new Error(`No apareció el método de pago "${metodo}"`);
        }

        await this.esperarQueSeDetenga(driver, fila);
        await this.desplazarSobreBarraInferior(driver, fila);
        await fila.click();
        console.log(`Se seleccionó el método de pago ${metodo}.`);
    }


    // Dentro del método, entra a "Más opciones" (en lugar de "Pago mínimo").
    async clickMasOpciones(driver) {
        await this.clickElemento(driver, sel.masOpciones, 'Más opciones');
    }


    async clickOtroValor(driver) {
        await this.clickElemento(driver, sel.otroValor, 'Otro valor');
    }


    // Escribe el valor a pagar en el campo que aparece tras marcar "Otro valor".
    async ingresarValorPago(driver, valor) {
        const campoValor = await this.esperarElemento(driver, sel.campoValor, 'Campo de valor a pagar');

        await this.desplazarSobreBarraInferior(driver, campoValor);
        await campoValor.click();
        await campoValor.clearValue();
        await campoValor.setValue(String(valor));
        console.log(`Se ingresó el valor de pago: ${valor}`);

        // Cerramos el teclado para que no tape el siguiente botón.
        await this.ocultarTeclado(driver);
    }


    // Flujo completo: Pagar → método → Más opciones → Otro valor → valor → Pagar.
    // Al confirmar, la app abre el portal de pagos en Chrome.
    async pagarOtroValor(driver, metodo, valor) {
        await this.abrirPestanaPagar(driver);
        await this.seleccionarMetodoPago(driver, metodo);
        await this.clickMasOpciones(driver);
        await this.clickOtroValor(driver);
        await this.ingresarValorPago(driver, valor);
        await this.confirmarPago(driver);
    }


    // Paga con una opción de monto del método ("Pago mínimo" o "Pago total").
    // Devuelve el monto que la app mostraba para esa opción (ej. "$507.953").
    async pagarConOpcion(driver, metodo, opcion) {
        await this.abrirPestanaPagar(driver);
        await this.seleccionarMetodoPago(driver, metodo);

        // "Pago mínimo" está a la vista; las demás están en "Más opciones".
        if (!(await this.buscarVisible(driver, sel.opcionMonto(opcion)))) {
            await this.clickMasOpciones(driver);
        }

        const montoElem = await driver.$(sel.montoDeOpcion(opcion));
        const monto = (await montoElem.getText()).trim();
        if (!/^\$[\d.]+$/.test(monto)) {
            throw new Error(`No se pudo leer el monto de "${opcion}" (se leyó "${monto}")`);
        }

        await this.clickElemento(driver, sel.opcionMonto(opcion), opcion);
        console.log(`Monto de "${opcion}": ${monto}`);
        await this.confirmarPago(driver);
        return monto;
    }


    // Mensaje de validación del monto (o null si no aparece en `timeout`).
    async obtenerMensajeMontoMayorAlTotal(driver, timeout = 10000) {
        try {
            const mensaje = await this.esperarElemento(driver, sel.mensajeMontoMayorAlTotal, 'Mensaje de monto mayor al total', timeout);
            return await mensaje.getText();
        } catch (error) {
            return null;
        }
    }


    // true si seguimos en la pantalla de pagos con Nequi desplegado.
    async sigueEnPantallaDePagos(driver) {
        return (await this.buscarVisible(driver, sel.descripcionNequi)) !== null;
    }
}

module.exports = new PagoAppPage();
