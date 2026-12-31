"""Assemble unwarped comparison plates, outside the production web root."""
from pathlib import Path
from sys import argv
from PIL import Image, ImageDraw, ImageFont, ImageOps

folder = Path(argv[1])
refs = Path("references/pass6")
studio = (25,28,33)
def read(name):
    return Image.open(folder/(name+".png")).convert("RGB")

pair = Image.new("RGB",(1600,1692),studio)
pair.paste(read("side"))
pair.paste(read("rear"),(0,692))
pair.save(folder/"03-viper-side-rear.png")

sheet = Image.new("RGB",(2000,2840),studio)
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype("DejaVuSans.ttf",25)
for i, (x,title) in enumerate([(20,"1978   /   THE PROP GALLERY    •    FILMING MINIATURE"),(1020,"PASS 6   /   SIMULATOR    •    COLONIAL VIPER")]):
    draw.text((x,22),title,fill="#e7e1d7",font=font)
for row,(ref,shot) in enumerate([("5","side"),("6","below"),("","02-viper-front-3q"),("3","rear")]):
    path = refs / ("propgallery-miniature-vipermincro22"+("-"+ref if ref else "")+".jpg")
    for i,picture in enumerate([Image.open(path),read(shot)]):
        pic=ImageOps.contain(picture,(984,652),Image.Resampling.LANCZOS)
        y=68+row*678
        sheet.paste(pic,(i*1000+(1000-pic.width)//2,y+(652-pic.height)//2))
        draw.line((0,y+665,2000,y+665),fill="#505257",width=2)
draw.text((18,2788),"Reference pack    /    propgallery-miniature-vipermincro22    •    -5, -6, front, -3     /     Studio views retain perspective and gear configuration",font=font,fill="#cdc7bc")
sheet.save(folder/"04-viper-vs-ref.png")
