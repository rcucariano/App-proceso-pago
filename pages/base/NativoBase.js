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
        try {
            const barra = await driver.$('//*[@text="Inicio"]/ancestor::*[@focusable="true"][1]');
            if (await barra.isExisting()) {
                const caja = this.leerBounds(await barra.getAttribute('bounds'));
                if (caja) return caja.y1;
            }
        } catch (error) {
            // La barra se redibujó mientras se leía: usamos el valor por defecto.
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
    // Si la pantalla se redibuja entre encontrarlo y tocarlo (stale element, muy
    // común justo después del login), se vuelve a buscar y se reintenta.
    async clickElemento(driver, selector, nombre, timeout, intentos = 3) {
        let elemento;
        for (let intento = 1; ; intento++) {
            elemento = await this.esperarElemento(driver, selector, nombre, timeout);
            try {
                await this.esperarQueSeDetenga(driver, elemento);
                await this.desplazarSobreBarraInferior(driver, elemento);
                await elemento.click();
                break;
            } catch (error) {
                const redibujo = /stale|wasn't found|not found|no longer|do not exist/i.test(error.message);
                if (!redibujo || intento >= intentos) throw error;
                console.log(`"${nombre}" se redibujó antes del clic; reintentando (${intento}/${intentos - 1}).`);
                await driver.pause(1000);
            }
        }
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


    // ─── Pantallas con animación (lectura por XML y toque por coordenadas) ─────
    //
    // En pantallas con banners animados (promociones del Inicio, avisos) Appium
    // espera a que todo "quede quieto" antes de leer, y las referencias a
    // elementos se vuelven viejas (stale) antes del clic. Estas utilidades leen
    // el XML una vez y tocan por coordenadas, sin guardar referencias.

    // Ejecuta `fn` sin la espera de inactividad de UiAutomator2 y la restaura.
    async sinEsperaDeInactividad(driver, fn) {
        await driver.updateSettings({ waitForIdleTimeout: 0 }).catch(() => {});
        try {
            return await fn();
        } finally {
            await driver.updateSettings({ waitForIdleTimeout: 10000 }).catch(() => {});
        }
    }


    // Lista plana de nodos de la pantalla: { clase, texto, desc, enabled, bounds }.
    async leerNodos(driver) {
        const xml = await this.sinEsperaDeInactividad(driver, () => driver.getPageSource());
        const attr = (nodo, nombre) => (nodo.match(new RegExp(`\\b${nombre}="([^"]*)"`)) || [])[1] || '';
        return (xml.match(/<[\w.]+ [^>]*>/g) || []).map((n) => ({
            clase: attr(n, 'class'),
            texto: attr(n, 'text'),
            desc: attr(n, 'content-desc'),
            enabled: attr(n, 'enabled') === 'true',
            bounds: this.leerBounds(attr(n, 'bounds'))
        }));
    }


    // Espera un nodo que cumpla `coincide(nodo)`; si no aparece imprime la
    // pantalla y falla con `nombre`. Devuelve el nodo.
    // Si mientras tanto aparece el aviso emergente a pantalla completa (puede
    // salir en cualquier momento en el Inicio), lo cierra y sigue esperando.
    async esperarNodo(driver, coincide, nombre, timeout = 15000) {
        let encontrado = null;
        try {
            await driver.waitUntil(async () => {
                const nodos = await this.leerNodos(driver);
                encontrado = nodos.find((n) => n.bounds && coincide(n)) || null;
                if (!encontrado) await this.cerrarAvisoSiEstaEn(driver, nodos);
                return encontrado !== null;
            }, { timeout, interval: 700 });
            return encontrado;
        } catch (error) {
            await this.imprimirTextosPantalla(driver, `NO SE ENCONTRÓ: ${nombre}`);
            throw new Error(`No apareció el elemento "${nombre}"`);
        }
    }


    // Espera el nodo y lo toca en el centro, por coordenadas.
    async tocarNodo(driver, coincide, nombre, timeout) {
        const { bounds: b } = await this.esperarNodo(driver, coincide, nombre, timeout);
        await driver.execute('mobile: clickGesture', {
            x: Math.round((b.x1 + b.x2) / 2),
            y: Math.round((b.y1 + b.y2) / 2)
        });
        console.log(`Se hizo clic en ${nombre}.`);
    }


    // Con los nodos ya leídos: si hay un aviso (sin barra inferior y con botón
    // de cierre), lo toca. Misma regla que cerrarAvisosEmergentes.
    async cerrarAvisoSiEstaEn(driver, nodos) {
        if (nodos.some((n) => n.desc === 'Inicio')) return false;
        const cierre = nodos.find((n) => n.bounds && NativoBase.TEXTO_CIERRE_AVISO.test(n.desc || n.texto));
        if (!cierre) return false;
        const b = cierre.bounds;
        await driver.execute('mobile: clickGesture', { x: Math.round((b.x1 + b.x2) / 2), y: Math.round((b.y1 + b.y2) / 2) });
        console.log('Se cerró un aviso emergente que tapaba la pantalla.');
        await driver.pause(1500);
        return true;
    }


    // Atajos por texto exacto (o content-desc) visible.
    porTexto(texto) {
        return (n) => n.texto === texto || n.desc === texto;
    }


    // ─── Avisos emergentes ────────────────────────────────────────────────────

    // A veces, después del login, la app muestra un aviso (promoción, novedad...)
    // que ocupa toda la pantalla y se cierra con una "X". Mientras está abierto,
    // la barra inferior (Inicio/Tarjeta/Pagar/...) no está a la vista.
    //
    // Solo se cierra algo cuando la barra NO está visible: así no se confunde con
    // botones "Cerrar" normales (ej. la flecha de un método de pago desplegado).
    //
    // El aviso visto en PRE (2026-12-07) es un banner a pantalla completa que se
    // redibuja sin parar (carrusel): cualquier referencia a sus elementos queda
    // vieja ("stale") antes del clic. Por eso se lee la pantalla (XML) y se toca
    // en las COORDENADAS del botón de cierre, sin guardar referencias.
    // Si el aviso usa otro texto/descripción de cierre, agregarlo aquí.
    static TEXTO_CIERRE_AVISO = /^\s*(cerrar|close|cerrar (aviso|anuncio|ventana|modal|di[aá]logo)|[xX✕✖×])\s*$/i;
    static SELECTOR_BARRA_INFERIOR = 'new UiSelector().description("Inicio")';

    // Busca en el XML de la pantalla: null si la barra inferior está visible (no
    // hay aviso), o el centro {x, y} del botón de cierre si hay uno.
    async ubicarCierreDeAviso(driver) {
        // Con el banner animándose, Appium espera a que la pantalla "quede quieta"
        // antes de leerla (hasta 10 s por lectura) y puede no lograrlo nunca. Solo
        // para esta lectura se desactiva esa espera y luego se restaura.
        let xml;
        try {
            await driver.updateSettings({ waitForIdleTimeout: 0 });
            xml = await driver.getPageSource();
        } catch (error) {
            console.log(`No se pudo leer la pantalla para buscar avisos: ${error.message.split('\n')[0]}`);
            return null;
        } finally {
            await driver.updateSettings({ waitForIdleTimeout: 10000 }).catch(() => {});
        }

        const nodos = xml.match(/<[\w.]+ [^>]*>/g) || [];
        const attr = (nodo, nombre) => (nodo.match(new RegExp(`\\b${nombre}="([^"]*)"`)) || [])[1] || '';

        // Barra inferior a la vista = pantalla normal, no hay aviso.
        if (nodos.some((n) => attr(n, 'content-desc') === 'Inicio')) return null;

        for (const nodo of nodos) {
            const etiqueta = attr(nodo, 'content-desc') || attr(nodo, 'text');
            if (!NativoBase.TEXTO_CIERRE_AVISO.test(etiqueta)) continue;
            const caja = this.leerBounds(attr(nodo, 'bounds'));
            if (caja && caja.x2 > caja.x1 && caja.y2 > caja.y1) {
                return { x: Math.round((caja.x1 + caja.x2) / 2), y: Math.round((caja.y1 + caja.y2) / 2) };
            }
        }
        return null;
    }


    // Cierra los avisos que tapen la pantalla. `espera` (ms) es cuánto esperar a
    // que aparezca un aviso o la barra inferior; devuelve cuántos avisos cerró.
    async cerrarAvisosEmergentes(driver, { espera = 0, maximo = 3 } = {}) {
        let cerrados = 0;

        for (let i = 0; i < maximo; i++) {
            let punto = null;
            const buscar = async () => {
                punto = await this.ubicarCierreDeAviso(driver);
                if (punto) return true;
                // Sin aviso: terminamos en cuanto la barra inferior esté visible.
                return (await this.buscarVisible(driver, NativoBase.SELECTOR_BARRA_INFERIOR)) !== null;
            };

            if (espera > 0 && i === 0) {
                await driver.waitUntil(buscar, { timeout: espera, interval: 1000 }).catch(() => {});
            } else {
                await buscar();
            }
            if (!punto) break;

            try {
                await driver.execute('mobile: clickGesture', punto);
                cerrados++;
                console.log('Se cerró un aviso emergente que tapaba la pantalla.');
                await driver.pause(1500); // Animación de cierre / puede venir otro aviso.
            } catch (error) {
                console.log(`No se pudo tocar el cierre del aviso: ${error.message}`);
                break;
            }
        }

        return cerrados;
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
