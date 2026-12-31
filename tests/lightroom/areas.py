# Dehaze, Highlights, Shadows and Clarity above 0 once more, in Python and at full size: the reference look.js was built after and is tested against. The rules are explained in PROJECT.md ("One rule for Highlights, Shadows and Clarity").
#   python3 areas.py scene              the numbers of SCENE in tests/look.mjs (a drawn landscape)
#   python3 areas.py spots              the numbers of MILD (Clarity -100 and -50)
#   python3 areas.py in.jpg out.png '{"hi":-100,"cl":30}'
# Needs numpy, scipy and Pillow. The tables (film, zo) are read from look.js. A picture is an array h x w x 3, 0 to 255
import sys,os,re,json
import numpy as np
from PIL import Image
from scipy.ndimage import minimum_filter,uniform_filter,gaussian_filter
from scipy.interpolate import PchipInterpolator
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../look.js')).read()
def table(name):   # one entry of LR
    i=SRC.index('\n  %s:'%name)+len(name)+4;d=0
    for j in range(i,len(SRC)):
        d+=(SRC[j] in '[{')-(SRC[j] in ']}')
        if d==0:break
    t=re.sub(r'(\w+):',r'"\1":',SRC[i:j+1]);return json.loads(re.sub(r'(?<![\d])(-?)\.(\d)',r'\g<1>0.\2',t))
FILM,ZO=np.array(table('film')),table('zo')
Y6=np.array([.299,.587,.114]);PRO=np.array([[.52925,.32972,.14103],[.09828,.87337,.02835],[.01688,.11766,.86546]]);rnd=lambda v:int(np.floor(v+.5))
m=re.search(r'const mat3 PRO=mat3\(([^)]*)\)',SRC)
if m:PRO=np.array([float(v) for v in m.group(1).split(',')]).reshape(3,3).T
INV=np.linalg.inv(PRO)

# ---- light: sRGB levels to the light in front of the camera (ProPhoto, back through Adobe's film curve) and back
lin=lambda v:(lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))(np.asarray(v,float)/255)
enc=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-12)**(1/2.4)-.055)*255
U=np.linspace(0,1,len(FILM));up=lambda s:np.interp(np.sqrt(np.clip(s,0,1)),U,FILM)**2;dn=lambda c:np.interp(np.sqrt(np.clip(c,0,1)),FILM,U)**2
def order(c):   # strongest, weakest, where the middle one lies between them
    M=c.max(-1);n=c.min(-1);r=np.maximum(M-n,1e-9);return M,n,r,(c.sum(-1)-M-n-n)/r
def fw(s,k=.45):   # light to levels: the outer two channels take .45 of what the middle one misses
    a=np.maximum(s,0);t=up(a);M,n,r,F=order(a);X=t.max(-1);N=t.min(-1);D=t.sum(-1)-X-N-N-(X-N)*F;X=X+k*F*D;N=N+k*(1-F)*D;o=np.where((M-n>1e-9)[...,None],N[...,None]+(a-n[...,None])*((X-N)/r)[...,None],t);return enc(np.clip(o@INV.T,0,1))
def bw(rgb,k=.45):
    c=np.clip(lin(rgb)@PRO.T,0,1);M,n,r,F=order(c);X=M.copy();N=n.copy()
    for _ in range(8):a=dn(X);b=dn(N);D=up(b+(a-b)*F)-N-(X-N)*F;X=np.clip(M-k*F*D,0,1);N=np.clip(n-k*(1-F)*D,0,1)
    a=dn(X);b=dn(N);return np.where((M-n>1e-9)[...,None],b[...,None]+(c-n[...,None])*((a-b)/r)[...,None],dn(c))
stops=lambda a:np.log2(np.maximum(np.minimum(bw(a),1)@Y6,2**-11.54))

# ---- small tools
def down(a,N):
    h,w=a.shape[:2];L=max(h,w)
    if L<=N:return a
    b=a.reshape(h,w,-1);r=np.stack([np.asarray(Image.fromarray(b[...,c].astype(np.float32),'F').resize((max(1,rnd(w*N/L)),max(1,rnd(h*N/L))),Image.BOX)) for c in range(b.shape[2])],-1).astype(float);return r if a.ndim==3 else r[...,0]
box=lambda a,R:uniform_filter(a.astype(float),2*R+1,mode='nearest')
def guided(I,p,R,e):a,b=box(I,R),box(p,R);k=(box(I*p,R)-a*b)/(box(I*I,R)-a*a+e);return box(k,R),box(b-k*a,R)
def grow(m,h,w):
    H,W=m.shape;y=np.clip((np.arange(h)+.5)*H/h-.5,0,H-1);x=np.clip((np.arange(w)+.5)*W/w-.5,0,W-1);j=np.minimum(y.astype(int),max(0,H-2));i=np.minimum(x.astype(int),max(0,W-2));fy=(y-j)[:,None];fx=(x-i)[None];k=np.minimum(j+1,H-1);l=np.minimum(i+1,W-1)
    return (m[j][:,i]*(1-fx)+m[j][:,l]*fx)*(1-fy)+(m[k][:,i]*(1-fx)+m[k][:,l]*fx)*fy

# ---- Dehaze
def air(a):L=max(a.shape[:2]);v=minimum_filter(a.min(-1),2*max(1,rnd(.005*L))+1,mode='nearest');n=max(1,rnd(.0015*v.size));return np.median(a[v>=np.partition(v.ravel(),-n)[-n]],0)
def clear_part(a,A,N=640):   # how much of a point is the thing itself and not haze
    h,w=a.shape[:2];L=max(h,w);D=np.clip(minimum_filter((a/A).min(-1),2*max(1,rnd(.005*L))+1,mode='nearest'),0,1);t0=down(np.maximum((1-D)/(1-.2*D),.25),N);g=down(a,N)@Y6;R=max(g.shape)
    x,y=guided(g,t0,max(1,rnd(R/12)),.01);l=np.clip(g/(A@Y6),0,1);x,y=guided(g,np.maximum(x*g+y,(1-l+1e-6)/(1-.2*l)),max(1,rnd(.005*R)),.0001);return np.clip(grow(x,h,w)*(a@Y6)+grow(y,h,w),.02,1)[...,None]
def dehaze(rgb,dh):   # levels to light
    a=bw(rgb);A=air(a);t=clear_part(a,A);s=dh/100
    if s<0:F=A+(a-A)*t**5*np.exp(-max(0,.1237*lin(rgb).mean()-.0019));b=np.maximum(a,1e-7);return b*(np.maximum(F,1e-7)/b)**-s
    J=A+(a-A)*(1+s*(1/t-1));M=J.max(-1,keepdims=True);n=J.min(-1,keepdims=True);f=.4*a.min(-1,keepdims=True)/np.maximum(a.max(-1,keepdims=True),1e-6)*M;return np.where(n<f,M-(M-J)*(M-f)/np.maximum(M-n,1e-7),J)

# ---- Highlights, Shadows, Clarity above 0
def halve(a):
    def f(a):n=a.shape[0];p=np.pad(a,((2,2),(0,0)),'reflect' if n>2 else 'edge');return (p[:-4]+p[4:]+4*(p[1:-3]+p[3:-1])+6*p[2:-2])[::2]/16
    return f(f(a).T).T
def twice(a,H,W):
    def f(a,N):
        o=np.zeros((2*a.shape[0]+3,a.shape[1]));w=np.zeros(len(o))
        for i,q in enumerate((1,4,6,4,1)):o[i:i+2*len(a):2][:len(a)]+=q*a;w[i:i+2*len(a):2][:len(a)]+=q
        return (o/np.maximum(w,1e-9)[:,None])[2:2+N]
    return f(f(a,H).T,W).T
def change(d):return np.where(np.abs(d)<2.25,-4/60.75*d**3,-(np.abs(d)-1.5)*np.sign(d))
def squeeze(y,full,step=.75):   # what the local Laplacian does to the light: for Highlights/Shadows, for Clarity
    G=[y]
    while min(G[-1].shape)>1:G.append(halve(G[-1]))
    n=len(G)-1;lo,hi=y.min()-.001,y.max()+.001;R=max(2,int(np.ceil((hi-lo)/step))+1);st=(hi-lo)/(R-1);O=[np.zeros_like(g) for g in G[:n]]
    for g in np.linspace(lo,hi,R):
        P=change(y-g)
        for l in range(n):Q=halve(P);O[l]+=np.maximum(0,1-np.abs(G[l]-g)/st)*(P-twice(Q,*P.shape));P=Q
    r=np.log2(full/max(y.shape));out=[]
    for part in((.326,.729,1),(.782,1.674,2.166)):
        e=None
        for l in range(n-1,-1,-1):e=O[l]*np.interp(l+r,[0,1,2],part)+(0 if e is None else twice(e,*O[l].shape))
        out.append(e)
    return out
def measure(y,c):
    t,d,s=down(y,240),down(c,240),down(y,80);ok=(grow(s,*t.shape)<-.35)&(t>-11.3);f=lambda v:2**(.42*v)
    if ok.mean()<.002:ok[:]=True
    P=np.log2(f(t[ok]).mean())/.42;q=-np.log2(f(t+d).mean()/f(t[ok]).mean())/.42;mn,mx=t.min(),t.max();B=t+d+q;Q=np.quantile;v=t-t.mean();no=t<-.3;far=mx-(t[no].mean() if no.mean()>.01 else t.mean())
    F=np.array([np.log(np.mean(v**6)**(1/6)/max(t.std(),1e-9)),np.sqrt(np.mean(np.maximum(t-P,0)**2)),np.log(d.std()+.05),Q(t,.75)-P,P,q,1.89*(1-(P-Q(B,.001))/max(P-Q(t,.001),.2)),1.96*(1-(Q(B,.999)-P)/max(Q(t,.999)-P,.2))])
    J=ZO;z=np.clip((np.nan_to_num(F)-J['mean'])/J['sd'],np.array(J['lo'])-.5,np.array(J['hi'])+.5);N=np.array(J['near'],float);more=np.exp(-((z-N[:,:8]/100)**2).sum(1)/.32)@N[:,8:]/1000;o=np.r_[1,z];tri=np.triu_indices(9);val=lambda k:(o[tri[0]]*o[tri[1]])@np.array(J[k])
    w=np.clip((mx-mn)/1.5,0,1);return dict(P=P,q=np.clip(q+more[0],-3,6),mn=mn,mx=mx,black=mn+.985 if (t<-11.3).mean()<.0005 else -13.25,white=mx-.303,K=max(.2,val('K')+more[1])**2*w*w*(3-2*w),dark=val('dark')+more[2],light=val('light')+more[3],hold=np.clip((5.05-far)/.3,0,1))
def areas(rgb,look):
    rgb=np.asarray(rgb,float);h,w=rgb.shape[:2];hi,sh,cl,dh=[look.get(k,0)/100 for k in('hi','sh','cl','dh')];L=max(h,w);y0=stops(down(rgb,512));p=measure(y0,squeeze(y0,L)[0])   # the numbers always come from the photo itself
    I=dehaze(rgb,100*dh) if dh else bw(rgb);x=np.log2(np.maximum(np.minimum(I,1)@Y6,2**-11.54));y=np.minimum(stops(down(fw(I),512)),0) if dh else y0;C,D=[grow(a,h,w)*x+grow(b,h,w) for a,b in(guided(y,c,2,.02) for c in squeeze(y,L))]
    d=x-p['P'];u=np.clip(.5+.5*np.where(d<0,d/max(p['P']-p['black'],.2),d/max(p['white']-p['P'],.2)),0,1);e=C+p['q'];K=p['K'];r=0*x;opp=hi*sh<0
    A=K*(1-abs(sh) if opp else 1)*u+np.maximum(0,-e);B=K*(1-abs(hi) if opp else 1)*(1-u)+np.maximum(0,e)
    if hi<0:r=r+hi*A*(1-.486*p['hold']*np.exp(-np.maximum(p['mx']-x,0)/.613))
    if hi>0:r=r+hi*A/(1+np.minimum(A/np.maximum(1.03*(1-np.exp(np.minimum(x,0)/1.036)),1e-4),99)**8)**.125
    if sh>0:B=B*(1-.8*np.exp(-np.maximum(x-p['mn'],0)/.811));B=B/(1+(B/3.951)**8)**.125   # the darkest areas hold back, and nothing gets more than about 4 stops
    r=r+sh*B
    if cl>0:r=r+cl*(D+2.129*p['q']+d*np.where(d<0,p['dark'],p['light']))*(1-np.exp(-np.maximum(p['mx']-x,0)/.872))
    return fw(I*2**r[...,None]),p
# ---- Clarity below 0: how much brighter or darker a point is than a soft blur around it, both measured in an older kind of light (LR.F: stops of each level)
def older(rgb):
    F=np.array(table('F'));f=PchipInterpolator(F[0],F[1]);c=lin(rgb)@PRO.T;M,n,r,G=order(c);g=lambda q:2.**np.where(enc(q)<2,F[1][0]+np.log2(np.maximum(enc(q),1e-3)/2),f(np.clip(enc(q),F[0][0],255)));X=g(M);N=g(n);D=g(c.sum(-1)-M-n)-N-(X-N)*G;X=X+.163*G*D;N=N+.163*(1-G)*D
    return np.where((M-n>1e-9)[...,None],N[...,None]+(c-n[...,None])*((X-N)/r)[...,None],X[...,None])
def calm(rgb,cl):
    rgb=np.asarray(rgb,float);z=np.maximum(older(rgb)@[.25,.5,.25],.00195);l=np.log2(z);b=np.log2(gaussian_filter(z,.0145*max(z.shape),mode='nearest',truncate=3));a,v,d,e=table('cn');k=PchipInterpolator(a,v)(np.clip(l,a[0],a[-1]))*PchipInterpolator(d,e)(np.clip(l-b,d[0],d[-1]))
    return fw(bw(rgb)*2**((-cl/100)**.722*k)[...,None])
def spots(w=480,h=320):   # small bright and dark spots on tones from dark to bright, and a dark area (tests/look.mjs, MILD)
    y,x=np.mgrid[0:h,0:w];u,v=x%60,y%60;t=np.where((u>25)&(u<34)&(v>25)&(v<34),np.where((x//60+y//60)&1,12,238),np.where((x>=200)&(x<300)&(y>=200),18,np.floor(40+190*x/479+.5)));return np.stack([t,np.floor(t*.94+.5),np.floor(t*.8+.5)],-1).astype(float)
def scene(w=960,h=640):   # the landscape of tests/look.mjs
    y,x=np.mgrid[0:h,0:w].astype(float);s=np.sin;g=lambda n:(x//n+y//n)%2;sky=(235-60*y/260-25*np.maximum(0,x/w-.3))[...,None]*[.84,.93,1];f=(120+34*s(x/37)*s(y/23)+12*g(4))[...,None]*[1.02,1,.62];l=(30+16*g(8)+9*s(x/61))[...,None]*[1,1.08,.8];r=250+30*s(x/90)+12*s(x/23)
    a=np.where((y<r)[...,None],sky,np.where((y<r+170)[...,None],f,l));a[300:400,200:290]=[250,246,238];a[150:520,610:650]=[6,5,4];return np.floor(np.clip(a,0,255)+.5)
if __name__=='__main__':
    if sys.argv[1]=='spots':
        a=spots();T=json.loads(re.search(r'pt=(\[\[30,30\].*?\]\]);',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../look.mjs')).read()).group(1))
        for cl in(-100,-50):b=calm(a,cl);print(json.dumps([rnd(b[y-1:y+2,x-1:x+2,c].mean()) for x,y in T for c in range(3)],separators=(',',':')))
    elif sys.argv[1]=='scene':
        a=scene();T=re.search(r'SPOTS=(\[\[.*?\]\]),SCENE',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../look.mjs')).read(),re.S).group(1);g=lambda q:[round(float(q[y-8:y+8,x-8:x+8,c].mean()),1) for x,y in json.loads(T) for c in range(3)];js=lambda v:json.dumps(v,separators=(',',':')).replace('"','').replace('.0,',',').replace('.0]',']').replace(',0.',',.').replace('[0.','[.')
        for l in({},{'hi':-100},{'sh':100},{'cl':100},{'hi':100},{'sh':-100},{'hi':-100,'sh':100},{'hi':-60,'sh':40,'cl':30},{'cl':50,'dh':30},{'hi':-100,'dh':-50}):b,p=areas(a,l);print('  [%s,%s],'%(js(l),js(g(b if l else a))))
        print({k:round(float(v),3) for k,v in p.items()},file=sys.stderr)
    else:b,p=areas(np.asarray(Image.open(sys.argv[1]).convert('RGB')),json.loads(sys.argv[3]));Image.fromarray(np.floor(b+.5).astype(np.uint8)).save(sys.argv[2]);print({k:round(float(v),3) for k,v in p.items()})
