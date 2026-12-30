// 증보판 실험 1장. 공용 도구는 labs1.js에 있다
// 누르면 0과 1이 바뀌는 칸 줄
function BitRow(n, on, lab, name = '') {
  const a = Array(n).fill(0), bs = a.map((_, i) => h('button', { type: 'button', class: 'bit', 'aria-pressed': false, 'aria-label': `${name} ${lab ? lab[i] : i + 1}번 칸`, onclick: () => { a[i] ^= 1; draw(); on(); } }, h('b', { text: '0' }), lab && h('small', { text: lab[i] })));
  const draw = () => bs.forEach((b, i) => { b.setAttribute('aria-pressed', !!a[i]); b.firstChild.textContent = a[i]; });
  return { el: h('div', { class: 'bitrow', role: 'group', 'aria-label': name }, bs), a, set: v => { v.forEach((x, i) => { a[i] = x; }); draw(); }, val: () => a.reduce((t, x) => t * 2 + x, 0) };
}
// 표. rows의 칸이 [글, 클래스]면 색을 넣는다
const table = (head, rows, c = '') => `<table class="tt ${c}"><thead><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr class="${r.c || ''}">${r.map(x => Array.isArray(x) ? `<td class="${x[1]}">${x[0]}</td>` : `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const row = (c, ...a) => Object.assign(a, { c });
const lampH = on => `<i class="dot${on ? ' on' : ''}">${on ? 1 : 0}</i>`;

LABS.howmany = { t: '스위치 몇 개면 될까', d: '물건의 가짓수에 딱 맞는 스위치 수 고르기', n: 'switch', goals: ['여섯 가지 다 맞히기'],
  mount(root, hit) {
    const W = [['동전 앞뒤', 2], ['신호등 색', 3], ['주사위 눈', 6], ['알파벳', 26], ['한 해의 날짜', 365], ['한글 글자', 11172]], ok = {}; let k = 0, n = 1;
    const tabs = seg(W.map(w => w[0]), i => { k = i; n = 1; draw(); }, 0, '적을 것'), dots = h('div', { class: 'dots' }), info = h('div', { class: 'bars' }), msg = h('p', { class: 'say' });
    const draw = m => { const [nm, w] = W[k], N = 2 ** n; dots.innerHTML = lampH(0).repeat(n); info.innerHTML = `<p class="sum">스위치 ${n}개면 모양 <b>${N.toLocaleString()}</b>가지, 적을 것은 <b>${w.toLocaleString()}</b>가지</p>` + bar('쓰는 자리', Math.min(1, w / N), N < w ? 'pk' : '', N < w ? '모자람' : `${N - w}개 남음`); if (!m) say(msg, `"${nm}", 이걸 적으려면 스위치가 적어도 몇 개 있어야 할까? 하나 늘 때마다 모양이 두 배가 돼.`); };
    const judge = () => { const [nm, w] = W[k], N = 2 ** n; if (N < w) say(msg, `모자라. 모양이 ${N}가지뿐이라 ${w}가지를 다 적을 수 없어.`, 'no'); else if (N / 2 >= w) say(msg, `들어가긴 하는데 너무 많아. 하나를 빼도 ${N / 2}가지라 충분해.`, 'no'); else { ok[k] = 1; tabs.bs[k].classList.add('done'); const left = W.findIndex((_, i) => !ok[i]); say(msg, `딱 맞아! ${nm}, 스위치 **${n}개**. ${k === 5 ? '한글 만 자가 넘는데도 열네 개면 돼. 두 배씩 늘어나는 힘이야.' : k === 4 ? '365가지인데 아홉 개면 된다는 게 신기하지?' : '한 개라도 빼면 모자라.'}${left < 0 ? ' 다 맞혔어!' : ''}`, 'ok'); if (left < 0) hit(0); } };
    root.append(tabs, dots, info, h('div', { class: 'row mid' }, btn('하나 빼기', () => { if (n > 1) n--; draw(); }), btn('하나 더하기', () => { if (n < 16) n++; draw(); }), btn('이만큼이면 돼', judge, 'pri')), msg); draw();
  } };

LABS.ascii = { t: '스위치로 글자 쓰기', d: '스위치 여덟 개로 글자를 만들어 인사하기', n: 'binary', goals: ['H 쓰기', 'I 쓰기'],
  mount(root, hit) {
    const V = [128, 64, 32, 16, 8, 4, 2, 1], big = h('p', { class: 'glyph', 'aria-live': 'polite' }), out = h('p', { class: 'typed', text: '' }), msg = h('p', { class: 'say' }); let txt = '';
    const B = BitRow(8, () => draw(), V, '글자 스위치'), ch = v => v >= 33 && v <= 126 ? String.fromCharCode(v) : v === 32 ? '띄어쓰기' : '';
    const draw = () => { const v = B.val(), c = ch(v); big.innerHTML = `<b>${escH(c) || '?'}</b><small>${v}번${c ? '' : v > 127 ? '. 아스키에는 없는 번호야' : v ? '. 글자가 아닌 신호야' : ''}</small>`; };
    root.append(B.el, big, h('div', { class: 'row mid' }, btn('이 글자 쓰기', () => { const v = B.val(), c = v === 32 ? ' ' : ch(v); if (!c) return say(msg, '이 번호에는 보이는 글자가 없어. 65번부터 90번까지가 대문자야.', 'no'); txt = (txt + c).slice(-18); out.textContent = txt; if (c === 'H') hit(0); if (c === 'I') hit(1); say(msg, txt.endsWith('HI') ? '**HI!** 스위치 열여섯 개짜리 인사야. 컴퓨터는 카톡도 이렇게 보내.' : `${c === ' ' ? '띄어쓰기' : c}를 썼어. ${c === 'H' ? '다음은 I. H 바로 다음 번호니까 1짜리 하나만 켜면 돼.' : 'A는 65번, B는 66번, 그렇게 차례로 이어져.'}`, 'ok'); }, 'pri'), btn('지우기', () => { txt = ''; out.textContent = ''; })), out, msg);
    B.set([0, 1, 0, 0, 0, 0, 0, 1]); draw(); say(msg, '지금은 A(65번 = 64 + 1). H는 72번이야. 64에 얼마를 더하면 될까?');
  } };

LABS.gatebox = { t: '이름표 없는 문', d: '스위치를 넣어 보고 무슨 문인지 맞히기', n: 'gate', goals: ['문 세 개 알아맞히기'],
  mount(root, hit) {
    const G = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b) }, NM = Object.keys(G); let cur, seen, n = 0, last = '';
    const pic = h('div', { class: 'box1' }), tb = h('div'), msg = h('p', { class: 'say' }), B = BitRow(2, () => draw(), ['A', 'B'], '넣는 것');
    const next = () => { do cur = NM[Math.random() * NM.length | 0]; while (cur === last); last = cur; seen = {}; B.set([0, 0]); draw(); };
    const draw = () => { const [a, b] = B.a, o = G[cur](a, b); seen[a * 2 + b] = o; pic.innerHTML = `<span>${a}</span><span>${b}</span><em>?</em><span class="${o ? 'on' : ''}">${o}</span>`; tb.innerHTML = table(['A', 'B', '나온 것'], [0, 1, 2, 3].map(i => row(i === a * 2 + b ? 'cur' : '', i >> 1, i & 1, seen[i] ?? '·'))); };
    const pick = g => { if (g === cur) { n++; if (n >= 3) hit(0); say(msg, `맞아, **${g}**! ${{ AND: '둘 다 1일 때만 1이지.', OR: '하나라도 1이면 1이지.', XOR: '서로 다를 때만 1이지.', NAND: 'AND를 통째로 뒤집은 거야.', NOR: 'OR을 통째로 뒤집은 거야. 둘 다 0일 때만 1.' }[g]} ${n < 3 ? `다음 문이 나왔어. (${n}/3)` : '이제 표만 봐도 알겠지?'}`, 'ok'); next(); } else { const bad = [0, 1, 2, 3].find(i => seen[i] !== undefined && G[g](i >> 1, i & 1) !== seen[i]); say(msg, bad === undefined ? `아직 몰라. 지금까지 넣어 본 것만으로는 ${g}일 수도 있지만, 다른 문일 수도 있어. 안 넣어 본 걸 넣어 봐.` : `${g}라면 ${bad >> 1}, ${bad & 1}을 넣었을 때 ${G[g](bad >> 1, bad & 1)}이 나와야 해. 그런데 ${seen[bad]}이 나왔지?`, 'no'); } };
    root.append(h('div', { class: 'two' }, h('div', {}, B.el, pic), h('div', {}, tb)), h('p', { class: 'lab', text: '이 문의 이름은?' }), h('div', { class: 'row' }, NM.map(g => btn(g, () => pick(g)))), msg); next(); say(msg, 'A와 B를 눌러서 네 가지를 다 넣어 봐. 표가 채워지면 이름을 골라.');
  } };

LABS.nand = { t: 'NAND만 있는 상자', d: 'NAND를 이어서 NOT, AND, OR 만들기', n: 'nand', goals: ['NOT 만들기', 'AND 만들기', 'OR 만들기'],
  mount(root, hit) {
    const TK = [{ q: 'NAND **한 개**로 A를 뒤집기 (NOT)', n: 1, v: ['A'], f: a => 1 - a, tip: '두 칸에 똑같은 걸 넣으면 어떻게 됐지?' }, { q: 'NAND **두 개**로 A AND B', n: 2, v: ['A', 'B'], f: (a, b) => a & b, tip: 'NAND는 뒤집힌 AND야. 한 번 더 뒤집으면 돼. 뒤집는 법은 문제 1에서 했지?' }, { q: 'NAND **세 개**로 A OR B', n: 3, v: ['A', 'B'], f: (a, b) => a | b, tip: '첫째로 A를 뒤집고, 둘째로 B를 뒤집고, 셋째에 그 둘을 넣어 봐.' }]; let k = 0, w;
    const q = h('p', { class: 'ask' }), wires = h('div', { class: 'nands' }), tb = h('div'), msg = h('p', { class: 'say' }), nx = btn('다음 문제', () => { load(k + 1); tabs.set(k); }, 'pri'), tabs = seg(['문제 1', '문제 2', '문제 3'], i => load(i), 0, '문제');
    const run = inp => { const o = []; for (const [a, b] of w) { const g = s => s in inp ? inp[s] : o[s - 1]; o.push(1 - (g(a) & g(b))); } return o; };
    const draw = () => { const t = TK[k], rows = [], N = 1 << t.v.length; let good = true; for (let i = 0; i < N; i++) { const inp = {}; t.v.forEach((v, j) => { inp[v] = i >> t.v.length - 1 - j & 1; }); const o = run(inp), want = t.f(...t.v.map(v => inp[v])), ok = o.at(-1) === want; good &&= ok; rows.push(row('', ...t.v.map(v => inp[v]), want, [o.at(-1), ok ? 'ok' : 'bad'])); } tb.innerHTML = table([...t.v, '목표', '지금'], rows); nx.hidden = !(good && k < 2); if (good) { hit(k); say(msg, ['완성! 같은 걸 두 번 넣으면 NAND가 **뒤집기**가 돼.', '완성! 뒤집힌 걸 한 번 더 뒤집었더니 **AND**.', '완성! 하나씩 뒤집고 NAND 하면 **OR**. 이제 NOT, AND, OR이 다 있으니까 뭐든 만들 수 있어.'][k], 'ok'); } else say(msg, '칸을 눌러서 뭘 넣을지 바꿔 봐. 표의 "지금"이 "목표"랑 똑같아지면 성공이야.'); };
    const load = i => { k = i; const t = TK[k]; q.innerHTML = rich(t.q); w = Array.from({ length: t.n }, () => ['A', 'A']); wires.replaceChildren(...w.map((p, j) => { const opt = [...t.v, ...Array.from({ length: j }, (_, x) => String(x + 1))], nm = o => /\d/.test(o) ? `${o}번 답` : o, b = [0, 1].map(s => h('button', { type: 'button', class: 'slot', text: nm(p[s]), 'aria-label': `${j + 1}번 NAND의 ${s + 1}번째 칸`, onclick: e => { p[s] = opt[(opt.indexOf(p[s]) + 1) % opt.length]; e.currentTarget.textContent = nm(p[s]); draw(); } })); return h('div', {}, h('small', { text: `${j + 1}번` }), b, h('em', { text: 'NAND' }), h('span', { text: j === t.n - 1 ? '→ 마지막 답' : `→ ${j + 1}번 답` })); })); draw(); };
    root.append(tabs, q, h('div', { class: 'two' }, wires, tb), h('div', { class: 'row' }, btn('힌트', () => say(msg, TK[k].tip)), nx), msg); load(0);
  } };

LABS.adder = { t: '물결 덧셈기', d: '오른쪽부터 한 자리씩 더하고 올림 넘기기', n: 'adder', goals: ['6 더하기 3 해 보기', '올림이 네 번 생기는 덧셈 찾기'],
  mount(root, hit) {
    const V = [8, 4, 2, 1], A = BitRow(4, () => reset(), V, '첫째 수'), B = BitRow(4, () => reset(), V, '둘째 수'), eq = h('p', { class: 'sum' }), tb = h('div', { class: 'scroll' }), msg = h('p', { class: 'say' }); let k = 0;
    const calc = () => { const c = [0], s = []; for (let i = 0; i < 4; i++) { const t = A.a[3 - i] + B.a[3 - i] + c[i]; s.push(t & 1); c.push(t >> 1); } return { c, s }; };
    const draw = () => { const { c, s } = calc(), cell = (v, on, cl = '') => on ? [v, cl] : ['', '']; tb.innerHTML = table(['', '16', '8', '4', '2', '1'], [row('', '올림', ...[4, 3, 2, 1, 0].map(i => i === 0 ? '' : cell(c[i], i <= k, c[i] ? 'hot' : ''))), row('', '첫째', '', ...A.a.map((x, i) => [x, 3 - i === k ? 'now' : ''])), row('', '둘째', '', ...B.a.map((x, i) => [x, 3 - i === k ? 'now' : ''])), row('tot', '답', k > 3 ? [c[4], 'ok'] : '', ...[3, 2, 1, 0].map(i => cell(s[i], i < k, 'ok')))], 'add'); eq.innerHTML = `${A.val()} + ${B.val()}${k > 3 ? ` = <b>${A.val() + B.val()}</b>` : ''}`; };
    const reset = () => { k = 0; draw(); say(msg, '맨 오른쪽 자리부터야. "한 자리 더하기"를 눌러 봐.'); };
    const step = () => { if (k > 3) return reset(); const { c, s } = calc(), a = A.a[3 - k], b = B.a[3 - k], t = a + b + c[k]; k++; draw(); const over = c.slice(1).reduce((x, y) => x + y, 0); if (k > 3) { const x = A.val(), y = B.val(); if ((x === 6 && y === 3) || (x === 3 && y === 6)) hit(0); if (over === 4) hit(1); say(msg, over === 4 ? `올림이 끝에서 끝까지 번졌어! ${x} + ${y} = **${x + y}**. 이래서 물결 덧셈기야.` : `다 더했어. ${x} + ${y} = **${x + y}**. 올림은 ${over}번 생겼어.${over < 4 ? ' 네 번 다 생기게 할 수도 있을까?' : ''}`, 'ok'); } else say(msg, `${V[4 - k]}의 자리: ${a} + ${b}${c[k - 1] ? ' + 올림 1' : ''} = ${t}. 이진수로 ${t.toString(2)}니까 이 자리는 **${s[k - 1]}**, 올림은 **${c[k]}**.`); };
    root.append(h('div', { class: 'two' }, h('div', {}, h('p', { class: 'lab', text: '첫째 수' }), A.el, h('p', { class: 'lab', text: '둘째 수' }), B.el), h('div', {}, eq, tb)), h('div', { class: 'row' }, btn('한 자리 더하기', step, 'pri'), btn('처음부터', reset)), msg); A.set([0, 1, 1, 0]); B.set([0, 0, 1, 1]); reset();
  } };

LABS.boole = { t: '같은 회로일까', d: '생김새가 다른 두 회로가 같은 일을 하는지 가리기', n: 'boole', goals: ['다섯 쌍 가려내기'],
  mount(root, hit) {
    const P = [['NOT (A AND B)', (a, b) => 1 - (a & b), '(NOT A) OR (NOT B)', (a, b) => 1 - a | 1 - b, '드모르간의 법칙이야. 통째로 뒤집으면 AND가 OR로 바뀌어.'], ['NOT (A OR B)', (a, b) => 1 - (a | b), '(NOT A) OR (NOT B)', (a, b) => 1 - a | 1 - b, '이건 함정! OR을 뒤집으면 AND가 되어야 해. (NOT A) AND (NOT B)라면 같았을 거야.'], ['(A AND B) OR (A AND (NOT B))', (a, b) => a & b | a & 1 - b, 'A', a => a, '푸딩 쪽지랑 똑같지? B는 있으나 마나야.'], ['A OR (A AND B)', (a, b) => a | a & b, 'A', a => a, 'A가 1이면 어차피 1, A가 0이면 뒤쪽도 0. B는 할 일이 없어.'], ['A OR (NOT B)', (a, b) => a | 1 - b, '(NOT A) OR B', (a, b) => 1 - a | b, '생긴 건 거울 같은데 하는 일은 달라. A와 B를 맞바꾼 거야.']], ok = {}; let k = 0, seen = {};
    const tabs = seg(P.map((_, i) => `${i + 1}`), i => { k = i; seen = {}; B.set([0, 0]); draw(); }, 0, '문제'), ex = h('div', { class: 'eqs' }), tb = h('div'), msg = h('p', { class: 'say' }), B = BitRow(2, () => draw(1), ['A', 'B'], '넣는 것');
    const draw = t => { const [x, f, y, g] = P[k], [a, b] = B.a; if (t) seen[a * 2 + b] = 1; ex.innerHTML = `<div><small>첫째 회로</small><b>${x}</b>${lampH(f(a, b))}</div><div><small>둘째 회로</small><b>${y}</b>${lampH(g(a, b))}</div>`; tb.innerHTML = table(['A', 'B', '첫째', '둘째'], [0, 1, 2, 3].map(i => { const u = i >> 1, v = i & 1, s = seen[i], d = f(u, v) !== g(u, v); return row(i === a * 2 + b ? 'cur' : '', u, v, s ? [f(u, v), d ? 'bad' : ''] : '·', s ? [g(u, v), d ? 'bad' : ''] : '·'); })); if (!t) say(msg, ok[k] ? P[k][4] : '말로 풀어 봐도 되고, A와 B를 눌러 네 가지를 다 넣어 봐도 돼.', ok[k] ? 'ok' : ''); };
    const judge = y => { const [, f, , g, why] = P[k], same = [0, 1, 2, 3].every(i => f(i >> 1, i & 1) === g(i >> 1, i & 1)); if (same === y) { ok[k] = 1; tabs.bs[k].classList.add('done'); say(msg, `맞아. **${same ? '같은' : '다른'} 회로**. ${why}`, 'ok'); if (Object.keys(ok).length === 5) hit(0); } else say(msg, y ? '표를 다 채워 봐. 어디선가 두 답이 달라져.' : '네 가지를 다 넣어 봐. 다른 줄이 하나라도 있어?', 'no'); };
    root.append(tabs, ex, h('div', { class: 'two' }, h('div', {}, B.el, h('div', { class: 'row' }, btn('같은 회로', () => judge(true), 'pri'), btn('다른 회로', () => judge(false)))), tb), msg); draw();
  } };

LABS.repeat = { t: '세 번씩 말하기', d: '지지직거리는 전화로 0과 1을 보내 보기', n: 'noise', goals: ['세 번씩 보내서 덜 틀리기', '세 번이 손해가 되는 잡음 찾기'],
  mount(root, hit) {
    let p = .1, r = [null, null]; const res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' }), show = h('div', { class: 'dots' }), pc = x => (x * 100).toFixed(1) + '%', th = () => 3 * p * p * (1 - p) + p ** 3;
    const draw = () => { res.innerHTML = bar('한 번씩', r[0] ?? 0, 'pk', r[0] === null ? '아직' : pc(r[0])) + bar('세 번씩', r[1] ?? 0, '', r[1] === null ? '아직' : pc(r[1])) + `<p class="hint">막대는 1000개를 보내서 잘못 받은 비율이야. 계산으로는 한 번씩 ${pc(p)}, 세 번씩 ${pc(th())}.</p>`; };
    const send = m => { let bad = 0, ex = ''; for (let i = 0; i < 1000; i++) { const f = Array.from({ length: m ? 3 : 1 }, () => Math.random() < p ? 1 : 0), e = f.reduce((a, b) => a + b, 0) > f.length / 2; if (e) bad++; if (i < 6) ex += `<span>${f.map(x => `<i class="dot${x ? ' bad' : ''}">${x}</i>`).join('')}</span>`; } r[m] = bad / 1000; show.innerHTML = ex; draw(); if (r[0] === null || r[1] === null) return say(msg, `0만 1000개를 보냈어. 분홍은 가는 길에 뒤집힌 칸이야. ${m ? '세 칸 중에 둘 넘게 뒤집혀야 틀려.' : '이제 세 번씩도 보내 봐.'}`); if (p < .5 && r[1] < r[0]) { hit(0); say(msg, `세 번씩 보내니까 ${pc(r[0])}에서 **${pc(r[1])}**로 줄었어. 잡음이 작을수록 효과가 커.`, 'ok'); } else if (p > .5 && r[1] > r[0]) { hit(1); say(msg, `절반 넘게 뒤집히면 많은 쪽이 틀린 쪽이야. 세 번 보내는 게 **손해**지. 딱 50%가 갈림길이야.`, 'ok'); } else say(msg, '둘이 거의 비슷하네. 잡음을 확 줄이거나 확 늘려 봐.'); };
    root.append(slider('한 칸이 뒤집힐 확률', 1, 70, 1, 10, v => v + '%', v => { p = v / 100; r = [null, null]; show.innerHTML = ''; draw(); say(msg, '잡음을 바꿨어. 두 가지로 보내서 비교해 봐.'); }), h('div', { class: 'row' }, btn('한 번씩 1000개', () => send(0)), btn('세 번씩 1000개', () => send(1), 'pri')), show, res, msg); draw(); say(msg, '열에 하나꼴로 뒤집히는 전화선이야. 두 가지 방법으로 보내 봐.');
  } };

LABS.grow = { t: '누가 제일 빨리 크나', d: '문제가 커질 때 걸리는 시간 비교하기', n: 'cost', goals: ['2ⁿ이 하루를 넘게 만들기', '2ⁿ이 우주의 나이를 넘게 만들기'],
  mount(root, hit) {
    let n = 10, fast = 0; const res = h('div', { class: 'bars' }), msg = h('p', { class: 'say' }), AGE = 4.35e17, U = [[1, '초'], [60, '분'], [3600, '시간'], [86400, '일'], [31557600, '년']];
    const tm = s => { if (s < 1e-3) return '눈 깜짝할 새'; if (s < 1) return `${s.toFixed(3)}초`; if (s > AGE) return s / AGE > 1e6 ? '우주 나이의 수백만 배 넘게' : `우주 나이의 ${Math.round(s / AGE).toLocaleString() || 1}배`; const [d, u] = U.filter(x => s >= x[0]).at(-1), v = s / d; return u === '년' && v >= 1e8 ? `${Math.round(v / 1e8).toLocaleString()}억 년` : u === '년' && v >= 1e4 ? `${Math.round(v / 1e4).toLocaleString()}만 년` : `${v < 10 ? v.toFixed(1) : Math.round(v)}${u}`; };
    const draw = () => { const k = fast ? 1e12 : 1e9, F = [['n번', n, ''], ['n²번', n * n, ''], ['n³번', n ** 3, ''], ['2ⁿ번', 2 ** n, 'pk'], ['n!번', Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b, 1), 'pk']]; res.innerHTML = F.map(([t, c, cl]) => bar(t, Math.min(1, Math.max(.01, (Math.log10(c / k) + 9) / 28)), cl, tm(c / k))).join('') + '<p class="hint">막대는 한 칸 길어질 때마다 시간이 열 배쯤 되는 눈금이야.</p>'; const s = 2 ** n / k; if (s > 86400) hit(0); if (s > AGE) hit(1); say(msg, s > AGE ? `크기 ${n}인데 2ⁿ번 하는 방법은 **우주의 나이**보다 오래 걸려. n³번 하는 방법은 아직도 ${tm(n ** 3 / k)}이고.` : s > 86400 ? `이제 2ⁿ번 하는 방법은 ${tm(s)}. 크기를 하나만 더 늘려도 두 배가 돼.${fast ? ' 천 배 빠른 컴퓨터인데도!' : ''}` : '크기를 천천히 밀어 올려 봐. 분홍 막대가 언제 튀어 나가는지 봐.', s > 86400 ? 'ok' : ''); };
    root.append(slider('문제의 크기 n', 1, 100, 1, 10, v => v, v => { n = v; draw(); }), h('label', { class: 'chk' }, h('input', { type: 'checkbox', onchange: e => { fast = e.target.checked; draw(); } }), ' 컴퓨터를 1000배 빠른 걸로 바꾸기'), res, h('p', { class: 'hint', text: '1초에 10억 번 계산하는 컴퓨터로 쟀어.' }), msg); draw();
  } };

LABS.turing = { t: '영수증 기계', d: '규칙표대로 한 걸음씩, 수에 1 더하기', n: 'turing', goals: ['1011에 1 더하기', '1111에 1 더하기'],
  mount(root, hit) {
    const R = [['오른쪽으로', '0이나 1', '그대로', '→', '오른쪽으로'], ['오른쪽으로', '빈칸', '그대로', '←', '올리는 중'], ['올리는 중', '1', '0', '←', '올리는 중'], ['올리는 중', '0', '1', '멈춤', '끝']]; let t, k, st, from, n = 0, auto = 0;
    const B = BitRow(4, () => load(), [8, 4, 2, 1], '처음 수'), tape = h('div', { class: 'tape scroll' }), rules = h('div', { class: 'scroll' }), msg = h('p', { class: 'say' });
    const which = () => st === '끝' ? -1 : st === '오른쪽으로' ? (t[k] === '' ? 1 : 0) : t[k] === '1' ? 2 : 3;
    const draw = () => { const w = which(); tape.innerHTML = '<div>' + t.map((c, i) => `<span class="${i === k ? 'cur' : ''}">${i === k ? `<em>${st}</em>` : ''}${c || '&nbsp;'}</span>`).join('') + '</div>'; rules.innerHTML = table(['기분', '보이면', '쓰고', '가고', '다음 기분'], R.map((r, i) => row(i === w ? 'cur' : '', ...r))); };
    const load = () => { clearTimeout(auto); from = B.a.join(''); t = ['0', ...from, '', '']; k = 0; st = '오른쪽으로'; n = 0; draw(); say(msg, `${parseInt(from, 2)}에서 시작. 맨 앞의 0은 자리가 넘칠 때를 위한 여유야. 노란 줄이 다음에 쓸 규칙이야.`); };
    const step = () => { const w = which(); if (w < 0) return load(); n++; if (w === 0) k++; else if (w === 1) { k--; st = '올리는 중'; } else if (w === 2) { t[k] = '0'; k--; } else { t[k] = '1'; st = '끝'; } draw(); if (st === '끝') { const r = t.join(''); if (from === '1011') hit(0); if (from === '1111') hit(1); say(msg, `${n}걸음 만에 끝! ${from}(${parseInt(from, 2)})에 1을 더해서 **${r.replace(/^0+(?=.)/, '')}**(${parseInt(r, 2)}).${from === '1111' ? ' 전부 0으로 넘어가고 맨 앞에 1이 생겼지?' : ' 이제 네 칸을 전부 1로 켜고 해 봐.'}`, 'ok'); } else say(msg, ['글자는 그대로 두고 오른쪽으로 한 칸.', '빈칸이다! 끝까지 왔으니까 돌아서서, 이제부터 1을 더해.', '1을 만났어. 0으로 고치고 왼쪽으로 올림.', ''][w]); };
    const run = () => { if (st === '끝') load(); const go = () => { if (!root.isConnected || st === '끝') return; step(); auto = setTimeout(go, calm ? 60 : 420); }; go(); };
    root.append(h('div', { class: 'two' }, h('div', {}, h('p', { class: 'lab', text: '처음 수' }), B.el, tape, h('div', { class: 'row' }, btn('한 걸음', step, 'pri'), btn('끝까지', run), btn('처음으로', load))), rules), msg); B.set([1, 0, 1, 1]); load();
  } };
