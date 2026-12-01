// Bündelt src/*.js (ES-Module) zu EINER normalen Skriptdatei: dist/game.js
// -> index.html läuft dadurch auch per Doppelklick (file://), ganz ohne Webserver.
// Aufruf:  node tools/build.mjs     (oder: npm run build)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = 'src/main.js';
const order = [];
const seen = new Set();
const sources = new Map();

const norm = (p) => p.split(path.sep).join('/');

function visit(id) {
  if (seen.has(id)) return;
  seen.add(id);
  let code = fs.readFileSync(path.join(root, id), 'utf8');

  // import { a, b as c } from './x.js';
  code = code.replace(/^import\s*\{([^}]*)\}\s*from\s*'([^']+)';?[ \t]*$/gm, (_, names, spec) => {
    const dep = norm(path.normalize(path.join(path.dirname(id), spec)));
    visit(dep);
    const destructure = names.split(',').map((n) => n.trim()).filter(Boolean)
      .map((n) => n.replace(/^(\w+)\s+as\s+(\w+)$/, '$1: $2')).join(', ');
    return `const { ${destructure} } = __m[${JSON.stringify(dep)}];`;
  });

  // export const|let|var|function|async function|class name
  const names = [];
  code = code.replace(/^export\s+(async\s+function|const|let|var|function|class)\s+(\w+)/gm, (_, kind, name) => {
    names.push(name);
    return `${kind} ${name}`;
  });

  const leftover = code.match(/^(import|export)\b.*$/m);
  if (leftover) throw new Error(`Nicht unterstützte Modul-Syntax in ${id}: ${leftover[0]}`);

  sources.set(id, { code, names });
  order.push(id);
}

visit(ENTRY);

let out = `/* Prince Of Judenau – automatisch erzeugt von tools/build.mjs. NICHT von Hand bearbeiten (Quelle: src/). */\n`;
out += `(function () {\n'use strict';\nconst __m = {};\n`;
for (const id of order) {
  const { code, names } = sources.get(id);
  out += `\n// ===== ${id} =====\n__m[${JSON.stringify(id)}] = (function () {\n${code}\nreturn { ${names.join(', ')} };\n})();\n`;
}
out += `\n})();\n`;

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/game.js'), out);
console.log(`dist/game.js erzeugt (${order.length} Module, ${(out.length / 1024).toFixed(0)} KB)`);
