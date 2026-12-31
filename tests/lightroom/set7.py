# Developer-only: the seventh set, everything that was still open, so that it has to be asked for only once. Small pictures (448 px) without a number strip; the file name says which one it is. Numbers start at 1216.
#   Highlights, Shadows and Clarity on many more photos; Contrast, Whites and Blacks, which look at the whole photo too; amounts between 0 and 100; two tools at once (which one comes first); whole looks as people make them;
#   the color chart with small and very large amounts; one picture of 26 megapixels.
#   python3 set7.py photos7.json   {"R00":"path",...,"Q00":"path",...,"big":"path"} (never commit it or the photos). Makes set7/, png7/, set7.json (number -> picture and settings) and the zip files.
import sys,os,io,json,shutil,zipfile,xml.dom.minidom;import numpy as np;from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));PH=json.load(open(sys.argv[1]));open('none.json','w').write('{}');sys.argv[1:]=['none.json']
import set as s1
BAG=['Apple','Banana','Cherry','Lemon','Mango','Orange'];SIZE=448
R=sorted(k for k in PH if k[0]=='R');Q=sorted(k for k in PH if k[0]=='Q');O=sorted(k for k in PH if k[0] in'XP');J=[]
def add(on,look,bag=None):J.append(dict(n=1216+len(J),on=on,look=look,bag=bag))
S=lambda k,vs:[{k:v} for v in vs]
for w in Q+R:
    for k in(dict(hi=-100),dict(sh=100),dict(cl=100)):add(w,k)
for w in Q+R[::3][:30]:
    for k in S('co',(-100,100))+S('wh',(-100,100))+S('bl',(-100,100)):add(w,k)
T3=['Q05','R51','R66'];T4=['Q05','Q00','Q13','R45']   # a dark, a middle and a bright photo with all levels in it for amounts, four for pairs
for w in T3:
    for k in S('co',(-75,-50,-25,25,50,75))+S('wh',(-75,-50,-25,25,50,75))+S('bl',(-75,-50,-25,25,50,75))+S('dh',(-50,20,50)):add(w,k)
for w in O:
    for h,s in((-100,50),(-50,100),(-50,50),(100,100),(-100,-100),(100,-100)):add(w,dict(hi=h,sh=s))
PAIR=[dict(co=100,hi=-100),dict(co=100,sh=100),dict(co=100,ex=1),dict(co=100,ex=-1),dict(co=100,dh=100),dict(co=100,cl=100),dict(co=100,wh=100),dict(co=100,bl=-100),dict(co=100,te=100),dict(co=100,sa=-100),
      dict(wh=100,hi=-100),dict(wh=100,ex=-1),dict(bl=-100,sh=100),dict(bl=-100,ex=1),dict(wh=50,bl=-50)]
for w in T4:
    for k in PAIR:add(w,k)
r=np.random.default_rng(7)
def look():   # what people do: most sliders a little, some not at all
    k={}
    for n,a,b,p in(('ex',-.8,.8,.8),('co',-35,35,.8),('hi',-90,10,.8),('sh',-10,80,.8),('wh',-25,25,.6),('bl',-35,25,.6),('te',-20,20,.7),('ti',-10,12,.5),('vi',-20,40,.7),('sa',-20,15,.5),('tx',-20,30,.4),('cl',-15,35,.5),('dh',-10,25,.4)):
        if r.random()<p:v=r.uniform(a,b);k[n]=round(v,2) if n=='ex' else int(round(v))
    if r.random()<.35:k.update(g1h=int(r.integers(190,250)),g1s=int(r.integers(5,25)),g3h=int(r.integers(25,60)),g3s=int(r.integers(5,25)))
    if r.random()<.35:
        for c in r.permutation(8)[:3]:k['hsl'[r.integers(3)]+str(c)]=int(r.integers(-40,41)) or 10
    if r.random()<.25:k['cu']=[[0,int(r.integers(0,25))],[64,int(r.integers(52,72))],[192,int(r.integers(186,206))],[255,int(r.integers(240,256))]]
    return{a:b for a,b in k.items() if b}
for w in(Q+R)[::5][:24]:
    for _ in(0,1):add(w,look())
two=dict(g1h=220,g1s=70,g3h=40,g3s=70);C=S('ex',(-5,-4,-2,-1,-.5,-.25,.25,.5,1,2,4,5))+S('te',(-80,-50,-20,-10,10,20,50,80))+S('ti',(-80,-50,-20,-10,10,20,50,80))+S('vi',(-75,-25,25,75))+S('sa',(-75,75))
C+=S('co',(-75,-25,25,75))+S('wh',(-75,-25,25,75))+S('bl',(-75,-25,25,75))+[dict(two,gB=v) for v in(-100,-30,30,100)]+[dict(two,gb=v) for v in(25,75)]+S('dh',(-100,100))
C+=[dict(te=100,ex=1.5),dict(te=-100,ex=-1.5),dict(te=66,ti=66),dict(te=66,ti=-66),dict(te=-66,ti=66),dict(te=-66,ti=-66),dict(sa=100,ex=1.5),dict(vi=100,sa=-50),dict(sa=50,co=50),dict(wh=100,ex=-1.5),dict(co=100,ex=1),dict(sa=50,**{'s%d'%i:50 for i in range(8)}),dict(h0=50,s0=50,l0=-50,h5=-50,s5=50,l5=50)]
for k in C:add('chart',k,'Orange')
add('big',dict(cl=100),'Orange')
def pic(p,size=SIZE):
    i=Image.open(p).convert('RGB');s=size/max(i.size);w,h=[max(8,round(v*s/8)*8) for v in i.size];return i.resize((w,h),Image.LANCZOS if s<1 else Image.BICUBIC)
if __name__=='__main__':
    for d in('set7','png7'):shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    def heavy(i,q=(93,100)):
        for v in q:b=io.BytesIO();i.save(b,'JPEG',quality=v,subsampling=0);i=Image.open(b)
        return len(b.getvalue())
    I={w:pic(PH[w],6240 if w=='big' else SIZE) for w in{j['on'] for j in J}-{'chart'}};M={w:heavy(i) for w,i in I.items()};small=[j for j in J if not j['bag']];all_=sum(M[j['on']] for j in small);t=0
    for j in small:j['bag']=BAG[int(t/all_*(len(BAG)-1))];t+=M[j['on']]   # every folder's exports weigh about the same: they have to fit into one zip of less than 28 MB
    for j in J:
        d='set7/'+j['bag'];os.makedirs(d,exist_ok=True);x=s1.xmp(j['look']);xml.dom.minidom.parseString(x[x.index(b'<x:'):x.rindex(b'<?xpacket')])
        if j['on']=='chart':j['f']='%s/momento-%d.tif'%(j['bag'],j['n']);Image.fromarray(s1.chartpic(j['n'])).save('set7/'+j['f'],icc_profile=s1.icc,tiffinfo={700:x},compression=None);continue
        j['f']='%s/momento-%d.jpg'%(j['bag'],j['n']);j['w'],j['h']=I[j['on']].size;I[j['on']].save('set7/'+j['f'],quality=90 if j['on']=='big' else 93,subsampling=0,icc_profile=s1.icc,xmp=x)
        if not os.path.exists('png7/%s.png'%j['on']):Image.open('set7/'+j['f']).convert('RGB').save('png7/%s.png'%j['on'])
    json.dump(J,open('set7.json','w'))
    for d in BAG:
        with zipfile.ZipFile('momento-%s.zip'%d,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
            for f in sorted(os.listdir('set7/'+d)):z.write('set7/%s/%s'%(d,f),'momento-%s/%s'%(d,f))
        F=[int(f.split('-')[1].split('.')[0]) for f in os.listdir('set7/'+d)];print(d,len(F),'files',min(F),'to',max(F),round(os.path.getsize('momento-%s.zip'%d)/1e6,1),'MB, exports about',round(sum(M.get(j['on'],136e3)*.93 for j in J if j['bag']==d)/1e6,1),'MB')
