const fs = require('fs');
const path = require('path');

const d = __dirname;
const t = fs.readFileSync(path.join(d, 'template.html'), 'utf8');
const pj = process.env.PDFJS || path.join(path.dirname(require.resolve('pdfjs-dist/package.json')), 'build');

const out = t
  .replace('/*ENGINE*/', () => fs.readFileSync(path.join(d, 'engine.js'), 'utf8'))
  .replace('/*READER*/', () => fs.readFileSync(path.join(d, 'reader.js'), 'utf8'))
  .replace('/*PDFJS*/', () => fs.readFileSync(path.join(pj, 'pdf.min.js'), 'utf8'))
  .replace('/*PDFWORKER*/', () => fs.readFileSync(path.join(pj, 'pdf.worker.min.js'), 'utf8'));

fs.writeFileSync(path.join(d, 'index.html'), out);
console.log('built', fs.statSync(path.join(d, 'index.html')).size, 'bytes from', pj);
