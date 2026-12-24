# Puts each channel's text, film and pictures into its own folder and zip: python store/promo/packs.py <about folder with the films>
import pathlib,shutil,sys,zipfile
from PIL import Image,ImageFilter
here=pathlib.Path(__file__).parent;s=here.parent;about=pathlib.Path(sys.argv[1]);out=here/'packs'
ko,en,zh,st=s/'ko-KR',s/'en-US',s/'zh-CN',s/'stove'
web=lambda d,*n:{f'{i+1}.jpg':d/f'web-screen-{k}-1920x1080.jpg' for i,k in enumerate(n)}
P={
'01_쇼츠-릴스-틱톡':{'영상.mp4':about/'mobile-ko.mp4','표지.png':ko/'1.png'},
'02_X':{'영상.mp4':about/'web-ko.mp4','쉼터.png':ko/'4.png'},
'03_인스타그램':{},
'04_유튜브':{'영상.mp4':about/'web-ko.mp4','썸네일.png':ko/'web-thumb-1280x720.png'},
'05_인디게임-커뮤니티':web(ko,1,2,4),
'06_등산-커뮤니티':{'북한산.jpg':ko/'web-screen-1-1920x1080.jpg','설악산.jpg':ko/'web-screen-2-1920x1080.jpg','월출산.jpg':ko/'web-screen-3-1920x1080.jpg'},
'07_Reddit-itch-영어':{'video.mp4':about/'web-en.mp4',**web(en,1,2,4)},
'08_중국어':{'영상.mp4':about/'mobile-zh.mp4','표지.png':zh/'1.png'},
'09_스토브-출시일':{'영상.mp4':about/'web-ko.mp4','정사각.png':st/'square-1000.png','가로.png':st/'wide-1514x852.png'}}
for n,files in P.items():
    d=out/n;d.mkdir(parents=True,exist_ok=True)
    # utf-8-sig: Notepad and phones show Korean correctly.
    (d/'글.txt').write_text((here/'posts'/(n+'.txt')).read_text(encoding='utf-8'),encoding='utf-8-sig')
    for t,f in files.items():shutil.copyfile(f,d/t)
    if n.startswith('03'):
        for i in range(1,7): # Instagram shows 4:5 at most, so the tall pictures sit whole on a soft copy of themselves.
            im=Image.open(ko/f'{i}.png').convert('RGB');bg=im.resize((1080,1920)).crop((0,285,1080,1635)).filter(ImageFilter.GaussianBlur(40))
            f=im.resize((759,1350),Image.LANCZOS);bg.paste(f,((1080-759)//2,0));bg.save(d/f'{i}.png')
    with zipfile.ZipFile(out/(n+'.zip'),'w',zipfile.ZIP_STORED) as z:
        for f in sorted(d.iterdir()):z.write(f,f'{n}/{f.name}')
    print(n,[f.name for f in sorted(d.iterdir())],round((out/(n+'.zip')).stat().st_size/1e6,1),'MB')
