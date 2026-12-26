# Developer-only: python3 back.py dir app: reads what comes back from Lightroom, finds out which file it is, and compares it with the app's own picture (app/NNN.png)
import sys,os,io,json,glob,numpy as np;from PIL import Image,ImageCms;from fid import read,cells
J={j['n']:j for j in json.load(open('set.json'))};SR=ImageCms.createProfile('sRGB');W=np.array([.2126,.7152,.0722])
def load(f):
    i=Image.open(f);p=i.info.get('icc_profile');i=i.convert('RGB');n=ImageCms.getProfileDescription(ImageCms.ImageCmsProfile(io.BytesIO(p))).strip() if p else '-'
    if p and 'srgb' not in n.lower():i=ImageCms.profileToProfile(i,ImageCms.ImageCmsProfile(io.BytesIO(p)),SR,1)
    return np.asarray(i).astype(np.float32),n
def which(a):   # a chart has its number on top, a photo at the bottom
    h,w=a.shape[:2];y=a@W;c=h==w;s=y[2:6] if c else y[-6:-2];n,m=read(s,8 if c else w/20);return n,m,c
def squares(a):return a.reshape(80,8,80,8,3)[1:,2:6,:,2:6].mean((1,3)).reshape(-1,3)
if __name__=='__main__':
    R={};bad=[]
    for f in sorted(glob.glob(sys.argv[1]+'/**/*.*',recursive=True)):
        if f.startswith('__'):continue
        a,prof=load(f);n,m,c=which(a);j=J.get(n)
        if not j or (j['on']=='chart')!=c or m<3:bad.append((os.path.basename(f),a.shape,n,round(m,1)));continue
        r=np.asarray(Image.open(sys.argv[2]+'/%03d.png'%n).convert('RGB')).astype(np.float32)
        if r.shape!=a.shape:bad.append((os.path.basename(f),a.shape,r.shape));continue
        e=np.abs(squares(a)-squares(r)) if c else np.abs(a-r)[:-8];R[n]=(float(e.mean()),m,os.path.basename(f),prof)
    print(len(R),'recognized,',len(set(J)-set(R)),'missing',sorted(set(J)-set(R))[:20],'| not usable',bad[:8]);print('weakest number',min(v[1] for v in R.values()),'profiles',set(v[3] for v in R.values()))
    print('wrong file name',[(n,v[2]) for n,v in R.items() if '%03d'%n not in v[2]][:5]);json.dump({n:v[0] for n,v in R.items()},open('match.json','w'))
    for w in('chart','D','A','B','F','L'):
        q=[v[0] for n,v in R.items() if J[n]['on']==w]
        if q:print(w,len(q),'match %.2f %%'%(100-np.mean(q)/2.55))
