/* The network of denoise.js for the main processor. Built into denoise.wasm by node tests/build/build.mjs (needs clang and wasm-ld).
   Works through a band of the picture row by row: every layer keeps only the rows that the next ones still need, so even wide pictures need little memory.
   Convolutions of 3 x 3 are done as Winograd F(4x4,3x3): four times fewer multiplications for the same result. */
#include <wasm_simd128.h>
typedef v128_t V;typedef unsigned char u8;
#define EX(n) __attribute__((export_name(n)))
#define LD(p) wasm_v128_load(p)
#define ST(p,v) wasm_v128_store(p,v)
#define ADD wasm_f32x4_add
#define SUB wasm_f32x4_sub
#define MUL wasm_f32x4_mul
#define ALL wasm_f32x4_splat
#define PAD 6
extern u8 __heap_base;static unsigned top=0;
void*memset(void*d,int v,unsigned long n){u8*p=d;while(n--)*p++=v;return d;}
void*memcpy(void*d,const void*s,unsigned long n){u8*p=d;const u8*q=s;while(n--)*p++=*q++;return d;}
EX("take")void*take(unsigned n){if(!top)top=((unsigned)&__heap_base+63)&~63u;unsigned a=top;top+=(n+63)&~63u;unsigned have=__builtin_wasm_memory_size(0)*65536u;if(top>have&&__builtin_wasm_memory_grow(0,(top-have+65535)/65536)==(unsigned long)-1)return 0;return(void*)a;}
EX("mark")unsigned mark(void){return top;}
EX("back")void back(unsigned t){top=t;}
static int imin(int a,int b){return a<b?a:b;}static int imax(int a,int b){return a>b?a:b;}

/* ---- layers: weights as they are used. W: blocks of 8 outputs, inside them one line of 8 per input */
typedef struct{int i,o,k,O,n;float*w,*b;}Layer;   // O: outputs rounded up to 8, n: how many matrices (36 for 3 x 3)
static Layer L[32];
static void pack(float*d,const float*m,int I,int O,int o){for(int b=0;b<O;b+=8)for(int i=0;i<I;i++)for(int j=0;j<8;j++)*d++=b+j<o?m[(b+j)*I+i]:0;}   // m[o][i]
static const float G[6][3]={{.25f,0,0},{-1/6.f,-1/6.f,-1/6.f},{-1/6.f,1/6.f,-1/6.f},{1/24.f,1/12.f,1/6.f},{1/24.f,-1/12.f,1/6.f},{0,0,1}};
// w[o][i][y][x], b[o]. Everything taken before back() stays
EX("layer")int layer(int at,int i,int o,int k,const float*w,const float*b){
  Layer*l=&L[at];l->i=i;l->o=o;l->k=k;l->O=(o+7)&~7;int I=k==3?i:i*k*k;l->n=k==3?36:1;l->b=take(4*l->O);l->w=take(4*l->n*I*l->O);unsigned t=top;float*m=take(4*o*I);if(!m)return 1;
  for(int j=0;j<l->O;j++)l->b[j]=j<o?b[j]:0;
  if(k==3)for(int r=0;r<6;r++)for(int s=0;s<6;s++){
    for(int a=0;a<o*i;a++){const float*q=w+9*a;float v=0;for(int y=0;y<3;y++)for(int x=0;x<3;x++)v+=G[r][y]*G[s][x]*q[3*y+x];m[a]=v;}pack(l->w+(6*r+s)*i*l->O,m,i,l->O,o);}
  else{for(int a=0;a<o;a++)for(int c=0;c<i;c++)for(int y=0;y<k;y++)for(int x=0;x<k;x++)m[a*I+(y*k+x)*i+c]=w[((a*i+c)*k+y)*k+x];pack(l->w,m,I,l->O,o);}
  top=t;return 0;
}
// y[n][O] = x[n][I] * w
static void gemm(const float*x,int n,int I,int O,const float*w,float*y){
  for(int b=0;b<O;b+=8,w+=8*I){int t=0;
    for(;t+4<=n;t+=4){const float*a=x+t*I,*q=w;V s0=ALL(0),s1=s0,s2=s0,s3=s0,s4=s0,s5=s0,s6=s0,s7=s0;
      for(int i=0;i<I;i++,q+=8){V u=LD(q),v=LD(q+4),z;z=wasm_v128_load32_splat(a+i);s0=ADD(s0,MUL(z,u));s1=ADD(s1,MUL(z,v));z=wasm_v128_load32_splat(a+I+i);s2=ADD(s2,MUL(z,u));s3=ADD(s3,MUL(z,v));
        z=wasm_v128_load32_splat(a+2*I+i);s4=ADD(s4,MUL(z,u));s5=ADD(s5,MUL(z,v));z=wasm_v128_load32_splat(a+3*I+i);s6=ADD(s6,MUL(z,u));s7=ADD(s7,MUL(z,v));}
      float*d=y+t*O+b;ST(d,s0);ST(d+4,s1);d+=O;ST(d,s2);ST(d+4,s3);d+=O;ST(d,s4);ST(d+4,s5);d+=O;ST(d,s6);ST(d+4,s7);}
    for(;t<n;t++){const float*a=x+t*I,*q=w;V s0=ALL(0),s1=s0;for(int i=0;i<I;i++,q+=8){V z=ALL(a[i]);s0=ADD(s0,MUL(z,LD(q)));s1=ADD(s1,MUL(z,LD(q+4)));}ST(y+t*O+b,s0);ST(y+t*O+b+4,s1);}}
}

/* ---- the network as a chain of nodes. Each keeps its last rows in a ring; need(n,y) works out what is missing up to row y */
typedef struct{int op,l,src,add,relu,w,h,c,ring,have,line;float*d;}Node;   // line: floats per row
enum{IMG,DOWN,UP,CONV};
static Node N[32];static int nn,err;static float*sc;
static const u8*img;static int iw,ih,bw,bh;   // the band: its real size and the size worked with (a multiple of 8)
static float*row(int n,int y){Node*q=&N[n];y=y<0?0:y>=q->h?q->h-1:y;int d=q->have-y;if(d>=q->ring||d<0)err=1;return q->d+(y%q->ring)*q->line+PAD*q->c;}
static void sides(Node*q,int y){float*r=q->d+(y%q->ring)*q->line+PAD*q->c;int c=q->c;for(int p=1;p<=PAD;p++)for(int i=0;i<c;i+=4){ST(r-p*c+i,LD(r+i));ST(r+(q->w-1+p)*c+i,LD(r+(q->w-1)*c+i));}}
static void need(int n,int y);
static void wino(int n,int y){   // four rows from y on
  Node*q=&N[n];Layer*l=&L[q->l];int I=l->i,O=l->O,tiles=(q->w+3)/4,step=imax(8,1536/imax(I,O))&~3;const float*r[6];float*d[4],*a[4];
  need(q->src,y+4);for(int i=0;i<6;i++)r[i]=row(q->src,y-1+i);if(q->add>=0){need(q->add,y+3);for(int i=0;i<4;i++)a[i]=row(q->add,y+i);}
  q->have=imin(y+3,q->h-1);for(int i=0;i<4;i++)d[i]=q->d+((y+i)%q->ring)*q->line+PAD*O;
  for(int t0=0;t0<tiles;t0+=step){int T=imin(step,tiles-t0),cols=4*T+2;float*A=sc,*B=A+6*(4*step+2)*I,*M=B+36*step*I,*Z=M+36*step*O;
    // rows
    {int k=cols*I,o=(4*t0-1)*I;const float*r0=r[0]+o,*r1=r[1]+o,*r2=r[2]+o,*r3=r[3]+o,*r4=r[4]+o,*r5=r[5]+o;V f2=ALL(2),f4=ALL(4),f5=ALL(5);
      for(int i=0;i<k;i+=4){V d0=LD(r0+i),d1=LD(r1+i),d2=LD(r2+i),d3=LD(r3+i),d4=LD(r4+i),d5=LD(r5+i),p,s;float*z=A+i;
        ST(z,ADD(SUB(MUL(f4,d0),MUL(f5,d2)),d4));p=SUB(d4,MUL(f4,d2));s=SUB(d3,MUL(f4,d1));ST(z+k,ADD(p,s));ST(z+2*k,SUB(p,s));p=SUB(d4,d2);s=MUL(f2,SUB(d3,d1));ST(z+3*k,ADD(p,s));ST(z+4*k,SUB(p,s));ST(z+5*k,ADD(SUB(MUL(f4,d1),MUL(f5,d3)),d5));}}
    // columns
    {V f2=ALL(2),f4=ALL(4),f5=ALL(5);int g=step*I;for(int j=0;j<6;j++)for(int t=0;t<T;t++){const float*s0=A+j*cols*I+4*t*I;float*z=B+6*j*g+t*I;
        for(int i=0;i<I;i+=4){V d0=LD(s0+i),d1=LD(s0+I+i),d2=LD(s0+2*I+i),d3=LD(s0+3*I+i),d4=LD(s0+4*I+i),d5=LD(s0+5*I+i),p,s;
          ST(z+i,ADD(SUB(MUL(f4,d0),MUL(f5,d2)),d4));p=SUB(d4,MUL(f4,d2));s=SUB(d3,MUL(f4,d1));ST(z+g+i,ADD(p,s));ST(z+2*g+i,SUB(p,s));p=SUB(d4,d2);s=MUL(f2,SUB(d3,d1));ST(z+3*g+i,ADD(p,s));ST(z+4*g+i,SUB(p,s));ST(z+5*g+i,ADD(SUB(MUL(f4,d1),MUL(f5,d3)),d5));}}}
    for(int k=0;k<36;k++)gemm(B+k*step*I,T,I,O,l->w+k*I*O,M+k*step*O);
    // back: columns, then rows
    {V f2=ALL(2),f4=ALL(4),f8=ALL(8);int g=step*O,k=4*T*O;for(int j=0;j<6;j++)for(int t=0;t<T;t++){const float*m=M+6*j*g+t*O;float*z=Z+j*k+4*t*O;
        for(int i=0;i<O;i+=4){V m0=LD(m+i),m1=LD(m+g+i),m2=LD(m+2*g+i),m3=LD(m+3*g+i),m4=LD(m+4*g+i),m5=LD(m+5*g+i),p=ADD(m1,m2),s=SUB(m1,m2),u=ADD(m3,m4),v=SUB(m3,m4);
          ST(z+i,ADD(ADD(m0,p),u));ST(z+O+i,ADD(s,MUL(f2,v)));ST(z+2*O+i,ADD(p,MUL(f4,u)));ST(z+3*O+i,ADD(ADD(s,MUL(f8,v)),m5));}}
      int X=imin(4*T,q->w-4*t0),o=4*t0*O;V no=ALL(q->relu?0:-1e30f);
      for(int x=0;x<X;x++)for(int i=0;i<O;i+=4){const float*m=Z+x*O+i;V m0=ADD(LD(m),LD(l->b+i)),b=LD(l->b+i),m1=LD(m+k),m2=LD(m+2*k),m3=LD(m+3*k),m4=LD(m+4*k),m5=ADD(LD(m+5*k),b),p=ADD(m1,m2),s=SUB(m1,m2),u=ADD(m3,m4),v=SUB(m3,m4),e[4];
        e[0]=ADD(ADD(m0,p),u);e[1]=ADD(ADD(s,MUL(f2,v)),b);e[2]=ADD(ADD(p,MUL(f4,u)),b);e[3]=ADD(ADD(s,MUL(f8,v)),m5);int at=o+x*O+i;
        if(q->add>=0)for(int j=0;j<4;j++)ST(d[j]+at,ADD(e[j],LD(a[j]+at)));else for(int j=0;j<4;j++)ST(d[j]+at,wasm_f32x4_max(e[j],no));}}
  }
  for(int i=0;i<4&&y+i<q->h;i++)sides(q,y+i);
}
static void other(int n,int y){   // one row
  Node*q=&N[n];Layer*l=&L[q->l];int O=l->O,w=q->w,I=l->i;float*d=q->d+(y%q->ring)*q->line+PAD*O;V z=ALL(0);
  if(q->op==UP){   // the values are mixed first (one step per small point), then spread to twice the size
    int s=q->src;need(s,y/2+1);const float*a=row(s,y/2),*b=row(s,y&1?y/2+1:y/2-1);int S=N[s].w;need(q->add,y);const float*p=row(q->add,y);q->have=y;float*m=sc,*g=m+(S+2)*I;V f=ALL(.75f),h=ALL(.25f);
    for(int i=-I;i<(S+1)*I;i+=4)ST(m+I+i,ADD(MUL(f,LD(a+i)),MUL(h,LD(b+i))));gemm(m,S+2,I,O,l->w,g);
    for(int x=0;x<w;x++){const float*u=g+(x/2+1)*O,*v=x&1?u+O:u-O;for(int i=0;i<O;i+=4)ST(d+x*O+i,ADD(ADD(ADD(MUL(f,LD(u+i)),MUL(h,LD(v+i))),LD(l->b+i)),LD(p+x*O+i)));}
  }else{
    int K=l->k*l->k*I;float*m=sc;
    if(q->op==DOWN){int s=q->src;need(s,2*y+1);const float*a=row(s,2*y),*b=row(s,2*y+1);for(int x=0;x<w;x++)for(int i=0;i<2*I;i+=4){ST(m+x*K+i,LD(a+2*x*I+i));ST(m+x*K+2*I+i,LD(b+2*x*I+i));}}
    else for(int j=0;j<4;j++){const u8*a=img+4*iw*imin(ih-1,imax(0,2*y+j-1));for(int x=0;x<w;x++)for(int i=0;i<4;i++){const u8*p=a+4*imin(iw-1,imax(0,2*x+i-1));float*t=m+x*K+I*(4*j+i);for(int c=0;c<I;c++)t[c]=p[c]/255.f-.5f;}}   // the fourth: how much noise there is (denoise.js)
    q->have=y;gemm(m,w,K,O,l->w,d);for(int x=0;x<w;x++)for(int i=0;i<O;i+=4)ST(d+x*O+i,wasm_f32x4_max(ADD(LD(d+x*O+i),LD(l->b+i)),z));
  }
  sides(q,y);
}
static void need(int n,int y){Node*q=&N[n];y=imin(y,q->h-1);while(q->have<y&&!err){if(q->op==CONV)wino(n,q->have+1);else other(n,q->have+1);}}
static int node(int op,int l,int src,int add,int relu,int lev,int ring){
  Node*q=&N[nn];q->op=op;q->l=l;q->src=src;q->add=add;q->relu=relu;q->w=bw>>lev;q->h=bh>>lev;q->c=L[l].O;q->ring=ring;q->have=-1;q->line=(q->w+2*PAD+4)*q->c;q->d=take(4*ring*q->line);if(!q->d)err=2;return nn++;}

/* ---- the end, at full size: the difference is put on the picture, then soft color blotches are evened out (see PROJECT.md).
   The brightness is evened out the same way, but only by differences that are small next to the noise: what the network leaves are faint clouds of 1 or 2 steps of 256, which show in dark parts.
   Nothing of the grain comes back: two photos exported by Lightroom itself (ISO 160 and 12800) have none left. Up to 7.25 the finest part came back, because screenshots of Lightroom showed some.
   In a photo with strong noise (ISO 12800, exported by Lightroom) nothing comes back.
   Planes per row: brightness, the color as difference to it (3), how much color noise was found, the brightness that was taken away */
#define PL 5
#define R1 32
static float*P1,*P2;static int pw,have1,have2,out;
static float*pl(float*P,int y,int k){y=y<0?0:y>=bh?bh-1:y;return P+((y%R1)*PL+k)*pw+16;}
static void edge(float*p){for(int i=1;i<=16;i++)p[-i]=p[0];for(int i=0;i<12;i++)p[bw+i]=p[bw-1];}
static V ex(V x){x=wasm_f32x4_max(MUL(x,ALL(1.442695f)),ALL(-100));V i=wasm_f32x4_floor(x),f=SUB(x,i),p=ADD(MUL(ADD(MUL(ADD(MUL(ADD(MUL(f,ALL(.0096181f)),ALL(.0555041f)),f),ALL(.2402265f)),f),ALL(.6931472f)),f),ALL(1));return wasm_i32x4_add(p,wasm_i32x4_shl(wasm_i32x4_trunc_sat_f32x4(i),23));}
static void join(int y){
  int o=nn-1;need(o,y/2);const float*r=row(o,y/2);const u8*s=img+4*iw*imin(ih-1,y);float*b=pl(P1,y,0),*c=pl(P1,y,1),*d=pl(P1,y,2),*e=pl(P1,y,3),*a=pl(P1,y,4);
  for(int x=0;x<bw;x++){const u8*p=s+4*imin(iw-1,x);const float*q=r+(x>>1)*16+(x&1)+2*(y&1);float v[3],D[3],Y,Z;
    for(int j=0;j<3;j++){float u=p[j]/255.f,t=u+q[4*j];t=t<0?0:t>1?1:t;v[j]=t;D[j]=t-u;}
    Y=.2126f*v[0]+.7152f*v[1]+.0722f*v[2];Z=.2126f*D[0]+.7152f*D[1]+.0722f*D[2];b[x]=Y;c[x]=v[0]-Y;d[x]=v[1]-Y;e[x]=v[2]-Y;D[0]-=Z;D[1]-=Z;D[2]-=Z;a[x]=(D[0]*D[0]+D[1]*D[1]+D[2]*D[2])*4096;}
  for(int k=0;k<PL;k++)edge(pl(P1,y,k));have1=y;
}
static const float TAP[5]={1,4,6,4,1};
static void even(float*S,int y,int st,float*o1,float*o2,float*o3,const float*n){   // n: noise per point
  float*b=pl(S,y,0),*c=pl(S,y,1),*d=pl(S,y,2),*e=pl(S,y,3);const float*q[5][4];for(int j=0;j<5;j++)for(int k=0;k<4;k++)q[j][k]=pl(S,y+st*(j-2),k);
  for(int x=0;x<bw;x+=4){V B=LD(b+x),C=LD(c+x),D=LD(d+x),E=LD(e+x),k=ADD(MUL(LD(n+x),ALL(1.1f)),ALL(.0008f)),s1=ALL(0),s2=s1,s3=s1,w=s1;k=wasm_f32x4_div(ALL(-.5f),MUL(k,k));
    for(int j=0;j<5;j++)for(int i=0;i<5;i++){int g=x+st*(i-2);V u=LD(q[j][1]+g),v=LD(q[j][2]+g),z=LD(q[j][3]+g),l=SUB(LD(q[j][0]+g),B),a=SUB(u,C),h=SUB(v,D),m=SUB(z,E),r=ADD(ADD(MUL(a,a),MUL(h,h)),MUL(m,m));
      r=MUL(ex(SUB(MUL(r,k),MUL(MUL(l,l),ALL(78)))),ALL(TAP[i]*TAP[j]));s1=ADD(s1,MUL(r,u));s2=ADD(s2,MUL(r,v));s3=ADD(s3,MUL(r,z));w=ADD(w,r);}
    w=wasm_f32x4_div(ALL(1),w);ST(o1+x,MUL(s1,w));ST(o2+x,MUL(s2,w));ST(o3+x,MUL(s3,w));}
}
static void levels(void);
#define EVEN .25f   // differences above a quarter of the noise level are never evened out
static float EV[256];
static void calm(float*S,int y,int st,float*o){   // the brightness of row y evened out, at a distance of st points
  const float*q[5],*b=pl(S,y,0);for(int j=0;j<5;j++)q[j]=pl(S,y+st*(j-2),0);const u8*a=img+4*iw*imin(ih-1,y)+3;
  for(int x=0;x<bw;x+=4){V B=LD(b+x),k=wasm_f32x4_make(EV[a[4*imin(iw-1,x)]],EV[a[4*imin(iw-1,x+1)]],EV[a[4*imin(iw-1,x+2)]],EV[a[4*imin(iw-1,x+3)]]),s=ALL(0),w=ALL(1e-6f);
    for(int j=0;j<5;j++)for(int i=0;i<5;i++){V d=SUB(LD(q[j]+x+st*(i-2)),B),t=wasm_f32x4_max(SUB(ALL(1),MUL(MUL(d,d),k)),ALL(0));t=MUL(MUL(t,t),ALL(TAP[i]*TAP[j]));s=ADD(s,MUL(t,d));w=ADD(w,t);}
    ST(o+x,ADD(B,wasm_f32x4_div(s,w)));}
}
static void soft(int y){
  while(have1<imin(bh-1,y+6)&&!err)join(have1+1);float*n=pl(P2,y,4),*q[5];for(int j=0;j<5;j++)q[j]=pl(P1,y+3*(j-2),4);
  for(int x=0;x<bw;x+=4){V s=ALL(0);for(int j=0;j<5;j++)for(int i=-2;i<3;i++)s=ADD(s,LD(q[j]+x+3*i));ST(n+x,MUL(wasm_f32x4_sqrt(MUL(s,ALL(1/25.f))),ALL(1/64.f)));}
  even(P1,y,2,pl(P2,y,1),pl(P2,y,2),pl(P2,y,3),n);calm(P1,y,2,pl(P2,y,0));for(int k=0;k<5;k++)edge(pl(P2,y,k));have2=y;
}
/* How bright it is around every point, smoothed by a bell of 1.5 points. ch < 0: the mean of the three colors is taken, and map[that] goes into the fourth byte. The network reads there how much noise to expect.
   ch = 0, 1, 2: only this color is taken. Nothing is changed, and o gets 6 numbers per square of 16 x 16: brightness, how strong everything finer than the bell is (square of it), the same for the very finest, share of points at the ends of the scale, 0, 0 */
EX("tones")int tones(u8*p,int w,int h,int ch,const u8*map,float*o){
  static const float K[7]={.2659615f,.2129653f,.1093408f,.0359940f,.0075973f,.0010282f,0};float*q=take(4*13*(w+32)),*t=take(4*(w+32)),*g=take(4*(w+32));if(!q||!t||!g)return 2;int W=w/16;
  #define ROW(y) (q+(((y)+13)%13)*(w+32)+16)
  t+=16;g+=16;for(int y=-6;y<h;y++){int z=y+6;const u8*a=p+4*w*imin(z,h-1);float*r=ROW(z);
    if(ch<0)for(int x=0;x<w;x++)r[x]=(a[4*x]+a[4*x+1]+a[4*x+2])*(1/3.f);else{for(int x=0;x<w;x++)r[x]=a[4*x+ch];r[-1]=r[0];r[w]=r[w-1];}
    if(y<0)continue;
    #define UPTO(j) ROW(imin(imax(j,0),h-1))
    for(int x=0;x<w;x++)t[x]=K[0]*UPTO(y)[x];for(int k=1;k<6;k++){const float*u=UPTO(y-k),*v=UPTO(y+k);for(int x=0;x<w;x++)t[x]+=K[k]*(u[x]+v[x]);}
    for(int x=1;x<=6;x++){t[-x]=t[0];t[w-1+x]=t[w-1];}
    for(int x=0;x<w;x++)g[x]=K[0]*t[x];for(int k=1;k<6;k++)for(int x=0;x<w;x++)g[x]+=K[k]*(t[x-k]+t[x+k]);
    u8*d=p+4*w*y;if(ch<0){for(int x=0;x<w;x++)d[4*x+3]=map[(int)(g[x]+.5f)&255];continue;}
    if(y/16>=h/16)break;float*e=o+6*W*(y/16);const float*n=UPTO(y),*u=UPTO(y-1),*v=UPTO(y+1);if(!(y%16))for(int i=0;i<6*W;i++)e[i]=0;
    for(int x=0;x<16*W;x++){float*c=e+6*(x/16),a=n[x]-g[x],b=(u[x-1]+u[x+1]+v[x-1]+v[x+1]-2*(u[x]+v[x]+n[x-1]+n[x+1])+4*n[x])/6;int A=imax(d[4*x],imax(d[4*x+1],d[4*x+2])),B=imin(d[4*x],imin(d[4*x+1],d[4*x+2]));c[0]+=n[x];c[1]+=a*a;c[2]+=b*b;c[3]+=A>251||B<2;c[4]+=a;c[5]+=b;}
    if(y%16==15)for(int i=0;i<W;i++){float*c=e+6*i;for(int j=0;j<6;j++)c[j]/=256;c[1]-=c[4]*c[4];c[2]-=c[5]*c[5];c[4]=c[5]=0;}
  }return 0;
}
/* A band of w x h points (4 bytes each) at p. n: blocks per part of the network. from: the first row that is wanted */
EX("begin")int begin(const u8*p,int w,int h,int n0,int n1,int n2,int n3,int n4,int from){
  img=p;iw=w;ih=h;bw=(w+7)&~7;bh=(h+7)&~7;nn=err=0;int l=0,a,s,A,B;
  #define BLOCKS(k,lev,r) for(int j=0;j<k;j++){int t=node(CONV,l++,a,-1,1,lev,16);N[t].c=L[l-1].O;s=node(CONV,l++,t,a,0,lev,j==k-1?r:16);a=s;}
  a=node(IMG,l++,0,-1,1,1,16);BLOCKS(n0,1,208)A=a;a=node(DOWN,l++,A,-1,1,2,16);BLOCKS(n1,2,80)B=a;a=node(DOWN,l++,B,-1,1,3,16);BLOCKS(n2,3,16)
  a=node(UP,l++,a,B,0,2,16);BLOCKS(n3,2,16)a=node(UP,l++,a,A,0,1,16);BLOCKS(n4,1,16)node(CONV,l++,a,-1,0,1,16);
  pw=bw+32;P1=take(4*PL*R1*pw);P2=take(4*PL*R1*pw);levels();sc=take(4*imax((36+36+24+30)*1536*3,(bw+16)*160));if(!P1||!P2||!sc)err=2;have1=have2=-1;out=from;return err;
}
static float BW[4],SH[256];
#define CRISP .4f   // fine lines come out a little weaker than Lightroom's (points finer than a bell of 1). With this they are as strong on average of four photos of 26 megapixels (.89 to 1.11 of Lightroom), and the match stays the same
static void levels(void){
  for(int i=0;i<4;i++)BW[i]=wasm_f32x4_extract_lane(ex(ALL(-.5f*i*i)),0);float s=BW[0]+2*(BW[1]+BW[2]+BW[3]);for(int i=0;i<4;i++)BW[i]/=s;
  for(int i=0;i<256;i++){float x=(wasm_f32x4_extract_lane(ex(ALL(i*(4*.6931472f/255))),0)-2)/2;x=x<0?0:x>1?1:x;SH[i]=CRISP*x*x*(3-2*x);}   // nothing up to a noise of 1 step of 255, all of it from 3
  for(int i=0;i<256;i++){float n=(wasm_f32x4_extract_lane(ex(ALL(i*(4*.6931472f/255))),0)-1)*(EVEN/255.f)+.0004f;EV[i]=1/(n*n);}   // the fourth byte holds the noise level, see tones()
}
// the finest structure of the cleaned brightness in row y. t: a spare row
static void fine(int y,float*r,float*t){
  const float*q[7];for(int j=0;j<7;j++)q[j]=pl(P2,y+j-3,0);t+=16;
  for(int x=-4;x<bw+4;x+=4){V s=MUL(ALL(BW[0]),LD(q[3]+x));for(int j=1;j<4;j++)s=ADD(s,MUL(ALL(BW[j]),ADD(LD(q[3-j]+x),LD(q[3+j]+x))));ST(t+x,s);}
  for(int x=0;x<bw;x+=4){V s=MUL(ALL(BW[0]),LD(t+x));for(int j=1;j<4;j++)s=ADD(s,MUL(ALL(BW[j]),ADD(LD(t+x-j),LD(t+x+j))));ST(r+x,SUB(LD(q[3]+x),s));}
}
// the next k rows as 4 bytes per point at d. sx, sy: where the band stands in the photo, for the trace of noise that hides the 256 steps (half a step wide, a whole one would hide the finest structure). Returns 0 when all went well
EX("rows")int rows(u8*d,int k,int sx,int sy){
  for(int i=0;i<k&&!err;i++,out++){int y=out;while(have2<imin(bh-1,y+8)&&!err)soft(have2+1);
    float*t=pl(P2,y,4),*b=sc+5*pw,*c=sc,*e=sc+pw,*f=sc+2*pw;even(P2,y,4,c,e,f,t);calm(P2,y,4,b);float*g=sc+3*pw;fine(y,g,sc+4*pw);const u8*a=img+4*iw*y+3;
    for(int x=0;x<iw;x++,d+=4){unsigned q=(unsigned)(x+sx)*374761393u+(unsigned)(y+sy)*668265263u;q=(q^(q>>13))*1274126177u;float z=((q^(q>>16))&65535)/131072.f+.25f,B=b[x]+g[x]*SH[a[4*x]],v[3]={B+c[x],B+e[x],B+f[x]};
      for(int j=0;j<3;j++){float u=v[j]*255+z;d[j]=u<0?0:u>255?255:(int)u;}d[3]=255;}}
  return err;
}
