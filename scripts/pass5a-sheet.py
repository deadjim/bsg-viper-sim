"""Compare full frames with local source material outside of dist."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps, ImageFont
import sys

out=Path(sys.argv[1])
base=Path('references')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
groups = [
  ('CHROME & COMMAND',['centurion-sf-worlds','1978-gold-command-centurion-screen','centurion-propstore-1978','1978-gold-command-centurion-costume']),
  ('CAPRICA',['caprica-1978-plaza-obelisks-attack','caprica-serina-1978','caprica-1978-burning-street','Classic_Viper_side_view']),
  ('KOBOL',['kobol-1978-pyramids-blue-beam','kobol-1978-tomb-glyphs']),
  ('CARILLON',['carillon-1978-ovion-mines','carillon-1978-basestar-over-surface']),
  ('SPACE',['canopy','1978-galactica-filming-miniature-114','director','hsi']),
  ('ENTRY',['canopy','caprica-1978-plaza-obelisks-attack']),
  ('TOUCH',['canopy','kobol-1978-pyramids-blue-beam'])
]
for part, rows in [('worlds',groups[:4]),('flight',groups[4:])]:
    sheet=Image.new('RGB',(2000,700*len(rows)),'#0b0f14')
    draw=ImageDraw.Draw(sheet)
    def place(path,x,y,w,h):
        im=ImageOps.contain(Image.open(path).convert('RGB'),(w,h),Image.Resampling.LANCZOS)
        sheet.paste(im,(x+(w-im.width)//2,y+(h-im.height)//2))
    for k,(label,names) in enumerate(rows):
        n=groups.index((label,names))+1
        y=10+k*700
        draw.text((18,y),label+'   /   REFERENCE',font=font,fill='#ffc269')
        draw.text((976,y),'0'+str(n)+'   /   PASS 5A',font=font,fill='#bedee7')
        h=313 if len(names)==4 else 630
        for j,name in enumerate(names):
            place(next(base.rglob(name+'.jpg')),12+(j%2)*474,y+42+(j//2)*316,468,h)
        place(next(out.glob('0'+str(n)+'-*.png')),970,y+42,1014,635)
        draw.line((10,y+683,1990,y+683),fill='#41505b')
    sheet.save(out/('comparison-'+part+'.jpg'),quality=94)
