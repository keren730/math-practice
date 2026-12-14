// Cache-busting without a build step.
//
// GitHub Pages lets browsers keep a file for 10 minutes without asking again, so a kid could run a new
// ui.js with an old stats.js after a deploy. This tool stamps every JS/CSS file's content hash into
// index.html: an import map rewrites each module URL to "<file>?v=<hash>", and the CSS and entry
// script carry the hash too. Unchanged files keep their URL (and stay cached).
//
//   npm run stamp            rewrite index.html
//   node tools/stamp.js --check   exit 1 if index.html is out of date (used by the tests)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hash = file => crypto.createHash('sha1').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);

function listJs(dir) {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? listJs(`${dir}/${e.name}`) : e.name.endsWith('.js') ? [`${dir}/${e.name}`] : []);
}

export function stamped(html) {
  const files = listJs('js').sort();
  const imports = Object.fromEntries(files.map(f => [`./${f}`, `./${f}?v=${hash(f)}`]));
  const map = `<script type="importmap">${JSON.stringify({ imports })}</script>`;
  return html
    .replace(/<!-- stamp:importmap -->[\s\S]*?<!-- \/stamp:importmap -->/, `<!-- stamp:importmap -->\n${map}\n<!-- /stamp:importmap -->`)
    .replace(/href="css\/style\.css(\?v=\w+)?"/, `href="css/style.css?v=${hash('css/style.css')}"`)
    .replace(/src="js\/start\.js(\?v=\w+)?"/, `src="js/start.js?v=${hash('js/start.js')}"`);
}

const indexPath = path.join(root, 'index.html');
const current = fs.readFileSync(indexPath, 'utf8');
const next = stamped(current);

if (process.argv.includes('--check')) {
  if (next !== current) { console.error('index.html has stale file hashes. Run: npm run stamp'); process.exit(1); }
  console.log('index.html stamps are up to date');
} else if (next !== current) {
  fs.writeFileSync(indexPath, next);
  console.log('index.html stamped');
} else {
  console.log('index.html already up to date');
}
