// Base de clientes (cédula + contraseña) para los ambientes de PRUEBA.
//
// Cada ambiente tiene su archivo local data/clientes.<ambiente>.json (ej.
// clientes.pre.json). Esos archivos tienen contraseñas: están en .gitignore y
// NUNCA se suben al repositorio. La plantilla es data/clientes.ejemplo.json.
//
// Cada cliente tiene "perfiles" (mora, al-dia, contrato-twist...). Para cada
// escenario se elige un cliente AL AZAR entre los que tengan TODOS los perfiles
// pedidos. El perfil se pide así (de mayor a menor prioridad):
//   1. DOCUMENTO_PRUEBA + CONTRASENA_PRUEBA  → se usa ese cliente, sin base.
//   2. PERFIL_CLIENTE ("mora" o "mora,contrato-twist") al ejecutar.
//   3. Etiquetas del escenario o la característica: @cliente-mora, @cliente-al-dia...
//   4. Sin perfil: cualquier cliente de la base.
//
// En ambientes sin base (ej. producción, `usarBaseDeClientes: false` en
// config/ambientes.js) solo se aceptan las variables del punto 1.
//
// PAÍS: cada cliente tiene "pais" (por defecto "colombia"), que además cuenta
// como perfil. Los escenarios que no piden un país usan SOLO clientes de
// Colombia (así un cliente de Perú no cae en pruebas de PSE, Nequi, retiro...).
// Para otro país: @cliente-peru o PERFIL_CLIENTE="peru". Con las variables de
// entorno, el país se indica con PAIS_PRUEBA (por defecto colombia).
const fs = require('fs');
const path = require('path');
const ambiente = require('../config/ambientes');

const PREFIJO_ETIQUETA = '@cliente-';
const PAIS_POR_DEFECTO = 'colombia';
const PAISES = ['colombia', 'peru'];
const rutaBase = path.join(__dirname, `clientes.${ambiente.nombre}.json`);

const desdeVariables = () =>
    process.env.DOCUMENTO_PRUEBA && process.env.CONTRASENA_PRUEBA
        ? {
            documento: process.env.DOCUMENTO_PRUEBA,
            contrasena: process.env.CONTRASENA_PRUEBA,
            pais: normalizarPais(process.env.PAIS_PRUEBA || PAIS_POR_DEFECTO),
            perfiles: [],
            origen: 'variables de entorno'
        }
        : null;

const normalizar = (perfil) => String(perfil).trim().toLowerCase();
// "Perú" / "PERU" -> "peru"
const normalizarPais = (pais) => normalizar(pais).normalize('NFD').replace(/[̀-ͯ]/g, '');

// "1023367524" -> "1023****24": el documento completo no queda en consola ni reportes.
const enmascarar = (documento) => {
    const d = String(documento);
    return d.length <= 6 ? '****' : `${d.slice(0, 4)}${'*'.repeat(d.length - 6)}${d.slice(-2)}`;
};


let cache = null;
function cargarBase() {
    if (cache) return cache;

    if (!fs.existsSync(rutaBase)) {
        throw new Error(
            `No existe la base de clientes ${path.relative(process.cwd(), rutaBase)}. ` +
            'Cópiala desde data/clientes.ejemplo.json y llénala, o define DOCUMENTO_PRUEBA y CONTRASENA_PRUEBA.'
        );
    }

    let datos;
    try {
        datos = JSON.parse(fs.readFileSync(rutaBase, 'utf8'));
    } catch (error) {
        throw new Error(`${path.basename(rutaBase)} no es un JSON válido: ${error.message}`);
    }

    const clientes = (datos.clientes || []).filter((c) => c.activo !== false);
    clientes.forEach((c, i) => {
        if (!c.documento || !c.contrasena) {
            throw new Error(`El cliente #${i + 1} de ${path.basename(rutaBase)} no tiene documento o contraseña`);
        }
        c.pais = normalizarPais(c.pais || PAIS_POR_DEFECTO);
        if (!PAISES.includes(c.pais)) {
            throw new Error(`El cliente #${i + 1} tiene un país no soportado: "${c.pais}" (${PAISES.join(', ')})`);
        }
        // El país también cuenta como perfil (@cliente-peru).
        c.perfiles = [...new Set([...(c.perfiles || []).map(normalizar), c.pais])];
    });
    if (clientes.length === 0) {
        throw new Error(`${path.basename(rutaBase)} no tiene clientes activos`);
    }

    cache = clientes;
    return cache;
}


// Perfiles pedidos para un escenario: PERFIL_CLIENTE manda sobre las etiquetas.
function perfilesPedidos(etiquetas = []) {
    if (process.env.PERFIL_CLIENTE) {
        return process.env.PERFIL_CLIENTE.split(',').map(normalizar).filter(Boolean);
    }
    return etiquetas
        .filter((e) => e.toLowerCase().startsWith(PREFIJO_ETIQUETA))
        .map((e) => normalizar(e.slice(PREFIJO_ETIQUETA.length)));
}


// Devuelve { documento, contrasena, perfiles, origen } para el escenario.
function seleccionarCliente(etiquetas = []) {
    const porVariables = desdeVariables();
    if (porVariables) return porVariables;

    if (!ambiente.usarBaseDeClientes) {
        throw new Error(
            `El ambiente "${ambiente.nombre}" no usa base de clientes: define DOCUMENTO_PRUEBA y CONTRASENA_PRUEBA.`
        );
    }

    const pedidos = perfilesPedidos(etiquetas);
    // Sin país pedido: solo clientes del país por defecto (Colombia).
    if (!pedidos.some((p) => PAISES.includes(p))) pedidos.push(PAIS_POR_DEFECTO);
    const candidatos = cargarBase().filter((c) => pedidos.every((p) => c.perfiles.includes(p)));

    if (candidatos.length === 0) {
        const disponibles = [...new Set(cargarBase().flatMap((c) => c.perfiles))].sort();
        throw new Error(
            `No hay clientes con el perfil "${pedidos.join(' + ')}" en ${path.basename(rutaBase)}. ` +
            `Perfiles disponibles: ${disponibles.join(', ') || '(ninguno)'}`
        );
    }

    const elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
    return { ...elegido, origen: pedidos.length ? `perfil ${pedidos.join(' + ')}` : 'cualquier perfil' };
}


// Revisión al inicio de la ejecución, para fallar rápido y con un mensaje claro.
function validarConfiguracionClientes() {
    if (desdeVariables()) return 'variables de entorno (DOCUMENTO_PRUEBA)';

    if (!ambiente.usarBaseDeClientes) {
        throw new Error(
            `Configura estas variables de entorno antes de ejecutar la prueba: DOCUMENTO_PRUEBA, CONTRASENA_PRUEBA ` +
            `(el ambiente "${ambiente.nombre}" no usa base de clientes)`
        );
    }

    const clientes = cargarBase();
    return `${path.basename(rutaBase)} (${clientes.length} clientes)` +
        (process.env.PERFIL_CLIENTE ? `, perfil pedido: ${process.env.PERFIL_CLIENTE}` : '');
}


module.exports = { seleccionarCliente, validarConfiguracionClientes, enmascarar };
