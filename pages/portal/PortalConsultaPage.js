// Page Object de la consulta de deuda del portal de pagos.
// Esta pantalla se maneja en contexto NATIVO: UiAutomator2 lee el árbol de
// accesibilidad de Chrome, sin necesidad de chromedriver.
const NativoBase = require('../base/NativoBase');
const { consulta: sel } = require('./portal.selectores');

class PortalConsultaPage extends NativoBase {

    // Espera a que el portal termine de cargar (el botón Consultar Deuda es visible).
    async esperarCarga(driver) {
        console.log('Paquete actual:', await driver.getCurrentPackage());

        await this.esperarElemento(
            driver,
            sel.botonConsultarDeuda,
            'Portal de pagos (Consultar Deuda)',
            60000 // El navegador puede tardar en abrir y cargar la página.
        );

        console.log('El portal de pagos cargó.');
    }


    // Abre el desplegable "Tipo de Documento" y elige la opción indicada.
    // Acepta el código ("CC") o el nombre ("Cédula de Ciudadanía").
    async seleccionarTipoDocumento(driver, tipoDocumento) {
        const desplegable = await this.buscarVisible(driver, sel.desplegableTipoDocumento)
            || await this.esperarElemento(driver, sel.tipoDocumentoPorDefecto, 'Tipo de Documento');

        await desplegable.click();

        // Al abrirlo, Chrome muestra la lista de opciones como diálogo nativo.
        await this.clickElemento(
            driver,
            sel.opcionTipoDocumento(tipoDocumento),
            `la opción "${tipoDocumento}"`
        );
    }


    async ingresarDocumento(driver, documento) {
        // Damos tiempo a que se cierre la lista de tipos de documento.
        await driver.pause(1000);

        const campo = await this.obtenerCampoDocumento(driver);
        await this.escribirEnCampo(driver, campo, documento);
        console.log('Se ingresó el número de documento en el portal.');
    }


    async clickConsultarDeuda(driver) {
        await this.clickElemento(driver, sel.botonConsultarDeuda, 'Consultar Deuda');
    }


    // Busca el campo "Número de Documento" sin confundirlo con la barra de
    // direcciones de Chrome (que también es un EditText).
    async obtenerCampoDocumento(driver) {
        let campo = null;

        await driver.waitUntil(
            async () => {
                campo = await this.buscarCampoEditable(driver)
                    || await this.buscarCampoDebajoDeEtiqueta(driver, sel.etiquetaDocumento, {
                        nombre: 'Número de Documento',
                        textoExcluido: sel.textosQueNoSonCampos
                    });
                return campo !== null;
            },
            { timeout: 15000, interval: 1000 }
        ).catch(async () => {
            await this.imprimirNodos(driver, 'NO SE ENCONTRÓ: Número de Documento');
            throw new Error('No apareció el campo "Número de Documento"');
        });

        return campo;
    }


    // El campo expuesto como id HTML o como EditText (excluyendo la barra de Chrome).
    async buscarCampoEditable(driver) {
        const porId = await this.buscarVisible(driver, sel.campoDocumentoPorId);
        if (porId) return porId;

        for (const candidato of await driver.$$(`android=${sel.camposTexto}`)) {
            try {
                const id = (await candidato.getAttribute('resource-id')) || '';
                if (!id.includes(sel.idBarraDireccionChrome) && await candidato.isDisplayed()) {
                    return candidato;
                }
            } catch (error) {
                // La página se está redibujando; reintentamos.
            }
        }
        return null;
    }
}

module.exports = new PortalConsultaPage();
