"""Turns the networks for masks into the files the app reads (masknet-subject.bin, masknet-sky.bin, masknet-object.bin; masknet-paint.bin comes from paintnet.py).
   python3 masknet.py subject u2netp.onnx out.bin | sky ade.tflite out.bin | object magic_touch.tflite out.bin   (needs numpy, onnx or ai-edge-litert)
   A file: length of the description (4 bytes), the description as JSON, then per convolution a scale for every output channel, its bias (both float32) and the weights as whole numbers (1 byte each, or 2 where the description says bits: 16).
   The description: ops in order, tensors by number (0 is the picture, h x w x channels):
     ['c',in,out,I,O,k,s,d,act]  convolution, ['d',...] the same with one filter per channel. pad: like TensorFlow's SAME, or (k-1)*d/2 on every side where the 10th value is 1
     ['+',a,b,out] ['*',a,b,out] ['g',in,out] mean over the picture, ['r',in,like,out,mode] resized to the size of like (0: half pixels, 1: corners on corners, 2: x/scale), ['&',[ins],out] side by side, ['m',in,out] largest of 2 x 2, ['s',in,out] sigmoid
   act: 0 none, 1 relu, 2 relu6 """
import sys,json,struct,numpy as np
def tflite(path):
    from ai_edge_litert import schema_py_generated as S
    raw=open(path,'rb').read();m=S.ModelT.InitFromObj(S.Model.GetRootAsModel(raw,0));g=m.subgraphs[0];N={v:k for k,v in vars(S.BuiltinOperator).items() if isinstance(v,int)};val={};ids={};ops=[];W=[]
    def const(i):
        if i in val:return val[i]
        t=g.tensors[i];b=m.buffers[t.buffer].data
        if b is None or not len(b):return None
        v=np.frombuffer(bytes(b),{0:np.float32,1:np.float16,2:np.int32}[t.type]).reshape(t.shape);val[i]=v;return v
    def T(i):return ids.setdefault(i,len(ids))
    shape=lambda i:list(map(int,g.tensors[i].shape));T(g.inputs[0])
    for o in g.operators:
        c=m.operatorCodes[o.opcodeIndex];n=N[max(c.builtinCode,c.deprecatedBuiltinCode)];q=o.builtinOptions;i,u=list(o.inputs),o.outputs[0]
        if n=='DEQUANTIZE':val[u]=const(i[0]).astype(np.float32)
        elif n in('CONV_2D','DEPTHWISE_CONV_2D'):
            w=const(i[1]).astype(np.float32);b=const(i[2]).astype(np.float32);act={0:0,1:1,3:2}[q.fusedActivationFunction];assert q.padding==0 or w.shape[1]==1,'SAME';assert w.shape[1]==w.shape[2] and q.strideH==q.strideW and q.dilationHFactor==q.dilationWFactor
            if n=='CONV_2D':ops.append(['c',T(i[0]),T(u),w.shape[3],w.shape[0],w.shape[1],q.strideH,q.dilationHFactor,act]);W.append((w.reshape(w.shape[0],-1),b))                  # o,(y,x,i)
            else:
                assert q.depthMultiplier==1;ops.append(['d',T(i[0]),T(u),w.shape[3],w.shape[3],w.shape[1],q.strideH,q.dilationHFactor,act]);W.append((w[0].transpose(2,0,1).reshape(w.shape[3],-1),b))
        elif n in('ADD','MUL'):assert q.fusedActivationFunction==0;assert const(i[0]) is None and const(i[1]) is None,(n,'const');ops.append(['+' if n=='ADD' else '*',T(i[0]),T(i[1]),T(u)])
        elif n=='LOGISTIC':ops.append(['s',T(i[0]),T(u)])
        elif n=='MEAN':ops.append(['g',T(i[0]),T(u)])
        elif n=='AVERAGE_POOL_2D':assert q.filterHeight==shape(i[0])[1],q.filterHeight;ops.append(['g',T(i[0]),T(u)])
        elif n=='RESIZE_BILINEAR' and shape(i[0])==shape(u):ids[u]=T(i[0])   # nothing to do
        elif n=='RESIZE_BILINEAR':ops.append(['r',T(i[0]),None,T(u),1 if q.alignCorners else 0 if q.halfPixelCenters else 2,shape(u)[1]])
        elif n=='CONCATENATION':ops.append(['&',[T(j) for j in i],T(u)])
        else:raise Exception(n)
    # a resize goes to the size of another tensor, so that pictures of any shape work
    size={ids[i]:shape(i)[1] for i in ids if len(g.tensors[i].shape)==4}
    for k,o in enumerate(ops):
        if o[0]=='r':
            c=next((p for p in ops[k:] if p[0]=='&' and o[3] in p[1]),None);l=next((j for j in c[1] if j!=o[3] and j in size and not any(p[0]=='r' and p[3]==j for p in ops)),None) if c else None;o[2]=0 if l is None else l;assert l is None or size[l]==o[5],(o,size[l]);o.pop()
    return ops,W,T(g.outputs[0]),len(ids)
def onnx_(path,mode):
    import onnx;from onnx import numpy_helper as H
    g=onnx.load(path).graph;val={t.name:H.to_array(t) for t in g.initializer};ids={};ops=[];W=[];src={};alias={}
    def T(n):n=alias.get(n,n);return ids.setdefault(n,len(ids))
    T(g.input[0].name);size={}
    for n in g.node:
        a={x.name:x for x in n.attribute};i,u=list(n.input),n.output[0];k=n.op_type
        if k=='Conv':w=val[i[1]];W.append([w.transpose(0,2,3,1).reshape(w.shape[0],-1).astype(np.float32),val[i[2]].astype(np.float32)]);ops.append(['c',T(i[0]),T(u),w.shape[1],w.shape[0],w.shape[2],a['strides'].ints[0],a['dilations'].ints[0],0,1]);src[u]=(ops[-1],W[-1])
        elif k=='BatchNormalization':
            o,w=src[i[0]];s,b,m,v=[val[j].astype(np.float32) for j in i[1:5]];f=s/np.sqrt(v+a['epsilon'].f);w[0]=w[0]*f[:,None];w[1]=(w[1]-m)*f+b;alias[u]=alias.get(i[0],i[0]);src[u]=src[i[0]]
        elif k=='Relu':src[i[0]][0][8]=1;alias[u]=alias.get(i[0],i[0])
        elif k=='MaxPool':ops.append(['m',T(i[0]),T(u)])
        elif k=='Add':ops.append(['+',T(i[0]),T(i[1]),T(u)])
        elif k=='Sigmoid':ops.append(['s',T(i[0]),T(u)])
        elif k=='Resize':ops.append(['r',T(i[0]),None,T(u),mode])
        elif k=='Concat' and i[0] in ids or k=='Concat' and alias.get(i[0]) in ids:ops.append(['&',[T(j) for j in i],T(u)])
    for k,o in enumerate(ops):   # resized to the size of its neighbour in the next concat; the last ones to the picture itself
        if o[0]=='r':c=next((p for p in ops[k:] if p[0]=='&' and o[3] in p[1]),None);l=[j for j in c[1] if j!=o[3] and not any(p[0]=='r' and p[3]==j for p in ops)] if c else [];o[2]=l[0] if l else 0
    out=T(g.output[0].name);keep={out};A=[];B=[];j=len(W)   # only what the first output needs
    for o in reversed(ops):
        cv=o[0] in 'cd';j-=cv;u={'c':2,'d':2,'+':3,'*':3,'g':2,'r':3,'&':2,'m':2,'s':2}[o[0]]
        if o[u] not in keep:continue
        A.append(o);B+=[W[j]] if cv else [];keep|=set(o[1]) if o[0]=='&' else {o[1],o[2]} if o[0] in '+*r' else {o[1]}
    return A[::-1],B[::-1],out,len(ids)
def order(ops,W):   # a resize waits until the tensor it takes its size from is there
    w=iter(W);todo=[(o,next(w) if o[0] in 'cd' else None) for o in ops];done={0};A=[];B=[]
    while todo:
        k=next(k for k,(o,_) in enumerate(todo) if set(o[1] if o[0]=='&' else [o[1],o[2]] if o[0] in '+*r' else [o[1]])<=done);o,q=todo.pop(k);A.append(o);B+=[q] if q is not None else [];done.add(o[{'c':2,'d':2,'+':3,'*':3,'g':2,'r':3,'&':2,'m':2,'s':2}[o[0]]])
    return A,B
def write(path,ops,W,out,n,extra):
    ops,W=order(ops,W)
    f=open(path,'wb');bits=16 if extra['kind']=='subject' else 8;top,t=2**(bits-1)-1,np.int16 if bits>8 else np.int8;d=json.dumps(dict(ops=ops,out=out,n=n,bits=bits,**extra),separators=(',',':'),default=int).encode();f.write(struct.pack('<I',len(d))+d)
    for w,b in W:s=np.abs(w).max(1)/top;s[s==0]=1;f.write(s.astype('<f4').tobytes()+b.astype('<f4').tobytes()+np.round(w/s[:,None]).astype(t).tobytes())
    print(path,len(ops),'ops',sum(w.size for w,_ in W),'weights',f.tell(),'bytes');f.close()
if __name__=='__main__':
    kind,path,to=sys.argv[1:4];r=onnx_(path,int(sys.argv[4]) if len(sys.argv)>4 else 0) if kind=='subject' else tflite(path);write(to,*r,dict(kind=kind))
