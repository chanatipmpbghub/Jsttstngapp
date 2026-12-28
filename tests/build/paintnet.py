"""Trains the network for what was painted over (masknet-paint.bin), starting from the one for taps (masknet-object.bin, Google's magic touch). Processor only, 3 cores, some hours.
   python3 paintnet.py photos test 123456789abcdef 1600     public photos with careful outlines (Open Images, test part) into photos/; files starting with 0 stay out, they are for measuring
   python3 paintnet.py hills                                 only with coco/ and scene/ from scenenet.py, for land and sky: notes how much of each photo is mountains
   python3 paintnet.py train 5000 out.pt [start.pt]         goes on where it was stopped (out.state)
   python3 paintnet.py mix start.pt out.pt .65 mix.pt        between the weights before and after a round: keeps what the round made forget
   python3 paintnet.py write out.pt masknet-paint.bin 3     3: three times as sure, so that the inside is full; the edge stays where it is
   (needs numpy, scipy, pillow, opencv, torch)
   7.35: made in rounds. First things tapped, lined and painted, then only painted ones, then 5,000 steps also with loose strokes (loose()), as fingers don't go neatly from edge to edge, then 4,300 also with strokes far over the edge (wide()). Taps and thin lines got no better than with the original, so they stay with it. """
import sys,os,csv,glob,io,json,struct,time,zipfile,numpy as np
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../masknet-object.bin');D='photos/'
# worn on, part of or contents of something larger: learned less often
PART=set('Suit;Clothing;Shorts;Dress;Jeans;Trousers;Swimwear;Shirt;Miniskirt;Skirt;Coat;Jacket;Tie;Sock;Scarf;Belt;Glove;Hat;Sun hat;Fedora;Cowboy hat;Sombrero;Swim cap;Boot;High heels;Sandal;Footwear;Roller skates;Diaper;Seat belt;Baseball glove;Watch;Human ear;Human mouth;Human nose;Human eye;Human hair;Human face;Human head;Human hand;Human arm;Human leg;Human foot;Wheel;Bicycle wheel;Tire;Vehicle registration plate;Door handle;Computer keyboard;Coffee;Tea;Drink;Juice;Wine;Beer;Cocktail;Milk;Drinking straw;Cheese;Guacamole;Power plugs and sockets;Light switch'.split(';'))
PEOPLE=set('Person;Man;Woman;Girl;Boy;Human body'.split(';'))

def photos(part,digits,N):
    import urllib.request,concurrent.futures as cf
    from PIL import Image
    B='https://storage.googleapis.com/openimages/v5/';os.makedirs('dl',exist_ok=True);os.makedirs(D,exist_ok=True)
    def dl(u,f):
        if not os.path.exists(f):
            b=urllib.request.urlopen(u,timeout=120).read();open(f+'.t','wb').write(b);os.rename(f+'.t',f)
        return f
    names=dict(csv.reader(open(dl(B+'class-descriptions-boxable.csv','dl/classes.csv'))));rows={}
    for r in csv.DictReader(open(dl(B+part+'-annotations-object-segmentation.csv','dl/%s.csv'%part))):rows.setdefault(r['ImageID'],[]).append(r)
    def one(a):
        z,i=a
        try:
            im=Image.open(io.BytesIO(urllib.request.urlopen('https://open-images-dataset.s3.amazonaws.com/%s/%s.jpg'%(part,i),timeout=30).read())).convert('RGB');s=im.size;q=min(1,1024/max(s));s=(round(s[0]*q),round(s[1]*q));idx=np.zeros((s[1],s[0]),np.uint8);L=[]
            for n,r in enumerate(rows[i][:8]):   # every thing gets a bit of its own: things may lie on each other
                m=np.asarray(Image.open(io.BytesIO(z[r['MaskPath']])).convert('L').resize(s,0))>127;idx|=m.astype(np.uint8)<<n;L.append([float(m.mean()),names.get(r['LabelName'],r['LabelName'])])
            im.resize(s,1).save(D+i+'.jpg',quality=92);Image.fromarray(idx).save(D+i+'.png');json.dump(L,open(D+i+'.json','w'));return 1
        except Exception:return 0
    for d in digits:
        zf=zipfile.ZipFile(dl(B+part+'-masks/%s-masks-%s.zip'%(part,d),'dl/%s-%s.zip'%(part,d)));have=set(zf.namelist());ids=sorted(i for i in {n.split('_')[0] for n in have} if i in rows and all(r['MaskPath'] in have for r in rows[i][:8]));np.random.default_rng(1).shuffle(ids);ids=ids[:N];Z={r['MaskPath']:zf.read(r['MaskPath']) for i in ids for r in rows[i][:8]}
        with cf.ThreadPoolExecutor(6) as p:print(part,d,sum(p.map(one,[(Z,i) for i in ids])),flush=True)

# ---- what a finger paints over the thing m
def inner(m):   # innermost point of an area
    import cv2
    d=cv2.distanceTransform(np.pad(m,1).astype(np.uint8),cv2.DIST_L2,3)[1:-1,1:-1];y,x=np.unravel_index(d.argmax(),d.shape);return x,y,d[y,x]
def line(P,p):   # as maskSee() draws it
    import cv2
    a=np.zeros(P,np.uint8);p=[tuple(int(round(v*8)) for v in q) for q in p]
    for i in range(len(p)):cv2.line(a,p[i],p[min(i+1,len(p)-1)],1,3,cv2.LINE_8,3)
    return a
def neat(m,rng):   # from edge to edge, or around
    ys,xs=np.where(m);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();r=float(np.clip(inner(m)[2]*rng.uniform(.5,1.1),4,60));p=[]
    if rng.random()<.73:
        up=(y1-y0)>=(x1-x0);lo,hi=(y0,y1) if up else (x0,x1);n=min(14,max(2,int(np.ceil((hi-lo)/(rng.uniform(1.2,2.2)*r)))))
        for i in range(n):
            t=lo+(i+.5)/n*(hi-lo);row=np.where(m[int(t)] if up else m[:,int(t)])[0]
            if len(row):a,b=row.min()-rng.uniform(-.4,.6)*r,row.max()+rng.uniform(-.4,.6)*r;a,b=(a,b) if b-a>.5*r else ((a+b)/2,)*2;q=[(a,t),(b,t)] if up else [(t,a),(t,b)];p+=q if i%2 else q[::-1]
    else:
        c=np.array([xs.mean(),ys.mean()]);an=np.arctan2(ys-c[1],xs-c[0]);R=np.hypot(xs-c[0],ys-c[1])
        for t in np.linspace(-np.pi,-np.pi+2*np.pi*rng.uniform(.5,1),int(rng.integers(9,16))):
            q=np.abs(np.angle(np.exp(1j*(an-t))))<.25
            if q.any():f=rng.uniform(.75,1.08)*R[q].max();p.append((c[0]+f*np.cos(t),c[1]+f*np.sin(t)))
    return p or [inner(m)[:2]]
def loose(m,rng):
    import cv2
    h,w=m.shape;ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();up=((y1-y0)>=(x1-x0))!=(rng.random()<.2);lo,hi=(y0,y1) if up else (x0,x1);r=float(np.clip(inner(m)[2]*rng.uniform(.4,1.05),4,45));A=lo+rng.uniform(0,.22)*(hi-lo);B=hi-rng.uniform(0,.28)*(hi-lo)
    def row(t):q=np.where(m[int(np.clip(t,0,h-1))] if up else m[:,int(np.clip(t,0,w-1))])[0];return (q.min(),q.max()) if len(q) else None
    P=lambda c,t:(float(c),float(t)) if up else (float(t),float(c));k=rng.random();p=[]
    if k<.36:     # from side to side, short of the edges
        n=int(np.clip(np.ceil((B-A)/(rng.uniform(1.4,3.2)*r)),2,14));u=rng.uniform(.05,.45)
        for i in range(n):
            t=A+(i+.5)/n*(B-A);q=row(t)
            if q:g=q[1]-q[0];a,b=q[0]+rng.uniform(-.05,u)*g,q[1]-rng.uniform(-.05,u)*g;e=[P(a,t+rng.uniform(-.4,.4)*r),P(b,t+rng.uniform(-.4,.4)*r)];p+=e if i%2 else e[::-1]
    elif k<.68:   # down one side and up again, two to four times along it
        for j in range(int(rng.choice([2,2,3,4]))):
            f=rng.uniform(.08,.92);T=np.linspace(A,B,int(rng.integers(3,8)));T=T[:max(2,int(len(T)*rng.uniform(.55,1.01)))] if j else T
            for t in (T if j%2==0 else T[::-1]):
                q=row(t)
                if q:p.append(P(q[0]+(f+rng.uniform(-.09,.09))*(q[1]-q[0]),t))
    else:         # a scribble
        E=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,3)[ys,xs];i=np.where(E>rng.uniform(.1,.4)*E.max())[0];q=[np.array([xs[j],ys[j]],float) for j in rng.choice(i,int(rng.integers(4,13)))];o=[q.pop(0)]
        while q:d=[np.hypot(*(o[-1]-v)) for v in q];o.append(q.pop(int(np.argsort(d)[min(len(d)-1,int(rng.integers(0,3)))])))
        p=[tuple(v) for v in o]
    if len(p)>2 and rng.random()<.6:   # rounder corners
        for _ in range(2):p=[p[0]]+[tuple((1-f)*np.array(a)+f*np.array(b)) for a,b in zip(p,p[1:]) for f in(.25,.75)]+[p[-1]]
    return p or [inner(m)[:2]]
def wide(m,rng):   # clearly over the edge: from side to side, or around it from outside. The thing is meant, not what lies beside it
    ys,xs=np.where(m);h,w=m.shape;x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();r=float(np.clip(inner(m)[2]*rng.uniform(.4,1.8),5,60));p=[]
    if rng.random()<.85:
        up=((y1-y0)>=(x1-x0))!=(rng.random()<.2);lo,hi=(y0,y1) if up else (x0,x1);A=lo+rng.uniform(-.08,.12)*(hi-lo);B=hi-rng.uniform(-.08,.15)*(hi-lo);n=int(np.clip(np.ceil((B-A)/(rng.uniform(1.2,2.6)*r)),2,14));o=rng.uniform(-.1,1.7,2);o[rng.integers(2)]=rng.uniform(.5,1.8)
        for i in range(n):
            t=A+(i+.5)/n*(B-A);q=np.where(m[int(np.clip(t,0,h-1))] if up else m[:,int(np.clip(t,0,w-1))])[0]
            if len(q):a,b=q.min()-(o[0]+rng.uniform(-.3,.3))*r,q.max()+(o[1]+rng.uniform(-.3,.3))*r;d=rng.uniform(-.3,.3)*r;e=[(a,t),(b,t+d)] if up else [(t,a),(t+d,b)];p+=e if i%2 else e[::-1]
    else:
        c=np.array([xs.mean(),ys.mean()]);an=np.arctan2(ys-c[1],xs-c[0]);R=np.hypot(xs-c[0],ys-c[1]);s=rng.uniform(-np.pi,np.pi)
        for t in np.linspace(s,s+2*np.pi*rng.uniform(.75,1.05),int(rng.integers(10,18))):
            q=np.abs(np.angle(np.exp(1j*(an-t))))<.25
            if q.any():f=rng.uniform(.98,1.2)*R[q].max();p.append((c[0]+f*np.cos(t),c[1]+f*np.sin(t)))
    return p or [inner(m)[:2]]
def ridge(a,l,rng):   # a: h x w x 3 (0..1), l: what is what (scenenet.py). Puts one to three farther ridges, each fainter, between the mountains and the sky of a photo. Gives the picture and the masks: the near mountains, then every ridge
    import cv2
    h,w=l.shape;M=(l==5);sky=(l==4);up=np.where(M.any(0),M.argmax(0),h);ok=[x for x in range(0,w) if up[x]<h and up[x]>.06*h and sky[max(0,up[x]-6):up[x],x].mean()>.4]
    if len(ok)<.35*w or M.mean()<.04:return None
    c=np.interp(np.arange(w),ok,up[ok]).astype(np.float32);fog=np.stack([np.median(a[max(0,int(c[x])-int(.05*h)):int(c[x]),x],0) for x in ok[::4]]).mean(0)*rng.uniform(.88,1.02);T=a[M];m0=T.mean(0);land=~sky;out=a.copy();masks=[]
    tex=cv2.resize(a[:,::-1],(w,h));tm=cv2.GaussianBlur(M[:,::-1].astype(np.float32),(0,0),6)[...,None];tex=np.where(M[:,::-1][...,None],tex,m0);al=rng.uniform(.3,.6);top=c
    for _ in range(int(rng.choice([1,2,3],p=[.45,.35,.2]))):
        q=np.roll(c,int(rng.integers(w)));q=q-q.mean();q=cv2.GaussianBlur(np.r_[q,q][None].astype(np.float32),(0,0),rng.uniform(1,12)+.01)[0][:w];j=np.linspace(0,1,w);q=q*(1-j)+np.roll(q,w//2)*j;s=min(1.4,.09*h/max(4,q.std()))*rng.uniform(.3,1);k=top.mean()-rng.uniform(.03,.13)*h+q*s+cv2.GaussianBlur(rng.normal(0,1,(1,w)).astype(np.float32),(0,0),3)[0]*rng.uniform(0,4);k=np.maximum(k,3);y=np.arange(h)[:,None]
        m=(y>k[None])&~land
        if m.mean()<.004:break
        t=np.clip((y-k[None])/max(8,(top-k).clip(4).mean()),0,1)[...,None];f=np.clip(al+rng.uniform(0,.75)*t**rng.uniform(1,3)*(1-al),0,.985);v=tex*(1-f)+fog*f;e=cv2.GaussianBlur(m.astype(np.float32),(0,0),rng.uniform(.5,1.1))[...,None]*(1-land[...,None]);out=out*(1-e)+v*e;masks.append(m);land=land|m;top=np.minimum(top,k);al=al+(1-al)*rng.uniform(.25,.6)
    return (np.clip(out,0,1),[M]+masks) if masks else None
def turn(p):   # like turns() in masknet.js: below 1.5 it is a thin line, which the other network gets
    a=np.array(p,float);a=a[::max(1,len(a)//40)] if len(a)>50 else a
    return 1 if len(a)<3 else np.hypot(*np.diff(a,axis=0).T).sum()/max(np.sqrt(((a[:,None]-a[None])**2).sum(-1)).max(),1e-3)

class Set:
    def __init__(s,S,seed=0,val=False):
        L=json.load(open('scene/list.json')) if os.path.exists('scene/list.json') else [];H=json.load(open('scene/hills.json')) if L else {};s.areas=L[:240] if val else [i for i in L[240:] for _ in range(1+(6 if H.get(i,0)>.04 else 0))]   # photos with mountains more often
        F=sorted(glob.glob(D+'*.json'));s.I=[];s.S=S;s.seed=seed;s.val=val
        for f in F[:300] if val else F[300:]:
            L=json.load(open(f));k=[(j,a,n in PART) for j,(a,n) in enumerate(L) if .0006<a<.85];s.I+=[(f[:-5],k)]*(2 if not val and any(n in PEOPLE for _,n in L) else 1) if k else []
    def __len__(s):return 10**6
    def __getitem__(s,q):
        import cv2
        cv2.setNumThreads(1);rng=np.random.default_rng((s.seed,q));S=s.S;s.kind=int(rng.choice(3,p=[.38,.32,.3]))   # loose, neat, wide
        if s.areas and (s.val=='areas' or not s.val and rng.random()<.42):
            r=s.area(q,rng)
            return s[q+1000003] if r is None else r
        while 1:
            i,k=s.I[q%len(s.I)] if s.val else s.I[rng.integers(len(s.I))];w=np.array([(1.6 if a<.02 else 1.)*((1.3 if s.kind else .5) if part else 1) for _,a,part in k]);m=(cv2.imread(i+'.png',-1)>>k[rng.choice(len(k),p=w/w.sum())][0])&1
            if m.sum()>60:break
            q+=1
        return s.view(q,rng,cv2.imread(i+'.jpg'),m)
    def area(s,q,rng):   # land and sky (7.36): a hill, trees, a wall. No thing with a name, but painted over all the same
        import cv2
        i=s.areas[q%len(s.areas)] if s.val else s.areas[rng.integers(len(s.areas))];a=cv2.imread('coco/im/%s.jpg'%i);l=cv2.imread('scene/lb/%s.png'%i)[...,2];h,w=l.shape;L=[];off=l==255
        if rng.random()<.75 and (l==5).mean()>.04:
            r=ridge(a.astype(np.float32)/255,l,rng)
            if r:a=(r[0]*255+.5).astype(np.uint8);L=[m for m in r[1] if m.mean()>.01];off=off&~np.any(r[1],0)
        if not L or rng.random()<.25:
            for g in(4,5,6,7,8,9,10,11,12):
                m=l==g
                if m.mean()<.015:continue
                n,c,z,_=cv2.connectedComponentsWithStats(cv2.dilate(m.astype(np.uint8),np.ones((9,9))));L+=[m&(c==j) for j in range(1,n) if z[j][4]>.015*h*w]   # parts that a trunk or a pole cuts apart belong together
        g_=[(3 if (l[m]<11).mean()>.5 else 1) for m in L];k=[(m,w) for m,w in zip(L,g_) if .006<m.mean()<.8];L=[m for m,_ in k];w=np.array([w for _,w in k],float)   # outdoors more than walls and floors
        return s.view(q,rng,a,L[rng.choice(len(L),p=w/w.sum())].astype(np.uint8),off) if L else None
    def view(s,q,rng,a,m,off=None):
        import cv2
        S=s.S;H,W=m.shape;ys,xs=np.where(m);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        # the place it is looked at, as the app does: from close by to the whole photo
        if rng.random()<.22:X0,Y0,X1,Y1=0,0,W,H
        else:t=max(x1-x0,y1-y0,.1*max(W,H))*rng.choice([.1,.22,.45,1.1,2.4],p=[.22,.28,.3,.12,.08])*rng.uniform(.7,1.4);b=rng.uniform(.4,1.6,4)*t;X0,Y0,X1,Y1=max(0,x0-b[0]),max(0,y0-b[1]),min(W,x1+b[2]),min(H,y1+b[3])
        M=np.float32([[S/(X1-X0),0,-X0*S/(X1-X0)],[0,S/(Y1-Y0),-Y0*S/(Y1-Y0)]]);f=max(X1-X0,Y1-Y0)/S;w=dict(flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        A=cv2.warpAffine(cv2.GaussianBlur(a,(0,0),f*.4) if f>1.3 else a,M,(S,S),**w)[...,::-1];m=cv2.warpAffine(m*255,M,(S,S),**w);z=np.zeros((S,S),bool) if off is None else cv2.warpAffine(off.astype(np.uint8),M,(S,S),flags=cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)>0
        if rng.random()<.5:A=A[:,::-1];m=m[:,::-1];z=z[:,::-1]
        A=A.astype(np.float32)/255;b=(m>127).astype(np.uint8)
        if b.sum()<40:return s[q+1000003]
        for _ in range(6):
            p=(loose,neat,wide)[s.kind](b,rng)
            if turn(p)>1.45:break
        if rng.random()<.6 and not s.val:   # other light, noise, black and white
            A=A**rng.uniform(.7,1.5)*rng.uniform(.75,1.2)*(rng.uniform(.88,1.12,3) if rng.random()<.5 else 1)
            if rng.random()<.25:A=A+rng.normal(0,rng.uniform(0,.05),A.shape)
            if rng.random()<.15:A=A.mean(-1,keepdims=True).repeat(3,-1)
        return np.concatenate([np.clip(A,0,1).astype(np.float32),line((S,S),p)[...,None].astype(np.float32)],-1).transpose(2,0,1),np.where(z,-1,m.astype(np.float32)/255)[None].astype(np.float32)   # -1: not known

# ---- the network as masknet-object.bin describes it (see masknet.py), and back
def read(f):b=open(f,'rb').read();n=struct.unpack('<I',b[:4])[0];return b,json.loads(b[4:4+n]),4+n
def network(f):
    import torch,torch.nn as nn,torch.nn.functional as F
    class Net(nn.Module):
        def __init__(s):
            super().__init__();b,s.d,at=read(f);s.c=nn.ModuleList()
            for q,_,_,I,O,k in (o[:6] for o in s.d['ops'] if o[0] in 'cd'):
                c=(I if q=='c' else 1)*k*k;S=np.frombuffer(b,'<f4',O,at);m=nn.Conv2d(I,O,k,groups=1 if q=='c' else O);m.bias.data=torch.from_numpy(np.frombuffer(b,'<f4',O,at+4*O).copy());m.weight.data=torch.from_numpy((np.frombuffer(b,np.int8,c*O,at+8*O).reshape(O,k,k,-1).transpose(0,3,1,2)*S[:,None,None,None]).astype(np.float32));at+=8*O+c*O;s.c.append(m)
        def forward(s,x):   # the value before the last sigmoid
            T={0:x};c=iter(s.c)
            for o in s.d['ops'][:-1]:
                q=o[0]
                if q in 'cd':
                    k,st,dl,act=o[5:9];v=T[o[1]];p=[max((-(-n//st)-1)*st+(k-1)*dl+1-n,0) for n in(v.shape[3],v.shape[2])];c_=next(c);v=F.conv2d(F.pad(v,(p[0]//2,p[0]-p[0]//2,p[1]//2,p[1]-p[1]//2)),c_.weight,c_.bias,st,0,dl,c_.groups);T[o[2]]=F.relu(v) if act==1 else F.relu6(v) if act==2 else v
                elif q=='+':T[o[3]]=T[o[1]]+T[o[2]]
                elif q=='*':T[o[3]]=T[o[1]]*T[o[2]]
                elif q=='g':T[o[2]]=T[o[1]].mean((2,3),keepdim=True)
                elif q=='s':T[o[2]]=T[o[1]].sigmoid()
                elif q=='r':T[o[3]]=F.interpolate(T[o[1]],size=T[o[2]].shape[2:],mode='bilinear',align_corners=False)
                elif q=='&':T[o[2]]=torch.cat([T[i] for i in o[1]],1)
            return T[s.d['ops'][-1][1]]
    return Net()
def write(net,f,sure=1):
    b,_,at=read(SRC);out=[b[:at]];C=list(net.c)
    for m in C:
        q=sure if m is C[-1] else 1;w=m.weight.detach().numpy().transpose(0,2,3,1).reshape(m.weight.shape[0],-1)*q;s=np.maximum(np.abs(w).max(1),1e-12)/127;out+=[s.astype('<f4').tobytes(),(m.bias.detach().numpy()*q).astype('<f4').tobytes(),np.clip(np.round(w/s[:,None]),-127,127).astype(np.int8).tobytes()]
    open(f,'wb').write(b''.join(out))

def train(steps,out,start=None,S=512,B=4):   # at the size the app works at, every fourth batch smaller
    import torch,torch.nn as nn,torch.nn.functional as F
    torch.set_num_threads(3 if not os.path.exists('scene') else 2);torch.set_flush_denormal(True);net=network(SRC).to(memory_format=torch.channels_last)
    if start:net.load_state_dict(torch.load(start))
    V=[]
    for val,n in((True,300),('areas',160)):VS=Set(S,9,val);V+=[(*VS[i],VS.kind if val is True else 3) for i in range(n if val is True or VS.areas else 0)]
    K=np.array([v[2] for v in V]);X=(torch.from_numpy(np.stack([v[0] for v in V]))*255+.5).byte();Y=torch.from_numpy(np.stack([v[1] for v in V]));OK=Y>=0;Y=Y>.5;del V
    def test(tag):
        net.eval();r=[]
        with torch.no_grad():
            for i in range(0,len(X),5):p=(net(X[i:i+5].float()/255)>0)&OK[i:i+5];y=Y[i:i+5];r+=((p&y).sum((1,2,3)).float()/(p|y).sum((1,2,3)).float()).tolist()
        r=np.array(r);print(tag,'overlap: loose %.3f neat %.3f wide %.3f, land and sky %.3f, bad (below half) %d and %d of %d'%(*(r[K==k].mean() if (K==k).any() else 0 for k in range(4)),(r[K<3]<.5).sum(),(r[K==3]<.5).sum(),len(r)),flush=True);net.train()
    test('start');it=iter(torch.utils.data.DataLoader(Set(S,int(time.time())),batch_size=B,num_workers=2 if os.path.exists('scene') else 1,prefetch_factor=6));P=list(net.parameters());opt=torch.optim.AdamW(P,lr=1.8e-4,weight_decay=1e-4);sch=torch.optim.lr_scheduler.LambdaLR(opt,lambda i:min(1,(i+1)/100)*(.02+.98*(1-i/steps)**.9));ema={k:v.clone() for k,v in net.state_dict().items()};SF=out.replace('.pt','.state');i0=0;run=0;kept=last=time.time()
    if os.path.exists(SF):q=torch.load(SF);net.load_state_dict(q['net']);opt.load_state_dict(q['opt']);sch.load_state_dict(q['sch']);ema=q['ema'];i0=q['i'];print('goes on at step',i0,flush=True)
    for i in range(i0,steps):
        if time.time()-kept>300:kept=time.time();torch.save(dict(net=net.state_dict(),opt=opt.state_dict(),sch=sch.state_dict(),ema=ema,i=i),SF+'.new');os.replace(SF+'.new',SF)
        while os.path.exists(out+'.pause'):time.sleep(.3)   # so that something else can be measured meanwhile
        x,y=next(it);ok=(y>=0).float();y=y.clamp(min=0)
        if i%4==3:x=F.interpolate(x,size=(384,384),mode='area');x[:,3]=(x[:,3]>.3).float();y=F.interpolate(y,size=(384,384),mode='area');ok=(F.interpolate(ok,size=(384,384),mode='area')>.99).float()
        p=net(x.contiguous(memory_format=torch.channels_last));w=(1+2*(F.max_pool2d(y,11,1,5)+F.max_pool2d(-y,11,1,5)))*ok;pr=p.sigmoid()*ok;y=y*ok   # the edge counts more
        l=(F.binary_cross_entropy_with_logits(p,y,weight=w,reduction='none').mean((1,2,3))+.7*(1-(2*(pr*y).sum((1,2,3))+200)/(pr.sum((1,2,3))+y.sum((1,2,3))+200))).mean()
        opt.zero_grad();l.backward();nn.utils.clip_grad_norm_(P,1.);opt.step();sch.step();run=.98*run+.02*float(l.detach())
        with torch.no_grad():
            for n,v in net.state_dict().items():ema[n].lerp_(v,min(.01,1/(i+10)))   # the mean of the last steps is what is kept
        if time.time()-last>1200 or i==steps-1:last=time.time();keep={n:v.clone() for n,v in net.state_dict().items()};net.load_state_dict(ema);test('%d loss %.4f'%(i+1,run/(1-.98**(i-i0+1))));torch.save(ema,out);net.load_state_dict(keep)

if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='photos':photos(a[1],a[2],int(a[3]))
    elif a[0]=='hills':import cv2;json.dump({i:round(float((cv2.imread('scene/lb/%s.png'%i)[...,2]==5).mean()),3) for i in json.load(open('scene/list.json'))},open('scene/hills.json','w'))
    elif a[0]=='train':train(int(a[1]),*a[2:])
    elif a[0]=='mix':import torch;A,B=torch.load(a[1]),torch.load(a[2]);f=float(a[3]);torch.save({k:A[k]*(1-f)+B[k]*f for k in A},a[4])
    else:
        import torch;n=network(SRC);n.load_state_dict(torch.load(a[1]));write(n,a[2],float(a[3]))
