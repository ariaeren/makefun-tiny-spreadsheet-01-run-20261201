import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const CODES = ['#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#N/A', '#NUM!', '#CIRC!'];
const E: Record<string, { e: string }> = {};
for (const c of CODES) E[c] = { e: c };
const err = (c: string) => E[c];
const isE = (v: any) => v !== null && typeof v === 'object' && typeof v.e === 'string';

const RE = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;

function toks(s: string) {
  const o: any[] = [];
  RE.lastIndex = 0;
  let at = 0;
  while (at < s.length) {
    if (/^\s*$/.test(s.slice(at))) break;
    RE.lastIndex = at;
    const m = RE.exec(s);
    if (!m) throw new Error('token');
    at = RE.lastIndex;
    if (m[1] !== undefined) o.push({ t: 'n', v: Number(m[1]) });
    else if (m[2] !== undefined) o.push({ t: 's', v: m[2].slice(1, -1).split('""').join('"') });
    else if (m[3] !== undefined) o.push({ t: 'r', v: m[3].split('$').join('') });
    else if (m[4] !== undefined) o.push({ t: 'w', v: m[4].toUpperCase() });
    else o.push({ t: 'o', v: m[5] });
  }
  return o;
}

const co = (s: string) => ({ c: s.charCodeAt(0) - 64, r: Number(s.slice(1)) });

function parse(src: string): any {
  const T = toks(src);
  let i = 0;
  const is = (v: string) => T[i] !== undefined && T[i].t === 'o' && T[i].v === v;
  const ex = (v: string) => { if (!is(v)) throw new Error('expect ' + v); i++; };
  const bin = (nx: any, ops: string[]) => () => {
    let a = nx();
    while (T[i] !== undefined && T[i].t === 'o' && ops.includes(T[i].v)) { const o = T[i++].v; a = { k: 'b', o, a, b: nx() }; }
    return a;
  };
  const prim = (): any => {
    const t = T[i++];
    if (!t) throw new Error('end of formula');
    if (t.t === 'n' || t.t === 's') return { k: 'l', v: t.v };
    if (t.t === 'r') {
      const [p, q] = t.v.split(':');
      if (q === undefined) return { k: 'r', ...co(p) };
      const a = co(p), b = co(q);
      return { k: 'G', c1: Math.min(a.c, b.c), r1: Math.min(a.r, b.r), c2: Math.max(a.c, b.c), r2: Math.max(a.r, b.r) };
    }
    if (t.t === 'w') {
      if (is('(')) {
        i++;
        const A: any[] = [];
        if (!is(')')) { A.push(cmp()); while (is(',')) { i++; A.push(cmp()); } }
        ex(')');
        return { k: 'f', n: t.v, a: A };
      }
      if (t.v === 'TRUE' || t.v === 'FALSE') return { k: 'l', v: t.v === 'TRUE' };
      return { k: 'x', n: t.v };
    }
    if (t.v === '(') { const e = cmp(); ex(')'); return e; }
    throw new Error('unexpected ' + t.v);
  };
  const un = (): any => { if (is('-') || is('+')) { const o = T[i++].v; return { k: 'u', o, a: un() }; } return prim(); };
  const pct = (): any => { let a = un(); while (is('%')) { i++; a = { k: 'p', a }; } return a; };
  const pow = bin(pct, ['^']), mul = bin(pow, ['*', '/']), add = bin(mul, ['+', '-']), cat = bin(add, ['&']);
  const cmp = bin(cat, ['=', '<>', '<', '>', '<=', '>=']);
  const t = cmp();
  if (i < T.length) throw new Error('trailing');
  return t;
}

const con = (s: string) => s.startsWith("'") ? s.slice(1) : s === 'TRUE' ? true : s === 'FALSE' ? false : /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s;

function walk(n: any, S: any[], G: any[]) {
  if (n.k === 'r') S.push(n);
  else if (n.k === 'G') G.push(n);
  else if (n.k === 'b') { walk(n.a, S, G); walk(n.b, S, G); }
  else if (n.k === 'u' || n.k === 'p') walk(n.a, S, G);
  else if (n.k === 'f') for (const a of n.a) walk(a, S, G);
}

function dfc(y: number, m: number, d: number) {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
function cfd(z: number) {
  z += 719468;
  const era = Math.floor(z / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return [yoe + era * 400 + (m <= 2 ? 1 : 0), m, d];
}
const EP = dfc(1899, 12, 30);

function book(cells: any[]) {
  const at = new Map<number, any>();
  const F: any[] = [];
  for (const x of cells) {
    const f = x.s.startsWith('=');
    const y: any = { ...x, f, val: undefined, ast: f ? parse(x.s.slice(1)) : null, dep: [], circ: false };
    if (!f) y.val = con(x.s);
    at.set(y.r * 32 + y.c, y);
    if (f) F.push(y);
  }
  for (const f of F) {
    const S: any[] = [], G: any[] = [], d = new Set<any>();
    walk(f.ast, S, G);
    for (const s of S) { const g = at.get(s.r * 32 + s.c); if (g && g.f) d.add(g); }
    for (const q of G) for (const g of F) if (g.c >= q.c1 && g.c <= q.c2 && g.r >= q.r1 && g.r <= q.r2) d.add(g);
    f.dep = [...d];
  }
  for (const f of F) {
    const seen = new Set<any>();
    const st = [...f.dep];
    while (st.length) {
      const w = st.pop();
      if (w === f) { f.circ = true; break; }
      if (seen.has(w)) continue;
      seen.add(w);
      for (const t of w.dep) st.push(t);
    }
  }
  const fin = (x: number) => Number.isFinite(x) ? x : err('#NUM!');
  const rank = (v: any) => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
  const nt = (n: number) => n === 0 ? '0' : String(Number(n.toPrecision(15)));
  const NRE = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
  const tN = (v: any): any => {
    if (typeof v === 'number') return v;
    if (v === null) return 0;
    if (isE(v)) return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const m = NRE.exec(v);
    return m === null ? err('#VALUE!') : m[2] === '%' ? Number(m[1]) / 100 : Number(m[1]);
  };
  const tT = (v: any): any => typeof v === 'string' ? v : v === null ? '' : isE(v) ? v : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : nt(v);
  const tB = (v: any): any => {
    if (typeof v === 'boolean') return v;
    if (isE(v)) return v;
    if (v === null) return false;
    if (typeof v === 'number') return v !== 0;
    const u = v.toUpperCase();
    return u === 'TRUE' ? true : u === 'FALSE' ? false : err('#VALUE!');
  };
  const ord = (a: any, b: any) => {
    if (a === null || b === null) {
      if (a === null && b === null) return 0;
      if (a === null) a = typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false;
      else b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false;
    }
    const ra = rank(a), rb = rank(b);
    if (ra !== rb) return ra < rb ? -1 : 1;
    if (ra === 1) { const la = a.toLowerCase(), lb = b.toLowerCase(); return la < lb ? -1 : la > lb ? 1 : 0; }
    const x = +a, y = +b;
    return x < y ? -1 : x > y ? 1 : 0;
  };
  const rectOf = (n: any) => n.k === 'G' ? n : n.k === 'r' ? { c1: n.c, r1: n.r, c2: n.c, r2: n.r } : null;
  const cellsOf = (q: any) => { const o: any[] = []; for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) o.push(cv(c, r)); return o; };
  const nums = (args: any[]): any => {
    const o: number[] = [];
    for (const a of args) {
      const q = rectOf(a);
      if (q !== null) {
        for (const v of cellsOf(q)) { if (isE(v)) return v; if (typeof v === 'number') o.push(v); }
      } else {
        const v = tN(ev(a));
        if (isE(v)) return v;
        o.push(v);
      }
    }
    return o;
  };
  const look = (v: any, list: any[], t: number) => {
    let f = -1;
    for (let k = 0; k < list.length; k++) {
      const x = list[k];
      if (x === null || isE(x) || v === null || isE(v) || rank(x) !== rank(v)) continue;
      const o = ord(x, v);
      if (t === 0) { if (o === 0) return k; }
      else if (t === 1 ? o <= 0 : o >= 0) f = k;
      else break;
    }
    return f;
  };
  const FN = new Map<string, (a: any[]) => any>();
  const numsFn = (f: (x: number[]) => any) => (a: any[]) => { const xs = nums(a); return isE(xs) ? xs : f(xs); };
  FN.set('SUM', numsFn((xs) => { let s = 0; for (const x of xs) s += x; return fin(s); }));
  FN.set('AVERAGE', numsFn((xs) => { if (!xs.length) return err('#DIV/0!'); let s = 0; for (const x of xs) s += x; return fin(s / xs.length); }));
  FN.set('MIN', numsFn((xs) => { let m = xs.length ? xs[0] : 0; for (const x of xs) if (x < m) m = x; return m; }));
  FN.set('MAX', numsFn((xs) => { let m = xs.length ? xs[0] : 0; for (const x of xs) if (x > m) m = x; return m; }));
  FN.set('COUNT', (a) => {
    let n = 0;
    for (const x of a) {
      const q = rectOf(x);
      if (q !== null) { for (const v of cellsOf(q)) if (typeof v === 'number') n++; continue; }
      const v = ev(x);
      if (typeof v === 'number') n++;
      else if (typeof v === 'boolean' || (typeof v === 'string' && !isE(tN(v)))) n++;
    }
    return n;
  });
  FN.set('IF', (a) => {
    if (a.length < 2 || a.length > 3) return err('#VALUE!');
    const c = tB(ev(a[0]));
    if (isE(c)) return c;
    if (c) return ev(a[1]);
    return a.length === 3 ? ev(a[2]) : false;
  });
  FN.set('VLOOKUP', (a) => {
    if (a.length < 3 || a.length > 4) return err('#VALUE!');
    const v = ev(a[0]);
    if (isE(v)) return v;
    if (v === null) return err('#N/A');
    const q = rectOf(a[1]);
    if (q === null) return err('#VALUE!');
    let col = tN(ev(a[2]));
    if (isE(col)) return col;
    col = Math.trunc(col);
    const ap = a.length === 4 ? tB(ev(a[3])) : true;
    if (isE(ap)) return ap;
    if (col < 1) return err('#VALUE!');
    if (col > q.c2 - q.c1 + 1) return err('#REF!');
    const k = look(v, cellsOf({ c1: q.c1, r1: q.r1, c2: q.c1, r2: q.r2 }), ap ? 1 : 0);
    if (k < 0) return err('#N/A');
    return cv(q.c1 + col - 1, q.r1 + k);
  });
  FN.set('INDEX', (a) => {
    if (a.length < 2 || a.length > 3) return err('#VALUE!');
    const q = rectOf(a[0]);
    if (q === null) return err('#VALUE!');
    let row = tN(ev(a[1]));
    if (isE(row)) return row;
    row = Math.trunc(row);
    let col = 1;
    if (a.length === 3) {
      col = tN(ev(a[2]));
      if (isE(col)) return col;
      col = Math.trunc(col);
    } else if (q.r1 === q.r2 && q.c2 > q.c1) { col = row; row = 1; }
    if (row < 1 || col < 1) return err('#VALUE!');
    if (row > q.r2 - q.r1 + 1 || col > q.c2 - q.c1 + 1) return err('#REF!');
    return cv(q.c1 + col - 1, q.r1 + row - 1);
  });
  FN.set('MATCH', (a) => {
    if (a.length < 2 || a.length > 3) return err('#VALUE!');
    const v = ev(a[0]);
    if (isE(v)) return v;
    if (v === null) return err('#N/A');
    const q = rectOf(a[1]);
    if (q === null) return err('#VALUE!');
    let t = 1;
    if (a.length === 3) {
      let n = tN(ev(a[2]));
      if (isE(n)) return n;
      t = Math.sign(Math.trunc(n));
    }
    if (q.r1 !== q.r2 && q.c1 !== q.c2) return err('#N/A');
    const k = look(v, cellsOf(q), t);
    return k < 0 ? err('#N/A') : k + 1;
  });
  FN.set('CONCAT', (a) => {
    let s = '';
    for (const x of a) {
      const q = rectOf(x);
      for (const v of q !== null ? cellsOf(q) : [ev(x)]) {
        const t = tT(v);
        if (isE(t)) return t;
        s += t;
      }
    }
    return s;
  });
  const side = (a: any[], left: boolean) => {
    if (a.length < 1 || a.length > 2) return err('#VALUE!');
    const t = tT(ev(a[0]));
    if (isE(t)) return t;
    let n = 1;
    if (a.length === 2) { n = tN(ev(a[1])); if (isE(n)) return n; n = Math.trunc(n); }
    if (n < 0) return err('#VALUE!');
    return left ? t.slice(0, n) : n === 0 ? '' : t.slice(-n);
  };
  FN.set('LEFT', (a) => side(a, true));
  FN.set('RIGHT', (a) => side(a, false));
  FN.set('LEN', (a) => {
    if (a.length !== 1) return err('#VALUE!');
    const t = tT(ev(a[0]));
    return isE(t) ? t : t.length;
  });
  FN.set('DATE', (a) => {
    if (a.length !== 3) return err('#VALUE!');
    const p: number[] = [];
    for (const x of a) {
      let n = tN(ev(x));
      if (isE(n)) return n;
      p.push(Math.trunc(n));
    }
    const [y, m, d] = p;
    if (y < 1900 || y > 9999) return err('#NUM!');
    const mo = y * 12 + (m - 1), yy = Math.floor(mo / 12);
    const s = dfc(yy, mo - yy * 12 + 1, 1) + (d - 1) - EP;
    return s < 61 || s > 2958465 ? err('#NUM!') : s;
  });
  const part = (a: any[], k: number) => {
    if (a.length !== 1) return err('#VALUE!');
    let n = tN(ev(a[0]));
    if (isE(n)) return n;
    n = Math.floor(n);
    if (n < 61 || n > 2958465) return err('#NUM!');
    return cfd(n + EP)[k];
  };
  FN.set('YEAR', (a) => part(a, 0));
  FN.set('MONTH', (a) => part(a, 1));
  FN.set('DAY', (a) => part(a, 2));

  function ev(n: any): any {
    switch (n.k) {
      case 'l': return n.v;
      case 'r': return cv(n.c, n.r);
      case 'G': return err('#VALUE!');
      case 'x': return err('#NAME?');
      case 'u': {
        const v = ev(n.a);
        if (n.o === '+') return v;
        const x = tN(v);
        return isE(x) ? x : x === 0 ? 0 : -x;
      }
      case 'p': { const x = tN(ev(n.a)); return isE(x) ? x : x / 100; }
      case 'f': {
        const f = FN.get(n.n);
        return f === undefined ? err('#NAME?') : f(n.a);
      }
      case 'b': {
        const a = ev(n.a), b = ev(n.b);
        if (n.o === '&') {
          const s = tT(a);
          if (isE(s)) return s;
          const t = tT(b);
          return isE(t) ? t : s + t;
        }
        if (n.o === '=' || n.o === '<>' || n.o === '<' || n.o === '>' || n.o === '<=' || n.o === '>=') {
          if (isE(a)) return a;
          if (isE(b)) return b;
          const o = ord(a, b);
          return n.o === '=' ? o === 0 : n.o === '<>' ? o !== 0 : n.o === '<' ? o < 0 : n.o === '>' ? o > 0 : n.o === '<=' ? o <= 0 : o >= 0;
        }
        const x = tN(a);
        if (isE(x)) return x;
        const y = tN(b);
        if (isE(y)) return y;
        if (n.o === '+') return fin(x + y);
        if (n.o === '-') return fin(x - y);
        if (n.o === '*') return fin(x * y);
        if (n.o === '/') return y === 0 ? err('#DIV/0!') : fin(x / y);
        if (x === 0 && y === 0) return err('#NUM!');
        if (x === 0 && y < 0) return err('#DIV/0!');
        const p = Math.pow(x, y);
        return Number.isNaN(p) ? err('#NUM!') : fin(p);
      }
    }
    throw new Error('node ' + n.k);
  }
  const res = (v: any) => v === null ? 0 : v === undefined ? err('#VALUE!') : v;
  function cv(c: number, r: number): any {
    const x = at.get(r * 32 + c);
    if (x === undefined) return null;
    if (!x.f) return x.val;
    if (x.circ) return err('#CIRC!');
    if (x.val === undefined) x.val = res(ev(x.ast));
    return x.val;
  }
  return { cv, at };
}

function fmt(v: any) {
  if (isE(v)) return v.e;
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'string') return JSON.stringify(v);
  if (v === null) return '0';
  return String(v === 0 ? 0 : v);
}

for (const id of readdirSync(IN).sort()) {
  const lines = readFileSync(join(IN, id, 'workbook.txt'), 'utf8').split('\n');
  const cells: any[] = [];
  for (const ln of lines) {
    if (ln === '') continue;
    const t = ln.indexOf('\t');
    const m = /^([A-Z])([1-9]\d{0,2})$/.exec(ln.slice(0, t));
    cells.push({ ref: m[0], c: m[1].charCodeAt(0) - 64, r: Number(m[2]), s: ln.slice(t + 1) });
  }
  const b = book(cells);
  const out: string[] = [];
  for (const x of cells) if (x.s.startsWith('=')) out.push(x.ref + '\t' + fmt(b.cv(x.c, x.r)) + '\n');
  mkdirSync(join(OUT, id), { recursive: true });
  writeFileSync(join(OUT, id, 'values.txt'), out.join(''));
}
