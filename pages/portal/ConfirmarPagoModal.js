// Page Object del modal "Confirmar Pago" del portal (contexto WEB).
const WebBase = require('../base/WebBase');
const { modal: sel } = require('./portal.selectores');

class ConfirmarPagoModal extends WebBase {

    async esperarApertura(driver) {
        await this.esperarElementoWeb(driver, sel.contenedor, 'Modal Confirmar Pago');
        console.log('Se abrió el modal Confirmar Pago.');
    }


    // Devuelve el monto mostrado como número: "$ 1.000" -> 1000.
    async obtenerMonto(driver) {
        const monto = await this.esperarElementoWeb(driver, sel.monto, 'Monto del modal Confirmar Pago');
        const texto = await monto.getText();
        return { texto, valor: Number(texto.replace(/\D/g, '')) };
    }


    // Elige el método de pago: "PSE" o "NEQUI".
    async seleccionarMetodoPago(driver, metodo = 'PSE') {
        await this.clickElementoWeb(driver, sel.metodoPago(metodo), `el método de pago ${metodo}`);
    }


    // Selecciona el banco de PSE por su texto visible exacto (ej. "BANCOLOMBIA QA").
    async seleccionarBancoPSE(driver, banco) {
        const lista = await this.esperarElementoWeb(driver, sel.listaBancosPSE, 'Lista de bancos PSE');

        // La lista se llena desde el servidor: esperamos a que tenga opciones.
        await driver.waitUntil(
            async () => (await lista.$$('option')).length > 1,
            { timeout: 15000, interval: 500, timeoutMsg: 'La lista de bancos PSE no cargó opciones' }
        );

        const opciones = await driver.execute(
            (select) => [...select.options].map((o) => o.text.trim()),
            lista
        );

        if (!opciones.includes(banco)) {
            console.log('Bancos disponibles:\n' + opciones.slice(1).join('\n'));
            throw new Error(`El banco "${banco}" no está en la lista de PSE`);
        }

        await lista.selectByVisibleText(banco);
        console.log(`Se seleccionó el banco: ${banco}`);
    }


    // Clic en el botón de confirmación ("Ir a PSE" con PSE) y devuelve la URL a la
    // que se redirige. El botón está deshabilitado hasta que el formulario es válido.
    async confirmarPago(driver) {
        const urlAntes = await driver.getUrl();
        await this.clickElementoWeb(driver, sel.botonConfirmar, 'confirmar pago', { habilitado: true });

        // Esperamos la redirección (no falla aquí si la URL no cambia; lo valida el paso).
        await driver.waitUntil(
            async () => (await driver.getUrl()) !== urlAntes,
            { timeout: 30000, interval: 1000 }
        ).catch(() => console.log('La URL no cambió después de confirmar el pago.'));

        const urlDespues = await driver.getUrl();
        console.log('URL después de confirmar el pago:', urlDespues);
        return urlDespues;
    }
}

module.exports = new ConfirmarPagoModal();
