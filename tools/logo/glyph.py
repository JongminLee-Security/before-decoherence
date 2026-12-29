import re, os, functools
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'node_modules/@fontsource/')
@functools.lru_cache(None)
def faces(f,w,st='normal'):
    p=f'{R}{f}/{w}{"-italic" if st=="italic" else ""}.css'; s=open(p).read(); out=[]
    for b in re.findall(r'@font-face \{(.*?)\}',s,re.S):
        u=re.search(r'url\(\./(files/[^)]*\.woff2)\)',b); r=re.search(r'unicode-range: ([^;]*);',b); rs=[]
        if r:
            for x in r[1].split(','):
                x=x.strip()[2:]; a,_,z=x.partition('-'); rs.append((int(a,16),int(z or a,16)))
        out.append((f'{R}{f}/{u[1]}',rs))
    return out
@functools.lru_cache(None)
def ft(p): return TTFont(p)
def find(f,w,c,st='normal'):
    for p,rs in faces(f,w,st):
        if (not rs or any(a<=ord(c)<=z for a,z in rs)) and ord(c) in ft(p).getBestCmap(): return ft(p)
    raise KeyError((f,c))
def text(f,w,s,size,x=0,y=0,sp=0,st='normal'):
    """글자마다 (글자, 경로, 상자) 목록과 끝 x"""
    out=[]
    for c in s:
        if c==' ': x+=size*.28+sp; continue
        t=find(f,w,c,st); g=t.getBestCmap()[ord(c)]; gs=t.getGlyphSet(); k=size/t['head'].unitsPerEm; pen=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')); gs[g].draw(TransformPen(pen,(k,0,0,-k,x,y))); bp=BoundsPen(gs); gs[g].draw(bp); b=bp.bounds or (0,0,0,0); out.append((c,pen.getCommands(),(x+b[0]*k,y-b[3]*k,x+b[2]*k,y-b[1]*k))); x+=gs[g].width*k+sp
    return out,x
