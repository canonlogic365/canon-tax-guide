const fs = require('fs');
const path = require('path');
const pdfjs = require('pdfjs-dist/legacy/build/pdf.js');
const R = require('../reader.js');

async function items(f) {
  const d = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(f)) }).promise;
  const out = [];
  for (let p = 1; p <= d.numPages; p++) {
    const pg = await d.getPage(p);
    const tc = await pg.getTextContent();
    tc.items.forEach(it => {
      if (it.str.trim()) out.push({ s: it.str, x: it.transform[4], y: it.transform[5], w: it.width, page: p });
    });
  }
  return out;
}

(async () => {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.log('Usage: node tests/reader-test.js <pdf-file> [...]');
    process.exit(0);
  }
  for (const f of files) {
    const r = R.read(await items(f));
    console.log(path.basename(f), JSON.stringify(r));
  }
})();
