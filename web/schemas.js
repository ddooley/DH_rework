// Schema loader for the built app (vite build).
//
// Each schema.json and export.js under templates/ is built into its own small
// classic script in dist-schemas/ (see web/vite.config.js). Classic scripts
// load from file:// as well as from a web server, so the one-file index.html
// still opens straight from disk, and only the schema a user picks is loaded.
// The dev server uses schemas.dev.js instead, which imports the files directly.
import menu_ from './templates/menu.json';

export const menu = menu_;

const pending = {};

/** Key such as 'canada_covid19/locales/fr/schema.json' -> script file name. */
export const schemaScriptName = (key) => key.replace(/\//g, '__') + '.js';

function loadSchemaScript(key) {
  const registry = (window.DH_SCHEMAS = window.DH_SCHEMAS || {});
  if (key in registry) return Promise.resolve(registry[key]);
  if (!pending[key]) {
    pending[key] = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `dist-schemas/${schemaScriptName(key)}`;
      script.onload = () => resolve(registry[key]);
      script.onerror = () => {
        delete pending[key];
        script.remove();
        reject(new Error(`Could not load dist-schemas/${schemaScriptName(key)}`));
      };
      document.head.appendChild(script);
    });
  }
  return pending[key];
}

export const getSchema = (folder) => loadSchemaScript(`${folder}/schema.json`);

// A template folder without export.js has no export formats.
export const getExportFormats = (folder) =>
  loadSchemaScript(`${folder}/export.js`).catch(() => ({}));
