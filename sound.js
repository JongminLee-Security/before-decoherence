// 소리: 장면 음악, 배경 소리, 효과음. snd/ 안의 mp3를 필요할 때만 받는다
// 곡마다 앞뒤를 조금씩 겹쳐 둬서, HEAD 지점부터 한 바퀴 길이(LOOP)만큼 돌리면 이음매 없이 이어진다
// 브라우저 규칙 때문에 첫 클릭이나 키를 누른 뒤에야 소리가 난다
const Snd = (() => {
  const LOOP = { title: 45.714286, ending: 51.891882, comic: 36.923084, lab: 49.230771, daily: 48.0, roof: 40.851066, wonder: 34.285714, eve: 35.555556, puzzle: 36.923084, alarm: 27.826077, demo: 45.0, pump: 2.48, sea: 14.0 }, HEAD = .1;
  const FX = { tap: [0.25, 0.063], open: [0.3834, 0.228], close: [0.6812, 0.227], pick: [0.9783, 0.204], word: [1.2526, 0.092], btn: [1.4149, 0.118], switch: [1.6028, 0.124], goal: [1.7971, 0.526], ok: [2.3934, 1.82], no: [4.2834, 1.007], hint: [5.36, 1.455], like: [6.8851, 1.648], win: [8.6027, 2.22], night: [10.8927, 2.682], sting: [13.6446, 2.05], freeze: [15.7644, 2.16], clap: [17.9942, 4.763], clock: [22.8276, 0.243], elev: [23.1406, 2.124], buzz: [25.3342, 1.064], cash: [26.4678, 1.52], heels: [28.0578, 2.056], door: [30.1839, 1.165], vend: [31.4185, 1.616], coin: [33.1043, 1.24], chalk: [34.4145, 0.801], page: [35.2852, 0.32], siren: [35.675, 4.309], pumpstop: [40.0539, 3.394], pumpback: [43.5181, 2.269] }, SYNC = 0.1; // 효과음 파일 안의 [시작, 길이]
  const AMP = { sea: .55 }, amp = n => n === 'pump' ? want.mu ? .45 : 1.4 : AMP[n] || 1, // 칙, 칙 소리는 음악이 멎으면 크게 들린다
    DIP = { sting: .25, win: .4, clap: .55, night: .5, siren: .6 }, KEY = 'before-decoherence-sound';
  let st = { on: true, mu: 65, fx: 80 }; try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
  let c = null, bus, meter, shift = 0; const bytes = {}, got = {}, buf = new Map(), want = { mu: null, amb: null }, cur = { mu: null, amb: null }, left = {}, subs = [];
  const raw = n => bytes[n] ||= fetch(`snd/${n}.mp3`).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).catch(() => { delete bytes[n]; return null; });
  const load = n => got[n] ||= raw(n).then(a => a && new Promise((ok, no) => { c.decodeAudioData(a.slice(0), ok, no); })).then(b => { if (!b) throw Error(n); buf.set(n, b); if (n === 'fx') sync(b); tidy(); return b; }).catch(() => { delete got[n]; return null; });
  // 풀어 놓은 곡은 자리를 많이 차지해서 세 곡만 들고 있는다
  function tidy() { const ks = [...buf.keys()].filter(k => LOOP[k] > 20); while (ks.length > 3) { const k = ks.shift(); if (k !== want.mu && k !== cur.mu?.n) { buf.delete(k); delete got[k]; } } }
  // mp3는 브라우저마다 앞에 붙는 빈 시간이 달라서, 맨 앞의 짧은 신호로 맞춘다
  function sync(b) { const d = b.getChannelData(0), m = Math.floor(.24 * b.sampleRate); let i = 0; while (i < m && Math.abs(d[i]) < .4) i++; shift = i < m ? i / b.sampleRate - SYNC : 0; }
  const loud = v => (v / 100) ** 1.5;
  function vols() { if (!c) return; const t = c.currentTime; bus.mu.gain.setTargetAtTime(loud(st.mu) * 1.35, t, .05); bus.amb.gain.setTargetAtTime(loud(st.fx), t, .05); bus.fx.gain.setTargetAtTime(loud(st.fx) * 1.15, t, .03); }
  function wake() {
    if (!st.on) return;
    if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { c = new A(); } catch { return; } const g = () => c.createGain(); bus = { mu: g(), amb: g(), fx: g(), dip: g() }; meter = c.createAnalyser(); meter.fftSize = 2048; bus.mu.connect(bus.dip); for (const k of ['dip', 'amb', 'fx']) bus[k].connect(meter); meter.connect(c.destination); bus.mu.gain.value = bus.amb.gain.value = bus.fx.gain.value = 0; vols(); load('fx'); apply('mu'); apply('amb'); }
    if (c.state !== 'running' && !document.hidden) c.resume().catch(() => {});
  }
  async function apply(ch, cut) {
    if (!c) return; const n = want[ch], o = cur[ch]; if (o?.n === n) return;
    if (o) { cur[ch] = null; const t = c.currentTime, v = o.g.gain.value; if (n === 'puzzle') left[o.n] = (t - o.t) % LOOP[o.n]; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(v, t); o.g.gain.setTargetAtTime(0, t, cut ? .04 : .3); o.s.stop(t + (cut ? .3 : 2)); }
    if (!n) return; const b = await load(n); if (!b || want[ch] !== n || cur[ch]) return;
    const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime, p = left[n] || 0; delete left[n]; s.buffer = b; s.loop = true; s.loopStart = HEAD; s.loopEnd = HEAD + LOOP[n]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp(n), t + (o ? .9 : .4)); s.connect(g); g.connect(bus[ch]); s.start(t, HEAD + p); cur[ch] = { n, s, g, t: t - p };
  }
  const music = (n = null, cut) => { if (want.mu === n && (!n || !c || cur.mu)) return; want.mu = n; apply('mu', cut ?? !n); if (cur.amb) cur.amb.g.gain.setTargetAtTime(amp(cur.amb.n), c.currentTime, .4); };
  const amb = (n = null) => { if (want.amb === n) return; want.amb = n; apply('amb'); };
  function fx(n = 'tap', at = 0) {
    const b = buf.get('fx'), e = FX[n]; if (!st.on || !c || !b || !e) return; const s = c.createBufferSource(), t = c.currentTime + at; s.buffer = b; s.connect(bus.fx); s.start(t, Math.max(0, e[0] + shift - .004), e[1]);
    if (DIP[n]) { bus.dip.gain.setTargetAtTime(DIP[n], t, .05); bus.dip.gain.setTargetAtTime(1, t + e[1] * .6, .4); }
  }
  // 실험에서 음을 직접 만들 때. 음 높이(Hz) 목록을 한꺼번에 부드럽게 울린다
  function tone(fs, sec = 1.2) { if (!st.on || !c || !bus) return false; const t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2 / Math.sqrt(fs.length), t + .03); g.gain.setTargetAtTime(0, t + sec * .55, sec * .16); g.connect(bus.fx); for (const f of fs) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + sec + .5); } return true; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} subs.forEach(f => f()); };
  function toggle(v = !st.on) { st.on = v; if (v) wake(); else c?.suspend(); keep(); }
  function vol(k, v) { st[k] = +v; if (!st.on && v > 0) toggle(true); vols(); keep(); }
  const icon = on => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.5v-13L7.4 9.5z" fill="currentColor"/>${on ? '<path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.4 6.6a7.8 7.8 0 0 1 0 10.8"/>' : '<path d="M16 9.6l5 4.8M21 9.6l-5 4.8"/>'}</svg>`;
  function bind(b) { const f = () => { b.innerHTML = icon(st.on); b.title = st.on ? '소리 끄기' : '소리 켜기'; b.setAttribute('aria-label', b.title); }; subs.push(f); f(); b.onclick = e => { e.stopPropagation(); toggle(); fx('open'); }; }
  for (const e of ['mousedown', 'touchend', 'pointerup', 'keydown', 'click']) addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : st.on && c.resume(); });
  addEventListener('load', () => { if (st.on) setTimeout(() => { raw('fx'); raw(want.mu || 'title'); }, 600); });
  return { music, amb, fx, tone, bind, toggle, vol, get: k => st[k], now: () => want.mu, names: { LOOP, FX },
    /* 점검용 */ peek: () => { let r = 0, p = 0; if (meter) { const d = new Float32Array(2048); meter.getFloatTimeDomainData(d); for (const x of d) { r += x * x; p = Math.max(p, Math.abs(x)); } r = Math.sqrt(r / 2048); } return { on: st.on, state: c?.state || null, mu: cur.mu?.n || null, amb: cur.amb?.n || null, want: { ...want }, rms: +r.toFixed(4), peak: +p.toFixed(3), shift: +shift.toFixed(4), held: [...buf.keys()] }; } };
})();
