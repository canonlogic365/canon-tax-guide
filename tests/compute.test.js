#!/usr/bin/env node
/* Canon Tax Guide - compute() assertion test suite (zero dependencies, Node 18+).
   Written 2026-12-12 by Grok for the v0.3 code spec review.

   Usage
     node tests/compute.test.js [path-to-tax-guide-folder]     (folder holds engine.js, reader.js, template.html)
     STRICT=1 node tests/compute.test.js                       (also fail the exit code on KNOWN-BUG tests)

   Two groups:
     BASELINE   Must PASS on v0.3 today and must keep passing after any patch.
                Expected values are IRS published examples (Tax Table example, Pub 915 examples)
                or hand-computed line by line from the IRS worksheets (hand math is in the comments).
     KNOWN v0.3 BUG - expected to pass after v0.4 patch
                Each one reproduces a bug found in the review. On v0.3 they FAIL (reported as
                "KNOWN-BUG reproduced"). After the v0.4 patch they PASS (reported as "FIXED").
   Exit code: 1 if any BASELINE test fails (or, with STRICT=1, if any KNOWN-BUG test fails). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const argDir = process.argv.slice(2).find(function (a) { return a.indexOf('--') !== 0; });
const DIR = [argDir, process.env.TAX_GUIDE_DIR, path.join(__dirname, '..'), path.join(__dirname, 'src', 'tax-guide'), __dirname]
  .filter(Boolean).map(function (d) { return path.resolve(d); }).find(function (d) { return fs.existsSync(path.join(d, 'engine.js')); });
if (!DIR) { console.error('Cannot find engine.js. Pass the tax-guide folder as the first argument.'); process.exit(2); }
const E = require(path.join(DIR, 'engine.js'));
const READER = require(path.join(DIR, 'reader.js'));
const TPL = fs.readFileSync(path.join(DIR, 'template.html'), 'utf8');
const ENG = fs.readFileSync(path.join(DIR, 'engine.js'), 'utf8');
const P26 = E.PACKS['2026'], P25 = E.PACKS['2025'];

const results = [];
function base(name, fn) { run('BASELINE', name, fn); }
function bug(id, name, fn) { run('KNOWN-BUG', id + ' ' + name, fn); }
function run(kind, name, fn) {
  try { fn(); results.push({ kind: kind, name: name, ok: true }); }
  catch (e) { results.push({ kind: kind, name: name, ok: false, msg: String(e && e.message || e).split('\n').slice(0, 4).join(' | ') }); }
}
const C = function (I) { return E.compute(I); };
const V = function (o, id) { return o.lines[id] ? o.lines[id].v : 0; };
const eq = assert.strictEqual;
const has = function (arr, re) { return arr.some(function (s) { return re.test(s); }); };
const inputBody = (TPL.match(/function input\(\)\{[\s\S]*?\n\}\n/) || [''])[0];

/* ====================== BASELINE: the 5 scen.js scenarios ======================
   Each expected number below was re-derived by hand from the worksheets (not copied from engine output). */
base('scen A single $45k 2026: AGI 45000, TI 28900, tax 3223, refund 777', function () {
  // TI = 45000 - 16100 = 28900. Tax Table row 28,900-28,950 midpoint 28,925: 12,400 x 10% + 16,525 x 12% = 1240 + 1983 = 3223.
  const o = C({ year: '2026', fs: 'S', ageYou: 30, w2: [{ b1: 45000, b2: 4000 }] });
  eq(o.facts.AGI, 45000); eq(o.facts.TI, 28900); eq(V(o, '16'), 3223); eq(o.result.refund, 777);
});
base('scen B HOH 2 kids $30k 2026: TI 5850, CTC 588 (limited to tax), ACTC 3400, EIC 6024, refund 10624', function () {
  // TI = 30000 - 24150 = 5850. Row midpoint 5,875 x 10% = 587.5 -> 588. CTC 4,400 limited to tax 588. ACTC = min(3812, 3400, 15% x 27,500) = 3400.
  // EIC (2 children, row 30,000-30,050 midpoint 30,025): 7,316 - 0.2106 x (30,025 - 23,890) = 6,024.
  const o = C({ year: '2026', fs: 'HOH', ageYou: 30, w2: [{ b1: 30000, b2: 1200 }], deps: [{ age: 5, months: 12, ssn: true }, { age: 8, months: 12, ssn: true }] });
  eq(o.facts.TI, 5850); eq(V(o, '16'), 588); eq(V(o, '19'), 588); eq(V(o, '28'), 3400); eq(V(o, '27a'), 6024); eq(o.result.refund, 10624);
});
base('scen C MFJ retirees 2026: taxable SS 17050, AGI 59050, TI 11550, refund 2842', function () {
  // SS worksheet: 15,000 + 40,000 + 2,000 = 57,000; L10 25,000; L12 13,000; L14 6,000; L16 11,050; taxable 17,050.
  // Std 32,200 + 2 x 1,650 = 35,500; senior 2 x 6,000 = 12,000; TI = 59,050 - 47,500 = 11,550; tax row midpoint 11,575 x 10% = 1,157.5 -> 1,158.
  const o = C({ year: '2026', fs: 'MFJ', you65: true, sp65: true, ageYou: 68, ageSp: 66, ssa: [{ b5: 30000 }], r: [{ b1: 40000, b2a: 40000, b4: 4000, code: '7' }], int: [{ b1: 2000 }] });
  eq(V(o, '6b'), 17050); eq(o.facts.AGI, 59050); eq(o.facts.TI, 11550); eq(V(o, '16'), 1158); eq(o.result.refund, 2842);
});
base('scen D 2025 single overtime + tips: TI 26250, tax 2915, refund 2085', function () {
  // 2025 std 15,750; Schedule 1-A: tips 6,000 + overtime 4,000. TI = 52,000 - 15,750 - 10,000 = 26,250.
  // Row midpoint 26,275: 11,925 x 10% + 14,350 x 12% = 1,192.5 + 1,722 = 2,914.5 -> 2,915.
  const o = C({ year: '2025', fs: 'S', ageYou: 28, tipOccupation: true, w2: [{ b1: 52000, b2: 5000, tt: 4000, tp: 6000 }] });
  eq(o.facts.TI, 26250); eq(V(o, '13a') || V(o, '13b'), 10000); eq(V(o, '16'), 2915); eq(o.result.refund, 2085);
});
base('scen E MFJ qualified dividends 2026: AGI 128500, TI 96300, tax 9983 (QDCG), refund 7717', function () {
  // SLI full 2,500 (MAGI 131,000 < 175,000). QDCG: all 9,000 of dividends/gains sit in the 0% zone, so tax = tax on 87,300.
  // Row midpoint 87,325: 24,800 x 10% + 62,525 x 12% = 2,480 + 7,503 = 9,983. CTC 2,200 + ODC 500 = 2,700. Refund = 15,000 - (9,983 - 2,700) = 7,717.
  const o = C({ year: '2026', fs: 'MFJ', ageYou: 40, ageSp: 40, w2: [{ b1: 120000, b2: 15000 }], div: [{ b1a: 8000, b1b: 6000, b2a: 3000 }], sli: 2500,
    deps: [{ age: 15, months: 12, ssn: true }, { age: 18, months: 12, ssn: true, student: true }] });
  eq(o.facts.AGI, 128500); eq(o.facts.TI, 96300); eq(V(o, '16'), 9983); eq(V(o, '19'), 2700); eq(o.result.refund, 7717);
});

/* ====================== BASELINE: IRS published examples ====================== */
base('IRS 2025 Form 1040 instructions Tax Table example: MFJ taxable income 25,300 -> 2,562', function () { eq(E.taxOn(25300, 'MFJ', P25), 2562); });
base('IRS 2026 draft 1040 instructions Tax Table example: MFJ taxable income 25,300 -> 2,543', function () { eq(E.taxOn(25300, 'MFJ', P26), 2543); });
base('IRS Pub 915 (2026) Example 1: single, benefits 5,980, other income 28,990 -> taxable 2,990', function () { eq(E.ssTaxable(5980, 28990, 0, 0, 'S', undefined, P26).taxable, 2990); });
base('IRS Pub 915 (2026) Example 2: MFJ, benefits 5,600, income 29,750, IRA 1,000 -> taxable 0', function () { eq(E.ssTaxable(5600, 29750, 0, 1000, 'MFJ', undefined, P26).taxable, 0); });
base('IRS Pub 915 (2026) Example 3: MFJ, benefits 10,000, income 40,500 -> taxable 6,275', function () { eq(E.ssTaxable(10000, 40500, 0, 0, 'MFJ', undefined, P26).taxable, 6275); });
base('IRS Pub 915 (2026) Example 4: MFS lived together, benefits 4,000, income 8,000 -> taxable 3,400', function () { eq(E.ssTaxable(4000, 8000, 0, 0, 'MFS', false, P26).taxable, 3400); });

/* ====================== BASELINE: other hand-computed worksheet checks ====================== */
base('Social Security MFS: lived apart ALL year uses the worksheet (13,850); lived together uses 85% (25,500)', function () {
  // L8 = 15,000 + 30,000 = 45,000. Apart: L10 20,000, L12 11,000, L13 9,000, L14 4,500, L15 4,500, L16 9,350, L17 13,850, L18 25,500 -> 13,850.
  const mk = function (apart) { return C({ year: '2026', fs: 'MFS', ageYou: 70, you65: true, ssa: [{ b5: 30000 }], r: [{ b1: 30000, b2a: 30000, code: '7' }], mfsApart: apart }); };
  eq(V(mk(true), '6b'), 13850); eq(V(mk(false), '6b'), 25500);
});
base('QDCG worksheet 15% zone: single, wages 150,000 + qualified dividends 20,000 (2026) -> tax 27,734', function () {
  // TI 153,900. L5 133,900. L9 0. L17 20,000 at 15% = 3,000. Tax on 133,900 (over 100k, bracket math): 1,240 + 4,560 + 12,166 + 6,768 = 24,734. Total 27,734 < tax on 153,900 (29,534).
  const o = C({ year: '2026', fs: 'S', ageYou: 40, w2: [{ b1: 150000, b2: 0 }], div: [{ b1a: 20000, b1b: 20000 }] });
  eq(o.facts.TI, 153900); eq(V(o, '16'), 27734);
  eq(E.qdcgTax(153900, 20000, 0, 'S', P26).tax, 27734);
});
base('QDCG worksheet straddling the 0% line: single, wages 40,000 + cap gain distributions 10,000 (2026) -> tax 2,623', function () {
  // TI 33,900; L5 23,900; all 10,000 inside the 0% zone (limit 49,450); tax = Tax Table on 23,900 = midpoint 23,925: 1,240 + 1,383 = 2,623.
  const o = C({ year: '2026', fs: 'S', ageYou: 40, w2: [{ b1: 40000, b2: 0 }], div: [{ b2a: 10000 }] });
  eq(o.facts.TI, 33900); eq(V(o, '16'), 2623);
});
base('Schedule C + SE + QBI: single, profit 60,000 (2026)', function () {
  // SE base 60,000 x 92.35% = 55,410; SE tax 55,410 x 15.3% = 8,477.73 -> 8,478; half 4,239. AGI 55,761; TI before QBI 39,661; QBI = min(20% x 55,761, 20% x 39,661) = 7,932.
  // TI 31,729; Tax Table midpoint 31,725: 1,240 + 2,319 = 3,559; total tax 3,559 + 8,478 = 12,037; no withholding, so owe 12,037.
  const o = C({ year: '2026', fs: 'S', ageYou: 35, sc: { gross: 60000 }, w2: [] });
  eq(o.facts.seTax, 8478); eq(o.facts.halfSE, 4239); eq(o.facts.AGI, 55761); eq(V(o, '13b'), 7932); eq(o.facts.TI, 31729); eq(V(o, '16'), 3559); eq(o.result.owe, 12037);
});
base('Own W-2 box 3 reduces your Social Security room on Schedule SE (control for K1): MFJ, own box 3 = 170,000', function () {
  // Room = 184,500 - 170,000 = 14,500. SE base 46,175. 14,500 x 12.4% + 46,175 x 2.9% = 1,798 + 1,339.075 = 3,137.075 -> 3,137.
  const o = C({ year: '2026', fs: 'MFJ', ageYou: 40, ageSp: 40, sc: { gross: 50000 }, w2: [{ b1: 170000, b2: 20000, b3: 170000 }] });
  eq(o.facts.seTax, 3137);
});
base('2026 QBI minimum deduction is 400, 2025 has none (20% of 1,394 = 279)', function () {
  const mk = function (y) { return C({ year: y, fs: 'S', ageYou: 40, w2: [{ b1: 30000, b2: 0 }], sc: { gross: 1500 } }); };
  eq(V(mk('2026'), '13b'), 400); eq(V(mk('2025'), '13a') || V(mk('2025'), '13b'), 279);
});
base('Student loan interest worksheet: 2026 single MAGI 90,000 -> 1,668; 2026 MFJ MAGI 190,000 -> 1,250; 2025 MFJ MAGI 190,000 -> 833', function () {
  // Single: (90,000 - 85,000)/15,000 = .333; 2,500 - 832.5 = 1,667.5 -> 1,668.  MFJ 2026: 15,000/30,000 = .5 -> 1,250.  MFJ 2025 (starts 170,000): 20,000/30,000 = .667 -> 2,500 - 1,667.5 = 832.5 -> 833.
  const mk = function (y, fs, w) { return C({ year: y, fs: fs, ageYou: 40, ageSp: 40, w2: [{ b1: w, b2: 0 }], sli: 2500 }); };
  eq(V(mk('2026', 'S', 90000), '10'), 1668); eq(V(mk('2026', 'MFJ', 190000), '10'), 1250); eq(V(mk('2025', 'MFJ', 190000), '10'), 833);
});
base('Year packs differ: standard deduction, mileage rate, and line numbering (2025 renumbers 13a/13b, 24a, 32a)', function () {
  const a = C({ year: '2025', fs: 'S', ageYou: 40, w2: [{ b1: 50000, b2: 0 }] }), b = C({ year: '2026', fs: 'S', ageYou: 40, w2: [{ b1: 50000, b2: 0 }] });
  eq(a.facts.TI, 34250); eq(b.facts.TI, 33900);
  eq(C({ year: '2025', fs: 'S', ageYou: 35, sc: { gross: 40000, miles: 10000 } }).facts.scNet, 33000);   // 10,000 x 0.70
  eq(C({ year: '2026', fs: 'S', ageYou: 35, sc: { gross: 40000, miles: 10000 } }).facts.scNet, 32750);   // 10,000 x 0.725
  eq(a.lines['24a'].no, '24'); eq(b.lines['24a'].no, '24a'); eq(a.lines['32a'].no, '32'); eq(a.lines['12f'].no, null);
});
base('Child residency: 7 months, 12 months and born-in-year all qualify (CTC 2,200)', function () {
  [{ months: 7 }, { months: 12 }, { months: 1, born2026: true }].forEach(function (d) {
    const o = C({ year: '2026', fs: 'HOH', ageYou: 30, w2: [{ b1: 60000, b2: 5000 }], deps: [Object.assign({ age: 3, ssn: true }, d)] });
    eq(o.facts.nCTC, 1);
  });
});
base('Engine honors its own MFS inputs when they are set (mfsSpouseItemizes, spouseNoIncome, noValidSSN)', function () {
  eq(V(C({ year: '2026', fs: 'MFS', ageYou: 40, w2: [{ b1: 50000, b2: 0 }], mfsSpouseItemizes: true }), '12e'), 0);
  eq(V(C({ year: '2026', fs: 'MFS', ageYou: 40, sp65: true, spouseNoIncome: true, w2: [{ b1: 50000, b2: 0 }] }), '12e'), 16100 + 1650);
  eq(V(C({ year: '2026', fs: 'S', ageYou: 30, w2: [{ b1: 12000, b2: 0 }], noValidSSN: true }), '27a'), 0);
  assert.ok(has(C({ year: '2026', fs: 'S', ageYou: 70, you65: true, w2: [{ b1: 40000, b2: 0 }], noValidSSN: true }).pending, /valid SSN/));
});
base('Lines 17 and 20 are always zero and say so; default packs stay consistent', function () {
  const o = C({ year: '2026', fs: 'S', ageYou: 30, w2: [{ b1: 45000, b2: 4000 }] });
  eq(V(o, '17'), 0); assert.ok(/None supported/.test(o.lines['17'].src)); assert.ok(/Not computed/.test(o.lines['20'].src));
  assert.ok(E.TY === E.PACKS['2026']);
});

/* ====================== KNOWN v0.3 BUGS: expected to pass after the v0.4 patch ====================== */
bug('K1', 'Schedule SE must use only the self-employed person\'s own W-2 box 3 (spouse W-2 should not use up your wage-base room). MFJ, spouse W-2 box 3 = 170,000 -> SE tax 7,065 (v0.3 gives 3,137)', function () {
  // Room is 184,500 because the spouse's wages do not count for you. 46,175 x 15.3% = 7,064.775 -> 7,065.
  const o = C({ year: '2026', fs: 'MFJ', ageYou: 40, ageSp: 40, sc: { gross: 50000 }, w2: [{ b1: 170000, b2: 20000, b3: 170000, who: 'spouse' }] });
  eq(o.facts.seTax, 7065);
});
bug('K1b', 'Joint return with a W-2 and a business: if nobody said whose W-2 / whose business, hold a "mark whose" note; once labeled, no note', function () {
  const mk = function (who) { return C({ year: '2026', fs: 'MFJ', ageYou: 40, ageSp: 40, sc: { gross: 50000, who: who }, w2: [{ b1: 170000, b2: 20000, b3: 170000, who: who }] }); };
  assert.ok(has(mk(undefined).pending, /whose/i), 'no "mark whose" note for unlabeled W-2');
  assert.ok(!has(mk('you').pending, /whose/i), 'note should not appear once labeled');
});
bug('K2', 'reader.js must extract W-2 box 3 (Social Security wages) from a PDF', function () {
  const it = function (s, x, y) { return { s: s, x: x, y: y, w: 120, page: 1 }; };
  const r = READER.read([it('Form W-2 Wage and Tax Statement', 50, 700), it('1 Wages, tips, other compensation', 50, 600), it('50,000.00', 55, 585),
    it('2 Federal income tax withheld', 300, 600), it('5,000.00', 305, 585), it('3 Social security wages', 50, 550), it('48,000.00', 55, 535)]);
  eq(r.type, 'w2'); eq(r.fields.b1.v, 50000); eq(r.fields.b2.v, 5000);   // boxes 1 and 2 already work in v0.3
  assert.ok(r.fields.b3 && r.fields.b3.v === 48000, 'box 3 not extracted');
});
bug('K3', 'Child residency is "more than half the year": exactly 6 months must NOT qualify (v0.3 uses >= 6)', function () {
  const o = C({ year: '2026', fs: 'HOH', ageYou: 30, w2: [{ b1: 30000, b2: 1000 }], deps: [{ age: 5, months: 6, ssn: true }] });
  eq(o.facts.nCTC, 0); eq(o.facts.nEIC, 0); eq(V(o, '19'), 0);
});
bug('K4a', 'mfsFlags() keeps "lived apart the last 6 months" (EIC) separate from "lived apart ALL year" (Social Security)', function () {
  assert.strictEqual(typeof E.mfsFlags, 'function', 'engine.js has no mfsFlags()');
  const f = E.mfsFlags({ apart: true, apartAll: false });
  eq(f.mfsEICok, true); eq(f.mfsApart, false);
  eq(E.mfsFlags({ apart: true, apartAll: true }).mfsApart, true);
});
bug('K4b', 'template input() must not feed the 6-month answer into mfsApart (the all-year rule)', function () {
  const m = inputBody.match(/mfsApart:([^,}]+)/); assert.ok(m, 'mfsApart not set in input()');
  assert.ok(!/fsQ\.apart===true/.test(m[1]), 'mfsApart still uses fsQ.apart (the last-6-months answer): ' + m[1]);
});
bug('K5', 'Dead inputs: input() must set a value for noValidSSN (or youNoSSN/spNoSSN), mfsSpouseItemizes and spouseNoIncome', function () {
  const need = { noValidSSN: ['noValidSSN', 'youNoSSN'], mfsSpouseItemizes: ['mfsSpouseItemizes'], spouseNoIncome: ['spouseNoIncome'] };
  const dead = Object.keys(need).filter(function (k) { return !need[k].some(function (n) { return new RegExp('\\b' + n + '\\s*:').test(inputBody); }); });
  eq(dead.join(','), '');
});
bug('K6', 'Child tax credit needs a valid SSN for you (or one spouse on a joint return): single parent with no SSN gets 500, not 2,200', function () {
  const mk = function (I) { return C(Object.assign({ year: '2026', fs: 'HOH', ageYou: 30, w2: [{ b1: 60000, b2: 5000 }], deps: [{ age: 5, months: 12, ssn: true }] }, I)); };
  const o = mk({ youNoSSN: true });
  eq(o.facts.nCTC, 0); eq(V(o, '19'), 500); eq(V(o, '28'), 0);
});
base('Guard: joint return keeps the child tax credit when only one spouse lacks a valid SSN', function () {
  const j = C({ year: '2026', fs: 'MFJ', ageYou: 30, ageSp: 30, youNoSSN: true, w2: [{ b1: 60000, b2: 5000 }], deps: [{ age: 5, months: 12, ssn: true }] });
  eq(j.facts.nCTC, 1);   // one spouse with a valid SSN is enough (P.L. 119-21)
});
bug('K7', 'EIC for married filing separately needs a qualifying child (separated-spouse rule): MFS, no children, lived apart -> EIC 0 (v0.3 gives 575)', function () {
  eq(V(C({ year: '2026', fs: 'MFS', ageYou: 30, w2: [{ b1: 12000, b2: 0 }], mfsEICok: true }), '27a'), 0);
});
bug('K8a', 'Additional Medicare Tax warning for high W-2 wages alone (single, 220,000 wages)', function () {
  assert.ok(has(C({ year: '2026', fs: 'S', ageYou: 40, w2: [{ b1: 220000, b2: 40000 }] }).pending, /Additional Medicare/));
});
bug('K8b', 'Additional Medicare Tax threshold for married filing separately is 125,000, not 200,000 (wages 130,000 + profit 20,000)', function () {
  assert.ok(has(C({ year: '2026', fs: 'MFS', ageYou: 40, w2: [{ b1: 110000, b2: 15000, b3: 110000 }], sc: { gross: 20000 } }).pending, /Additional Medicare/));
});
base('Guard: no Additional Medicare warning at 150,000 single wages (no over-warning)', function () {
  assert.ok(!has(C({ year: '2026', fs: 'S', ageYou: 40, w2: [{ b1: 150000, b2: 20000 }] }).pending, /Additional Medicare/));
});
bug('K9a', 'Net Investment Income Tax (Form 8960) warning: MFJ wages 300,000 + dividends 80,000', function () {
  assert.ok(has(C({ year: '2026', fs: 'MFJ', ageYou: 50, ageSp: 50, w2: [{ b1: 300000, b2: 60000 }], div: [{ b1a: 80000, b1b: 80000 }] }).pending, /Net Investment Income/));
});
base('Guard: no NIIT warning without investment income, or when AGI is under the 250,000 MFJ line', function () {
  assert.ok(!has(C({ year: '2026', fs: 'MFJ', ageYou: 50, ageSp: 50, w2: [{ b1: 300000, b2: 60000 }] }).pending, /Net Investment Income/));
  assert.ok(!has(C({ year: '2026', fs: 'MFJ', ageYou: 50, ageSp: 50, w2: [{ b1: 200000, b2: 30000 }], div: [{ b1a: 30000, b1b: 30000 }] }).pending, /Net Investment Income/));
});
bug('K10', 'Schedule A limit note uses the status-specific 37% bracket start: single 640,600 / MFJ 768,700 / MFS 384,350 (v0.3 prints 384,350 for everyone)', function () {
  const note = function (fs) { return C({ year: '2026', fs: fs, ageYou: 40, w2: [{ b1: 90000, b2: 10000 }], wantItemize: true, itemized: 50000 }).forms['Schedule A']; };
  assert.ok(/640,600/.test(note('S')) && !/384,350/.test(note('S')), note('S'));
  assert.ok(/768,700/.test(note('MFJ')), note('MFJ'));
  assert.ok(/384,350/.test(note('MFS')), note('MFS'));
});
bug('K11', 'A 2025 return must not say "New for 2026" (Schedule A note, Schedule EIC note)', function () {
  const n = C({ year: '2025', fs: 'S', ageYou: 40, w2: [{ b1: 90000, b2: 10000 }], wantItemize: true, itemized: 30000 }).forms['Schedule A'];
  assert.ok(!/2026/.test(n), n);
  const e = C({ year: '2025', fs: 'HOH', ageYou: 30, w2: [{ b1: 25000, b2: 0 }], deps: [{ age: 5, months: 12, ssn: true }] }).forms['Schedule EIC'];
  assert.ok(e && !/2026/.test(e), String(e));
});
bug('K12', 'Credit labels read amounts from the year pack (custom pack with CTC 2,500, ACTC 1,800, floor 3,000)', function () {
  const P = structuredClone(P26); P.ctc = 2500; P.actc = 1800; P.actcFloor = 3000;
  const o = E.compute({ year: '2026', fs: 'HOH', ageYou: 30, w2: [{ b1: 30000, b2: 1200 }], deps: [{ age: 5, months: 12, ssn: true }] }, P);
  assert.ok(/\$2,500/.test(o.lines['19'].src), o.lines['19'].src);
  assert.ok(/\$3,000/.test(o.lines['28'].src) && /\$1,800/.test(o.lines['28'].src), o.lines['28'].src);
});
bug('K13', 'EIC message for married filing separately names the return year (2025 return must say 2025)', function () {
  const o = C({ year: '2025', fs: 'MFS', ageYou: 30, w2: [{ b1: 12000, b2: 0 }], mfsEICok: false });
  assert.ok(has(o.notes, /last 6 months of 2025/), o.notes.join(' | '));
});
bug('K14', '1099-R code check matches code 1 only: a typed code "12" must not trigger the 10% early-distribution tax', function () {
  const o = C({ year: '2026', fs: 'S', ageYou: 40, w2: [{ b1: 30000, b2: 0 }], r: [{ b1: 10000, b2a: 10000, code: '12' }] });
  eq(o.forms['Form 5329'], undefined);
  eq(V(C({ year: '2026', fs: 'S', ageYou: 40, w2: [{ b1: 30000, b2: 0 }], r: [{ b1: 10000, b2a: 10000, code: '1' }] }), '23'), 1000);   // real code 1 still works
});
bug('K15a', 'No external network references in template.html (Google Fonts removed)', function () { assert.ok(!/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(TPL)); });
bug('K15b', 'template.html carries a Content-Security-Policy meta tag with connect-src \'none\'', function () { assert.ok(/http-equiv="Content-Security-Policy"[^>]*connect-src 'none'/.test(TPL)); });
bug('K15c', 'package.json exists with a test script; scripts take inputs from env vars or node_modules, not absolute require() paths', function () {
  const pj = JSON.parse(fs.readFileSync(path.join(DIR, 'package.json'), 'utf8')); assert.ok(pj.scripts && pj.scripts.test);
  const files = [path.join(DIR, 'build.js')].concat(fs.readdirSync(path.join(DIR, 'tests')).filter(function (f) { return /\.js$/.test(f); }).map(function (f) { return path.join(DIR, 'tests', f); }));
  const bad = files.filter(function (f) { return /require\(['"]\//.test(fs.readFileSync(f, 'utf8')); }).map(function (f) { return path.basename(f); });
  eq(bad.join(','), '');
  assert.ok(/process\.env\.TAXTXT/.test(fs.readFileSync(path.join(DIR, 'tests', 'verify.js'), 'utf8')), 'verify.js ignores TAXTXT');
  assert.ok(/node_modules/.test(fs.readFileSync(path.join(DIR, 'build.js'), 'utf8')), 'build.js has no node_modules default');
});

/* ====================== report ====================== */
let bp = 0, bf = 0, kp = 0, kf = 0;
results.forEach(function (r) {
  if (r.kind === 'BASELINE') { r.ok ? bp++ : bf++; console.log((r.ok ? 'PASS        ' : 'FAIL        ') + r.name + (r.ok ? '' : '\n              -> ' + r.msg)); }
  else { r.ok ? kp++ : kf++; console.log((r.ok ? 'FIXED       ' : 'KNOWN-BUG   ') + r.name + (r.ok ? '' : '\n              -> ' + r.msg)); }
});
console.log('\nengine under test: ' + path.join(DIR, 'engine.js'));
console.log('BASELINE  : ' + bp + ' passed, ' + bf + ' failed (of ' + (bp + bf) + ')');
console.log('KNOWN-BUG : ' + kf + ' reproduced (failing), ' + kp + ' fixed (passing) (of ' + (kp + kf) + ')');
process.exit(bf > 0 || (process.env.STRICT && kf > 0) ? 1 : 0);
