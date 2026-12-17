// quick turntable of sculpted meshes -> ppm, for checking shapes
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
int main(int c,char**a){int S=atoi(a[2]);float zoomy=atof(a[3]),span=atof(a[4]);int n=c-5;int W=S*n*2;unsigned char*o=calloc(W*S,3);
for(int f=0;f<n;f++)for(int vw=0;vw<2;vw++){char p[300];sprintf(p,"build/fig/%s.bin",a[5+f]);FILE*F=fopen(p,"rb");int nv,ni;fread(&nv,4,1,F);fread(&ni,4,1,F);float*v=malloc(nv*56);int*ix=malloc(ni*4);fread(v,56,nv,F);fread(ix,4,ni,F);fclose(F);float*z=malloc(S*S*4);for(int i=0;i<S*S;i++)z[i]=-9;
float an=vw?1.9:.45;float ca=cosf(an),sa=sinf(an);float yc=zoomy<0?0:zoomy;
for(int t=0;t<ni;t+=3){float X[3],Y[3],Z[3];float*q[3];for(int k=0;k<3;k++){q[k]=v+ix[t+k]*14;X[k]=(q[k][0]*ca-q[k][2]*sa)/span*S+S/2;Z[k]=q[k][0]*sa+q[k][2]*ca;Y[k]=S/2-(q[k][1]-yc)/span*S;}
float A=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(fabsf(A)<1e-6)continue;int x0=fmaxf(0,fminf(X[0],fminf(X[1],X[2]))),x1=fminf(S-1,fmaxf(X[0],fmaxf(X[1],X[2]))+1),y0=fmaxf(0,fminf(Y[0],fminf(Y[1],Y[2]))),y1=fminf(S-1,fmaxf(Y[0],fmaxf(Y[1],Y[2]))+1);
for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float w1=((x-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(y-Y[0]))/A,w2=((X[1]-X[0])*(y-Y[0])-(x-X[0])*(Y[1]-Y[0]))/A,w0=1-w1-w2;if(w0<-.001||w1<-.001||w2<-.001)continue;float d=w0*Z[0]+w1*Z[1]+w2*Z[2];if(d<z[y*S+x])continue;z[y*S+x]=d;float m[14];for(int k=0;k<14;k++)m[k]=w0*q[0][k]+w1*q[1][k]+w2*q[2][k];
float nx=m[3]*ca-m[5]*sa,ny=m[4],nz=m[3]*sa+m[5]*ca;float l=fmaxf(0,-.6f*nx+.5f*ny+.62f*nz)*1.6f+.35f+.15f*ny+.5f*powf(fmaxf(0,nx*.9f),2);for(int k=0;k<3;k++){float C=m[6+k]*l*(.3f+.7f*m[9])*2.2f;C=C/(1+C*.6f);o[(y*W+(f*2+vw)*S+x)*3+k]=255*powf(fminf(C,1),1/2.2f);}}}
free(v);free(ix);free(z);}
FILE*F=fopen(a[1],"wb");fprintf(F,"P6\n%d %d\n255\n",W,S);fwrite(o,3,W*S,F);fclose(F);}
