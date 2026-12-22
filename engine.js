/* Canon 1040 Guide - TY2026 engine. Pure functions, no network.
   Sources: 2026 Instructions for Form 1040 (IRS draft dated Nov 24, 2026) and Rev. Proc. 2025-32. */
var PACK2026 = {
  id: "2026", status: "draft", lineMap: {},
  year: 2026,
  verified: "Dec 12, 2026",
  source: "2026 Form 1040 Instructions (IRS draft, Nov 24 2026) + Rev. Proc. 2025-32",
  std: { S: 16100, MFJ: 32200, MFS: 16100, HOH: 24150, QSS: 32200 },
  addlStd: { S: 2050, HOH: 2050, MFJ: 1650, MFS: 1650, QSS: 1650 },
  depStdMin: 1350, depStdAdd: 450,
  seniorBornBefore: "1962-01-02",
  // [top of bracket, rate]
  brackets: {
    S:   [[12400,.10],[50400,.12],[105700,.22],[201775,.24],[256225,.32],[640600,.35],[Infinity,.37]],
    MFS: [[12400,.10],[50400,.12],[105700,.22],[201775,.24],[256225,.32],[384350,.35],[Infinity,.37]],
    MFJ: [[24800,.10],[100800,.12],[211400,.22],[403550,.24],[512450,.32],[768700,.35],[Infinity,.37]],
    HOH: [[17700,.10],[67450,.12],[105700,.22],[201750,.24],[256200,.32],[640600,.35],[Infinity,.37]]
  },
  qdcg0: { S: 49450, MFS: 49450, MFJ: 98900, QSS: 98900, HOH: 66200 },
  qdcg15: { S: 545500, MFS: 306850, MFJ: 613700, QSS: 613700, HOH: 579600 },
  ctc: 2200, actc: 1700, odc: 500, ctcPhase: { MFJ: 400000, other: 200000 }, actcFloor: 2500,
  eic: { rate: [.0765,.34,.40,.45], po: [.0765,.1598,.2106,.2106], max: [664,4427,7316,8231],
         earnAmt: [8680,13020,18290,18290], thOther: [10860,23890,23890,23890], thMFJ: [18140,31160,31160,31160],
         invLimit: 12200 },
  ss: { base: { S: 25000, HOH: 25000, QSS: 25000, MFS: 25000, MFJ: 32000 }, adj: { S: 9000, HOH: 9000, QSS: 9000, MFS: 9000, MFJ: 12000 } },
  sli: { max: 2500, start: { MFJ: 175000, other: 85000 }, range: { MFJ: 30000, other: 15000 } },
  educator: 350,
  tips: { max: 25000, phase: { MFJ: 300000, other: 150000 } },
  overtime: { max: { MFJ: 25000, other: 12500 }, phase: { MFJ: 300000, other: 150000 } },
  car: { max: 10000, phase: { MFJ: 200000, other: 100000 } },
  senior: { per: 6000, phase: { MFJ: 150000, other: 75000 }, rate: .06 },
  charity: { S: 1000, HOH: 1000, MFS: 1000, QSS: 1000, MFJ: 2000 },
  seBase: 184500, qbiTh: { S: 201750, HOH: 201750, QSS: 201750, MFS: 201775, MFJ: 403500 }, qbiMin: 400, mileage: 0.725,
  schBThreshold: 1500,
  // Form 8880 saver's credit (IRS Notice 2025-67 top limits; joint = 2x and HOH = 1.5x the single tiers by law). From 2027 the Saver's Match replaces it: drop "saver" from a 2027 pack.
  saver: { tiers: { MFJ: [48500, 52500, 80500], HOH: [36375, 39375, 60375], other: [24250, 26250, 40250] }, max: 2000 }
};
var PACK2025 = {
  id: "2025", status: "final", year: 2025,
  verified: "Dec 12, 2026",
  source: "2025 Form 1040 Instructions + Rev. Proc. 2024-40 + P.L. 119-21 (OBBBA 2025 standard deduction & Schedule 1-A)",
  lineMap: { "13a": "13b", "13b": "13a", "12f": null, "24a": "24", "32a": "32" },
  std: { S: 15750, MFJ: 31500, MFS: 15750, HOH: 23625, QSS: 31500 },
  addlStd: { S: 2000, HOH: 2000, MFJ: 1600, MFS: 1600, QSS: 1600 },
  depStdMin: 1350, depStdAdd: 450,
  seniorBornBefore: "1961-01-02",
  brackets: {
    S:   [[11925,.10],[48475,.12],[103350,.22],[197300,.24],[250525,.32],[626350,.35],[Infinity,.37]],
    MFS: [[11925,.10],[48475,.12],[103350,.22],[197300,.24],[250525,.32],[375800,.35],[Infinity,.37]],
    MFJ: [[23850,.10],[96950,.12],[206700,.22],[394600,.24],[501050,.32],[751600,.35],[Infinity,.37]],
    HOH: [[17000,.10],[64850,.12],[103350,.22],[197300,.24],[250500,.32],[626350,.35],[Infinity,.37]]
  },
  qdcg0: { S: 48350, MFS: 48350, MFJ: 96700, QSS: 96700, HOH: 64750 },
  qdcg15: { S: 533400, MFS: 300000, MFJ: 600050, QSS: 600050, HOH: 566700 },
  ctc: 2200, actc: 1700, odc: 500, ctcPhase: { MFJ: 400000, other: 200000 }, actcFloor: 2500,
  eic: { rate: [.0765,.34,.40,.45], po: [.0765,.1598,.2106,.2106], max: [649,4328,7152,8046],
         earnAmt: [8490,12730,17880,17880], thOther: [10620,23350,23350,23350], thMFJ: [17730,30470,30470,30470],
         invLimit: 11950 },
  ss: { base: { S: 25000, HOH: 25000, QSS: 25000, MFS: 25000, MFJ: 32000 }, adj: { S: 9000, HOH: 9000, QSS: 9000, MFS: 9000, MFJ: 12000 } },
  sli: { max: 2500, start: { MFJ: 170000, other: 85000 }, range: { MFJ: 30000, other: 15000 } },
  educator: 300,
  tips: { max: 25000, phase: { MFJ: 300000, other: 150000 } },
  overtime: { max: { MFJ: 25000, other: 12500 }, phase: { MFJ: 300000, other: 150000 } },
  car: { max: 10000, phase: { MFJ: 200000, other: 100000 } },
  senior: { per: 6000, phase: { MFJ: 150000, other: 75000 }, rate: .06 },
  charity: null,
  seBase: 176100, qbiTh: { S: 197300, HOH: 197300, QSS: 197300, MFS: 197300, MFJ: 394600 }, qbiMin: 0, mileage: 0.70,
  schBThreshold: 1500,
  saver: { tiers: { MFJ: [47500, 51000, 79000], HOH: [35625, 38250, 59250], other: [23750, 25500, 39500] }, max: 2000 }
};
var PACKS = { "2026": PACK2026, "2025": PACK2025 };
var TY = PACK2026;


function r(n){ return Math.round(n); }                       // whole-dollar rounding (half up for positives)
function half(n){ return Math.floor(n + 0.5); }
function num(v){ var n = parseFloat(String(v == null ? "" : v).replace(/[$,\s]/g, "")); return isFinite(n) ? n : 0; }
function bk(fs){ return fs === "QSS" ? "MFJ" : fs; }
// Two different "lived apart" tests: EIC needs the last 6 months, the Social Security worksheet needs ALL year.
function mfsFlags(q){ q = q || {}; return { mfsEICok: q.apart === true || q.apartAll === true || q.apartAllYear === true, mfsApart: q.apartAll === true || q.apartAllYear === true }; }
/* Form 8880 saver's credit. I.saver = { iraYou, iraSp, distYou, distSp, studentYou, studentSp }; W-2 field ret = box 12 D/E/G/AA/BB total */
function saverCredit(I, AGI, fs, TY, out){
  var v = I.saver || {}, T = TY.saver; if (!T) return 0;
  var retYou = 0, retSp = 0;
  (I.w2 || []).forEach(function(w){ if (fs === "MFJ" && w2Who(w) === "spouse") retSp += num(w.ret); else retYou += num(w.ret); });
  var cYou = retYou + num(v.iraYou), cSp = fs === "MFJ" ? retSp + num(v.iraSp) : 0;
  if (cYou + cSp <= 0) return 0;
  if (I.claimable){ out.notes.push("Saver's credit isn't allowed if someone can claim you as a dependent."); return 0; }
  var key = fs === "MFJ" ? "MFJ" : fs === "HOH" ? "HOH" : "other", t = T.tiers[key];
  var rate = AGI <= t[0] ? .5 : AGI <= t[1] ? .2 : AGI <= t[2] ? .1 : 0;
  if (!rate){ out.notes.push("Saver's credit: your AGI is over $" + t[2].toLocaleString() + ", the limit for your filing status, so it's $0."); return 0; }
  var you = (num(I.ageYou) >= 18 || !I.ageYou) && !v.studentYou ? Math.min(T.max, Math.max(0, cYou - num(v.distYou))) : 0;
  var sp = fs === "MFJ" && (num(I.ageSp) >= 18 || !I.ageSp) && !v.studentSp ? Math.min(T.max, Math.max(0, cSp - num(v.distSp))) : 0;
  if (v.studentYou && cYou) out.notes.push("Full-time students can't take the saver's credit, so your contributions don't count.");
  if (!I.ageYou) out.pending.push("Enter your age: the saver's credit needs you to be 18 or older.");
  var k = r((you + sp) * rate);
  if (k > 0) out.forms["Form 8880"] = "Saver's credit: $" + r(you + sp) + " of retirement savings × " + rate * 100 + "% (rate for your AGI) = $" + k + ".";
  return k;
}
// Who a W-2 belongs to on a joint return: "you" or "spouse" (UI stores it as owner, tests use who). null = not marked.
function w2Who(w){ var x = w.who != null ? w.who : w.owner; return x === "spouse" ? "spouse" : (x === "you" ? "you" : null); }
function isEarlyCode(code){
  var s = String(code || "").trim().toUpperCase();
  if (!s) return false;
  return s.split(/[\s,\/]+/).some(function(tok){ return tok === "1" || /^1[A-Z]$/.test(tok) || /^[A-Z]1$/.test(tok); });
}

function bracketTax(ti, fs, P){
  var b = (P||TY).brackets[bk(fs)], tax = 0, lo = 0;
  for (var i = 0; i < b.length; i++){ var hi = b[i][0]; if (ti > lo){ tax += (Math.min(ti, hi) - lo) * b[i][1]; } lo = hi; }
  return tax;
}
// Tax Table (under $100,000) uses the midpoint of each row; Tax Computation Worksheet at $100,000+.
function taxOn(ti, fs, P){
  ti = Math.max(0, Math.floor(ti));
  if (ti >= 100000) return half(bracketTax(ti, fs, P));
  var mid;
  if (ti < 5) return 0;
  else if (ti < 15) mid = 10;
  else if (ti < 25) mid = 20;
  else if (ti < 3000) mid = Math.floor(ti / 25) * 25 + 12.5;
  else mid = Math.floor(ti / 50) * 50 + 25;
  return half(bracketTax(mid, fs, P));
}
// Qualified Dividends and Capital Gain Tax Worksheet (Line 16)
function qdcgTax(ti, qd, cg, fs, P){
  var TY = P || PACK2026;
  var L1 = ti, L4 = qd + Math.max(0, cg);
  if (L4 <= 0) return { tax: taxOn(ti, fs, TY), used: false };
  var L5 = Math.max(0, L1 - L4), L7 = Math.min(L1, TY.qdcg0[fs]), L8 = Math.min(L5, L7), L9 = L7 - L8;
  var L10 = Math.min(L1, L4), L12 = L10 - L9, L14 = Math.min(L1, TY.qdcg15[fs]), L15 = L5 + L9;
  var L16 = Math.max(0, L14 - L15), L17 = Math.min(L12, L16), L18 = L17 * .15, L20 = L10 - (L9 + L17), L21 = L20 * .20;
  var L22 = taxOn(L5, fs, TY), L23 = L18 + L21 + L22, L24 = taxOn(L1, fs, TY);
  return { tax: half(Math.min(L23, L24)), used: true, at0: L9, at15: L17, at20: L20 };
}
// EIC Table lookup equivalent (rows of $50; first row $1-$49)
function eicLookup(x, k, fs, P){
  var E = (P||PACK2026).eic; x = Math.floor(x); if (x <= 0) return 0;
  var lo = x < 50 ? 1 : Math.floor(x / 50) * 50, hi = x < 50 ? 50 : lo + 50, mid = (lo + hi) / 2;
  var th = (fs === "MFJ" ? E.thMFJ : E.thOther)[k];
  var c = (hi > E.earnAmt[k]) ? E.max[k] : Math.min(E.rate[k] * mid, E.max[k]);
  if (lo >= th) c = Math.max(0, Math.min(c, E.max[k] - E.po[k] * (mid - th)));
  return half(c);
}
function ssTaxable(benefits, otherInc, taxExempt, adjustments, fs, mfsLivedApart, P){
  var TY = P || PACK2026;
  if (benefits <= 0) return { taxable: 0, lines: {} };
  var L2 = benefits * .5, L5 = L2 + otherInc + taxExempt, L8 = L5 - adjustments;
  if (L8 <= 0) return { taxable: 0 };
  var base = TY.ss.base[fs], adj = TY.ss.adj[fs];
  if (fs === "MFS" && !mfsLivedApart){ return { taxable: r(Math.min(L8 * .85, benefits * .85)) }; }
  if (base >= L8) return { taxable: 0 };
  var L10 = L8 - base, L12 = Math.max(0, L10 - adj), L13 = Math.min(L10, adj), L14 = Math.min(L2, L13 / 2);
  var L16 = L14 + L12 * .85, L17 = benefits * .85;
  return { taxable: r(Math.min(L16, L17)) };
}
function phaseDown(amount, magi, threshold, per1000){ // reduce by $per1000 for each $1,000 (or part) over threshold
  if (magi <= threshold) return amount;
  return Math.max(0, amount - Math.ceil((magi - threshold) / 1000) * per1000);
}

/* compute(input) -> { lines, notes, pending, stops }
   Every value carries a source so the UI can show where it came from. */
function compute(I, P){
  var TY = P || PACKS[I.year] || PACK2026;
  function lineNo(id){ return (id in TY.lineMap) ? TY.lineMap[id] : id; }
  var fs = I.fs, mfj = fs === "MFJ", key = mfj ? "MFJ" : "other";
  // Valid-SSN flags. The older I.noValidSSN means nobody on the return has a valid SSN.
  var youNoSSN = !!(I.youNoSSN || I.noValidSSN), spNoSSN = mfj && !!(I.spNoSSN || I.noValidSSN);
  var anyNoSSN = youNoSSN || spNoSSN;                          // EIC: every filer needs a valid SSN
  var ctcSSNok = mfj ? !(youNoSSN && spNoSSN) : !youNoSSN;     // CTC/ACTC: one spouse is enough on a joint return (P.L. 119-21)
  var out = { lines: {}, notes: [], pending: [], stops: [], forms: {} };
  function L(id, label, val, src){ out.lines[id] = { no: lineNo(id), label: label, v: r(val), src: src }; return r(val); }
  function form(name, why){ out.forms[name] = why; }

  // ---------- Income ----------
  var w2 = I.w2 || [], wages = 0, w2wh = 0, ot = 0, tipsW2 = 0;
  w2.forEach(function(w){ wages += num(w.b1); w2wh += num(w.b2); ot += num(w.tt); tipsW2 += num(w.tp); });
  var L1a = L("1a", "Wages (W-2 box 1, all W-2s)", wages, "W-2 box 1");
  var L1z = L("1z", "Total wages and earned income", L1a + num(I.otherEarned), "Line 1a + other earned lines");
  var int = I.int || [], taxInt = 0, exInt = 0, intWh = 0;
  int.forEach(function(d){ taxInt += num(d.b1) + num(d.b3); exInt += num(d.b8); intWh += num(d.b4); });
  var div = I.div || [], ordDiv = 0, qualDiv = 0, cgd = 0, divWh = 0;
  div.forEach(function(d){ ordDiv += num(d.b1a); qualDiv += num(d.b1b); cgd += num(d.b2a); divWh += num(d.b4); });
  L("2a", "Tax-exempt interest", exInt, "1099-INT box 8");
  var L2b = L("2b", "Taxable interest", taxInt, "1099-INT boxes 1 + 3");
  L("3a", "Qualified dividends", qualDiv, "1099-DIV box 1b");
  var L3b = L("3b", "Ordinary dividends", ordDiv, "1099-DIV box 1a");
  if (L2b > TY.schBThreshold || L3b > TY.schBThreshold) form("Schedule B", "Interest or ordinary dividends over $" + TY.schBThreshold.toLocaleString() + " must be listed by payer on Schedule B.");
  var R = I.r || [], iraG = 0, iraT = 0, penG = 0, penT = 0, rWh = 0, early = 0;
  R.forEach(function(d){
    var g = num(d.b1), t = d.b2aBlank ? null : num(d.b2a);
    if (t === null){ out.pending.push("A 1099-R has box 2a blank (taxable amount not determined). The taxable part needs the Simplified Method Worksheet or Form 8606. The full box 1 is used here as a placeholder."); t = g; }
    if (String(d.code||"").indexOf("G") >= 0){ t = 0; out.notes.push("1099-R code G (direct rollover): gross amount shown, taxable $0. Write 'Rollover' next to line 4b/5b."); }
    if (d.ira){ iraG += g; iraT += t; } else { penG += g; penT += t; }
    rWh += num(d.b4);
    if (isEarlyCode(d.code)){ early += t; }
  });
  L("4a", "IRA distributions", iraG, "1099-R box 1 (IRA/SEP/SIMPLE box checked)");
  var L4b = L("4b", "IRA distributions, taxable", iraT, "1099-R box 2a");
  L("5a", "Pensions and annuities", penG, "1099-R box 1");
  var L5b = L("5b", "Pensions and annuities, taxable", penT, "1099-R box 2a");
  var L7a = L("7a", "Capital gain distributions (box 7b checked; no Schedule D)", cgd, "1099-DIV box 2a");
  var unemp = 0, gWh = 0; (I.g || []).forEach(function(d){ unemp += num(d.b1); gWh += num(d.b4); });
  var otherInc = num(I.otherIncome);
  // Schedule C (simple sole proprietor, cash basis)
  var scNet = 0, halfSE = 0, seTax = 0, sc = I.sc;
  if (sc){
    var miles = num(sc.miles) * TY.mileage, ho = 0;
    var gross = num(sc.gross) - num(sc.returns) - num(sc.cogs);
    var exp = ["ads","contract","insurance","legal","office","supplies","phone","rent","travel","other"].reduce(function(t,k){ return t + num(sc[k]); }, 0) + num(sc.meals) * .5 + miles;
    var tent = gross - exp;
    if (num(sc.sqft) > 0){ ho = Math.min(Math.min(num(sc.sqft), 300) * 5, Math.max(0, tent)); }
    scNet = r(tent - ho);
    form("Schedule C", "Profit or loss from your business: income $" + r(gross) + " minus expenses $" + r(exp + ho) + (miles ? " (incl. " + num(sc.miles) + " miles × $" + TY.mileage + ")" : "") + (ho ? " and simplified home office $" + r(ho) : "") + ".");
    if (scNet < 0) out.notes.push("Your business shows a loss of $" + r(-scNet) + ". It reduces your other income here, but at-risk and hobby-loss rules can limit that. Check the Schedule C instructions.");
    var seBaseAmt = scNet * .9235;
    if (seBaseAmt >= 400){
      // Only the self-employed person's own W-2 wages use up the SS wage base. sc.who and w.who/w.owner are "you" (default) or "spouse".
      var seWho = sc.who === "spouse" ? "spouse" : "you";
      var ownW2 = (I.w2 || []).filter(function(w){ return (w2Who(w) || "you") === seWho; });
      if (mfj && (I.w2 || []).length && (sc.who == null || (I.w2 || []).some(function(w){ return w2Who(w) == null; }))) out.pending.push("Mark whose W-2 each one is (yours or your spouse's) and whose business this is. Schedule SE only counts the Social Security wages of the person who ran the business. Until you mark them, each W-2 is treated as yours and the business as yours.");
      var ssWages = ownW2.reduce(function(t,w){ return t + num(w.b3) + num(w.b7); }, 0);
      var ssRoom = Math.max(0, TY.seBase - ssWages);
      seTax = half(Math.min(seBaseAmt, ssRoom) * .124 + seBaseAmt * .029);
      halfSE = half(seTax / 2);
      form("Schedule SE", "Self-employment tax: 15.3% on 92.35% of your profit ($" + r(seBaseAmt) + "). Half of it ($" + halfSE + ") is deducted on Schedule 1.");
      if (ownW2.length && !(ownW2.some(function(w){ return num(w.b3) > 0; }))) out.pending.push("Enter W-2 box 3 (Social Security wages) on your own W-2. Schedule SE needs it if your wages plus business profit could pass $" + TY.seBase.toLocaleString() + ".");
    }
  }
  var addlMedTh = mfj ? 250000 : (fs === "MFS" ? 125000 : 200000);
  var medBase = L1z + Math.max(0, scNet * .9235);
  if (medBase > addlMedTh){
    out.pending.push("Wages and/or self-employment income exceed $" + addlMedTh.toLocaleString() + ", so Additional Medicare Tax (0.9%, Form 8959) may apply. Held at $0 here.");
    form("Form 8959", "0.9% Additional Medicare Tax on wages and self-employment income above $" + addlMedTh.toLocaleString() + ". Held at $0 here; not figured.");
  }
  var L8 = L("8", "Additional income (Schedule 1, line 10)", unemp + otherInc + scNet, "Schedule 1: unemployment (1099-G box 1)" + (sc ? " + business profit (Schedule C)" : "") + " + other");
  if (unemp > 0 || otherInc > 0 || sc) form("Schedule 1", "Unemployment, business profit or other income goes on Schedule 1, Part I.");

  // ---------- Adjustments (Schedule 1 Part II), before student loan interest ----------
  var educ = Math.min(num(I.educatorYou), TY.educator) + (mfj ? Math.min(num(I.educatorSpouse), TY.educator) : 0);
  var hsa = num(I.hsaDeduction);
  var preAdj = educ + hsa + halfSE + num(I.otherAdj);

  // Social Security (needs income before SS + adjustments other than student loan interest)
  var ssa = 0, ssWh = 0; (I.ssa || []).forEach(function(d){ ssa += num(d.b5); ssWh += num(d.b6); });
  var otherForSS = L1z + L2b + L3b + L4b + L5b + L7a + L8;
  var mfsApartAllYear = I.mfsApartAllYear !== undefined ? !!I.mfsApartAllYear : !!I.mfsApart;
  var ssr = ssTaxable(ssa, otherForSS, exInt, preAdj, fs, mfsApartAllYear, TY);
  L("6a", "Social Security benefits", ssa, "SSA-1099 box 5");
  var L6b = L("6b", "Social Security, taxable", ssr.taxable, "Social Security Benefits Worksheet (1040 instructions)");
  var L9 = L("9", "Total income", L1z + L2b + L3b + L4b + L5b + L6b + L7a + L8, "Lines 1z+2b+3b+4b+5b+6b+7a+8");

  // Student loan interest worksheet (Schedule 1 line 21)
  var sli = 0;
  if (num(I.sli) > 0){
    if (fs === "MFS"){ out.notes.push("Student loan interest can't be deducted when married filing separately."); }
    else if (I.claimable){ out.notes.push("Student loan interest can't be deducted if someone can claim you as a dependent."); }
    else {
      var magi = L9 - preAdj, base = Math.min(num(I.sli), TY.sli.max), st = TY.sli.start[key], rg = TY.sli.range[key];
      var frac = magi > st ? Math.min(1, Math.round(((magi - st) / rg) * 1000) / 1000) : 0;
      sli = r(base - base * frac);
    }
  }
  var adj = preAdj + sli;
  if (adj > 0) form("Schedule 1", "Income and adjustments (business profit, educator, HSA, half of SE tax, student loan interest) go on Schedule 1.");
  if (hsa > 0) form("Form 8889", "HSA deduction comes from Form 8889 line 13. This app takes that number; it does not fill out Form 8889.");
  var L10 = L("10", "Adjustments to income (Schedule 1, line 26)", adj, "Educator $" + r(educ) + " + HSA $" + r(hsa) + (halfSE ? " + half of SE tax $" + halfSE : "") + " + student loan interest $" + sli + (num(I.otherAdj) ? " + other $" + r(num(I.otherAdj)) : ""));
  var AGI = L("11a", "Adjusted gross income (AGI)", L9 - L10, "Line 9 − line 10");

  // ---------- Deductions ----------
  var boxes = (I.you65 ? 1 : 0) + (I.youBlind ? 1 : 0) + (mfj || fs === "MFS" && I.spouseNoIncome ? (I.sp65 ? 1 : 0) + (I.spBlind ? 1 : 0) : 0);
  var std;
  if (I.mfsSpouseItemizes){ std = 0; out.notes.push("Married filing separately and your spouse itemizes: your standard deduction is $0 (line 12b)."); }
  else if (I.claimable){
    var earned = L1z + scNet - halfSE;
    var L2w = earned > 900 ? earned + TY.depStdAdd : TY.depStdMin;
    std = Math.min(L2w, TY.std[fs]) + boxes * TY.addlStd[fs];
  } else std = TY.std[fs] + boxes * TY.addlStd[fs];
  var itemized = num(I.itemized), useItem = I.wantItemize && itemized > std;
  var L12e = L("12e", useItem ? "Itemized deductions (Schedule A)" : "Standard deduction", useItem ? itemized : std, useItem ? "Your Schedule A total (this app doesn't build Schedule A)" : "Standard deduction chart/worksheet" + (boxes ? " incl. " + boxes + " age/blind box(es)" : ""));
  if (I.wantItemize && !useItem) out.notes.push("Your itemized total ($" + r(itemized) + ") is not more than your standard deduction ($" + r(std) + "), so the standard deduction is used.");
  var topBracketStart = TY.brackets[bk(fs)][5][0];
  if (useItem) form("Schedule A", "You itemize. Enter Schedule A line 17." + (TY.year >= 2026 ? " New for " + TY.year + ": charitable gifts only count above 0.5% of AGI, and the 2/37 overall itemized deduction limit applies above $" + topBracketStart.toLocaleString() + " of taxable income for your filing status." : ""));
  var L12f = L("12f", "Charitable cash gifts (non-itemizers)", useItem ? 0 : (TY.charity ? Math.min(num(I.charity), TY.charity[fs]) : 0), TY.charity ? "Cash gifts to qualified charities, max $" + TY.charity[fs] : "Not available for " + TY.year);

  // Schedule 1-A (MAGI = AGI for most people)
  var magiA = AGI, s1a = 0, s1aParts = [];
  var marriedSep = fs === "MFS";
  var tipsIn = tipsW2 + num(I.tipsOther);
  if (tipsIn > 0){
    if (marriedSep) out.notes.push("No tax on tips: married couples must file jointly to claim it.");
    else if (!I.tipOccupation) out.pending.push("Tips deduction held: confirm your job is on the IRS list of occupations that customarily received tips before 2025 (W-2 box 14b shows the Treasury Tipped Occupation Code).");
    else { var t = phaseDown(Math.min(tipsIn, TY.tips.max), magiA, TY.tips.phase[key], 100); s1a += t; s1aParts.push("tips $" + r(t)); }
  }
  var otIn = ot + num(I.otOther);
  if (otIn > 0){
    if (marriedSep) out.notes.push("No tax on overtime: married couples must file jointly to claim it.");
    else { var o = phaseDown(Math.min(otIn, TY.overtime.max[key]), magiA, TY.overtime.phase[key], 100); s1a += o; s1aParts.push("overtime $" + r(o)); }
  }
  if (num(I.carInt) > 0){
    if (!I.carQualifies) out.pending.push("Car loan interest held: the vehicle must be new (original use by you), final-assembled in the U.S., for personal use, with the loan taken out after 2024 and secured by the vehicle.");
    else { var c = phaseDown(Math.min(num(I.carInt), TY.car.max), magiA, TY.car.phase[key], 200); s1a += c; s1aParts.push("car loan interest $" + r(c)); }
  }
  var seniors = (I.you65 ? 1 : 0) + (mfj && I.sp65 ? 1 : 0);
  if (seniors > 0){
    if (marriedSep) out.notes.push("Enhanced senior deduction: married couples must file jointly to claim it.");
    else { var sd = Math.max(0, seniors * TY.senior.per - (magiA > TY.senior.phase[key] ? (magiA - TY.senior.phase[key]) * TY.senior.rate : 0));
      if (I.noValidSSN) out.pending.push("Senior deduction needs a valid SSN for each 65+ person.");
      else { s1a += sd; s1aParts.push("senior $" + r(sd)); } }
  }
  var L13a = L("13a", "Additional deductions (Schedule 1-A)", s1a, s1aParts.length ? s1aParts.join(" + ") : "None");
  if (s1a > 0) form("Schedule 1-A", "Tips, overtime, car loan interest and the senior deduction are figured on Schedule 1-A, then carried to line 13a.");
  var qbid = 0, qbiSrc = "None";
  if (scNet > 0){
    var qbi = scNet - halfSE, tiBefore = Math.max(0, AGI - L12e - L12f - L13a), ncg = qualDiv + Math.max(0, cgd);
    if (tiBefore > TY.qbiTh[fs]){ out.pending.push("Your income is over the simple QBI limit ($" + TY.qbiTh[fs].toLocaleString() + "), so the qualified business income deduction needs Form 8995-A. Held at $0 here, not because it's zero."); qbiSrc = "Held: needs Form 8995-A"; }
    else { qbid = Math.min(qbi * .2, Math.max(0, tiBefore - ncg) * .2);
      if (TY.qbiMin && qbi >= 1000 && qbid < TY.qbiMin){ qbid = Math.min(TY.qbiMin, tiBefore); qbiSrc = "Minimum $" + TY.qbiMin + " QBI deduction (new for " + TY.year + ")"; }
      else qbiSrc = "Form 8995: 20% of business income $" + r(qbi);
      qbid = r(qbid); if (qbid > 0) form("Form 8995", "Qualified business income deduction: up to 20% of your business profit (after half of SE tax)."); }
  }
  var L13b = L("13b", "Qualified business income deduction", qbid, qbiSrc);
  var L14 = L("14", "Total deductions", L12e + L12f + L13a + L13b, "Lines 12e + 12f + 13a + 13b");
  var TI = L("15", "Taxable income", Math.max(0, AGI - L14), "Line 11b − line 14");

  // ---------- Tax ----------
  var q = qdcgTax(TI, qualDiv, cgd, fs, TY);
  var L16 = L("16", "Tax", q.tax, q.used ? "Qualified Dividends and Capital Gain Tax Worksheet" : (TI < 100000 ? TY.year + " Tax Table" : TY.year + " Tax Computation Worksheet"));
  var niitTh = (mfj || fs === "QSS") ? 250000 : (fs === "MFS" ? 125000 : 200000);
  var nii = taxInt + ordDiv + Math.max(0, cgd);
  if (AGI > niitTh && nii > 0){
    out.pending.push("Your AGI ($" + r(AGI).toLocaleString() + ") is over the $" + niitTh.toLocaleString() + " Net Investment Income Tax (NIIT) threshold and you have investment income ($" + r(nii).toLocaleString() + "). Form 8960 (3.8% NIIT) may apply and is held at $0 here.");
    form("Form 8960", "3.8% Net Investment Income Tax when AGI exceeds $" + niitTh.toLocaleString() + " with investment income. Held at $0 here; not figured.");
  }
  var sch2a = 0;
  var L17 = L("17", "Amount from Schedule 2, Part I", sch2a, "None supported");
  var L18 = L("18", "Add lines 16 and 17", L16 + L17, "");

  // Child tax credit / ODC (Schedule 8812)
  var deps = I.deps || [], nCTC = 0, nODC = 0, nEIC = 0, ctcBlockedByParentSSN = false;
  deps.forEach(function(d){
    var age = num(d.age), lived = num(d.months) > 6 || d.bornThisYear || d.born2026;
    var qc = lived && (age < 19 || (age < 24 && d.student) || d.disabled) && !d.supportsSelf;
    if (qc && age < 17 && d.ssn){
      if (!ctcSSNok){ nODC++; ctcBlockedByParentSSN = true; }
      else nCTC++;
    }
    else if (qc || d.relative) nODC++;
    if (qc && d.ssnEIC !== false && d.ssn) nEIC++;
  });
  if (ctcBlockedByParentSSN) out.notes.push("Child tax credit requires a valid SSN for you (or at least one spouse if filing jointly) as well as the child (P.L. 119-21). Qualifying children were counted for the other-dependent credit instead.");
  var ctcRaw = nCTC * TY.ctc + nODC * TY.odc;
  var ctcAfter = phaseDown(ctcRaw, AGI, TY.ctcPhase[key], 50);
  // Form 8880 comes before the child tax credit limit (Schedule 3 credits reduce the tax CTC can use)
  var sv = saverCredit(I, AGI, fs, TY, out), svUse = Math.min(sv, L18);
  if (sv > svUse) out.notes.push("Part of your saver's credit ($" + r(sv - svUse) + ") is lost because your tax isn't big enough. It isn't refundable.");
  var L19 = L("19", "Child tax credit / credit for other dependents", Math.min(ctcAfter, Math.max(0, L18 - svUse)), nCTC + " child(ren) × $" + TY.ctc.toLocaleString() + " + " + nODC + " other × $" + TY.odc.toLocaleString() + (ctcAfter < ctcRaw ? ", reduced for income" : "") + ", limited to tax");
  if (ctcRaw > 0) form("Schedule 8812", "Figures the child tax credit, credit for other dependents and the refundable ACTC.");
  var L20 = L("20", "Schedule 3, line 8 (other credits)", svUse, svUse ? "Saver's credit $" + r(svUse) + " (Form 8880)" : "None computed here (see pending items)");
  if (svUse) form("Schedule 3", "Carries your saver's credit (Form 8880) to line 20.");
  var L22 = L("22", "Tax after credits", Math.max(0, L18 - L19 - L20), "Line 18 − lines 19, 20");
  var addl10 = early > 0 && !I.earlyException ? half(early * .10) : 0;
  if (early > 0){ form("Form 5329", "Early retirement distribution (1099-R code 1): 10% additional tax unless an exception applies."); if (I.earlyException) out.pending.push("You said an early-distribution exception applies. Confirm it on Form 5329 Part I."); }
  var L23 = L("23", "Other taxes (Schedule 2)", addl10 + seTax, [seTax ? "self-employment tax $" + seTax : "", addl10 ? "10% early-distribution tax $" + addl10 : ""].filter(Boolean).join(" + ") || "None");
  if (addl10 || seTax) form("Schedule 2", "Carries " + [seTax ? "self-employment tax" : "", addl10 ? "the 10% early-distribution tax" : ""].filter(Boolean).join(" and ") + " to line 23.");
  var L24 = L("24a", "Total tax", L22 + L23, "Line 22 + line 23");

  // ---------- Payments ----------
  var L25 = L("25d", "Federal income tax withheld", w2wh + intWh + divWh + rWh + gWh + ssWh, "W-2 box 2 + 1099 box 4s + SSA-1099 box 6");
  var L26 = L("26", TY.year + " estimated tax payments", num(I.estPaid), "Your payment records");
  // EIC
  var eic = 0, earnedInc = Math.max(0, L1z + scNet - halfSE), inv = taxInt + exInt + ordDiv + Math.max(0, cgd);
  if (I.wantEIC !== false){
    var k = Math.min(nEIC, 3), ok = true, why = [];
    if (inv > TY.eic.invLimit){ ok = false; why.push("investment income over $" + TY.eic.invLimit.toLocaleString()); }
    if (I.claimable){ ok = false; why.push("someone can claim you as a dependent"); }
    if (k === 0 && !(I.ageYou >= 25 && I.ageYou < 65) && !(mfj && I.ageSp >= 25 && I.ageSp < 65)){ ok = false; why.push("with no qualifying child you (or your spouse) must be 25–64"); }
    if (fs === "MFS" && (!I.mfsEICok || k === 0)){ ok = false; why.push("married filing separately only qualifies if you have a qualifying child and lived apart from your spouse for the last 6 months of " + TY.year); }
    if (anyNoSSN){ ok = false; why.push("you (and your spouse) need a valid SSN"); }
    if (ok && earnedInc > 0){
      var a = eicLookup(earnedInc, k, fs, TY), th = (mfj ? TY.eic.thMFJ : TY.eic.thOther)[k];
      eic = AGI >= th && AGI !== earnedInc ? Math.min(a, eicLookup(AGI, k, fs, TY)) : a;
      if (eic > 0) form(TY.year >= 2026 ? "Schedule 3-A / Schedule EIC" : "Schedule EIC", TY.year >= 2026 ? ("New for " + TY.year + ": refundable credits (EIC, ACTC) are reported through Schedule 3-A. Schedule EIC lists qualifying children.") : "Schedule EIC lists qualifying children.");
    } else if (!ok && earnedInc > 0 && earnedInc < 70000) out.notes.push("EIC not allowed: " + why.join("; ") + ".");
  }
  var L27 = L("27a", "Earned income credit (EIC)", eic, "EIC Worksheet + " + TY.year + " EIC Table, " + Math.min(nEIC,3) + " qualifying child(ren)");
  // ACTC
  var ctcPart = phaseDown(nCTC * TY.ctc, AGI, TY.ctcPhase[key], 50), unused = Math.max(0, Math.min(ctcAfter, ctcPart + nODC * TY.odc) - L19);
  unused = Math.min(unused, ctcPart);
  var actc = 0;
  if (nCTC > 0 && unused > 0){
    actc = Math.min(unused, nCTC * TY.actc, Math.max(0, (earnedInc - TY.actcFloor) * .15));
    actc = r(actc);
    if (nCTC >= 3 && actc < Math.min(unused, nCTC * TY.actc)) out.pending.push("With 3+ children you might get a bigger ACTC using Schedule 8812 Part II-B (based on Social Security and Medicare taxes withheld). Check it.");
  }
  var L28 = L("28", "Additional child tax credit (ACTC)", actc, "Schedule 8812 Part II-A: 15% of earned income over $" + TY.actcFloor.toLocaleString() + ", up to $" + TY.actc.toLocaleString() + " per child");
  var L32 = L("32a", "Total other payments and refundable credits", L27 + L28, "Lines 27a + 28 (+29–31 not computed)");
  var L33 = L("33", "Total payments", L25 + L26 + L32, "Lines 25d + 26 + 32a");
  if (L33 >= L24){ L("34", "Overpaid (refund)", L33 - L24, "Line 33 − line 24a"); out.result = { refund: r(L33 - L24) }; }
  else { L("37", "Amount you owe", L24 - L33, "Line 24a − line 33"); out.result = { owe: r(L24 - L33) }; }
  out.facts = { scNet: scNet, seTax: seTax, halfSE: halfSE, AGI: AGI, TI: TI, earned: earnedInc, nCTC: nCTC, nODC: nODC, nEIC: nEIC, invIncome: inv, saver: sv, saverUsed: svUse };
  return out;
}
if (typeof module !== "undefined") module.exports = { PACKS: PACKS, TY: TY, taxOn: taxOn, bracketTax: bracketTax, eicLookup: eicLookup, qdcgTax: qdcgTax, ssTaxable: ssTaxable, compute: compute, phaseDown: phaseDown, isEarlyCode: isEarlyCode, mfsFlags: mfsFlags };
