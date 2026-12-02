// Configuración de Cucumber.
const base = {
    // Sin "paths": por defecto corre features/**/*.feature.
    require: [
        'features/support/**/*.js',
        'features/step_definitions/**/*.js'
    ],
    format: [
        'progress',
        'html:reports/cucumber-report.html',
        'json:reports/cucumber-report.json'
    ],
    formatOptions: { snippetInterface: 'async-await' }
};

module.exports = {
    // Los escenarios @wip (en construcción) nunca corren por defecto. Las
    // etiquetas de la terminal (--tags) se combinan con esta usando "and".
    default: { ...base, tags: 'not @wip' },

    // Solo los escenarios en construcción:  npm run test:wip
    wip: { ...base, tags: '@wip' }
};
