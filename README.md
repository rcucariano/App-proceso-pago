# Automatización móvil – App Alo Credit

Pruebas automatizadas de la app Android de Alo Credit escritas en **Gherkin**
(Cucumber) y ejecutadas con **Appium + WebdriverIO**. Los archivos `.feature`
son los casos de prueba; el código solo implementa cada paso.

## Requisitos

- Node.js y dependencias instaladas: `npm install`
- Appium 2 con el driver UiAutomator2: `appium driver install uiautomator2`
- Un dispositivo o emulador Android conectado (`adb devices`) con la app del ambiente instalada
- Chrome en el dispositivo (el portal de pagos se abre allí)

## Ejecución

1. Inicia Appium en otra terminal (descarga chromedriver para el portal web):
   ```
   npm run appium
   ```
2. Configura las credenciales (PowerShell):
   ```
   $env:DOCUMENTO_PRUEBA = "..."
   $env:CONTRASENA_PRUEBA = "..."
   ```
3. Ejecuta:

   | Comando                  | Qué corre                                       |
   |--------------------------|-------------------------------------------------|
   | `npm test`               | Todos los escenarios                            |
   | `npm run test:smoke`     | Escenarios `@smoke` (camino feliz principal)    |
   | `npm run test:regresion` | Escenarios `@regresion`                         |
   | `npm run test:login`     | Módulo `@login`                                 |
   | `npm run test:pago`      | Módulo `@pagos`                                 |
   | `npm run test:portal`    | Módulo `@portal`                                |
   | `npm run test:wip`       | Solo escenarios `@wip` (excluidos de todo lo demás) |
   | `npm run test:revisar`   | *Dry-run*: valida que cada paso tenga código, sin dispositivo |

   Combinar etiquetas: `npx cucumber-js --tags "@portal and @smoke"`.

El reporte queda en `reports/cucumber-report.html`. Si un escenario falla, incluye
una captura de pantalla y el contenido de la pantalla.

### Variables opcionales

| Variable            | Uso                                                      | Por defecto |
|---------------------|----------------------------------------------------------|-------------|
| `AMBIENTE`          | Ambiente de `config/ambientes.js`                        | `pre`       |
| `DISPOSITIVO_UDID`  | Dispositivo a usar si hay varios conectados              | —           |
| `APPIUM_HOST` / `APPIUM_PORT` | Servidor de Appium                             | `127.0.0.1` / `4723` |
| `MANTENER_SESION=1` | No cierra la app al terminar (para revisar a mano)       | —           |
| `WDIO_LOG_LEVEL`    | Nivel de log de WebdriverIO (`info`, `debug`...)         | `warn`      |

## Estructura

```
config/ambientes.js          Paquete de la app y dominios por ambiente
data/datosPrueba.js          Credenciales (desde variables de entorno)
features/
  login/                     Casos de prueba por módulo (.feature)
  pagos/
  portal/
  step_definitions/          Implementación de los pasos (delgada: solo llama páginas)
  support/                   Driver, hooks (evidencia, cierre) y World
pages/
  base/NativoBase.js         Esperas, scroll y diagnóstico de pantallas nativas
  base/WebBase.js            Contexto web de Chrome y esperas web
  login/                     LoginPage + login.selectores.js
  pagos/                     PagoAppPage + pago.selectores.js
  portal/                    Consulta, pantalla de pago y modal + portal.selectores.js
```

### Reglas del proyecto

1. **Un módulo por proceso de la app.** Cada proceso tiene su carpeta en
   `features/` y en `pages/`. Ninguna página depende de otra; lo común va en `pages/base/`.
2. **Los selectores van solo en `*.selectores.js`.** Las páginas no contienen textos
   ni identificadores de la UI.
3. **Los datos del caso van en el Gherkin** (pasos o tablas `Ejemplos`). En
   `data/` solo van credenciales y datos sensibles.
4. **Todo lo que cambia por ambiente va en `config/ambientes.js`.**
5. **Los steps no tienen lógica de UI**: llaman métodos de las páginas y hacen las validaciones (`assert`).

## Cómo mantenerlo

### Cambió una pantalla existente (ej. el login)

| Tipo de cambio                                  | Qué se toca                                   |
|-------------------------------------------------|-----------------------------------------------|
| Cambió un texto, botón o identificador          | Solo `pages/login/login.selectores.js`        |
| Cambió el flujo (pasos nuevos u otro orden)     | `pages/login/LoginPage.js`                    |
| Cambió la regla de negocio / el caso de prueba  | `features/login/login.feature` (+ su step si es un paso nuevo) |

Después de cualquier cambio: `npm run test:revisar` y luego `npm run test:login`.

### Agregar un proceso nuevo (ej. "Solicitar crédito")

1. `features/credito/solicitud.feature` con `# language: es` y la etiqueta `@credito` en la `Característica`.
2. `pages/credito/credito.selectores.js` y `pages/credito/SolicitudPage.js` (hereda de `NativoBase` o `WebBase`).
3. `features/step_definitions/credito.steps.js` con los pasos nuevos.
   Reutiliza los existentes cuando aplique (ej. `Dado que el cliente inició sesión...`).
4. `npm run test:revisar` muestra los pasos sin código y una plantilla para implementarlos.
5. Opcional: script `test:credito` en `package.json`.

## Etiquetas

| Tipo      | Etiquetas                              | Dónde                       |
|-----------|----------------------------------------|-----------------------------|
| Módulo    | `@login`, `@pagos`, `@portal`, ...     | En la `Característica`      |
| Método    | `@pse`, `@nequi`                       | Característica o escenario  |
| Tipo      | `@smoke`, `@regresion`                 | En cada escenario           |
| Caso      | `@ALO-123` (ID en Jira, cuando exista) | En cada escenario           |
| Estado    | `@wip` (en construcción: se excluye siempre, salvo con `npm run test:wip`) | En cada escenario |

## Pendientes conocidos

- **Identificadores en la app**: el login ubica documento y contraseña por posición
  (`EditText` 0 y 1). Pedir a desarrollo `resource-id`/`testTag` estables y
  actualizar `pages/login/login.selectores.js`.
- **Dominio de PSE**: completar `dominioPSE` en `config/ambientes.js` para validar
  la redirección de forma estricta.
- **Nequi**: los pasos aceptan el método como parámetro, pero el flujo con Nequi
  aún no se ha probado en dispositivo.
- **Escenarios negativos** (credenciales incorrectas, valor inválido, etc.):
  requieren los mensajes de error que muestra la app.
