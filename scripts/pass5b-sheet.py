"""Join archived production WebGL views with the locked stills, outside dist/."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageOps
folder = Path(sys.argv[1])
refs = Path('references/pass5b')
pairs = {
    '01': ('launch-tube-front', 'landing-bay-red-alert'),
    '02': ('landing-bay-viper', 'landing-bay-viper-exterior'),
    '03': ('bridge-core-command', 'bridge-overhead-alert'),
    '04': ('launch-tube-rails', 'launch-tube-back'),
    '05a': ('corridor-hexagonal-bulkheads', 'corridor-decon-door'),
    '05b': ('ready-room-flight-training', 'ready-room-classroom'),
    '06': ('lounge-officers-club', 'lounge-commanders-mess-windows')
}
def shot(key):
    return Image.open(next(folder.glob(key+'-*.png'))).convert('RGB')
combo=Image.new('RGB',(1440,1800))
for i,key in enumerate(('05a','05b')):
    combo.paste(shot(key),(0,i*900))
combo.save(folder/'05-corridors-ready-room.png')
for k,group in enumerate([['01','02','04'],['05a','05b'],['03','06']]):
    out=Image.new('RGB',(1700,550*len(group)), '#111519')
    ctx=ImageDraw.Draw(out)
    for j,key in enumerate(group):
        y=j*550
        out.paste(shot(key).resize((848,530),Image.Resampling.LANCZOS),(0,y+20))
        ctx.text((16,y+2),key+'   /   FIXED CAMERA',fill='#ffd78a')
        for i,ref in enumerate(pairs[key]):
            img=ImageOps.contain(Image.open(refs/(ref+'.jpg')),(410,510))
            x=859+i*419
            out.paste(img,(x,y+20+(510-img.height)//2))
            ctx.text((x,y+3),'1978   /   '+ref,fill='#bbdfff')
    out.save(folder/f'comparison-{k+1}.jpg',quality=94)
