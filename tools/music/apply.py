# 새로 만든 소리를 snd/로 옮기고 sound.js의 길이 표를 맞춘다
import json, os, re, shutil, glob
R = os.path.dirname(os.path.abspath(__file__)); TOP = os.path.join(R, '../..')
for f in glob.glob(R + '/out/*.mp3'): shutil.copy(f, TOP + '/snd/')
s = open(TOP + '/sound.js', encoding='utf-8').read(); n = 0
if os.path.exists(R + '/out/loops.json'):
    new = json.load(open(R + '/out/loops.json')); m = re.search(r'const LOOP = \{ (.*?) \}', s); old = dict(x.split(': ') for x in m[1].split(', ')); old.update({k: str(v) for k, v in new.items()})
    s = s.replace(m[0], 'const LOOP = { ' + ', '.join(f'{k}: {v}' for k, v in old.items()) + ' }')
if os.path.exists(R + '/out/fx.json'):
    fx = json.load(open(R + '/out/fx.json')); m = re.search(r'const FX = \{ .*? \}, SYNC = [\d.]+', s); s = s.replace(m[0], 'const FX = { ' + ', '.join(f'{k}: [{a}, {b}]' for k, (a, b) in fx['at'].items()) + f' }}, SYNC = {fx["sync"]}')
open(TOP + '/sound.js', 'w', encoding='utf-8').write(s); print('snd/와 sound.js를 맞췄어')
