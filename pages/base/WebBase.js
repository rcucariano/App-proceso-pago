// Utilidades comunes para pantallas WEB dentro de Chrome (contexto WEBVIEW_chrome).
//
// Cuando Chrome deja de exponer el contenido a UiAutomator2 (solo se ve un
// contenedor "Vista web"), se cambia al contexto web y se usan selectores CSS
// sobre el HTML real. Requiere iniciar Appium con:
//   appium --allow-insecure uiautomator2:chromedriver_autodownload
class WebBase {

    // Cambia al contexto web de Chrome y a la pestaña cuya URL contiene `fragmentoUrl`.
    async cambiarAContextoWeb(driver, fragmentoUrl) {
        let contextoWeb = null;

        await driver.waitUntil(
            async () => {
                const contextos = await driver.getContexts();
                contextoWeb = contextos
                    .map((c) => (typeof c === 'string' ? c : c.id))
                    .find((c) => c.includes('WEBVIEW_chrome') || c.includes('CHROMIUM'));
                return Boolean(contextoWeb);
            },
            { timeout: 30000, interval: 1000, timeoutMsg: 'No apareció el contexto web de Chrome' }
        );

        await driver.switchContext(contextoWeb);

        // Chrome puede tener varias pestañas abiertas: nos quedamos con la indicada.
        for (const ventana of await driver.getWindowHandles()) {
            await driver.switchToWindow(ventana);
            if ((await driver.getUrl()).includes(fragmentoUrl)) {
                break;
            }
        }

        console.log(`Contexto web activo (${contextoWeb}). URL: ${await driver.getUrl()}`);
    }


    async volverAContextoNativo(driver) {
        try {
            await driver.switchContext('NATIVE_APP');
        } catch (error) {
            // Si la sesión ya se cerró no hay nada que hacer.
        }
    }


    // Espera a que alguna coincidencia del selector CSS esté visible (y habilitada
    // si se pide); si no aparece, imprime la página para diagnosticar.
    async esperarElementoWeb(driver, selector, nombre, { timeout = 15000, habilitado = false } = {}) {
        let elemento = null;

        try {
            await driver.waitUntil(
                async () => {
                    for (const candidato of await driver.$$(selector)) {
                        if (await candidato.isDisplayed()
                            && (!habilitado || await candidato.isEnabled())) {
                            elemento = candidato;
                            return true;
                        }
                    }
                    return false;
                },
                { timeout, interval: 500 }
            );
        } catch (error) {
            await this.imprimirPaginaWeb(driver, `NO SE ENCONTRÓ: ${nombre}`);
            throw new Error(`No apareció el elemento "${nombre}" en la página web`);
        }

        await elemento.scrollIntoView({ block: 'center' });
        return elemento;
    }


    // Espera el elemento web y le hace clic.
    async clickElementoWeb(driver, selector, nombre, opciones) {
        const elemento = await this.esperarElementoWeb(driver, selector, nombre, opciones);
        await elemento.click();
        console.log(`Se hizo clic en ${nombre}.`);
        return elemento;
    }


    // Diagnóstico: texto visible y controles del formulario.
    async imprimirPaginaWeb(driver, titulo) {
        const info = await driver.execute(() => ({
            texto: document.body.innerText,
            controles: [...document.querySelectorAll('input, select, button, label')].map((e) =>
                `${e.tagName} id="${e.id}" name="${e.name || ''}" type="${e.type || ''}" `
                + `texto="${(e.innerText || e.value || e.placeholder || '').trim().slice(0, 50)}"`)
        }));

        console.log(`========== ${titulo} ==========`);
        console.log(info.texto);
        console.log('--- Controles ---');
        console.log(info.controles.join('\n'));
        console.log('='.repeat(titulo.length + 22));
    }
}

module.exports = WebBase;
