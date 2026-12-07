// Page Object del flujo de pago dentro de la app (pantalla principal → Pagar).
const NativoBase = require('../base/NativoBase');
const sel = require('./pago.selectores');

class PagoAppPage extends NativoBase {

    // Botón Pagar: abre las opciones de pago y, al final, confirma el pago.
    async clickBotonPagar(driver) {
        // Después del login el inicio puede tardar en cargar.
        await this.clickElemento(driver, sel.botonPagar, 'Pagar', 40000);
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
        await this.clickBotonPagar(driver);
        await this.seleccionarMetodoPago(driver, metodo);
        await this.clickMasOpciones(driver);
        await this.clickOtroValor(driver);
        await this.ingresarValorPago(driver, valor);
        await this.clickBotonPagar(driver);
    }
}

module.exports = new PagoAppPage();
