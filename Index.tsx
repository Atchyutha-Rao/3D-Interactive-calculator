import React, { useMemo, useState } from 'react';

type Tone = 'num' | 'fn' | 'op' | 'util' | 'eq';
type Key = { l: string; v?: string; t: Tone; a?: 'clear' | 'back' | 'eq' | 'ans' | 'deg' };

const FUNCS: Record<string, (x: number, deg: boolean) => number> = {
  sin: (x, d) => Math.sin(d ? (x * Math.PI) / 180 : x),
  cos: (x, d) => Math.cos(d ? (x * Math.PI) / 180 : x),
  tan: (x, d) => Math.tan(d ? (x * Math.PI) / 180 : x),
  asin: (x, d) => (Math.asin(x) * (d ? 180 : 1)) / Math.PI,
  acos: (x, d) => (Math.acos(x) * (d ? 180 : 1)) / Math.PI,
  atan: (x, d) => (Math.atan(x) * (d ? 180 : 1)) / Math.PI,
  sinh: (x) => Math.sinh(x),
  cosh: (x) => Math.cosh(x),
  tanh: (x) => Math.tanh(x),
  ln: (x) => Math.log(x),
  log: (x) => Math.log10(x),
  sqrt: (x) => Math.sqrt(x),
  cbrt: (x) => Math.cbrt(x),
  exp: (x) => Math.exp(x),
  abs: (x) => Math.abs(x),
};

const fact = (n: number): number => {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
};

// Recursive-descent evaluator: + - * / mod ^ ! nCr nPr, functions, constants
function evaluate(src: string, deg: boolean): number {
  const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  const eat = (t: string) => { ws(); if (s.startsWith(t, i)) { i += t.length; return true; } return false; };

  const expr = (): number => {
    let v = term();
    for (;;) {
      if (eat('+')) v += term();
      else if (eat('-')) v -= term();
      else return v;
    }
  };
  const term = (): number => {
    let v = unary();
    for (;;) {
      if (eat('*')) v *= unary();
      else if (eat('/')) v /= unary();
      else if (eat('mod')) v %= unary();
      else if (eat('nCr')) { const k = unary(); v = fact(v) / (fact(k) * fact(v - k)); }
      else if (eat('nPr')) { const k = unary(); v = fact(v) / fact(v - k); }
      else {
        ws();
        if (i < s.length && /[0-9.(a-z]/.test(s[i])) v *= unary(); // implicit multiply
        else return v;
      }
    }
  };
  const unary = (): number => {
    if (eat('-')) return -unary();
    if (eat('+')) return unary();
    return power();
  };
  const power = (): number => {
    const b = postfix();
    if (eat('^')) return Math.pow(b, unary());
    return b;
  };
  const postfix = (): number => {
    let v = primary();
    while (eat('!')) v = fact(v);
    return v;
  };
  const primary = (): number => {
    ws();
    if (eat('(')) {
      const v = expr();
      if (!eat(')')) throw new Error('paren');
      return v;
    }
    const num = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if (num) { i += num[0].length; return parseFloat(num[0]); }
    const id = /^[a-z]+/.exec(s.slice(i));
    if (id) {
      const name = id[0];
      i += name.length;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      const f = FUNCS[name];
      if (!f || !eat('(')) throw new Error('fn');
      const v = expr();
      if (!eat(')')) throw new Error('paren');
      return f(v, deg);
    }
    throw new Error('syntax');
  };

  const result = expr();
  ws();
  if (i !== s.length) throw new Error('syntax');
  return result;
}

const fmt = (v: number) => String(Number(v.toPrecision(12)));

const ROWS: Key[][] = [
  [{ l: 'sin', v: 'sin(', t: 'fn' }, { l: 'cos', v: 'cos(', t: 'fn' }, { l: 'tan', v: 'tan(', t: 'fn' }, { l: 'ln', v: 'ln(', t: 'fn' }, { l: 'log', v: 'log(', t: 'fn' }],
  [{ l: 'sin⁻¹', v: 'asin(', t: 'fn' }, { l: 'cos⁻¹', v: 'acos(', t: 'fn' }, { l: 'tan⁻¹', v: 'atan(', t: 'fn' }, { l: '√', v: 'sqrt(', t: 'fn' }, { l: '∛', v: 'cbrt(', t: 'fn' }],
  [{ l: 'sinh', v: 'sinh(', t: 'fn' }, { l: 'cosh', v: 'cosh(', t: 'fn' }, { l: 'tanh', v: 'tanh(', t: 'fn' }, { l: 'eˣ', v: 'exp(', t: 'fn' }, { l: '|x|', v: 'abs(', t: 'fn' }],
  [{ l: '(', v: '(', t: 'fn' }, { l: ')', v: ')', t: 'fn' }, { l: 'π', v: 'pi', t: 'fn' }, { l: 'e', v: 'e', t: 'fn' }, { l: 'mod', v: 'mod', t: 'fn' }],
  [{ l: 'x²', v: '^2', t: 'fn' }, { l: 'xʸ', v: '^', t: 'fn' }, { l: 'x!', v: '!', t: 'fn' }, { l: 'nCr', v: 'nCr', t: 'fn' }, { l: 'nPr', v: 'nPr', t: 'fn' }],
  [{ l: '7', v: '7', t: 'num' }, { l: '8', v: '8', t: 'num' }, { l: '9', v: '9', t: 'num' }, { l: '÷', v: '/', t: 'op' }, { l: 'AC', t: 'util', a: 'clear' }],
  [{ l: '4', v: '4', t: 'num' }, { l: '5', v: '5', t: 'num' }, { l: '6', v: '6', t: 'num' }, { l: '×', v: '*', t: 'op' }, { l: '⌫', t: 'util', a: 'back' }],
  [{ l: '1', v: '1', t: 'num' }, { l: '2', v: '2', t: 'num' }, { l: '3', v: '3', t: 'num' }, { l: '−', v: '-', t: 'op' }, { l: 'Ans', t: 'op', a: 'ans' }],
  [{ l: '0', v: '0', t: 'num' }, { l: '.', v: '.', t: 'num' }, { l: 'DEG', t: 'op', a: 'deg' }, { l: '+', v: '+', t: 'op' }, { l: '=', t: 'eq', a: 'eq' }],
];

const TONE: Record<Tone, string> = {
  num: 'bg-secondary text-secondary-foreground',
  fn: 'bg-muted text-foreground',
  op: 'bg-accent text-accent-foreground',
  util: 'bg-destructive text-destructive-foreground',
  eq: 'bg-primary text-primary-foreground',
};

const Index = () => {
  const [expr, setExpr] = useState('');
  const [done, setDone] = useState(false);
  const [err, setErr] = useState(false);
  const [deg, setDeg] = useState(true);
  const [ans, setAns] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const preview = useMemo(() => {
    if (!expr || done) return null;
    try {
      const v = evaluate(expr, deg);
      return isFinite(v) ? fmt(v) : null;
    } catch {
      return null;
    }
  }, [expr, deg, done]);

  const press = (v: string) => {
    setExpr((prev) => (done && /^[0-9.(a-z]/.test(v) ? '' : prev) + v);
    setDone(false);
    setErr(false);
  };

  const equals = () => {
    try {
      const v = evaluate(expr, deg);
      if (!isFinite(v)) throw new Error('nan');
      setAns(v);
      setExpr(fmt(v));
      setDone(true);
      setErr(false);
    } catch {
      setErr(true);
      setDone(false);
    }
  };

  const run = (k: Key) => {
    if (k.a === 'clear') { setExpr(''); setDone(false); setErr(false); return; }
    if (k.a === 'back') { setExpr((p) => (done ? '' : p.slice(0, -1))); setDone(false); setErr(false); return; }
    if (k.a === 'eq') return equals();
    if (k.a === 'ans') return press(fmt(ans));
    if (k.a === 'deg') return setDeg((d) => !d);
    if (k.v) press(k.v);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 18, y: px * 18 });
  };

  const main = err ? 'Error' : done ? expr : preview ?? (expr || '0');

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center overflow-hidden p-4">
      {/* Floating 3D ring of cubes in the background */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ perspective: '900px' }}
      >
        <div
          className="relative w-0 h-0 animate-[spin_30s_linear_infinite]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute -left-10 -top-10 w-20 h-20 rounded-xl border border-primary/30 bg-primary/10"
              style={{ transform: `rotateY(${i * 45}deg) translateZ(340px) rotateX(${i * 20}deg)` }}
            />
          ))}
        </div>
      </div>

      <div className="relative w-full max-w-sm" style={{ perspective: '1200px' }}>
        <div
          onPointerMove={onMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          className="relative rounded-3xl border border-border bg-card p-5 shadow-2xl transition-transform duration-200 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          {/* Back plate for depth */}
          <div
            className="absolute inset-0 -z-10 rounded-3xl bg-primary/20 blur-sm"
            style={{ transform: 'translateZ(-30px) translate(10px, 14px)' }}
          />

          <div className="flex items-center justify-between mb-3" style={{ transform: 'translateZ(30px)' }}>
            <h1 className="text-lg font-semibold tracking-tight">Scientific Calculator</h1>
            <span className="text-xs rounded-full bg-muted px-2 py-1 text-muted-foreground">{deg ? 'DEG' : 'RAD'}</span>
          </div>

          {/* Display */}
          <div
            className="rounded-2xl border border-border bg-background/60 p-4 mb-4 min-h-[110px] flex flex-col justify-end items-end shadow-inner"
            style={{ transform: 'translateZ(40px)' }}
          >
            <div className="text-sm text-muted-foreground min-h-[20px] break-all text-right">
              {done ? '' : expr}
            </div>
            <div className="text-3xl sm:text-4xl font-semibold break-all text-right transition-all">{main}</div>
          </div>

          {/* Keys */}
          <div className="grid grid-cols-5 gap-2" style={{ transform: 'translateZ(20px)' }}>
            {ROWS.flat().map((k, idx) => (
              <button
                key={idx}
                onClick={() => run(k)}
                style={{ transform: 'translateZ(14px)' }}
                className={`h-11 sm:h-12 rounded-xl text-sm sm:text-base font-medium shadow-md border border-border/40 transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0.5 active:scale-95 ${TONE[k.t]} ${k.a === 'deg' && deg ? 'ring-2 ring-ring' : ''}`}
              >
                {k.l}
              </button>
            ))}
          </div>

          <p className="mt-4 text-center text-xs text-muted-foreground" style={{ transform: 'translateZ(10px)' }}>
            Move your pointer over the calculator to tilt it in 3D
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
