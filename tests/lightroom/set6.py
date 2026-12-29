# Developer-only: the sixth set. How Highlights, Shadows, Clarity and Dehaze look at the whole photo and at the surroundings is hard to see in photos, where everything is mixed. These pictures have only one thing each:
# plain greys, two halves, a disc on a plain background, ramps, small steps. Makes set6/, set6.json (number -> picture and settings) and a zip. Numbers start at 1001. No number strip: it would count as part of the picture.
#   python3 set6.py
import sys,os,json,shutil,zipfile,xml.dom.minidom;import numpy as np;from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
W,H=960,640
def pic(s,w=W,h=H):   # s: kind, numbers. Grey levels 0..255, or colors
    k,*v=s;a=np.zeros((h,w,3),np.float64);x=(np.arange(w)+.5)/w;C=lambda q:np.array(q if isinstance(q,(list,tuple)) else [q]*3,float)
    if k=='flat':a[:]=C(v[0])
    elif k=='half':a[:]=C(v[0]);a[:,x>v[2]]=C(v[1])   # left, right, where they meet
    elif k=='third':a[:]=C(v[0]);a[:,x>1/3]=C(v[1]);a[:,x>2/3]=C(v[2])
    elif k=='soft':t=np.clip((x-.5)/v[2]+.5,0,1);t=t*t*(3-2*t);a[:]=C(v[0])+(C(v[1])-C(v[0]))*t[None,:,None]
    elif k=='ramp':a[:]=(v[0]+(v[1]-v[0])*x)[None,:,None]
    elif k=='disc':yy,xx=np.mgrid[0:h,0:w]+.5;d=np.hypot(xx-w/2,yy-h/2)-v[2]*w;t=np.clip(.5-d,0,1)[...,None];a[:]=C(v[0])*(1-t)+C(v[1])*t   # background, disc, radius in widths
    return np.clip(np.round(a),0,255).astype(np.uint8)
F=[3,16,40,72,110,150,190,226,250];P=[3,40,110,190,250];pairs=[('half',a,b,.5) for i,a in enumerate(P) for b in P[i+1:]];share=[('half',40,190,q) for q in(.03,.1,.25,.75,.9,.97)]
disc=[('disc',a,b,r) for a,b in((190,40),(40,190)) for r in(.01,.03,.08,.2)];ramps=[('ramp',0,255),('ramp',0,128),('ramp',100,255),('ramp',60,200)];small=[('half',110,b,.5) for b in(116,125,140,165)];flats=[('flat',v) for v in F]
col=[('half',c,110,.5) for c in((200,40,40),(40,200,40),(40,40,200),(200,200,40))];haze=[('half',(150,170,190),40,.5),('half',(190,170,150),40,.5),('flat',(150,170,190)),('ramp',120,220)]
J=[]
def add(look,pics,**k):
    for q in pics:J.append(dict(n=1001+len(J),s=q,look=look,**k))
for l in(dict(hi=-100),dict(sh=100)):
    add(l,flats+pairs+share+disc+ramps+small+col+[('third',3,110,250),('third',40,110,190),('soft',40,190,.1),('soft',40,190,.4)]);add(l,[('disc',190,40,.08),('disc',40,190,.08)],w=2560,h=1707)
for l in(dict(hi=-25),dict(hi=-50),dict(hi=-75),dict(hi=50),dict(hi=100),dict(sh=25),dict(sh=50),dict(sh=75),dict(sh=-50),dict(sh=-100),dict(hi=-100,sh=100)):add(l,[('ramp',0,255),('half',40,190,.5)])
add(dict(cl=100),flats[1::2]+pairs+disc+ramps+small+[share[1],share[4],('soft',40,190,.1),('soft',40,190,.4)]);add(dict(cl=100),[('disc',190,40,.08)],w=2560,h=1707)
add(dict(dh=100),flats+pairs+ramps+[share[0],share[2],share[3],share[5]]+disc[1::2]+haze);add(dict(dh=-100),flats[::2]+pairs+ramps[:2]+[share[1],share[4]]+haze[:2])
if __name__=='__main__':
    open('none.json','w').write('{}');sys.argv[1:]=['none.json'];import set2 as s2   # no photos
    shutil.rmtree('set6',ignore_errors=True);d='momento-9-simple';os.makedirs('set6/'+d)
    for j in J:
        a=pic(j['s'],j.get('w',W),j.get('h',H));j['f']='%s/momento-%04d.jpg'%(d,j['n']);x=s2.xmp(j['look']);xml.dom.minidom.parseString(x[x.index(b'<x:'):x.rindex(b'<?xpacket')])
        Image.fromarray(a).save('set6/'+j['f'],quality=98,subsampling=0,icc_profile=s2.icc,xmp=x)
    json.dump(J,open('set6.json','w'))
    with zipfile.ZipFile(d+'.zip','w',zipfile.ZIP_DEFLATED) as z:
        for f in sorted(os.listdir('set6/'+d)):z.write('set6/%s/%s'%(d,f),'%s/%s'%(d,f))
    print(len(J),'pictures',J[0]['n'],'to',J[-1]['n'],round(os.path.getsize(d+'.zip')/1e6,1),'MB')
