// 악보(JSON)를 악기 소리로 바꾼다. node render.js 악보.json 출력폴더
const fs = require('fs'), path = require('path');
const lib = require('js-synthesizer/libfluidsynth'), J = require('js-synthesizer');
(async () => {
  const mod = lib.default || lib; J.Synthesizer.initializeWithFluidSynthModule(mod); await J.Synthesizer.waitForWasmInitialized?.();
  const SR = 44100, syn = new J.Synthesizer(); syn.init(SR, { gain: .5, polyphony: 400, reverbActive: false, chorusActive: false });
  const sf = await syn.loadSFont(fs.readFileSync(process.argv[4] || path.join(__dirname, 'src/GeneralUser-GS/GeneralUser-GS.sf2')).buffer);
  try { syn.setInterpolation(7); } catch {}
  const song = JSON.parse(fs.readFileSync(process.argv[2])), out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
  for (const p of song.parts) {
    const ch = p.drum ? 9 : 0; syn.midiSystemReset(); syn.midiProgramSelect(ch, sf, p.bank || 0, p.prog || 0); syn.midiControl(ch, 7, 110); syn.midiControl(ch, 10, 64); for (const [c, v] of p.cc || []) syn.midiControl(ch, c, v);
    const ev = []; for (const [t, d, k, v] of p.ev) { ev.push([Math.round(t * SR), 1, k, v]); ev.push([Math.round((t + d) * SR), 0, k, 0]); } ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const N = Math.round(song.dur * SR), L = new Float32Array(N), R = new Float32Array(N); let pos = 0;
    const run = to => { while (pos < to) { const n = Math.min(4096, to - pos), l = new Float32Array(n), r = new Float32Array(n); syn.render([l, r]); L.set(l, pos); R.set(r, pos); pos += n; } };
    for (const [s, on, k, v] of ev) { if (s >= N) break; run(s); on ? syn.midiNoteOn(ch, k, v) : syn.midiNoteOff(ch, k); }
    run(N); syn.midiAllSoundsOff(ch); const z = [new Float32Array(8192), new Float32Array(8192)]; for (let i = 0; i < 4; i++) syn.render(z);
    const x = new Float32Array(2 * N); for (let i = 0; i < N; i++) { x[2 * i] = L[i]; x[2 * i + 1] = R[i]; } fs.writeFileSync(path.join(out, p.name + '.f32'), Buffer.from(x.buffer));
  }
})().catch(e => { console.error(e); process.exit(1); });
