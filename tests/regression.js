const assert = require('assert');
const fs = require('fs');
const path = require('path');
const E = require('../engine.js');
const R = require('../reader.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}
function line(res, code) {
  const row = res.lines[code];
  return row ? row.v : undefined;
}

// 1. Schedule SE / Spouse W-2 Box 3 isolation + reader.js Box 3 extraction
test('1a. Spouse W-2 Box 3 does not reduce taxpayer SE Social Security room', () => {
  const res = E.compute({
    year: '2026', fs: 'MFJ',
    w2: [{ b1: 184500, b2: 25000, b3: 184500, owner: 'spouse' }],
    sc: { gross: 50000, exp: 0 }
  });
  const base = Math.round(50000 * 0.9235);
  const expectedSE = Math.round(base * 0.124 + base * 0.029);
  assert.strictEqual(res.facts.seTax, expectedSE, 'Spouse W-2 Box 3 must not eat taxpayer SE SS room');
});

test('1b. Taxpayer own W-2 Box 3 caps taxpayer SE Social Security portion', () => {
  const res = E.compute({
    year: '2026', fs: 'MFJ',
    w2: [{ b1: 184500, b2: 25000, b3: 184500, owner: 'you' }],
    sc: { gross: 50000, exp: 0 }
  });
  const base = Math.round(50000 * 0.9235);
  const expectedSE = Math.round(base * 0.029);
  assert.strictEqual(res.facts.seTax, expectedSE, 'Taxpayer W-2 Box 3 should cap SE SS portion');
});

test('1c. reader.js extracts W-2 Box 3 (Social security wages)', () => {
  const items = [
    { s: 'Form W-2 Wage and Tax Statement', x: 50, y: 750, w: 200, page: 1 },
    { s: '1 Wages, tips, other compensation', x: 50, y: 700, w: 150, page: 1 },
    { s: '85,000.00', x: 55, y: 684, w: 60, page: 1 },
    { s: '2 Federal income tax withheld', x: 250, y: 700, w: 140, page: 1 },
    { s: '12,000.00', x: 255, y: 684, w: 60, page: 1 },
    { s: '3 Social security wages', x: 50, y: 640, w: 130, page: 1 },
    { s: '85,000.00', x: 55, y: 624, w: 60, page: 1 },
  ];
  const out = R.read(items);
  assert.strictEqual(out.type, 'w2');
  assert.strictEqual(out.fields.b1.v, 85000);
  assert.strictEqual(out.fields.b2.v, 12000);
  assert.strictEqual(out.fields.b3.v, 85000);
});

// 2. Child residency: months > 6 (strictly more than half the year)
test('2. Child residency requires months > 6 (6 months does not qualify for CTC)', () => {
  const r6 = E.compute({ year: '2026', fs: 'S', w2: [{ b1: 50000, b2: 5000 }], deps: [{ age: 8, months: 6, ssn: true }] });
  const r7 = E.compute({ year: '2026', fs: 'S', w2: [{ b1: 50000, b2: 5000 }], deps: [{ age: 8, months: 7, ssn: true }] });
  assert.strictEqual(r6.facts.nCTC, 0, '6 months must not qualify as qualifying child');
  assert.strictEqual(r7.facts.nCTC, 1, '7 months must qualify as qualifying child');
});

// 3. MFS Social Security lived-apart all year vs last 6 months (EIC)
test('3. MFS SS worksheet requires lived apart ALL year, separate from 6-month EIC rule', () => {
  const apart6 = E.compute({ year: '2026', fs: 'MFS', ssa: [{ b5: 20000 }], mfsEICok: true, mfsApartAllYear: false });
  const apartAll = E.compute({ year: '2026', fs: 'MFS', ssa: [{ b5: 20000 }], mfsEICok: true, mfsApartAllYear: true });
  assert.strictEqual(line(apart6, '6b'), 8500, 'MFS lived apart only 6 months gets $0 SS base (85% taxable)');
  assert.strictEqual(line(apartAll, '6b'), 0, 'MFS lived apart all year gets $25,000 SS base ($0 taxable on $20k SSA)');
});

// 4. Dead UI inputs wired + OBBBA CTC parent-SSN rule
test('4a. noValidSSN disables CTC (OBBBA P.L. 119-21), EIC, and senior bonus', () => {
  const res = E.compute({
    year: '2026', fs: 'S', ageYou: 68, you65: true, noValidSSN: true,
    w2: [{ b1: 20000, b2: 1000 }], deps: [{ age: 8, months: 12, ssn: true }]
  });
  assert.strictEqual(res.facts.nCTC, 0, 'Parent without work-valid SSN cannot claim CTC under P.L. 119-21');
  assert.strictEqual(line(res, '27a'), 0, 'noValidSSN disables EIC');
  assert.strictEqual(line(res, '13b'), 0, 'noValidSSN disables enhanced senior deduction');
});

test('4b. mfsSpouseItemizes forces $0 standard deduction', () => {
  const res = E.compute({ year: '2026', fs: 'MFS', mfsSpouseItemizes: true, w2: [{ b1: 50000, b2: 5000 }] });
  assert.strictEqual(line(res, '12e'), 0);
});

test('4c. spouseNoIncome allows spouse age 65+ add-on for MFS', () => {
  const noFlag = E.compute({ year: '2026', fs: 'MFS', sp65: true, spouseNoIncome: false, w2: [{ b1: 50000, b2: 5000 }] });
  const withFlag = E.compute({ year: '2026', fs: 'MFS', sp65: true, spouseNoIncome: true, w2: [{ b1: 50000, b2: 5000 }] });
  assert.strictEqual(line(withFlag, '12e') - line(noFlag, '12e'), E.PACKS['2026'].addlStd.MFS);
});

// 5. High-income blind spots: Additional Medicare Tax on W-2, NIIT, 2/37 itemized limit by filing status
test('5a. Additional Medicare Tax (Form 8959) fires on high W-2 wages alone', () => {
  const res = E.compute({ year: '2026', fs: 'S', w2: [{ b1: 260000, b2: 50000 }] });
  assert(res.pending.some(p => p.includes('Form 8959')) || res.forms.some(f => f.name.includes('8959')), 'Form 8959 warning must fire for W-2 > $200k Single');
});

test('5b. NIIT (Form 8960) fires when AGI > threshold and investment income > 0', () => {
  const res = E.compute({ year: '2026', fs: 'S', w2: [{ b1: 210000, b2: 40000 }], int: [{ b1: 8000 }] });
  assert(res.pending.some(p => p.includes('Form 8960')) || res.forms.some(f => f.name.includes('8960')), 'Form 8960 NIIT warning must fire');
});

test('5c. 2/37 itemized-limit threshold uses filing-status-specific 37% bracket floor', () => {
  const mfs = E.compute({ year: '2026', fs: 'MFS', w2: [{ b1: 430000, b2: 100000 }], wantItemize: true, itemized: 40000 });
  const single = E.compute({ year: '2026', fs: 'S', w2: [{ b1: 430000, b2: 100000 }], wantItemize: true, itemized: 40000 });
  assert(mfs.forms['Schedule A'] && mfs.forms['Schedule A'].includes('$384,350'), 'MFS Schedule A note must show $384,350 2/37 threshold');
  assert(single.forms['Schedule A'] && single.forms['Schedule A'].includes('$640,600'), 'Single Schedule A note must show $640,600 2/37 threshold');
});

// 6. Dynamic year labels, P.L. 119-21 citation, tightened 1099-R code 1 check
test('6a. 2025 pack cites P.L. 119-21 and verified stamp exists', () => {
  assert(E.PACKS['2025'].source.includes('P.L. 119-21'), '2025 pack must cite P.L. 119-21');
  assert(E.PACKS['2025'].verified && E.PACKS['2026'].verified, 'Both packs must have verified date');
});

test('6b. 1099-R early distribution code check avoids false positives on codes like B1', () => {
  assert.strictEqual(E.isEarlyCode('1'), true);
  assert.strictEqual(E.isEarlyCode('1B'), true);
  assert.strictEqual(E.isEarlyCode('1, 7'), true);
  assert.strictEqual(E.isEarlyCode('7'), false);
  assert.strictEqual(E.isEarlyCode('G'), false);
  assert.strictEqual(E.isEarlyCode('B1'), true);
  assert.strictEqual(E.isEarlyCode('10'), false);
});

test('6c. 2025 notes use dynamic 2025 pack values instead of hard-coded 2026 strings', () => {
  const res = E.compute({ year: '2025', fs: 'S', w2: [{ b1: 50000, b2: 5000 }] });
  assert(!res.notes.some(n => n.includes('2026')), '2025 calculation notes must not hard-code 2026');
});

// 7. Privacy, offline, CSP, PWA, UX refresh & 0 em-dash checks on built index.html
test('7. Built index.html has strict CSP, zero Google Fonts, zero em-dashes, money SVGs, confetti & reduced-motion', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert(!html.includes('fonts.googleapis.com'), 'Must not reference Google Fonts');
  assert(!html.includes('fonts.gstatic.com'), 'Must not reference fonts.gstatic.com');
  assert(html.includes("connect-src 'none'"), 'Must include CSP connect-src none');
  assert(html.includes('manifest.json'), 'Must link PWA manifest');
  assert(html.includes('Numbers last verified'), 'Must include visible numbers-last-verified stamp');
  assert(html.includes('prefers-reduced-motion'), 'Must respect prefers-reduced-motion');
  assert(html.includes('fireConfetti'), 'Must include offline confetti celebration');
  assert(html.includes('#FAF7F2') && html.includes('#146C43'), 'Must include warm-linen & forest-emerald palette');
  assert(!html.includes('#ffe600'), 'Must replace safety-yellow #ffe600');
  assert(!html.includes('\u2014'), 'index.html must not contain em-dashes');
});


// Saver's credit (Form 8880), added with the face lift
test('8880a. Single AGI $24,000 with $1,500 401(k) gets 50%', () => {
  const res = E.compute({ year: '2026', fs: 'S', ageYou: 30, w2: [{ b1: 24000, ret: 1500 }] });
  assert.strictEqual(res.facts.saver, 750);
});
test('8880b. 10% tier, capped at $2,000 of contributions', () => {
  const res = E.compute({ year: '2026', fs: 'S', ageYou: 30, w2: [{ b1: 30000 }], saver: { iraYou: 3000 } });
  assert.strictEqual(res.facts.saver, 200);
});
test('8880c. Over the limit gets nothing', () => {
  const res = E.compute({ year: '2026', fs: 'S', ageYou: 30, w2: [{ b1: 45000 }], saver: { iraYou: 3000 } });
  assert.strictEqual(res.facts.saver, 0);
});
test('8880d. Saver credit reduces tax before the child tax credit limit (line 20 + line 19 <= line 18)', () => {
  const res = E.compute({ year: '2026', fs: 'HOH', ageYou: 30, w2: [{ b1: 30000, ret: 2000 }], deps: [{ age: 5, months: 12, ssn: true }] });
  assert.ok(line(res, '19') + line(res, '20') <= line(res, '18'));
  assert.strictEqual(line(res, '20'), res.facts.saverUsed);
});
console.log('\nAll ' + passed + ' regression tests PASSED.');
