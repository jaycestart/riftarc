# 찍은 사진을 줄여 shots/ 에 넣는다. python tools/pack.py <사진폴더>
import sys,os
from PIL import Image
I=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','shots');os.makedirs(O,exist_ok=True)
# 게임: 쓸 사진 번호(첫 장이 카드)
P={'hanjul':[1,2,3],'stunt-bike':[1,2,3],'mirinae-raid':[1,3,2],'mirinae2':[1,3,2],'sullae-run':[1,2,3],'nyang-suspect':[1,3,2],'kkeutmal':[1,2,3],'noeul-racing':[1,2,3],'neon-ninja':[3,1,2],'ashen-crown':[1,2,3],'black-ward':[4,2,3],'backrooms':[1,2,3],'skybase':[1,2,3],'matevio':[1,2]}
for g,l in P.items():
    for k,n in enumerate(l,1):
        f=os.path.join(I,f'{g}-{n}.png')
        if not os.path.exists(f):continue
        a=Image.open(f).convert('RGB')
        if g=='sullae-run':w,h=a.size;a=a.crop((int(w*.135),int(h*.09),int(w*.865),int(h*.82)))
        a=a.resize((1120,630),Image.LANCZOS);a.save(os.path.join(O,f'{g}-{k}.webp'),quality=80)
        if k==1:a.resize((560,315),Image.LANCZOS).save(os.path.join(O,f'{g}.webp'),quality=80)
# 첫 화면의 큰 사진: HERO=1 로 찍은 폴더를 두 번째로 주면 <게임>-hero.webp 를 만든다
H={'hanjul':1,'noeul-racing':1,'stunt-bike':1,'skybase':1,'ashen-crown':1,'backrooms':3,'neon-ninja':2,'black-ward':4}
if len(sys.argv)>2:
    for g,n in H.items():
        f=os.path.join(sys.argv[2],f'{g}-{n}.png')
        if os.path.exists(f):Image.open(f).convert('RGB').resize((1920,1080),Image.LANCZOS).save(os.path.join(O,f'{g}-hero.webp'),quality=78)
