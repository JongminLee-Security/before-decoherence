from mus import *
import sys
THEME_A = '| r/0.5 B4/0.5 D5/0.5 F#5/1 E5/0.5 D5/1 | E5/1.5 C#5/0.5 A4/2 | r/0.5 A4/0.5 C#5/0.5 E5/1 D5/0.5 C#5/1 | D5/1.5 B4/0.5 F#4/2 | r/0.5 G4/0.5 B4/0.5 D5/1 E5/0.5 F#5/1 | G5/1 F#5/0.5 E5/1.5 C#5/0.5 D5/0.5 | F#5/2.5 E5/0.5 D5/1 | A4/1 D5/1 E5/1 F#5/1 |'
THEME_B = '| B5/1.5! A5/0.5 F#5/1 D5/1 | A5/1.5! G5/0.5 E5/1 C#5/1 | A5/1.5 F#5/0.5 E5/1 C#5/1 | F#5/1.5 E5/0.5 D5/1 F#5/1 | G5/1.5 F#5/0.5 E5/1 B4/1 | C#5/1 E5/1 D5/1 F#5/1 | E5/2.5 D5/0.5 E5/1 | C#5/2 A4/1 r/1 |'
THEME_CH = '| Gmaj7 | A | F#m7 | Bm7 | Em7 | A7sus4 A7 | Dadd9 | D7 | Gmaj7 | A/G | F#m7 | Bm7 | Em7 | F#m7 Gmaj7 | A7sus4 | A7 |'
ARP = ['1', '5', '8', '10', '12', '10', '8', '5']

def title():  # 타이틀: 피아노로 시작해서 현악이 들어온다
    s = Song('title', 84, 16, seed=11); pr = s.pr = prog(THEME_CH)
    s.part('pno', 0, rev=.34, hp=55, db=0); s.part('lh', 0, rev=.3, hp=50, db=-6); s.part('str', 48, pan=-.15, rev=.55, hp=160, db=-9); s.part('flt', 73, pan=.2, rev=.5, hp=250, db=-8); s.part('glk', 9, pan=.4, rev=.7, hp=500, db=-12); s.part('bas', 32, rev=.05, hp=38, db=-9)
    s.mel('pno', THEME_A, 0, 78, pr=pr); s.mel('pno', THEME_B, 8, 88, pr=pr); s.arp('lh', pr, ARP, ARP[:4], lo=40, v=50)
    s.mel('pno', '| D5+F#5/3 r/1 | C#5/3 r/1 | C#5/3 r/1 | B4/3 r/1 | B4/3 r/1 | r/4 | A4/3 r/1 | r/4 |', 8, 60)
    s.pad('str', pr, 57, 76, 3, 40, (4, 8)); s.pad('str', pr, 57, 78, 3, 60, (8, 16)); s.mel('flt', THEME_B, 8, 74)
    s.mel('glk', '| r/4 | r/2.5 E6/0.5 C#6/0.5 A5/0.5 | r/4 | r/2.5 D6/0.5 B5/0.5 F#5/0.5 | r/4 | r/4 | r/2 D6/0.5 F#6/0.5 A6/1 | r/4 | r/2 F#6/1 D6/1 | r/4 | r/2 E6/1 C#6/1 | r/4 | r/4 | r/4 | r/1 D6/1 E6/1 A6/1 | r/4 |', 0, 66)
    s.roots('bas', pr, [(0, 1.9, '1', 1), (2, 1.9, '1', .85)], 28, 74, (8, 16)); return s

def ending():  # 결말: 같은 노래를 기타와 플루트로 천천히
    s = Song('ending', 74, 16, seed=12); pr = s.pr = prog(THEME_CH)
    s.part('gtr', 24, pan=-.2, rev=.32, hp=70, db=-5); s.part('flt', 73, pan=.12, rev=.5, hp=230, db=0); s.part('str', 48, rev=.55, hp=150, db=-10); s.part('vln', 48, pan=.1, rev=.5, hp=200, db=-3); s.part('pno', 0, pan=.15, rev=.4, hp=120, db=-6); s.part('glk', 9, pan=.4, rev=.7, hp=500, db=-13); s.part('bas', 32, rev=.05, hp=38, db=-8); s.part('drm', 40, drum=True, rev=.25, hp=40, lp=9000, db=-13)
    s.arp('gtr', pr, ['1', '8', '10', '12', '10', '12', '8', '10'], ['1', '8', '10', '12'], lo=40, v=62); s.mel('flt', THEME_A, 0, 80, pr=pr); s.mel('vln', THEME_B, 8, 84); s.mel('vln', THEME_B, 8, 70, tr=-12); s.mel('pno', THEME_B, 8, 76)
    s.pad('str', pr, 55, 74, 3, 44, (0, 8)); s.pad('str', pr, 55, 76, 4, 58, (8, 16)); s.mel('pno', '| r/2.5 F#5/0.5 A5/0.5 B5/0.5 | r/2 E5/0.5 A5/0.5 C#6/1 | r/2.5 E5/0.5 G#5/0.5 A5/0.5 | r/2 F#5/0.5 B5/0.5 D6/1 | r/2.5 G5/0.5 B5/0.5 D6/0.5 | r/4 | r/3 A5/0.5 D6/0.5 | r/4 |', 0, 58)
    s.mel('glk', '| r/3 D6/1 | r/4 | r/3 C#6/1 | r/4 | r/3 B5/1 | r/4 | r/2 D6/0.5 F#6/0.5 A6/1 | r/4 | D6/1 r/3 | C#6/1 r/3 | C#6/1 r/3 | D6/1 r/3 | B5/1 r/3 | r/4 | D6/1 E6/1 A6/2 | r/4 |', 0, 62)
    s.roots('bas', pr, [(0, 1.9, '1', 1), (2, 1.9, '5', .8)], 28, 74); s.drums('drm', {36: 'x.......o.......', 38: '........x.......', 42: 'o.-.o.-.o.-.o.-.'}, (8, 16), .9); s.drums('drm', {49: ['o...............'] + ['.'] * 7}, (8, 16), .8); return s

def comic():  # 수상한 공고: 발끝으로 걷는 피치카토
    s = Song('comic', 104, 16, swing=.6, seed=21); pr = s.pr = prog('| Am | Am | E7 | E7 | E7 | E7 | Am | Am | Dm | Dm | Am | Am | F7 | E7 | Am | E7 |')
    s.part('piz', 45, pan=-.2, rev=.3, hp=60, db=-4); s.part('chd', 45, pan=.25, rev=.35, hp=150, db=-7); s.part('cla', 71, pan=.12, rev=.32, hp=200, db=0); s.part('bsn', 70, pan=-.15, rev=.3, hp=70, db=-2); s.part('drm', 0, drum=True, rev=.25, hp=150, db=-12); s.part('glk', 9, pan=.4, rev=.5, hp=500, db=-12)
    s.roots('piz', pr, [(0, .5, '1', 1), (2, .5, '5', .85), (3.5, .4, '5', .5)], 38, 88); s.comp('chd', pr, [[(1, .3, .9), (3, .3, .8)]], 57, 74, 3, 70)
    s.mel('cla', '| A4/0.5. r/0.5 C5/0.5. r/0.5 E5/0.5 D#5/0.5 E5/0.5. r/0.5 | C5/0.5. r/0.5 A4/0.5. r/2.5 | B4/0.5. r/0.5 D5/0.5. r/0.5 E5/0.5 D#5/0.5 E5/0.5. r/0.5 | D5/0.5. r/0.5 G#4/0.5. r/2.5 | E5/0.5. r/0.5 F5/0.5. r/0.5 E5/0.5 D5/0.5 B4/0.5 G#4/0.5 | B4/0.5! r/3.5 | C5/0.5 B4/0.5 A4/0.5. r/0.5 E5/0.5. r/0.5 C5/0.5. r/0.5 | A4/0.5! r/3.5 |', 0, 82, pr=pr)
    s.mel('bsn', '| r/4 | r/2 E3/0.5 D#3/0.5 E3/0.5. r/0.5 | r/4 | r/2 B2/0.5 A#2/0.5 B2/0.5. r/0.5 | r/4 | r/1 E3/0.5. r/0.5 G#3/0.5. r/0.5 B3/0.5. r/0.5 | r/4 | r/1 E3/0.5. r/0.5 C3/0.5. r/0.5 A2/0.5. r/0.5 | D3/0.5. r/0.5 F3/0.5. r/0.5 A3/0.5 G#3/0.5 A3/0.5. r/0.5 | F3/0.5. r/0.5 D3/0.5. r/2.5 | C3/0.5. r/0.5 E3/0.5. r/0.5 A3/0.5 G#3/0.5 A3/0.5. r/0.5 | E3/0.5. r/0.5 C3/0.5. r/2.5 | F3/0.5. r/0.5 A3/0.5. r/0.5 C4/0.5. r/0.5 A3/0.5. r/0.5 | E3/0.5. r/3.5 | A2/0.5! r/1.5 A2/0.5! r/1.5 | E3/0.5. r/0.5 G#3/0.5. r/0.5 B3/0.5. r/0.5 E3/0.5. r/0.5 |', 0, 88)
    s.mel('cla', '| r/4 | r/2 A5/0.5 G#5/0.5 A5/0.5. r/0.5 | r/4 | r/2 E5/0.5 D#5/0.5 E5/0.5. r/0.5 | A5/0.5. r/0.5 F5/0.5. r/0.5 Eb5/0.5. r/0.5 C5/0.5. r/0.5 | B4/0.5 C5/0.5 C#5/0.5 D5/0.5 D#5/0.5 E5/1! r/0.5 | A5/0.5! r/1.5 A4/0.5! r/1.5 | r/4 |', 8, 84)
    s.mel('glk', '| r/4 | r/4 | r/4 | r/4 | r/4 | r/3 E6/0.5 r/0.5 | r/4 | r/3 A6/0.5 r/0.5 | r/4 | r/4 | r/4 | r/4 | r/4 | r/4 | A6/0.5 r/3.5 | r/4 |', 0, 70)
    s.drums('drm', {76: '......o.......o.', 37: '....o.......o...', 81: ['................', '............o...']}); return s

def lab():  # 지하 4층의 밤: 전자 피아노와 느린 드럼
    s = Song('lab', 78, 16, swing=.58, unit=.5, seed=31); pr = s.pr = prog('| Fmaj9 | Em7b5 A7b9 | Dm9 | Cm9 F13 | Bbmaj9 | Am7 D7b9 | Gm9 | C9sus4 C7 | Bbmaj9 | Bbm6 | Am7 | Dm9 | Gm9 | C9sus4 | Fmaj9 | Gm7 C9sus4 |')
    s.part('ep', 4, pan=-.12, rev=.3, hp=110, lp=6500, db=-3); s.part('vib', 11, pan=.25, rev=.5, hp=250, db=-1); s.part('bas', 33, rev=.04, hp=38, lp=2500, db=-5); s.part('pad', 89, rev=.5, hp=200, lp=5000, db=-15); s.part('drm', 0, drum=True, rev=.16, hp=40, lp=7500, db=-9)
    s.comp('ep', pr, [[(0, 1.4, 1), (1.75, .3, .55), (2.5, 1.35, .82)], [(0, 1.6, .95), (2, 1.4, .85), (3.5, .4, .5)]], 53, 73, 4, 62, noroot=True, strum=.009); s.pad('pad', pr, 60, 79, 3, 46)
    s.mel('vib', '| r/1 C5/0.5 A4/0.5 E5/1.5 C5/0.5 | D5/1.5 r/0.5 C#5/0.5 E5/0.5 G5/1 | F5/2 E5/0.5 C5/0.5 A4/1 | Bb4/1 r/1 A4/0.5 C5/0.5 D5/1 | D5/1.5 C5/0.5 A4/1 F4/1 | G4/1 C5/1 F#5/1 Eb5/1 | D5/1.5 Bb4/0.5 A4/2 | G4/1 Bb4/1 r/2 | F5/1.5 D5/0.5 A4/2 | F5/1.5 Db5/0.5 G4/2 | E5/1.5 C5/0.5 G4/2 | F5/1 E5/1 C5/2 | D5/1 F5/1 A5/1 F5/1 | G5/2 F5/1 D5/1 | E5/1 C5/1 A4/2 | r/4 |', 0, 66, pr=pr)
    s.bass('bas', '| F2/1.5 C2/0.5 F2/1 A2/1 | E2/2 A2/1.5 G2/0.5 | D2/1.5 A2/0.5 D2/1 F2/1 | C2/2 F2/1.5 A2/0.5 | Bb2/1.5 F2/0.5 Bb2/1 G2/1 | A2/2 D2/1.5 F#2/0.5 | G2/1.5 D2/0.5 G2/1 Bb2/1 | C2/2 C2/1 E2/1 | Bb2/1.5 F2/0.5 Bb2/1 F2/1 | Bb2/1.5 F2/0.5 Db2/1 Bb1/1 | A2/1.5 E2/0.5 A2/1 C2/1 | D2/1.5 A2/0.5 D2/1 F2/1 | G2/1.5 D2/0.5 G2/1 Bb2/1 | C2/1.5 G2/0.5 C2/2 | F2/1.5 C2/0.5 F2/1 A2/1 | G2/2 C2/1 E2/1 |')
    s.drums('drm', {36: ['x......o..x.....', 'x......o..x...o.'], 37: '....x.......x...', 42: 'o.-,o.-.o.-,o.-,', 46: ['................', '..............-.']}); return s

def daily():  # 윤슬의 칠판: 밝은 일상
    s = Song('daily', 120, 24, seed=41); pr = s.pr = prog('| G | D/F# | Em7 | Bm7 | C | G/B | Am7 | D7 | G | D/F# | Em7 | Bm7 | C | G/B | Am7 D7 | G | Cmaj7 | D | Bm7 | Em7 | Am7 | D7 | G | Am7 D7 |')
    s.part('gtr', 25, pan=-.35, rev=.18, hp=170, lp=9000, db=-9); s.part('flt', 73, pan=.12, rev=.35, hp=250, db=0); s.part('glk', 9, pan=.4, rev=.5, hp=500, db=-12); s.part('pno', 0, pan=.2, rev=.25, hp=130, db=-1); s.part('bas', 32, rev=.04, hp=40, db=-6); s.part('drm', 0, drum=True, rev=.14, hp=45, lp=11000, db=-9); s.part('piz', 45, pan=.3, rev=.3, hp=180, db=-10)
    A = '| D5/0.5 B4/0.5 D5/0.5 G5/1! F#5/0.5 G5/0.5. r/0.5 | A5/0.5 F#5/0.5 D5/1 r/0.5 D5/0.5 E5/0.5 F#5/0.5 | G5/1 E5/0.5 B4/1 r/0.5 B4/0.5 E5/0.5 | F#5/0.5 E5/0.5 D5/2 r/1 | E5/0.5 C5/0.5 E5/0.5 G5/1! F#5/0.5 E5/0.5. r/0.5 | D5/0.5 B4/0.5 G4/1 r/0.5 G4/0.5 A4/0.5 B4/0.5 | C5/1 B4/0.5 A4/1 r/0.5 C5/0.5 E5/0.5 | D5/1.5 C5/0.5 A4/1 r/1 |'
    A2 = '| D5/0.5 B4/0.5 D5/0.5 G5/1! F#5/0.5 G5/0.5. r/0.5 | A5/0.5 F#5/0.5 D5/1 r/0.5 D5/0.5 E5/0.5 F#5/0.5 | G5/1 A5/0.5 B5/1! r/0.5 A5/0.5 G5/0.5 | F#5/0.5 D5/0.5 B4/2 r/1 | E5/0.5 C5/0.5 E5/0.5 G5/1! A5/0.5 G5/0.5. r/0.5 | D5/0.5 B4/0.5 D5/1 r/0.5 B4/0.5 D5/0.5 G5/0.5 | E5/1 C5/1 A4/0.5 B4/0.5 C5/0.5 D5/0.5 | G4/1 r/0.5 D5/0.5 G5/0.5. r/1.5 |'
    B = '| G5/1.5 E5/0.5 B4/1 E5/1 | A5/1.5 F#5/0.5 D5/2 | F#5/1.5 D5/0.5 B4/1 D5/1 | G5/1.5 F#5/0.5 E5/2 | r/0.5 C5/0.5 E5/0.5 G5/1 E5/0.5 C5/1 | r/0.5 D5/0.5 F#5/0.5 A5/1 G5/0.5 F#5/1 | G5/1 D5/0.5 B4/0.5 G4/1 B4/1 | C5/1 E5/1 D5/1 r/1 |'
    s.mel('flt', A, 0, 84, pr=pr); s.mel('flt', A2, 8, 86, pr=pr); s.mel('glk', A2, 8, 66, tr=12); s.mel('pno', B, 16, 80, pr=pr); s.mel('pno', B, 16, 66, tr=12); s.mel('flt', '| E5/4 | F#5/4 | D5/4 | B4/4 | C5/2 E5/2 | D5/2 F#5/2 | B4/2 D5/2 | E5/2 A4/2 |', 16, 60)
    s.comp('gtr', pr, [[(0, .48, 1), (1, .48, .72), (1.5, .45, -.55), (2.5, .45, -.6), (3, .48, .8), (3.5, .45, -.5)]], 52, 71, 4, 66, strum=.011); s.comp('piz', pr, [[(.5, .3, .8), (1.5, .3, .7), (2.5, .3, .8), (3.5, .3, .7)]], 60, 77, 3, 64, (0, 16))
    s.roots('bas', pr, [(0, .85, '1', 1), (1.5, .4, '1', .7), (2, .85, '5', .9), (3.5, .4, '5', .65)], 31, 84)
    s.drums('drm', {36: 'x.......x.o.....', 37: '....x.......x...', 70: 'x.o.x.o.x.o.x.o.', 54: '....o.......o...'}, (0, 8)); s.drums('drm', {36: 'x.......x.o.....', 38: '....o.......o...', 42: 'o.o.o.o.o.o.o.o.', 54: '....o.......o...'}, (8, 24)); s.drums('drm', {38: '.............ooo', 49: '................'}, (7, 8)); s.drums('drm', {38: '..........o.o.ox'}, (15, 16)); s.drums('drm', {49: 'o...............'}, (16, 17), .7); return s

def roof():  # 옥상의 동전: 보사노바 기타
    s = Song('roof', 94, 16, seed=51); pr = s.pr = prog('| Cmaj9 | Am9 | Dm9 | G13 | Em7 | A7b9 | Dm9 | G7sus4 | Fmaj7 | Fm6 | Em7 | A7 | Dm9 | G13 | Cmaj9 | G7sus4 |')
    s.part('gtr', 24, pan=-.2, rev=.26, hp=100, db=-3); s.part('flt', 73, pan=.15, rev=.45, hp=230, db=0); s.part('bas', 32, rev=.05, hp=38, db=-6); s.part('str', 48, rev=.55, hp=200, db=-13); s.part('drm', 40, drum=True, rev=.2, hp=120, lp=9500, db=-13)
    s.comp('gtr', pr, [[(0, 1.3, 1), (1.5, 1.2, .8), (3, .9, .86)], [(1, 1.3, .84), (2.5, 1.3, .8)]], 53, 73, 4, 66, strum=.007); s.roots('bas', pr, [(0, 1.4, '1', 1), (1.5, .45, '5', .7), (2, 1.4, '5', .9), (3.5, .45, '1', .6)], 31, 78); s.pad('str', pr, 60, 79, 3, 44, (8, 16))
    s.mel('flt', '| E5/1.5 D5/0.5 G4/2 | r/0.5 A4/0.5 C5/0.5 E5/1 D5/0.5 C5/1 | F5/1.5 E5/0.5 C5/2 | r/0.5 B4/0.5 D5/0.5 E5/2.5 | G5/1.5 E5/0.5 B4/2 | r/0.5 C#5/0.5 E5/0.5 G5/1 F5/0.5 E5/1 | F5/1 E5/0.5 D5/1 A4/0.5 C5/1 | D5/3 r/1 | A5/1.5 G5/0.5 E5/2 | Ab5/1.5 G5/0.5 F5/1 D5/1 | G5/1.5 F5/0.5 E5/1 B4/1 | C#5/1 E5/1 G5/1 E5/1 | F5/1.5 E5/0.5 D5/1 C5/1 | B4/1 D5/1 E5/1 F5/1 | G5/2 E5/2 | D5/2 r/2 |', 0, 76, pr=pr)
    s.drums('drm', {82: 'o.-.o.-.o.-.o.-.', 37: ['x..o..x.........', '..o...x.........'], 36: 'o.....-.o.....-.'}); return s

def wonder():  # 사라진 확률: 첼레스타와 오르골
    s = Song('wonder', 84, 16, beats=3, seed=61); pr = s.pr = prog('| Cmaj7 | Cmaj7 | Bm7 | Bm7 | Am9 | D | Gmaj7 | Gmaj7 | Cmaj7 | D/C | Bm7 | Em9 | Am9 | Bm7 | B7sus4 | B7 |', 3)
    s.part('cel', 8, pan=.25, rev=.55, hp=250, db=-7); s.part('hrp', 46, pan=-.2, rev=.45, hp=70, db=-5); s.part('mbx', 10, pan=.05, rev=.6, hp=300, db=0); s.part('pad', 89, rev=.5, hp=130, lp=6000, db=-10); s.part('str', 48, pan=-.1, rev=.6, hp=250, db=-12)
    s.arp('cel', pr, ['8', '12', '14', '17', '14', '12'], lo=48, v=48); s.arp('hrp', pr, ['1', '5', '8', '10', '8', '5'], lo=38, v=58); s.pad('pad', pr, 52, 71, 3, 52); s.pad('str', pr, 64, 84, 2, 46, (8, 16))
    s.mel('mbx', '| E5/1.5 G5/0.5 B5/1 | A5/0.5 B5/0.5 G5/2 | D5/1.5 F#5/0.5 A5/1 | G5/0.5 A5/0.5 F#5/2 | C5/1.5 E5/0.5 G5/1 | F#5/1.5 E5/0.5 D5/1 | B4/1 D5/1 F#5/1 | E5/1 D5/2 | B5/1.5! A5/0.5 G5/1 | A5/1.5 F#5/0.5 D5/1 | F#5/1.5 A5/0.5 D6/1! | B5/2 F#5/1 | G5/1.5 E5/0.5 C5/1 | D5/1 F#5/1 A5/1 | E5/2 F#5/1 | D#5/2 r/1 |', 0, 80, pr=pr); return s

def eve():  # 홍이브입니다: 걷는 베이스와 비브라폰
    s = Song('eve', 108, 16, swing=.64, seed=71); pr = s.pr = prog('| Dm9 | Dm9 | Gm9 | A7#5 | Dm9 | Bb7 | Em7b5 | A7b9 | Gm9 | C13 | Fmaj7 | Bbmaj7 | Em7b5 | A7b9 | Dm6 | Em7b5 A7 |')
    s.part('bas', 32, rev=.06, hp=38, db=-2); s.part('vib', 11, pan=.2, rev=.42, hp=250, db=-1); s.part('tpt', 59, pan=-.15, rev=.4, hp=300, lp=7000, db=-2); s.part('pno', 0, pan=-.3, rev=.25, hp=170, db=-8); s.part('drm', 32, drum=True, rev=.2, hp=60, lp=11000, db=-9)
    s.bass('bas', '| D2/1 F2/1 A2/1 C3/1 | D3/1 C3/1 A2/1 Ab2/1 | G2/1 Bb2/1 D3/1 Bb2/1 | A2/1 G2/1 F2/1 E2/1 | D2/1 E2/1 F2/1 A2/1 | Bb2/1 F2/1 Ab2/1 F2/1 | E2/1 G2/1 Bb2/1 D3/1 | A2/1 C#3/1 Bb2/1 Ab2/1 | G2/1 A2/1 Bb2/1 B2/1 | C3/1 Bb2/1 G2/1 E2/1 | F2/1 A2/1 C3/1 E3/1 | D3/1 C3/1 Bb2/1 F2/1 | E2/1 F2/1 G2/1 Bb2/1 | A2/1 G2/1 E2/1 C#2/1 | D2/1 A2/1 B2/1 A2/1 | E2/1 Bb2/1 A2/1 C#3/1 |', 0, 86, .92)
    s.mel('vib', '| r/1 A4/0.5 C5/0.5 D5/0.5. r/0.5 F5/0.5 E5/0.5 | r/0.5 D5/0.5 C5/0.5 A4/1.5 r/1 | r/1 Bb4/0.5 D5/0.5 F5/0.5. r/0.5 A5/0.5 G5/0.5 | r/0.5 F5/0.5 C#5/0.5 A4/1.5 r/1 | r/1 A4/0.5 C5/0.5 D5/0.5. r/0.5 F5/0.5 E5/0.5 | D5/1 Ab4/0.5 F4/1.5 r/1 | G4/0.5 Bb4/0.5 D5/0.5 E5/1 D5/0.5 Bb4/1 | C#5/1 Bb4/0.5 A4/1.5 r/1 |', 0, 78, pr=pr)
    s.mel('tpt', '| D5/1.5 Bb4/0.5 A4/1 G4/1 | E5/1.5 C5/0.5 A4/2 | C5/1.5 A4/0.5 E4/1 G4/1 | A4/1 F4/1 D4/2 | r/0.5 E4/0.5 G4/0.5 Bb4/0.5 D5/1 Bb4/0.5 G4/0.5 | C#5/0.5 E5/0.5 G5/0.5 F5/0.5 E5/0.5 C#5/0.5 Bb4/1 | A4/0.5. r/0.5 D5/0.5. r/0.5 B4/0.5 A4/0.5 F4/1 | r/4 |', 8, 78, pr=pr); s.mel('vib', '| r/4 | r/3 G5/0.5 E5/0.5 | r/4 | r/3 A5/0.5 F5/0.5 | r/4 | r/4 | r/4 | r/1 D5/0.5. r/0.5 C#5/0.5. r/1.5 |', 8, 70)
    s.comp('pno', pr, [[(0, .4, .9), (1.5, .35, .8)], [(1.5, .35, .85), (3.5, .35, .6)]], 53, 72, 3, 60, noroot=True); s.drums('drm', {51: 'x...x.o.x...x.o.', 44: '....o.......o...', 36: 'o.......-.......', 38: ['..........-.....', '......-.......-.']}); return s

def puzzle():  # 실험 시간: 마림바와 칼림바
    s = Song('puzzle', 104, 16, seed=81); pr = s.pr = prog('| Cadd9 | Cadd9 | Am7 | Am7 | Fmaj7 | Fmaj7 | G7sus4 | G | Em7 | Em7 | Fmaj7 | Fmaj7 | Dm7 | Dm7 | G7sus4 | G |')
    s.part('mar', 12, pan=-.25, rev=.25, hp=130, db=-2); s.part('kal', 108, pan=.3, rev=.35, hp=250, db=-8); s.part('bas', 32, rev=.05, hp=40, db=-6); s.part('pad', 89, rev=.5, hp=180, lp=5500, db=-13); s.part('vib', 11, pan=.1, rev=.5, hp=300, db=-4); s.part('drm', 0, drum=True, rev=.15, hp=200, lp=11000, db=-13)
    s.arp('mar', pr, ['8', '12', '15', '17', '15', '12', '17', '15'], lo=43, v=64, hold=False); s.comp('kal', pr, [[(.5, .4, .8), (1.5, .4, .7), (2.75, .4, .75)], [(.5, .4, .8), (2.5, .4, .8), (3.5, .4, .6)]], 67, 84, 2, 60); s.pad('pad', pr, 55, 74, 3, 46); s.roots('bas', pr, [(0, 1.2, '1', 1), (2.5, .9, '5', .75)], 31, 78)
    s.mel('vib', '| r/1 E5/0.5 G5/0.5 D5/1 r/1 | r/4 | r/1 C5/0.5 E5/0.5 B4/1 r/1 | r/4 | r/1 A4/0.5 C5/0.5 G4/1 r/1 | r/4 | r/1 D5/0.5 C5/0.5 D5/2 | r/4 | r/1 G5/0.5 E5/0.5 D5/1 B4/1 | r/4 | r/1 A5/0.5 G5/0.5 E5/1 C5/1 | r/4 | r/1 F5/0.5 E5/0.5 D5/1 A4/1 | r/4 | C5/2 D5/2 | r/4 |', 0, 66, pr=pr)
    s.drums('drm', {70: 'o.,.o.,.o.,.o.,.', 37: ['....o.......o...', '....o..,....o...'], 81: ['o...............', '................', '................', '................']}); return s

def alarm():  # 칙 소리가 멈췄다
    s = Song('alarm', 138, 16, seed=91); pr = s.pr = prog('| Cm | Cm | Ab | Ab | Fm | Fm | G | G7 | Cm | Eb | Ab | Fm | Cm | Ab | G | G7 |')
    s.part('ost', 48, pan=-.2, rev=.22, hp=80, db=-3); s.part('syn', 38, rev=.05, hp=45, lp=1800, db=-7); s.part('trm', 44, pan=.2, rev=.45, hp=300, db=-11); s.part('hrn', 60, pan=.1, rev=.4, hp=120, db=0); s.part('tim', 47, rev=.35, hp=40, db=-5); s.part('drm', 48, drum=True, rev=.25, hp=40, db=-8); s.part('hat', 0, drum=True, rev=.1, hp=500, db=-16); s.part('pno', 0, rev=.3, hp=50, db=-9)
    s.arp('ost', pr, ['1', '8', '1', '10', '1', '8', '5', '8'], lo=43, v=86, hold=False); s.roots('syn', pr, [(i / 2, .4, '1', 1 if i % 2 == 0 else .75) for i in range(8)], 31, 88); s.pad('trm', pr, 67, 84, 2, 56)
    s.mel('hrn', '| C4/1.5 D4/0.5 Eb4/2 | D4/1.5 C4/0.5 G3/2 | C4/1.5 Eb4/0.5 Ab4/2 | G4/1 F4/1 Eb4/2 | F4/1.5 G4/0.5 Ab4/2 | C5/2 Ab4/1 F4/1 | G4/3 F4/1 | D4/2 B3/2 | G4/1.5 C5/0.5 Eb5/2! | D5/1 Bb4/1 G4/2 | C5/1.5 Eb5/0.5 C5/1 Ab4/1 | Ab4/2 F4/1 Ab4/1 | G4/2 Eb4/2 | Ab4/1.5 Bb4/0.5 C5/2 | B4/2 D5/2 | F5/2! D5/1 B4/1 |', 0, 88, pr=pr)
    s.roots('tim', pr, [(0, 1, '1', 1), (3.5, .4, '5', .6)], 36, 96); s.roots('pno', pr, [(0, 3.8, '1', 1)], 24, 90); s.roots('pno', pr, [(0, 3.8, '1', 1)], 36, 84); s.drums('drm', {36: ['X.......o.......', 'x.....o.x.......'], 38: ['..............oo', '............o.oo']}); s.drums('drm', {38: 'oooooooooooxxxXX'}, (7, 8), .8); s.drums('drm', {38: 'oooooooooooxxxXX'}, (15, 16), .8); s.drums('drm', {57: 'x...............'}, (8, 9), .7); s.drums('hat', {42: 'x.o.x.o.x.o.x.o.'}); return s

def demo():  # 시연회: 주제가를 빠르게
    s = Song('demo', 128, 24, seed=101); pr = s.pr = prog('| D | A/C# | Bm7 | F#m7 | G | D/F# | Em7 | A7sus4 A7 | D | A/C# | Bm7 | F#m7 | G | A | D | D7 | Gmaj7 | A | F#m7 | Bm7 | Em7 | A | Bm7 | A7sus4 A7 |')
    s.part('pno', 0, pan=-.15, rev=.22, hp=130, db=-8); s.part('ld', 0, pan=.1, rev=.3, hp=150, db=0); s.part('vln', 48, pan=.1, rev=.42, hp=220, db=-1); s.part('str', 48, pan=-.1, rev=.5, hp=170, db=-10); s.part('bas', 33, rev=.04, hp=40, lp=4000, db=-5); s.part('glk', 9, pan=.4, rev=.5, hp=500, db=-13); s.part('drm', 0, drum=True, rev=.15, hp=40, lp=12000, db=-6)
    M1 = '| F#5/1.5 E5/0.5 D5/1 A4/1 | E5/1.5 D5/0.5 C#5/2 | D5/1.5 C#5/0.5 B4/1 F#4/1 | A4/1 C#5/1 E5/2 | r/0.5 B4/0.5 D5/0.5 F#5/1 E5/0.5 D5/1 | A4/1 D5/1 F#5/2 | G5/1.5 F#5/0.5 E5/1 D5/1 | E5/2 C#5/2 |'
    M2 = '| A5/1.5! F#5/0.5 D5/1 A4/1 | C#5/1 E5/1 A5/2 | F#5/1.5 E5/0.5 D5/1 B4/1 | C#5/1 E5/1 F#5/2 | r/0.5 B4/0.5 D5/0.5 F#5/1 E5/0.5 D5/1 | E5/1.5 C#5/0.5 E5/1 A5/1 | F#5/3 r/1 | A4/1 D5/1 E5/1 F#5/1 |'
    M3 = '| B5/1.5! A5/0.5 F#5/1 D5/1 | A5/1.5! G5/0.5 E5/1 C#5/1 | A5/1.5 F#5/0.5 E5/1 C#5/1 | F#5/1.5 E5/0.5 D5/1 F#5/1 | G5/1.5 F#5/0.5 E5/1 G5/1 | A5/2 E5/2 | D5/1 F#5/1 B5/2! | A5/2 G5/1 E5/1 |'
    s.mel('ld', M1, 0, 84, pr=pr); s.mel('ld', M1, 0, 62, tr=12); s.mel('vln', M2, 8, 86, pr=pr); s.mel('vln', M3, 16, 92, pr=pr); s.mel('vln', M3, 16, 74, tr=-12); s.mel('ld', M3, 16, 78); s.mel('glk', M2, 8, 60, tr=12)
    s.comp('pno', pr, [[(0, .45, 1), (.5, .4, .6), (1, .45, .75), (1.5, .4, .85), (2.5, .4, .7), (3, .45, .8), (3.5, .4, .6)]], 55, 74, 4, 62); s.pad('str', pr, 57, 76, 3, 52, (8, 24)); s.roots('bas', pr, [(i / 2, .42, '1' if i not in (3, 7) else '8', 1 if i % 2 == 0 else .75) for i in range(8)], 31, 82)
    s.drums('drm', {36: 'x.......x.......', 42: 'o.o.o.o.o.o.o.o.', 37: '....o.......o...'}, (0, 8)); s.drums('drm', {38: '........o.o.oxxx'}, (7, 8)); s.drums('drm', {36: 'x...x...x...x...', 38: '....x.......x...', 42: 'o.o.o.o.o.o.o.o.', 54: '....o.......o...'}, (8, 24)); s.drums('drm', {49: 'x...............'}, (8, 9), .8); s.drums('drm', {38: '........o.o.oxxx'}, (15, 16)); s.drums('drm', {49: 'x...............'}, (16, 17), .9); s.drums('drm', {38: '........o.oxoxxx'}, (23, 24)); return s

ALL = [title, ending, comic, lab, daily, roof, wonder, eve, puzzle, alarm, demo]
if __name__ == '__main__':
    os.makedirs(ROOT + '/out', exist_ok=True); os.makedirs(ROOT + '/tmp', exist_ok=True)
    import time; pick = sys.argv[1:]; info = {}
    try: info = json.load(open(ROOT + '/out/loops.json'))
    except Exception: pass
    for f in ALL:
        if pick and f.__name__ not in pick: continue
        t = time.time(); s = f(); s.warn += [f'{s.name} 부딪힘 {k} {v}' for k, v in clash(s, s.pr).items()]; z = s.render(); L = save_loop(z, s.name); np.save(f'{ROOT}/tmp/{s.name}.npy', z.astype('f4')); info[s.name] = round(L, 6)
        j = np.abs(z[0] - z[-1]).max(); sp = np.abs(np.fft.rfft(z.mean(1))) ** 2; fr = np.fft.rfftfreq(len(z), 1 / SR); b = lambda a, c: 10 * np.log10(sp[(fr >= a) & (fr < c)].sum() / sp.sum() + 1e-9)
        print(f'{s.name:8} {L:6.2f}s lufs {lufs(z):6.1f} peak {np.abs(z).max():.2f} seam {j:.3f} | <120 {b(20,120):5.1f} 120-500 {b(120,500):5.1f} .5-2k {b(500,2000):5.1f} 2-6k {b(2000,6000):5.1f} >6k {b(6000,20000):5.1f} | {os.path.getsize(f"{ROOT}/out/{s.name}.mp3") // 1024}KB {time.time() - t:.0f}s', *s.warn, sep='\n   ' if s.warn else ' ')
    json.dump(info, open(ROOT + '/out/loops.json', 'w'))
