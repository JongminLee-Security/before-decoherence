// 대본 점검: 형식, 표정, 실험, 칠판, 낱말, 설명 없이 나온 말
const fs = require('fs'), vm = require('vm'), D = require('path').join(__dirname, '..') + '/', c = vm.createContext({ console, matchMedia: () => ({ matches: false }), document: {}, Math, performance });
for (const f of ['sim', 'words', 'pics', 'story1', 'story2', 'labs1', 'labs2']) vm.runInContext(fs.readFileSync(D + f + '.js', 'utf8'), c, { filename: f });
const { NIGHTS, ENDINGS, WHO, WORDS, PICS, LABS } = vm.runInContext('({NIGHTS,ENDINGS,WHO,WORDS,PICS,LABS})', c);
const EX = { g: ['calm', 'smile', 'talk', 'wow', 'hmm'], s: ['calm', 'joy', 'talk', 'wow', 'hmm'], e: ['calm', 'smirk', 'talk', 'wow', 'hmm'] }, err = [], used = {}, seenLab = {}; let nq = 0, np = 0;
const words = (t, w) => { for (const m of t.matchAll(/\[\[(.+?)(?:\|(.+?))?\]\]/g)) { const k = m[2] || m[1]; if (!WORDS[k]) err.push(w + ' 낱말 없음 ' + k); else (used[k] ||= []).push(w); } };
const plain = t => t.replace(/\[\[(.+?)(?:\|(.+?))?\]\]/g, '$1');
// 본문에 나오면 안 되는 말
const BAN = /진폭|위상|행렬|벡터|복소수|신드롬|블로흐|유니터리|보편 게이트|이진수|켓|벨 상태|축으로|디코히|고유|코사인|로그|지수|함수|mod|\$/;
NIGHTS.forEach((N, n) => {
  const say = (w, t) => { words(t, `${n + 1}밤`); if (BAN.test(t)) err.push(`${w} 어려운 말: ${t.match(BAN)[0]} ← ${t.slice(0, 50)}`); if (plain(t).length > 135) err.push(`${w} 김(${plain(t).length}): ${plain(t).slice(0, 40)}`); };
  if (!N.t || !N.d || !N.bg || !N.h || !N.ref || !N.k || !N.f || !N.w) err.push(n + ' 항목 빠짐'); N.w.forEach(w => WORDS[w] || err.push(n + 1 + ' w 없음 ' + w));
  N.s.forEach((s, i) => { const at = `${n + 1}.${i}`, k = s[0];
    if ('gse'.includes(k) && k.length === 1) { if (!EX[k].includes(s[1])) err.push(at + ' 표정 ' + s[1]); say(at, s[2]); }
    else if (k === 'n' || k === 'm') say(at, s[1]);
    else if (k === 'b') { const b = s[1]; if (b && b.p) { if (!PICS[b.p]) err.push(at + ' 그림 없음 ' + b.p); else { const o = PICS[b.p](...(b.a || [])); if (/undefined|NaN/.test(o)) err.push(at + ' 그림 값 이상 ' + b.p); } if (b.c) say(at, b.c); } else if (b) say(at, b); }
    else if (k === 'lab') { if (!LABS[s[1]]) err.push(at + ' 실험 없음 ' + s[1]); else { if (LABS[s[1]].n !== n + 1) err.push(at + ' 실험 밤 번호 ' + s[1]); seenLab[s[1]] = 1; } if (!EX[s[2]].includes(s[3])) err.push(at + ' 표정'); say(at, s[4]); }
    else if (k === 'q') { nq++; const q = s[1]; for (const f of ['by', 'e', 'q', 'a', 'h', 'why', 'no']) if (!q[f]) err.push(at + ' 퀴즈 항목 ' + f); if (!EX[q.by].includes(q.e)) err.push(at + ' 표정'); if (q.a.length !== 3) err.push(at + ' 보기 수'); [q.q, q.h, q.why, q.no, ...q.a].forEach(t => say(at, t)); if (/\[\[/.test(q.a.join())) err.push(at + ' 보기에 낱말 링크'); }
    else if (k === 'p') { np++; s[1].o.forEach(([w, t, x, r]) => { if (!EX[w].includes(x)) err.push(at + ' 표정 ' + w + x); say(at, t); say(at, r); }); say(at, s[1].q); }
    else if (!['bg', 'exam', 'end'].includes(k)) err.push(at + ' 모르는 줄 ' + k); });
});
for (const k in ENDINGS) ENDINGS[k].s.forEach((s, i) => { if ('gse'.includes(s[0]) && s[0].length === 1 && !EX[s[0]].includes(s[1])) err.push('결말 ' + k + i + ' 표정 ' + s[1]); });
for (const k in WORDS) { if (!used[k]) err.push('안 쓰인 낱말 ' + k); else if (used[k][0] !== WORDS[k].n + '밤') err.push(`낱말 ${k}: 처음 ${used[k][0]}, 표기 ${WORDS[k].n}밤`); }
for (const k in LABS) if (!seenLab[k] && !LABS[k].x) err.push('안 나온 실험 ' + k);
console.log(NIGHTS.length + '밤', NIGHTS.reduce((a, N) => a + N.s.length, 0) + '줄', '퀴즈 ' + nq, '선택 ' + np, '실험 ' + Object.keys(LABS).length + ' (심화 ' + Object.values(LABS).filter(l => l.x).length + ')', '낱말 ' + Object.keys(WORDS).length);
console.log(err.length ? err.join('\n') : '문제 없음');
