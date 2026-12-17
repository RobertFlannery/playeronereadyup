/* Spellbound Realms - math problem generators (Sean: Accelerated Math Module 5, Ian: 4th grade). No dependencies. */
(function (root) {
'use strict';
var MI = '\u2212';
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function nz(a, b) { var x; do { x = ri(a, b); } while (x === 0); return x; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function wpick(list) { var t = 0, i; for (i = 0; i < list.length; i++) t += list[i][0]; var r = Math.random() * t; for (i = 0; i < list.length; i++) { r -= list[i][0]; if (r < 0) return list[i][1]; } return list[list.length - 1][1]; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
function F(n, d) { if (d === undefined) d = 1; if (d === 0) return null; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n = n / g; d = d / g; if (n === 0) { n = 0; d = 1; } return { n: n, d: d }; }
function fa(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
function fs(a, b) { return F(a.n * b.d - b.n * a.d, a.d * b.d); }
function fm(a, b) { return F(a.n * b.n, a.d * b.d); }
function fd(a, b) { return b.n === 0 ? null : F(a.n * b.d, a.d * b.n); }
function I(n) { return F(n, 1); }
function fneg(a) { return F(-a.n, a.d); }
function key(f) { return f.n + '/' + f.d; }
function frH(n, d) { return '<span class="fr"><b>' + n + '</b><i>' + d + '</i></span>'; }
function fracH(f) { if (f.d === 1) return (f.n < 0 ? MI : '') + Math.abs(f.n); return (f.n < 0 ? MI : '') + frH(Math.abs(f.n), f.d); }
function terminates(f) { var d = f.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
function decS(f) {
  var neg = f.n < 0, n = Math.abs(f.n), d = f.d, ip = Math.floor(n / d), r = n % d;
  if (r === 0) return (neg && ip ? MI : '') + ip;
  var digits = '', seen = {}, i = 0;
  while (r !== 0 && !(r in seen) && i < 40) { seen[r] = i++; r *= 10; digits += Math.floor(r / d); r %= d; }
  var s = r === 0 ? digits : digits.slice(0, seen[r]) + '<span class="rep">' + digits.slice(seen[r]) + '</span>';
  return (neg ? MI : '') + ip + '.' + s;
}
function money(f) { var c = f.n * 100 / f.d; var neg = c < 0; c = Math.abs(Math.round(c)); return (neg ? MI : '') + '$' + Math.floor(c / 100) + '.' + ('0' + (c % 100)).slice(-2); }
function fmt(f, mode) { return mode === 'dec' || mode === 'rep' ? decS(f) : mode === 'money' ? money(f) : fracH(f); }
function okMode(f, mode) {
  if (!f) return false;
  if (mode === 'int') return f.d === 1;
  if (mode === 'dec') return f.d > 0 && 1000 % f.d === 0;
  if (mode === 'money') return 100 % f.d === 0;
  if (mode === 'rep') return f.d <= 99;
  if (mode === 'pos') return f.d === 1 && f.n > 0;
  return f.d <= 200;
}
function op(f, mode) { var s = fmt(f, mode); return f.n < 0 ? '(' + s + ')' : s; }
function js(f) { return '(' + f.n + '/' + f.d + ')'; }
function num(n) { return n < 0 ? MI + Math.abs(n) : String(n); }
function opn(n) { return n < 0 ? '(' + MI + Math.abs(n) + ')' : String(n); }
var X = ' \u00d7 ', DV = ' \u00f7 ', PL = ' + ', MN = ' ' + MI + ' ';

/* Build 4 distinct answer choices. correct + distractors are fractions shown in "mode". */
function build(correct, mode, dis, unit, step) {
  unit = unit || '';
  var vals = [correct], keys = {}; keys[key(correct)] = 1;
  function tryAdd(f) { if (vals.length >= 4 || !f || !isFinite(f.n) || !isFinite(f.d) || !okMode(f, mode) || keys[key(f)]) return; keys[key(f)] = 1; vals.push(f); }
  shuffle(dis.slice()).forEach(tryAdd);
  step = step || (mode === 'money' ? F(1, 4) : mode === 'dec' ? F(1, 2) : mode === 'frac' || mode === 'rep' ? F(1, correct.d) : I(1));
  var g = 0;
  while (vals.length < 4 && g < 400) { g++; var off = ri(1, 3 + Math.floor(g / 25)) * (Math.random() < 0.5 ? -1 : 1); tryAdd(fa(correct, fm(step, I(off)))); }
  var order = shuffle([0, 1, 2, 3]);
  return { choices: order.map(function (i) { return fmt(vals[i], mode) + unit; }), answer: order.indexOf(0), vals: order.map(function (i) { return vals[i]; }) };
}
/* choices from raw [value-key, label] pairs (used for 4th-grade fractions that are not simplified) */
function buildRaw(cands, fill) {
  var out = [], keys = {};
  function tryAdd(c) { if (out.length >= 4 || !c || keys[c.k] || /NaN|undefined|Infinity/.test(c.s)) return; keys[c.k] = 1; out.push(c); }
  tryAdd(cands[0]); shuffle(cands.slice(1)).forEach(tryAdd);
  var g = 0; while (out.length < 4 && g < 400) { g++; tryAdd(fill(g)); }
  var order = shuffle([0, 1, 2, 3]);
  return { choices: order.map(function (i) { return out[i].s; }), answer: order.indexOf(0) };
}
function rawFrac(n, d) { var f = F(n, d); return f && n >= 0 && d > 0 ? { k: key(f), s: n === 0 ? '0' : frH(n, d) } : null; }
function rawInt(n, unit) { return n > 0 && isFinite(n) ? { k: 'i' + n, s: n + (unit || '') } : null; }

function mk(o, tier, track) {
  var b = o.raw ? buildRaw(o.raw, o.fill) : build(o.ans, o.mode, o.dis || [], o.unit, o.step);
  return { tier: tier, track: track, topic: o.topic, q: o.q, pure: !!o.pure, diagram: o.diagram || '', choices: b.choices, answer: b.answer, hint: o.hint, meta: o.meta || { type: 'num', expr: o.expr } };
}

/* ======================= SEAN (Accelerated Math, Module 5) ======================= */
var S = {};
S.intAddSub = function () {
  var a = nz(-25, 25), b = nz(-25, 25), plus = Math.random() < 0.5, ans = plus ? a + b : a - b;
  return { topic: '5.1\u20135.2 Add & subtract integers', q: opn(a) + (plus ? PL : MN) + opn(b), pure: true, ans: I(ans), mode: 'int',
    dis: [I(plus ? a - b : a + b), I(-ans), I(Math.abs(a) + Math.abs(b)), I(ans + 10), I(ans - 10)], expr: '(' + a + ')' + (plus ? '+' : '-') + '(' + b + ')',
    hint: plus ? 'Different signs? Subtract the absolute values and keep the sign of the bigger one. Same signs? Add and keep the sign.' : 'Subtracting means adding the opposite: ' + opn(a) + MN + opn(b) + ' = ' + opn(a) + PL + opn(-b) + '.' };
};
S.decAddSub = function () {
  var a = pick([F(nz(-95, 95), 10), F(nz(-950, 950), 100)]), b = pick([F(nz(-95, 95), 10), F(nz(-950, 950), 100)]), plus = Math.random() < 0.5;
  var ans = plus ? fa(a, b) : fs(a, b);
  return { topic: '5.1\u20135.2 Add & subtract decimals', q: op(a, 'dec') + (plus ? PL : MN) + op(b, 'dec'), pure: true, ans: ans, mode: 'dec',
    dis: [plus ? fs(a, b) : fa(a, b), fneg(ans), fa(ans, F(1, 10)), fs(ans, F(1, 1))], expr: js(a) + (plus ? '+' : '-') + js(b),
    hint: 'Line up the decimal points. ' + (plus ? 'Adding a negative is the same as subtracting.' : 'Subtracting a number = adding its opposite.') };
};
S.fracAddSub = function () {
  var dens = [2, 3, 4, 5, 6, 8, 10, 12], d1 = pick(dens), d2 = pick(dens), a = F(nz(-d1 - 3, d1 + 3), d1), b = F(nz(-d2 - 3, d2 + 3), d2), plus = Math.random() < 0.5;
  var ans = plus ? fa(a, b) : fs(a, b);
  return { topic: '5.1\u20135.2 Add & subtract fractions', q: op(a, 'frac') + (plus ? PL : MN) + op(b, 'frac'), pure: true, ans: ans, mode: 'frac',
    dis: [plus ? fs(a, b) : fa(a, b), fneg(ans), F(a.n + (plus ? b.n : -b.n), a.d + b.d)], expr: js(a) + (plus ? '+' : '-') + js(b),
    hint: a.d === b.d ? 'The denominators already match (' + a.d + '), so just combine the numerators and keep the ' + a.d + '. Watch the signs!' : 'Get a common denominator first (LCD of ' + a.d + ' and ' + b.d + '), then combine the numerators. Never add the denominators!' };
};
S.intMulDiv = function () {
  if (Math.random() < 0.5) {
    var a = nz(-12, 12), b = nz(-12, 12);
    return { topic: '5.3 Multiply integers', q: opn(a) + X + opn(b), pure: true, ans: I(a * b), mode: 'int', dis: [I(-a * b), I(a + b), I(a * b + a)], expr: '(' + a + ')*(' + b + ')',
      hint: 'Same signs make a positive product; different signs make a negative product.' };
  }
  var q = nz(-12, 12), d = pick([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]), n = q * d;
  return { topic: '5.3 Divide integers', q: opn(n) + DV + opn(d), pure: true, ans: I(q), mode: 'int', dis: [I(-q), I(n - d), I(q + 1), I(q * 2)], expr: '(' + n + ')/(' + d + ')',
    hint: 'Same signs give a positive quotient; different signs give a negative quotient.' };
};
S.fracMulDiv = function () {
  var dens = [2, 3, 4, 5, 6, 8, 9, 10], a = F(nz(-9, 9), pick(dens)), b = F(nz(-9, 9), pick(dens)), mul = Math.random() < 0.5;
  var ans = mul ? fm(a, b) : fd(a, b);
  return { topic: mul ? '5.3 Multiply rational numbers' : '5.3 Divide rational numbers', q: op(a, 'frac') + (mul ? X : DV) + op(b, 'frac'), pure: true, ans: ans, mode: 'frac',
    dis: [fneg(ans), mul ? fd(a, b) : fm(a, b), ans.n !== 0 ? F(ans.d, ans.n) : null, fa(a, b)], expr: js(a) + (mul ? '*' : '/') + js(b),
    hint: mul ? 'Multiply the numerators and the denominators, then simplify. Check the sign: different signs \u2192 negative.' : 'Keep, change, flip: multiply by the reciprocal of ' + fracH(b) + '. Different signs \u2192 negative.' };
};
var REP = [[1, 3], [2, 3], [1, 6], [5, 6], [1, 9], [4, 9], [7, 9], [5, 11], [3, 11], [5, 12], [7, 12], [2, 15], [7, 15], [8, 33]];
var TERM = [[1, 8], [3, 8], [5, 8], [7, 8], [3, 4], [7, 20], [9, 20], [3, 16], [11, 25], [7, 40], [13, 50], [17, 4], [9, 5]];
S.fracToDec = function () {
  var p = Math.random() < 0.6 ? pick(REP) : pick(TERM), sg = Math.random() < 0.3 ? -1 : 1, f = F(sg * p[0], p[1]);
  var v = Math.abs(f.n / f.d), trunc = F(sg * Math.floor(v * 100), 100);
  return { topic: '5.4 Fractions \u2192 decimals', q: 'Write ' + fracH(f) + ' as a decimal.', ans: f, mode: 'rep',
    dis: [F(sg * f.d, Math.abs(f.n)), trunc, F(sg * (Math.abs(f.n) * 10 + (f.d < 10 ? f.d : 0)), f.d < 10 ? 10 : 100), fneg(f), F(sg * Math.abs(f.n), f.d * 10)], expr: js(f),
    hint: 'Divide the numerator by the denominator: ' + Math.abs(f.n) + ' \u00f7 ' + f.d + '. If a remainder repeats, the digits repeat \u2014 put a bar over them.' };
};
S.decToFrac = function () {
  var p = Math.random() < 0.5 ? pick(REP) : pick(TERM), f = F(p[0], p[1]);
  return { topic: '5.4 Decimals \u2192 fractions', q: 'Write ' + decS(f) + ' as a fraction in simplest form.', ans: f, mode: 'frac',
    dis: [F(f.d, f.n), F(f.n + 1, f.d), F(f.n, f.d + 1), F(f.n * 2, f.d * 3)], expr: js(f),
    hint: terminates(f) ? 'Use place value: read it as a fraction over 10, 100, or 1000, then simplify.' : 'Repeating decimals: 0.3\u0305 = 1/3, 0.6\u0305 = 2/3, 0.1\u0305 = 1/9. Use the repeating block over 9s.' };
};
S.expr = function () {
  var form = ri(0, 4), a, b, c, d, f, ans;
  if (form === 0) { // a/b x (c - d)
    b = pick([2, 3, 4, 5, 6, 8]); do { f = F(nz(-7, 7), b); } while (f.d === 1); c = ri(-12, 12); d = ri(-12, 12); if (c === d) d = c + 4;
    ans = fm(f, I(c - d));
    return { topic: '5.6 Multi-step expressions', q: op(f, 'frac') + X + '(' + num(c) + MN + opn(d) + ')', pure: true, ans: ans, mode: 'frac',
      dis: [fs(fm(f, I(c)), I(d)), fneg(ans), fm(f, I(c + d))], expr: js(f) + '*((' + c + ')-(' + d + '))',
      hint: 'Parentheses first: ' + num(c) + MN + opn(d) + ' = ' + num(c - d) + '. Then multiply by ' + fracH(f) + '.' };
  }
  if (form === 1) { // a x (b + c) - d
    a = nz(-9, 9); b = ri(-9, 9); c = nz(-9, 9); d = nz(-15, 15); ans = I(a * (b + c) - d);
    return { topic: '5.6 Order of operations', q: opn(a) + X + '(' + num(b) + PL + opn(c) + ')' + MN + opn(d), pure: true, ans: ans, mode: 'int',
      dis: [I(a * b + c - d), I(a * (b + c) + d), I(-(a * (b + c) - d)), I(a * b + a * c)], expr: '(' + a + ')*((' + b + ')+(' + c + '))-(' + d + ')',
      hint: 'PEMDAS: inside the parentheses first (' + num(b + c) + '), then multiply, then subtract ' + opn(d) + '.' };
  }
  if (form === 2) { // (a - b) / c + d
    c = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]); var k = nz(-8, 8); b = ri(-12, 12); a = b + k * c; d = nz(-10, 10); ans = I(k + d);
    return { topic: '5.6 Order of operations', q: '(' + num(a) + MN + opn(b) + ')' + DV + opn(c) + PL + opn(d), pure: true, ans: ans, mode: 'frac',
      dis: [fa(fs(I(a), fd(I(b), I(c))), I(d)), I(k - d), I(-k + d), I(k * c + d)], expr: '((' + a + ')-(' + b + '))/(' + c + ')+(' + d + ')',
      hint: 'Parentheses first: ' + num(a) + MN + opn(b) + ' = ' + num(a - b) + '. Divide by ' + opn(c) + ', then add ' + opn(d) + '.' };
  }
  if (form === 3) { // decimal p x (q + r)
    var p = F(nz(-9, 9) * 5 + (Math.random() < 0.5 ? 0 : 0), 10); if (p.d === 1) p = F(p.n * 10 + 5, 10); var q = ri(-8, 8), r = nz(-8, 8); if (q + r === 0) r = r + 3;
    ans = fm(p, I(q + r));
    return { topic: '5.6 Multi-step with decimals', q: op(p, 'dec') + X + '(' + num(q) + PL + opn(r) + ')', pure: true, ans: ans, mode: 'dec',
      dis: [fa(fm(p, I(q)), I(r)), fneg(ans), fm(p, I(q - r))], expr: js(p) + '*((' + q + ')+(' + r + '))',
      hint: 'Add inside the parentheses first (' + num(q + r) + '), then multiply by ' + decS(p) + '. Watch the sign!' };
  }
  // distributive: f*c + f*d
  b = pick([2, 3, 4, 5, 6]); do { f = F(nz(-5, 5), b); } while (f.d === 1); c = nz(-12, 12); var sum = b * nz(-3, 3); d = sum - c; if (d === 0) { c = c + b; d = sum - c; }
  ans = fa(fm(f, I(c)), fm(f, I(d)));
  return { topic: '5.6 Distributive property', q: op(f, 'frac') + X + opn(c) + PL + op(f, 'frac') + X + opn(d), pure: true, ans: ans, mode: 'frac',
    dis: [fneg(ans), fm(f, I(c - d)), fa(fm(f, I(c)), I(d))], expr: js(f) + '*(' + c + ')+' + js(f) + '*(' + d + ')',
    hint: 'Distributive property: ' + fracH(f) + ' \u00d7 (' + num(c) + PL + opn(d) + ') = ' + fracH(f) + ' \u00d7 ' + num(c + d) + '.' };
};
S.word7 = function () {
  var t = ri(0, 5);
  if (t === 0) { var start = -ri(8, 40), rate = pick([F(3, 2), F(5, 2), F(9, 2), I(3), I(4)]), m = ri(2, 5), up = ri(5, 20);
    var ans = fa(fs(I(start), fm(rate, I(m))), I(up));
    return { topic: '5.7 Multi-step word problem', q: 'A diver is at ' + num(start) + ' feet. She swims down ' + decS(rate) + ' feet each minute for ' + m + ' minutes, then rises ' + up + ' feet. What is her new elevation?', ans: ans, mode: 'dec', unit: ' ft',
      dis: [fs(fs(I(start), fm(rate, I(m))), I(up)), fa(fa(I(start), fm(rate, I(m))), I(up)), fa(fs(I(start), rate), I(up))], expr: '(' + start + ')-(' + rate.n / rate.d + ')*' + m + '+' + up,
      hint: 'Going down is negative: ' + num(start) + ' + (' + MI + decS(rate) + ' \u00d7 ' + m + ') + ' + up + '.' }; }
  if (t === 1) { var T = ri(-6, 12), drop = pick([F(3, 2), I(2), F(5, 2), I(3)]), h = ri(2, 6), rise = ri(2, 9);
    var ans1 = fa(fs(I(T), fm(drop, I(h))), I(rise));
    return { topic: '5.7 Multi-step word problem', q: 'At 6 PM it is ' + num(T) + '\u00b0F. The temperature drops ' + decS(drop) + '\u00b0F every hour for ' + h + ' hours, then rises ' + rise + '\u00b0F by morning. What is the morning temperature?', ans: ans1, mode: 'dec', unit: '\u00b0F',
      dis: [fs(fs(I(T), fm(drop, I(h))), I(rise)), fa(fa(I(T), fm(drop, I(h))), I(rise)), fs(I(T), fm(drop, I(h)))], expr: T + '-(' + drop.n / drop.d + ')*' + h + '+' + rise,
      hint: 'Total drop = ' + decS(drop) + ' \u00d7 ' + h + '. Start at ' + num(T) + ', subtract the drop, then add ' + rise + '.' }; }
  if (t === 2) { var B = ri(20, 70), k = ri(2, 5), price = pick([F(1250, 100), F(875, 100), F(1525, 100), F(2050, 100), F(975, 100)]), dep = ri(5, 30);
    var ans2 = fa(fs(I(B), fm(price, I(k))), I(dep));
    return { topic: '5.7 Multi-step word problem', q: 'Jordan has $' + B + '.00 in his account. He buys ' + k + ' games for ' + money(price) + ' each, then deposits $' + dep + '.00. What is his new balance?', ans: ans2, mode: 'money',
      dis: [fs(fs(I(B), fm(price, I(k))), I(dep)), fa(fs(I(B), price), I(dep)), fs(I(B), fm(price, I(k)))], expr: B + '-(' + price.n / price.d + ')*' + k + '+' + dep,
      hint: 'Spending is negative: ' + B + ' ' + MI + ' (' + k + ' \u00d7 ' + money(price) + ') + ' + dep + '. A balance below $0 is negative.' }; }
  if (t === 3) { var trail = pick([F(3, 4), F(5, 6), F(2, 3), F(9, 10)]), part = pick([F(1, 2), F(2, 3), F(3, 4), F(1, 3)]), back = pick([F(1, 6), F(1, 8), F(1, 4), F(1, 12)]);
    var ans3 = fs(fm(trail, part), back);
    return { topic: '5.7 Multi-step word problem', q: 'A trail is ' + fracH(trail) + ' mile long. Maya walks ' + fracH(part) + ' of the trail, then walks back ' + fracH(back) + ' mile. How far from the start is she?', ans: ans3, mode: 'frac', unit: ' mi',
      dis: [fa(fm(trail, part), back), fs(fs(trail, part), back), fs(trail, back)], expr: js(trail) + '*' + js(part) + '-' + js(back),
      hint: '"' + fracH(part) + ' of" means multiply: ' + fracH(trail) + ' \u00d7 ' + fracH(part) + '. Then subtract ' + fracH(back) + '.' }; }
  if (t === 4) { var ch = pick([F(-125, 100), F(-75, 100), F(-150, 100), F(-225, 100)]), days = ri(3, 5), jump = pick([F(250, 100), F(175, 100), F(300, 100)]);
    var ans4 = fa(fm(ch, I(days)), jump);
    return { topic: '5.7 Multi-step word problem', q: 'A stock changes by ' + money(ch) + ' each day for ' + days + ' days. On the next day it gains ' + money(jump) + '. What is the total change?', ans: ans4, mode: 'money',
      dis: [fs(fm(ch, I(days)), jump), fa(fm(fneg(ch), I(days)), jump), fa(ch, jump)], expr: '(' + ch.n / ch.d + ')*' + days + '+' + jump.n / jump.d,
      hint: 'Multiply the daily change: ' + money(ch) + ' \u00d7 ' + days + ', then add the gain ' + money(jump) + '.' }; }
  var depth = pick([120, 180, 240, 300, 360]), frac = pick([F(1, 3), F(2, 3), F(1, 4), F(3, 4), F(1, 6), F(5, 6), F(1, 5), F(2, 5)]), sink = ri(5, 25);
  var rise5 = fm(I(depth), frac), ans5 = fs(fa(I(-depth), rise5), I(sink));
  return { topic: '5.7 Multi-step word problem', q: 'A submarine is at ' + MI + depth + ' feet. It rises ' + fracH(frac) + ' of that distance, then dives ' + sink + ' feet. Where is it now?', ans: ans5, mode: 'int', unit: ' ft',
    dis: [fs(fs(I(-depth), rise5), I(sink)), fa(fa(I(-depth), rise5), I(sink)), fs(fneg(rise5), I(sink))], expr: '-' + depth + '+' + depth + '*' + js(frac) + '-' + sink,
    hint: 'Rise = ' + fracH(frac) + ' \u00d7 ' + depth + ' = ' + (rise5.n / rise5.d) + ' ft up. Start at ' + MI + depth + ', add the rise, subtract ' + sink + '.' };
};
S.word5 = function () {
  var t = ri(0, 3);
  if (t === 0) { var hi = ri(5, 40), lo = -ri(2, 25);
    return { topic: '5.5 Rational numbers in the real world', q: 'The high today was ' + hi + '\u00b0F and the low was ' + num(lo) + '\u00b0F. How many degrees warmer was the high?', ans: I(hi - lo), mode: 'int', unit: '\u00b0F',
      dis: [I(hi + lo), I(-(hi - lo)), I(hi - lo + 2)], expr: hi + '-(' + lo + ')', hint: 'Difference = high ' + MI + ' low = ' + hi + ' ' + MI + ' (' + num(lo) + ') = ' + hi + ' + ' + (-lo) + '.' }; }
  if (t === 1) { var per = pick([F(-3, 2), F(-5, 2), F(-6, 5), F(-3, 4), I(-2)]), n = ri(3, 6), tot = fm(per, I(n));
    return { topic: '5.5 Rational numbers in the real world', q: 'A pond\u2019s water level changed by a total of ' + decS(tot) + ' inches over ' + n + ' days. It changed the same amount each day. What was the change per day?', ans: per, mode: 'dec', unit: ' in.',
      dis: [fneg(per), fm(tot, I(n)), fa(per, F(1, 2))], expr: (tot.n / tot.d) + '/' + n, hint: 'Divide the total by the days: ' + decS(tot) + ' \u00f7 ' + n + '. Negative \u00f7 positive = negative.' }; }
  if (t === 2) { var peak = ri(120, 900), floor = -ri(30, 400);
    return { topic: '5.5 Rational numbers in the real world', q: 'A cliff top is ' + peak + ' feet above sea level. A shipwreck is at ' + num(floor) + ' feet. What is the distance between them?', ans: I(peak - floor), mode: 'int', unit: ' ft',
      dis: [I(peak + floor), I(-(peak - floor)), I(peak - floor + 10)], expr: peak + '-(' + floor + ')', hint: 'Distance = ' + peak + ' ' + MI + ' (' + num(floor) + ') = ' + peak + ' + ' + (-floor) + '.' }; }
  var pan = pick([F(3, 4), F(2, 3), F(5, 6), F(4, 5)]), ppl = pick([2, 3, 4, 5]), share = fd(pan, I(ppl));
  return { topic: '5.5 Rational numbers in the real world', q: fracH(pan) + ' of a pan of brownies is shared equally by ' + ppl + ' friends. What fraction of the whole pan does each friend get?', ans: share, mode: 'frac',
    dis: [fm(pan, I(ppl)), F(pan.n, pan.d + ppl), F(1, ppl)], expr: js(pan) + '/' + ppl, hint: 'Sharing means dividing: ' + fracH(pan) + ' \u00f7 ' + ppl + ' = ' + fracH(pan) + ' \u00d7 ' + frH(1, ppl) + '.' };
};
var SEAN = {
  spark: [[0.4, S.intAddSub], [0.3, S.decAddSub], [0.3, S.fracAddSub]],
  blast: [[0.32, S.fracToDec], [0.13, S.decToFrac], [0.2, S.intMulDiv], [0.35, S.fracMulDiv]],
  nova: [[0.55, S.expr], [0.45, S.word7]],
  heal: [[0.5, S.word5], [0.25, S.fracToDec], [0.25, S.expr]]
};

/* ======================= IAN (4th grade) ======================= */
var UNITS = ['ft', 'm', 'in', 'cm', 'yd'];
function lbl(x, y, t, anchor, extra) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" ' + (extra || '') + '>' + t + '</text>'; }
function rectSVG(W, H, u) {
  var s = Math.min(180 / W, 120 / H), w = W * s, h = H * s, x = (280 - w) / 2 + 16, y = 18 + (128 - h) / 2;
  return '<svg class="diagram" viewBox="0 0 300 180" role="img" aria-label="Rectangle ' + W + ' by ' + H + ' ' + u + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="#a78bfa" stroke="#4c1d95" stroke-width="3"/>' +
    lbl(130, y + h + 20, W + ' ' + u, 'middle', 'class="dl"') + lbl(x - 8, y + h / 2 + 5, H + ' ' + u, 'end', 'class="dl"') + '</svg>';
}
function missingSVG(kind, W, H, cw, ch, u) {
  var s = Math.min(180 / W, 120 / H), w = W * s, h = H * s, x = (280 - w) / 2 + 16, y = 18 + (128 - h) / 2, a = cw * s, b = ch * s, cx, cy, poly;
  if (kind === 'corner') { cx = x + w - a; cy = y; poly = [[x, y], [cx, y], [cx, y + b], [x + w, y + b], [x + w, y + h], [x, y + h]]; }
  else if (kind === 'notch') { cx = x + (w - a) / 2; cy = y; poly = [[x, y], [cx, y], [cx, y + b], [cx + a, y + b], [cx + a, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  else { cx = x + (w - a) / 2; cy = y + (h - b) / 2; poly = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  var pts = poly.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  var svg = '<svg class="diagram" viewBox="0 0 300 180" role="img" aria-label="Shape ' + W + ' by ' + H + ' ' + u + ' with a ' + cw + ' by ' + ch + ' ' + u + ' piece missing">' +
    '<polygon points="' + pts + '" fill="#34d399" stroke="#065f46" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="' + cx.toFixed(1) + '" y="' + cy.toFixed(1) + '" width="' + a.toFixed(1) + '" height="' + b.toFixed(1) + '" fill="' + (kind === 'hole' ? '#fff' : 'rgba(255,255,255,.55)') + '" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="6 4"/>' +
    lbl(x + w / 2, y + h + 20, W + ' ' + u, 'middle', 'class="dl"') + lbl(x - 8, y + h / 2 + 5, H + ' ' + u, 'end', 'class="dl"');
  var tx = cx + a / 2, ty = cy + b / 2;
  svg += lbl(tx, ty - 1, cw + '\u00d7' + ch, 'middle', 'class="dc"') + (a >= 44 && b >= 30 ? lbl(tx, ty + 13, kind === 'hole' ? 'hole' : 'missing', 'middle', 'class="dm"') : '');
  return svg + '</svg>';
}
var Ia = {};
Ia.mult1 = function () {
  var a = ri(12, 49), b = ri(3, 9), p = a * b, noCarry = Math.floor(a / 10) * b * 10 + (a % 10) * b % 10;
  return { topic: 'Multiply 2-digit \u00d7 1-digit', q: a + X + b, pure: true, ans: I(p), mode: 'pos', dis: [I(noCarry), I(p + 10), I(p - 10), I(a * (b - 1)), I(p + b)], expr: a + '*' + b,
    hint: 'Break it apart: ' + a + ' \u00d7 ' + b + ' = (' + (a - a % 10) + ' \u00d7 ' + b + ') + (' + (a % 10) + ' \u00d7 ' + b + ') = ' + (a - a % 10) * b + ' + ' + (a % 10) * b + '.' };
};
Ia.multBig = function () {
  var a, b;
  if (Math.random() < 0.55) { a = ri(102, 499); b = ri(2, 9); } else { a = ri(11, 39); b = ri(11, 29); }
  var p = a * b;
  var hint = b < 10 ? 'Break ' + a + ' into hundreds, tens and ones, multiply each by ' + b + ', then add.' : 'Split ' + b + ' into ' + (b - b % 10) + ' + ' + (b % 10) + ': ' + a + '\u00d7' + (b - b % 10) + ' = ' + a * (b - b % 10) + ', ' + a + '\u00d7' + (b % 10) + ' = ' + a * (b % 10) + '. Add them.';
  return { topic: 'Multi-digit multiplication', q: a + X + b, pure: true, ans: I(p), mode: 'pos', dis: [I(p + 10), I(p - 10), I(p + 100), I(p - b), I(a * (b + 1))], expr: a + '*' + b, hint: hint };
};
Ia.div = function () {
  var d = ri(2, 9), q = d <= 4 ? ri(12, 160) : ri(12, 99), n = q * d;
  return { topic: 'Division (no remainder)', q: n + DV + d, pure: true, ans: I(q), mode: 'pos', dis: [I(q + 1), I(q - 1), I(q + 10), I(q - 10), I(n - d)], expr: n + '/' + d,
    hint: 'Think multiplication: ' + d + ' \u00d7 ? = ' + n + '. Try ' + d + ' \u00d7 ' + (q - q % 10 || 10) + ' first, then count up.' };
};
Ia.fracLike = function () {
  var d = ri(3, 12), a, b, r, add = Math.random() < 0.55, g = 0;
  do { g++; if (add) { a = ri(1, d - 2); b = ri(1, d - 1 - a); r = a + b; } else { a = ri(2, d - 1); b = ri(1, a - 1); r = a - b; } } while (gcd(r, d) !== 1 && g < 50);
  if (gcd(r, d) !== 1) { d = 7; a = add ? 2 : 5; b = add ? 3 : 1; r = add ? 5 : 4; }
  return { topic: add ? 'Add fractions (like denominators)' : 'Subtract fractions (like denominators)', q: frH(a, d) + (add ? PL : MN) + frH(b, d), pure: true,
    raw: [rawFrac(r, d), rawFrac(r, d + d), rawFrac(add ? r : a + b, add ? d : d), rawFrac(r + 1, d), rawFrac(r, d + 1), rawFrac(Math.max(r - 1, 1), d)],
    fill: function (k) { return rawFrac(ri(1, d + 3), d); }, meta: { type: 'num', expr: '(' + a + '/' + d + ')' + (add ? '+' : '-') + '(' + b + '/' + d + ')' },
    hint: 'Same denominator? ' + (add ? 'Add' : 'Subtract') + ' only the top numbers (' + a + (add ? ' + ' : ' ' + MI + ' ') + b + ') and keep the bottom number ' + d + '.' };
};
Ia.factor = function () {
  var N = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 63, 72]), fs2 = [], non = [], i;
  for (i = 2; i < N; i++) (N % i === 0 ? fs2 : non).push(i);
  var c = pick(fs2), nn = shuffle(non.filter(function (x) { return x < 15 || Math.random() < 0.2; }));
  return { topic: 'Factors', q: 'Which number is a factor of ' + N + '?', raw: [rawInt(c)].concat(nn.slice(0, 6).map(function (x) { return rawInt(x); })), fill: function () { return rawInt(pick(non)); },
    meta: { type: 'factor', N: N }, hint: 'A factor divides ' + N + ' evenly with no remainder. ' + c + ' \u00d7 ' + N / c + ' = ' + N + '.' };
};
Ia.multiple = function () {
  var k = ri(3, 9), m = k * ri(3, 12), non = [];
  for (var i = m - 12; i <= m + 12; i++) if (i > 1 && i % k !== 0) non.push(i);
  return { topic: 'Multiples', q: 'Which number is a multiple of ' + k + '?', raw: [rawInt(m)].concat(shuffle(non).slice(0, 6).map(function (x) { return rawInt(x); })), fill: function () { return rawInt(pick(non)); },
    meta: { type: 'multiple', k: k }, hint: 'Skip-count by ' + k + ' (or use the times table): ' + k + ' \u00d7 ' + m / k + ' = ' + m + '.' };
};
Ia.areaRect = function () {
  var W = ri(3, 15), H = ri(2, 12), u = pick(UNITS), A = W * H;
  return { topic: 'Area of a rectangle', q: 'What is the area of this rectangle?', diagram: rectSVG(W, H, u), ans: I(A), mode: 'pos', unit: ' sq ' + u,
    dis: [I(2 * (W + H)), I(W + H), I(A + W), I(A - H)], meta: { type: 'num', expr: W + '*' + H, shape: { kind: 'rect', W: W, H: H } },
    hint: 'Area = length \u00d7 width = ' + W + ' \u00d7 ' + H + '. (Adding the sides gives perimeter, not area!)' };
};
Ia.missing = function () {
  var kind = pick(['corner', 'corner', 'hole', 'notch']), W = ri(7, 16), H = ri(5, 12), cw, ch;
  if (kind === 'corner') { cw = ri(2, W - 3); ch = ri(2, H - 2); }
  else if (kind === 'notch') { cw = ri(2, W - 4); ch = ri(2, H - 2); }
  else { cw = ri(2, W - 4); ch = ri(2, Math.max(2, H - 3)); }
  var u = pick(UNITS), A = W * H - cw * ch;
  return { topic: 'Missing Piece area', q: 'Find the green area. (Big rectangle minus the ' + (kind === 'hole' ? 'hole' : 'missing piece') + '.)', diagram: missingSVG(kind, W, H, cw, ch, u), ans: I(A), mode: 'pos', unit: ' sq ' + u,
    dis: [I(W * H), I(W * H + cw * ch), I((W - cw) * (H - ch)), I(cw * ch), I(A + cw)], meta: { type: 'num', expr: '(' + W + '*' + H + ')-(' + cw + '*' + ch + ')', shape: { kind: kind, W: W, H: H, w: cw, h: ch } },
    hint: 'Big rectangle: ' + W + ' \u00d7 ' + H + ' = ' + W * H + '. Missing piece: ' + cw + ' \u00d7 ' + ch + ' = ' + cw * ch + '. Subtract: ' + W * H + ' ' + MI + ' ' + cw * ch + '.' };
};
Ia.word = function () {
  var t = ri(0, 4);
  if (t === 0) { var R = ri(4, 12), C = ri(12, 28), K = ri(10, R * C - 5), e = R * C - K;
    return { topic: '4th-grade word problem', q: 'The gym has ' + R + ' rows of ' + C + ' chairs. ' + K + ' chairs are taken. How many chairs are empty?', ans: I(e), mode: 'pos', dis: [I(R * C), I(R * C + K), I(e + 10), I(R + C), I(e - 10)], expr: R + '*' + C + '-' + K,
      hint: 'First find all the chairs: ' + R + ' \u00d7 ' + C + ' = ' + R * C + '. Then subtract the ' + K + ' taken.' }; }
  if (t === 1) { var P = ri(3, 9), N = ri(12, 36), G = ri(5, P * N - 5), left = P * N - G;
    return { topic: '4th-grade word problem', q: 'Sam buys ' + P + ' packs of ' + N + ' trading cards. He gives ' + G + ' cards to his brother. How many cards does Sam have left?', ans: I(left), mode: 'pos', dis: [I(P * N), I(P + N - G > 0 ? P + N - G : P * N + G), I(left + 10), I(left - 1)], expr: P + '*' + N + '-' + G,
      hint: P + ' packs \u00d7 ' + N + ' cards = ' + P * N + ' cards. Then take away ' + G + '.' }; }
  if (t === 2) { var B = ri(3, 9), per = ri(6, 24), T = B * per, sold = ri(2, B);
    return { topic: '4th-grade word problem', q: 'A baker puts ' + T + ' cookies equally into ' + B + ' boxes. She sells ' + sold + ' boxes. How many cookies did she sell?', ans: I(per * sold), mode: 'pos', dis: [I(per), I(T - sold), I(per * sold + per), I(T)], expr: T + '/' + B + '*' + sold,
      hint: 'Step 1: ' + T + ' \u00f7 ' + B + ' = ' + per + ' cookies in each box. Step 2: ' + per + ' \u00d7 ' + sold + '.' }; }
  if (t === 3) { var cost = ri(6, 19), n = ri(3, 8), paid = Math.ceil((cost * n + 1) / 10) * 10 + pick([0, 10, 20]), ch = paid - cost * n;
    return { topic: '4th-grade word problem', q: 'Movie tickets cost $' + cost + ' each. Dad buys ' + n + ' tickets and pays with $' + paid + '. How much change does he get?', ans: I(ch), mode: 'pos', unit: '', dis: [I(cost * n), I(paid - cost), I(ch + cost), I(ch + 10)], expr: paid + '-' + cost + '*' + n,
      hint: 'Total cost: ' + cost + ' \u00d7 ' + n + ' = ' + cost * n + '. Change: ' + paid + ' ' + MI + ' ' + cost * n + '.' }; }
  var d = pick([6, 8, 10, 12]), a = ri(1, Math.floor(d / 2) - 1), b = ri(1, d - a - 1), r = d - a - b;
  return { topic: 'Fraction word problem', q: 'A pizza has ' + d + ' equal slices. Mia eats ' + frH(a, d) + ' of it and Leo eats ' + frH(b, d) + '. What fraction of the pizza is left?',
    raw: [rawFrac(r, d), rawFrac(a + b, d), rawFrac(r, d + d), rawFrac(r + 1, d), rawFrac(Math.max(1, r - 1), d)], fill: function () { return rawFrac(ri(1, d - 1), d); },
    meta: { type: 'num', expr: '1-' + a + '/' + d + '-' + b + '/' + d }, hint: 'The whole pizza is ' + frH(d, d) + '. Subtract what they ate: ' + d + ' ' + MI + ' ' + a + ' ' + MI + ' ' + b + ' = ' + r + ' slices left.' };
};
Ia.equiv = function () {
  var base = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [5, 6]]), a = base[0], b = base[1], k = ri(2, 5);
  var c = [{ k: 'c', s: frH(a * k, b * k) }], v = a / b;
  [[a * k, b * k + 1], [a + k, b + k], [a * k, b], [a, b * k], [a * k + 1, b * k], [b * k - a, b * k]].forEach(function (p) { if (p[1] > 0 && Math.abs(p[0] / p[1] - v) > 1e-9) c.push({ k: p[0] / p[1] + '', s: frH(p[0], p[1]) }); });
  return { topic: 'Equivalent fractions', q: 'Which fraction is equal to ' + frH(a, b) + '?', raw: c, fill: function () { var n = ri(1, 11), dd = ri(2, 12); return Math.abs(n / dd - v) < 1e-9 ? null : { k: n / dd + '', s: frH(n, dd) }; },
    meta: { type: 'equiv', a: a, b: b }, hint: 'Multiply the top AND bottom by the same number: ' + frH(a, b) + ' = ' + frH(a + '\u00d7' + k, b + '\u00d7' + k) + '.' };
};
Ia.missingSide = function () {
  var W = ri(3, 9), L = ri(4, 15), u = pick(UNITS), A = W * L;
  return { topic: 'Area: find the missing side', q: 'A rectangle has an area of ' + A + ' sq ' + u + '. One side is ' + W + ' ' + u + '. How long is the other side?', ans: I(L), mode: 'pos', unit: ' ' + u,
    dis: [I(A - W), I(L + 1), I(L - 1), I(A + W), I(2 * L)], expr: A + '/' + W, hint: 'Area = side \u00d7 side, so divide: ' + A + ' \u00f7 ' + W + '.' };
};
function longDivSteps(n, d) {
  var ds = String(n), cur = 0, steps = [], started = false;
  for (var i = 0; i < ds.length; i++) {
    var dig = +ds[i];
    cur = cur * 10 + dig;
    if (!started) {
      if (cur < d && i < ds.length - 1) continue;
      started = true;
      var qd = Math.floor(cur / d), rem = cur % d;
      steps.push(cur + DV + d + ' = ' + qd + ' (' + (qd * d) + ', left ' + rem + ')');
      cur = rem;
    } else {
      var qd2 = Math.floor(cur / d), rem2 = cur % d;
      steps.push('bring down ' + dig + ' → ' + cur + DV + d + ' = ' + qd2 + ' (' + (qd2 * d) + ', left ' + rem2 + ')');
      cur = rem2;
    }
  }
  var q = Math.floor(n / d), r = n % d;
  return 'Long division: ' + steps.join('; ') + '. Answer: ' + (r ? q + ' R ' + r : q + ' (no remainder)') + '.';
}
function fmtQR(q, r) { return r ? q + ' R ' + r : String(q); }
function rawQR(q, r, d) { return q > 0 && r >= 0 && r < d && isFinite(q) ? { k: q + 'r' + r, s: fmtQR(q, r) } : null; }
Ia.longDiv = function () {
  var d = ri(2, 9), wantRem = Math.random() < 0.7, fourDigit = Math.random() < 0.45;
  var n = fourDigit ? ri(1000, 9999) : ri(108, 999);
  if (!wantRem) { n = Math.floor(n / d) * d; }
  else if (n % d === 0) { n = n + ri(1, d - 1); if (n > 9999) n -= d; }
  var q = Math.floor(n / d), r = n % d, cands = [rawQR(q, r, d)];
  if (r > 0) {
    var altR = d > 2 ? (r > 1 ? r - 1 : r + 1) : 0;
    cands.push(rawQR(q, 0, d), rawQR(q + 1, r, d), rawQR(q - 1, r, d), rawQR(q, altR, d), rawQR(q + 10, r, d), rawQR(q - 10, r, d));
  } else {
    cands.push(rawQR(q + 1, 0, d), rawQR(q - 1, 0, d), rawQR(q, ri(1, d - 1), d), rawQR(q + 10, 0, d), rawQR(q - 10, 0, d), rawQR(q - 1, d - 1, d));
  }
  return { topic: 'Long division', q: n + DV + d, pure: true, raw: cands,
    fill: function () { var dq = ri(-5, 5), rr = Math.random() < 0.7 ? ri(1, d - 1) : 0; return rawQR(q + dq, rr, d); },
    meta: { type: 'longDiv', n: n, d: d, q: q, r: r }, hint: longDivSteps(n, d) };
};
function packWord(o) {
  var total = o.a * o.b, q = Math.floor(total / o.d), r = total % o.d, ans = r > 0 ? q + 1 : q;
  var step1 = 'Step 1: ' + o.a + X + o.b + ' = ' + total + ' ' + o.itemPlur + '. ';
  var step2 = r > 0
    ? 'Step 2: ' + total + DV + o.d + ' = ' + q + ' R ' + r + '. Since ' + r + ' more ' + (r === 1 ? o.itemSing : o.itemPlur) + ' ' + (r === 1 ? 'is' : 'are') + ' needed, round up to ' + ans + ' ' + o.unit + '.'
    : 'Step 2: ' + total + DV + o.d + ' = ' + q + ' with no remainder, so ' + ans + ' ' + o.unit + ' is exact.';
  var dis = r > 0
    ? [I(q), I(ans + 1), I(Math.max(1, q - 1))]
    : [I(ans + 1), I(Math.max(1, ans - 1)), I(ans + 2), I(total)];
  return { topic: 'Multi-step word problem', q: o.q, ans: I(ans), mode: 'pos', unit: ' ' + o.unit, dis: dis,
    meta: { type: 'multDivWord', a: o.a, b: o.b, d: o.d, total: total, q: q, r: r, ans: ans, unit: o.unit },
    hint: step1 + step2 };
}
Ia.multDivWord = function () {
  var t = ri(0, 7);
  if (t === 0) {
    return packWord({ a: 26, b: 3, d: 8, itemSing: 'pencil', itemPlur: 'pencils', unit: 'packs',
      q: 'A teacher has 26 kids. She needs to give each kid 3 pencils. Each pack of pencils has 8 pencils. How many packs does the teacher need?' });
  }
  var wantEven = Math.random() < 0.25, a, b, d, g = 0;
  function pickNums(a1, a2, b1, b2, d1, d2) {
    do { g++; a = ri(a1, a2); b = ri(b1, b2); d = ri(d1, d2); }
    while (g < 80 && (a === d || b === d || Math.floor(a * b / d) < 2 || (wantEven ? (a * b) % d !== 0 : (a * b) % d === 0)));
    if (Math.floor(a * b / d) < 2) { a = 12; b = 3; d = 8; }
  }
  if (t === 1) { pickNums(14, 34, 2, 5, 4, 9);
    return packWord({ a: a, b: b, d: d, itemSing: 'pencil', itemPlur: 'pencils', unit: 'packs',
      q: 'A teacher has ' + a + ' kids. She needs to give each kid ' + b + ' pencils. Each pack has ' + d + ' pencils. How many packs does the teacher need?' }); }
  if (t === 2) { pickNums(12, 32, 2, 5, 4, 9);
    return packWord({ a: a, b: b, d: d, itemSing: 'granola bar', itemPlur: 'granola bars', unit: 'boxes',
      q: 'A coach brings snacks for ' + a + ' players. Each player gets ' + b + ' granola bars. Each box has ' + d + ' bars. How many boxes does the coach need?' }); }
  if (t === 3) { pickNums(12, 28, 2, 4, 4, 9);
    return packWord({ a: a, b: b, d: d, itemSing: 'cupcake', itemPlur: 'cupcakes', unit: 'trays',
      q: 'Maya is planning a party for ' + a + ' friends. Each friend gets ' + b + ' cupcakes. Each tray holds ' + d + ' cupcakes. How many trays does Maya need?' }); }
  if (t === 4) { pickNums(3, 6, 16, 28, 6, 9);
    return packWord({ a: a, b: b, d: d, itemSing: 'student', itemPlur: 'students', unit: 'vans',
      q: a + ' classes are going on a field trip, with ' + b + ' students in each class. Each van holds ' + d + ' students. How many vans are needed?' }); }
  if (t === 5) { pickNums(4, 9, 12, 25, 5, 9);
    return packWord({ a: a, b: b, d: d, itemSing: 'sticker', itemPlur: 'stickers', unit: 'pages',
      q: 'Ian buys ' + a + ' packs of ' + b + ' stickers. He puts ' + d + ' stickers on each page of his album. How many pages does he need for all his stickers?' }); }
  if (t === 6) { pickNums(14, 30, 3, 6, 5, 9);
    return packWord({ a: a, b: b, d: d, itemSing: 'marker', itemPlur: 'markers', unit: 'boxes',
      q: 'A craft club has ' + a + ' kids. Each kid needs ' + b + ' markers. Each box holds ' + d + ' markers. How many boxes does the club need?' }); }
  pickNums(3, 8, 12, 24, 5, 9);
  return packWord({ a: a, b: b, d: d, itemSing: 'book', itemPlur: 'books', unit: 'shelves',
    q: 'A library buys ' + a + ' sets of ' + b + ' books. Each shelf holds ' + d + ' books. How many shelves are needed to hold all the books?' });
};
var IAN = {
  spark: [[0.22, Ia.mult1], [0.20, Ia.areaRect], [0.16, Ia.fracLike], [0.11, Ia.factor], [0.11, Ia.multiple], [0.10, Ia.longDiv], [0.10, Ia.multDivWord]],
  blast: [[0.26, Ia.longDiv], [0.22, Ia.multDivWord], [0.18, Ia.multBig], [0.14, Ia.missing], [0.10, Ia.div], [0.10, Ia.areaRect]],
  nova: [[0.35, Ia.multDivWord], [0.25, Ia.longDiv], [0.25, Ia.missing], [0.15, Ia.word]],
  heal: [[0.25, Ia.equiv], [0.20, Ia.missingSide], [0.15, Ia.fracLike], [0.15, Ia.factor], [0.15, Ia.multiple], [0.10, Ia.longDiv]]
};

var TRACKS = { sean: SEAN, ian: IAN };
function generate(track, tier) { var t = TRACKS[track] || SEAN; var fn = wpick(t[tier] || t.spark); return mk(fn(), tier, track); }
var api = { generate: generate, F: F, decS: decS, fracH: fracH, TIERS: ['spark', 'blast', 'nova', 'heal'] };
root.QuestMath = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
