#!/usr/bin/env python3
# نور: بيولّد أيقونات التطبيق (عنبري + كريمي) من هندسة علامة الشروق. التشغيل: python3 scripts/make-icons.py
from PIL import Image, ImageDraw
import math
AMBER=(194,65,12,255); CREAM=(255,246,230,255)
RAYS=[((29,60),(20,60)),((31.81,49.5),(17.09,41)),((39.5,41.81),(34,32.29)),((50,39),(50,14)),((60.5,41.81),(66,32.29)),((68.19,49.5),(82.91,41)),((71,60),(80,60))]
def mark(size, scale, color, canvas):
    S=size*4; im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    k=S*scale/100; off=(S-100*k)/2
    P=lambda x,y:(off+x*k, off+y*k)
    r=9.5*k; cx,cy=P(50,60); d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=color)
    w=6*k
    def line(a,b):
        (x1,y1),(x2,y2)=P(*a),P(*b); dx,dy=x2-x1,y2-y1; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L
        x1-=ux*w/2;y1-=uy*w/2;x2+=ux*w/2;y2+=uy*w/2; nx,ny=-uy*w/2,ux*w/2
        d.polygon([(x1+nx,y1+ny),(x2+nx,y2+ny),(x2-nx,y2-ny),(x1-nx,y1-ny)],fill=color)
    for a,b in RAYS: line(a,b)
    line((12,74),(88,74))
    return im
def icon(size, scale, bg, fg, rounded=False):
    S=size*4; base=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(base)
    if bg:
        if rounded: d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*.22),fill=bg)
        else: d.rectangle([0,0,S-1,S-1],fill=bg)
    base.alpha_composite(mark(size,scale,fg,None)); return base.resize((size,size),Image.LANCZOS)
out='assets/icons/'
for n,s in [(512,512),(1024,1024),(192,192),(180,180),(48,48),(32,32)]:
    icon(s,.78 if s>=48 else .9,AMBER,CREAM).save(out+f'icon-{n}.png')
icon(512,.78,AMBER,CREAM,True).save(out+'icon-rounded-512.png')
icon(512,.56,AMBER,CREAM).save(out+'icon-maskable-512.png')
icon(512,.78,None,(0,0,0,255)).save(out+'icon-monochrome-512.png')
print('ok')
