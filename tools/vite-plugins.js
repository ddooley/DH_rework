// Small Vite plugins shared by web/vite.config.js and lib/vite.config.js.
import fs from 'node:fs';
import path from 'node:path';
import { build as esbuild } from 'esbuild';

/** `import template from './toolbar.html'` gives the file's text, as webpack did. */
export function htmlAsText() {
  const PREFIX = '\0dh-html-text:';
  return {
    name: 'dh-html-as-text',
    enforce: 'pre',
    resolveId(source, importer) {
      // Only HTML imported from JavaScript (not the app's index.html entry).
      if (!importer || !source.endsWith('.html') || /\.html$/.test(importer)) return null;
      // The id must not end in .html, or Vite's own HTML plugin parses it.
      return PREFIX + path.resolve(path.dirname(importer), source) + '.js';
    },
    load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const file = id.slice(PREFIX.length, -'.js'.length);
      this.addWatchFile(file);
      return `export default ${JSON.stringify(fs.readFileSync(file, 'utf8'))};`;
    },
  };
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

/**
 * After the app bundle is written:
 *  - each templates/<folder>[/locales/<lang>]/schema.json and export.js becomes
 *    dist-schemas/<key with / as __>.js, a classic script that sets
 *    window.DH_SCHEMAS[key] (read by web/schemas.js);
 *  - schema.json, schema.yaml, PDFs and exampleInput files are copied to
 *    dist/templates (used when the app is served over http);
 *  - images/ and main.html are copied as before.
 */
export function dataHarmonizerStatic({ webDir }) {
  let outDir;
  return {
    name: 'dh-static',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const templates = path.join(webDir, 'templates');
      const files = walk(templates);
      const schemaOut = path.join(outDir, 'dist-schemas');
      fs.mkdirSync(schemaOut, { recursive: true });
      let built = 0;
      for (const file of files) {
        const rel = path.relative(templates, file).split(path.sep).join('/');
        const name = path.basename(file);
        const inExamples = rel.split('/').includes('exampleInput');
        if (name === 'schema.json' || name.endsWith('.pdf') || name === 'schema.yaml' || inExamples) {
          copy(file, path.join(outDir, 'templates', rel));
        }
        if (name === 'schema.json' || name === 'export.js') {
          const key = rel;
          await esbuild({
            stdin: {
              contents: `import data from ${JSON.stringify(file)};\n(window.DH_SCHEMAS = window.DH_SCHEMAS || {})[${JSON.stringify(key)}] = data;\n`,
              resolveDir: path.dirname(file),
              loader: 'js',
            },
            bundle: true,
            format: 'iife',
            minify: true,
            legalComments: 'none',
            logLevel: 'error',
            outfile: path.join(schemaOut, key.replace(/\//g, '__') + '.js'),
          });
          built++;
        }
      }
      for (const file of walk(path.join(webDir, 'images'))) {
        copy(file, path.join(outDir, 'images', path.relative(path.join(webDir, 'images'), file)));
      }
      copy(path.join(webDir, 'main.html'), path.join(outDir, 'main.html'));
      this.info?.(`dist-schemas: ${built} schema scripts`);
      console.log(`dist-schemas: ${built} schema scripts written`);
    },
  };
}
