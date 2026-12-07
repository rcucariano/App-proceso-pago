// Utilidades comunes para pantallas NATIVAS (contexto NATIVE_APP, UiAutomator2).
//
// Todas las páginas nativas heredan de esta clase. Aquí NO va nada propio de una
// pantalla: solo esperas, scroll, escritura y diagnóstico. Así, un cambio en una
// pantalla de la app nunca obliga a tocar las demás páginas.
//
// Los selectores que reciben estos métodos son de UiAutomator, por ejemplo:
//   'new UiSelector().text("Entrar")'
class NativoBase {

    // Devuelve la primera coincidencia visible del selector (o null si no hay).
    // Revisa TODAS las coincidencias: puede haber copias ocultas del mismo texto.
    async buscarVisible(driver, selector) {
        const candidatos = await driver.$$(`android=${selector}`);

        for (const candidato of candidatos) {
            try {
                if (await candidato.isDisplayed()) {
                    return candidato;
                }
            } catch (error) {
                // El elemento pudo desaparecer mientras la pantalla se redibujaba.
            }
        }

        return null;
    }


    // Espera a que alguna coincidencia del selector sea visible; si no, intenta
    // desplazarse hasta ella. Si falla, imprime la pantalla y las coincidencias.
    async esperarElemento(driver, selector, nombre, timeout = 15000) {
        let elemento = null;

        try {
            await driver.waitUntil(
                async () => {
                    elemento = await this.buscarVisible(driver, selector);
                    return elemento !== null;
                },
                { timeout, interval: 1000 }
            );
            return elemento;
        } catch (error) {
            // Puede estar debajo del borde de la pantalla: intentamos hacer scroll.
            try {
                await driver.$(
                    `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(${selector})`
                );
                elemento = await this.buscarVisible(driver, selector);
                if (elemento) {
                    return elemento;
                }
            } catch (errorScroll) {
                // No hay contenedor desplazable o no se encontró; seguimos al diagnóstico.
            }

            await this.imprimirTextosPantalla(driver, `NO SE ENCONTRÓ: ${nombre}`);
            await this.imprimirCandidatos(driver, selector, nombre);
            throw new Error(`No apareció el elemento "${nombre}"`);
        }
    }


    // Espera a que el elemento deje de moverse (animaciones al desplegar secciones).
    // Si se toca mientras se mueve, el toque cae en otro elemento: por ejemplo,
    // "Otro valor" pasa por encima de la pestaña Tarjeta mientras se despliega.
    async esperarQueSeDetenga(driver, elemento, timeout = 5000) {
        let anterior = null;
        try {
            await driver.waitUntil(async () => {
                const actual = await elemento.getAttribute('bounds');
                const quieto = actual === anterior;
                anterior = actual;
                return quieto;
            }, { timeout, interval: 400 });
        } catch (error) {
            // Si no se estabiliza a tiempo, intentamos el clic de todos modos.
        }
    }


    // Borde superior de la barra de navegación inferior (Inicio/Tarjeta/Pagar/...).
    // Si no hay barra, se usa el 85 % de la altura de la pantalla.
    async limiteInferiorUtil(driver) {
        const barra = await driver.$('//*[@text="Inicio"]/ancestor::*[@focusable="true"][1]');
        if (await barra.isExisting()) {
            const caja = this.leerBounds(await barra.getAttribute('bounds'));
            if (caja) return caja.y1;
        }
        const { height } = await driver.getWindowSize();
        return Math.floor(height * 0.85);
    }


    // Un elemento puede estar "visible" para Appium pero tapado por la barra
    // inferior: el clic caería en la barra (ej. en "Tarjeta"). Se desplaza el
    // contenido hacia arriba hasta que el elemento quede completo sobre la barra.
    async desplazarSobreBarraInferior(driver, elemento, intentos = 5) {
        const limite = await this.limiteInferiorUtil(driver);
        const { width } = await driver.getWindowSize();

        for (let i = 0; i < intentos; i++) {
            const caja = this.leerBounds(await elemento.getAttribute('bounds'));
            if (!caja || caja.y2 <= limite) return;

            await driver.execute('mobile: scrollGesture', {
                left: 0, top: Math.floor(limite * 0.3), width, height: Math.floor(limite * 0.6),
                direction: 'down', percent: 0.6
            });
            await this.esperarQueSeDetenga(driver, elemento);
        }
    }


    // Espera el elemento, lo deja quieto y a la vista, y le hace clic.
    async clickElemento(driver, selector, nombre, timeout) {
        const elemento = await this.esperarElemento(driver, selector, nombre, timeout);
        await this.esperarQueSeDetenga(driver, elemento);
        await this.desplazarSobreBarraInferior(driver, elemento);
        await elemento.click();
        console.log(`Se hizo clic en ${nombre}.`);
        return elemento;
    }


    // Cierra el teclado si está abierto (puede tapar botones).
    async ocultarTeclado(driver) {
        try {
            if (await driver.isKeyboardShown()) {
                await driver.hideKeyboard();
            }
        } catch (error) {
            // Algunos teclados no permiten ocultarse; no es crítico.
        }
    }


    // Toca el campo y escribe el valor. Al tocarlo, el input enfocado suele aparecer
    // como EditText; si no (vistas web leídas como nativas), se escribe con el teclado.
    async escribirEnCampo(driver, campo, valor) {
        await campo.click();

        const enfocado = await this.buscarVisible(
            driver,
            'new UiSelector().className("android.widget.EditText").focused(true)'
        );

        if (enfocado) {
            await enfocado.clearValue();
            await enfocado.setValue(String(valor));
        } else {
            await driver.keys(String(valor).split(''));
        }

        await this.ocultarTeclado(driver);
    }


    // Convierte "[x1,y1][x2,y2]" en { x1, y1, x2, y2 }.
    leerBounds(bounds) {
        const n = (bounds || '').match(/-?\d+/g);
        if (!n || n.length < 4) return null;
        const [x1, y1, x2, y2] = n.map(Number);
        return { x1, y1, x2, y2 };
    }


    // Cuando un campo no se expone como EditText, busca la etiqueta visible
    // (regex de UiSelector) y devuelve el elemento enfocable justo debajo de ella.
    // `textoExcluido` (RegExp) descarta nodos con ese texto, por ejemplo botones.
    async buscarCampoDebajoDeEtiqueta(driver, regexEtiqueta, { nombre = regexEtiqueta, textoExcluido = null } = {}) {
        const etiqueta = await this.buscarVisible(
            driver,
            `new UiSelector().textMatches("${regexEtiqueta}")`
        );
        if (!etiqueta) return null;

        const caja = this.leerBounds(await etiqueta.getAttribute('bounds'));
        if (!caja) return null;

        const candidatos = await driver.$$('android=new UiSelector().focusable(true)');
        let mejor = null;
        let mejorDistancia = Infinity;

        for (const candidato of candidatos) {
            try {
                const clase = (await candidato.getAttribute('class')) || '';
                const texto = (await candidato.getAttribute('text')) || '';
                if (clase.includes('Spinner') || clase.includes('Button')
                    || clase.includes('CheckBox')
                    || (textoExcluido && textoExcluido.test(texto))) {
                    continue;
                }

                const b = this.leerBounds(await candidato.getAttribute('bounds'));
                if (!b || b.y1 < caja.y1 + 1) continue; // Solo lo que está debajo.

                const distancia = b.y1 - caja.y2;
                if (distancia < mejorDistancia) {
                    mejorDistancia = distancia;
                    mejor = candidato;
                }
            } catch (error) {
                // Ignoramos nodos que desaparecen al redibujar.
            }
        }

        if (mejor) {
            console.log(`Campo ubicado debajo de la etiqueta "${nombre}".`);
        }
        return mejor;
    }


    // ─── Diagnóstico ──────────────────────────────────────────────────────────

    // Imprime los textos visibles de la pantalla (útil cuando un elemento no aparece).
    async imprimirTextosPantalla(driver, titulo = 'ELEMENTOS DE LA PANTALLA') {
        const xml = await driver.getPageSource();

        const textos = [...xml.matchAll(/\b(?:text|content-desc)="([^"]*)"/g)]
            .map(([, texto]) => texto.trim())
            .filter(Boolean);

        console.log(`========== ${titulo} ==========`);
        console.log([...new Set(textos)].join('\n'));
        console.log('='.repeat(titulo.length + 22));
    }


    // Imprime el estado de cada coincidencia del selector.
    async imprimirCandidatos(driver, selector, nombre) {
        const candidatos = await driver.$$(`android=${selector}`);
        console.log(`Coincidencias para "${nombre}": ${candidatos.length}`);

        // En WebdriverIO 10, $$ no devuelve un Array real: no tiene .entries().
        for (const [indice, candidato] of Array.from(candidatos).entries()) {
            try {
                console.log(
                    `  [${indice}] displayed=${await candidato.getAttribute('displayed')}`,
                    `enabled=${await candidato.getAttribute('enabled')}`,
                    `clickable=${await candidato.getAttribute('clickable')}`,
                    `bounds=${await candidato.getAttribute('bounds')}`
                );
            } catch (error) {
                console.log(`  [${indice}] no se pudo leer: ${error.message}`);
            }
        }
    }


    // Detalle de cada nodo relevante: clase, id, texto y posición.
    async imprimirNodos(driver, titulo) {
        const xml = await driver.getPageSource();
        const nodos = xml.match(/<[\w.]+ [^>]*>/g) || [];

        console.log(`========== ${titulo} ==========`);
        for (const nodo of nodos) {
            const attr = (nombre) => (nodo.match(new RegExp(`\\b${nombre}="([^"]*)"`)) || [])[1] || '';
            const clase = attr('class');
            const texto = attr('text');
            const id = attr('resource-id');
            const desc = attr('content-desc');
            const hint = attr('hint');
            const relevante = texto || id || desc || hint
                || clase.includes('EditText') || attr('focusable') === 'true';

            if (relevante) {
                console.log(
                    `${clase} | id="${id}" | text="${texto}" | hint="${hint}" | desc="${desc}"`,
                    `| focusable=${attr('focusable')} | bounds=${attr('bounds')}`
                );
            }
        }
        console.log('='.repeat(titulo.length + 22));
    }
}

module.exports = NativoBase;
