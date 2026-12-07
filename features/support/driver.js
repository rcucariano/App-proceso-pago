// Creación de la sesión de Appium para la app Alo Credit.
// La app a abrir depende del ambiente (config/ambientes.js).
const { remote } = require('webdriverio');
const ambiente = require('../../config/ambientes');

function capacidades() {
    const caps = {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': 'Android',

        'appium:appPackage': ambiente.appPackage,
        'appium:appActivity': ambiente.appActivity,

        // Cada escenario arranca la app desde cero.
        'appium:noReset': false,
        'appium:forceAppLaunch': true,

        // Otorga los permisos (ej. notificaciones) para que el diálogo de
        // Android no tape la pantalla de inicio de sesión.
        'appium:autoGrantPermissions': true
    };

    // Con varios dispositivos conectados, se elige uno por su id (adb devices).
    if (process.env.DISPOSITIVO_UDID) {
        caps['appium:udid'] = process.env.DISPOSITIVO_UDID;
    }

    return caps;
}

async function crearDriver() {
    return remote({
        hostname: process.env.APPIUM_HOST || '127.0.0.1',
        port: Number(process.env.APPIUM_PORT || 4723),
        path: '/',
        logLevel: process.env.WDIO_LOG_LEVEL || 'warn',
        capabilities: capacidades()
    });
}

module.exports = { crearDriver };
