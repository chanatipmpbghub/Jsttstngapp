# Developer-only: the third set for measuring Lightroom (December 2026, the user's trial month). It takes the place of set2.py's folders, which never came back: the same masks and mask sliders, and more photos in a real size.
#   python3 set3.py photos3.json   {"T":["path",1920],...} (never commit it or the photos). Makes set3/, set3.json (number -> settings, as in set2.py) and one zip file per folder. Numbers start at 401.
import sys,os,json,shutil,zipfile,xml.dom.minidom,numpy as np;from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import set2 as s2;xmp,photo,withcode,icc,PH,LOC=s2.xmp,s2.photo,s2.withcode,s2.icc,s2.PH,s2.LOC
J=[]
def add(z,on,look={},ms=[]):J.append(dict(n=401+len(J),zip=z,on=on,look=look,ms=ms))
Z='momento-1-shapes'     # the 28 of set2.py in the same order (407: a hard circle), then where two circles meet, and small and large brushes
for j in s2.J:
    if j['zip']=='momento-3-masks':add(Z,'grey',j['look'],j['ms'])
E2=dict(ex=2);A,B=s2.rad(60,c=[.4,.5]),s2.rad(60,c=[.6,.5])
for p in([A,dict(B,op='&')],[s2.br(50,100,r=.02)],[s2.br(50,100,r=.2)]):add(Z,'grey',{},[dict(look=E2,p=p)])
Z='momento-2-mask-sliders'
for j in s2.J:
    if j['zip']=='momento-5-mask-sliders':add(Z,'T',j['look'],j['ms'])
# every photo with the settings that look at the whole photo; three of them with less, with more at once, and with fine structure
ONE=[{},dict(hi=-100),dict(hi=100),dict(sh=-100),dict(sh=100),dict(cl=100),dict(dh=100),dict(dh=-100)]
MORE=[dict(hi=-50),dict(sh=50),dict(cl=50),dict(cl=-100),dict(dh=50),dict(hi=-100,sh=100),dict(cl=50,dh=30),dict(ex=.5,co=20,hi=-60,sh=40,wh=10,bl=-10,tx=20,cl=30,dh=20)]
FINE=[dict(tx=100),dict(tx=-100),dict(sp=60),dict(sp=150),dict(gr=50)]
for i,(w,k) in enumerate((('T',ONE+MORE+FINE),('V',ONE+MORE+FINE),('X',ONE+MORE),('U',ONE),('W',ONE),('S',ONE),('N',ONE),('I',ONE))):
    for l in k:add('momento-%d-photos'%(3 if i<1 else 4 if i<2 else 5 if i<4 else 6),w,l)
if __name__=='__main__':
    shutil.rmtree('set3',ignore_errors=True);src={w:photo(*q) for w,q in PH.items()};src['grey']=np.full((960,1440,3),92,np.uint8);os.makedirs('png3',exist_ok=True)
    for j in J:
        os.makedirs('set3/'+j['zip'],exist_ok=True);a=withcode(src[j['on']],j['n']);h,w=a.shape[:2];end=b'\n  </rdf:Description>\n </rdf:RDF>';x=xmp(j['look']).replace(end,s2.masks(j['ms'],w,h).encode()+end);j['f']='%s/momento-%03d.jpg'%(j['zip'],j['n']);j['w'],j['h']=w,h
        xml.dom.minidom.parseString(x[x.index(b'<x:'):x.rindex(b'<?xpacket')]);assert len(x)<65000,(j['n'],len(x));Image.fromarray(a).save('set3/'+j['f'],quality=88,subsampling=0,icc_profile=icc,xmp=x)
        if not os.path.exists('png3/%s.png'%j['on']):Image.open('set3/'+j['f']).convert('RGB').save('png3/%s.png'%j['on'])
    json.dump(J,open('set3.json','w'))
    for d in sorted({j['zip'] for j in J}):
        with zipfile.ZipFile(d+'.zip','w',zipfile.ZIP_STORED) as z:
            for f in sorted(os.listdir('set3/'+d)):z.write('set3/%s/%s'%(d,f),'%s/%s'%(d,f))
        q=[j['n'] for j in J if j['zip']==d];print(d,len(q),'files',q[0],'to',q[-1],round(os.path.getsize(d+'.zip')/1e6,1),'MB')
