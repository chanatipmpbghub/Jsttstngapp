# Developer-only: makes the files that measure Lightroom. Each one is a chart or a small photo with settings inside (XMP); Lightroom on the iPad reads them from JPG and TIF, not from DNG.
#   python3 set.py photos.json   photos.json (never commit it or the photos): {"D":["path.png",640],"A":[...,640],"B":[...,640],"F":[...,640],"L":[...,1840]}, D and L are the same photo, small and large
# Makes set/, set.json (number -> settings in the app's own names) and two zip files. Then: ren.mjs lets the app edit the same pictures, back.py compares.
import numpy as np,json,os,sys,shutil,zipfile;from PIL import Image,ImageCms;from fid import cells
icc=ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes();HUE=['Red','Orange','Yellow','Green','Aqua','Blue','Purple','Magenta']
KEY=dict(ex='Exposure2012',co='Contrast2012',hi='Highlights2012',sh='Shadows2012',wh='Whites2012',bl='Blacks2012',te='IncrementalTemperature',ti='IncrementalTint',vi='Vibrance',sa='Saturation',tx='Texture',cl='Clarity2012',dh='Dehaze',vg='PostCropVignetteAmount',gr='GrainAmount',gz='GrainSize',go='GrainFrequency',sp='Sharpness',sR='SharpenRadius',sD='SharpenDetail',sM='SharpenEdgeMasking',
 g1h='SplitToningShadowHue',g1s='SplitToningShadowSaturation',g1l='ColorGradeShadowLum',g2h='ColorGradeMidtoneHue',g2s='ColorGradeMidtoneSat',g2l='ColorGradeMidtoneLum',g3h='SplitToningHighlightHue',g3s='SplitToningHighlightSaturation',g3l='ColorGradeHighlightLum',gb='ColorGradeBlending',gB='SplitToningBalance')
for i,h in enumerate(HUE):KEY.update({'h%d'%i:'HueAdjustment'+h,'s%d'%i:'SaturationAdjustment'+h,'l%d'%i:'LuminanceAdjustment'+h})
DEF=dict(gz=25,go=50,sR=1.0,sD=25,gb=50);HALF={'g1h','g1s','g2h','g2s','g3h','g3s','gb','gr','gz','go','sp','sD','sM'}
def crs(k):
    a={}
    for n,c in KEY.items():
        v=k.get(n,DEF.get(n,0));a[c]='%+.2f'%v if n=='ex' and v else '0.00' if n=='ex' else '+%.1f'%v if n=='sR' else '%d'%v if n in HALF or not v else '%+d'%v
    a.update(WhiteBalance='Custom' if k.get('te') or k.get('ti') else 'As Shot',ColorGradeGlobalHue='0',ColorGradeGlobalSat='0',ColorGradeGlobalLum='0',LuminanceSmoothing='0',ColorNoiseReduction='0',PostCropVignetteMidpoint='50',PostCropVignetteFeather='50',PostCropVignetteRoundness='0',PostCropVignetteStyle='1',PostCropVignetteHighlightContrast='0',ParametricShadows='0',ParametricDarks='0',ParametricLights='0',ParametricHighlights='0',ParametricShadowSplit='25',ParametricMidtoneSplit='50',ParametricHighlightSplit='75',LensProfileEnable='0',AutoLateralCA='0',ToneCurveName2012='Custom' if set(k)&{'cu','cr','cg','cb'} else 'Linear')
    return a
def xmp(k,pv='15.4'):
    a=''.join('\n   crs:%s="%s"'%q for q in crs(k).items());c=''
    for n,t in(('cu',''),('cr','Red'),('cg','Green'),('cb','Blue')):c+='\n   <crs:ToneCurvePV2012%s>\n    <rdf:Seq>%s\n    </rdf:Seq>\n   </crs:ToneCurvePV2012%s>'%(t,''.join('\n     <rdf:li>%d, %d</rdf:li>'%tuple(p) for p in k.get(n,[[0,0],[255,255]])),t)
    return('<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>\n<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0-c000 1.000000, 0000/00/00-00:00:00">\n <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">\n  <rdf:Description rdf:about=""\n   xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"\n   crs:Version="%s"\n   crs:ProcessVersion="%s"%s\n   crs:HasSettings="True"\n   crs:AlreadyApplied="False">%s\n  </rdf:Description>\n </rdf:RDF>\n</x:xmpmeta>\n<?xpacket end="w"?>'%('15.4' if pv=='15.4' else '15.0',pv,a,c)).encode()
# --- the chart: 80 x 80 squares of 8 pixels. First row: the number. Then a cube of 17 x 17 x 17 colors, all greys, and colors between, mixed so that the surroundings are the same everywhere
def chart():
    g=np.minimum(255,np.arange(17)*16);C=np.stack(np.meshgrid(g,g,g,indexing='ij'),-1).reshape(-1,3);r=np.random.default_rng(12);n=80*79-len(C)-256
    v=r.uniform(0,255,(n,1));q=np.clip(v+r.normal(size=(n,3))*r.uniform(4,60,(n,1)),0,255).round();P=np.concatenate([C,np.repeat(np.arange(256)[:,None],3,1),q]).astype(np.uint8);return P[r.permutation(len(P))]
P=chart()
def chartpic(n):
    a=np.zeros((80,80,3),np.uint8);a[0]=np.array(cells(n)*4,np.uint8)[:,None];a[1:]=P.reshape(79,80,3);return np.repeat(np.repeat(a,8,0),8,1)
def photo(p,size):
    i=Image.open(p).convert('RGB');s=size/max(i.size);w,h=[round(v*s/20)*20 if k==0 else round(v*s/8)*8 for k,v in enumerate(i.size)];return np.asarray(i.resize((w,h),Image.LANCZOS))
def withcode(a,n):
    h,w=a.shape[:2];s=np.repeat(np.array(cells(n),np.uint8),w//20)[None,:,None];return np.concatenate([a,np.broadcast_to(s,(8,w,3)).astype(np.uint8)])
PH=json.load(open(sys.argv[1]))
J=[]
def add(where,k,pv='15.4'):J.append(dict(n=len(J)+1,on=where,look=k,pv=pv))
S=lambda ks,vs:[{k:v} for k in ks for v in vs]
c=[{}]+S(['te','ti'],[-100,-66,-33,33,66,100])+S(['vi','sa'],[-100,-50,50,100])
for t in'hsl':
    for v in(-100,100):c+=[{t+str(i):v,t+str(i+4):v} for i in range(4)]
    for v in(-50,50):c+=[{t+str(i):v for i in range(o,8,2)} for o in(0,1)]
for g in('g1','g2','g3'):c+=[{g+'h':h,g+'s':100} for h in(0,120,240)]+[{g+'h':40,g+'s':50}]+S([g+'l'],[-100,-50,50,100])
two=dict(g1h=220,g1s=70,g3h=40,g3s=70);c+=[two]+[dict(two,gb=v) for v in(0,100)]+[dict(two,gB=v) for v in(-60,60)]
c+=S(['ex'],[-3,-1.5,-.7,.7,1.5,3])+S(['co'],[-100,-50,50,100])+S(['wh','bl'],[-100,-50,50,100])+S(['hi','sh'],[-100,100])
c+=[dict(cu=[[0,0],[64,40],[128,128],[192,220],[255,255]]),dict(cu=[[0,40],[90,60],[170,200],[255,230]]),dict(cr=[[0,0],[128,160],[255,255]],cg=[[0,20],[128,120],[255,240]],cb=[[0,0],[70,100],[200,170],[255,255]])]
M=[dict(ex=.4,co=15,hi=-40,sh=35,wh=10,bl=-10,te=12,ti=4,vi=20,sa=-5),dict(ex=-.3,co=-20,sh=30,bl=25,te=-18,vi=-15,sa=-10,g1h=210,g1s=20,g3h=45,g3s=15),dict(co=30,wh=25,bl=-30,te=25,ti=-10,sa=15,s1=-20,l5=-30,h3=30,s3=-40)]
c+=M
for k in c:add('chart',k)
add('chart',dict(te=66),'11.0');add('chart',dict(sa=50),'11.0')
lt=['ex','co','hi','sh','wh','bl'];ef=['tx','cl','dh']
d=[{}]+S(['ex'],[-2,-1,1,2])+S(['co','hi','sh','wh','bl','tx','cl','dh'],[-100,-50,50,100])+S(['sp'],[50,150])+[dict(sp=100,sR=2),dict(sp=100,sD=75),dict(sp=100,sM=60)]+[dict(gr=50),dict(gr=100),dict(gr=100,gz=60),dict(gr=100,go=100)]+S(['vg'],[-100,-50,100])+[dict(m,cl=15,dh=8,tx=10) for m in M]
for k in d:add('D',k)
add('D',dict(hi=-100),'11.0');add('D',dict(cl=100),'11.0')
for w in'AB':
    for k in[{}]+S(['ex'],[-2,2])+S(['co','hi','sh','wh','bl','tx','cl','dh'],[-100,100])+[dict(M[0],cl=15,dh=8)]:add(w,k)
for k in[{}]+S(['hi','sh','bl','cl','dh'],[-100,100])+S(['te','vi'],[60]):add('F',k)
for k in(dict(cl=100),dict(gr=100)):add('L',k)
if __name__=='__main__':
    shutil.rmtree('set',ignore_errors=True);os.makedirs('set/momento-1-colors');os.makedirs('set/momento-2-photos');src={w:photo(*q) for w,q in PH.items()};print({w:a.shape for w,a in src.items()});os.makedirs('png',exist_ok=True)
    for j in J:
        x=xmp(j['look'],j['pv'])
        if j['on']=='chart':j['f']='momento-1-colors/momento-%03d.tif'%j['n'];Image.fromarray(chartpic(j['n'])).save('set/'+j['f'],icc_profile=icc,tiffinfo={700:x},compression=None)
        else:j['f']='momento-2-photos/momento-%03d.jpg'%j['n'];Image.fromarray(withcode(src[j['on']],j['n'])).save('set/'+j['f'],quality=92,subsampling=0,icc_profile=icc,xmp=x)
        if not os.path.exists('png/%s.png'%j['on']):Image.open('set/'+j['f']).convert('RGB').save('png/%s.png'%j['on'])   # what ren.mjs starts from
    json.dump(J,open('set.json','w'));print(len(J),'files',{w:sum(j['on']==w for j in J) for w in('chart',*PH)})
    for d in('momento-1-colors','momento-2-photos'):
        with zipfile.ZipFile(d+'.zip','w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
            for f in sorted(os.listdir('set/'+d)):z.write('set/%s/%s'%(d,f),'%s/%s'%(d,f))
        print(d,round(os.path.getsize(d+'.zip')/1e6,1),'MB, unzipped',round(sum(os.path.getsize('set/%s/%s'%(d,f)) for f in os.listdir('set/'+d))/1e6),'MB')
