"""Proof sheet layout. Reference photography stays outside the game."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps, ImageFont
import sys
out=Path(sys.argv[1])
base=Path('references/planetary')
sheet=Image.new('RGB',(1920,3110),'#08121f')
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24)
def place(path,x,y,w,h):
    im=ImageOps.contain(Image.open(path).convert('RGB'),(w,h),Image.Resampling.LANCZOS)
    sheet.paste(im,(x+(w-im.width)//2,y+(h-im.height)//2))
for i,(label,names) in enumerate([
    ('CHROME + GOLD COMMAND',['1978-chrome-centurion-screen-closeup','1978-gold-command-centurion-screen','1978-chrome-centurion-with-rifle','1978-gold-command-centurion-eaglemoss']),
    ('CAPRICA',['caprica-1978-plaza-obelisks-attack','caprica-1978-peace-plaza']),
    ('KOBOL',['kobol-1978-pyramids-blue-beam','kobol-1978-tomb-glyphs']),
    ('CARILLON',['carillon-1978-ovion-mines','carillon-1978-basestar-over-surface']),
    ('COLONIAL SIDEARM  /  IPHONE',['1978-colonial-blaster-replica','1978-colonial-laser-pistol-resistance'])
]):
    y=16+i*620
    draw.text((28,y),'0'+str(i+1)+'    '+label,font=font,fill='#ffbf51')
    draw.text((1000,y),'SIMULATOR     /     PASS 04',font=font,fill='#b6e8f0')
    for j,name in enumerate(names):
        if i==0:place(next(base.rglob(name+'.jpg')),20+(j%2)*465,y+42+(j//2)*280,455,272)
        else:place(next(base.rglob(name+'.jpg')),20+j*465,y+42,455,560)
    place(next(out.glob('0'+str(i+1)+'-*.png')),970,y+42,920,562)
    draw.line((24,y+605,1896,y+605),fill='#445368')
sheet.save(out/'06-contact-sheet.png')
