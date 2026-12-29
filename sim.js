// 작은 양자 시뮬레이터. 상태는 {n, re, im}, 큐비트 0이 가장 낮은 자리(표기에서 맨 오른쪽)
const Q = (() => {
  const r2 = Math.SQRT1_2, C = (a, b = 0) => [a, b];
  const G = {
    I: [C(1), C(0), C(0), C(1)],
    X: [C(0), C(1), C(1), C(0)],
    Y: [C(0), C(0, -1), C(0, 1), C(0)],
    Z: [C(1), C(0), C(0), C(-1)],
    H: [C(r2), C(r2), C(r2), C(-r2)],
    S: [C(1), C(0), C(0), C(0, 1)],
    T: [C(1), C(0), C(0), C(r2, r2)]
  };
  const phase = t => [C(1), C(0), C(0), C(Math.cos(t), Math.sin(t))];
  const zero = (n, k = 0) => { const s = { n, re: new Float64Array(1 << n), im: new Float64Array(1 << n) }; s.re[k] = 1; return s; };
  const copy = s => ({ n: s.n, re: s.re.slice(), im: s.im.slice() });
  // U를 큐비트 q에 적용. ctrl은 조건 큐비트 목록
  function apply(s, U, q, ctrl = []) {
    const N = 1 << s.n, b = 1 << q; let cm = 0; for (const c of ctrl) cm |= 1 << c;
    for (let i = 0; i < N; i++) {
      if (i & b || (i & cm) !== cm) continue;
      const j = i | b, ar = s.re[i], ai = s.im[i], br = s.re[j], bi = s.im[j];
      s.re[i] = U[0][0] * ar - U[0][1] * ai + U[1][0] * br - U[1][1] * bi;
      s.im[i] = U[0][0] * ai + U[0][1] * ar + U[1][0] * bi + U[1][1] * br;
      s.re[j] = U[2][0] * ar - U[2][1] * ai + U[3][0] * br - U[3][1] * bi;
      s.im[j] = U[2][0] * ai + U[2][1] * ar + U[3][0] * bi + U[3][1] * br;
    }
    return s;
  }
  const prob = s => Array.from(s.re, (x, i) => x * x + s.im[i] * s.im[i]);
  const pick = p => { let r = Math.random() * p.reduce((a, b) => a + b, 0); for (let i = 0; i < p.length; i++) { r -= p[i]; if (r < 0) return i; } return p.length - 1; };
  // 큐비트 q 하나만 측정. 상태를 바꾸고 결과를 돌려준다
  function measure(s, q, force) {
    const b = 1 << q; let p1 = 0; for (let i = 0; i < s.re.length; i++) if (i & b) p1 += s.re[i] ** 2 + s.im[i] ** 2;
    const m = force ?? (Math.random() < p1 ? 1 : 0), k = 1 / Math.sqrt(m ? p1 : 1 - p1);
    for (let i = 0; i < s.re.length; i++) { const keep = (i & b ? 1 : 0) === m; s.re[i] = keep ? s.re[i] * k : 0; s.im[i] = keep ? s.im[i] * k : 0; }
    return m;
  }
  const inner = (a, b) => { let r = 0, m = 0; for (let i = 0; i < a.re.length; i++) { r += a.re[i] * b.re[i] + a.im[i] * b.im[i]; m += a.re[i] * b.im[i] - a.im[i] * b.re[i]; } return [r, m]; };
  const fid = (a, b) => { const [r, m] = inner(a, b); return r * r + m * m; };
  const of = (n, list) => { const s = { n, re: new Float64Array(1 << n), im: new Float64Array(1 << n) }; let t = 0; list.forEach(([r, m], i) => { s.re[i] = r; s.im[i] = m || 0; t += r * r + (m || 0) ** 2; }); t = Math.sqrt(t); s.re = s.re.map(x => x / t); s.im = s.im.map(x => x / t); return s; };
  // 1큐비트 상태 <-> 블로흐 벡터
  const fromAngles = (th, ph) => of(1, [[Math.cos(th / 2), 0], [Math.cos(ph) * Math.sin(th / 2), Math.sin(ph) * Math.sin(th / 2)]]);
  const bloch = s => { const [a, b] = s.re, [c, d] = s.im; return [2 * (a * b + c * d), 2 * (a * d - c * b), a * a + c * c - b * b - d * d]; };
  const angles = v => [Math.acos(Math.max(-1, Math.min(1, v[2]))), (Math.atan2(v[1], v[0]) + 2 * Math.PI) % (2 * Math.PI)];
  // 게이트를 블로흐 구 회전으로: [축, 각]
  const AX = { X: [[1, 0, 0], Math.PI], Y: [[0, 1, 0], Math.PI], Z: [[0, 0, 1], Math.PI], H: [[r2, 0, r2], Math.PI], S: [[0, 0, 1], Math.PI / 2], T: [[0, 0, 1], Math.PI / 4] };
  const rot = (v, k, t) => { const c = Math.cos(t), s = Math.sin(t), d = v[0] * k[0] + v[1] * k[1] + v[2] * k[2]; return [0, 1, 2].map(i => v[i] * c + (k[(i + 1) % 3] * v[(i + 2) % 3] - k[(i + 2) % 3] * v[(i + 1) % 3]) * s + k[i] * d * (1 - c)); };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const modpow = (a, e, n) => { let r = 1; a %= n; while (e > 0) { if (e & 1) r = r * a % n; a = a * a % n; e = Math.floor(e / 2); } return r; };
  const order = (a, n) => { let r = 1, x = a % n; while (x !== 1) { x = x * a % n; r++; if (r > n) return 0; } return r; };
  // 위상추정에서 결과 j가 나올 확률 (세는 눈금 M개, 실제 위상 phi)
  const qpe = (j, M, phi) => { let d = phi - j / M; d -= Math.round(d); if (Math.abs(d) < 1e-12) return 1; const s = Math.sin(Math.PI * M * d) / (M * Math.sin(Math.PI * d)); return s * s; };
  // c/Q에 가까운 분수 중 분모가 N보다 작은 것 (연분수)
  function convergents(c, Qn, N) { const out = []; let a = c, b = Qn, h0 = 0, h1 = 1, k0 = 1, k1 = 0; while (b) { const q = Math.floor(a / b); [a, b] = [b, a - q * b]; [h0, h1] = [h1, q * h1 + h0]; [k0, k1] = [k1, q * k1 + k0]; if (k1 >= N) break; out.push([h1, k1]); } return out; }
  const bits = (x, n) => x.toString(2).padStart(n, '0');
  return { G, phase, zero, copy, apply, prob, pick, measure, inner, fid, of, fromAngles, bloch, angles, AX, rot, gcd, modpow, order, qpe, convergents, bits };
})();
if (typeof module !== 'undefined') module.exports = Q;
