// Configuración por ambiente: todo lo que cambia entre PRE, QA, etc.
// Se elige con la variable AMBIENTE (por defecto "pre"). En PowerShell:
//   $env:AMBIENTE = "pre"; npm run test:smoke
//
// Para agregar un ambiente, copia el bloque "pre" y ajusta sus valores.
const ambientes = {
    pre: {
        // Ambiente de pruebas: las cédulas se toman de data/clientes.pre.json
        // según el perfil pedido (ver data/clientes.js). En un ambiente
        // productivo poner false: solo se usan DOCUMENTO_PRUEBA y CONTRASENA_PRUEBA.
        usarBaseDeClientes: true,

        // App que se abre en el dispositivo.
        appPackage: 'com.alocredit.pre',
        appActivity: 'com.alo.credit.presentation.ui.MainActivity',
        // La versión del Inicio ("v4.5.36-pre · fecha · commit") debe tener este
        // sufijo: evita probar por error en la app de producción. null = no se revisa.
        sufijoVersion: '-pre',

        // Portal web de pagos que abre la app.
        dominioPortal: 'pagos-pre.alocredit.co',

        // Dominio de la pasarela PSE a la que redirige el portal.
        // PENDIENTE: confirmar el dominio real de PRE. Mientras sea null, la
        // prueba solo valida que se salió del portal.
        dominioPSE: null
    }

    // qa: {
    //     appPackage: '...',
    //     appActivity: 'com.alo.credit.presentation.ui.MainActivity',
    //     dominioPortal: '...'
    // }
};

const nombre = (process.env.AMBIENTE || 'pre').toLowerCase();

if (!ambientes[nombre]) {
    throw new Error(
        `AMBIENTE "${nombre}" no existe. Disponibles: ${Object.keys(ambientes).join(', ')}`
    );
}

module.exports = { nombre, ...ambientes[nombre] };
