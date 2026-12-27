# the trained sky network as a file for the app
import sys,json,struct,numpy as np,torch
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import importlib.util as U
B='./'
b=open(B+'bin/mask-sky.bin','rb').read();n=struct.unpack('<I',b[:4])[0];d=json.loads(b[4:4+n]);st=torch.load(sys.argv[1]);ops=d['ops'];ops[-1][4]=1;f=open(sys.argv[2],'wb')
q=dict(ops=ops,out=d['out'],n=d['n'],bits=8,kind='sky');q=json.dumps(q,separators=(',',':')).encode();f.write(struct.pack('<I',len(q))+q);j=0
for o in ops:
    if o[0] not in 'cd':continue
    w=st['c.%d.weight'%j].numpy();bi=st['c.%d.bias'%j].numpy();j+=1;w=w.transpose(0,2,3,1).reshape(w.shape[0],-1);s=np.abs(w).max(1)/127;s[s==0]=1;f.write(s.astype('<f4').tobytes()+bi.astype('<f4').tobytes()+np.round(w/s[:,None]).astype(np.int8).tobytes())
print(f.tell(),j)
