// Page Object del retiro de dinero (dispersión) desde el Inicio.
// Flujo: Inicio → "Retirar Dinero" → [$disponible | Otro Valor] → modal
// "¿Cuánto quieres transferir?" (valor + cuenta de destino) → "Sí, enviar".
const NativoBase = require('../base/NativoBase');
const sel = require('./retiro.selectores');

const empiezaCon = (prefijo) => (n) => n.texto.startsWith(prefijo);

// "$200.000" -> 200000
const aNumero = (texto) => Number(String(texto).replace(/\D/g, ''));
// 200000 -> "$200.000"
const aPesos = (valor) => '$' + String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

class RetiroPage extends NativoBase {

    // ─── Inicio ───────────────────────────────────────────────────────────────

    // Lee el tope "Hasta $X" de la tarjeta: es el máximo que se puede retirar.
    async leerDisponible(driver) {
        await this.cerrarAvisosEmergentes(driver);
        const tope = await this.esperarNodo(driver, empiezaCon(sel.prefijoTope), 'Tope "Hasta $..." de retiro', 40000);
        const texto = tope.texto.slice('Hasta '.length);
        console.log(`Disponible para retirar: ${texto}`);
        return { texto, valor: aNumero(texto) };
    }


    // "Tienes Disponible" de la tarjeta superior: el valor "$..." justo debajo del título.
    async leerTienesDisponible(driver) {
        const titulo = await this.esperarNodo(driver, this.porTexto(sel.tituloDisponible), 'Tarjeta "Tienes Disponible"', 40000);
        const valor = (await this.leerNodos(driver))
            .filter((n) => /^\$[\d.]+$/.test(n.texto) && n.bounds && n.bounds.y1 >= titulo.bounds.y2)
            .sort((a, b) => a.bounds.y1 - b.bounds.y1)[0];
        if (!valor) throw new Error('No se encontró el valor debajo de "Tienes Disponible"');
        return { texto: valor.texto, valor: aNumero(valor.texto) };
    }


    // Despliega las opciones de monto (botón "Retirar Dinero" de la tarjeta).
    async abrirRetiro(driver) {
        await this.cerrarAvisosEmergentes(driver);
        await this.tocarNodo(driver, this.porTexto(sel.botonRetirarDinero), 'Retirar Dinero', 40000);
        await this.esperarNodo(driver, this.porTexto(sel.opcionOtroValor), 'Opción Otro Valor');
    }


    // true si se ve la opción de monto con exactamente ese texto (ej. "$200.000").
    async veOpcionDeMonto(driver, textoMonto) {
        const nodos = await this.leerNodos(driver);
        return nodos.some((n) => n.texto === textoMonto && n.bounds && n.bounds.y1 > 0);
    }


    async elegirOtroValor(driver) {
        await this.tocarNodo(driver, this.porTexto(sel.opcionOtroValor), 'Otro Valor');
        await this.esperarModal(driver);
    }


    // ─── Modal "¿Cuánto quieres transferir?" ─────────────────────────────────

    async esperarModal(driver) {
        await this.esperarNodo(driver, this.porTexto(sel.tituloModal), 'Modal "¿Cuánto quieres transferir?"');
    }


    // Cuenta a la que se enviará el dinero: { cuenta: "Tu cuenta Nequi", celular: "Cel: ..." }.
    async leerCuentaDestino(driver) {
        await this.esperarNodo(driver, this.porTexto(sel.textoDestino), 'Texto "Vamos a enviar el dinero a:"');
        const cuenta = await this.esperarNodo(driver, empiezaCon(sel.prefijoCuentaDestino), 'Cuenta de destino');
        const celular = await this.esperarNodo(driver, empiezaCon(sel.prefijoCelularDestino), 'Celular de destino');
        return { cuenta: cuenta.texto, celular: celular.texto };
    }


    // Escribe el valor tecla por tecla (como una persona): así la app valida el
    // monto en cada cambio. Si ya había un valor, primero lo borra.
    async escribirValor(driver, valor) {
        await this.tocarNodo(driver, (n) => n.clase.includes('EditText') || n.texto === sel.etiquetaValor, 'Campo Valor a retirar');
        const campo = (await this.leerNodos(driver)).find((n) => n.clase.includes('EditText'));
        for (let i = 0; i < ((campo && campo.texto.length) || 0) + 2; i++) {
            await driver.pressKeyCode(67); // Borrar
        }
        for (const caracter of String(valor)) {
            await driver.keys([caracter]);
            await driver.pause(120);
        }
        await this.ocultarTeclado(driver);
        await driver.pause(800); // La validación se muestra al instante; margen de dibujo.
        console.log(`Se escribió el valor a retirar: ${valor}`);
    }


    // Mensaje de rango ("Monto válido: $1 a $200.000") o null si no se muestra.
    async leerMensajeRango(driver) {
        const nodo = (await this.leerNodos(driver)).find(empiezaCon(sel.prefijoMensajeRango));
        return nodo ? nodo.texto : null;
    }


    // El botón se habilita/deshabilita en su contenedor (ver selectores).
    async botonEnviarHabilitado(driver) {
        return this.sinEsperaDeInactividad(driver, async () => {
            const contenedor = await driver.$(sel.contenedorBotonEnviar);
            await contenedor.waitForExist({ timeout: 10000 });
            return (await contenedor.getAttribute('enabled')) === 'true';
        });
    }


    async cancelar(driver) {
        await this.tocarNodo(driver, this.porTexto(sel.botonCancelar), 'Cancelar');
    }


    // ─── Cambiar cuenta de destino ───────────────────────────────────────────

    async tocarCambiarCuenta(driver) {
        await this.tocarNodo(driver, this.porTexto(sel.botonCambiar), 'Cambiar cuenta');
        await this.esperarNodo(driver, this.porTexto(sel.tituloElegirCuenta), 'Hoja "Elige tu cuenta"');
    }


    async veOpcionAgregarCuenta(driver) {
        return (await this.leerNodos(driver)).some((n) => n.texto === sel.agregarOtraCuenta);
    }


    // "Agregar otra cuenta" → formulario "Cuenta nueva" → lista de bancos.
    async abrirListaDeBancos(driver) {
        await this.tocarNodo(driver, this.porTexto(sel.agregarOtraCuenta), 'Agregar otra cuenta');
        await this.esperarNodo(driver, this.porTexto(sel.tituloCuentaNueva), 'Formulario "Cuenta nueva"');
        await this.tocarNodo(driver, this.porTexto(sel.elegirBanco), 'Elegir banco');
        await this.esperarNodo(driver, this.porTexto(sel.tituloElegirBanco), 'Lista "Elige tu banco"');
    }


    // Textos de la lista de bancos, en orden de arriba a abajo.
    async leerBancos(driver) {
        const nodos = await this.leerNodos(driver);
        const titulo = nodos.find(this.porTexto(sel.tituloElegirBanco));
        return nodos
            .filter((n) => n.clase.includes('TextView') && n.texto && n.bounds && titulo && n.bounds.y1 > titulo.bounds.y2)
            .sort((a, b) => a.bounds.y1 - b.bounds.y1)
            .map((n) => n.texto);
    }


    // Desde "Elige tu cuenta": agrega una cuenta nueva (banco + número) y la
    // deja como destino del retiro. Vuelve al modal "¿Cuánto quieres transferir?".
    async agregarCuenta(driver, banco, numero) {
        await this.abrirListaDeBancos(driver);
        await this.tocarNodo(driver, this.porTexto(banco), `Banco ${banco}`);
        // El formulario muestra el banco elegido en lugar de "Toca para elegir tu banco".
        await this.esperarNodo(driver, this.porTexto(banco), `Banco ${banco} elegido en "Cuenta nueva"`);

        await this.tocarNodo(driver, (n) => n.clase.includes('EditText'), 'Campo Número de cuenta');
        for (const caracter of String(numero)) {
            await driver.keys([caracter]);
            await driver.pause(120);
        }
        await this.ocultarTeclado(driver);

        await this.tocarNodo(driver, this.porTexto(sel.botonUsarCuenta), 'Usar esta cuenta');
        await this.esperarModal(driver);
        console.log(`Cuenta de destino agregada: ${banco} ${numero}`);
    }


    // ─── Envío y resultado ───────────────────────────────────────────────────

    // ¡ENVÍA el retiro de verdad! Solo usar en escenarios que lo indiquen.
    async enviarRetiro(driver) {
        await this.tocarNodo(driver, this.porTexto(sel.botonEnviar), 'Sí, enviar');
        await this.esperarNodo(driver, empiezaCon(sel.prefijoEnviando), 'Pantalla "Enviando a tu ..."');
        console.log('Retiro enviado: esperando la respuesta del banco.');
    }


    // Toca "Sí, enviar" dos veces seguidas (< 2 s), como un doble toque del cliente.
    // ¡ENVÍA el retiro de verdad! Devuelve los ms entre los dos toques.
    async enviarRetiroConDobleToque(driver) {
        const { bounds: b } = await this.esperarNodo(driver, this.porTexto(sel.botonEnviar), 'Sí, enviar');
        const punto = { x: Math.round((b.x1 + b.x2) / 2), y: Math.round((b.y1 + b.y2) / 2) };
        const inicio = Date.now();
        await driver.execute('mobile: clickGesture', punto);
        await driver.execute('mobile: clickGesture', punto);
        const ms = Date.now() - inicio;
        console.log(`Doble toque en "Sí, enviar" (${ms} ms entre toques).`);
        return ms;
    }


    // Observa la pantalla hasta que aparece el resultado (rechazo) y cuenta cuántas
    // veces se mostró "Enviando a tu ..." (cada aparición nueva = un envío).
    async observarEnvios(driver, timeout = 90000) {
        let envios = 0;
        let enviando = false;
        let esperaReintento = false;
        const fin = Date.now() + timeout;
        while (Date.now() < fin) {
            const nodos = await this.leerNodos(driver);
            const ahora = nodos.some(empiezaCon(sel.prefijoEnviando));
            if (ahora && !enviando) envios++;
            enviando = ahora;
            esperaReintento = esperaReintento || nodos.some(this.porTexto(sel.mensajeEsperaReintento));
            if (nodos.some(this.porTexto(sel.tituloRechazo))) {
                // Margen por si un segundo envío arrancara justo después del rechazo.
                await driver.pause(3000);
                const despues = await this.leerNodos(driver);
                if (despues.some(empiezaCon(sel.prefijoEnviando))) envios++;
                return { envios, esperaReintento, rechazado: true };
            }
            await driver.pause(500);
        }
        return { envios, esperaReintento, rechazado: false };
    }


    // Espera el diálogo de rechazo (tras la cuenta regresiva) y devuelve sus textos.
    async esperarRechazo(driver) {
        const titulo = await this.esperarNodo(driver, this.porTexto(sel.tituloRechazo), 'Diálogo "Hubo un problema"', 90000);
        const mensaje = (await this.leerNodos(driver)).find(empiezaCon(sel.prefijoMensajeRechazo));
        return { titulo: titulo.texto, mensaje: mensaje ? mensaje.texto : '' };
    }


    // Cierra el diálogo de rechazo con "atrás" y espera el Inicio.
    async cerrarRechazo(driver) {
        await driver.back();
        await this.esperarNodo(driver, this.porTexto(sel.tituloTarjeta), 'Tarjeta "Retirar dinero" del Inicio');
    }
}

const pagina = new RetiroPage();
pagina.aPesos = aPesos;
module.exports = pagina;
