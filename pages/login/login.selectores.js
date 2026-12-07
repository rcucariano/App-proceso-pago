// Selectores de la pantalla de inicio de sesión (app nativa).
// Si la pantalla de login cambia, se ajusta ESTE archivo.
//
// PENDIENTE: la app no expone resource-id en estos campos; por eso el documento
// y la contraseña se ubican por posición entre los EditText. Cuando desarrollo
// agregue identificadores estables (resource-id / testTag), reemplazar aquí.
module.exports = {
    // Campos de texto de la pantalla: [0] documento, [1] contraseña.
    camposTexto: 'new UiSelector().className("android.widget.EditText")',
    indiceCampoDocumento: 0,
    indiceCampoContrasena: 1,

    botonEntrar: 'new UiSelector().text("Entrar")',

    // Tras escribir el documento la app suele mostrar la contraseña sola, pero a
    // veces se queda en este paso y hay que tocar "Siguiente".
    botonSiguiente: 'new UiSelector().text("Siguiente")',

    // Elemento que confirma que la sesión se inició (pantalla principal).
    indicadorSesionIniciada: 'new UiSelector().text("Pagar")'
};
