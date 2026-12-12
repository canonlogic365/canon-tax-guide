/* On-device tax document reader. Input: text items from pdf.js (s, x, y, w, page).
   Finds the document type, then each box by its printed label, and the amount sitting in that box.
   Never reads names, addresses or ID numbers: only the listed money boxes. */
var READER = (function(){
  var MONEY = /^\$?\s*\(?-?\d{1,3}(,\d{3})*(\.\d{2})?\)?$|^\$?\s*-?\d+\.\d{2}$/;
  var TYPES = [
    ['ssa', /SSA-1099|SOCIAL SECURITY BENEFIT STATEMENT/i],
    ['r',   /1099-R\b|Distributions From Pensions/i],
    ['div', /1099-DIV\b|Dividends and Distributions/i],
    ['int', /1099-INT\b|Interest Income/i],
    ['g',   /1099-G\b|Certain Government Payments/i],
    ['e98', /1098-E\b|Student Loan Interest Statement/i],
    ['w2',  /\bW-2\b|Wage and Tax Statement/i]
  ];
  var LABELS = {
    w2:  { b1: [/(^|\s)1\s+Wages,? tips,? other comp/i, /^Wages,? tips,? other comp/i], b2: [/(^|\s)2\s+Federal income tax withheld/i, /^Federal income tax withheld/i], b3: [/(^|\s)3\s+Social security wages/i, /^Social security wages/i], b7: [/(^|\s)7\s+Social security tips/i, /^Social security tips/i] },
    int: { b1: [/(^|\s)1\s+Interest income/i, /^Interest income$/i], b3: [/(^|\s)3\s+Interest on U\.?S\.? Savings Bonds/i], b4: [/(^|\s)4\s+Federal income tax withheld/i], b8: [/(^|\s)8\s+Tax-exempt interest/i] },
    div: { b1a: [/1a\s+Total ordinary dividends/i], b1b: [/1b\s+Qualified dividends/i], b2a: [/2a\s+Total capital gain/i], b4: [/(^|\s)4\s+Federal income tax withheld/i] },
    g:   { b1: [/(^|\s)1\s+Unemployment compensation/i], b4: [/(^|\s)4\s+Federal income tax withheld/i] },
    ssa: { b5: [/Box 5\.?\s+Net Benefits/i, /Net Benefits for/i], b6: [/Box 6\.?\s+Voluntary Federal Income Tax/i, /Voluntary Federal Income Tax Withheld/i] },
    r:   { b1: [/(^|\s)1\s+Gross distribution/i], b2a: [/2a\s+Taxable amount/i], b4: [/(^|\s)4\s+Federal income tax withheld/i] },
    e98: { b1: [/(^|\s)1\s+Student loan interest received/i, /Student loan interest received by lender/i] }
  };
  function toNum(s){ var neg = /\(|-/.test(s); var n = parseFloat(s.replace(/[$,()\s-]/g, "")); return isFinite(n) ? (neg ? -n : n) : null; }
  function lines(items){ // merge items on the same baseline into line strings, keeping first x
    var by = {}; items.forEach(function(it){ var k = it.page + ":" + Math.round(it.y / 2); (by[k] = by[k] || []).push(it); });
    return Object.keys(by).map(function(k){ var a = by[k].sort(function(p, q){ return p.x - q.x; }); return { page: a[0].page, y: a[0].y, items: a }; });
  }
  function detect(text){ for (var i = 0; i < TYPES.length; i++) if (TYPES[i][1].test(text)) return TYPES[i][0]; return null; }
  function findLabels(items, res){ // label hits: a single item, or a run of items on one line
    var hits = [], L = lines(items);
    L.forEach(function(ln){
      for (var i = 0; i < ln.items.length; i++){ var s = "";
        for (var j = i; j < Math.min(ln.items.length, i + 6); j++){ s += (j > i ? " " : "") + ln.items[j].s.trim();
          var first = ln.items[i].s.trim().length;
          if (res.some(function(r){ var m = r.exec(s); return m && m.index <= first && (m.index + m[0].length) > 0 && m.index < first; })){ hits.push({ x: ln.items[i].x, y: ln.y, page: ln.page, end: ln.items[j].x + (ln.items[j].w || 0) }); j = 99; i = 99; } } } });
    return hits;
  }
  function nearestMoney(items, h){
    var best = null;
    items.forEach(function(it){
      if (it.page !== h.page) return; var s = it.s.trim(); if (!MONEY.test(s)) return;
      var dy = h.y - it.y, dx = it.x - h.x, score = null;
      if (dy > 1 && dy < 34 && dx > -15 && dx < 190) score = dy + Math.abs(dx) * 0.05;          // inside the box, below its label
      else if (Math.abs(dy) <= 2 && it.x >= h.end - 2 && it.x - h.end < 260) score = 40 + (it.x - h.end) * 0.05; // same line, to the right
      if (score !== null && (!best || score < best.score)) best = { score: score, v: toNum(s) };
    });
    return best;
  }
  function boxCode(items, code){ // W-2 box 12: a code token followed by an amount on the same line
    var out = [];
    items.forEach(function(it){ if (it.s.trim().toUpperCase() !== code) return;
      var m = null; items.forEach(function(o){ if (o.page === it.page && Math.abs(o.y - it.y) <= 2 && o.x > it.x && o.x - it.x < 160 && MONEY.test(o.s.trim())){ if (!m || o.x < m.x) m = o; } });
      if (m) out.push(toNum(m.s.trim())); });
    return out;
  }
  function vote(vals){ // copies B/C/2 repeat the same numbers: take the most common
    var c = {}; vals.forEach(function(v){ c[v] = (c[v] || 0) + 1; }); var best = null;
    for (var k in c) if (best === null || c[k] > c[best]) best = k; return best === null ? null : { v: +best, n: c[best], agree: Object.keys(c).length === 1 };
  }
  function read(items){
    var text = items.map(function(i){ return i.s; }).join(" "), type = detect(text);
    if (!type) return { type: null, fields: {}, note: "This doesn't look like a W-2, 1099-INT, 1099-DIV, 1099-G, 1099-R, SSA-1099 or 1098-E." };
    var fields = {}, labels = LABELS[type];
    Object.keys(labels).forEach(function(k){
      var vals = findLabels(items, labels[k]).map(function(h){ var m = nearestMoney(items, h); return m ? m.v : null; }).filter(function(v){ return v !== null; });
      var vt = vote(vals); if (vt) fields[k] = { v: vt.v, sure: vt.agree ? "high" : "check" };
    });
    if (type === "w2"){ ["TT", "TP"].forEach(function(code){ var v = vote(boxCode(items, code)); if (v) fields[code === "TT" ? "tt" : "tp"] = { v: v.v, sure: v.agree ? "high" : "check" }; }); }
    if (type === "r"){
      var cd = findLabels(items, [/(^|\s)7\s+Distribution code/i])[0];
      if (cd){ var tok = null; items.forEach(function(it){ var s = it.s.trim(); var dy = cd.y - it.y; if (it.page === cd.page && /^[0-9A-Z]{1,2}$/.test(s) && dy > 1 && dy < 34 && Math.abs(it.x - cd.x) < 90){ if (!tok || dy < tok.dy) tok = { s: s, dy: dy }; } }); if (tok) fields.code = { v: tok.s, sure: "check" }; }
    }
    var yr = (text.match(/\b(20\d{2})\b/) || [])[1] || null;
    return { type: type, fields: fields, year: yr };
  }
  return { read: read, detect: detect };
})();
if (typeof module !== "undefined") module.exports = READER;
