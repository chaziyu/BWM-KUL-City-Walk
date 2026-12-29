// Generate the service worker from the final Vite output, without runtime dependencies.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

function collectFiles(root, directory = root) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? collectFiles(root, fullPath)
      : entry.isFile() ? [path.relative(root, fullPath).split(path.sep).join('/')] : [];
  });
}

function generatePrecache(root = path.resolve(__dirname, '../dist')) {
  const templatePath = path.join(root, 'sw.js');
  const template = fs.readFileSync(templatePath, 'utf8');
  const assets = collectFiles(root).filter(file =>
    file === 'index.html' || file === 'manifest.json' ||
    file.startsWith('images/pwa/') ||
    (file.startsWith('assets/') && !file.endsWith('.map'))
  ).sort();
  if (!assets.includes('index.html') || !assets.some(file => file.endsWith('.js'))) {
    throw new Error('Incomplete Vite build: cannot generate a precache.');
  }
  const hash = createHash('sha256').update(template);
  for (const file of assets) {
    hash.update(file).update('\0').update(fs.readFileSync(path.join(root, file)));
  }
  const version = hash.digest('hex').slice(0, 20);
  const output = template
    .replace('__PRECACHE_VERSION__', version)
    .replace('/* __PRECACHE_ASSETS__ */ []', JSON.stringify(assets.map(file => file === 'index.html' ? '/' : '/' + file.split('/').map(encodeURIComponent).join('/'))));
  if (output === template || output.includes('__PRECACHE_')) throw new Error('Missing precache template markers.');
  fs.writeFileSync(templatePath, output);
  return { version, assets };
}

if (require.main === module) {
  const { version, assets } = generatePrecache();
  console.log('PWA precache ' + version + ': ' + assets.length + ' files');
}
module.exports = { generatePrecache };
