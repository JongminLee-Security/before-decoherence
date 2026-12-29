# 효과음: 공개(CC0) 버튼 소리 + 악기로 만든 짧은 가락 + 직접 합성한 소리. 한 파일로 이어 붙인다
from mus import *
import glob
G = np.random.default_rng(9)
T = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lpf(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hpf(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def nz(d): return G.standard_normal(int(d * SR))
def ad(d, a, k): t = T(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / k)
def put(L, *it):
    o = np.zeros(int(L * SR))
    for t, x in it: i = int(t * SR); m = min(len(x), len(o) - i); o[i:i + m] += x[:m]
    return o
def S(*xs): return put(max(map(len, xs)) / SR + 1e-5, *[(0, x) for x in xs])
def ring(d, fs, ks, am): t = T(d); return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / k) for i, (f, k, a) in enumerate(zip(fs, ks, am)))
IR = {}
def room(x, rt=.7, w=.25, tail=.6):
    if rt not in IR: IR[rt] = reverb(rt, .008, 6)[:, 0]
    x = np.concatenate([x, np.zeros(int(tail * SR))]); return x + w * fftconvolve(hpf(x, 200), IR[rt])[:len(x)]
def ken(n):
    p = glob.glob(f'{ROOT}/src/kenney*/addons/**/{n}.wav', recursive=True)[0]; r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; x = np.frombuffer(r, '<f4').astype(float); e = np.nonzero(np.abs(x) > np.abs(x).max() * .01)[0]; return x[e[0]:e[-1] + 1]
def gm(name, dur, *ps):
    d = f'{ROOT}/tmp/fx_{name}'; os.makedirs(d, exist_ok=True); js = dict(dur=dur, parts=[dict(name=f'p{i}', prog=p[0], bank=p[1] if len(p) > 3 else 0, drum=(p[1] if len(p) > 3 else 0) == 128, cc=[], ev=[[t, l, pit(k) if isinstance(k, str) else k, v] for t, l, k, v in p[-2]]) for i, p in enumerate(ps)])
    json.dump(js, open(d + '/s.json', 'w')); r = subprocess.run(['node', 'render.js', d + '/s.json', d], cwd=ROOT, capture_output=True, text=True); assert r.returncode == 0, r.stderr[-500:]
    o = 0
    for i, p in enumerate(ps): x = np.fromfile(f'{d}/p{i}.f32', '<f4').reshape(-1, 2).mean(1).astype(float); o = o + x / (np.abs(x).max() + 1e-9) * 10 ** (p[-1] / 20)
    return o
F = {}
# 버튼
F['tap'] = (ken('select_001'), -17); F['open'] = (ken('maximize_008'), -13); F['close'] = (ken('minimize_008'), -14); F['pick'] = (ken('select_005'), -12); F['word'] = (ken('pluck_001'), -13); F['btn'] = (ken('toggle_001'), -17); F['switch'] = (put(.16, (0, ken('switch2')), (.004, .5 * ring(.1, [310, 640], [.02, .012], [1, .5]))), -12); F['goal'] = (ken('confirmation_002'), -11)
# 딩동댕과 땡
F['ok'] = (room(gm('ok', 1.5, (9, [(0, .4, 'C6', 105), (.11, .4, 'E6', 105), (.22, 1.1, 'G6', 118)], 0), (11, [(0, .4, 'C5', 96), (.11, .4, 'E5', 96), (.22, 1.1, 'G5', 104)], -3)), .9, .3, .3), -7)
F['no'] = (room(gm('no', .8, (13, [(0, .5, 'E4', 112)], 0), (12, [(0, .4, 'E3', 105)], -5)), .5, .2, .2), -9)
F['hint'] = (room(gm('hint', 1.0, (8, [(0, .2, 'E6', 88), (.09, .8, 'B6', 100)], 0), (9, [(.09, .7, 'E7', 70)], -8)), 1.1, .4, .5), -11)
F['like'] = (room(gm('like', 1.2, (8, [(i * .045, .6, k, 78 + i * 6) for i, k in enumerate(['D6', 'E6', 'F#6', 'A6', 'B6', 'D7'])], 0), (46, [(i * .045, .8, k, 80) for i, k in enumerate(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6'])], -5)), 1.3, .45, .6), -10)
F['win'] = (room(gm('win', 1.7, (61, [(0, .1, k, 104) for k in ('G4', 'B4', 'D5')] + [(.15, .1, k, 100) for k in ('G4', 'B4', 'D5')] + [(.3, .9, k, 116) for k in ('G4', 'C5', 'E5')], 0), (9, [(.3, .3, 'C6', 100), (.4, .3, 'E6', 100), (.5, .3, 'G6', 104), (.6, .9, 'C7', 112)], -5), (0, 128, [(.3, .5, 49, 70), (0, .1, 38, 70), (.15, .1, 38, 76), (.3, .1, 36, 100)], -8)), 1.0, .28, .5), -8)
F['night'] = (room(gm('night', 2.2, (46, [(i * .042, 1.4, k, 58 + i * 3) for i, k in enumerate(['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6'])], 0), (9, [(.62, 1.4, 'D7', 88)], -8), (48, [(.1, 1.6, k, 60) for k in ('D4', 'A4', 'F#5')], -13)), 1.8, .4, .7), -11)
F['sting'] = (room(gm('sting', 1.6, (47, [(0, .5, 'C2', 120), (.16, 1.2, 'C2', 127)], 0), (0, [(.16, 1.2, k, 118) for k in ('C1', 'C2', 'F#2')], -4), (55, [(.16, .4, 'C4', 112)], -9)), 1.3, .3, .5), -7)
F['freeze'] = (room(gm('freeze', 1.8, (112, [(0, 1.6, 'E6', 92)], -2), (98, [(0, 1.5, 'E6', 80)], -5), (0, 128, [(0, .5, 81, 96)], -4)), 2.0, .6, .9), -12)
F['clap'] = ((lambda x: x * np.minimum(1, T(5)[:len(x)] / .5) * np.clip((4.9 - T(5)[:len(x)]) / 2.2, 0, 1))(room(gm('clap', 4.4, (126, [(0, 4.3, 'C4', 112), (.2, 4.1, 'E4', 96), (.4, 3.9, 'A3', 96)], 0)), .8, .2, .5)), -10)
F['clock'] = (room(gm('clock', .5, (115, [(0, .1, 'C6', 90)], 0)), .4, .2, .1), -14)
# 문, 폰, 발소리
F['elev'] = (room(put(2.6, (0, ring(1.3, [1046, 2093, 3140], [.42, .2, .08], [1, .28, .1])), (.55, .33 * bp(nz(1.25), 180, 900) * np.sin(np.pi * np.clip(T(1.25) / 1.25, 0, 1)) ** .6), (1.72, .5 * lpf(nz(.25), 240) * ad(.25, .002, .05) * 6)), .8, .22, .4), -9)
bz = lambda d: (np.sign(np.sin(2 * np.pi * 168 * T(d))) * .5 + np.sin(2 * np.pi * 84 * T(d))) * (.75 + .25 * np.sin(2 * np.pi * 27 * T(d))) * np.clip(T(d) / .02, 0, 1) * np.clip((d - T(d)) / .04, 0, 1)
F['buzz'] = (hpf(lpf(put(1.15, (0, bz(.42)), (.62, bz(.42))), 1500), 90) + .06 * put(1.15, (0, hpf(nz(.42), 1800) * np.abs(np.sin(2 * np.pi * 84 * T(.42)))), (.62, hpf(nz(.42), 1800) * np.abs(np.sin(2 * np.pi * 84 * T(.42))))), -11)
F['cash'] = (room(put(1.2, (0, gm('cash', 1.1, (9, [(0, .2, 'A6', 100), (.085, .9, 'E7', 112)], 0), (11, [(0, .2, 'A5', 80), (.085, .8, 'E6', 90)], -7))), (.17, .16 * ring(.5, [5230, 6870, 8410], [.16, .1, .07], [1, .8, .5]))), .7, .2, .3), -10)
hl = lambda: S(.9 * bp(nz(.03), 1500, 5200) * ad(.03, .0004, .005), ring(.16, [410, 830, 1370], [.03, .018, .01], [.5, .35, .25]))
F['heels'] = (room(put(2.3, *[(i * .47, hl() * g) for i, g in enumerate([.35, .5, .72, 1.0])], (1.41 + .13, hl() * .5)), .9, .4, .6), -9)
F['door'] = (room(put(1.3, (0, .5 * bp(nz(.05), 1800, 5000) * ad(.05, .0005, .01)), (.07, .4 * bp(nz(.05), 1200, 3600) * ad(.05, .0005, .012)), (.42, 5 * lpf(nz(.35), 170) * ad(.35, .002, .08)), (.42, .25 * ring(.5, [212, 347, 521], [.16, .1, .07], [1, .6, .4]))), 1.0, .35, .6), -8)
cn = lambda: S(4 * lpf(nz(.18), 210) * ad(.18, .001, .04), ring(.3, [430, 790, 1510, 2630], [.06, .045, .03, .02], [.7, .6, .35, .2]), .3 * bp(nz(.12), 900, 3500) * ad(.12, .001, .03))
F['vend'] = (room(put(1.9, (0, .5 * hl()), (.35, cn()), (.52, .45 * cn()), (1.1, .9 * cn()), (1.24, .4 * cn())), .6, .22, .4), -8)
ping = lambda g=1: g * ring(.9, [3120, 4710, 7230, 9150], [.3, .2, .12, .07], [1, .7, .45, .3])
F['coin'] = (room(put(1.2, (0, ping(.8) * (.7 + .3 * np.sin(2 * np.pi * 26 * T(.9)))), (.5, ping(1)[:int(.5 * SR)]), (.6, ping(.55)[:int(.5 * SR)]), (.67, ping(.35)[:int(.5 * SR)])), .5, .15, .2), -13)
F['chalk'] = (room(put(.95, *[(t, g * bp(nz(d), 1900, 6800) * (.55 + .45 * np.abs(np.sin(2 * np.pi * 47 * T(d) + i))) * np.clip(T(d) / .012, 0, 1) * np.clip((d - T(d)) / .03, 0, 1) * .5) for i, (t, d, g) in enumerate([(0, .15, .9), (.22, .1, .7), (.38, .24, 1)])], (.0, .5 * hl()), (.38, .4 * hl())), .4, .16, .2), -16)
F['page'] = (put(.34, (0, bp(nz(.3), 900, 7500) * np.sin(np.pi * T(.3) / .3) ** 1.6 * (.6 + .4 * np.sin(2 * np.pi * 21 * T(.3)))), (.22, .5 * bp(nz(.08), 1500, 6000) * ad(.08, .001, .018))), -15)
# 비상벨과 칙, 칙
sr = lambda d, f: lpf(np.sign(np.sin(2 * np.pi * f * T(d))), 2300) * np.clip(T(d) / .01, 0, 1) * np.clip((d - T(d)) / .02, 0, 1)
F['siren'] = (room(put(3.9, *[(i * .62 + j * .31, sr(.3, [784, 622][j]) * [1, 1, .9, .7, .5, .3][i]) for i in range(6) for j in (0, 1)]), 1.1, .3, .7), -13)
def chug(g=1, d=.5, dull=1): return g * (.8 * bp(nz(d), 2300 * dull, 7800 * dull) * ad(d, .012, .085) + .5 * bp(nz(d), 700, 2100) * ad(d, .02, .06) + 1.1 * ring(d, [92, 138], [.05, .035], [1, .5]))
F['pumpstop'] = (room(put(3.4, (0, chug()), (.62, chug(.95)), (1.4, chug(.7, .5, .8)), (2.35, .55 * bp(nz(.9), 1100, 4200) * ad(.9, .03, .3))), .9, .25, .5), -12)
F['pumpback'] = (room(put(2.4, (.05, chug(.8, .5, .85)), (1.15, chug(1)), (1.77, chug(1))), .9, .25, .5), -10)
AIM = dict(tap=-31, open=-25, close=-26, pick=-22, word=-25, btn=-29, switch=-24, goal=-19, ok=-15, no=-16, hint=-19, like=-17, win=-14, night=-19, sting=-13, freeze=-18, clap=-18, clock=-25, elev=-18, buzz=-18, cash=-17, heels=-19, door=-17, vend=-17, coin=-20, chalk=-25, page=-25, siren=-20, pumpstop=-20, pumpback=-18)
def mom(x): y = kfilter(np.concatenate([x, np.zeros(SR // 5)])); c = np.cumsum(np.concatenate([[0], y ** 2])); h = SR // 10; return -.691 + 10 * np.log10(((c[h:] - c[:-h]) / h).max() + 1e-12)
def level(x, aim):
    for _ in range(5): x = x * 10 ** ((aim - mom(x)) / 20); x = np.where(np.abs(x) > .5, np.sign(x) * (.5 + .3 * np.tanh((np.abs(x) - .5) / .3)), x)
    return x
if __name__ == '__main__':
    SYNC = .1; gap = .09; pos = SYNC + .15; pieces = []; table = {}
    for k, (x, pk) in F.items():
        x = x - x.mean(); f = int(.004 * SR); e = np.nonzero(np.abs(x) > np.abs(x).max() * .004)[0]; x = x[:e[-1] + 1].copy(); x[-f:] *= np.linspace(1, 0, f); x = level(x, AIM[k])
        table[k] = [round(pos, 4), round(len(x) / SR + .02, 3)]; pieces.append((pos, x)); pos += len(x) / SR + gap; print(f'{k:9} {len(x) / SR:5.2f}s peak {20 * np.log10(np.abs(x).max()):.1f}dB 크기 {mom(x):.1f}')
    y = np.zeros(int((pos + .2) * SR)); s0 = int(SYNC * SR); y[s0:s0 + 40] = .9 * np.sin(np.pi * np.arange(40) / 40)
    for t, x in pieces: i = int(round(t * SR)); y[i:i + len(x)] += x
    write(y, f'{ROOT}/out/fx.mp3', 112); json.dump(dict(sync=SYNC, at=table), open(ROOT + '/out/fx.json', 'w')); np.save(ROOT + '/tmp/fx.npy', y.astype('f4'))
    # 배경 소리: 칙, 칙(냉각기)과 바다
    L = 1.24 * 2; a = put(L + 1, (0.02, chug(1)), (.64, chug(.82, .5, .92)), (1.26, chug(.97)), (1.88, chug(.85, .5, .95))); a = room(a, 1.0, .35, .5); n = int(round(L * SR)); z = a[:n].copy(); z[:len(a) - n] += a[n:]; hum = .05 * lpf(G.standard_normal(n), 160) * 3; X = int(.05 * SR); hum[:X] = hum[:X] * np.linspace(0, 1, X) + hum[-X:][::-1] * np.linspace(1, 0, X); z = z + hum; z *= .3 / np.abs(z).max(); m = int(.15 * SR); write(np.concatenate([z[-m:], z, z[:m]]), ROOT + '/out/pump.mp3', 64)
    D = 14.; n = int(D * SR); f = np.fft.rfftfreq(n, 1 / SR); w = np.fft.irfft(np.fft.rfft(G.standard_normal(n)) * np.where(f > 40, 1 / np.maximum(f, 40) ** .55, 0), n); t = np.arange(n) / SR; sw = .35 + .65 * (.5 + .5 * np.sin(2 * np.pi * t / 7 - 1)) ** 2 + .2 * np.sin(2 * np.pi * 3 * t / 14); hi = np.fft.irfft(np.fft.rfft(w) * (f / 1500) ** 2 / (1 + (f / 1500) ** 2) / (1 + (f / 6500) ** 4), n) * (.5 + .5 * np.sin(2 * np.pi * t / 7 - .4)) ** 4; z = w * sw + 1.6 * hi; z *= .32 / np.abs(z).max(); write(np.concatenate([z[-m:], z, z[:m]]), ROOT + '/out/sea.mp3', 64)
    j = json.load(open(ROOT + '/out/loops.json')); j['pump'] = L; j['sea'] = D; json.dump(j, open(ROOT + '/out/loops.json', 'w')); print('전체', round(pos, 1), 's'); print(json.dumps(table))
