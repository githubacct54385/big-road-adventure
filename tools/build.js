// Puts the whole game into one HTML file: node tools/build.js [output file]
// You do not need this to play. Opening index.html is enough.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const out = process.argv[2] || path.join(root, 'dist', 'big-road-adventure.html');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="css/style.css">', () => `<style>\n${read('css/style.css')}</style>`)
  .replace(/<script src="(js\/[\w-]+\.js)"><\/script>/g, (all, file) => `<script>\n${read(file)}</script>`);
if (/<script src=|<link /.test(html)) throw new Error('a file was not put in');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`wrote ${out} (${html.length} characters)`);
