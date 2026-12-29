# Developer-only: a small fourth set, what the third one left open about masks: how much every slider does between 0 and 100 (a ramp of greys under a gradient shows all of it in one picture), whether it depends on the photo,
# settings of the photo and of a mask together, Subtract and Intersect written the right way, and whether Lightroom works out its own selections (Subject, Sky ...) for a mask that only names them.
#   python3 set4.py photos3.json   Makes set4/, set4.json (number -> settings, as in set3.py) and momento-7-masks.zip. Numbers start at 601.
import sys,os,json,shutil,zipfile,colorsys,xml.dom.minidom,numpy as np;from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import set2 as s2;xmp,photo,withcode,icc,PH=s2.xmp,s2.photo,s2.withcode,s2.icc,s2.PH
J=[];full,rad,br=s2.full,s2.rad,s2.br;down=dict(k='lin',a=[.5,.1],b=[.5,.9]);E=dict(ex=2)
def add(on,look={},*ms):J.append(dict(n=601+len(J),on=on,look=look,ms=[dict(look=l,p=p if isinstance(p,list) else [p]) for l,p in ms]))
for k in('co','wh','bl','te','ti'):
    for v in(-100,100):add('ramp',{},({k:v},down))
for v in(-2,2):add('ramp',{},(dict(ex=v),down))
for k in(dict(sa=-100),dict(sa=100),dict(hu=90),dict(hu=-45),dict(te=60)):add('hues',{},(k,down))
for w in'NS':
    for v in(-100,100):add(w,{},(dict(co=v),full))
for w in'XNI':add(w,{},(dict(dh=100),full))
for w in'VX':add(w,{},(dict(cl=-100),full))
for v in(-100,100):add('V',{},(dict(sp=v),full))
for k in(dict(wh=50),dict(bl=-50),dict(co=50),dict(te=40),dict(cl=50),dict(dh=40)):add('T',k,(k,full))
add('T',dict(sa=-50),(dict(sa=50),full));add('T',{},(dict(ex=.7,co=40,hi=-40,sh=30,wh=20,bl=-20,te=20,sa=30),full));add('T',{},(dict(co=50),full),(dict(co=50),full))
A,B=rad(60,c=[.4,.5]),rad(60,c=[.6,.5])
for p in([A,dict(B,op='-')],[full,dict(A,op='-')],[A,dict(B,op='&')],rad(50,r=[.3,.12],a=30),[dict(k='br',s=[dict(r=.08,f=50,w=50,p=[.2,.5,.8,.5]),dict(r=.08,f=50,w=50,p=[.5,.2,.5,.8])])]):add('grey',{},(E,p))
for t in range(6):add('T',{},(E,dict(k='ai',t=t)))
if __name__=='__main__':
    shutil.rmtree('set4',ignore_errors=True);os.makedirs('set4/momento-7-masks');os.makedirs('png4',exist_ok=True);src={w:photo(*q) for w,q in PH.items()};src['grey']=np.full((960,1440,3),92,np.uint8)
    src['ramp']=np.broadcast_to(((np.arange(1440)+.5)*256/1440).astype(np.uint8)[None,:,None],(960,1440,3)).copy()
    src['hues']=np.repeat(np.array([[round(255*c) for c in colorsys.hsv_to_rgb(h/24,s,v)] for s,v in((.9,.6),(.5,.75),(.25,.45)) for h in range(24)],np.uint8),20,0)[None].repeat(960,0)
    for j in J:
        a=withcode(src[j['on']],j['n']);h,w=a.shape[:2];end=b'\n  </rdf:Description>\n </rdf:RDF>';x=xmp(j['look']).replace(end,s2.masks(j['ms'],w,h).encode()+end);j['f']='momento-7-masks/momento-%03d.jpg'%j['n'];j['w'],j['h']=w,h
        xml.dom.minidom.parseString(x[x.index(b'<x:'):x.rindex(b'<?xpacket')]);assert len(x)<65000,(j['n'],len(x));Image.fromarray(a).save('set4/'+j['f'],quality=88 if j['on'] in'TUVWXSNI' else 95,subsampling=0,icc_profile=icc,xmp=x)
        if not os.path.exists('png4/%s.png'%j['on']):Image.open('set4/'+j['f']).convert('RGB').save('png4/%s.png'%j['on'])
    json.dump(J,open('set4.json','w'))
    with zipfile.ZipFile('momento-7-masks.zip','w',zipfile.ZIP_STORED) as z:
        for f in sorted(os.listdir('set4/momento-7-masks')):z.write('set4/momento-7-masks/'+f,'momento-7-masks/'+f)
    print(len(J),'files',J[0]['n'],'to',J[-1]['n'],round(os.path.getsize('momento-7-masks.zip')/1e6,1),'MB')
