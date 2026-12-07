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


    // true si la pantalla de instrucciones está a la vista (sin esperar).
    async estaVisible(driver) {
        return (await this.buscarVisible(driver, sel.titulo)) !== null;
    }


    // Fila del monto: "Monto a pagar", "Saldo restante" y el monto exacto.
    // `monto` puede ser un número (1000) o el texto ya formateado ("$507.953").
    async validarMonto(driver, monto) {
        const texto = typeof monto === 'number' ? this.formatearMonto(monto) : monto;
        await this.esperarElemento(driver, sel.etiquetaMonto, 'Etiqueta "Monto a pagar"');
        await this.esperarElemento(driver, sel.etiquetaSaldoRestante, 'Etiqueta "Saldo restante"');
        await this.esperarElemento(driver, sel.monto(texto), `Monto a pagar ${texto}`);
        console.log(`Monto a pagar correcto: ${texto}`);
    }


    // Servicio Nequi con su logo y beneficiario.
    async validarServicioYBeneficiario(driver) {
        await this.esperarElemento(driver, sel.servicio, 'Servicio Nequi');
        await this.esperarElemento(driver, sel.logoNequi, 'Logo de Nequi');
        await this.esperarElemento(driver, sel.beneficiario, 'Beneficiario Alo Credit');
    }


    async validarAvisoDemora(driver) {
        await this.esperarElemento(driver, sel.iconoReloj, 'Ícono de reloj');
        await this.esperarElemento(driver, sel.avisoDemora, 'Aviso "pueden tardar hasta 10 minutos"');
        await this.esperarElemento(driver, sel.avisoConexion, 'Aviso "conexión a internet"');
    }


    // Los tres pasos, con su texto exacto y en orden de arriba a abajo.
    async validarPasos(driver) {
        await this.esperarElemento(driver, sel.tituloInstrucciones, 'Título "Instrucciones:"');

        let yAnterior = -1;
        for (const [i, texto] of sel.pasos.entries()) {
            const paso = await this.esperarElemento(driver, sel.paso(texto), `Paso ${i + 1}`);
            const { y1 } = this.leerBounds(await paso.getAttribute('bounds'));
            if (y1 <= yAnterior) {
                throw new Error(`El paso ${i + 1} no está debajo del paso ${i}`);
            }
            yAnterior = y1;
        }
        console.log('Los tres pasos de Nequi están completos y en orden.');
    }


    async validarSinMensajesDeError(driver) {
        const error = await this.buscarVisible(driver, sel.textoDeError);
        if (error) {
            throw new Error(`Se muestra un mensaje de error: "${await error.getText()}"`);
        }
    }


    async clickRegresarAlInicio(driver) {
        await this.clickElemento(driver, sel.botonRegresarInicio, 'Regresar al inicio');
    }
}

module.exports = new InstruccionesNequiPage();
