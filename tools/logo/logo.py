import os, math, random
ART=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art/')
from glyph import *
F=('hahmlet',900)
def row(items,x,y):
    """[(글자, 크기, 위아래, 다음 글자와 간격)]"""
    out=[]
    for c,s,dy,sp in items:
        if c==' ': x+=s; continue
        g,x2=text(*F,c,s,x,y+dy); out.append((c,g[0][1],g[0][2])); x=x2+sp
    return out,x
L1,_=row([('결',236,6,-18),('맞',196,0,-14),('음',196,0,-10),('이',204,4,0)],44,232)
L2,_=row([('깨',250,14,-16),('지',194,0,-14),('기',194,0,-6),(' ',22,0,0),('전',194,0,-12),('에',208,6,0)],96,446)
W,H=1120,606
def wave(x0,x1,y,amp,per,ph=0,fade=0,noise=0,seed=4,step=6):
    r=random.Random(seed); pts=[]; x=x0
    while x<=x1: k=(x-x0)/(x1-x0); pts.append((x,y+amp*(1-fade*k)*math.sin(2*math.pi*(x-x0)/per+ph)+r.uniform(-1,1)*noise*k**1.4)); x+=step
    return 'M'+' '.join(f'{a:.0f},{b:.1f}' for a,b in pts)
def star(x,y,r,k=.16):
    p=[]
    for i in range(8): a=math.pi/4*i-math.pi/2; q=r if i%2==0 else r*k; p.append(f'{x+q*math.cos(a):.1f},{y+q*math.sin(a):.1f}')
    return 'M'+'L'.join(p)+'Z'
b=L2[0][2]; kx=(b[0]+b[2])/2; Z=[(kx+34,b[1]-30),(kx+8,b[1]+52),(kx+30,b[1]+70),(kx-8,b[1]+128),(kx+16,b[1]+148),(kx-26,b[3]+34)]
zl='M'+'L'.join(f'{x:.0f},{y:.0f}' for x,y in Z); left=zl+f'L{b[0]-60:.0f},{b[3]+34:.0f}L{b[0]-60:.0f},{b[1]-30:.0f}Z'; right=zl+f'L{b[2]+40:.0f},{b[3]+34:.0f}L{b[2]+40:.0f},{b[1]-30:.0f}Z'
SH=[('0,0 22,-9 14,13',70,352,1.5,10),('0,0 14,7 1,16',42,386,1.35,40),('0,0 13,-9 15,8',88,392,1.0,-20),('0,0 10,5 -3,12',40,338,1.0,80)]
shards=''.join(f'<path d="M{p.replace(" ","L")}Z" transform="translate({x},{y}) rotate({r}) scale({k})"/>' for p,x,y,k,r in SH)
j=lambda g:' '.join(d for _,d,_ in g)
en,ew=text('cormorant-garamond',700,'Before Decoherence',76,0,0,1.5,'italic'); EX,EY=W-46-ew,556; eng=j(en)
ib=L1[-1][2]; eb=L2[-1][2]
def letters(f1,f2): return f'<use href="#t1" {f1}/><g {f2}><use href="#t2"/><g clip-path="url(#kl)" transform="translate(-5,2) rotate(-1.6 {b[0]:.0f} {b[3]:.0f})"><use href="#t3"/></g><g clip-path="url(#kr)" transform="translate(6,-3) rotate(1.4 {b[2]:.0f} {b[1]:.0f})"><use href="#t3"/></g></g>'
whole='<use href="#t1"/><use href="#t2"/><use href="#t3"/>'
# 큐비트 공: 오른쪽 위 빈자리
cx,cy,R0=ib[2]+178,146,98; th=math.radians(-52); ax,ay=cx+R0*.93*math.cos(th),cy+R0*.93*math.sin(th)
ball=f'<circle cx="{cx:.0f}" cy="{cy}" r="{R0}"/><ellipse cx="{cx:.0f}" cy="{cy}" rx="{R0}" ry="30" transform="rotate(-14 {cx:.0f} {cy})"/><ellipse cx="{cx:.0f}" cy="{cy}" rx="34" ry="{R0}" transform="rotate(-14 {cx:.0f} {cy})"/>'
wv=wave(58,EX-26,532,17,86,0,.55,9)
svg=f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="결맞음이 깨지기 전에">
<defs>
<path id="t1" d="{j(L1)}"/><path id="t2" d="{j(L2[1:])}"/><path id="t3" d="{L2[0][1]}"/><path id="en" d="{eng}"/>
<linearGradient id="a" x1="0" y1="40" x2="0" y2="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7fdcf4"/><stop offset=".5" stop-color="#2f93cf"/><stop offset="1" stop-color="#2a4a98"/></linearGradient>
<linearGradient id="b" x1="0" y1="240" x2="0" y2="470" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb0c4"/><stop offset=".48" stop-color="#ee5c8c"/><stop offset="1" stop-color="#b8327a"/></linearGradient>
<linearGradient id="o" x1="0" y1="0" x2="{W}" y2="{H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2d6fb5"/><stop offset=".55" stop-color="#7a6bc4"/><stop offset="1" stop-color="#d8548d"/></linearGradient>
<linearGradient id="r" x1="0" y1="0" x2="{W}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#38b3e0"/><stop offset=".6" stop-color="#8f86dd"/><stop offset="1" stop-color="#f2709f"/></linearGradient>
<radialGradient id="q" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#d9f1fd"/><stop offset="1" stop-color="#c9b9f1"/></radialGradient>
<clipPath id="kl"><path d="{left}"/></clipPath><clipPath id="kr"><path d="{right}"/></clipPath>
<clipPath id="g1"><path d="{wave(-10,W+10,128,9,250,step=20)}L{W+10},-20L-10,-20Z"/></clipPath><clipPath id="g2"><path d="{wave(-10,W+10,346,9,250,2,step=20)}L{W+10},200L-10,200Z"/></clipPath>
<filter id="s" x="-5%" y="-5%" width="110%" height="116%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#2b3f7e" flood-opacity=".4"/></filter>
</defs>
<g filter="url(#s)">
<circle cx="{cx:.0f}" cy="{cy}" r="{R0+9}" fill="#fff"/>
<path d="{wv}" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="url(#o)" stroke="url(#o)" stroke-width="40" stroke-linejoin="round">{whole}</g><g fill="#c94b87" stroke="#fff" stroke-width="9" stroke-linejoin="round">{shards}</g>
<use href="#en" x="{EX:.0f}" y="{EY}" fill="#fff" stroke="#fff" stroke-width="17" stroke-linejoin="round"/>
</g>
<circle cx="{cx:.0f}" cy="{cy}" r="{R0}" fill="url(#q)"/><g fill="none" stroke="url(#r)" stroke-width="5">{ball}</g>
<g stroke="#fff" stroke-width="15" stroke-linecap="round"><path d="M{cx:.0f},{cy}L{ax:.0f},{ay:.0f}"/></g><path d="M{cx:.0f},{cy}L{ax:.0f},{ay:.0f}" stroke="#ec5a8b" stroke-width="8" stroke-linecap="round"/><circle cx="{ax:.0f}" cy="{ay:.0f}" r="15" fill="#ec5a8b" stroke="#fff" stroke-width="6"/><circle cx="{cx:.0f}" cy="{cy}" r="7" fill="#28508f"/>
<path d="{wv}" fill="none" stroke="url(#r)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="#fff" stroke="#fff" stroke-width="28" stroke-linejoin="round">{whole}</g>
<g stroke-width="7" stroke-linejoin="round">{letters('fill="#1f3a7c" stroke="#1f3a7c"','fill="#8d2263" stroke="#8d2263"')}</g>
{letters('fill="url(#a)"','fill="url(#b)"')}<g fill="#f47fa5">{shards}</g>
<g clip-path="url(#g1)" opacity=".36"><use href="#t1" fill="#fff"/></g><g clip-path="url(#g2)" opacity=".32">{letters('fill="none"','fill="#fff"')}</g>
<use href="#en" x="{EX:.0f}" y="{EY}" fill="#2f4688"/>
<g fill="#fff" stroke="#f3b63f" stroke-width="3.5" stroke-linejoin="round"><path d="{star(ib[2]+36,ib[1]-2,42)}"/><path d="{star(cx+R0+12,cy+R0-6,26)}"/><path d="{star(30,298,24)}"/></g>
</svg>"""
open(ART+'logo.svg','w').write(svg); print(len(svg)//1024,'KB',[round(v) for v in ib],[round(v) for v in eb],round(EX),round(cx+R0))
