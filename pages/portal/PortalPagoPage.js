// Page Object de la pantalla de pago del portal (/payments): "¿Cómo deseas pagar?".
// Después de Consultar Deuda, Chrome ya no expone el contenido a UiAutomator2,
// así que esta pantalla se maneja en contexto WEB.
const WebBase = require('../base/WebBase');
const { dominioPortal } = require('../../config/ambientes');
const { pago: sel } = require('./portal.selectores');

class PortalPagoPage extends WebBase {

    // Pasa al contexto web, en la pestaña del portal.
    async activarContextoWeb(driver) {
        await this.cambiarAContextoWeb(driver, dominioPortal);
    }


    // true si la URL sigue siendo la pantalla de pago del portal.
    esUrlDePagos(url) {
        return url.includes(`${dominioPortal}/payments`);
    }


    async clickOtroValor(driver) {
        await this.clickElementoWeb(driver, sel.opcionOtroValor, 'Otro valor (portal)', {
            timeout: 30000 // La consulta de la deuda puede tardar en responder.
        });
    }


    async ingresarValorPago(driver, valor) {
        const campo = await this.esperarElementoWeb(driver, sel.campoOtroValor, 'Campo de valor a pagar');

        await campo.click();
        await campo.clearValue();
        await campo.setValue(String(valor));
        console.log(`Se ingresó el valor de pago en el portal: ${valor}`);
    }


    // El botón Pagar puede habilitarse solo después de escribir el valor.
    async clickBotonPagar(driver) {
        await this.clickElementoWeb(driver, sel.botonPagar, 'Pagar (portal)', { habilitado: true });
    }
}

module.exports = new PortalPagoPage();
