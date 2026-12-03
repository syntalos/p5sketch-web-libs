// Builds what the module downloads into dist/, and prints the entry for its assets.toml.
import { createHash } from 'node:crypto';
import { readFile, rm } from 'node:fs/promises';
import { build } from 'esbuild';

const FILE = 'sketch-editor.min.js';

// The licenses of everything that ends up in the bundle have to travel with it.
// Most packages share the same license text, which is only included once.
async function licenseNotice(metafile) {
  const packages = new Set();
  for (const input of Object.keys(metafile.inputs)) {
    const match = /^node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(input);
    if (match) packages.add(match[1]);
  }

  const byText = new Map();
  for (const name of [...packages].sort()) {
    const text = (await readFile(`node_modules/${name}/LICENSE`, 'utf8')).trim();
    byText.set(text, [...(byText.get(text) ?? []), name]);
  }
  return [...byText].map(([text, names]) => `${names.join(', ')}:\n\n${text}`).join('\n\n----\n\n');
}

const options = {
  entryPoints: ['src/editor.js'],
  outfile: `dist/${FILE}`,
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'SketchEditor',
  target: 'chrome120',
};

await rm('dist', { recursive: true, force: true });
const { metafile } = await build({ ...options, write: false, metafile: true });
await build({ ...options, banner: { js: `/*!\n${await licenseNotice(metafile)}\n*/` } });

const data = await readFile(`dist/${FILE}`);
const sha256 = createHash('sha256').update(data).digest('hex');
console.log(`{ path = "${FILE}", sha256 = "${sha256}", size = ${data.length} },`);
