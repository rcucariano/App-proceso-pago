// Page Object del flujo de pago dentro de la app (pantalla principal → Pagar).
const NativoBase = require('../base/NativoBase');
const sel = require('./pago.selectores');

class PagoAppPage extends NativoBase {

    // Botón Pagar: abre las opciones de pago y, al final, confirma el pago.
    async clickBotonPagar(driver) {
        // Después del login el inicio puede tardar en cargar.
        await this.clickElemento(driver, sel.botonPagar, 'Pagar', 40000);
    }


    // Selecciona PSE entre los métodos de pago; esto despliega sus opciones.
    async seleccionarPSE(driver) {
        let opcionPSE;
        const porDescripcion = await driver.$(`android=${sel.opcionPSEDescripcion}`);

        try {
            opcionPSE = await this.esperarElemento(driver, sel.opcionPSETexto, 'PSE');
        } catch (error) {
            if (!(await porDescripcion.isDisplayed())) {
                throw error;
            }
            opcionPSE = porDescripcion;
        }

        await opcionPSE.click();
        console.log('Se seleccionó el método de pago PSE.');
    }


    // Dentro de PSE, entra a "Más opciones" (en lugar de "Pago mínimo").
    async clickMasOpciones(driver) {
        await this.clickElemento(driver, sel.masOpciones, 'Más opciones');
    }


    async clickOtroValor(driver) {
        await this.clickElemento(driver, sel.otroValor, 'Otro valor');
    }


    // Escribe el valor a pagar en el campo que aparece tras marcar "Otro valor".
    async ingresarValorPago(driver, valor) {
        const campoValor = await this.esperarElemento(driver, sel.campoValor, 'Campo de valor a pagar');

        await campoValor.click();
        await campoValor.clearValue();
        await campoValor.setValue(String(valor));
        console.log(`Se ingresó el valor de pago: ${valor}`);

        // Cerramos el teclado para que no tape el siguiente botón.
        await this.ocultarTeclado(driver);
    }
}

module.exports = new PagoAppPage();
