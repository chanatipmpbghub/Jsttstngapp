# Developer-only: the number of a file, written into the picture: 10 bits, each a dark and a light grey square next to each other (order = 0 or 1), repeated
import numpy as np
D,L=60,190;N=10
def cells(n):   # 20 squares
    o=[]
    for k in range(N):o+=[L,D] if n>>k&1 else [D,L]
    return o
def read(row,cell,start=0):   # row: h x w brightness of the strip; cell: width of a square. Votes over all repeats
    c=[row[:,int((i+.3)*cell):max(int((i+.3)*cell)+1,int((i+.7)*cell))].mean() for i in range(int(row.shape[1]/cell))];v=np.zeros(N);k=len(c)//(2*N)
    for r in range(k):
        for b in range(N):v[b]+=c[r*2*N+2*b]-c[r*2*N+2*b+1]
    return sum(1<<b for b in range(N) if v[b]>0),float(np.abs(v).min()/max(1,k))
