// 진행 엔진: 화면 전환, 대사, 퀴즈, 저장, 소리
{
const $ = id => document.getElementById(id), KEY = 'before-decoherence-3', OLD = 'before-decoherence-2', app = $('app');
const WAVE = (n, a, w, j = 0) => { let d = ''; for (let i = 0; i <= n; i++) { const x = i / n * w, k = j * (Math.sin(i * 12.9898) * 43758.5453 % 1); d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + (13 + Math.sin(i / n * Math.PI * 6) * a + k).toFixed(1); } return d; };
const nx = id => NIGHTS.findIndex(N => N.id === id), nid = () => NIGHTS[S.n].id; // 밤은 번호가 아니라 이름(id)으로 기억한다
const blank = () => ({ at: null, n: 0, i: 0, coh: 40, aff: { g: 0, s: 0, e: 0 }, last: 's', done: {}, ans: {}, miss: {}, labs: {}, ends: {}, picks: {}, exam: null, end: null, on: false, fast: calm, math: false, v: 3 });
const won = n => (4200 + 300000 * n).toLocaleString('en-US') + '원'; // 하룻밤에 30만 원씩 쌓이는 통장
let S = blank(); try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) { S = { ...S, ...o }; const k = nx(S.at); S.n = Math.max(0, k); if (k < 0) S.i = 0; S.i = Math.min(S.i, NIGHTS[S.n].s.length - 1); } else { const p = JSON.parse(localStorage.getItem(OLD) || '{}'); for (const k of ['labs', 'ends', 'fast', 'math']) if (p[k] !== undefined) S[k] = p[k]; } } catch {} // 이야기를 새로 써서 진행 위치만 처음부터
app.classList.toggle('math', !!S.math);
const save = () => { S.at = nid(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const clamp = v => Math.max(0, Math.min(100, v)), up = k => { S.coh = clamp(S.coh + (100 - S.coh) * k); }, down = k => { S.coh = clamp(S.coh * (1 - k)); }; // 이해도는 요즘 얼마나 맞히는지를 따라간다
let lock = false, typing = 0, view = 'title';

/* 소리 (sound.js). 장면 음악은 밤마다 mu, 줄 끝의 { mu, se }로 바꾼다. mu: null이면 뚝 끊는다 */
const cue = s => { const c = s[s.length - 1]; return c && c.constructor === Object && ('se' in c || 'mu' in c) ? c : null; };
const AMB = { lab: 'pump', roof: 'sea' }; let cued = '', drawn = '';
const sound = (q, id) => { if (id === cued) return; cued = id; if (q?.se) for (const [n, t] of Array.isArray(q.se) ? q.se : [[q.se]]) Snd.fx(n, t || 0); };

/* 화면 */
function go(v) {
  view = v; app.dataset.view = v; $('title').hidden = v !== 'title'; $('play').hidden = v !== 'play'; $('page').hidden = !['nights', 'labs', 'notes'].includes(v); $('menu').hidden = true;
  if (v !== 'play') { Snd.amb(null); Snd.music(v === 'title' ? 'title' : v === 'labs' ? 'puzzle' : [null, 'puzzle'].includes(Snd.now()) ? 'title' : Snd.now()); } if (['nights', 'labs', 'notes'].includes(v)) Snd.fx('page');
  if (v === 'title') title(); else if (v === 'nights') nights(); else if (v === 'labs') labs(); else if (v === 'notes') notes();
  if (['nights', 'labs', 'notes'].includes(v)) { $('page').scrollTop = 0; } try { history.replaceState(null, '', v === 'title' || v === 'play' ? '#' : '#' + v); } catch {}
}
const ICON = { on: '<rect x="7" y="3" width="10" height="18" rx="3.4"/><path d="M12 7.5v4"/>', go: '<path d="M8.5 5.500l10 6.5-10 6.500z" fill="currentColor"/>', moon: '<path d="M19.5 14.500A8 8 0 1 1 9.5 4.500a6.5 6.5 0 0 0 10 10z"/>', lab: '<path d="M9.5 3h5M10.5 3v6.200L5.3 18a2 2 0 0 0 1.7 3h10a2 2 0 0 0 1.7-3l-5.2-8.800V3M8 15h8"/>', book: '<path d="M12 6.500C9.5 4.7 6.5 4.7 4 6v13c2.5-1.3 5.5-1.3 8 .500 2.5-1.8 5.5-1.8 8-.500V6c-2.5-1.3-5.5-1.3-8 .500zM12 6.500v13"/>', set: '<path d="M4 7h7.500M16.5 7H20M4 12h1.500M10.5 12H20M4 17h6.500M15.5 17H20"/><circle cx="14" cy="7" r="2.3"/><circle cx="8" cy="12" r="2.3"/><circle cx="13" cy="17" r="2.3"/>' };
function title() {
  const items = [['처음부터 하기', 'New game', 'on', () => S.on ? ask('지금까지 기록을 지우고 처음부터 할까?', '지우고 처음부터', () => { const { ends, math, fast } = S; S = { ...blank(), ends, math, fast }; begin(0); }) : begin(0)], ['이어하기', 'Continue', 'go', S.on && (() => play()), S.on && `${S.n + 1}번째 밤`], ['밤 고르기', 'Chapters', 'moon', () => go('nights')], ['실험실', 'Laboratory', 'lab', () => go('labs')], ['노트', 'Notebook', 'book', () => go('notes')], ['설정', 'Config', 'set', config]];
  $('tmenu').replaceChildren(...items.map(([a, en, ic, f, sub], i) => { const b = h('button', { type: 'button', class: i === (S.on ? 1 : 0) ? 'pri' : '', style: `--i:${i}`, onclick: () => { Snd.fx('open'); f(); }, onpointerenter: e => e.pointerType === 'mouse' && f && Snd.fx('btn') }); b.disabled = !f; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg>`; b.append(h('b', { text: a })); if (sub) b.append(h('small', { text: sub })); b.append(h('i', { text: en, 'aria-hidden': 'true' })); return b; }));
  const m = document.querySelector('.motes'); if (!calm && !m.firstChild) m.append(...Array.from({ length: 16 }, (_, i) => h('i', { style: `--x:${(i * 61.8 + 7) % 100}%;--y:${28 + (i * 37) % 68}%;--r:${8 + (i * 5) % 13}px;--d:${7 + (i * 3) % 6}s;--e:-${(i * 1.7) % 9}s` })));
}
function ask(q, y, f) { $('menu').hidden = false; $('menu').replaceChildren(h('div', { class: 'sheet', role: 'dialog', 'aria-label': q }, h('p', { class: 'q', text: q }), h('div', { class: 'row mid' }, btn(y, () => { $('menu').hidden = true; f(); }, 'pri'), btn('그만두기', () => $('menu').hidden = true)))); $('menu').querySelector('button').focus(); }
const shut = () => { $('menu').hidden = true; Snd.fx('close'); };
const vol = (k, t) => h('label', { class: 'vol' }, h('span', { text: t }), h('input', { type: 'range', min: 0, max: 100, step: 5, value: Snd.get('on') ? Snd.get(k) : 0, oninput: e => Snd.vol(k, e.target.value), onchange: () => Snd.fx(k === 'fx' ? 'goal' : 'tap') }));
const vols = () => h('div', { class: 'vols' }, vol('mu', '브금'), vol('fx', '효과음'));
const pace = () => btn(S.fast ? '글자 천천히 나오게' : '글자 한 번에 나오게', e => { S.fast = !S.fast; save(); e.currentTarget.textContent = S.fast ? '글자 천천히 나오게' : '글자 한 번에 나오게'; });
function config() {
  $('menu').hidden = false; $('menu').replaceChildren(h('div', { class: 'sheet', role: 'dialog', 'aria-label': '설정' }, h('p', { class: 'q', text: '설정' }), vols(), pace(), btn(S.math ? '수식 숨기기' : '수식도 보기', e => { S.math = !S.math; save(); app.classList.toggle('math', S.math); e.currentTarget.textContent = S.math ? '수식 숨기기' : '수식도 보기'; }), btn('닫기', shut, 'pri'))); $('menu').querySelector('input').focus();
}
function menu() {
  const it = (t, f) => btn(t, () => { $('menu').hidden = true; f(); }); Snd.fx('open');
  $('menu').hidden = false; $('menu').replaceChildren(h('div', { class: 'sheet', role: 'dialog', 'aria-label': '메뉴' }, btn('이야기로 돌아가기', shut, 'pri'), it('밤 고르기', () => go('nights')), it('실험실', () => go('labs')), it('노트와 낱말 뜻', () => go('notes')), vols(), pace(), it(S.math ? '수식 숨기기' : '수식도 보기', () => { S.math = !S.math; save(); app.classList.toggle('math', S.math); view === 'play' ? play() : go(view); }), it('타이틀로', () => go('title')))); $('menu').querySelector('button').focus();
}

/* 이야기 */
const pre = {}; const img = f => { if (!pre[f]) { pre[f] = new Image(); pre[f].src = `art/${f}.webp`; } return `art/${f}.webp`; };
function begin(n) { S.on = true; S.n = n; S.i = 0; S.exam = S.end = null; if (n === 0 && !Object.keys(S.done).length) S.coh = 40; save(); go('play'); card(); }
function play() { go('play'); S.end ? ending() : show(1); }
function card() {
  const N = NIGHTS[S.n], w = N.h; clean(); board(null); hud(); stage(N.bg0 || N.bg, null, null); Snd.music(N.mu); Snd.amb(null); Snd.fx('night'); drawn = cued = ''; $('box').hidden = true; const c = $('card'); c.hidden = false; for (const k of ['g', 's', 'e']) for (const x of ['calm', 'talk']) img(`${WHO[k].f}-${x}`);
  const goOn = () => { if (c.hidden) return; clearTimeout(tm); c.hidden = true; $('box').hidden = false; show(1); }, tm = setTimeout(goOn, calm ? 1500 : 2600);
  c.replaceChildren(h('button', { type: 'button', class: 'eye w-' + w, onclick: goOn }, h('img', { src: `art/chibi-${WHO[w].f}-${N.bg === 'alarm' ? 'bad' : 'good'}.webp`, alt: '' }), h('span', {}, h('small', { text: `${N.ch}장 ${CH[N.ch].t}` }), h('small', { text: `${S.n + 1}번째 밤` }), h('b', { text: N.t }), h('em', { text: N.d }), h('i', { text: `통장 잔고 ${won(S.n)}` }))));
}
function stage(bg, who, ex) {
  const b = $('bg'), u = bg === 'dark' ? '' : `url(${img(bg.startsWith('cg') ? bg : 'bg-' + bg)})`; app.classList.toggle('dark', bg === 'dark'); if (b.dataset.k !== bg) { b.dataset.k = bg; b.style.backgroundImage = u; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); }
  const c = $('ch'); if (!who || bg.startsWith('cg')) { c.hidden = true; c.dataset.w = ''; return; }
  c.src = img(`${WHO[who].f}-${ex}`); c.hidden = false; if (c.dataset.w !== who) { c.dataset.w = who; c.className = 'w-' + who; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
}
function ctx() { const N = NIGHTS[S.n]; let bg = N.bg0 || N.bg, mu = N.mu, who = null, ex = null, bd = null; for (let k = 0; k <= S.i && k < N.s.length; k++) { const s = N.s[k], q = cue(s); if (q && 'mu' in q) mu = q.mu; if (s[0] === 'bg') { bg = s[1]; who = null; } else if (s[0] === 'b') bd = s[1]; else if ('gse'.includes(s[0]) && s[0].length === 1) { who = s[0]; ex = s[1]; } else if (s[0] === 'lab') { who = s[2]; ex = s[3]; } else if (s[0] === 'q') { who = s[1].by; ex = s[1].e; } } return { bg, mu, who, ex, bd }; }
function hud() { $('where').textContent = S.end ? '결말' : `${S.n + 1}번째 밤, ${NIGHTS[S.n].t}`; const c = S.coh; $('gw').setAttribute('d', WAVE(60, 2 + c / 11, 90, (100 - c) / 11)); $('gn').textContent = Math.round(c); $('gauge').dataset.lv = c < 30 ? 'lo' : c < 65 ? 'mid' : 'hi'; }
function speak(who, text) {
  const nm = $('name'), t = $('txt'); nm.hidden = !who; if (who) nm.textContent = WHO[who].n; $('box').className = who ? 'w-' + who : 'w-n'; t.innerHTML = rich(text); clearTimeout(typing); t.classList.remove('typing');
  if (!S.fast) { let i = 0; const walk = n => { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const ch of c.textContent) { const s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--i', i++); f.append(s); } c.replaceWith(f); } else if (c.classList?.contains('katex') || c.classList?.contains('katex-display')) { c.style.setProperty('--i', i); i += 4; } else walk(c); } }; walk(t); t.classList.add('typing'); typing = setTimeout(() => { t.classList.remove('typing'); typing = 0; }, i * 24 + 60); } else typing = 0;
}
const finish = () => { if (!typing) return false; clearTimeout(typing); typing = 0; $('txt').classList.remove('typing'); return true; };
function board(b) { const e = $('board'); app.classList.toggle('boardon', !!b); if (!b) { e.hidden = true; return; } const key = JSON.stringify(b); e.className = ['ad', 'pay'].includes(b.p) ? b.a ? 'phone' : 'phone mid' : ''; if (e.dataset.b !== key) { e.dataset.b = key; e.innerHTML = '<div>' + (b.p ? PICS[b.p](...(b.a || [])) + (b.c ? `<p>${rich(b.c)}</p>` : '') : rich(b)) + '</div>'; } e.hidden = false; fit(e); setTimeout(() => { if (!e.hidden) fit(e); }, 500); }
function fit(e) { const d = e.firstChild; d.style.fontSize = ''; const w = e.clientWidth - 44; let k = 1; for (const x of d.querySelectorAll('.katex-display>.katex')) k = Math.min(k, w / x.scrollWidth); if (k < 1) d.style.fontSize = Math.max(.62, k) + 'em'; squeeze(e); }
// 대사창에 가려질 만큼 크면 통째로 줄인다 (가로로 든 폰)
const squeeze = e => { e.style.zoom = e.style.marginTop = ''; if (e.hidden) return; const z = +getComputedStyle(e).zoom || 1, b = e.getBoundingClientRect(), lim = $('box').getBoundingClientRect().top - 24 - Math.max(56, b.top); if (b.height <= lim || lim < 60) return; const k = z * Math.max(.45, lim / b.height); e.style.zoom = k; const y = Math.max(56, b.top) - e.getBoundingClientRect().top; if (y > 1) e.style.marginTop = y / k + 'px'; };
function pop(who, ok) { const p = $('pop'); p.src = `art/chibi-${WHO[who].f}-${ok ? 'good' : 'bad'}.webp`; p.hidden = false; p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); clearTimeout(pop.t); pop.t = setTimeout(() => p.hidden = true, 1900); }
function clean() { $('pop').hidden = true; $('word').hidden = true; $('opts').hidden = true; $('opts').replaceChildren(); if (!$('lab').hidden) { $('lab').hidden = true; $('lab').replaceChildren(); } app.classList.remove('labon', 'opton'); lock = false; $('next').textContent = '다음'; $('next').className = ''; $('next').disabled = false; }
function show(dir) {
  const N = NIGHTS[S.n], st = N.s; clean(); while (st[S.i] && ['b', 'bg'].includes(st[S.i][0]) && S.i + dir >= 0) S.i += dir; if (S.i < 0) S.i = 0; if (['b', 'bg'].includes(st[S.i]?.[0])) return show(1);
  if (S.i >= st.length) return finishNight(); const s = st[S.i], c = ctx(); save(); hud(); stage(c.bg, c.who, c.ex); $('prev').disabled = S.i === 0; $('tip').hidden = !(S.n === 0 && S.i === 0); const k = s[0], id = nid() + '.' + S.i, bd = ['lab', 'exam'].includes(k) ? null : c.bd, bk = JSON.stringify(bd); board(bd);
  Snd.music(k === 'lab' ? 'puzzle' : c.mu); Snd.amb(k === 'lab' ? null : AMB[c.bg]); if (dir > 0 && id !== cued && bd && bk !== drawn) Snd.fx(['ad', 'pay'].includes(bd.p) ? 'open' : 'chalk'); drawn = bk; if (dir > 0) sound(cue(s), id); else cued = id;
  if (k === 'n') speak(null, s[1]); else if (k === 'm') speak('m', s[1]); else if (k === 'lab') doLab(s); else if (k === 'q') quiz({ id, ...s[1] }); else if (k === 'p') picks(s[1]); else if (k === 'exam') exam(); else if (k === 'end') { S.end = { k: S.coh < 50 ? 'x' : top(), i: 0 }; save(); ending(); } else speak(k, s[2]);
  st.slice(S.i, S.i + 8).forEach(x => { if (['g', 's', 'e'].includes(x[0])) img(`${WHO[x[0]].f}-${x[1]}`); });
}
const top = () => { const m = Math.max(...Object.values(S.aff)); return S.aff[S.last] === m ? S.last : Object.keys(S.aff).find(k => S.aff[k] === m); };
function next() { if (!$('card').hidden) return $('card').firstChild.click(); if (finish()) return; if (lock) return; Snd.fx(); if (S.end) { S.end.i++; return ending(); } S.i++; show(1); }
function prev() { if (S.end) { if (S.end.i > 0) { S.end.i--; ending(); } return; } if (S.i <= 0) return; S.i--; show(-1); }
function finishNight() { S.done[nid()] = 1; if (S.n < NIGHTS.length - 1) { S.n++; S.i = 0; save(); card(); } }
function labPanel(id, host, all) {
  const L = LABS[id], got = new Set(), gs = L.goals.map(t => h('li', { text: t })), root = h('div', { class: 'body' });
  host.replaceChildren(h('header', {}, h('h2', { text: L.t }), h('ul', { class: 'goals' }, gs)), root);
  L.mount(root, k => { if (got.has(k)) return; got.add(k); gs[k].classList.add('on'); Snd.fx(got.size === gs.length ? 'win' : 'goal'); if (got.size === gs.length) { S.labs[id] = 1; save(); all && all(); } });
  const m = root.querySelector('.say'); if (m) host.append(m); // 안내 문장은 스크롤 밖 바닥줄에 둔다
}
function doLab(s) { const [, id, who, , t] = s, had = S.labs[id]; app.classList.add('labon'); $('lab').hidden = false; speak(who, t); $('next').textContent = had ? '다음' : '건너뛰기'; room(); labPanel(id, $('lab'), () => { $('next').textContent = '다음'; $('next').className = 'hot'; if (!had) { up(.025); save(); hud(); } pop(who, true); }); }
const mix = q => { let x = [...q.id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7); const o = q.a.map((t, i) => ({ t, i })); for (let i = o.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) >>> 0; const j = (x >>> 8) % (i + 1);[o[i], o[j]] = [o[j], o[i]]; } return o; };
function choices(list, idk) { $('opts').hidden = false; app.classList.add('opton'); $('opts').replaceChildren(...list.map(([t, f], i) => h('button', { type: 'button', onclick: f }, h('i', { text: i + 1 }), h('span', { html: rich(t) }))), ...(idk ? [h('button', { type: 'button', class: 'idk', onclick: idk }, h('span', { text: '모르겠어, 힌트 줘' }))] : [])); squeeze($('opts')); }
// 처음에 맞히면 많이, 힌트를 보고 맞히면 조금 덜 오른다. 틀리면 내려가고, 다시 맞히면 조금 돌아온다
function quiz(q) {
  lock = true; $('next').disabled = true; speak(q.by, q.q); let first = !S.ans[q.id], gain = .055;
  choices(mix(q).map(({ t, i }) => [t, e => { const b = e.currentTarget; if (i === 0) { b.classList.add('good'); [...$('opts').children].forEach(x => x.disabled = true); Snd.fx('ok'); if (first) { up(gain); S.ans[q.id] = 1; } else if (S.ans[q.id] === -1) { up(.02); S.ans[q.id] = 2; } speak(q.by, q.why); pop(q.by, true); lock = false; $('next').disabled = false; $('next').className = 'hot'; setTimeout(() => { if (!lock) { $('opts').hidden = true; app.classList.remove('opton'); } }, 900); } else { b.classList.add('bad'); b.disabled = true; Snd.fx('no'); if (first) { down(.05); S.ans[q.id] = -1; S.miss[q.id] = 1; first = false; } speak(q.by, q.no); pop(q.by, false); } save(); hud(); }]),
    e => { e.currentTarget.disabled = true; gain = .038; Snd.fx('hint'); speak(q.by, q.h); });
}
function picks(p) { lock = true; $('next').disabled = true; const key = nid() + '.' + S.i; speak(null, p.q); choices(p.o.map(([w, t, ex, r]) => [`"${t}"`, () => { if (!S.picks[key]) { S.aff[w]++; S.last = w; S.picks[key] = 1; } save(); clean(); img(`${WHO[w].f}-${ex}`); stage(ctx().bg, w, ex); speak(w, r); $('next').className = 'hot'; Snd.fx('like'); }])); }
const ASK = 5, EXAM = NIGHTS.filter(N => N.x).map(N => ({ id: N.id, ...N.x }));
function exam() {
  if (!S.exam) { const bad = new Set(Object.keys(S.miss).map(x => x.split('.')[0])), sh = l => l.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]); S.exam = { l: [...sh(EXAM.filter(q => bad.has(q.id))).slice(0, 3), ...sh(EXAM.filter(q => !bad.has(q.id)))].slice(0, ASK).map(q => q.id), k: 0 }; save(); }
  const X = S.exam; if (X.k >= X.l.length) { S.i++; return show(1); } const E = EXAM.find(q => q.id === X.l[X.k]) || EXAM[0], q = { ...E, id: 'x' + E.id }; clean(); lock = true; $('next').disabled = true; stage('lab', 'e', 'calm'); speak('e', `${['첫', '두', '세', '네', '다섯'][X.k]} 번째 질문. ${q.q}`); const o = mix(q), id = E.id + '.x';
  choices(o.map(({ t, i }) => [t, e => { [...$('opts').children].forEach((x, j) => { x.disabled = true; if (o[j].i === 0) x.classList.add('good'); }); const ok = i === 0; if (!ok) e.currentTarget.classList.add('bad'); S.coh = clamp(S.coh + (ok ? 3 : -5)); if (ok) { for (const k in S.miss) if (k.split('.')[0] === E.id) delete S.miss[k]; } else S.miss[id] = 1; Snd.fx(ok ? 'ok' : 'no'); pop(ok ? 'e' : 's', ok); stage('lab', 'e', ok ? 'smirk' : 'hmm'); X.k++; save(); hud(); speak('e', ok ? '맞아요. ' + q.why : '아쉽네요. ' + q.no); lock = false; $('next').disabled = false; S.i--; }]));
}
function ending() {
  const E = ENDINGS[S.end.k]; clean(); hud(); board(null); $('prev').disabled = S.end.i === 0; if (S.end.i >= E.s.length) { stage(E.cg || 'lab', null, null); return result(E); } const s = E.s[S.end.i]; save(); let mu = E.mu; for (let j = 0; j <= S.end.i; j++) { const q = cue(E.s[j]); if (q && 'mu' in q) mu = q.mu; } Snd.music(mu); Snd.amb(S.end.i > 0 && S.end.k === 's' ? 'sea' : S.end.i ? null : 'pump'); sound(cue(s), 'e' + S.end.k + S.end.i); let w = null, x = null; for (let j = 0; j <= S.end.i; j++) if ('gse'.includes(E.s[j][0]) && E.s[j][0].length === 1) { w = E.s[j][0]; x = E.s[j][1]; }
  stage(S.end.i > 0 && E.cg ? E.cg : 'lab', w, x); s[0] === 'n' ? speak(null, s[1]) : s[0] === 'm' ? speak('m', s[1]) : speak(s[0], s[2]);
}
function result(E) {
  const k = S.end.k; Snd.fx(k === 'x' ? 'freeze' : 'win'); if (k !== 'x') S.ends[k] = 1; S.done[NIGHTS.at(-1).id] = 1; save(); const mn = [...new Set(Object.keys(S.miss).map(x => nx(x.split('.')[0])))].filter(n => n >= 0).sort((a, b) => a - b), c = $('card'); $('box').hidden = true; c.hidden = false; const bye = f => () => { c.hidden = true; $('box').hidden = false; f(); };
  c.replaceChildren(h('div', { class: 'res w-' + (k === 'x' ? 'n' : k) }, h('small', { text: k === 'x' ? '다시 도전' : `${E.name}의 결말` }), h('h2', { text: E.t }), h('p', { text: `이해도 ${Math.round(S.coh)}, 통장 잔고 ${won(NIGHTS.length)}` }), h('div', { class: 'bars', html: ['s', 'g', 'e'].map(w => bar(WHO[w].n, S.aff[w] / Math.max(3, ...Object.values(S.aff)), 'a-' + w, S.aff[w] + '번')).join('') }), mn.length ? h('p', { text: '헷갈렸던 밤이야. 다시 보면 좋아.' }) : h('p', { text: '틀린 문제가 하나도 안 남았어!' }), h('div', { class: 'row mid' }, mn.slice(0, 8).map(n => btn(`${n + 1}번째 밤`, bye(() => begin(n)))), mn.length > 8 && h('span', { class: 'more', text: `그 밖에 ${mn.length - 8}밤` })), h('div', { class: 'row mid' }, btn('밤 고르기', bye(() => { S.end = null; S.i = 0; go('nights'); }), 'pri'), btn('노트', bye(() => { S.end = null; S.i = 0; go('notes'); })), btn('타이틀로', bye(() => { S.end = null; S.i = 0; save(); go('title'); }))))); pop(k === 'x' ? 'g' : k, k !== 'x');
}

/* 목록, 실험실, 노트 */
const head = (t, d) => h('header', { class: 'top' }, h('button', { type: 'button', class: 'b', text: S.on ? '이야기로' : '타이틀로', onclick: () => S.on ? play() : go('title') }), h('div', {}, h('h1', { text: t }), h('p', { text: d })));
const CHS = Object.keys(CH).map(Number).filter(c => NIGHTS.some(N => N.ch === c));
const chnav = (extra = []) => h('nav', { class: 'scroll jump', 'aria-label': '장 바로 가기' }, CHS.map(c => h('button', { type: 'button', text: `${c}장`, 'aria-label': `${c}장 ${CH[c].t}`, onclick: () => hop('ch' + c) })), extra);
const hop = id => document.getElementById(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
const chap = (c, sub) => h('div', { class: 'chap', id: 'ch' + c }, h('h2', {}, h('small', { text: `${c}장` }), CH[c].t), h('p', { text: sub || CH[c].d }));
function nights() {
  const one = (N, n) => h('button', { type: 'button', class: S.done[N.id] ? 'done' : '', onclick: () => begin(n) }, h('img', { src: `art/bg-${N.bg}.webp`, alt: '', loading: 'lazy' }), h('img', { class: 'cb', src: `art/chibi-${WHO[N.h].f}-${N.bg === 'alarm' ? 'bad' : 'good'}.webp`, alt: '', loading: 'lazy' }), h('span', {}, h('small', { text: `${n + 1}번째 밤${S.done[N.id] ? ', 다녀옴' : ''}` }), h('b', { text: N.t }), h('em', { text: N.d })));
  $('page').className = 'nights'; $('page').replaceChildren(head('밤 고르기', '순서대로 보는 게 제일 쉬워. 앞에서 배운 걸 뒤에서 쓰거든.'), chnav([h('button', { type: 'button', class: 'wide', text: '결말', onclick: () => hop('ends') })]),
    ...CHS.flatMap(c => { const l = NIGHTS.map((N, n) => [N, n]).filter(([N]) => N.ch === c), d = l.filter(([N]) => S.done[N.id]).length; return [chap(c, `${CH[c].d}. ${l.length}밤${d ? ` 중에 ${d}밤 다녀옴` : ''}`), h('div', { class: 'cards' }, l.map(([N, n]) => one(N, n)))]; }),
    h('div', { class: 'chap', id: 'ends' }, h('h2', { text: '결말' })), h('div', { class: 'cgs' }, ['s', 'g', 'e'].map(k => h('figure', { class: S.ends[k] ? '' : 'no' }, h('img', { src: `art/${ENDINGS[k].cg}.webp`, alt: S.ends[k] ? `${ENDINGS[k].name}의 결말 장면` : '아직 보지 못한 장면', loading: 'lazy' }), h('figcaption', { text: S.ends[k] ? `${ENDINGS[k].name}, ${ENDINGS[k].t}` : '아직 못 본 결말' })))));
}
const LIST = Object.keys(LABS).filter(k => nx(LABS[k].n) >= 0).sort((a, b) => nx(LABS[a].n) - nx(LABS[b].n));
function labs(id) {
  $('page').className = 'labs'; if (id) { const L = LABS[id], p = h('div', { class: 'panel' }); $('page').replaceChildren(head(L.t, `${nx(L.n) + 1}번째 밤${L.x ? '의 심화' : '의'} 실험. ${L.d}`), p, h('div', { class: 'row mid' }, btn('다른 실험 고르기', () => labs(), 'pri'))); labPanel(id, p); $('page').scrollTop = 0; return; }
  $('page').replaceChildren(head('실험실', '이야기 없이 만져 보고 싶은 것만.'), chnav(), ...CHS.flatMap(c => { const l = LIST.filter(k => NIGHTS[nx(LABS[k].n)].ch === c); return l.length ? [chap(c), h('div', { class: 'cards sm' }, l.map(k => h('button', { type: 'button', class: S.labs[k] ? 'done' : '', onclick: () => labs(k) }, h('span', {}, h('small', { text: `${LABS[k].x ? '심화, ' : ''}${nx(LABS[k].n) + 1}번째 밤${S.labs[k] ? ', 해 봄' : ''}` }), h('b', { text: LABS[k].t }), h('em', { text: LABS[k].d })))))] : []; }));
  $('page').querySelectorAll('.jump button').forEach((b, i) => { if (!document.getElementById('ch' + CHS[i])) b.disabled = true; });
}
// 낱말을 이야기에 처음 나오는 차례로
const wordOrder = () => { const t = NIGHTS.map(N => JSON.stringify(N.s)), at = k => { const i = t.findIndex(x => x.includes(`[[${k}]]`) || x.includes(`|${k}]]`)); return i < 0 ? 999 : i * 1e5 + Math.min(...[`[[${k}]]`, `|${k}]]`].map(q => t[i].indexOf(q)).filter(j => j >= 0)); }; return Object.keys(WORDS).map(k => [at(k), k]).filter(x => x[0] !== 999).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
const REAL = `# qc는 실험 "진짜 기계 맛보기"의 파이썬 코드에서 만든 회로
from qiskit.transpiler import generate_preset_pass_manager
from qiskit_ibm_runtime import QiskitRuntimeService, SamplerV2

service = QiskitRuntimeService()          # IBM Quantum 계정 필요
backend = service.least_busy(operational=True, simulator=False)
pm = generate_preset_pass_manager(backend=backend, optimization_level=1)
job = SamplerV2(mode=backend).run([pm.run(qc)], shots=1024)
print(job.result()[0].data.meas.get_counts())`;
function notes() {
  $('page').className = 'notes'; const link = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener', text: t }), li = t => h('li', { html: rich(t) }), last = NIGHTS.length - 1;
  const one = (N, n) => h('article', { id: 'note-' + N.id }, h('div', {}, h('small', { text: `${n + 1}번째 밤` }), h('h2', { text: N.t }), h('p', { text: N.d }), h('div', { class: 'row' }, btn('이 밤 보기', () => begin(n)), LIST.filter(k => LABS[k].n === N.id).map(k => btn((LABS[k].x ? '심화: ' : '') + LABS[k].t, () => { go('labs'); labs(k); })))),
    h('div', {}, h('ul', {}, N.k.map(li)), N.w.length > 0 && h('p', { class: 'ws', html: '오늘의 낱말 ' + N.w.map(w => rich(`[[${w}]]`)).join(' ') }), h('details', { open: S.math }, h('summary', { text: '기호로 적으면 (안 봐도 돼)' }), h('ul', {}, N.f.map(li)), h('p', { class: 'ref', text: `더 자세히: Wong 책 ${N.ref}` }), N.id === 'code' && h('pre', { class: 'code', text: REAL }))));
  $('page').replaceChildren(head('노트', '밤마다 꼭 남길 것만 쉬운 말로. 기호는 궁금한 사람만 펼쳐 봐.'), chnav([h('button', { type: 'button', class: 'wide', text: '낱말', onclick: () => hop('notew') })]),
    ...CHS.flatMap(c => [chap(c, `${CH[c].d}. ${CH[c].ref}`), ...NIGHTS.map((N, n) => N.ch === c && one(N, n)).filter(Boolean)]),
    h('article', { id: 'notew', class: 'src' }, h('div', {}, h('h2', { text: '낱말 모음' }), h('p', { text: '이야기에 나온 순서대로.' })), h('dl', {}, wordOrder().flatMap(k => [h('dt', { text: k }), h('dd', { html: rich(WORDS[k].d) })]))),
    h('article', { class: 'src' }, h('div', {}, h('h2', { text: '출처' })), h('ul', {}, h('li', {}, '길잡이 책: Thomas G. Wong, ', link('https://www.thomaswong.net/', 'Introduction to Classical and Quantum Computing'), ' (2022, 저자가 PDF를 무료 공개). 다루는 범위만 따랐고, 대사와 비유, 문제, 실험은 새로 썼어. 이 이야기를 다 보고 나서 읽으면 딱 좋아. 고등학교 삼각함수까지만 알면 읽을 수 있게 쓴 책이야.'), h('li', {}, 'RSA 자물쇠를 여는 데 필요한 큐비트 수: ', link('https://arxiv.org/abs/2505.15917', 'Gidney 2025'), ', 2026년 추정은 ', link('https://postquantum.com/quantum-research/quantum-breakthrough-rsa-2048/', '이 정리 글'), '.'), h('li', {}, 'Qiskit에서 없어진 기능: ', link('https://quantum.cloud.ibm.com/docs/en/guides/qiskit-1.0-features', 'IBM 문서'), '.'), h('li', { text: '캐릭터와 배경 그림은 Gemini로 만든 AI 이미지이고, 인물은 모두 가상의 성인이야.' }), h('li', {}, '음악은 이 이야기에 맞춰 새로 만든 곡이고, 악기 소리는 ', link('https://github.com/mrbumpy409/GeneralUser-GS', 'GeneralUser GS'), '(S. Christian Collins)를 썼어. 단추 소리 몇 개는 ', link('https://kenney.nl/assets/interface-sounds', 'Kenney'), '의 공개(CC0) 소리야.'), h('li', {}, '이 게임은 ', link('https://creativecommons.org/licenses/by-nc-nd/4.0/deed.ko', 'CC BY-NC-ND 4.0'), ' 라이선스야. 출처를 밝히면 그대로 퍼뜨려도 되는데, 상업적으로 쓰거나 고친 버전을 퍼뜨리는 건 안 돼.'))));
}

/* 낱말 뜻 */
let from = null;
const unword = () => { $('word').hidden = true; Snd.fx('close'); from?.isConnected && from.focus({ preventScroll: true }); from = null; };
function word(k, t) {
  const w = WORDS[k], e = $('word'); if (!w) return; from = t; e.replaceChildren(h('b', { text: k }), h('p', { html: rich(w.d) }), btn('알겠어', unword, 'pri')); e.hidden = false; const on = view === 'play' && $('menu').hidden;
  e.style.bottom = on ? innerHeight - $('box').getBoundingClientRect().top + 26 * (+getComputedStyle($('box')).zoom || 1) + 'px' : ''; e.classList.toggle('mid', !on); e.querySelector('button').focus({ preventScroll: true }); Snd.fx('word');
}
document.addEventListener('click', e => {
  const t = e.target.closest?.('.term'); if (t) { e.preventDefault(); e.stopPropagation(); return word(t.dataset.w, t); }
  if (!$('word').hidden && !e.target.closest('#word')) { $('word').hidden = true; if (!e.target.closest('#ctl,#hud,#opts,#lab,#page')) { e.preventDefault(); e.stopPropagation(); } }
}, true);

/* 입력 */
$('next').onclick = e => { e.stopPropagation(); next(); }; $('prev').onclick = e => { e.stopPropagation(); prev(); }; $('box').onclick = e => { if (!e.target.closest('button,a')) next(); }; $('bg').onclick = $('ch').onclick = $('board').onclick = () => { if (!app.classList.contains('labon')) next(); }; $('mbtn').onclick = menu; $('where').onclick = () => go('nights'); $('menu').onclick = e => { if (e.target === $('menu')) shut(); };
for (const k of ['sbtn', 'tsnd']) Snd.bind($(k));
// 실험 단추 소리: 전구는 딸깍, 동전은 짤랑
document.addEventListener('click', e => { const b = e.target.closest?.('#lab .body button, .panel .body button'); if (b && !b.classList.contains('term')) Snd.fx(b.closest('.sw') ? 'switch' : /던지/.test(b.textContent) ? 'coin' : 'btn'); }, true);
addEventListener('keydown', e => { if (!$('word').hidden) { if (['Escape', ' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); unword(); } return; } if (e.key === 'Escape') { if (!$('menu').hidden) return shut(); if (view === 'play') return menu(); } if (view !== 'play' || !$('menu').hidden || e.target.closest('input,select,textarea,a,summary') || (e.target.closest('button') && !e.target.closest('#ctl') && (e.key === ' ' || e.key === 'Enter')) || e.ctrlKey || e.metaKey || e.altKey) return; if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (app.classList.contains('labon') && e.key !== 'ArrowRight') return; next(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); } else if (/^[1-4]$/.test(e.key) && !$('opts').hidden) $('opts').children[e.key - 1]?.click(); });
addEventListener('resize', () => { if (!$('board').hidden) fit($('board')); squeeze($('opts')); }); document.fonts?.ready.then(() => { if (!$('board').hidden) fit($('board')); });
const start = d => { const x = location.hash.slice(1); if (d?.play && S.on) play(); else go(['nights', 'labs', 'notes'].includes(x) ? x : 'title'); };
window.claude?.hot?.snapshot?.(() => ({ play: view === 'play' })); window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
const room = () => { if (app.classList.contains('labon')) $('lab').style.bottom = innerHeight - $('box').getBoundingClientRect().top + 28 * (+getComputedStyle($('box')).zoom || 1) + 'px'; };
new ResizeObserver(room).observe($('box')); addEventListener('resize', room);
/* 점검용 */ window.__vn = { S: () => S, set: f => { f(S); save(); }, begin, play, show, go, labs, hideCard: () => { $('card').hidden = true; $('box').hidden = false; } };
}
