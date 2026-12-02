// Configuración por ambiente: todo lo que cambia entre PRE, QA, etc.
// Se elige con la variable AMBIENTE (por defecto "pre"). En PowerShell:
//   $env:AMBIENTE = "pre"; npm run test:smoke
//
// Para agregar un ambiente, copia el bloque "pre" y ajusta sus valores.
const ambientes = {
    pre: {
        // App que se abre en el dispositivo.
        appPackage: 'com.alocredit.pre',
        appActivity: 'com.alo.credit.presentation.ui.MainActivity',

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
