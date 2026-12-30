// 공용 도구와 1~9번째 밤의 실험. 수식이나 기호는 class "sym"으로 감싸서, 메뉴에서 "수식도 보기"를 켰을 때만 보인다
const h = (tag, a = {}, ...kids) => {
  const e = tag === 'svg' || a.$svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const k in a) {
    if (k === '$svg') continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]);
    else if (k === 'html') e.innerHTML = a[k];
    else if (k === 'text') e.textContent = a[k];
    else if (k.startsWith('aria-')) e.setAttribute(k, a[k]);
    else if (a[k] === true) e.setAttribute(k, '');
    else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
  return e;
};
const sv = (tag, a = {}, ...k) => h(tag, { ...a, $svg: 1 }, ...k);
const escH = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 다른 밤은 {#id}로 적고, 보여 줄 때 "N번째 밤"으로 바꾼다
const ref = s => s.replace(/(color)?\{#(\w+)\}/g, (m, c, id) => { if (c) return m; const n = NIGHTS.findIndex(N => N.id === id); return n < 0 ? '다른 밤' : `${n + 1}번째 밤`; });
// 을(를) 은(는) 이(가) 과(와) (으)로 (이): 앞 글자(괄호 안은 건너뛴다)의 받침을 보고 고른다. 숫자는 읽는 소리대로
const josa = s => s.replace(/([^\s*()])((?:\([^()]*\))?\**)(을\(를\)|은\(는\)|이\(가\)|과\(와\)|\(으\)로|\(이\))/g, (m, c, st, j) => { const n = c.charCodeAt(0), b = n >= 0xAC00 && n <= 0xD7A3 ? (n - 0xAC00) % 28 : { 0: 21, 1: 8, 3: 16, 6: 1, 7: 8, 8: 8, L: 8, M: 16, N: 4, R: 8 }[c] || 0; return c + st + (j === '(으)로' ? (b && b !== 8 ? '으로' : '로') : j === '(이)' ? (b ? '이' : '') : j[b ? 0 : 2]); });
// $…$, $$…$$, **굵게**, [[낱말]], [[보이는 글|낱말]]
function rich(s) {
  const tex = (t, d) => { try { return katex.renderToString(t, { displayMode: d, throwOnError: false, strict: false }); } catch (e) { return `<i class="raw">${escH(t.replace(/\\(rangle|langle)/g, m => m === '\\rangle' ? '⟩' : '⟨').replace(/\\[a-z]+|[{}]/gi, ' '))}</i>`; } };
  s = josa(ref(s)); const word = t => t.replace(/\[\[(.+?)(?:\|(.+?))?\]\]/g, (_, a, b) => `<button type="button" class="term" data-w="${b || a}">${a}</button>`);
  return s.replace(/\n(?=\$\$)/g, '').replace(/(\$\$[^$]+\$\$)\n/g, '$1').split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map(p => p.startsWith('$$') ? tex(p.slice(2, -2), true) : p.startsWith('$') ? tex(p.slice(1, -1), false) : word(escH(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'))).join('');
}
const sym = () => document.getElementById('app').classList.contains('math');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const btn = (t, fn, c = '') => h('button', { type: 'button', class: 'b ' + c, onclick: fn, html: rich(t) });
function seg(opts, on, cur = 0, label = '') {
  const w = h('div', { class: 'seg', role: 'group', 'aria-label': label });
  const bs = opts.map((o, i) => h('button', { type: 'button', html: rich(o), 'aria-pressed': i === cur, onclick: () => { set(i); on(i); } }));
  const set = i => bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  w.append(...bs); w.set = set; w.bs = bs; return w;
}
let uid = 0;
function slider(label, min, max, step, val, fmt, on) {
  const id = 'r' + ++uid, out = h('output', { for: id, text: fmt(val) }), i = h('input', { type: 'range', id, min, max, step, value: val, oninput: () => { out.textContent = fmt(+i.value); on(+i.value); } });
  const w = h('div', { class: 'sl' }, h('label', { for: id }, h('span', { html: rich(label) }), out), i);
  w.set = v => { i.value = v; out.textContent = fmt(v); }; w.input = i; return w;
}
const say = (e, t, c = '') => { e.className = 'say ' + c; e.innerHTML = rich(t); };
const bar = (label, p, c = '', txt) => `<div class="bar ${c}"><span>${label}</span><i><u style="width:${(p * 100).toFixed(1)}%"></u></i><em>${txt ?? (p * 100).toFixed(0) + '%'}</em></div>`;
const num = (r, i) => { const f = x => (Math.abs(x) < .0005 ? 0 : x).toFixed(3).replace(/\.?0+$/, '') || '0'; if (Math.abs(i) < .0005) return f(r); if (Math.abs(r) < .0005) return f(i) + 'i'; return `${f(r)}${i < 0 ? ' − ' : ' + '}${f(Math.abs(i))}i`; };
// 머리가 달린 화살표
function arrow(x1, y1, x2, y2, c) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return sv('circle', { cx: x2, cy: y2, r: 5, class: c + 'd' }); const a = Math.atan2(y2 - y1, x2 - x1), k = Math.min(15, L * .5), p = q => `${x2 - k * Math.cos(a + q)},${y2 - k * Math.sin(a + q)}`; return sv('g', { class: c }, sv('path', { d: `M${x1},${y1}L${x2},${y2}M${p(.5)}L${x2},${y2}L${p(-.5)}` })); }
const LABS = {};

/* 1 스위치 */
LABS.bits = { t: '스위치로 수 만들기', d: '스위치 네 개를 켜고 꺼서 수 만들기', n: 'binary', goals: ['5 만들기', '13 만들기'],
  mount(root, hit) {
    const V = [8, 4, 2, 1], a = [0, 0, 0, 0], got = {}; const sum = h('p', { class: 'sum' }), msg = h('p', { class: 'say' });
    const sw = V.map((v, i) => h('button', { type: 'button', 'aria-pressed': false, 'aria-label': `${v}짜리 스위치`, onclick: () => { a[i] ^= 1; draw(); } }, h('i', { html: '<svg viewBox="0 0 48 62" aria-hidden="true"><circle class="halo" cx="24" cy="24" r="23"/><path class="bulb" d="M24,6a17,17 0 0 0 -9,31c2,2 3,4 3,7h12c0,-3 1,-5 3,-7a17,17 0 0 0 -9,-31z"/><path class="cap" d="M18,49h12M20,55h8"/></svg>' }), h('b', { text: '0' }), h('small', { text: v })));
    const draw = () => { sw.forEach((b, i) => { b.setAttribute('aria-pressed', !!a[i]); b.children[1].textContent = a[i]; }); const on = V.filter((_, i) => a[i]), t = on.reduce((x, y) => x + y, 0); sum.innerHTML = `${on.length ? on.join(' + ') : '0'}${on.length > 1 ? ` = <b>${t}</b>` : ''}`; for (const [k, w] of [5, 13].entries()) if (t === w) { got[w] = 1; hit(k); }
      if (got[5] && got[13]) say(msg, '성공! 스위치 네 개면 0부터 15까지, 모두 **16가지**를 만들 수 있어. 하나 늘 때마다 두 배니까 2, 4, 8, 16.', 'ok'); else if (t === 5) say(msg, `켜고 끈 모양을 왼쪽부터 읽으면 **${a.join('')}**. 컴퓨터는 5를 이렇게 적어. 이제 13도 만들어 봐.`, 'ok'); else if (t === 13) say(msg, `13은 **${a.join('')}**. 5도 만들어 봐.`, 'ok'); else say(msg, '전구를 누르면 켜지고, 한 번 더 누르면 꺼져. 켜진 칸 밑의 수만 더하는 거야.'); };
    root.append(h('div', { class: 'sw' }, sw), sum, msg); draw();
  } };

/* 2 되돌릴 수 있을까 */
LABS.map = { t: '되돌릴 수 있을까', d: '나온 것만 보고 넣은 걸 알아낼 수 있는 부품 찾기', n: 'undo', goals: ['부품 다섯 개 판정하기'],
  mount(root, hit) {
    const GS = [['뒤집기', 1, a => 1 - a, 1, '0은 1로, 1은 0으로 뒤집는다', 'NOT'], ['둘 다', 2, a => (a >> 1) & a & 1, 1, '둘 다 1일 때만 1이 나온다', 'AND'], ['다르면', 2, a => (a >> 1 ^ a) & 1, 1, '둘이 서로 다르면 1이 나온다', 'XOR'], ['CNOT', 2, a => a ^ (a >> 1 & 1), 2, '앞이 1이면 뒤를 뒤집는다. 앞은 그대로 나온다', 'CNOT'], ['토폴리', 3, a => a ^ ((a >> 2 & a >> 1) & 1), 3, '앞의 둘이 모두 1이면 셋째를 뒤집는다. 앞의 둘은 그대로 나온다', 'Toffoli']];
    const ok = {}; let k = 0, pick = -1; const pic = h('div', { class: 'pic' }), what = h('p', { class: 'ask' }), msg = h('p', { class: 'say' });
    const tabs = seg(GS.map(g => g[0]), i => { k = i; pick = -1; draw(); }, 0, '부품');
    const draw = () => { const [, n, f, m, d, bk] = GS[k], N = 1 << n, M = 1 << m, H = Math.max(N, 3) * 34 + 34, yi = i => 44 + (i + .5) * (H - 40) / N, yo = i => 44 + (i + .5) * (H - 40) / M, cnt = Array(M).fill(0); for (let i = 0; i < N; i++) cnt[f(i)]++;
      what.innerHTML = `${d}. <span class="sym">책 이름은 ${bk}.</span>`; const s = sv('svg', { viewBox: `0 0 420 ${H + 14}` }); s.append(sv('text', { x: 74, y: 20, text: '넣은 것', class: 'cap' }), sv('text', { x: 316, y: 20, text: '나온 것', class: 'cap' }));
      for (let i = 0; i < N; i++) { const o = f(i), sel = pick < 0 || pick === o; s.append(sv('path', { d: `M112,${yi(i)} C200,${yi(i)} 200,${yo(o)} 278,${yo(o)}`, class: 'wire' + (cnt[o] > 1 ? ' bad' : '') + (sel ? '' : ' dim') })); }
      for (let i = 0; i < N; i++) s.append(sv('rect', { x: 36, y: yi(i) - 14, width: 76, height: 28, rx: 14, class: 'pill' + (pick >= 0 && f(i) !== pick ? ' dim' : '') }), sv('text', { x: 74, y: yi(i) + 5, text: Q.bits(i, n), class: 'mono' }));
      for (let i = 0; i < M; i++) { const g = sv('g', { class: 'tap', tabindex: 0, role: 'button', 'aria-label': `나온 것 ${Q.bits(i, m)} 고르기`, onclick: () => { pick = pick === i ? -1 : i; draw(); }, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick = pick === i ? -1 : i; draw(); } } }); g.append(sv('rect', { x: 278, y: yo(i) - 14, width: 76, height: 28, rx: 14, class: 'pill' + (cnt[i] > 1 ? ' bad' : '') + (pick === i ? ' on' : '') }), sv('text', { x: 316, y: yo(i) + 5, text: Q.bits(i, m), class: 'mono' })); if (cnt[i] > 1) g.append(sv('text', { x: 387, y: yo(i) + 5, text: `${cnt[i]}가지`, class: 'cap' })); s.append(g); }
      pic.replaceChildren(s); if (ok[k]) say(msg, ok[k] === 1 ? '맞아. 나온 것마다 넣은 게 딱 하나씩이라 **되돌릴 수 있어**.' : '맞아. 여러 가지가 한 답으로 뭉쳐서 **되돌릴 수 없어**.', 'ok'); else say(msg, '오른쪽 칸을 누르면 어디서 왔는지 보여. 나온 것만 보고, 넣은 게 뭐였는지 하나로 맞힐 수 있을까?'); };
    const judge = y => { const [, n, f, m] = GS[k], s = new Set(); for (let i = 0; i < 1 << n; i++) s.add(f(i)); const rev = s.size === 1 << n && n === m; if (rev === y) { ok[k] = rev ? 1 : 2; tabs.bs[k].classList.add('done'); draw(); if (Object.keys(ok).length === 5) hit(0); else { const nx = GS.findIndex((_, i) => !ok[i]); setTimeout(() => { if (!root.isConnected) return; k = nx; pick = -1; tabs.set(k); draw(); }, 1300); } } else say(msg, y ? '분홍 줄을 봐. 서로 다른 걸 넣었는데 같은 답으로 모이고 있어. 그 답만 보고 어느 쪽이었는지 알 수 있을까?' : '줄을 하나씩 거꾸로 따라가 봐. 나온 것마다 넣은 게 하나씩만 이어져 있지?', 'no'); };
    root.append(tabs, what, pic, h('div', { class: 'row' }, btn('되돌릴 수 있다', () => judge(true), 'pri'), btn('되돌릴 수 없다', () => judge(false))), msg); draw();
  } };

/* 3 동전 */
LABS.coin = { t: '동전 던지기', d: '10번 던질 때와 1000번 던질 때 비교하기', n: 'coin', goals: ['동전 하나를 1000번 던지기', '동전 두 개를 1000번 던지기'],
  mount(root, hit) {
    let two = 0, c, last, t; const strip = h('div', { class: 'coins' }), res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' }), nm = [['앞', '뒤'], ['앞앞', '앞뒤', '뒤앞', '뒤뒤']];
    const reset = () => { c = nm[two].map(() => 0); last = []; t = 0; draw(); say(msg, two ? '동전 두 개를 한꺼번에 던질 거야. 네 가지 모양이 몇 번씩 나오는지 세어 보자.' : '먼저 10번만 던져 봐. 정확히 5번씩 나올까?'); };
    const draw = () => { strip.innerHTML = last.length ? last.map(r => `<span>${[...nm[two][r]].map(x => `<i class="${x === '앞' ? 'f' : ''}">${x}</i>`).join('')}</span>`).join('') : '<p>아직 안 던졌어.</p>'; res.innerHTML = nm[two].map((n, i) => bar(n, t ? c[i] / t : 0, i % 2 ? 'pk' : '', t ? `${(c[i] / t * 100).toFixed(1)}%` : '0%')).join('') + `<p class="hint">지금까지 ${t}번 던졌어.</p>`; };
    const go = n => { for (let i = 0; i < n; i++) { const r = Math.random() * nm[two].length | 0; c[r]++; if (i >= n - 10) last.push(r); } last = last.slice(-10); t += n; draw(); if (t >= 1000) hit(two); const w = two ? 25 : 50, off = Math.max(...c.map(x => Math.abs(x / t * 100 - w)));
      say(msg, t < 100 ? (off > 9 ? `${w}%랑 꽤 다르지? 몇 번 안 던졌을 때는 이렇게 쏠려도 이상한 게 아니야.` : `이번엔 ${w}%에 가깝네. 그래도 몇 번만으로는 우연일 수 있어. 더 던져 봐.`) : t < 1000 ? '슬슬 고르게 되지? 더 많이 던져 봐.' : two ? '네 가지가 거의 25%씩. 둘 다 앞면은 **절반의 절반**이야.' : '거의 절반씩이지? 많이 던질수록 50%에 가까워져. **이게 50%라는 말의 뜻이야.** 이제 위에서 "동전 두 개"를 골라 봐.', t >= 1000 ? 'ok' : ''); };
    root.append(seg(['동전 하나', '동전 두 개'], i => { two = i; reset(); }, 0, '동전 수'), strip, res, h('div', { class: 'row' }, btn('10번 던지기', () => go(10)), btn('1000번 던지기', () => go(1000), 'pri'), btn('처음부터', reset)), msg); reset();
  } };

/* 4 화살표 이어 붙이기 */
LABS.arrows = { t: '화살표 이어 붙이기', d: '화살표 두 개를 더해서 키우고 지우기', n: 'arrow', goals: ['제일 길게 만들기', '완전히 사라지게 만들기'],
  mount(root, hit) {
    let f = 70; const pic = h('div', { class: 'pic' }), res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' }), X = 150, Y = 124, L = 88;
    const draw = () => { const r = f * Math.PI / 180, x1 = X + L, x2 = x1 + L * Math.cos(r), y2 = Y - L * Math.sin(r), len = Math.hypot(1 + Math.cos(r), Math.sin(r)) / 2, p = len * len; const s = sv('svg', { viewBox: '0 0 420 248', class: 'drag' });
      const o = len < .06 ? 11 : 0; s.append(sv('circle', { cx: x1, cy: Y, r: L, class: 'orbit' }), arrow(X, Y, x1, Y, 'v1'), arrow(x1, Y + o, x2, y2 + o, 'v2'), arrow(X, Y, x2, y2, 'vs'), sv('circle', { cx: X, cy: Y, r: 6, class: 'home' }), sv('text', { x: X - 38, y: Y + 6, text: '출발', class: 'cap' }));
      const mv = e => { if (!e.buttons && e.type !== 'pointerdown') return; const b = s.getBoundingClientRect(), k = 420 / b.width, a = Math.atan2(-((e.clientY - b.top) * k - Y), (e.clientX - b.left) * k - x1) * 180 / Math.PI; f = (Math.round(a / 5) * 5 + 360) % 360; sl.set(f); draw(); };
      pic.onpointerdown = e => { pic.setPointerCapture(e.pointerId); mv(e); }; pic.onpointermove = mv; pic.replaceChildren(s);
      res.innerHTML = bar('이어 붙인 길이', len, 'ink', len.toFixed(2)) + bar('제곱하면 확률', p, 'gd', (p * 100).toFixed(0) + '%');
      if (len > .999) { hit(0); say(msg, '같은 방향이라 제일 길어졌어. 절반 더하기 절반은 1. 제곱해도 1이니까 **100%**.', 'ok'); } else if (len < .001) { hit(1); say(msg, '앞으로 갔다가 그대로 돌아왔어. 길이 0. 이 일은 **절대 안 일어나**.', 'ok'); } else say(msg, '하늘색 화살표 끝에 분홍 화살표를 이어 붙였어. 남색은 출발한 곳에서 도착한 곳까지야. 분홍 화살표를 끌거나 막대를 움직여 봐.'); };
    const sl = slider('분홍 화살표 방향', 0, 360, 5, f, v => v % 360 + '도', v => { f = v; draw(); });
    root.append(h('div', { class: 'two wide' }, pic, h('div', {}, sl, res)), msg); draw();
  } };

/* 4 두 갈래 길 */
LABS.interf = { t: '두 갈래 길', d: '빛 알갱이의 화살표를 돌려서 종 하나만 울리기', n: 'arrow', goals: ['종 B만 울리게 하기', '엿보면서 100번 쏘기'],
  mount(root, hit) {
    let f = 0, peek = false; const pic = h('div', { class: 'pic' }), res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' });
    const pa = () => peek ? .5 : (1 + Math.cos(f * Math.PI / 180)) / 2;
    const arrows = (cx, sgn, name, p) => { const r = f * Math.PI / 180, L = 40, cy = 250, x1 = cx + L, dx = sgn * Math.cos(r) * L, dy = -sgn * Math.sin(r) * L, g = sv('g'); g.append(sv('circle', { cx, cy, r: 2 * L + 4, class: 'plane' }));
      if (peek) g.append(arrow(cx - 46, cy + 22, cx - 6, cy + 22, 'v1'), arrow(cx + 24, cy - 16, cx + 24 + dx, cy - 16 + dy, 'v2')); else { const o = Math.hypot(L + dx, dy) < 5 ? 10 : 0; g.append(arrow(cx, cy, x1, cy, 'v1'), arrow(x1, cy + o, x1 + dx, cy + dy + o, 'v2'), arrow(cx, cy, x1 + dx, cy + dy, 'vs')); }
      g.append(sv('text', { x: cx, y: 362, text: `종 ${name}: ${(p * 100).toFixed(0)}%`, class: 'big' })); return g; };
    const bell = (x, y, n, p) => sv('g', { class: 'bell' + (p > .5 ? ' on' : ''), opacity: .3 + .7 * p }, sv('path', { d: `M${x - 14},${y + 13}h28c-6,-5 -4,-26 -14,-26s-8,21 -14,26zM${x - 4},${y + 19}h8` }), sv('text', { x: x + 30, y: y + 7, text: n, class: 'big' }));
    const draw = () => { const p = pa(), s = sv('svg', { viewBox: '0 0 460 372' });
      s.append(sv('path', { d: 'M14,78H92L142,34H270L320,78M92,78L142,122H270L320,78M320,78L356,46M320,78L356,110', class: 'beam' }), sv('path', { d: 'M92,54V102M320,54V102', class: 'half' }), sv('rect', { x: 198, y: 104, width: 16, height: 36, rx: 4, class: 'plate', transform: `rotate(${f / 4} 206 122)` }), sv('text', { x: 206, y: 158, text: `유리 ${f}도`, class: 'cap' }), sv('text', { x: 206, y: 22, text: '위 길', class: 'cap' }), bell(384, 40, 'A', p), bell(384, 114, 'B', 1 - p));
      if (peek) s.append(sv('path', { d: 'M238,122 q16,-16 32,0 q-16,16 -32,0Z', class: 'eye' }), sv('circle', { cx: 254, cy: 122, r: 5, class: 'eyed' }));
      s.append(arrows(120, 1, 'A', p), arrows(340, -1, 'B', 1 - p)); pic.replaceChildren(s);
      if (!peek && p < .003) { hit(0); say(msg, 'A로 온 화살표 둘이 정확히 반대라서 지워졌어. 이번엔 A가 **절대** 안 울려!', 'ok'); } else if (peek) say(msg, '어느 길로 갔는지 알아 버리면 화살표를 이어 붙일 수가 없어. 유리를 아무리 돌려도 반반이야.'); else say(msg, '하늘색이 위 길, 분홍색이 아래 길의 화살표야. 이어 붙인 남색이 길수록 그 종이 잘 울려.'); };
    const shoot = () => { const p = pa(); let a = 0; for (let i = 0; i < 100; i++) a += Math.random() < p; res.innerHTML = bar('종 A', a / 100, '', a + '번') + bar('종 B', 1 - a / 100, 'pk', 100 - a + '번'); if (peek) hit(1); };
    root.append(h('div', { class: 'two wide' }, pic, h('div', {}, slider('유리로 화살표 돌리기', 0, 360, 5, f, v => v + '도', v => { f = v; draw(); }), h('div', { class: 'row' }, h('label', { class: 'chk' }, h('input', { type: 'checkbox', onchange: e => { peek = e.target.checked; draw(); } }), '어느 길로 가는지 엿보기'), btn('알갱이 100개 쏘기', shoot, 'pri')), res)), msg); draw();
  } };

/* 공 (블로흐 구) */
function Bloch(size, o = {}) {
  const az = 32 * Math.PI / 180, el = 20 * Math.PI / 180, ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el), R = 100;
  const pj = ([x, y, z]) => [(-x * sa + y * ca) * R, -(-x * se * ca - y * se * sa + z * ce) * R, x * ce * ca + y * ce * sa + z * se];
  const ring = f => { const seg = [[], []]; let was = null; for (let i = 0; i <= 72; i++) { const p = pj(f(i / 72 * 2 * Math.PI)), k = p[2] >= 0 ? 1 : 0; if (k !== was && was !== null) seg[was].push('L' + p[0].toFixed(1) + ',' + p[1].toFixed(1)); seg[k].push((k !== was ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)); was = k; } return seg.map(s => s.join('')); };
  const g = sv('svg', { viewBox: '-136 -132 272 264', class: 'bloch', role: 'img', 'aria-label': '큐비트를 나타내는 공. 북극이 0, 남극이 1' });
  g.append(sv('circle', { r: R, class: 'ball' }), sv('ellipse', { cx: -34, cy: -46, rx: 30, ry: 18, class: 'shine', transform: 'rotate(-32 -34 -46)' }));
  for (const f of [t => [Math.cos(t), Math.sin(t), 0], t => [Math.cos(t), 0, Math.sin(t)], t => [0, Math.cos(t), Math.sin(t)]]) { const [b, a] = ring(f); g.append(sv('path', { d: b, class: 'grid back' }), sv('path', { d: a, class: 'grid' })); }
  const M = sym(), ax = M ? [['|0⟩', [0, 0, 1]], ['|1⟩', [0, 0, -1]], ['|+⟩', [1, 0, 0]], ['|−⟩', [-1, 0, 0]], ['|i⟩', [0, 1, 0]], ['|−i⟩', [0, -1, 0]]] : [['0', [0, 0, 1]], ['1', [0, 0, -1]], ['앞', [1, 0, 0]], ['뒤', [-1, 0, 0]]];
  for (const [t, v] of ax) { const p = pj(v), q = pj(v.map(x => x * (v[0] ? 1.6 : 1.2))); g.append(sv('line', { x2: p[0], y2: p[1], class: 'axis' + (p[2] < 0 ? ' back' : '') }), sv('text', { x: q[0], y: q[1] + 5, text: t, class: p[2] < 0 ? 'back' : '' })); }
  const trail = sv('path', { class: 'trail' }), drop = sv('path', { class: 'drop' }), arm = sv('line', { class: 'arm' }), dot = sv('circle', { r: 8, class: 'dot' }), goal = sv('circle', { r: 11, class: 'goal' }), rod = sv('line', { class: 'rod' }), pts = [sv('path', { class: 'pts back' }), sv('path', { class: 'pts' })];
  goal.style.display = rod.style.display = 'none'; g.append(...pts, rod, trail, drop, goal, arm, dot);
  let v = [0, 0, 1], run = 0;
  const draw = w => { v = w; const p = pj(w), q = pj([w[0], w[1], 0]); arm.setAttribute('x2', p[0]); arm.setAttribute('y2', p[1]); dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); drop.setAttribute('d', `M${p[0]},${p[1]}L${q[0]},${q[1]}L0,0`); g.classList.toggle('behind', p[2] < -.02); };
  const api = { el: h('div', { class: 'sphere', style: `max-width:${size}px` }, g), get v() { return v; }, set(w) { run++; trail.setAttribute('d', ''); draw(w); },
    spin(k, ang, done) { const s = v, id = ++run, T0 = performance.now(), D = calm ? 1 : 520; const f = t => { if (id !== run) return; const u = Math.min(1, (t - T0) / D), e = u * u * (3 - 2 * u); let P = ''; for (let i = 0; i <= 24; i++) { const c = pj(Q.rot(s, k, ang * e * i / 24)); P += (i ? 'L' : 'M') + c[0].toFixed(1) + ',' + c[1].toFixed(1); } trail.setAttribute('d', P); draw(Q.rot(s, k, ang * e)); if (u < 1) requestAnimationFrame(f); else done && done(); }; requestAnimationFrame(f); },
    glide(w) { const s = v, c = Math.max(-1, Math.min(1, s[0] * w[0] + s[1] * w[1] + s[2] * w[2])), a = Math.acos(c); let k = [s[1] * w[2] - s[2] * w[1], s[2] * w[0] - s[0] * w[2], s[0] * w[1] - s[1] * w[0]], n = Math.hypot(...k); if (a < .01) return api.set(w); if (n < 1e-6) { k = Math.abs(s[0]) < .9 ? [0, -s[2], s[1]] : [-s[2], 0, s[0]]; n = Math.hypot(...k); } api.spin(k.map(x => x / n), a, () => draw(w)); },
    dots(L) { const d = ['', '']; for (const w of L) { const p = pj(w); d[p[2] < 0 ? 0 : 1] += `M${p[0].toFixed(1)},${p[1].toFixed(1)}h0`; } pts.forEach((e, i) => { e.setAttribute('d', d[i]); e.style.strokeWidth = L.length > 900 ? 2.6 : L.length > 200 ? 3.6 : 6; }); },
    rod(k) { rod.style.display = ''; const a = pj(k.map(x => x * 1.26)), b = pj(k.map(x => -x * 1.26)); for (const [n, x] of [['x1', a[0]], ['y1', a[1]], ['x2', b[0]], ['y2', b[1]]]) rod.setAttribute(n, x); },
    target(w) { goal.style.display = w ? '' : 'none'; if (w) { const p = pj(w); goal.setAttribute('cx', p[0]); goal.setAttribute('cy', p[1]); } } };
  if (o.drag) { g.classList.add('grab'); let on = 0; const mv = e => { if (!on) return; const b = g.getBoundingClientRect(), k = 272 / b.width; let X = ((e.clientX - b.left) * k - 136) / R, Y = -((e.clientY - b.top) * k - 132) / R; const m = Math.hypot(X, Y); if (m > .999) { X *= .999 / m; Y *= .999 / m; } const d = Math.sqrt(1 - X * X - Y * Y); run++; trail.setAttribute('d', ''); draw([-X * sa - Y * se * ca + d * ce * ca, X * ca - Y * se * sa + d * ce * sa, Y * ce + d * se]); o.drag(v); };
    g.addEventListener('pointerdown', e => { on = 1; g.setPointerCapture(e.pointerId); mv(e); }); g.addEventListener('pointermove', mv); g.addEventListener('pointerup', () => on = 0); g.addEventListener('pointercancel', () => on = 0); }
  draw(v); return api;
}
// 화살표 하나를 작은 동그라미 안에
const glyph = (r, i) => { const m = Math.hypot(r, i), x = 14 + r * 12, y = 14 - i * 12; return `<svg viewBox="0 0 28 28" class="gl" aria-hidden="true"><circle cx="14" cy="14" r="12.5"/>${m > .02 ? `<line x1="14" y1="14" x2="${x}" y2="${y}"/><circle class="t" cx="${x}" cy="${y}" r="2.6"/>` : ''}</svg>`; };

/* 5 큐비트 재기 */
LABS.bloch = { t: '공 위의 점 재기', d: '점을 옮기고, 위아래나 앞뒤로 물어보기', n: 'basis', goals: ['적도에 놓고 위아래로 100번 재기', '앞뒤로 재면 늘 같은 답이 나오는 자리 찾기'],
  mount(root, hit) {
    const M = sym(), nm = M ? [['|0⟩', '|1⟩'], ['|+⟩', '|−⟩'], ['|i⟩', '|−i⟩']] : [['0', '1'], ['앞', '뒤']], ix = [2, 0, 1]; let ax = 0; const S = Bloch(330, { drag: () => upd(true) }), eq = h('p', { class: 'eq sym' }), rd = h('p', { class: 'eq' }), res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' });
    const D = 180 / Math.PI, th = slider(M ? '북극에서 내려온 각도 $\\theta$' : '북극에서 내려온 만큼', 0, 180, 1, 40, v => v + '도', () => fromS()), ph = slider(M ? '옆으로 돈 각도 $\\varphi$' : '옆으로 돈 만큼', 0, 359, 1, 60, v => v + '도', () => fromS());
    const fromS = () => { S.set(Q.bloch(Q.fromAngles(+th.input.value / D, +ph.input.value / D))); upd(); };
    const p0 = () => (1 + S.v[ix[ax]]) / 2, sync = () => { const [t, p] = Q.angles(S.v); th.set(Math.round(t * D)); ph.set(Math.round(p * D) % 360); };
    const read = () => { const [t, p] = Q.angles(S.v), q = Q.fromAngles(t, p), a = Math.round(p0() * 100); rd.innerHTML = `${nm[ax][0]} 나올 확률 <b>${a}%</b>, ${nm[ax][1]} 나올 확률 <b>${100 - a}%</b>`; eq.innerHTML = rich(`$\\alpha=${num(q.re[0], q.im[0]).replace('−', '-')}\\qquad\\beta=${num(q.re[1], q.im[1]).replace('−', '-')}$`); };
    const upd = s => { if (s) sync(); read(); res.innerHTML = ''; say(msg, '점을 끌거나 막대를 움직여 봐. 북극에 가까울수록 0이 잘 나와.'); };
    const go = many => { if (!many) { const r = Math.random() < p0() ? 0 : 1, v = [0, 0, 0]; v[ix[ax]] = r ? -1 : 1; S.glide(v); const [t, p] = Q.angles(v); th.set(Math.round(t * D)); ph.set(Math.round(p * D) % 360); rd.textContent = ''; eq.textContent = ''; res.innerHTML = ''; say(msg, `결과는 **${nm[ax][r]}**. 점도 그 자리로 옮겨 갔지? 정해져 버린 거야. 똑같이 다시 재면 계속 이 답이 나와.`); return; }
      let a = 0; const p = p0(); for (let i = 0; i < 100; i++) a += Math.random() < p; res.innerHTML = bar(nm[ax][0], a / 100, '', a + '번') + bar(nm[ax][1], 1 - a / 100, 'pk', 100 - a + '번');
      if (ax === 0 && Math.abs(S.v[2]) < .1) { hit(0); say(msg, '적도라서 거의 반반이야. 옆으로 돌려도 위아래 결과는 안 변해. 이번엔 앞뒤로 물어봐.', 'ok'); } else if (ax === 1 && Math.abs(S.v[0]) > .985) { hit(1); say(msg, `앞뒤로 물으면 언제나 **${S.v[0] > 0 ? nm[1][0] : nm[1][1]}**! 위아래로는 반반이던 점이, 앞뒤로는 확실한 거야.`, 'ok'); } else say(msg, '매번 똑같은 점을 새로 준비해서 100번 쟀어. 확률이랑 비슷하게 나왔지?'); };
    root.append(h('div', { class: 'two sp' }, S.el, h('div', {}, eq, th, ph, h('p', { class: 'lab', text: '어떻게 물어볼까' }), seg(M ? ['Z축', 'X축', 'Y축'] : ['위야, 아래야?', '앞이야, 뒤야?'], i => { ax = i; res.innerHTML = ''; read(); }, 0, '묻는 방향'), rd, h('div', { class: 'row' }, btn('한 번 재기', () => go(false)), btn('100번 재기', () => go(true), 'pri')), res, msg))); fromS();
  } };

/* 6 공 돌리기 */
LABS.gates = { t: '돌려서 맞추기', d: '부품을 눌러 점을 금색 고리까지 보내기', n: 'gates', goals: ['0을 적도 앞으로', '0을 적도 뒤로', 'X 없이 0을 1로'],
  mount(root, hit) {
    const M = sym(), run = a => a.reduce((s, g) => Q.apply(s, Q.G[g], 0), Q.zero(1)), P = [{ q: '북극(0)에 있는 점을 **적도 앞**으로 보내기', ban: '', t: run(['H']), par: 1, tip: '한 번이면 돼. 북극과 적도 앞을 맞바꾸는 부품이 뭐였지?' }, { q: '북극(0)에 있는 점을 **적도 뒤**로 보내기', ban: '', t: run(['H', 'Z']), par: 2, tip: '먼저 적도 앞으로 보낸 다음, 앞을 뒤로 돌려.' }, { q: 'X가 고장 났어. X 없이 0을 **1**로 보내기', ban: 'XY', t: run(['H', 'Z', 'H']), par: 3, tip: '적도 앞으로 갔다가, 뒤로 돌았다가, 거기서 H를 한 번 더.' }];
    const KEY = M ? [...'XHZYST'].map(g => [g, g]) : [['X', '위아래 뒤집기'], ['H', '북극과 앞을 맞바꾸기'], ['Z', '앞을 뒤로 돌리기']];
    let k = 0, seq = [], st = Q.zero(1), busy = false; const S = Bloch(330), q = h('p', { class: 'ask' }), hist = h('div', { class: 'hist', 'aria-live': 'polite' }), mat = h('div', { class: 'mat sym' }), msg = h('p', { class: 'say' }), pad = h('div', { class: M ? 'row keys' : 'pads' });
    const norm = s => { const m = Math.hypot(s.re[0], s.im[0]) > .001 ? 0 : 1, a = -Math.atan2(s.im[m], s.re[m]), c = Math.cos(a), d = Math.sin(a); return [0, 1].map(i => num(s.re[i] * c - s.im[i] * d, s.re[i] * d + s.im[i] * c)); };
    const vec = s => `<span class="vec">${norm(s).map(x => `<b>${x}</b>`).join('')}</span>`, MT = { X: '0 1 1 0', Y: '0 −i i 0', Z: '1 0 0 −1', H: '1 1 1 −1', S: '1 0 0 i', T: '1 0 0 e<sup>iπ/4</sup>' };
    const show = (g, bf) => { hist.innerHTML = '<b>0에서 출발</b>' + seq.map(x => `<i>${x}</i>`).join(''); mat.innerHTML = g ? `${g === 'H' ? '<small>1/√2</small>' : ''}<span class="mx">${MT[g].split(' ').map(x => `<b>${x}</b>`).join('')}</span>${vec(bf)}<em>=</em>${vec(st)}` : `<em>지금 상태</em>${vec(st)}`; };
    const tap = g => { if (busy) return; const bf = Q.copy(st); busy = true; Q.apply(st, Q.G[g], 0); seq.push(g); S.spin(...Q.AX[g], () => { busy = false; S.set(Q.bloch(st)); if (Q.fid(st, P[k].t) > .999) { hit(k); say(msg, `도착! ${seq.length}번 만에 왔어.${seq.length > P[k].par ? ` ${P[k].par}번으로도 갈 수 있어.` : ' 제일 짧은 길이야.'}${k === 2 ? ' 고장 난 X를 다른 부품으로 대신한 거야!' : ''}`, 'ok'); nx.hidden = k === 2; } }); show(g, bf); };
    const load = i => { k = i; seq = []; st = Q.zero(1); busy = false; S.set([0, 0, 1]); S.target(Q.bloch(P[k].t)); q.innerHTML = rich(P[k].q); pad.replaceChildren(...KEY.map(([g, t]) => h('button', { type: 'button', class: 'key' + (M ? '' : ' big'), disabled: P[k].ban.includes(g), 'aria-label': `${g} ${M ? '' : t}`, onclick: () => tap(g) }, h('b', { text: g }), !M && h('span', { text: t })))); nx.hidden = true; say(msg, '금색 고리가 도착할 곳이야. 부품을 누르면 점이 어떻게 움직이는지 봐.'); show(); };
    const nx = btn('다음 문제', () => { load(k + 1); tabs.set(k); }, 'pri'), tabs = seg(['문제 1', '문제 2', '문제 3'], load, 0, '문제');
    root.append(tabs, h('div', { class: 'two sp' }, S.el, h('div', {}, q, pad, hist, mat, h('div', { class: 'row' }, btn('한 번 무르기', () => { if (busy || !seq.length) return; seq.pop(); st = run(seq); S.glide(Q.bloch(st)); show(); }), btn('처음으로', () => load(k)), btn('힌트', () => say(msg, P[k].tip)), nx), msg))); load(0);
  } };

/* 회로 놓기 (7, 16번째 밤). 맨 윗줄이 결과의 맨 왼쪽 자리 */
function Circuit(n, cols, on) {
  const M = sym(), cell = Array.from({ length: cols }, () => Array(n).fill('')), TL = M ? ['H', 'X', 'Y', 'Z', 'S', 'T', '●', '⊕', '지우개'] : ['H', 'X', '●', '⊕', '지우개'], row = r => M ? 'q' + r : ['첫째', '둘째', '셋째'][r]; let tool = 'H';
  const pal = h('div', { class: 'row keys', role: 'group', 'aria-label': '놓을 부품' }, TL.map(t => h('button', { type: 'button', class: 'key' + (t === '지우개' ? ' wide' : ''), text: t, 'aria-pressed': t === tool, onclick: e => { tool = t; [...pal.children].forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); } })));
  const grid = h('div', { class: 'grid' });
  const draw = () => { grid.replaceChildren(h('div', { class: 'col names' }, Array.from({ length: n }, (_, r) => h('span', { text: row(r) }))), ...cell.map((c, x) => { const used = c.map((g, r) => g ? r : -1).filter(r => r >= 0), link = c.includes('●') && used.length > 1; return h('div', { class: 'col' }, link && h('i', { class: 'link', style: `top:${(used[0] + .5) * 48}px;height:${(used.at(-1) - used[0]) * 48}px` }), c.map((g, r) => h('button', { type: 'button', class: 'cell' + (g === '●' ? ' c' : g === '⊕' ? ' t' : g ? ' g' : ''), 'aria-label': `${row(r)} 줄 ${x + 1}번째 칸 ${g || '비어 있음'}`, text: g, onclick: () => { c[r] = tool === '지우개' || g === tool ? '' : tool; draw(); on(); } }))); })); };
  draw(); return { el: h('div', {}, pal, h('p', { class: 'hint', text: '부품을 고르고, 줄 위의 자리를 눌러서 놓아. ●와 ⊕를 같은 세로줄에 놓으면 CNOT이야. ●가 1일 때만 ⊕ 쪽을 뒤집어.' }), h('div', { class: 'scroll' }, grid)), cell,
    load(list) { cell.forEach(c => c.fill('')); list.forEach(([x, r, g]) => cell[x][r] = g); draw(); on(); },
    // [부품, 줄, 조건 줄들]
    ops() { const o = []; for (const c of cell) { const ct = c.map((g, r) => g === '●' ? r : -1).filter(r => r >= 0); c.forEach((g, r) => { if (g && g !== '●') o.push([g === '⊕' ? 'X' : g, r, ct]); }); } return o; },
    put: (s, [g, r, c]) => Q.apply(s, Q.G[g], n - 1 - r, c.map(x => n - 1 - x)),
    run() { return this.ops().reduce((s, o) => this.put(s, o), Q.zero(n)); } };
}
const amps = (s, n) => { const M = sym(); return Q.prob(s).map((p, i) => `<div class="amp${p < 5e-4 ? ' off' : ''}"><span>${M ? `|${Q.bits(i, n)}⟩` : Q.bits(i, n)}</span>${glyph(s.re[i], s.im[i])}<i><u style="width:${(p * 100).toFixed(1)}%"></u></i><em>${(p * 100).toFixed(0)}%</em></div>`).join(''); };

/* 7 얽힘 만들기 */
LABS.pair = { t: '둘을 엮기', d: '회로를 놓아 두 큐비트를 얽고, 하나만 재 보기', n: 'pair', goals: ['00과 11만 반반으로 남기기', '얽은 다음 하나만 재 보기'],
  mount(root, hit) {
    let st, seen = null; const out = h('div', { class: 'amps' }), ent = h('div', { class: 'bars' }), msg = h('p', { class: 'say' }), T0 = Q.of(2, [[1], [0], [0], [1]]), nm = ['첫째', '둘째'];
    const conc = s => { const a = s.re, b = s.im, r = a[0] * a[3] - b[0] * b[3] - a[1] * a[2] + b[1] * b[2], m = a[0] * b[3] + b[0] * a[3] - a[1] * b[2] - b[1] * a[2]; return 2 * Math.hypot(r, m); };
    const show = s => { out.innerHTML = amps(s, 2); const c = conc(s); ent.innerHTML = bar('얽힌 정도', c, 'gd', c > .999 ? '꽉' : c < .001 ? '없음' : (c * 100).toFixed(0) + '%'); };
    const upd = () => { st = C.run(); seen = null; show(st); if (Q.fid(st, T0) > .999) { hit(0); say(msg, '완성! 00이랑 11만 남았지? 이제 하나만 재 봐.', 'ok'); } else if (conc(st) > .01) say(msg, '얽히긴 했는데, 남은 짝이 00이랑 11이 아니야.'); else say(msg, '막대는 재면 나올 답과 그 확률이야. 앞 숫자가 첫째, 뒤 숫자가 둘째.'); };
    const one = r => { if (seen) { st = C.run(); seen = null; } const e = conc(st) > .01, s = Q.copy(st), m = Q.measure(s, 1 - r), pr = Q.prob(s), p1 = pr.reduce((a, p, i) => a + (i >> r & 1 ? p : 0), 0); seen = s; show(s); if (e) hit(1); const o = nm[1 - r], sure = p1 > .999 ? 1 : p1 < .001 ? 0 : -1; say(msg, `${nm[r]}를 쟀더니 **${m}**. ` + (e && sure >= 0 ? `그러자 ${o}도 **반드시 ${sure}**${sure ? '로' : '으로'} 정해졌어. 건드리지도 않았는데!` : `${o}에서 1이 나올 확률은 ${(p1 * 100).toFixed(0)}%${e ? '로 바뀌었어.' : '. 재기 전이랑 똑같아. 얽혀 있지 않으니까.'}`), e ? 'ok' : ''); };
    const C = Circuit(2, 4, upd);
    root.append(h('div', { class: 'two' }, h('div', {}, C.el, h('div', { class: 'row' }, btn('비우기', () => C.load([])), btn('힌트', () => say(msg, '첫째 줄 첫 칸에 H. 그다음 세로줄에서 첫째 줄에 ●, 둘째 줄에 ⊕.')))), h('div', {}, out, ent, h('div', { class: 'row' }, btn('첫째만 재기', () => one(0), 'pri'), btn('둘째만 재기', () => one(1)), btn('재기 전으로', upd)), msg))); upd();
  } };

/* 8 쪽지로 이겨 보기 */
const CASES = (w, f) => w.map((p, i) => `<div class="${p > .5 ? 'w' : ''}"><span>질문 ${i >> 1}, ${i & 1}</span><small>${i === 3 ? '달라야 승리' : '같아야 승리'}</small><b>${f(p)}</b></div>`).join('');
const WIN = t => bar('이길 확률', t, t > .7501 ? 'gd' : '', (t * 100).toFixed(1) + '%').replace('<i>', '<i class="w75">') + `<p class="hint">세로 점선이 75%의 벽이야.</p><p class="hint sym">$S=${(8 * t - 4).toFixed(2)}$</p>`.replace(/\$(.+?)\$/, (_, z) => rich(`$${z}$`));
LABS.note = { t: '쪽지로 이겨 보기', d: '답을 미리 적어 두고 몇 %까지 이기는지 보기', n: 'chsh', goals: ['쪽지를 고쳐서 75% 만들기'],
  mount(root, hit) {
    const N = [1, 1, 0, 1], tab = h('div', { class: 'cases' }), res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' });
    const upd = () => { const w = [0, 1].flatMap(x => [0, 1].map(y => (N[x] ^ N[2 + y]) === (x & y) ? 1 : 0)), t = w.reduce((a, b) => a + b) / 4; tab.innerHTML = CASES(w, p => p ? '이김' : '짐'); res.innerHTML = WIN(t); if (t === .75) { hit(0); say(msg, '75%! 이 이상은 안 돼. 숫자를 몇 개 더 바꿔 봐도 네 칸 중 하나는 꼭 져.', 'ok'); } else say(msg, '쪽지의 숫자를 눌러서 0과 1을 바꿔 봐. 밑의 네 칸이 받을 수 있는 질문의 전부야.'); };
    const cards = h('div', { class: 'notes4' }, ['왼쪽 사람, 질문 0이면', '왼쪽 사람, 질문 1이면', '오른쪽 사람, 질문 0이면', '오른쪽 사람, 질문 1이면'].map((t, i) => h('button', { type: 'button', class: 'nt' + (i > 1 ? ' p' : ''), onclick: e => { N[i] ^= 1; e.currentTarget.lastChild.textContent = N[i]; upd(); } }, h('span', { text: t }), h('b', { text: N[i] }))));
    root.append(h('p', { class: 'lab', text: '들고 들어갈 쪽지 (이 질문을 받으면 이렇게 답한다)' }), cards, h('p', { class: 'lab', text: '받을 수 있는 질문 네 가지 (왼쪽 사람, 오른쪽 사람)' }), tab, res, msg); upd();
  } };

/* 8 얽힘으로 이겨 보기 */
LABS.chsh = { t: '얽힘으로 이겨 보기', d: '묻는 방향을 돌려서 75%의 벽 넘기', n: 'chsh', goals: ['80% 넘기기'],
  mount(root, hit) {
    const A = [0, 0, 10, -10], tab = h('div', { class: 'cases' }), res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' }), NM = ['왼쪽 사람, 질문 0', '왼쪽 사람, 질문 1', '오른쪽 사람, 질문 0', '오른쪽 사람, 질문 1'];
    const wins = () => [0, 1].flatMap(x => [0, 1].map(y => { const c = Math.cos((A[x] - A[2 + y]) * Math.PI / 180) ** 2; return x & y ? 1 - c : c; }));
    const upd = () => { const w = wins(), t = w.reduce((a, b) => a + b) / 4; tab.innerHTML = CASES(w, p => (p * 100).toFixed(0) + '%'); res.innerHTML = WIN(t); if (t > .853) { hit(0); say(msg, '**85.4%!** 여기가 얽힘으로 갈 수 있는 끝이야. 쪽지의 벽 75%를 훌쩍 넘었지?', 'ok'); } else if (t > .8) { hit(0); say(msg, '80%를 넘었어! 쪽지로는 절대 안 되는 점수야. 조금 더 다듬으면 85.4%까지 가.', 'ok'); } else say(msg, `지금은 **${(t * 100).toFixed(1)}%**. 둘 다 질문 1일 때만 두 방향이 멀어지게, 나머지는 가깝게 돌려 봐. 어려우면 "힌트"를 눌러.`); };
    const dial = () => { const s = sv('svg', { viewBox: '-128 -112 256 224', class: 'dial' }); s.append(sv('circle', { r: 88 })); [['왼0', 'a'], ['왼1', 'a b2'], ['오0', 'p'], ['오1', 'p b2']].forEach(([t, c], i) => { const r = A[i] * Math.PI / 180, x = Math.cos(r), y = -Math.sin(r), g = i % 2 ? -1 : 1; s.append(sv('line', { x1: -x * 88, y1: -y * 88, x2: x * 88, y2: y * 88, class: c }), sv('text', { x: g * x * 107, y: g * y * 102 + 5, text: t, class: c })); }); return s; };
    const d = h('div', { class: 'pic sm' }, dial()), sl = NM.map((t, i) => slider(t, -90, 90, 2.5, A[i], v => v + '도', v => { A[i] = v; d.replaceChildren(dial()); upd(); }));
    const play = () => { const w = wins(); let k = 0; for (let i = 0; i < 1000; i++) k += Math.random() < w[Math.random() * 4 | 0]; say(msg, `1000판 중에 **${k}판** 이겼어. ${k > 790 ? '쪽지로는 750판쯤이 끝이야. 우연이라고 하기엔 너무 많지?' : ''}`); };
    root.append(h('div', { class: 'two sp' }, h('div', {}, d, h('div', { class: 'row mid' }, btn('1000판 해 보기', play, 'pri'), btn('힌트', () => say(msg, '왼쪽 사람은 **0도와 45도**, 오른쪽 사람은 **22.5도와 −22.5도**. 그러면 세 쌍은 22.5도씩만 벌어지고, 둘 다 질문 1일 때만 67.5도로 멀어져.')))), h('div', {}, sl)), tab, res, msg); upd();
  } };

/* 9 심화: 초고밀도 코딩 */
LABS.dense = { t: '두 자리를 한 번에', d: '얽힌 큐비트 하나로 0과 1을 두 자리 보내기', n: 'dense', goals: ['00, 01, 10, 11을 모두 보내기'],
  mount(root, hit) {
    const order = ['10', '01', '11', '00'], sent = new Set(); let k = 0, X = false, Z = false; const card = h('div', { class: 'msgc' }), out = h('div', { class: 'amps' }), msg = h('p', { class: 'say' }), done = h('div', { class: 'chips' });
    const tg = (t, f) => h('button', { type: 'button', class: 'key wide', html: rich(t), 'aria-pressed': false, onclick: e => { const v = f(); e.currentTarget.setAttribute('aria-pressed', v); show(); } });
    const bx = tg('X 걸기', () => X = !X), bz = tg('Z 걸기', () => Z = !Z);
    const st = () => { const s = Q.of(2, [[1], [0], [0], [1]]); if (X) Q.apply(s, Q.G.X, 1); if (Z) Q.apply(s, Q.G.Z, 1); return s; };
    const show = () => { out.innerHTML = amps(st(), 2); card.innerHTML = `<small>보낼 두 자리</small><b>${order[k]}</b>`; done.innerHTML = ['00', '01', '10', '11'].map(x => `<span class="${sent.has(x) ? 'on' : ''}">${x}</span>`).join(''); };
    const send = () => { const s = st(); Q.apply(s, Q.G.X, 0, [1]); Q.apply(s, Q.G.H, 1); const r = Q.bits(Q.pick(Q.prob(s)), 2); if (r === order[k]) { sent.add(r); say(msg, `받는 쪽이 둘을 같이 쟀더니 **${r}**. 큐비트는 하나만 보냈는데 두 자리가 갔어!`, 'ok'); if (sent.size === 4) hit(0); else { k = order.findIndex(x => !sent.has(x)); X = Z = false; bx.setAttribute('aria-pressed', false); bz.setAttribute('aria-pressed', false); } show(); } else say(msg, `받는 쪽에는 **${r}**이 도착했어. 첫 자리는 Z, 둘째 자리는 X가 맡아.`, 'no'); };
    root.append(h('p', { class: 'ask', text: '얽힌 한 쌍을 미리 나눠 가졌어. 내 쪽 큐비트에 부품을 걸고, 그 하나만 보내는 거야.' }), h('div', { class: 'two' }, h('div', {}, card, h('p', { class: 'lab', text: '내 쪽 큐비트에 걸 부품' }), h('div', { class: 'row keys' }, bx, bz), h('div', { class: 'row' }, btn('큐비트 보내기', send, 'pri')), done), h('div', {}, h('p', { class: 'lab', text: '지금 두 큐비트의 화살표' }), out, msg))); show(); say(msg, '부품을 켜고 끄면서 쌍이 어떻게 바뀌는지 봐. 둘 다 켜거나 다 꺼도 돼.');
  } };

/* 9 순간이동 */
LABS.tele = { t: '순간이동 바로잡기', d: '전화로 온 숫자를 보고 저쪽 큐비트 바로잡기', n: 'tele', goals: ['세 번 연속 성공하기'],
  mount(root, hit) {
    const A = Bloch(230), B = Bloch(230); let psi, m = null, streak = 0; const call = h('div', { class: 'msgc' }), msg = h('p', { class: 'say' }), F = [['그대로 두기', []], ['X 걸기', ['X']], ['Z 걸기', ['Z']], ['X 걸고 Z도 걸기', ['X', 'Z']]], tb = h('div', { class: 'chips key4' }), CD = ['00', '01', '10', '11'];
    const chips = i => tb.innerHTML = CD.map((c, j) => `<span class="${j === i ? 'on' : ''}"><b>${c}</b> ${F[j][0]}</span>`).join('');
    const fresh = () => { psi = Q.fromAngles(.5 + Math.random() * 2.1, Math.random() * 6.28); m = null; A.set(Q.bloch(psi)); A.target(null); B.el.classList.add('unk'); B.target(null); call.innerHTML = '<small>전화로 온 숫자</small><b>? ?</b>'; chips(-1); fx.forEach(b => b.disabled = true); go.disabled = false; say(msg, '왼쪽 공의 점이 보낼 상태야. 우리는 구경꾼이라 보이지만, 보내는 사람도 이 자리를 몰라. "같이 재기"를 눌러 봐.'); };
    const meas = () => { m = [Math.random() * 2 | 0, Math.random() * 2 | 0]; const s = Q.copy(psi); if (m[0]) Q.apply(s, Q.G.Z, 0); if (m[1]) Q.apply(s, Q.G.X, 0); m.s = s; B.el.classList.remove('unk'); B.set(Q.bloch(s)); A.el.classList.add('unk'); call.innerHTML = `<small>전화로 온 숫자</small><b>${m[0]} ${m[1]}</b>`; fx.forEach(b => b.disabled = false); go.disabled = true; say(msg, `보내는 쪽 점은 사라졌고, 받는 쪽에 거의 똑같은 게 생겼어. 전화로 **${m[0]}${m[1]}**이 왔네. 표에서 찾아서 눌러 봐.`); };
    const fix = i => { const s = m.s, need = m[0] * 2 + m[1]; for (const g of F[i][1]) Q.apply(s, Q.G[g], 0); fx.forEach(b => b.disabled = true); B.glide(Q.bloch(s)); B.target(Q.bloch(psi)); const ok = Q.fid(s, psi) > .999; A.el.classList.remove('unk'); chips(need); if (ok) { streak++; say(msg, `도착! 원래 점이랑 자리가 똑같아. 연속 ${streak}번 성공.`, 'ok'); if (streak >= 3) hit(0); } else { streak = 0; say(msg, `금색 고리가 원래 자리야. 조금 어긋났지? ${CD[need]}일 때는 "${F[need][0]}"였어.`, 'no'); } nx.hidden = false; };
    const go = btn('같이 재기', meas, 'pri'), fx = F.map((f, i) => btn(f[0], () => fix(i))), nx = btn('한 번 더 보내기', () => { nx.hidden = true; A.el.classList.remove('unk'); fresh(); }, 'pri'); nx.hidden = true;
    root.append(h('div', { class: 'pairs' }, h('figure', {}, A.el, h('figcaption', { text: '보내는 쪽' })), h('div', {}, call, h('div', { class: 'row mid' }, go, nx)), h('figure', {}, B.el, h('figcaption', { text: '받는 쪽 (나)' }))), tb, h('div', { class: 'row mid' }, fx), msg); fresh();
  } };
