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
}

const pagina = new RetiroPage();
pagina.aPesos = aPesos;
module.exports = pagina;
