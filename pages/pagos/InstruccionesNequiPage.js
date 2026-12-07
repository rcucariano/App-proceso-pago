// Page Object de la pantalla "¿Cómo completar tu pago?" (pago con Nequi en la app).
const NativoBase = require('../base/NativoBase');
const sel = require('./nequi.selectores');

class InstruccionesNequiPage extends NativoBase {

    // Formato de pesos colombianos que usa la app: 1000 -> "$1.000".
    formatearMonto(valor) {
        return '$' + String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }


    async esperarCarga(driver) {
        await this.esperarElemento(driver, sel.titulo, 'Instrucciones de pago Nequi', 30000);
        console.log('Se abrió la pantalla de instrucciones de Nequi.');
    }


    // Verifica monto, servicio, beneficiario e instrucciones. Si algo no está,
    // esperarElemento imprime la pantalla y falla con el nombre del dato.
    async validarDatosDelPago(driver, valor) {
        const monto = this.formatearMonto(valor);
        await this.esperarElemento(driver, sel.monto(monto), `Monto a pagar ${monto}`);
        await this.esperarElemento(driver, sel.servicio, 'Servicio Nequi');
        await this.esperarElemento(driver, sel.beneficiario, 'Beneficiario Alo Credit');
        await this.esperarElemento(driver, sel.instrucciones, 'Instrucciones para pagar en Nequi');
        console.log(`Instrucciones de Nequi correctas: monto ${monto}, beneficiario Alo Credit.`);
    }


    async clickRegresarAlInicio(driver) {
        await this.clickElemento(driver, sel.botonRegresarInicio, 'Regresar al inicio');
    }
}

module.exports = new InstruccionesNequiPage();
