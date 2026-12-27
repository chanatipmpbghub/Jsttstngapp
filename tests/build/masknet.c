/* The building blocks of the networks for masks (masknet.js), for the main processor. Built into masknet.wasm by node tests/build/build.mjs.
   A picture is h x w points of c floats each, row by row. */
#include <wasm_simd128.h>
typedef v128_t V;typedef unsigned char u8;
#define EX(n) __attribute__((export_name(n)))
#define LD(p) wasm_v128_load(p)
#define ST(p,v) wasm_v128_store(p,v)
#define ADD wasm_f32x4_add
#define MUL wasm_f32x4_mul
#define ALL wasm_f32x4_splat
extern u8 __heap_base;static unsigned top=0;
void*memset(void*d,int v,unsigned long n){u8*p=d;while(n--)*p++=v;return d;}
void*memcpy(void*d,const void*s,unsigned long n){u8*p=d;const u8*q=s;for(;n>=16;n-=16,p+=16,q+=16)ST(p,LD(q));while(n--)*p++=*q++;return d;}
EX("take")void*take(unsigned n){if(!top)top=((unsigned)&__heap_base+63)&~63u;unsigned a=top;top+=(n+63)&~63u;unsigned have=__builtin_wasm_memory_size(0)*65536u;if(top>have&&__builtin_wasm_memory_grow(0,(top-have+65535)/65536)==(unsigned long)-1){top=a;return 0;}return(void*)a;}
EX("mark")unsigned mark(void){if(!top)take(0);return top;}
EX("back")void back(unsigned t){top=t;}
static int imin(int a,int b){return a<b?a:b;}static int imax(int a,int b){return a>b?a:b;}
static inline V act(V v,int a){if(a)v=wasm_f32x4_pmax(ALL(0),v);if(a==2)v=wasm_f32x4_pmin(ALL(6),v);return v;}
// w: blocks of 8 outputs, inside them one line of 8 per input. y[n][O] = x[n][I]*w + b, where the lines of y are Y floats apart (at least O rounded up to 8)
static void gemm(const float*x,int n,int I,int O,const float*w,const float*bias,float*y,int Y,int a){
  for(int b=0;b<O;b+=8,w+=8*I){int t=0;V c0=LD(bias+b),c1=LD(bias+b+4);
    for(;t+4<=n;t+=4){const float*p=x+t*I,*q=w;V s0=c0,s1=c1,s2=c0,s3=c1,s4=c0,s5=c1,s6=c0,s7=c1;
      for(int i=0;i<I;i++,q+=8){V u=LD(q),v=LD(q+4),z;z=wasm_v128_load32_splat(p+i);s0=ADD(s0,MUL(z,u));s1=ADD(s1,MUL(z,v));z=wasm_v128_load32_splat(p+I+i);s2=ADD(s2,MUL(z,u));s3=ADD(s3,MUL(z,v));
        z=wasm_v128_load32_splat(p+2*I+i);s4=ADD(s4,MUL(z,u));s5=ADD(s5,MUL(z,v));z=wasm_v128_load32_splat(p+3*I+i);s6=ADD(s6,MUL(z,u));s7=ADD(s7,MUL(z,v));}
      float*d=y+t*Y+b;ST(d,act(s0,a));ST(d+4,act(s1,a));d+=Y;ST(d,act(s2,a));ST(d+4,act(s3,a));d+=Y;ST(d,act(s4,a));ST(d+4,act(s5,a));d+=Y;ST(d,act(s6,a));ST(d+4,act(s7,a));}
    for(;t<n;t++){const float*p=x+t*I,*q=w;V s0=c0,s1=c1;for(int i=0;i<I;i++,q+=8){V z=ALL(p[i]);s0=ADD(s0,MUL(z,LD(q)));s1=ADD(s1,MUL(z,LD(q+4)));}ST(y+t*Y+b,act(s0,a));ST(y+t*Y+b+4,act(s1,a));}}
}
/* Convolution. p: how many points of rim there are above and to the left. b has O rounded up to 8 numbers. Returns 0 when all went well */
EX("conv")int conv(const float*x,int h,int w,int I,float*y,int oh,int ow,int O,int k,int s,int d,int pt,int pl,const float*W,const float*b,int a){
  unsigned m=top;int Y=(O+7)&~7,n=k*k*I;enum{T=32};float*in=take(4*T*n),*out=take(4*T*Y);if(!in||!out)return 1;
  for(int r=0;r<oh;r++)for(int c=0;c<ow;c+=T){int t=imin(T,ow-c);const float*src=in;
    if(k==1&&s==1)src=x+(r*w+c)*I;
    else for(int i=0;i<t;i++){float*q=in+i*n;for(int v=0;v<k;v++){int yy=r*s-pt+v*d;for(int u=0;u<k;u++,q+=I){int xx=(c+i)*s-pl+u*d;if(yy<0||yy>=h||xx<0||xx>=w)for(int j=0;j<I;j++)q[j]=0;else{const float*f=x+(yy*w+xx)*I;for(int j=0;j<I;j++)q[j]=f[j];}}}}
    float*to=y+(r*ow+c)*O;if(Y==O)gemm(src,t,n,O,W,b,to,O,a);else{gemm(src,t,n,O,W,b,out,Y,a);for(int i=0;i<t;i++)for(int j=0;j<O;j++)to[i*O+j]=out[i*Y+j];}}
  top=m;return 0;
}
EX("deep")int deep(const float*x,int h,int w,int C,float*y,int oh,int ow,int k,int s,int d,int pt,int pl,const float*W,const float*b,int a){   // one filter per channel
  unsigned m=top;float*z=take(4*(C+4));if(!z)return 1;for(int i=0;i<C;i++)z[i]=0;
  for(int r=0;r<oh;r++)for(int c=0;c<ow;c++){const float*p[25];int n=0;for(int v=0;v<k;v++){int yy=r*s-pt+v*d;for(int u=0;u<k;u++){int xx=c*s-pl+u*d;p[n++]=yy<0||yy>=h||xx<0||xx>=w?z:x+(yy*w+xx)*C;}}
    float*q=y+(r*ow+c)*C;int i=0;for(;i+4<=C;i+=4){V t=LD(b+i);for(int j=0;j<n;j++)t=ADD(t,MUL(LD(p[j]+i),LD(W+j*C+i)));ST(q+i,act(t,a));}
    for(;i<C;i++){float t=b[i];for(int j=0;j<n;j++)t+=p[j][i]*W[j*C+i];if(a&&t<0)t=0;if(a==2&&t>6)t=6;q[i]=t;}}
  top=m;return 0;
}
EX("add")void add(const float*a,const float*b,float*y,int n){int i=0;for(;i+4<=n;i+=4)ST(y+i,ADD(LD(a+i),LD(b+i)));for(;i<n;i++)y[i]=a[i]+b[i];}
EX("times")void times(const float*a,const float*b,float*y,int n,int c){for(int i=0;i<n;i++)for(int j=0;j<c;j++)y[i*c+j]=a[i*c+j]*b[j];}   // b: one number per channel
EX("mean")void mean(const float*x,int n,int c,float*y){for(int j=0;j<c;j++)y[j]=0;for(int i=0;i<n;i++)for(int j=0;j<c;j++)y[j]+=x[i*c+j];for(int j=0;j<c;j++)y[j]/=n;}
EX("most")void most(const float*x,int h,int w,int c,float*y,int oh,int ow){   // largest of 2 x 2
  for(int r=0;r<oh;r++)for(int q=0;q<ow;q++){const float*a=x+(2*r*w+2*q)*c,*b=2*q+1<w?a+c:a,*e=2*r+1<h?a+w*c:a,*f=2*r+1<h?b+w*c:b;float*o=y+(r*ow+q)*c;for(int j=0;j<c;j++){float t=a[j]>b[j]?a[j]:b[j],u=e[j]>f[j]?e[j]:f[j];o[j]=t>u?t:u;}}
}
static void spot(int i,int n,int to,int mode,int*a,int*b,float*f){float v=mode==1?(to>1?i*(float)(n-1)/(to-1):0):mode==2?i*(float)n/to:(i+.5f)*n/to-.5f;if(v<0)v=0;int k=(int)v;if(k>n-1)k=n-1;*a=k;*b=imin(k+1,n-1);*f=v-k;}
EX("size")void size(const float*x,int h,int w,int c,float*y,int oh,int ow,int mode){
  for(int r=0;r<oh;r++){int a,b;float f;spot(r,h,oh,mode,&a,&b,&f);const float*A=x+a*w*c,*B=x+b*w*c;for(int q=0;q<ow;q++){int l,m;float g;spot(q,w,ow,mode,&l,&m,&g);const float*p=A+l*c,*s=A+m*c,*t=B+l*c,*u=B+m*c;float k0=(1-f)*(1-g),k1=(1-f)*g,k2=f*(1-g),k3=f*g;int j=0;
    V e0=ALL(k0),e1=ALL(k1),e2=ALL(k2),e3=ALL(k3);for(;j+4<=c;j+=4)ST(y+j,ADD(ADD(MUL(e0,LD(p+j)),MUL(e1,LD(s+j))),ADD(MUL(e2,LD(t+j)),MUL(e3,LD(u+j)))));for(;j<c;j++)y[j]=k0*p[j]+k1*s[j]+k2*t[j]+k3*u[j];y+=c;}}
}
EX("beside")void beside(const float*x,int n,int c,float*y,int C,int at){for(int i=0;i<n;i++){float*q=y+i*C+at;const float*p=x+i*c;for(int j=0;j<c;j++)q[j]=p[j];}}
