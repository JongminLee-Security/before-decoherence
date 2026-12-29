# 작곡 도구: 짧은 글로 적은 악보 -> 음표 목록 -> (render.js) -> 섞기, 울림, 이음매 없는 반복 -> mp3
import re, json, math, random, itertools, os, subprocess
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt, sosfiltfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 44100; ROOT = os.path.dirname(os.path.abspath(__file__))
_N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}; NM = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
def pit(n): m = re.match(r'^([A-G])([#b]*)(-?\d)$', n); return _N[m[1]] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)
def pc(n): return (pit(n + '4')) % 12
Q = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], 'm7b5': [0, 3, 6, 10], 'sus4': [0, 5, 7], '7sus4': [0, 5, 7, 10], '9': [0, 4, 7, 10, 14], 'maj9': [0, 4, 7, 11, 14],
     'm9': [0, 3, 7, 10, 14], '13': [0, 4, 7, 10, 14, 21], 'add9': [0, 4, 7, 14], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], '7b9': [0, 4, 7, 10, 13], '7#5': [0, 4, 8, 10], '9sus4': [0, 5, 7, 10, 14], 'dim7': [0, 3, 6, 9], 'madd9': [0, 3, 7, 14]}
def chord(t): a, _, b = t.partition('/'); m = re.match(r'^([A-G][#b]?)(.*)$', a); r = pc(m[1]); return dict(r=r, iv=Q[m[2]], b=pc(b) if b else r, t=t)
def prog(text, beats=4):
    out, b = [], 0
    for bar in [x.strip() for x in text.strip().strip('|').split('|')]:
        it = bar.split(); ds = [float(x.split(':')[1]) if ':' in x else beats / len(it) for x in it]; assert abs(sum(ds) - beats) < 1e-6, bar
        for x, d in zip(it, ds): out.append((b, d, chord(x.split(':')[0]))); b += d
    return out
def low(p, lo): return lo + (p - lo) % 12
def voicing(ch, lo, hi, nv, prev, noroot=False):
    iv = ch['iv']; order = [1, 3, 4, 2, 0, 5] if len(iv) >= 5 else [1, 3, 2, 0] if len(iv) == 4 else [1, 2, 0]
    order = [i for i in order if i < len(iv) and not (noroot and i == 0)][:nv]; pcs = [(ch['r'] + iv[i]) % 12 for i in order]
    best, bc = None, 1e9; mid = (lo + hi) / 2
    for c in itertools.product(*[[k for k in range(lo, hi + 1) if k % 12 == q] for q in pcs]):
        c = sorted(set(c))
        if len(c) < len(pcs): continue
        g = [y - x for x, y in zip(c, c[1:])]; cost = .5 * abs(sum(c) / len(c) - mid) + sum(5 for x in g if x < 2) + sum(1.5 for x in g if x == 2 and c[0] < 60) + max(0, c[-1] - c[0] - 16)
        if prev: cost += .8 * sum(min(abs(x - y) for y in prev) for x in c) + .5 * abs(c[-1] - prev[-1])
        if cost < bc: best, bc = c, cost
    return best
class Song:
    def __init__(s, name, bpm, bars, beats=4, swing=.5, unit=1, seed=3, lufs=-19): s.__dict__.update(name=name, bpm=bpm, bars=bars, beats=beats, swing=swing, unit=unit, rng=random.Random(seed), parts={}, lufs=lufs, warn=[]); s.L = bars * beats * 60 / bpm
    def part(s, n, prg, bank=0, pan=0, db=0, rev=.25, hp=70, lp=None, drum=False, hum=.006, cc=None): s.parts[n] = dict(name=n, prog=prg, bank=128 if drum else bank, pan=pan, db=db, rev=rev, hp=hp, lp=lp, drum=drum, hum=hum, cc=cc or [], ev=[]); return n
    def put(s, n, b, d, k, v, t=0): s.parts[n]['ev'].append([b, d, int(k), max(1, min(127, int(round(v)))), t])
    def mel(s, n, text, bar=0, v=84, leg=.97, tr=0, pr=None):
        b0 = bar * s.beats
        for bi, bt in enumerate([x.strip() for x in text.strip().strip('|').split('|')]):
            t = 0
            for tok in bt.split():
                m = re.match(r'^(.+?)/(\d+(?:\.\d+)?)([!.\-~]*)$', tok); assert m, tok; d = float(m[2])
                if m[1] != 'r':
                    for nn in m[1].split('+'):
                        k = pit(nn) + tr; f = t % 1; vv = v + (5 if t == 0 else 2 if f == 0 else -3) + (k - 72) * .22 + s.rng.uniform(-3, 3) + (13 if '!' in m[3] else 0) - (13 if '-' in m[3] else 0) + min(4, d * 1.5)
                        s.put(n, b0 + bi * s.beats + t, d * (.42 if '.' in m[3] else 1.04 if '~' in m[3] else leg), k, vv)
                        if pr: s.chk(n, b0 + bi * s.beats + t, d, k, pr)
                t += d
            assert abs(t - s.beats) < 1e-6, (s.name, n, bar + bi + 1, t, bt)
    def chk(s, n, b, d, k, pr):
        for cb, cd, c in pr:
            if cb <= b < cb + cd:
                x = (k - c['r']) % 12; tones = {i % 12 for i in c['iv']}
                if x not in tones and d >= .75 and any((x - t) % 12 == 1 for t in tones): s.warn.append(f'{s.name} {n} bar{int(b // s.beats) + 1} beat{b % s.beats:g} {NM[k % 12]} on {c["t"]} ({d})')
    def deg(s, c, lo, x):
        bass = low(c['b'], lo); r = bass if c['b'] == c['r'] else low(c['r'], bass); iv = c['iv']; t3 = iv[1]; t5 = iv[2] if iv[2] < 12 else 7; t7 = iv[3] if len(iv) > 3 and iv[3] < 12 else t5
        return {'1': bass, '3': r + t3, '5': r + t5, '7': r + t7, '8': r + 12, '9': r + 14, '10': r + 12 + t3, '12': r + 12 + t5, '14': r + 12 + t7, '15': r + 24, '17': r + 24 + t3}[x]
    def arp(s, n, pr, pat, half=None, step=.5, lo=38, v=52, bars=None, hold=True):
        for b, d, c in pr:
            if bars and not (bars[0] <= b / s.beats < bars[1]): continue
            pt = pat if d >= s.beats - .01 or not half else half; m = int(round(d / step))
            for i in range(m):
                k = s.deg(c, lo, pt[i % len(pt)]); s.put(n, b + i * step, (d - i * step) * .98 if hold else step * .9, k, v + (7 if i == 0 else 2 if i % 4 == 0 else 0) + (k - 55) * .12 + s.rng.uniform(-3, 3))
    def pad(s, n, pr, lo, hi, nv=3, v=48, bars=None, noroot=False, leg=1.0):
        prev = None
        for b, d, c in pr:
            vo = voicing(c, lo, hi, nv, prev, noroot); prev = vo
            if bars and not (bars[0] <= b / s.beats < bars[1]): continue
            for k in vo: s.put(n, b, d * leg, k, v + s.rng.uniform(-2, 2))
    def comp(s, n, pr, rhy, lo, hi, nv=4, v=58, bars=None, noroot=False, strum=0):
        prev = None; vs = []
        for b, d, c in pr: prev = voicing(c, lo, hi, nv, prev, noroot); vs.append((b, d, prev))
        for bar in range(*(bars or (0, s.bars))):
            r = rhy[bar % len(rhy)]
            for q, d, a in r:
                b = bar * s.beats + q; vo = next(x[2] for x in vs if x[0] <= b + 1e-6 < x[0] + x[1]); up = a < 0
                for j, k in enumerate(reversed(vo) if up else vo): s.put(n, b, d, k, v * abs(a) + s.rng.uniform(-3, 3), j * strum)
    def bass(s, n, text, bar=0, v=78, leg=.9): s.mel(n, text, bar, v, leg)
    def roots(s, n, pr, rhy, lo=28, v=76, bars=None):
        for b, d, c in pr:
            if bars and not (bars[0] <= b / s.beats < bars[1]): continue
            for q, dd, x, a in rhy:
                if q < d: s.put(n, b + q, dd, s.deg(c, lo, x), v * a + s.rng.uniform(-3, 3))
    def drums(s, n, pats, bars=None, v=1.0):
        VV = {'X': 112, 'x': 90, 'o': 68, '-': 46, ',': 30}
        for bar in range(*(bars or (0, s.bars))):
            for key, ps in pats.items():
                p = ps[(bar - (bars[0] if bars else 0)) % len(ps)] if isinstance(ps, list) else ps; g = s.beats / len(p)
                for i, c in enumerate(p):
                    if c in VV: s.put(n, bar * s.beats + i * g, .2, key, VV[c] * v + s.rng.uniform(-5, 5))
    def time(s, b):
        x = b / s.unit; i = math.floor(x + 1e-9); f = x - i; f = f * 2 * s.swing if f < .5 else s.swing + (f - .5) * 2 * (1 - s.swing); return (i + f) * s.unit * 60 / s.bpm
    def render(s):
        lead = .2; js = dict(dur=2 * s.L + 1.4, parts=[])
        for p in s.parts.values():
            ev = []
            ahead = {48: .045, 44: .06, 89: .14, 60: .03}.get(p['prog'], 0) if not p['drum'] else 0 # 늦게 차오르는 악기는 조금 먼저 시작
            for b, d, k, v, t in p['ev']:
                on = s.time(b) + t - ahead + max(-.013, min(.013, s.rng.gauss(0, p['hum']))); off = s.time(b + d)
                for r in range(3):
                    a = lead + r * s.L + on
                    if a < js['dur']: ev.append([round(max(0, a), 5), round(max(.03, off - s.time(b)), 5), k, v])
            js['parts'].append(dict(name=p['name'], prog=p['prog'], bank=p['bank'], drum=p['drum'], cc=p['cc'], ev=ev))
        d = f'{ROOT}/tmp/{s.name}'; os.makedirs(d, exist_ok=True); json.dump(js, open(d + '/s.json', 'w'))
        r = subprocess.run(['node', 'render.js', d + '/s.json', d], cwd=ROOT, capture_output=True, text=True); assert r.returncode == 0, r.stderr[-800:]
        n = int(round(js['dur'] * SR)); dry = np.zeros((n, 2)); wet = np.zeros((n, 2)); s.stat = {}
        for p in s.parts.values():
            x = np.fromfile(f"{d}/{p['name']}.f32", dtype='<f4').reshape(-1, 2)[:n].astype(float); os.remove(f"{d}/{p['name']}.f32")
            if p['hp']: x = sosfilt(butter(2, p['hp'], 'high', fs=SR, output='sos'), x, axis=0)
            if p['lp']: x = sosfilt(butter(2, p['lp'], 'low', fs=SR, output='sos'), x, axis=0)
            x *= 10 ** ((-24 + p['db'] - active(x)) / 20) # 소리가 나는 동안의 크기를 맞춘 다음 db만큼 조절
            a = (p['pan'] + 1) * math.pi / 4; x = x * np.array([math.cos(a), math.sin(a)]) * math.sqrt(2); dry += x; wet += x * p['rev']; s.stat[p['name']] = p['db']
        wet = sosfilt(butter(2, 220, 'high', fs=SR, output='sos'), wet, axis=0); ir = reverb(); y = dry + np.stack([fftconvolve(wet[:, i], ir[:, i])[:n] for i in (0, 1)], 1)
        a, N = int(lead * SR), int(round(s.L * SR)); X = int(.12 * SR); z = y[a + N:a + 2 * N].copy(); f = np.linspace(0, 1, X)[:, None]; z[:X] = z[:X] * f + y[a + 2 * N:a + 2 * N + X] * (1 - f); return master(z, s.lufs)
def reverb(rt=1.9, pre=.018, seed=5, n=None):
    g = np.random.default_rng(seed); n = int(rt * 1.15 * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for lo, hi, r, a in [(150, 700, rt, .8), (700, 2800, rt * .85, 1.0), (2800, 9000, rt * .45, .65)]:
        w = g.standard_normal((n, 2)); w = sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), w, axis=0); o += a * w * np.exp(-6.9 * t / r)[:, None]
    o *= np.clip(t / .035, 0, 1)[:, None] ** .7; k = int(pre * SR); o = np.concatenate([np.zeros((k, 2)), o])
    for i in range(9): j = int((.009 + g.uniform(0, .055)) * SR); o[j] += g.uniform(-1, 1, 2) * 2.2 * (1 - i / 12)
    return o / np.sqrt((o ** 2).sum(0)) * .9
def kfilter(x):
    from scipy.signal import lfilter
    b1, a1 = [1.53090959966428, -2.65097250006126, 1.16903206574265], [1, -1.66363379182391, .712541983135157]; b2, a2 = [1, -2, 1], [1, -1.98916967362979, .989199035787039]; return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)
def active(x):
    y = kfilter(x); h = int(.1 * SR); m = len(y) // h; p = (y[:m * h].reshape(m, h, -1) ** 2).mean(1).sum(1) + 1e-14; p = p[p > p.max() * 10 ** -2.4]; return -.691 + 10 * np.log10(p.mean())
def lufs(x):
    y = kfilter(np.concatenate([x, x])[:max(len(x), SR)] if len(x) < SR else x); n, h = int(.4 * SR), int(.1 * SR); p = np.array([(y[i:i + n] ** 2).mean(0).sum() for i in range(0, max(1, len(y) - n), h)]) + 1e-12
    L = -.691 + 10 * np.log10(p); g = p[L > -70]; r = -.691 + 10 * np.log10(g.mean()) - 10; return -.691 + 10 * np.log10(g[(-.691 + 10 * np.log10(g)) > r].mean())
def master(z, target):
    N = len(z); z = np.concatenate([z, z, z]); lp = np.abs(z).max(1); env = uniform_filter1d(z ** 2, int(.12 * SR), axis=0).mean(1) ** .5; ref = np.percentile(env[N:2 * N], 70) + 1e-9
    z = z * (np.minimum(1, (ref * 1.15 / np.maximum(env, 1e-9)) ** .35))[:, None]; z *= 10 ** ((target - lufs(z[N:2 * N])) / 20)
    pk = np.abs(z).max(1); g = np.minimum(1, .8 / np.maximum(pk, 1e-9)); g = uniform_filter1d(minimum_filter1d(g, int(.012 * SR)), int(.01 * SR)); return (z * g[:, None])[N:2 * N]
def save_loop(z, name, kbps=96, M=.15):
    m = int(M * SR); y = np.concatenate([z[-m:], z, z[:m]]); write(y, f'{ROOT}/out/{name}.mp3', kbps); return len(z) / SR
def write(y, path, kbps):
    os.makedirs(os.path.dirname(path), exist_ok=True); r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2' if y.ndim > 1 else '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-compression_level', '0', '-map_metadata', '-1', path], input=y.astype('<f4').tobytes(), capture_output=True); assert r.returncode == 0, r.stderr[-500:]

def clash(s, pr, mind=.45):
    ev = [(b, d, k, n) for n, p in s.parts.items() if not p['drum'] for b, d, k, v, t in p['ev']]; ev.sort(); out = {}
    for i, (b, d, k, n) in enumerate(ev):
        for b2, d2, k2, n2 in ev[i + 1:]:
            if b2 >= b + d: break
            ov = min(b + d, b2 + d2) - b2; iv = abs(k - k2)
            if ov >= mind and iv in (1, 11, 13) and min(k, k2) >= 45:
                c = next(c for cb, cd, c in pr if cb <= b2 + 1e-6 < cb + cd); T = {(c['r'] + x) % 12 for x in c['iv']}
                if k % 12 in T and k2 % 12 in T: continue
                out.setdefault((int(b2 // s.beats) + 1, c['t'], tuple(sorted({NM[k % 12] + ':' + n, NM[k2 % 12] + ':' + n2}))), round(ov, 2))
    return out
