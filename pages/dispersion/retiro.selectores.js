// Textos y selectores del retiro de dinero (dispersión) desde el Inicio.
// Solo aplica a clientes con cupo (contrato Twist) y al día: en mora la tarjeta
// dice "Ponte al día con tu pago para volver a retirar".
//
// La pantalla del Inicio tiene un banner animado (Promociones): estos textos se
// buscan en el XML y se tocan por coordenadas (ver NativoBase.tocarNodo).
// Si la pantalla cambia, se ajusta ESTE archivo.
module.exports = {
    // ─── Tarjeta "Retirar dinero" del Inicio ─────────────────────────────────
    tituloDisponible: 'Tienes Disponible',        // Tarjeta superior: "$200.000" debajo.
    tituloTarjeta: 'Retirar dinero',
    botonRetirarDinero: 'Retirar Dinero',          // Despliega las opciones de monto.
    prefijoTope: 'Hasta $',                        // "Hasta $200.000" = disponible.
    opcionOtroValor: 'Otro Valor',

    // ─── Modal "¿Cuánto quieres transferir?" ─────────────────────────────────
    tituloModal: '¿Cuánto quieres transferir?',
    etiquetaValor: 'Valor a retirar',
    prefijoMensajeRango: 'Monto válido:',          // "Monto válido: $1 a $200.000"
    textoDestino: 'Vamos a enviar el dinero a:',
    prefijoCuentaDestino: 'Tu cuenta ',            // "Tu cuenta Nequi"
    prefijoCelularDestino: 'Cel:',                 // "Cel: 324 374 4739"
    botonCambiar: 'Cambiar',
    botonEnviar: 'Sí, enviar',
    // El TEXTO "Sí, enviar" siempre dice enabled=true; el que se habilita o
    // deshabilita es su contenedor (el padre).
    contenedorBotonEnviar: '//*[@text="Sí, enviar"]/..',
    botonCancelar: 'Cancelar',

    // ─── Hoja "Elige tu cuenta" (al tocar Cambiar) ───────────────────────────
    tituloElegirCuenta: 'Elige tu cuenta',
    agregarOtraCuenta: '+  Agregar otra cuenta',   // Ojo: dos espacios tras el "+".

    // ─── Formulario "Cuenta nueva" ───────────────────────────────────────────
    tituloCuentaNueva: 'Cuenta nueva',
    elegirBanco: 'Toca para elegir tu banco',
    etiquetaNumeroCuenta: 'Número de cuenta',
    botonUsarCuenta: 'Usar esta cuenta',

    // ─── Lista "Elige tu banco" ──────────────────────────────────────────────
    tituloElegirBanco: 'Elige tu banco',          // BRE-B, NEQUI, DAVIPLATA, BANCOLOMBIA, Otros

    // ─── Envío ("Sí, enviar") ────────────────────────────────────────────────
    // Pantalla de espera con cuenta regresiva (~20 s): "Enviando a tu Nequi…".
    prefijoEnviando: 'Enviando a tu ',
    // Aviso esperado por TRZDR-130 (CH-006) si se intenta enviar de nuevo muy rápido.
    mensajeEsperaReintento: 'Espera un momento antes de volver a intentar el retiro.',

    // ─── Resultado: rechazo ──────────────────────────────────────────────────
    // Diálogo sobre el Inicio. Se cierra con "atrás" (vuelve al Inicio).
    tituloRechazo: 'Hubo un problema',
    prefijoMensajeRechazo: 'Estimado cliente',    // "... la transaccion fue rechazada , verifica los datos de la cuenta."
    botonReintentar: 'Reintentar'
};
