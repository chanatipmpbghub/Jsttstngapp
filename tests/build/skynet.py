# Teaches the sky network (DeepLab with MobileNet v2, trained on ADE20K) on COCO photos: one output, sky or not. Half of the mountains get artificial fog (haze.py). python skynet.py steps threads folder [start.pt]
import sys,json,numpy as np,time,struct,zipfile,io,os
import torch,torch.nn as nn,torch.nn.functional as F
from PIL import Image
from haze import haze
B=sys.argv[3] if len(sys.argv)>3 else './'   # holds bin/mask-sky.bin (from masknet.py), coco/im (photos), coco/z/annotations (COCO panoptic labels), coco/list.json ([[label file, [ids of the sky]], ...]), list2.json and far.json (skypick.py), out/
steps,th=int(sys.argv[1]),int(sys.argv[2]);torch.set_num_threads(th);torch.set_flush_denormal(True)
b=open(B+'bin/mask-sky.bin','rb').read();n=struct.unpack('<I',b[:4])[0];d=json.loads(b[4:4+n]);at=4+n
class Net(nn.Module):
    def __init__(s):
        super().__init__();s.ops=[o for o in d['ops']];s.c=nn.ModuleList();global at
        for o in s.ops:
            if o[0] not in 'cd':continue
            q,_,_,I,O,k=o[:6];c=(I if q=='c' else 1)*k*k;S=np.frombuffer(b,'<f4',O,at);bi=np.frombuffer(b,'<f4',O,at+4*O);w=np.frombuffer(b,np.int8,c*O,at+8*O).reshape(O,k,k,-1).transpose(0,3,1,2)*S[:,None,None,None];at+=8*O+c*O
            m=nn.Conv2d(I,O,k,groups=1 if q=='c' else O);m.weight.data=torch.from_numpy(w.astype(np.float32).copy());m.bias.data=torch.from_numpy(bi.copy());s.c.append(m)
        l=s.c[-1];q=nn.Conv2d(256,1,1);w=l.weight.data[1:];q.weight.data=(w[2]-w[[i for i in(0,4,16,21,26,60)]].mean(0))[None].clone();q.bias.data=(l.bias.data[3]-l.bias.data[[1,5,17,22,27,61]].mean())[None].clone();s.c[-1]=q   # 151 classes -> sky against building, tree, mountain, sea, water, river
        s.ops[-1]=s.ops[-1][:4]+[1]+s.ops[-1][5:]
    def forward(s,x):
        T={0:x};j=0
        for o in s.ops:
            q=o[0]
            if q in 'cd':
                _,a,u,I,O,k,st,dl,act=o[:9];v=T[a]
                if k>1 or st>1:
                    h,w=v.shape[2:];p=[max((-(-n//st)-1)*st+(k-1)*dl+1-n,0) for n in(w,h)];v=F.pad(v,(p[0]//2,p[0]-p[0]//2,p[1]//2,p[1]-p[1]//2))
                c=s.c[j];j+=1;v=F.conv2d(v,c.weight,c.bias,st,0,dl,c.groups);T[u]=F.relu(v) if act==1 else F.relu6(v) if act==2 else v
            elif q=='+':T[o[3]]=T[o[1]]+T[o[2]]
            elif q=='g':T[o[2]]=T[o[1]].mean((2,3),keepdim=True)
            elif q=='r':T[o[3]]=F.interpolate(T[o[1]],size=T[o[2]].shape[2:],mode='bilinear',align_corners=True)
            elif q=='&':T[o[2]]=torch.cat([T[i] for i in o[1]],1)
            else:raise Exception(q)
        return T[d['out']]
def lift(a):   # brightness correction, as the app does it: dark photos are lifted first
    m=np.median(a.max(-1));g=np.clip(np.log(.5)/np.log(max(m,.004)),.35,1) if m<.35 else 1;a=a**g;return np.clip(a/max(np.percentile(a,99.5),.3),0,1)
if __name__=='__main__':
    zp=zipfile.ZipFile(B+'coco/z/annotations/panoptic_train2017.zip');L=json.load(open(B+'coco/list.json'));rng=np.random.default_rng(1)
    far=json.load(open(B+'coco/far.json'));M=json.load(open(B+'coco/list2.json'))   # photos with mountains; which parts of a photo are mountains or sea
    L=[l for l in L if os.path.exists(B+'coco/im/'+l[0].replace('.png','.jpg'))];V=L[:160];L=L[160:];VM=M[:80];M=M[80:];print(len(L),len(M),flush=True)
    def item(l,S=None,aug=True,fog=None):
        i=Image.open(B+'coco/im/'+l[0].replace('.png','.jpg')).convert('RGB');y=np.asarray(Image.open(io.BytesIO(zp.read('panoptic_train2017/'+l[0]))).convert('RGB')).astype(np.int32);y=y[...,0]+256*y[...,1]+65536*y[...,2];s=np.isin(y,l[1]).astype(np.uint8)*255;s[y==0]=127
        g=fog or aug and l[0] in far and rng.random()<.6 and rng
        if g:i=Image.fromarray((haze(np.asarray(i).astype(np.float32)/255,s>127,np.isin(y,far[l[0]]),g)*255+.5).astype(np.uint8))
        s=Image.fromarray(s);W,H=i.size;S=S or int(rng.integers(17,29))*16+1
        if aug:
            k=rng.uniform(.55,1);w,h=W*k,H*k;x0,y0=rng.uniform(0,W-w),rng.uniform(0,H-h);bx=(x0,y0,x0+w,y0+h);i=i.resize((TS,TS),Image.BILINEAR,bx);s=s.resize((TS,TS),Image.NEAREST,bx)
        else:i=i.resize((TS,TS),Image.BILINEAR);s=s.resize((TS,TS),Image.NEAREST)
        a=np.asarray(i).astype(np.float32)/255;s=np.asarray(s)
        if aug:
            if rng.random()<.5:a=a[:,::-1];s=s[:,::-1]
            r=rng.random()
            if r<.25:a=(a**rng.uniform(1.2,2.6))*rng.uniform(.15,.9);a=a+rng.normal(0,rng.uniform(0,.03),a.shape)          # night
            elif r<.5:a=a*rng.uniform(.8,1.3)+rng.uniform(0,.15)
            if rng.random()<.35:a=a*np.array([rng.uniform(.8,1.25),1,rng.uniform(.7,1.25)])                                 # sunrise, blue hour
            a=np.clip(a,0,1).astype(np.float32)
        return lift(a)*2-1,s
    net=Net();net.load_state_dict(torch.load(sys.argv[4])) if len(sys.argv)>4 else None;T=[]
    def test(tag):
        global TS;TS=385;net.eval();out=[]
        with torch.no_grad():
            for V_,fog in((V,0),(VM,1)):
                iu=[0,0];wr=t=0
                for i in range(0,len(V_),8):
                    q=[item(l,aug=False,fog=np.random.default_rng(i+k) if fog else None) for k,l in enumerate(V_[i:i+8])];x=torch.from_numpy(np.stack([a for a,_ in q])).permute(0,3,1,2).float();y=np.stack([b for _,b in q]);p=F.interpolate(net(x),size=(TS,TS),mode='bilinear',align_corners=True)[:,0].numpy()>0;ok=y!=127;s=y>127;iu[0]+=(p&s&ok).sum();iu[1]+=((p|s)&ok).sum();wr+=((p!=s)&ok).sum();t+=ok.sum()
                out.append('IoU %.4f wrong %.2f %%'%(iu[0]/iu[1],100*wr/t))
        print(tag,'| all',out[0],'| fog',out[1],flush=True);net.train()
    test('start')
    fr=[p for c in list(net.c)[-9:] for p in c.parameters()];bb=[p for c in list(net.c)[:-9] for p in c.parameters()]
    opt=torch.optim.AdamW([dict(params=fr,lr=3e-4),dict(params=bb,lr=5e-5)],weight_decay=1e-4);sch=torch.optim.lr_scheduler.LambdaLR(opt,lambda i:min(1,(i+1)/40)*(.02+.98*(1-i/steps)**.9));t0=time.time();run=0;ema={k:v.clone() for k,v in net.state_dict().items()};rep=0
    for i in range(steps):
        TS=int(rng.integers(18,26))*16+1;q=[item(L[j]) for j in rng.integers(0,len(L),3)]+[item(M[j]) for j in rng.integers(0,len(M),3)];x=torch.from_numpy(np.stack([a for a,_ in q]).copy()).permute(0,3,1,2).float();y=torch.from_numpy(np.stack([b for _,b in q]).astype(np.int64).copy())
        p=F.interpolate(net(x),size=(TS,TS),mode='bilinear',align_corners=True)[:,0];g=(y>127).float();ok=(y!=127).float();e=F.max_pool2d(g[:,None],9,1,4)[:,0]-(-F.max_pool2d(-g[:,None],9,1,4))[:,0]
        w=ok*(1-.7*e);l=(F.binary_cross_entropy_with_logits(p,g,reduction='none')*w).sum()/w.sum();pr=p.sigmoid();dice=1-(2*(pr*g*w).sum((1,2))+60)/((pr*w).sum((1,2))+(g*w).sum((1,2))+60);l=l+.4*dice.mean()
        opt.zero_grad();l.backward();nn.utils.clip_grad_norm_(net.parameters(),1.);opt.step();sch.step();run=.98*run+.02*float(l.detach())
        with torch.no_grad():
            for k,v in net.state_dict().items():ema[k].lerp_(v,min(.02,1/(i+1)*10))
        if i==9:print('%.2f s per step'%((time.time()-t0)/10),flush=True)
        if time.time()-t0>360*(rep+1) or i==steps-1:
            rep+=1;keep={k:v.clone() for k,v in net.state_dict().items()};net.load_state_dict(ema);test('%d %d s loss %.4f'%(i+1,time.time()-t0,run/(1-.98**(i+1))));torch.save(ema,B+'out/sky2.pt');net.load_state_dict(keep)
