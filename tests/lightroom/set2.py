# Developer-only: the second set for measuring Lightroom, as set.py: photos in a real size, and masks. Lightroom's way to write masks into a file is not documented by Adobe; this follows what others found in its files.
#   python3 set2.py photos2.json   {"T":["path",1920],"U":[...],"V":[...]} (never commit it or the photos)
# Makes set2/, set2.json (number -> settings, masks as in mask.js) and three zip files. Numbers start at 301.
import sys,os,json,shutil,zipfile,uuid,numpy as np;from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib;base=importlib.import_module('set');xmp,photo,withcode,icc,PH=base.xmp,base.photo,base.withcode,base.icc,base.PH
LOC=dict(co='Contrast2012',hi='Highlights2012',sh='Shadows2012',wh='Whites2012',bl='Blacks2012',te='Temperature',ti='Tint',sa='Saturation',tx='Texture',cl='Clarity2012',dh='Dehaze',nr='LuminanceNoise',sp='Sharpness',ex='Exposure2012',hu='Hue')
ALL=[*LOC.values(),'Exposure','Contrast','Clarity','Brightness','ToningHue','ToningSaturation','Moire','Defringe','Grain'];uid=lambda n:uuid.UUID(int=0x5e7000000000000000000000+n).hex.upper()
at=lambda d:''.join('\n crs:%s="%s"'%q for q in d.items())
def part(p,w,h,n):   # one part of a mask. Blend mode 1 subtracts; Intersect is subtracting the inverted part. The corners of a tilted circle (Left Top, Right Bottom) are turned with it. The exports 401 to 462 were made before that was known:
    # there 412 is an ellipse with half axes of 460.5 and 66.4 points, 426 and 427 intersect and 429 adds
    k=p['k'];s=max(w,h)
    if k=='ai':return'<rdf:li%s/>'%at(dict(What='Mask/Image',MaskActive='true',MaskName='Part %d'%n,MaskBlendMode='0',MaskInverted='false',MaskSyncID=uid(5000+n),MaskValue='1',MaskVersion='1',MaskSubType='%d'%p['t'],ReferencePoint='0.500000 0.500000'))
    op=p.get('op','+');c=dict(What={'lin':'Mask/Gradient','rad':'Mask/CircularGradient','br':'Mask/Aggregate'}[k],MaskActive='true',MaskName='Part %d'%n,MaskBlendMode='1' if op in'-&' else '0',MaskInverted='true' if bool(p.get('inv'))!=(op=='&') else 'false',MaskSyncID=uid(5000+n),MaskValue='1')
    if k=='lin':c.update(ZeroX='%.6f'%p['b'][0],ZeroY='%.6f'%p['b'][1],FullX='%.6f'%p['a'][0],FullY='%.6f'%p['a'][1]);return'<rdf:li%s/>'%at(c)
    if k=='rad':
        x,y=p['c'];t=np.radians(p.get('a',0));u,v=p['r'][0]*s,p['r'][1]*s;rx,ry=(u*np.cos(t)-v*np.sin(t))/w,(u*np.sin(t)+v*np.cos(t))/h;c.update(Top='%.6f'%(y-ry),Left='%.6f'%(x-rx),Bottom='%.6f'%(y+ry),Right='%.6f'%(x+rx),Angle='%g'%p.get('a',0),Midpoint='50',Roundness='0',Feather='%d'%p.get('f',50),Flipped='true',Version='2');return'<rdf:li%s/>'%at(c)
    o=''
    for j,q in enumerate(p['s']):
        P=np.array(q['p'],float).reshape(-1,2);D=[P[0]]
        for a,b in zip(P,P[1:]):
            m=max(1,int(np.hypot((b-a)[0]*w,(b-a)[1]*h)/(q['r']*s*.25)));D+=[a+(b-a)*(i+1)/m for i in range(m)]
        o+='<rdf:li><rdf:Description%s><crs:Dabs><rdf:Seq>%s</rdf:Seq></crs:Dabs></rdf:Description></rdf:li>'%(at(dict(What='Mask/Paint',MaskActive='true',MaskBlendMode='0',MaskInverted='false',MaskSyncID=uid(9000+100*n+j),MaskValue='1',Radius='%.6f'%(q['r']*s/max(w,h)),Flow='%g'%(q['w']/100),CenterWeight='%g'%((100-q['f'])/100))),''.join('<rdf:li>d %.6f %.6f</rdf:li>'%tuple(v) for v in D))
    return'<rdf:li><rdf:Description%s><crs:Masks><rdf:Seq>%s</rdf:Seq></crs:Masks></rdf:Description></rdf:li>'%(at(c),o)
def masks(ms,w,h):
    o='';n=0
    for i,m in enumerate(ms):
        c=dict(What='Correction',CorrectionAmount='1',CorrectionActive='true',CorrectionName='Mask %d'%(i+1),CorrectionSyncID=uid(100+i),**{'Local'+a:'0' for a in ALL},LocalCurveRefineSaturation='100')
        for k,v in m['look'].items():c['Local'+LOC[k]]='%g'%(v/(4 if k=='ex' else 180 if k=='hu' else 100))
        l=''
        for p in m['p']:n+=1;l+=part(p,w,h,n)
        o+='<rdf:li><rdf:Description%s><crs:CorrectionMasks><rdf:Seq>%s</rdf:Seq></crs:CorrectionMasks></rdf:Description></rdf:li>'%(at(c),l)
    return'\n   <crs:MaskGroupBasedCorrections><rdf:Seq>%s</rdf:Seq></crs:MaskGroupBasedCorrections>'%o if ms else''
J=[]
def add(z,on,look={},ms=[]):J.append(dict(n=301+len(J),zip=z,on=on,look=look,ms=[dict(look=l,p=p if isinstance(p,list) else [p]) for l,p in ms]))
full=dict(k='lin',a=[.5,3],b=[.5,4]);E2=dict(ex=2);lin=dict(k='lin',a=[.5,.2],b=[.5,.8]);rad=lambda f,**q:dict(dict(k='rad',c=[.5,.5],r=[.25,.25],a=0,f=f),**q);br=lambda f,w,p=(.2,.5,.8,.5),r=.08:dict(k='br',s=[dict(r=r,f=f,w=w,p=list(p))])
Z='momento-3-masks';add(Z,'grey');add(Z,'grey',dict(ex=1));add(Z,'grey',dict(ex=2))
for p in[full,lin,dict(k='lin',a=[.2,.25],b=[.6,.8])]+[rad(f) for f in(0,25,50,75,100)]+[rad(50,r=[.3,.12],a=30),rad(50,inv=True)]+[br(f,100) for f in(0,25,50,75,100)]+[br(50,50),br(50,20),br(100,50),br(50,100,(.5,.5)),br(0,30,(.5,.5))]:add(Z,'grey',{},[(E2,p)])
A,B=rad(60,c=[.4,.5]),rad(60,c=[.6,.5]);add(Z,'grey',{},[(dict(ex=1),A),(dict(ex=1),B)]);add(Z,'grey',{},[(E2,[A,B])]);add(Z,'grey',{},[(E2,[A,dict(B,op='-')])]);add(Z,'grey',{},[(E2,[full,dict(A,op='-')])]);add(Z,'grey',dict(ex=1),[(dict(ex=1),lin)])
Z='momento-4-photos'
for w in'TUV':
    for k in[{}]+[{a:v} for a,l in(('hi',(-100,100)),('sh',(-100,100)),('cl',(100,50)),('dh',(-100,50,100))) for v in l]:add(Z,w,k)
Z='momento-5-mask-sliders'
for k in[a for a in LOC if a not in('ex','hu','nr')]:
    for v in(-100,100):add(Z,'T',{},[({k:v},full)])
for k in(dict(hu=-90),dict(hu=90),dict(nr=100),dict(ex=2)):add(Z,'T',{},[(k,full)])
for k in(dict(cl=100),dict(dh=100),dict(sh=100)):add(Z,'T',{},[(k,lin)])
if __name__=='__main__':
    shutil.rmtree('set2',ignore_errors=True);src={w:photo(*q) for w,q in PH.items()};src['grey']=np.full((960,1440,3),92,np.uint8);os.makedirs('png2',exist_ok=True)
    for j in J:
        os.makedirs('set2/'+j['zip'],exist_ok=True);a=withcode(src[j['on']],j['n']);h,w=a.shape[:2];x=xmp(j['look']).replace(b'\n  </rdf:Description>\n </rdf:RDF>',masks(j['ms'],w,h).encode()+b'\n  </rdf:Description>\n </rdf:RDF>');j['f']='%s/momento-%03d.jpg'%(j['zip'],j['n']);j['w'],j['h']=w,h
        import xml.dom.minidom;xml.dom.minidom.parseString(x[x.index(b'<x:'):x.rindex(b'<?xpacket')])
        ext=len(x)>65000;assert not ext,(j['n'],len(x));Image.fromarray(a).save('set2/'+j['f'],quality=92,subsampling=0,icc_profile=icc,xmp=x)
        if not os.path.exists('png2/%s.png'%j['on']):Image.open('set2/'+j['f']).convert('RGB').save('png2/%s.png'%j['on'])
    json.dump(J,open('set2.json','w'))
    for d in sorted({j['zip'] for j in J}):
        with zipfile.ZipFile(d+'.zip','w',zipfile.ZIP_STORED) as z:
            for f in sorted(os.listdir('set2/'+d)):z.write('set2/%s/%s'%(d,f),'%s/%s'%(d,f))
        print(d,sum(j['zip']==d for j in J),'files',round(os.path.getsize(d+'.zip')/1e6,1),'MB')
