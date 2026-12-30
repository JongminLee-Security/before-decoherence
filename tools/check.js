// 대본 점검: 형식, 표정, 실험, 칠판, 낱말, 다른 밤 가리키기, 소개하기 전에 튀어나온 용어
const fs = require('fs'), vm = require('vm'), D = require('path').join(__dirname, '..') + '/', c = vm.createContext({ console, matchMedia: () => ({ matches: false }), document: {}, Math, performance });
const files = fs.readFileSync(D + 'index.html', 'utf8').match(/<script src="([\w]+\.js)"/g).map(x => x.match(/"(.+)"/)[1]).filter(f => !['sound.js', 'app.js'].includes(f));
for (const f of files) vm.runInContext(fs.readFileSync(D + f, 'utf8'), c, { filename: f });
const { NIGHTS, CH, ENDINGS, WHO, WORDS, PICS, LABS } = vm.runInContext('({NIGHTS,CH,ENDINGS,WHO,WORDS,PICS,LABS})', c);
const EX = { g: ['calm', 'smile', 'talk', 'wow', 'hmm'], s: ['calm', 'joy', 'talk', 'wow', 'hmm'], e: ['calm', 'smirk', 'talk', 'wow', 'hmm'] }, err = [], warn = [], used = {}, seenLab = {}; let nq = 0, np = 0, chars = 0;
const snd = fs.readFileSync(D + 'sound.js', 'utf8'), MU = [...snd.match(/LOOP = \{([^}]+)\}/)[1].matchAll(/(\w+):/g)].map(x => x[1]), FX = [...snd.match(/FX = \{([^}]+)\}/)[1].matchAll(/(\w+): \[/g)].map(x => x[1]);
const ids = NIGHTS.map(N => N.id); if (new Set(ids).size !== ids.length) err.push('id 겹침');
const plain = t => t.replace(/\[\[(.+?)(?:\|(.+?))?\]\]/g, '$1').replace(/\{#(\w+)\}/g, '12번째 밤');
const words = (t, w, i) => { for (const m of t.matchAll(/\[\[(.+?)(?:\|(.+?))?\]\]/g)) { const k = m[2] || m[1]; if (!WORDS[k]) err.push(w + ' 낱말 없음 ' + k); else (used[k] ||= []).push(i); } for (const m of t.replace(/color\{#\w+\}/g, '').matchAll(/\{#(\w+)\}/g)) if (!ids.includes(m[1])) (process.argv.includes('-w') ? warn : err).push(`${w} 없는 밤 ${m[1]}`); };
// 소개한 뒤에만 쓸 수 있는 말: [본문에서 찾을 말, 낱말]
const TERM = [['진폭', '진폭'], ['위상', '위상'], ['행렬', '행렬'], ['벡터', '벡터'], ['복소수', '복소수'], ['블로흐', '블로흐 구'], ['유니터리', '유니터리'], ['내적', '내적'], ['텐서', '텐서곱'], ['중첩', '중첩'], ['큐비트', '큐비트'], ['얽힘', '얽힘'], ['얽힌', '얽힘'], ['측정', '잰다'], ['오라클', '오라클'], ['게이트', '게이트'], ['토폴리', '토폴리'], ['CNOT', 'CNOT'], ['간섭', '간섭'], ['광자', '광자'], ['알고리즘', '알고리즘'], ['푸리에', '푸리에 변환'], ['주기', '주기'], ['신드롬', '신드롬'], ['고유', '고유 상태'], ['얽', '얽힘'], ['XOR', 'XOR'], ['NAND', 'NAND'], ['결맞음', '결맞음'], ['가비지', '쓰레기 비트']];
const first = {};
NIGHTS.forEach((N, n) => {
  const say = (w, t, brd) => { if (typeof t !== 'string') return err.push(w + ' 글 아님'); chars += t.length; words(t, w, n); const p = plain(t); if (!brd && p.length > 138) err.push(`${w} 김(${p.length}): ${p.slice(0, 40)}`); for (const [q, k] of TERM) { const l = t.match(/\[\[(.+?)(?:\|(.+?))?\]\]/g)?.some(x => x.includes(k)); if (l) first[k] ??= w; else if (p.includes(q) && first[k] === undefined && !/^\(/.test(p)) (first['!' + q] ??= []).push(w); } };
  for (const f of ['id', 'ch', 't', 'd', 'bg', 'h', 'ref', 's', 'k', 'f', 'w']) if (!N[f]) err.push(`${N.id || n} 항목 빠짐 ${f}`); if (!CH[N.ch]) err.push(N.id + ' 장 없음'); if (!N.x && N.id !== 'demo' && N.id !== 'eve') warn.push(N.id + ' 시연회 문제 없음');
  N.w.forEach(w => WORDS[w] || err.push(N.id + ' w 없음 ' + w)); if (N.x) { if (N.x.a.length !== 3) err.push(N.id + ' x 보기'); for (const k of ['q', 'why', 'no']) if (!N.x[k]) err.push(N.id + ' x ' + k); }
  if (N.mu && !MU.includes(N.mu)) err.push(N.id + ' 곡 ' + N.mu);
  N.s.forEach((s, i) => { const at = `${N.id}.${i}`, k = s[0], last = s.at(-1);
    if (last && last.constructor === Object && !Array.isArray(last)) { if (last.mu && !MU.includes(last.mu)) err.push(at + ' 곡 ' + last.mu); const l = !last.se ? [] : Array.isArray(last.se) ? last.se.map(x => x[0]) : [last.se]; l.forEach(x => FX.includes(x) || err.push(at + ' 효과음 ' + x)); }
    if ('gse'.includes(k) && k.length === 1) { if (!EX[k].includes(s[1])) err.push(at + ' 표정 ' + s[1]); say(at, s[2]); }
    else if (k === 'n' || k === 'm') say(at, s[1]);
    else if (k === 'b') { const b = s[1]; if (b && b.p) { if (!PICS[b.p]) err.push(at + ' 그림 없음 ' + b.p); else { let o = ''; try { o = PICS[b.p](...(b.a || [])); } catch (e) { err.push(at + ' 그림 오류 ' + b.p + ' ' + e.message); } if (/undefined|NaN/.test(o)) err.push(at + ' 그림 값 이상 ' + b.p); } if (b.c) say(at, b.c, 1); } else if (b) say(at, b, 1); }
    else if (k === 'lab') { if (!LABS[s[1]]) err.push(at + ' 실험 없음 ' + s[1]); else { if (LABS[s[1]].n !== N.id) (process.argv.includes('-w') ? warn : err).push(at + ' 실험 밤 ' + s[1] + ' ' + LABS[s[1]].n); seenLab[s[1]] = 1; } if (!EX[s[2]].includes(s[3])) err.push(at + ' 표정'); say(at, s[4]); }
    else if (k === 'q') { nq++; const q = s[1]; for (const f of ['by', 'e', 'q', 'a', 'h', 'why', 'no']) if (!q[f]) err.push(at + ' 퀴즈 항목 ' + f); if (!EX[q.by].includes(q.e)) err.push(at + ' 표정'); if (q.a.length !== 3 || new Set(q.a).size !== 3) err.push(at + ' 보기 수'); [q.q, q.h, q.why, q.no, ...q.a].forEach(t => say(at, t)); if (/\[\[/.test(q.a.join())) err.push(at + ' 보기에 낱말 링크'); }
    else if (k === 'p') { np++; s[1].o.forEach(([w, t, x, r]) => { if (!EX[w].includes(x)) err.push(at + ' 표정 ' + w + x); say(at, t); say(at, r); }); say(at, s[1].q); }
    else if (!['bg', 'exam', 'end'].includes(k)) err.push(at + ' 모르는 줄 ' + k); });
  for (const t of [...N.k, ...N.f]) words(t, N.id + ' 노트', n);
});
for (const k in first) if (k[0] === '!') warn.push(`소개 전에 나온 말 "${k.slice(1)}": ${first[k].slice(0, 4).join(', ')}`);
for (const k in ENDINGS) ENDINGS[k].s.forEach((s, i) => { if ('gse'.includes(s[0]) && s[0].length === 1 && !EX[s[0]].includes(s[1])) err.push('결말 ' + k + i + ' 표정 ' + s[1]); });
for (const k in WORDS) { if (!used[k]) warn.push('안 쓰인 낱말 ' + k); words(WORDS[k].d, '낱말 ' + k, 0); }
for (const k in LABS) if (!seenLab[k]) warn.push('안 나온 실험 ' + k + ' (' + LABS[k].n + ')');
const by = {}; NIGHTS.forEach(N => { by[N.ch] = (by[N.ch] || 0) + 1; });
console.log(NIGHTS.length + '밤', JSON.stringify(by), NIGHTS.reduce((a, N) => a + N.s.length, 0) + '줄', Math.round(chars / 1000) + '천 자', '퀴즈 ' + nq, '선택 ' + np, '실험 ' + Object.keys(LABS).length, '낱말 ' + Object.keys(WORDS).length);
console.log(err.length ? '오류 ' + err.length + '\n' + err.slice(0, 40).join('\n') : '오류 없음'); if (warn.length) console.log('주의 ' + warn.length + '\n' + warn.slice(0, 40).join('\n'));
