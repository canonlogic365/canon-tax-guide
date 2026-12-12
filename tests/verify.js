const assert = require('assert');
const fs = require('fs');
const path = require('path');
const e = require('../engine.js');

function parse(file, startPat, endPat, width) {
  const L = fs.readFileSync(file, 'utf8').split('\n');
  let i = L.findIndex(l => l.includes(startPat));
  if (i < 0) throw new Error('Start pattern not found: ' + startPat + ' in ' + file);
  const rows = {};
  for (; i < L.length; i++) {
    if (endPat && L[i].includes(endPat)) break;
    const t = L[i].trim().split(/\s+/);
    if (!t.length || !t.every(x => /^[\d,]+$/.test(x))) continue;
    if (t.length % width) continue;
    for (let j = 0; j < t.length; j += width) {
      const v = t.slice(j, j + width).map(x => +x.replace(/,/g, ''));
      if (v[1] > v[0]) rows[v[0]] = v;
    }
  }
  return Object.values(rows);
}

const irsDir = process.env.TAXTXT || process.env.IRS_TXT_DIR || '/workspace/tmp/tax_guide_review/irs';
function pick(names) { for (const n of names) { const f = path.join(irsDir, n); if (fs.existsSync(f)) return f; } return path.join(irsDir, names[0]); }
const targets = [
  ['2026', path.join(irsDir, 'i1040gi--dft.txt'), '2026 Tax Table', 'Tax Computation Worksheet', '2026 Earned Income Credit (EIC) Table', '2026 Tax Table'],
  ['2025', pick(['i1040gi.txt', '01_CFI_1040_CORE_TY2025.txt']), '2025 Tax Table', 'Tax Computation Worksheet', '2025 Earned Income Credit (EIC) Table', '2025 Tax Table'],
];

let totalBad = 0;
for (const [yr, file, taxStart, taxEnd, eicStart] of targets) {
  if (!fs.existsSync(file)) {
    console.error('Missing IRS table text file:', file);
    process.exit(1);
  }
  const P = e.PACKS[yr];
  const T = parse(file, taxStart + ' ', null, 6).filter(v => v[1] <= 100000 && v[1] - v[0] <= 50);
  let bad = 0;
  for (const v of T) {
    const x = v[0];
    ['S', 'MFJ', 'MFS', 'HOH'].forEach((f, k) => {
      if (e.taxOn(x, f, P) !== v[2 + k]) {
        if (bad < 5) console.log(yr, 'tax mismatch', v, f, e.taxOn(x, f, P));
        bad++;
      }
    });
  }
  console.log(yr, 'tax table rows checked', T.length, 'mismatches', bad);
  assert(T.length > 1000, yr + ' tax table should have >1000 rows');
  totalBad += bad;

  const E = parse(file, eicStart, null, 10).filter(v => v[1] - v[0] <= 50 && v[0] < 80000);
  let b2 = 0;
  for (const v of E) {
    for (let k = 0; k < 4; k++) {
      if (e.eicLookup(v[0], k, 'S', P) !== v[2 + k]) {
        if (b2 < 5) console.log(yr, 'eic S', v, k, e.eicLookup(v[0], k, 'S', P));
        b2++;
      }
      if (e.eicLookup(v[0], k, 'MFJ', P) !== v[6 + k]) {
        if (b2 < 5) console.log(yr, 'eic MFJ', v, k, e.eicLookup(v[0], k, 'MFJ', P));
        b2++;
      }
    }
  }
  console.log(yr, 'EIC rows checked', E.length, 'mismatches', b2);
  assert(E.length > 1000, yr + ' EIC table should have >1000 rows');
  totalBad += b2;
}

if (totalBad > 0) {
  console.error('FAILED with total mismatches:', totalBad);
  process.exit(1);
}
console.log('verify.js PASSED: 0 mismatches across 2025 final and 2026 draft IRS tables.');
