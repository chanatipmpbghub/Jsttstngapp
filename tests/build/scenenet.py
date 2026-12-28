"""Trains the network that knows what is where in a photo (masknet-scene.bin): people, animals, things, sky, mountains, trees and so on, and where the middle of each person and animal is. It starts from DeepLab with MobileNet v2 (TensorFlow, Apache 2.0, trained on ADE20K, 151 classes) and learns with public COCO photos. Processor only.
   python3 scenenet.py pick 10000            chooses photos (coco/pan.zip: COCO's panoptic labels, train2017), loads them into coco/im/ and writes scene/list.json and small label pictures into scene/lb/
   python3 scenenet.py train 6000 out.pt     goes on where it was stopped (out.state)
   python3 scenenet.py write out.pt masknet-scene.bin
   (needs numpy, pillow, opencv, torch; bin/mask-sky.bin is the original network, made by masknet.py)"""
import sys,os,io,json,time,struct,zipfile,random,numpy as np
NAMES=['other','person','animal','thing','sky','mountain','tree','grass','water','snow','ground','paved','building'];N=len(NAMES)   # and one more channel: the middle of a person or an animal
ADE=[[],[13],[127],[21,84,103,81,117,128,91,77,104],[3],[17,69],[5,18,73,67],[10,30],[22,27,61,114,129],[],[14,47,95,35],[7,12,53,4,55,92],[2,26,49,80,1,33,39,85]]   # their numbers in ADE20K, to start from
def group(c):   # a COCO category
    n=c['name'].replace('-merged','').replace('-other','')
    if c['isthing']:return 1 if n=='person' else 2 if c['supercategory']=='animal' else 3
    k=n.split('-')[0]
    return {'sky':4,'mountain':5,'tree':6,'flower':6,'grass':7,'sea':8,'river':8,'water':8,'snow':9,'sand':10,'dirt':10,'rock':10,'gravel':10,'road':11,'pavement':11,'floor':11,'platform':11,'railroad':11,'playingfield':11,'building':12,'house':12,'bridge':12,'roof':12,'wall':12,'fence':12,'tent':12,'window':12,'door':12,'stairs':12}.get(k,0)
def pick(n):
    import urllib.request,concurrent.futures as cf,cv2
    from PIL import Image
    z=zipfile.ZipFile('coco/pan.zip');d=json.load(z.open('annotations/panoptic_train2017.json'));G={c['id']:group(c) for c in d['categories']};S={i['id']:(i['width'],i['height']) for i in d['images']};have={f[:-4] for f in os.listdir('coco/im')};R=random.Random(7);K={k:[] for k in('people','animals','land','any')};I={}
    print({NAMES[g]:[c['name'] for c in d['categories'] if G[c['id']]==g][:40] for g in range(N)})
    for a in d['annotations']:
        i=a['file_name'][:-4];w,h=S[a['image_id']];A=np.zeros(N);k=0;s=[]
        for q in a['segments_info']:g=G[q['category_id']];A[g]+=q['area']/(w*h);k+=g==1;s.append([q['id'],g,q['iscrowd']])
        I[i]=s
        if i in have:continue
        (K['land'] if A[5]+A[8]+A[9]+A[10]>.25 else K['animals'] if A[2]>.004 else K['people'] if .004<A[1]<.6 else K['any']).append(i)
    L=sorted(have)
    for k,p in(('people',.42),('animals',.28),('land',.15),('any',.15)):R.shuffle(K[k]);L+=K[k][:int(n*p)];print(k,len(K[k]),'->',int(n*p),flush=True)
    os.makedirs('scene/lb',exist_ok=True);pz={}
    def one(i):
        try:
            f='coco/im/%s.jpg'%i
            if not os.path.exists(f):b=urllib.request.urlopen('https://s3.amazonaws.com/images.cocodataset.org/train2017/%s.jpg'%i,timeout=30).read();open(f+'.t','wb').write(b);os.rename(f+'.t',f)
            return i
        except Exception:return None
    with cf.ThreadPoolExecutor(24) as p:L=[i for i in p.map(one,L) if i]
    print('photos',len(L),flush=True);y=zipfile.ZipFile(io.BytesIO(z.read('annotations/panoptic_train2017.zip')) if 'annotations/panoptic_train2017.zip' in z.namelist() else 'coco/z/annotations/panoptic_train2017.zip')
    for i in L:   # red: what it is (255: not known), green: how close to the middle of its person or animal
        a=np.asarray(Image.open(io.BytesIO(y.read('panoptic_train2017/%s.png'%i))).convert('RGB')).astype(np.int32);a=a[...,0]+256*a[...,1]+65536*a[...,2];o=np.full(a.shape,255,np.uint8);t=np.zeros(a.shape,np.uint8)
        for q,g,crowd in I[i]:
            m=a==q;o[m]=g
            if g in(1,2) and not crowd and m.any():v=cv2.distanceTransform(np.pad(m,1).astype(np.uint8),cv2.DIST_L2,3)[1:-1,1:-1];t=np.maximum(t,(np.clip(v/v.max(),0,1)**1.5*255*m).astype(np.uint8))
        cv2.imwrite('scene/lb/%s.png'%i,np.dstack([t*0,t,o]))
    R.shuffle(L);json.dump(L,open('scene/list.json','w'))
class Set:
    def __init__(s,L,seed=0,val=False):s.L=L;s.seed=seed;s.val=val;s.ts=513
    def __len__(s):return 10**7
    def __getitem__(s,q):
        import cv2
        cv2.setNumThreads(1);q,ts=q if isinstance(q,tuple) else (q,513);rng=np.random.default_rng((s.seed,q));i=s.L[q%len(s.L)] if s.val else s.L[rng.integers(len(s.L))];a=cv2.imread('coco/im/%s.jpg'%i)[...,::-1];l=cv2.imread('scene/lb/%s.png'%i);h,w=a.shape[:2]
        if not s.val:   # a part of it, mirrored, in other light
            k=rng.uniform(.45,1) if rng.random()<.7 else 1;W,H=int(w*k),int(h*k);x,y=int(rng.integers(0,w-W+1)),int(rng.integers(0,h-H+1));a=a[y:y+H,x:x+W];l=l[y:y+H,x:x+W]
            if rng.random()<.5:a=a[:,::-1];l=l[:,::-1]
        a=cv2.resize(a,(ts,ts),interpolation=cv2.INTER_AREA if a.shape[0]>ts else cv2.INTER_LINEAR).astype(np.float32)/255;l=cv2.resize(np.ascontiguousarray(l),(ts,ts),interpolation=cv2.INTER_NEAREST)
        if not s.val and rng.random()<.65:
            a=a**rng.uniform(.6,1.7)*rng.uniform(.6,1.3);a=a*rng.uniform(.85,1.15,3).astype(np.float32) if rng.random()<.5 else a
            if rng.random()<.2:a=a+rng.uniform(.05,.35)*(1-a)   # haze
            if rng.random()<.2:a=a+rng.normal(0,rng.uniform(0,.05),a.shape)
        return (np.clip(a,0,1).astype(np.float32)*2-1).transpose(2,0,1),l[...,2].astype(np.int64),l[...,1].astype(np.float32)/255
def network(src='bin/mask-sky.bin'):
    import torch,torch.nn as nn,torch.nn.functional as F
    b=open(src,'rb').read();n=struct.unpack('<I',b[:4])[0];d=json.loads(b[4:4+n])
    class Net(nn.Module):
        def __init__(s):
            super().__init__();s.d=d;at=4+n;s.c=nn.ModuleList()
            for q,_,_,I,O,k in(o[:6] for o in d['ops'] if o[0] in 'cd'):
                c=(I if q=='c' else 1)*k*k;S=np.frombuffer(b,'<f4',O,at);m=nn.Conv2d(I,O,k,groups=1 if q=='c' else O);m.bias.data=torch.from_numpy(np.frombuffer(b,'<f4',O,at+4*O).copy());m.weight.data=torch.from_numpy((np.frombuffer(b,np.int8,c*O,at+8*O).reshape(O,k,k,-1).transpose(0,3,1,2)*S[:,None,None,None]).astype(np.float32));at+=8*O+c*O;s.c.append(m)
            l=s.c[-1]
            if l.out_channels==151:   # the new classes begin as the mean of theirs
                q=nn.Conv2d(l.in_channels,N+1,1);q.weight.data[:]=0;q.bias.data[:]=0
                for g,v in enumerate(ADE):
                    if v:q.weight.data[g]=l.weight.data[v].mean(0);q.bias.data[g]=l.bias.data[v].mean()
                q.weight.data[N]=l.weight.data[[13,127]].mean(0)*.5;s.c[-1]=q;o=d['ops'][-1];o[4]=N+1
        def forward(s,x):
            T={0:x};c=iter(s.c)
            for o in d['ops']:
                q=o[0]
                if q in 'cd':
                    k,st,dl,act=o[5:9];v=T[o[1]];p=[max((-(-m//st)-1)*st+(k-1)*dl+1-m,0) for m in(v.shape[3],v.shape[2])];e=next(c);v=F.pad(v,(p[0]//2,p[0]-p[0]//2,p[1]//2,p[1]-p[1]//2))
                    if dl>1 and q=='d':   # filters with holes learn five times slower than the same filter on every dl-th point
                        B_,C_,h,w=v.shape;H,W=(-(-h//dl)),(-(-w//dl));v=F.pad(v,(0,W*dl-w,0,H*dl-h)).view(B_,C_,H,dl,W,dl).permute(0,3,5,1,2,4).reshape(B_*dl*dl,C_,H,W);v=F.conv2d(v,e.weight,e.bias,1,0,1,C_);y,x_=v.shape[2:];v=v.view(B_,dl,dl,C_,y,x_).permute(0,3,4,1,5,2).reshape(B_,C_,y*dl,x_*dl)[:,:,:h-(k-1)*dl,:w-(k-1)*dl]
                    else:v=F.conv2d(v,e.weight,e.bias,st,0,dl,e.groups)
                    T[o[2]]=F.relu(v) if act==1 else F.relu6(v) if act==2 else v
                elif q=='+':T[o[3]]=T[o[1]]+T[o[2]]
                elif q=='g':T[o[2]]=T[o[1]].mean((2,3),keepdim=True)
                elif q=='r':T[o[3]]=F.interpolate(T[o[1]],size=T[o[2]].shape[2:],mode='bilinear',align_corners=True)
                elif q=='&':T[o[2]]=torch.cat([T[i] for i in o[1]],1)
                else:raise Exception(q)
            return T[d['out']]
    return Net()
def write(net,f):
    d=dict(net.d,kind='scene',names=NAMES);h=json.dumps(d,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4);o=[struct.pack('<I',len(h)),h]
    for m in net.c:w=m.weight.detach().numpy().transpose(0,2,3,1).reshape(m.weight.shape[0],-1);s=np.maximum(np.abs(w).max(1),1e-12)/127;o+=[s.astype('<f4').tobytes(),m.bias.detach().numpy().astype('<f4').tobytes(),np.clip(np.round(w/s[:,None]),-127,127).astype(np.int8).tobytes()]
    open(f,'wb').write(b''.join(o))
def score(net,V,ts=513):   # overlap of each class over all photos, and of people and animals photo by photo
    import torch,torch.nn.functional as F
    net.eval();C=np.zeros((N,N));P={1:[],2:[]}
    with torch.no_grad():
        for i in range(0,len(V),4):
            q=[V[j] for j in range(i,min(i+4,len(V)))];p=F.interpolate(net(torch.from_numpy(np.stack([a for a,_,_ in q])))[:,:N],size=(ts,ts),mode='bilinear',align_corners=True).argmax(1).numpy();y=np.stack([b for _,b,_ in q])
            for a,b in zip(p,y):
                k=b!=255;C+=np.bincount(N*b[k]+a[k],minlength=N*N).reshape(N,N)
                for g in P:
                    t=b==g
                    if t.mean()>.003:P[g].append(((a==g)&t).sum()/(((a==g)&k)|t).sum())
    net.train();u=C.diagonal()/np.maximum(1,C.sum(0)+C.sum(1)-C.diagonal());return u,{NAMES[g]:float(np.mean(v)) for g,v in P.items()}
def train(steps,out,start=None,B=4):
    import torch,torch.nn as nn,torch.nn.functional as F
    torch.set_num_threads(3);torch.set_flush_denormal(True);net=network().to(memory_format=torch.channels_last)
    if start:net.load_state_dict(torch.load(start))
    L=json.load(open('scene/list.json'));v=Set(L[:240],5,True);V=[v[i] for i in range(240)];S=Set(L[240:],int(time.time()));SF=out.replace('.pt','.state');t0=time.time()
    def test(tag):u,p=score(net,V);print(tag,'| mean %.3f |'%u.mean(),' '.join('%s %.2f'%q for q in zip(NAMES,u)),'| by photo',{k:round(x,3) for k,x in p.items()},flush=True)
    test('start');fr=[p for c in list(net.c)[-9:] for p in c.parameters()];bb=[p for c in list(net.c)[:-9] for p in c.parameters()];opt=torch.optim.AdamW([dict(params=fr,lr=5e-4),dict(params=bb,lr=1.2e-4)],weight_decay=1e-4);sch=torch.optim.lr_scheduler.LambdaLR(opt,lambda i:min(1,(i+1)/60)*(.02+.98*(1-i/steps)**.9));ema={k:v.clone() for k,v in net.state_dict().items()};i0=0;run=0;kept=last=time.time()
    if os.path.exists(SF):q=torch.load(SF);net.load_state_dict(q['net']);opt.load_state_dict(q['opt']);sch.load_state_dict(q['sch']);ema=q['ema'];i0=q['i'];print('goes on at step',i0,flush=True)
    R=np.random.default_rng(i0);sizes=[int(R.choice([385,449,513])) for _ in range(steps-i0)];batches=[[(4*(i0+k)+j,t) for j in range(B)] for k,t in enumerate(sizes)];it=iter(torch.utils.data.DataLoader(S,batch_sampler=batches,num_workers=1,prefetch_factor=6))
    w=torch.tensor([.6,1.8,1.8,1.2,1,1,1,1,1,1.2,1,1,1.]);
    for i in range(i0,steps):
        if time.time()-kept>300:kept=time.time();torch.save(dict(net=net.state_dict(),opt=opt.state_dict(),sch=sch.state_dict(),ema=ema,i=i),SF+'.new');os.replace(SF+'.new',SF)
        while os.path.exists(out+'.pause'):time.sleep(.3)   # so that something else can be measured meanwhile
        x,y,h=next(it)
        with torch.autocast('cpu',dtype=torch.bfloat16):p=net(x.contiguous(memory_format=torch.channels_last))
        p=F.interpolate(p.float(),size=y.shape[1:],mode='bilinear',align_corners=True);ok=(y!=255).float();y=torch.where(y==255,0,y);ce=F.cross_entropy(p[:,:N],y,reduction='none');a=w[y]*ok
        l=(ce*a).sum()/a.sum();q=p[:,:N].softmax(1)
        for g in(1,2):   # small people and animals count too
            t=(y==g).float()*ok;r=q[:,g]*ok;l=l+.25*(1-(2*(r*t).sum((1,2))+400)/(r.sum((1,2))+t.sum((1,2))+400)).mean()
        who=((y==1)|(y==2)).float()*ok;l=l+1.5*(((p[:,N].sigmoid()-h)**2)*(.15+who)).sum()/(.15+who).sum()
        opt.zero_grad();l.backward();nn.utils.clip_grad_norm_(net.parameters(),1.);opt.step();sch.step();run=.98*run+.02*float(l.detach())
        with torch.no_grad():
            for k,v in net.state_dict().items():ema[k].lerp_(v,min(.01,1/(i+10)))
        if i==i0+20:print('%.2f s per step'%((time.time()-t0)/21),flush=True)
        if time.time()-last>1200 or i==steps-1:last=time.time();keep={k:v.clone() for k,v in net.state_dict().items()};net.load_state_dict(ema);test('%d loss %.4f'%(i+1,run/(1-.98**(i-i0+1))));torch.save(ema,out);net.load_state_dict(keep)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='pick':pick(int(a[1]))
    elif a[0]=='train':train(int(a[1]),*a[2:4])
    else:
        import torch;n=network();n.load_state_dict(torch.load(a[1]));write(n,a[2])
