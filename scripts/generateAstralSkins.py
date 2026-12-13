"""Generate aligned, display-only NYR sprites. X+ is forward."""
from pathlib import Path
from math import sin,cos,pi
themes = {
 'couronne_solaire': ('#431e32','#a44d35','#ed9c58','#de651d','#ffd758','#fff7cc','#e39252'),
 'faille_du_vide': ('#08091c','#1c1c47','#584571','#7952ac','#e79cff','#f8e6ff','#35185e'),
 'eclipse': ('#080d26','#232e69','#526aca','#bd874b','#ffe398','#fff8d3','#35316f'),
 'aurore': ('#06182c','#193f61','#23758a','#7461b5','#70efda','#efffee','#634391'),
 'obsidienne': ('#140e20','#3b2a46','#77627d','#c4452a','#ff9b4b','#ffeaad','#6f292c'),
}
forms = ('eclat','spectre','nocturne','devoreur')
root = Path(__file__).resolve().parents[1] / 'assets/images/astral'
def path(d,f,s='none',w=1,o=1):
 return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" opacity="{o}" stroke-linejoin="round" stroke-linecap="round"/>'
def ellipse(x,y,rx,ry,c,o=1):
 return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{o}"/>'
def gem(x,y,k,c):
 return path(f'M{x-k} {y}l{k} {-k*.48} {k} {k*.48} {-k} {k*.75}Z',c)
def wrap(body,w,h,p):
 a,b,c,m,l,eye,v=p
 def grad(id,colors,coords=None):
  xs,ys,xe,ye=coords or ('0%','0%','67%','98%')
  return f'<linearGradient id="{id}" x1="{xs}" y1="{ys}" x2="{xe}" y2="{ye}">'+''.join(f'<stop offset="{i/(len(colors)-1):.2f}" stop-color="{color}"/>' for i,color in enumerate(colors))+'</linearGradient>'
 d=grad('shell',[c,b,a])+grad('plate',[c,b,v,a],('70%','0%','20%','100%'))+grad('edge',[eye,l,m],('100%','15%','10%','85%'))+grad('vein',[v,m,l],('0%','25%','100%','60%'))+grad('snout',[c,b,a],('95%','12%','3%','95%'))
 return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{d}</defs>{body}</svg>\n'
def crown(theme,k,p):
 _,_,_,m,l,eye,_=p
 if theme=='couronne_solaire':
  orb=ellipse(90,39,4+k*1.25,4+k*1.25,'url(#edge)')
  if k:
   for i in range(5+k):
    a=2*pi*i/(5+k)
    r=7+k*1.1
    x=90+cos(a)*r;y=39+sin(a)*r
    orb+=path(f'M{x:.1f} {y:.1f}l{cos(a)*(3+k):.1f} {sin(a)*(3+k):.1f}','none',eye,.9)
  return orb
 if theme=='faille_du_vide':
  return path(f'M{101+k} 39L92 {31-k} 94 37 81 {41+k} 86 44 71 {43+k} 84 39 87 36Z','url(#edge)',eye,.65)+gem(96,39,2+k*.5,eye)
 if theme=='eclipse':
  q=['M97 39 Q89 31 79 32 Q86 33 90 38L84 41Q91 45 97 39Z',
     'M99 39Q88 27 75 29Q87 30 88 38Q85 43 75 48Q90 50 99 39Z',
     'M101 39Q92 22 71 24Q86 26 88 38Q86 47 70 53Q92 55 101 39Z',
     'M103 39Q93 19 67 21Q84 25 86 39Q84 51 66 57Q94 59 103 39Z'][k]
  return path(q,'url(#edge)',eye,.52)+('' if not k else gem(97,39,2+k,eye))
 if theme=='aurore':
  return path(f'M99 39 Q{88-k*3} {29-k*2} {82-k*4} 37Q83 39 74 {40+k*2}Q90 {42+k} 99 39Z','url(#edge)',eye,.58)+path(f'M82 41Q86 {44+k} 96 40','none',l,.65)
 return path(f'M{79-k*3} 39L{87-k} {33-k} 100 39 {87-k} {45+k}Z','url(#edge)',l,.6)+gem(91,39,2+k,eye)
def head(n,k,p):
 a,b,c,m,l,eye,v=p
 s=path('M21 39Q31 25 57 29Q69 23 84 26Q103 26 114 34L116 39L114 44Q101 52 84 52Q64 53 53 49Q30 54 21 39Z','url(#shell)',c,1.24)
 for y in (1,-1):
  flip='' if y==1 else ' transform="translate(0 78) scale(1 -1)"'
  spikes=path(f'M84 35Q63 {22-k*2} {35-k*4} {18-k*3} L{42-k*5} {33-k}Q60 37 84 35Z','url(#plate)',c,.8)
  if k:
   spikes+=path(f'M76 33Q66 {14-k*2} {43-k*3} {13-k*3}Q52 {21-k} 47 27Q58 35 76 33Z','url(#shell)',m,.75)
   spikes+=path(f'M72 30Q64 {15-k*2} {43-k*3} {13-k*3}Q64 {21-k*2} 72 30Z','url(#vein)','none',1,.75)
  if k>=2:
   spikes+=path(f'M64 29Q49 {15-k*2} {21-k*4} {13-k*2}Q36 {20-k} 34 29Q51 34 64 29Z','url(#plate)',l,.65)
  if k==3:
   spikes+=path('M58 31Q43 10 5 5Q24 14 26 24Q39 34 58 31Z','url(#edge)',l,.75)
   spikes+=path('M58 31Q44 21 27 20L30 26Q47 34 58 31Z',b,c,.7)
  face=path('M110 36Q101 25 86 26L66 32Q84 31 93 37L105 39Z','url(#snout)',c,.66)
  face+=path('M103 34Q94 31 86 31L93 36Q99 36 103 34Z',a,m,1.25)
  face+=path('M100 34Q94 32 89 32L94 35Q98 35 100 34Z',eye,l,.68)
  face+=ellipse(96,33.6,.68,1.3,a)
  face+=path(f'M77 33Q68 {27-k} {52-k*3} {26-k}Q66 29 74 35Z','url(#vein)')
  if k>=2:
   face+=path('M87 31L77 28L70 30','none',l,.65,.9)+gem(62,30,2,eye)
  s+=f'<g{flip}>{spikes}{face}</g>'
 s+=path('M114 39L109 35L104 35L101 39L104 43L109 43Z','url(#plate)',m,.52)
 s+=path('M111 37L113 38M111 41L113 40','none',a,1)
 return wrap(s+crown(n,k,p),122,78,p)
def scale(n,k,i,p):
 a,b,c,m,l,eye,v=p
 s=path('M86 24Q75 8 52 7Q28 9 5 25Q28 45 52 43Q80 41 86 24Z','url(#shell)',c,.86)
 s+=path(f'M82 24Q73 {8-k} 50 {10-k}Q28 {10-k} {5+i*4} {18-k}Q23 27 48 31Q71 29 82 24Z','url(#plate)',b,.74)
 s+=path(f'M78 25Q56 {24+i} {15+i*3} 36Q40 44 60 39Q71 36 78 25Z','url(#shell)',b,.74)
 s+=path(f'M80 23Q63 {11-k} 49 {14-k}Q31 {18-k} {11+i*3} {20-k}Q48 {28+k} 80 23Z','url(#plate)',c,.65)
 if n=='couronne_solaire':
  s+=path(f'M82 23Q61 {10-k} 46 {15-k}Q27 {10-k} 12 {19-k}Q36 23 49 24Q65 19 82 23Z','url(#edge)',eye,.65)
  if k>=1:s+=gem(52+i*3,26,2+k,eye)
 elif n=='faille_du_vide':
  s+=path(f'M79 23L67 22 58 26 49 {16-k} 40 22 31 16 17 20 M58 26L45 31L31 28','none',l,1.1+k*.36,.9)
  if k>=2:s+=path(f'M79 23L67 22 58 26 49 {16-k} 40 22 31 16','none',eye,.68)
 elif n=='obsidienne':
  s+=path(f'M74 24L61 21L53 24 48 {16-k} 33 {16+i} 29 {13-k} M53 24L44 28L29 28','none',l,1+.65*k,.7+.1*k)
 elif n=='aurore':
  s+=path(f'M77 24Q66 {18-k} 51 {19-k}Q27 {21-k} 13 {16-k}Q26 {25+k} 50 22Q64 20 77 24Z','url(#edge)',l,.48)
 else:
  s+=path(f'M77 24Q62 {11-k} 46 {16-k}Q65 16 70 22Q64 27 52 {29+k}Q71 29 77 24Z','url(#edge)',m,.5)
 if k>=2:
  s+=gem(61+i*4,25,2+k*.6,eye)
 if k==3:
  s+=path('M53 12Q36 6 16 5L31 16Z','url(#edge)',m,.5)+path('M47 36Q36 45 15 46L25 37Z','url(#vein)',m,.5)
 return wrap(s,92,50,p)
def tail(n,k,p):
 a,b,c,m,l,eye,v=p
 s=path('M110 29Q95 13 74 17Q48 23 22 28Q45 37 72 41Q96 44 110 29Z','url(#shell)',c,.9)
 s+=path('M109 29Q81 20 67 24Q44 27 27 28Q62 39 78 34Z','url(#plate)',m,.55)
 for i in range(k+1):
  x=80-i*10
  s+=path(f'M{x+13} 28Q{x+3} {12-i} {x-9} {15-i}Q{x-4} 23 {x+4} 27Q{x-3} 32 {x-16} {35+i}Q{x+5} {39+i} {x+13} 28Z','url(#plate)',c,.65)
 if n=='couronne_solaire':
  x=26-k*1.7;r=4+k*2.35
  s+=ellipse(x,29,r,r,'url(#edge)')
  for i in range(6+k):
   a=2*pi*i/(6+k);ra=r+2
   s+=path(f'M{x+cos(a)*ra:.1f} {29+sin(a)*ra:.1f}l{cos(a)*(3+k):.1f} {sin(a)*(3+k):.1f}','none',eye,1.03)
 elif n=='faille_du_vide':
  s+=path(f'M46 28L{29-k*2} {15-k*2} {31-k} 28 {11-k} {27+k} {20-k} {40+k*2}Z','url(#vein)',l,1.1)
  s+=path(f'M45 28L{29-k} 29 {15-k} {31+k}','none',eye,1.25)
 elif n=='eclipse':
  s+=path(f'M43 28Q{27-k*2} {14-k*3} {12-k*2} {14-k*3}Q{24-k*2} {20-k} {25-k*2} 28Q25 37 {9-k} {43+k*3}Q27 {43+k} 43 28Z','url(#edge)',eye,.75)
  if k>=2: s+=gem(20,29,3+k,eye)
 elif n=='aurore':
  s+=path(f'M49 27Q34 {11-k*3} {11-k*2} {13-k*3}Q24 19 26 27Q24 36 {9-k} {45+k*3}Q38 {42+k} 49 27Z','url(#vein)',l,1.1)
  s+=path('M44 28Q31 24 18 18Q25 28 12 41Q35 36 44 28Z','url(#edge)')
 else:
  s+=path(f'M45 27L{28-k} {14-k*2} {10-k} {24-k} {20-k} {43+k*2}Z','url(#vein)',l,1)
  s+=path('M41 27L27 24L14 25L24 35Z','url(#edge)',m,.65)
 return wrap(s,122,60,p)

for name,palette in themes.items():
 for k,form in enumerate(forms):
  directory=root/name
  directory.mkdir(parents=True,exist_ok=True)
  (directory/f'{form}_tete.svg').write_text(head(name,k,palette))
  (directory/f'{form}_queue.svg').write_text(tail(name,k,palette))
  for i in range(3):
   (directory/f'{form}_ecaille_0{i+1}.svg').write_text(scale(name,k,i,palette))
