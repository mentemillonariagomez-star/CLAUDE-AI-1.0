// Shaders del motor. Todo en HDR lineal; el tono se aplica al final.
const BASE = /* glsl */ `
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DArray;
#define PI 3.14159265
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
vec2 uvCielo(vec3 d){ return vec2(atan(d.z,d.x)/(2.*PI)+.5, asin(clamp(d.y,-1.,1.))/PI+.5); }
`;
const SOMBRA = /* glsl */ `
uniform sampler2D uSombra; uniform mat4 uSombraM; uniform vec4 uSombraP;
float sombra1(vec3 p,float sesgo){ vec3 s=(uSombraM*vec4(p,1.)).xyz*.5+.5;
  if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.)))||s.z>1.) return 1.;
  return step(s.z-sesgo, textureLod(uSombra,s.xy,0.).r); }
`;
const LUCES = /* glsl */ `
uniform vec4 uLuzP[4]; uniform vec3 uLuzC[4]; uniform vec4 uLuzD[4];
// Luz puntual o foco: devuelve la irradiancia y la dirección hacia la luz.
vec3 luz(int i, vec3 p, out vec3 L){ vec3 d=uLuzP[i].xyz-p; float r=dot(d,d); L=d/sqrt(r+1e-5);
  float f=1.; if(uLuzD[i].w>-1.5) f=smoothstep(uLuzD[i].w, mix(uLuzD[i].w,1.,.55), dot(-L,uLuzD[i].xyz));
  return uLuzC[i]*f/(r+uLuzP[i].w); }
`;

export const MAT_V = /* glsl */ `
#ifdef PREVIA
in vec3 previa; in vec3 reposo;
#endif
#ifdef TINTE
in vec3 tinte; out vec3 vTinte;
#endif
uniform mat4 uPrevM,uPrevVP,uVP; uniform float uViento,uT,uTP,uCrece;
out vec3 vP,vN,vQ; out vec4 vC0,vC1; flat out float vAz;
void main(){
  vec3 p=position, pp=position; vQ=position; vec3 n=normal; vAz=0.;
  #ifdef PREVIA
  pp=previa; vQ=reposo;
  #endif
  #ifdef TINTE
  vTinte=tinte;
  #endif
  mat4 I=mat4(1.);
  #ifdef USE_INSTANCING
  I=instanceMatrix; vAz=fract(sin(float(gl_InstanceID)*12.9898)*43758.5453);
  #endif
  #ifdef NACE
  float k=smoothstep(vAz*.75,vAz*.75+.25,uCrece); p*=k; pp*=k;
  #endif
  vec4 w=modelMatrix*I*vec4(p,1.), wp=uPrevM*I*vec4(pp,1.);
  #ifdef VIENTO
  float a=max(position.y,0.)*uViento;
  w.xz+=a*vec2(sin(uT*2.1+w.x*.7+vAz*3.)+.6,cos(uT*1.7+w.z*.9+vAz*4.)*.5);
  wp.xz+=a*vec2(sin(uTP*2.1+wp.x*.7+vAz*3.)+.6,cos(uTP*1.7+wp.z*.9+vAz*4.)*.5);
  #endif
  vP=w.xyz; vN=normalize(mat3(modelMatrix)*mat3(I)*n);
  vC0=uVP*w; vC1=uPrevVP*wp; gl_Position=vC0;
}`;

export const SOMBRA_F = /* glsl */ `precision highp float; out vec4 o; void main(){ o=vec4(gl_FragCoord.z); }`;

export const MAT_F = /* glsl */ `
${BASE}${SOMBRA}${LUCES}
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
in vec3 vP,vN,vQ; in vec4 vC0,vC1; flat in float vAz;
#ifdef TINTE
in vec3 vTinte;
#endif
uniform sampler2DArray uTexA,uTexB; uniform sampler2D uCielo; uniform sampler2D uReflejo;
uniform vec3 uCam,uSolDir,uSolC,uTinte,uEmi; uniform vec4 uCor; uniform vec3 uCorC;
uniform float uCapa,uCapa2,uEsc,uRug,uMetal,uTrans,uRelieve,uT,uAmb,uCorte; uniform vec2 uRes; uniform float uBorde;
void capa(float c, vec3 p, vec3 w, vec3 dx, vec3 dy, out vec4 A, out vec3 N, out vec2 R){
  A=vec4(0.); N=vec3(0.); R=vec2(0.); vec4 b;
  if(w.x>.02){ A+=w.x*textureGrad(uTexA,vec3(p.zy,c),dx.zy,dy.zy); b=textureGrad(uTexB,vec3(p.zy,c),dx.zy,dy.zy); N+=w.x*vec3(0.,b.y-.502,b.x-.502); R+=w.x*b.zw; }
  if(w.y>.02){ A+=w.y*textureGrad(uTexA,vec3(p.xz,c),dx.xz,dy.xz); b=textureGrad(uTexB,vec3(p.xz,c),dx.xz,dy.xz); N+=w.y*vec3(b.x-.502,0.,b.y-.502); R+=w.y*b.zw; }
  if(w.z>.02){ A+=w.z*textureGrad(uTexA,vec3(p.xy,c),dx.xy,dy.xy); b=textureGrad(uTexB,vec3(p.xy,c),dx.xy,dy.xy); N+=w.z*vec3(b.x-.502,b.y-.502,0.); R+=w.z*b.zw; }
}
// Reflejo especular GGX (Cook-Torrance) más difuso.
vec3 brdf(vec3 N, vec3 V, vec3 L, vec3 dif, vec3 F0, float r){
  vec3 H=normalize(L+V); float nl=max(dot(N,L),0.),nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
  float a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.; float D=a2/(PI*d*d);
  float k=(r+1.)*(r+1.)/8.; float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
  vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
  return (dif*(1.-F)/PI+D*G*F)*nl; }
void main(){
  if(vP.y<uCorte) discard;
  vec3 V=uCam-vP; float dist=length(V); V/=dist;
  vec3 N=normalize(vN);
#ifdef DOSCARAS
  if(dot(N,V)<0.) N=-N;
#endif
  vec3 Ng=N;
  vec3 col;
#ifdef AGUA
  vec2 q=vP.xz; vec3 n1=textureLod(uTexB,vec3(q*.05+uT*vec2(.012,.02),1.),2.5).xyz-.5, n2=textureLod(uTexB,vec3(q*.13-uT*vec2(.02,.012),0.),3.).xyz-.5;
  float am=1./(1.+dist*.02);
  N=normalize(vec3((n1.x+n2.x)*.10*am+.012*sin(q.y*3.+uT*2.),1.,(n1.y+n2.y)*.10*am));
  vec3 R=reflect(-V,N); R.y=abs(R.y);
  vec2 s=gl_FragCoord.xy/uRes; s+=N.xz*vec2(.35,.5);
  vec4 rf=texture(uReflejo,clamp(s,.002,.998));
  vec3 c=textureLod(uCielo,uvCielo(normalize(R+vec3(0.,.02,0.))),1.).rgb;
  float F=.03+.97*pow(1.-max(dot(N,V),0.),4.); F=clamp(F*1.15+.16,0.,1.);
  vec3 H=normalize(uSolDir+V); float sp=pow(max(dot(N,H),0.),420.)*14.;
  col=mix(uTinte*.3*c,rf.rgb+(1.-rf.a)*c,F)+uSolC*sp*.35;
  for(int i=0;i<4;i++){ vec3 L; vec3 e=luz(i,vP,L); col+=e*pow(max(dot(N,normalize(L+V)),0.),90.)*1.2; }
#else
  vec3 w=pow(abs(N),vec3(5.)); w/=w.x+w.y+w.z;
  vec3 p=vQ*uEsc+vAz*7.31, dx=dFdx(p), dy=dFdy(p);
  vec4 A; vec3 B; vec2 R; capa(uCapa,p,w,dx,dy,A,B,R);
  #ifdef MEZCLA
  { vec4 A2; vec3 B2; vec2 R2; capa(uCapa2,p*1.7,w,dx*1.7,dy*1.7,A2,B2,R2);
    float m=smoothstep(.0,.16,smoothstep(.62,.9,N.y)+(A2.a-A.a)*.35-.3); A=mix(A,A2,m); B=mix(B,B2,m); R=mix(R,R2,m); }
  #endif
  vec3 dif=A.rgb*A.rgb*uTinte;
  #ifdef TINTE
  dif*=vTinte;
  #endif
  dif*=.82+.36*vAz;
  N=normalize(N+B*uRelieve);
  float r=clamp(R.x*uRug,.06,1.), ao=R.y;
  vec3 F0=mix(vec3(.04),dif,uMetal); dif*=1.-uMetal;
  float ng=dot(Ng,uSolDir), s=0.;
  float an=ign(gl_FragCoord.xy)*6.283; vec2 g=vec2(cos(an),sin(an))*uSombraP.y*1.6;
  vec3 tx=normalize(cross(uSolDir,vec3(.31,.2,.9))), ty=cross(uSolDir,tx); vec3 o=vP+N*uSombraP.y*1.8;
  s+=sombra1(o+tx*g.x+ty*g.y,uSombraP.x)+sombra1(o-tx*g.x-ty*g.y,uSombraP.x)+sombra1(o+tx*g.y-ty*g.x,uSombraP.x)+sombra1(o-tx*g.y+ty*g.x,uSombraP.x); s*=.25;
  col=uSolC*s*brdf(N,V,uSolDir,dif,F0,r)*PI;
  col+=uSolC*s*dif*uTrans*pow(max(dot(-V,uSolDir),0.)*.5+.5,3.)*max(-ng+.35,0.)*1.6;
  vec3 irr=textureLod(uCielo,uvCielo(normalize(N+vec3(0.,.12,0.))),5.).rgb;
  vec3 RR=reflect(-V,N); vec3 esp=textureLod(uCielo,uvCielo(RR),r*6.).rgb;
  float nv=max(dot(N,V),0.); vec3 Fa=F0+(max(vec3(1.-r),F0)-F0)*pow(1.-nv,5.);
  col+=uAmb*ao*(irr*dif+esp*Fa*mix(.6,1.,smoothstep(-.3,.4,RR.y)));
  for(int i=0;i<4;i++){ vec3 L; vec3 e=luz(i,vP,L); if(dot(e,vec3(1.))<.002) continue;
    col+=e*brdf(N,V,L,dif,F0,r)*PI*ao; col+=e*dif*uTrans*max(-dot(N,L)+.3,0.)*.7; }
  float bo=pow(1.-nv,2.5);
  col+=uEmi*(mix(1.,.35+1.6*bo,uBorde));
  float dc=length((vQ-uCor.xyz)*vec3(.9,1.,1.)); col+=uCorC*uCor.w*(exp(-dc*dc*520.)*3.2+exp(-dc*dc*60.)*.32);
#endif
  vec2 vel=(vC0.xy/vC0.w-vC1.xy/vC1.w)*.5;
  o0=vec4(min(col,vec3(60.)),1.); o1=vec4(vel,dist,1.);
}`;

export const PANTALLA_V = /* glsl */ `out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;

// Dispersión atmosférica (Rayleigh + Mie + ozono) a lo largo de cada dirección.
export const CIELO_F = /* glsl */ `
${BASE}
in vec2 vUv; out vec4 o; uniform vec3 uSolDir,uSolE,uZenit,uHoriz,uSueloC; uniform float uRay,uMie;
const float RT=6360., RA=6420.;
float salida(vec3 p, vec3 d, float R){ float b=dot(p,d), c=dot(p,p)-R*R, h=b*b-c; return h<0.?-1.:-b+sqrt(h); }
vec3 dens(float h){ return vec3(exp(-h/8.),exp(-h/1.2),max(0.,1.-abs(h-25.)/15.)); }
void main(){
  float az=(vUv.x-.5)*2.*PI, el=(vUv.y-.5)*PI; vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));
  float ab=smoothstep(0.,-.25,d.y); d.y=max(d.y,.004); d=normalize(d);
  vec3 bR=vec3(.0058,.0135,.0331)*uRay, bM=vec3(.004)*uMie, bO=vec3(.00065,.00188,.000085);
  vec3 p=vec3(0.,RT+.3,0.); float L=salida(p,d,RA); vec3 od=vec3(0.),sR=vec3(0.),sM=vec3(0.); const int N=18; float ta=0.;
  for(int i=0;i<N;i++){ float tb=L*pow(float(i+1)/float(N),2.), ds=tb-ta; vec3 x=p+d*(ta+tb)*.5; ta=tb;
    vec3 de=dens(length(x)-RT)*ds; od+=de; float l=salida(x,uSolDir,RA)/6.; vec3 ol=vec3(0.);
    for(int j=0;j<6;j++) ol+=dens(max(length(x+uSolDir*l*(float(j)+.5))-RT,0.))*l;
    vec3 T=exp(-(bR*(od.x+ol.x)+bM*1.1*(od.y+ol.y)+bO*(od.z+ol.z))); sR+=de.x*T; sM+=de.y*T; }
  float mu=dot(d,uSolDir), g=.78; float fR=3./(16.*PI)*(1.+mu*mu), fM=3./(8.*PI)*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
  vec3 c=uSolE*(sR*bR*fR+sM*bM*fM); c+=mix(uHoriz,uZenit,pow(clamp(d.y,0.,1.),.45));
  o=vec4(mix(c,c*uSueloC,ab),1.); }`;

// Medios volumétricos: niebla con sombras, focos, nubes y fuego, por pasos.
export const VOLUMEN_F = /* glsl */ `
${BASE}${SOMBRA}${LUCES}
in vec2 vUv; out vec4 o; uniform sampler2D uG1,uCielo; uniform sampler3D uVol;
uniform mat4 uInvVP; uniform vec3 uCam,uSolDir,uSolC; uniform float uT,uFr;
uniform vec4 uNie; uniform vec4 uNieP; uniform vec3 uNieC; uniform vec4 uNub; uniform vec4 uNubP; uniform vec3 uNubC; uniform vec4 uHueco;
uniform vec4 uFla; uniform vec4 uFlaP;
float fase(float m,float g){ return (1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*m,1.5)); }
float nube(vec3 p, bool fino){ float h=(p.y-uNub.x)/(uNub.y-uNub.x); if(h<0.||h>1.) return 0.;
  vec3 q=p*uNubP.x+vec3(uT*uNubP.y,0.,uT*uNubP.y*.4); float b=textureLod(uVol,q,0.).r*.68+textureLod(uVol,q*2.7+.3,0.).r*.32;
  float c=uNub.z; if(uHueco.z>0.) c*=smoothstep(uHueco.z*.45,uHueco.z*1.25,length(p.xz-uHueco.xy)+ (b-.5)*uHueco.z*.8);
  float pf=smoothstep(0.,.22,h)*smoothstep(1.,.45,h); float d=b*pf-(1.-c); if(d<=0.) return 0.;
  if(fino) d-=textureLod(uVol,q*6.1,0.).g*.13*(1.-d); return max(d,0.)*uNub.w; }
void main(){
  vec4 a=uInvVP*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(a.xyz/a.w-uCam), ro=uCam;
  vec4 g=texture(uG1,vUv); float dist=g.w>.5?g.z/g.w:1e5;
  float j=fract(ign(gl_FragCoord.xy)+uFr*.61803); float mu=dot(rd,uSolDir); vec3 S=vec3(0.); float T=1.;
  vec3 amb=textureLod(uCielo,vec2(.5,.8),6.).rgb;
  if(uNie.x>0.){ float tm=min(dist,uNieP.z); const int N=22; float ta=0.; float ph=mix(fase(mu,.72),fase(mu,-.1),.45)*PI;
    for(int i=0;i<N;i++){ float tb=tm*pow((float(i)+1.)/float(N),1.6), ds=tb-ta; float t=ta+ds*j; ta=tb; vec3 p=ro+rd*t;
      float d=uNie.x*exp(-max(p.y-uNie.y,0.)*uNie.z); if(d<1e-5) continue;
      if(uNie.w>0.) d*=mix(1.,pow(textureLod(uVol,p*uNieP.x+uT*vec3(uNieP.y,uNieP.y*.15,0.),0.).r*1.75,3.),uNie.w);
      vec3 l=uSolC*ph*sombra1(p,uSombraP.x)*uNieP.w+amb*.55;
      for(int k=0;k<4;k++){ vec3 L; l+=luz(k,p,L)*.55; }
      float e=exp(-d*ds); S+=T*(1.-e)*l*uNieC; T*=e; if(T<.01) break; } }
  if(uFla.w>0.){ vec3 c=uFla.xyz+vec3(0.,uFla.w*.9,0.), oc=ro-c; float R=uFla.w*1.5,b=dot(oc,rd),h=b*b-dot(oc,oc)+R*R;
    if(h>0.&&uFlaP.x>0.){ h=sqrt(h); float t0=max(-b-h,0.), ds=(min(-b+h,dist)-t0)/26.;
      if(ds>0.) for(int i=0;i<26;i++){ vec3 q=(ro+rd*(t0+ds*(float(i)+j))-uFla.xyz)/uFla.w; float y=q.y/max(uFlaP.x,.05);
        q.x-=uFlaP.y*y*y*.5; q.xz+=(vec2(textureLod(uVol,vec3(q.xy*.35-vec2(0.,uT*.9),q.z*.3),0.).r,textureLod(uVol,vec3(q.zy*.35-vec2(.4,uT*.9),.5),0.).r)-.52)*.95*clamp(y,0.,1.4);
        float w=.42*sqrt(clamp(y*3.5+.05,0.,1.))*pow(clamp(1.-y/1.9,0.,1.),.8)*mix(.6,1.,uFlaP.x); float r=length(q.xz)/max(w,.01);
        float d=smoothstep(1.,.35,r)*step(0.,y)*step(y,1.9); float nu=smoothstep(.55,.0,r)*smoothstep(1.3,.1,y);
        vec3 cf=mix(vec3(1.,.16,.02),vec3(1.,.5,.1),smoothstep(.0,.6,d)); cf=mix(cf,vec3(1.,.82,.45)*1.7,nu);
        cf=mix(cf,vec3(.15,.3,1.)*.7,smoothstep(.2,.0,y)*.6); S+=T*cf*d*ds/uFla.w*uFlaP.z; } } }
  if(uNub.z>0.&&abs(rd.y)>1e-3){ float t0=(uNub.x-ro.y)/rd.y,t1=(uNub.y-ro.y)/rd.y; if(t0>t1){float s=t0;t0=t1;t1=s;}
    t0=max(t0,0.); t1=min(min(t1,dist),uNubP.z); if(t1>t0){ const int N=34; float ds=min((t1-t0)/float(N),(uNub.y-uNub.x)*.11); vec3 C=vec3(0.); float Tn=1.,tt=0.,wt=0.; float t=t0+ds*j; 
      float ph=mix(fase(mu,.75),fase(mu,-.2),.45)*PI*2.; float paso=(uNub.y-uNub.x)*.13;
      for(int i=0;i<N&&t<t1;i++){ vec3 p=ro+rd*t; float d=nube(p,true); if(d>.002){ float od=(nube(p+uSolDir*paso,false)+nube(p+uSolDir*paso*2.6,false)*1.8)*paso;
          float h=(p.y-uNub.x)/(uNub.y-uNub.x); float be=exp(-od*.9)+.25*exp(-od*.2); float pol=1.-.6*exp(-d*8.);
          vec3 l=uSolC*be*ph*pol*.8+amb*(.5+.9*h); for(int k=0;k<4;k++){ vec3 L; l+=luz(k,p,L)*.5; }
          float e=exp(-d*ds); C+=Tn*(1.-e)*l*uNubC; wt+=Tn*(1.-e); tt+=t*Tn*(1.-e); Tn*=e; if(Tn<.02) break; }
        ds*=1.035; t+=ds; }
      float lej=exp(-pow((wt>0.?tt/wt:0.)/uNubP.z*1.7,2.)); C*=lej; Tn=mix(1.,Tn,lej); S+=T*C; T*=Tn; } }
  o=vec4(S,T); }`;

// Une superficies, cielo, estrellas, perspectiva aérea y volumen.
export const UNIR_F = /* glsl */ `
${BASE}
in vec2 vUv; out vec4 o; uniform sampler2D uG0,uG1,uCielo,uV; uniform mat4 uInvVP; uniform vec3 uCam,uSolDir,uSolC,uDisco; uniform vec2 uVres;
uniform float uEstr,uAereo,uT,uDiscoR;
float estrella(vec3 d,float e,float um){ vec3 p=d*e; vec3 i=floor(p); vec3 f=p-i-.5; float h=h12(i.xy+i.z*17.3); if(h<um) return 0.;
  vec3 c=vec3(h12(i.yz+3.),h12(i.zx+7.),h12(i.xy+11.))*.6-.3; float r=length(f-c); return exp(-r*r*60.)*(.35+2.*pow(h12(i.xz+5.),4.))*(.75+.25*sin(uT*3.+h*90.)); }
void main(){
  vec4 a=uInvVP*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(a.xyz/a.w-uCam);
  vec4 g0=texture(uG0,vUv), g1=texture(uG1,vUv); float d=g1.w>.0?g1.z/g1.w:1e5;
  vec3 c=textureLod(uCielo,uvCielo(rd),0.).rgb;
  if(uEstr>0.&&g1.w<1.){ float s=estrella(rd,90.,.985)+estrella(rd.zxy,150.,.985)*.6; float vl=exp(-pow(dot(rd,normalize(vec3(.5,.45,.55)))*3.2,2.)); s+=vl*estrella(rd,260.,.93)*.5;
    c+=uEstr*(s*vec3(.85,.93,1.15)+vl*.012*vec3(.6,.65,1.))*smoothstep(0.,.2,rd.y); }
  float mu=dot(rd,uSolDir); float ang=acos(clamp(mu,-1.,1.)); c+=uDisco*(smoothstep(uDiscoR,uDiscoR*.86,ang)+.08*exp(-ang*ang*260.)+.02*exp(-ang*14.));
  float f=1.-exp(-d*uAereo); vec3 hz=textureLod(uCielo,uvCielo(normalize(vec3(rd.x,max(rd.y,.0)+.03,rd.z))),2.).rgb;
  vec3 s=g0.rgb*(1.-f)+hz*f*g1.w; c=s+c*(1.-g1.w);
  // Ampliación del volumen sin halos: pesa los vecinos por profundidad.
  vec4 v=vec4(0.); float W=0.; vec2 px=1./uVres, b=floor(vUv*uVres-.5); float ld=log(d+.1);
  for(int y=-1;y<=2;y++) for(int x=-1;x<=2;x++){ vec2 u=(b+vec2(x,y)+.5)*px; vec4 q=textureLod(uG1,u,0.); float e=q.w>.5?q.z/q.w:1e5;
    vec2 r=(vUv-u)*uVres; float w=exp(-dot(r,r)*.38)*(exp(-abs(log(e+.1)-ld)*5.)+1e-3); v+=w*textureLod(uV,u,0.); W+=w; } v/=W;
  o=vec4(c*v.a+v.rgb,1.); }`;

// Partículas calculadas en el vértice: posición, turbulencia y estela.
export const PART_V = /* glsl */ `
precision highp float;
in vec4 sem; uniform mat4 uVP,uPrevVP; uniform float uT,uTP,uTurb,uTam,uA,uAP,uAsp; uniform int uModo; uniform vec3 uCen,uCaja,uVel,uDes; uniform float uCantV;
out vec2 vL; out float vLar,vBr,vD; flat out vec4 vSem;
vec3 base(float t){ vec3 p=sem.xyz*uCaja+uVel*t*(.6+.8*sem.w);
  return p+uTurb*vec3(sin(t*1.1+sem.y*40.+p.y*.9),sin(t*.9+sem.z*50.+p.x*.8)*.6,cos(t*1.3+sem.x*60.+p.z*.9)); }
vec3 lugar(float a,float t){ vec3 r=sem.xyz*2.-1.;
  if(uModo==1){ float k=clamp(a*1.5-sem.w*.5,0.,1.); k*=k; float g=(1.-k)*6.; vec3 q=r*uCaja; q.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*q.xz; return uCen+uDes*(1.-k)+q*(1.-k); }
  vec3 d=normalize(r+1e-3)*(.25+sem.w); return uCen+d*uCaja*(1.-exp(-a*3.))+uVel*a*a; }
void main(){ vec3 p,q; vBr=1.;
  if(uModo==0){ vec3 b0=base(uT), b1=base(uTP); p=mod(b0,uCaja); vec3 m=min(p,uCaja-p)/uCaja; vBr=smoothstep(0.,.08,min(m.x,min(m.y,m.z))); p+=uCen-uCaja*.5; q=p-(b0-b1); vBr*=.65+.35*sin(uT*5.+sem.x*80.); }
  else { p=lugar(uA,uT); q=lugar(uAP,uTP); vBr=uModo==1?smoothstep(0.,.1,uA)*smoothstep(1.,.96,uA):pow(1.-clamp(uA,0.,1.),1.5); }
  vec4 c=uVP*vec4(p,1.), e=uPrevVP*vec4(q,1.); vD=c.w; vSem=sem;
  if(c.w<.15||e.w<.05||vBr<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; }
  vec2 a=c.xy/c.w,b=e.xy/e.w; vec2 As=vec2(uAsp,1.); vec2 s=(a-b)*As; float l=length(s); if(l>.6){ s*=.6/l; l=.6; } b=a-s/As;
  vec2 u=l>1e-5?s/l:vec2(1.,0.), v=vec2(-u.y,u.x); float R=max(uTam*(.4+1.2*sem.w)*uCantV/c.w,.0011);
  vBr*=min(1.,uTam*(.4+1.2*sem.w)*uCantV/c.w/.0011); vLar=l/R; vec2 k=position.xy; vL=vec2(k.x>0.?vLar+1.:-1.,k.y);
  vec2 pos=b*As+u*vL.x*R+v*k.y*R; gl_Position=vec4(pos/As,0.,1.); }`;
export const PART_F = /* glsl */ `
precision highp float; in vec2 vL; in float vLar,vBr,vD; flat in vec4 vSem; out vec4 o; uniform sampler2D uG1; uniform vec2 uRes; uniform vec3 uColP; uniform float uTurb,uRect;
void main(){ vec4 g=texture(uG1,gl_FragCoord.xy/uRes); float d=g.w>.0?g.z/g.w:1e5; float so=clamp((d-vD)*3.+.5,0.,1.);
  float x=vL.x-clamp(vL.x,0.,vLar); float r=length(vec2(x,vL.y)); float a=mix(exp(-r*r*4.)*1.2-.02,smoothstep(1.,.2,abs(vL.y))*.6,uRect);
  o=vec4(uColP*max(a,0.)*vBr*so*(1.8/(1.8+vLar)),0.); }`;

// Velocidad dominante por bloque, para que el desenfoque rebase el contorno.
export const VEL_F = /* glsl */ `
${BASE}
in vec2 vUv; out vec4 o; uniform sampler2D uG1; uniform mat4 uInvVP,uPrevVP; uniform vec2 uPaso; uniform vec3 uCam;
vec2 vel(vec2 u){ vec4 g=texture(uG1,u); if(g.w>.5) return g.xy/g.w; vec4 a=uInvVP*vec4(u*2.-1.,1.,1.); vec3 rd=normalize(a.xyz/a.w-uCam); vec4 b=uPrevVP*vec4(uCam+rd*9000.,1.); return u-(b.xy/b.w*.5+.5); }
void main(){ vec2 m=vec2(0.); float l=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 v=vel(vUv+vec2(x,y)*uPaso*.75); float k=dot(v,v); if(k>l){l=k;m=v;} } o=vec4(m,0.,1.); }`;
export const MOV_F = /* glsl */ `
${BASE}
in vec2 vUv; out vec4 o; uniform sampler2D uTex,uG1,uVelT; uniform float uFr; uniform vec2 uRes;
void main(){ vec3 c0=textureLod(uTex,vUv,0.).rgb; vec2 v=textureLod(uVelT,vUv,0.).xy; float l=length(v*uRes); if(l<1.2){ o=vec4(c0,1.); return; } v*=min(1.,uRes.y*.07/l); l=min(l,uRes.y*.07);
  vec4 g=textureLod(uG1,vUv,0.); vec2 vc=g.w>.5?g.xy/g.w:v; float lc=length(vc*uRes), dc=g.w>.5?g.z/g.w:1e5; float j=ign(gl_FragCoord.xy+uFr*5.58)-.5; vec3 s=c0; float W=1.; const int N=14;
  for(int i=0;i<N;i++){ float k=(float(i)+.5+j)/float(N)-.5; vec2 u=vUv+v*k; if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))) continue; vec4 q=textureLod(uG1,u,0.); float off=abs(k)*l; float ls=q.w>.5?length(q.xy/q.w*uRes):l, ds=q.w>.5?q.z/q.w:1e5;
    float w=max(ds<dc+.3?step(off,ls*.5+.5):0., ds>dc-.3?step(off,lc*.5+.5):0.); s+=w*textureLod(uTex,u,0.).rgb; W+=w; }
  o=vec4(s/W,1.); }`;
export const FOCO_F = /* glsl */ `
${BASE}
in vec2 vUv; out vec4 o; uniform sampler2D uTex,uG1; uniform vec2 uRes; uniform vec3 uFoco; uniform float uFr;
float coc(vec2 u){ vec4 g=textureLod(uG1,u,0.); float d=g.w>.3?g.z/g.w:1e4; return min(abs(1./uFoco.x-1./d)*uFoco.x*uFoco.y,1.)*uRes.y*.011*step(.01,abs(d-uFoco.x)); }
float pro(vec2 u){ vec4 g=textureLod(uG1,u,0.); return g.w>.3?g.z/g.w:1e4; }
void main(){ float c=coc(vUv), dc=pro(vUv); vec3 s=textureLod(uTex,vUv,0.).rgb; float W=1.; float R=uRes.y*.011*min(uFoco.y*1.5,1.); float an=ign(gl_FragCoord.xy+uFr*3.1)*6.283;
  if(R<.8){ o=vec4(s,1.); return; }
  for(int i=0;i<18;i++){ float r=sqrt((float(i)+.5)/18.)*R, t=float(i)*2.39996+an; vec2 u=vUv+vec2(cos(t),sin(t))*r/uRes; float cs=coc(u); if(pro(u)>dc+.1) cs=min(cs,c); float w=smoothstep(r-1.,r+1.,cs); vec3 q=textureLod(uTex,u,0.).rgb; s+=w*min(q,vec3(8.)); W+=w; }
  o=vec4(s/W,1.); }`;
export const BAJA_F = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPaso; uniform float uUm;
vec3 m(vec2 d){ vec3 c=textureLod(uTex,vUv+d*uPaso,0.).rgb; if(uUm>0.){ float l=max(c.r,max(c.g,c.b)); c=min(c,vec3(20.))*smoothstep(uUm*.5,uUm*1.6,l); } return c; }
void main(){ o=vec4((m(vec2(-1,-1))+m(vec2(1,-1))+m(vec2(-1,1))+m(vec2(1,1)))*.18+m(vec2(0))*.28,1.); }`;
export const SUBE_F = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex,uTex2; uniform vec2 uPaso;
vec3 m(float x,float y){ return textureLod(uTex,vUv+vec2(x,y)*uPaso,0.).rgb; }
void main(){ vec3 s=(m(-1.,-1.)+m(1.,-1.)+m(-1.,1.)+m(1.,1.)+2.*(m(0.,1.)+m(0.,-1.)+m(1.,0.)+m(-1.,0.))+4.*m(0.,0.))/16.; o=vec4(s*.85+textureLod(uTex2,vUv,0.).rgb,1.); }`;
// Revelado: aberración, brillo, curva ACES, color, viñeta, grano y destello.
export const FINAL_F = /* glsl */ `
${BASE}
in vec2 vUv; out vec4 o; uniform sampler2D uTex,uBri; uniform float uExpo,uBloom,uFr,uSat,uFlash,uNegro; uniform vec3 uTono;
vec3 aces(vec3 c){ c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
void main(){ vec2 d=vUv-.5; float r2=dot(d,d); vec2 a=d*r2*.006; vec3 c=vec3(textureLod(uTex,vUv-a,0.).r,textureLod(uTex,vUv,0.).g,textureLod(uTex,vUv+a,0.).b);
  vec3 b=textureLod(uBri,vUv,0.).rgb; c=c+b*uBloom; c*=uExpo*uTono*mix(1.,.55,smoothstep(.12,.42,r2)); c+=uFlash*vec3(1.,.82,.55)*(1.2-r2);
  c=aces(c*1.7); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); c=mix(c,c*c*(3.-2.*c),.22); c+=vec3(.0,.006,.016)*(1.-l)*(1.-l);
  c=pow(max(c,0.),vec3(1./2.2)); c+=(h12(gl_FragCoord.xy+fract(uFr*.137)*911.)-.5)*.032*(1.-.5*l); o=vec4(c*uNegro,1.); }`;
