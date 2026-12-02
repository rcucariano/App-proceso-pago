// Datos de prueba que NO van en el Gherkin.
//
// Regla del proyecto:
//   - Los datos visibles del caso de prueba (valores, tipo de documento, banco,
//     método de pago) se escriben en los .feature (pasos o tablas Examples).
//   - Aquí solo van los datos sensibles o propios del entorno, que se leen de
//     variables de entorno para no subirlos al repositorio. En PowerShell:
//       $env:DOCUMENTO_PRUEBA = "..."; $env:CONTRASENA_PRUEBA = "..."

const datosPrueba = {
    documento: process.env.DOCUMENTO_PRUEBA,
    contrasena: process.env.CONTRASENA_PRUEBA
};


function validarDatosPrueba() {
    const faltantes = [];
    if (!datosPrueba.documento) faltantes.push('DOCUMENTO_PRUEBA');
    if (!datosPrueba.contrasena) faltantes.push('CONTRASENA_PRUEBA');

    if (faltantes.length > 0) {
        throw new Error(
            `Configura estas variables de entorno antes de ejecutar la prueba: ${faltantes.join(', ')}`
        );
    }
}


module.exports = { datosPrueba, validarDatosPrueba };
