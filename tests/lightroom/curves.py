# Developer-only: the curves of Shadows, Highlights and Clarity in look.js (LR.near). For every picture that Lightroom edited: the numbers of light() and rough() (curves.mjs) and what each brightness got.
# A new photo gets a mix of the curves of the pictures that are most like it (a Gaussian process). Judged by leaving one photo out each time.
# curves.py feat.json points.pkl [out.json]   points: name -> {'hi-100': [light of the area, stops given (Highlights -100), share of the photo], 'sh100': ..., 'cl100': what Lightroom's Clarity 100 gives more than clarity() in look.js}
import re,json,pickle,sys,numpy as np
FX=np.array([2,4,8,16,26,40,56,72,90,110,130,150,170,190,205,216,226,234,240,245,250,255.]);FY=np.array([-6.583,-5.727,-4.728,-3.678,-2.876,-2.188,-1.62,-1.122,-.653,-.229,.154,.518,.888,1.279,1.619,1.904,2.209,2.496,2.804,2.959,3.257,3.681])
lev=lambda s:np.interp(s,FY,FX)
DIG=1000   # the curves are sums of thousands of numbers: these must keep three digits
PLAIN=('s1034','s1035','s1036','s1013','s1015','s1016','s1018','s1041')   # three gradients, and five pictures of two halves (Clarity leaves those as they are)
GROUPS=(slice(1,8),slice(8,16),slice(16,18),slice(18,22))
# for each tool: sg how exact the curves are taken (plain: of grey gradients, their names start with s), le how far a brightness reaches, amp and back how much alike pictures and all pictures count,
# far how much less the numbers of light() count, rough whether those of rough() count
SET={'sh100':dict(sg=.15,plain=.4,le=1.6,amp=.8,back=3/.8,far=1,rough=False),'hi-100':dict(sg=.15,plain=.4,le=1.6,amp=.8,back=3/.8,far=1,rough=False),'cl100':dict(sg=.05,plain=.07,le=1.,amp=.3,back=.1,far=6,rough=True)}
def scales(F,photo):   # each of the groups counts the same
    w=np.ones(F.shape[1]);dist=lambda q:(lambda d:np.median(d[d>0]))(((q[:,None]-q[None])**2).sum(2))
    for g in GROUPS:w[g]=np.sqrt(1/dist(F[photo][:,g]))   # x .5 / .5
    w[22:]=.5*np.sqrt(1/dist(F[photo][:,22:]));return w
class Curves:
    def __init__(s,names,F,pts,SET=SET):
        s.names,s.F,s.pts,s.S=names,F.copy(),pts,SET;s.photo=np.array([n[0]!='s' for n in names]);s.w=np.round(scales(F,s.photo)*20,2)/20;s.F[:,0]=np.round(F[:,0],3);s.G=np.round(F*s.w*20)/20   # learned with the numbers as the app gets them, rounded
    def set(s,k):
        q=[s.pts[n].get(k,np.zeros((3,0))) for n in s.names];g=np.concatenate([np.full(v.shape[1],i) for i,v in enumerate(q)]);return(g,)+tuple(np.concatenate(q,1))
    def ke(s,e,f,a,b,le):return np.exp(-.5*((((e-a)[:,None]-(f-b)[None])/le)**2+((e[:,None]-f[None])/2/le)**2))
    def far(s,o):d=((s.G[:,None]-s.G[None])**2);return d[...,1:22].sum(2)/o['far']**2+(d[...,22:].sum(2) if o['rough'] else 0)
    def fit(s,k):
        o=s.S[k];g,e,y,c=s.set(k);a=s.F[g,0];K=o['amp']*(np.exp(-.5*s.far(o))+o['back'])[np.ix_(g,g)]*s.ke(e,e,a,a,o['le']);A=np.linalg.inv(K+np.diag(np.where(s.photo,o['sg'],o['plain'])[g]**2+.0004/(c+.01)));return g,e,y,c,A,A@y,K
    def judge(s,k):   # for each photo: how many levels its curve is off when it is not among the pictures learned from, when it is, and without a curve
        g,e,y,c,A,al,K=s.fit(k);r={};off=lambda p,t:(np.abs(lev(e[t]+p)-lev(e[t]+y[t]))*c[t]).sum()
        for i in np.unique(g[s.photo[g]]):t=g==i;r[s.names[i]]=(off(y[t]-np.linalg.solve(A[np.ix_(t,t)],al[t]),t),off((K@al)[t],t),off(0,t))
        return r
if __name__=='__main__':
    F=json.load(open(sys.argv[1]));P=pickle.load(open(sys.argv[2],'rb'));names=[n for n in P if n in F and(n[0]!='s' or n in PLAIN)];X=np.array([F[n] for n in names]);C=Curves(names,X,P);rows=[[round(X[i,0],3),*np.round(C.G[i,1:]*20).astype(int)] for i in range(len(names))]
    for k in('sh100','hi-100','cl100'):
        v=np.array(list(C.judge(k).values()));print('%-7s effect %.1f levels, curve off by %.2f for photos never seen (median %.1f), %.2f for photos learned from'%(k,v[:,2].mean(),v[:,0].mean(),np.median(v[:,0]),v[:,1].mean()));g,e,y,c,A,al,K=C.fit(k)
        for i in range(len(names)):   # numbers from the first to the last brightness, .4 stops apart
            t=g==i
            if not t.any():rows[i].append([0]);continue
            n=np.round((e[t]+6.8)/.4).astype(int);a=np.zeros(n[-1]-n[0]+1);a[n-n[0]]=al[t]*(-1 if k[0]=='h' else 1);rows[i].append([int(n[0]),*np.round(a*DIG).astype(int)])
        w=np.concatenate([al[g==i]-np.round(al[g==i]*DIG)/DIG for i in range(len(names))]);q=K@w;print('        rounding moves the curves by %.3f stops at most'%np.abs(q).max())
    if len(sys.argv)>3:
        z=lambda v:re.sub(r'(?<!\d)0\.','.',json.dumps(v,separators=(',',':'),default=lambda q:q.item()));open(sys.argv[3],'w').write('  nw:'+z([round(q*20,2) for q in C.w[1:]])+',\n  near:['+',\n    '.join(z(r) for r in rows)+'],\n');print(len(open(sys.argv[3]).read()),'letters')
