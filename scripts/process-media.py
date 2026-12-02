import glob,os,json,subprocess,sys
from PIL import Image,ImageOps
import pillow_heif; pillow_heif.register_heif_opener()
SRC=sys.argv[1]; OUT=sys.argv[2]
def imgs(d): return sorted(f for f in glob.glob(SRC+'/'+d+'/*') if f.lower().split('.')[-1] in ('jpg','jpeg','png','heic'))
EVENTS=[
 dict(id='municipal-rio-2025',dir='Fotos diversas 2025',drop=[1,9,11,23,24],title='Theatro Municipal do Rio de Janeiro',place='Theatro Municipal do Rio de Janeiro',year='2025',section='municipal-rio-2025'),
 dict(id='quebra-nozes-2025',dir='Quebra Nozes 2025',drop=[4],title='O Quebra-Nozes',place='Rio de Janeiro',year='2025',section='quebra-nozes-2025'),
 dict(id='carmina-burana-2026',dir='Carmina Burana 09 04 2026',drop=[5],title='Carmina Burana',place='Theatro Municipal do Rio de Janeiro',year='2026',date='9 de abril de 2026',section='municipal-rio-2026'),
 dict(id='deborah-colker-2026',dir='Fotos 2026/Deborah Colker - Remix 2026',drop=[],title='Cia Deborah Colker',place='Theatro Municipal do Rio de Janeiro',year='2026',date='5 de junho de 2026',section='municipal-rio-2026'),
 dict(id='comedia-no-ventilador-2026',dir='Fotos 2026/Com#U00e9dia no Ventilador 2026',drop=[],title='Comédia no Ventilador',place='Theatro Municipal de Niterói',year='2026',date='24 de maio de 2026',section='municipal-niteroi-2026'),
 dict(id='whitney-forever-2026',dir='Fotos 2026/Whitney Forever 2026',drop=[],title='Whitney Forever',place='Theatro Municipal de Niterói',year='2026',date='12 de junho de 2026',section='municipal-niteroi-2026'),
 dict(id='rock-in-rio-2026',dir='Fotos Rock In Rio 2026',drop=[5,34,57],title='Rock in Rio 2026',place='Cidade do Rock',year='2026',section='rock-in-rio-2026'),
]
VIDEOS=[
 dict(id='rock-in-rio-2026-destaque',src='Fotos Rock In Rio 2026/IMG_1186.MOV',event='rock-in-rio-2026',title='A Nação de Abraão no Rock in Rio 2026'),
 dict(id='rock-in-rio-2026-roda-gigante',src='Fotos Rock In Rio 2026/IMG_1287.MOV',event='rock-in-rio-2026',title='Noite na Cidade do Rock'),
 dict(id='rock-in-rio-2026-palco',src='Fotos Rock In Rio 2026/WhatsApp Video 2026-09-15 at 16.23.25.mp4',event='rock-in-rio-2026',title='Roda-gigante do Rock in Rio'),
 dict(id='comedia-no-ventilador-2026',src='Videos 2026/Comedia no Ventilador Municipal de Niteroi 2026 video .mp4',event='comedia-no-ventilador-2026',title='Comédia no Ventilador'),
 dict(id='comedia-no-ventilador-2026-palco',src='Fotos 2026/Com#U00e9dia no Ventilador 2026/Video Municipal de Niteroi Comedia no Ventilador .mp4',event='comedia-no-ventilador-2026',title='Comédia no Ventilador, no palco'),
 dict(id='deborah-colker-2026',src='Videos 2026/Municipal do Rio de Janeiro Deborah Colker video.mp4',event='deborah-colker-2026',title='Cia Deborah Colker no Municipal'),
 dict(id='deborah-colker-2026-2',src='Videos 2026/Video 2 Deborah Colker .mp4',event='deborah-colker-2026',title='Público da Cia Deborah Colker'),
 dict(id='deborah-colker-2026-remix',src='Videos 2026/Video Remix.mp4',event='deborah-colker-2026',title='Remix, Cia Deborah Colker'),
 dict(id='whitney-forever-2026',src='Videos 2026/Video Whitney Forever 12 de Junho de 2026 Municipal de Niteroi.mp4',event='whitney-forever-2026',title='Whitney Forever'),
]
def save(im,path,maxside,q):
    im=im.copy(); im.thumbnail((maxside,maxside),Image.LANCZOS); im.save(path,'WEBP',quality=q,method=6); return im.size
media=[]
for e in EVENTS:
    os.makedirs(f'{OUT}/media/{e["id"]}',exist_ok=True)
    n=0
    for i,f in enumerate(imgs(e['dir'])):
        if i in e['drop']: continue
        n+=1; im=ImageOps.exif_transpose(Image.open(f)).convert('RGB')
        base=f'media/{e["id"]}/{n:02d}'
        w,h=save(im,f'{OUT}/{base}.webp',1600,76); save(im,f'{OUT}/{base}-p.webp',640,68)
        media.append(dict(type='image',event=e['id'],src=base+'.webp',thumb=base+'-p.webp',w=w,h=h,orig=os.path.relpath(f,SRC),n=i))
for v in VIDEOS:
    ev=v['event']; os.makedirs(f'{OUT}/media/{ev}',exist_ok=True); base=f'media/{ev}/video-{v["id"]}'
    src=f'{SRC}/{v["src"]}'
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-vf',"scale='min(720,iw)':-2",'-c:v','libx264','-crf','27','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart',f'{OUT}/{base}.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss','1.5','-i',src,'-frames:v','1',f'/tmp/_p.png'],check=True)
    im=Image.open('/tmp/_p.png').convert('RGB'); w,h=save(im,f'{OUT}/{base}.webp',1280,74)
    media.append(dict(type='video',event=ev,src=base+'.mp4',poster=base+'.webp',w=w,h=h,title=v['title'],id=v['id'],orig=v['src']))
json.dump(dict(events=EVENTS,media=media),open(f'{OUT}/_manifest.json','w'),ensure_ascii=False,indent=1)
print(len(media))
