"""Uniform scaling at crown and lowest tread. All interior rules follow the JPEG."""
import sys, json
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
out = Path(sys.argv[1])
marks = json.loads((out/'landmarks.json').read_text())
ref = dict(crown=31, chin=161, shoulder=168, belt=371, knees=547, soles=701)
page = Image.new('RGB', (1570, 1100), '#0e161f')
draw = ImageDraw.Draw(page)
def font(n):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def panel(cx, im, mid, points, label):
    factor = 880/(points['soles']-points['crown'])
    # Same scale in both axes, measured relative to the top of the crest.
    crop = im.transform((446,950),Image.Transform.AFFINE,
      (1/factor,0,mid-223/factor,0,1/factor,points['crown']-35/factor),
      resample=Image.Resampling.BICUBIC)
    page.paste(crop,(cx-223,65))
    draw.text((cx,36),label,font=font(21),anchor='mm',fill='#eeeeee')
panel(370,Image.open('references/pass5a/centurion-propstore-1978.jpg'),371,ref,'1978   /   PROPSTORE')
render = Image.open(out/'01-centurion-proportions.png')
for i in range(2):
    panel(836+466*i,render,483+474*i,marks[i],['CHROME','COMMAND'][i])
for label, row in ref.items():
    y=100+round((row-31)*880/670)
    if label == 'shoulder':
        draw.text((8,y+37),'SHOULDERS',anchor='lm',font=font(16),fill='#ffc960')
        continue
    draw.text((8,y),'GRILLE BASE' if label=='chin' else label.upper(),anchor='lm',font=font(16),fill='#ffc960')
    for left in range(142,1525,17):
        draw.line((left,y,left+11,y),fill='#51371a',width=3)
        draw.line((left,y,left+11,y),fill='#ffba41')
    for i in range(2):
        m=marks[i]
        ym=100+round((m[label]-m['crown'])*880/(m['soles']-m['crown']))
        x=621+466*i
        draw.line((x,ym,x+34,ym),fill='#5fffea',width=4)
for i,(cx,mid,m) in enumerate([(370,371,dict(**ref,left=282,right=468)),(836,483,marks[0]),(1302,957,marks[1])]):
    factor=880/(m['soles']-m['crown'])
    y=100+round((m['shoulder']-m['crown'])*factor)+37
    tint='#5fffea' if i else '#c16e10'
    for key,side in [('left',1),('right',-1)]:
        x=round(cx+(m[key]-mid)*factor)
        draw.line((x,y-13,x,y+13),fill=tint,width=3)
        draw.line((x,y,x+side*8,y),fill=tint,width=3)
draw.text((146,1053),'DASHED   /   Costume landmarks',font=font(18),fill='#ffc960',anchor='lm')
draw.text((615,1053),'TICKS   /   Posed model',font=font(18),fill='#5fffea',anchor='lm')
draw.text((1519,1053),'Crest to tread   •   880 px',font=font(18),fill='#dddddd',anchor='rm')
page.save(out/'02-centurion-vs-ref.png')
