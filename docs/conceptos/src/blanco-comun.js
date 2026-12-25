// Luz para blancos: sombra fría, rebote cálido, nácar y bruma.
window.LUZ_PROPIA = `#version 300 es
precision highp float; uniform vec2 R; uniform float t,pen; uniform sampler2D hm; uniform vec3 base,acc,alt,hi,lo; uniform vec2 fu; out vec4 o;
vec2 p; vec4 S(vec2 q){return texture(hm,vec2(q.x/300.,1.-q.y/650.));}
const vec2 L=vec2(-.6,-.8);
float g(float r){return (S(p-L*r).x-S(p+L*r).x)/(2.*r);}
float hs(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){p=vec2(gl_FragCoord.x/R.x*300.,650.-gl_FragCoord.y/R.y*650.);vec4 s=S(p);float h=s.x;
float lum=.22*g(1.)+.26*g(3.)+.34*g(7.)+.46*g(14.)+.5*g(26.);
vec2 M=vec2(-L.y,L.x);float lado=(S(p+M*7.).x-S(p-M*7.).x)/14.;
float sh=0.;for(int i=1;i<=20;i++){float q=float(i)*2.2;sh=max(sh,(S(p+L*q).x-h-q*.42)/(5.+q*.5));}sh=smoothstep(0.,1.,sh);
float ao=0.;for(int i=0;i<10;i++){float a=float(i)*.6283;ao+=max(0.,S(p+vec2(cos(a),sin(a))*9.).x-h);}ao=1.-exp(-ao*.014);
float aire=ns(p/150.+vec2(t*.03,-t*.02))*.6+ns(p/70.-t*.025)*.4;
vec3 c=mix(base,mix(hi,lo,.35),.10+.20*smoothstep(.35,.8,aire)*(p.y/650.));
c=mix(c,vec3(1),.55*exp(-dot((p-vec2(80,60))/vec2(260.,330.),(p-vec2(80,60))/vec2(260.,330.))));
float k=s.y;vec3 T=k>0.?acc:alt;c=mix(c,T,min(abs(k),1.));
vec3 som=mix(lo,hi*.93,.5+.5*tanh(lado*1.5))*mix(vec3(1),T,min(abs(k),1.)*.75);
c=lum>0.?mix(c,mix(vec3(1),T,abs(k)*.18),(1.-exp(-lum*2.2*fu.x))*.96):mix(c,som,(1.-exp(lum*1.25*fu.y))*.86);
c=mix(c,som,sh*.44*fu.y);c=mix(c,som*.97,ao*.42*fu.y);
float G=s.w;if(G>0.){vec2 dn=vec2(S(p+vec2(1.5,0)).x-S(p-vec2(1.5,0)).x,S(p+vec2(0,1.5)).x-S(p-vec2(0,1.5)).x)/3.;vec3 n=normalize(vec3(-dn,1.15));float fr=1.-n.z;
vec3 ir=.5+.5*cos(6.283*(fr*.72+n.x*.16-n.y*.22+aire*.3+vec3(.02,.30,.58)));c=mix(c,c*(.885+.135*ir)+.022*ir,min(G,1.)*smoothstep(.0,.35,fr+.08));
float a=max(dot(n,normalize(vec3(-.5,-.68,1.15))),0.);c+=G*(pow(a,90.)*.55+pow(a,14.)*.07+pow(max(dot(n,normalize(vec3(.75,.6,.75))),0.),16.)*.10*vec3(1.,.93,.9));}
float luz=clamp(k*1.9,0.,1.);c=mix(c,mix(c*vec3(.255,.275,.365),c*vec3(.98,.97,.97),luz),pen);
c=mix(c,mix(mix(vec3(1),hi,.10),vec3(.66,.70,.86),pen),clamp(s.z,0.,1.)*mix(1.,.62,pen));
c+=(hs(gl_FragCoord.xy)-.5)/170.;o=vec4(c,1.);}`;
const PUFF = `float pf(vec2 q){vec2 i=floor(q),f=fract(q);float w=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(hs(i+g),hs(i+g+17.3));o=.5+.38*sin(t*.10+6.283*o);vec2 d=g+o-f;w+=exp(-5.*dot(d,d));}return clamp(.94+log(w)/5.,0.,1.);}
float nub(vec2 q){q+=vec2(ns(q/110.),ns(q/110.+5.))*26.;return pf(q/58.)*.74+pf(q/27.+3.)*.26;}`;
const TELA = `float seda(vec2 q,float s){vec2 w=q+vec2(fb(q/95.+s+t*.02),fb(q/95.+9.+s))*70.;float a=ns(vec2(dot(w,vec2(.83,.55))/36.,dot(w,vec2(-.55,.83))/260.)+s);float c=ns(vec2(dot(w,vec2(.9,.43))/11.,dot(w,vec2(-.43,.9))/170.)+s+4.);return pow(a,1.4)*28.+c*c*2.;}`;
const PETALO = `float ang(vec2 q){return atan(q.x,-q.y);}
void flor(vec2 q,float ab,float R0,inout float H,inout float K){float r=length(q),a=ang(q);for(int k=0;k<7;k++){float f=float(k),n=10.-f*.9;n=floor(n);float R1=R0*mix(1.-f*.055,1.-f*.128,ab)*mix(.72,1.,ab);float u=(a+f*.71+.12*sin(f*2.))*n/6.2832,v=fract(u)-.5;float e=R1*(.70+.30*pow(max(cos(v*3.1416),0.),.42)*(1.+.05*hs(vec2(floor(u),f))));float d=r-e;float x=clamp(r/e,0.,1.);float z=5.+f*mix(7.4,5.,ab)+mix(4.,13.,ab)*x*x*x-5.*exp(-v*v*150.)*x-abs(v)*9.*x;float m=up(d,1.1);H=mix(H,z,m);}
float c=r-R0*mix(.05,.115,ab);H=mix(H,50.+4.*dome(c,9.)+1.6*sin(r*1.9)*sin(a*13.),up(c,2.));K=max(K,.75*up(c,1.6));}`;
const agua = (y0) => `float ag(vec2 q,float A){vec2 z=vec2(q.x,q.y*2.9);float r=length(z);return A*sin(r*.125-t*1.2)*exp(-r/210.)*smoothstep(0.,14.,q.y);}`;
const G5 = { t: '#454a63', s: '#5f6480' };
const hora = (y, z = 86, o = {}) => T(150, y, '5:40', z, { f: G5.t, ...o }) + T(150, y + 39, '28 minutos', 24, { f: G5.s });
const pos = (n, y1 = 96, y2 = 566, z = 33) => T(150, y1, FICHA[n][0], z, { f: G5.t, x: 'data-f="0"' }) + T(150, y2, FICHA[n][1], 23, { f: G5.s, x: 'data-f="1"' });
const niv = (y, a = 'Volver', b2 = 'Nivel 3 de 9') => T(150, y, a, 40, { f: G5.t }) + T(150, y + 34, b2, 22, { f: G5.s });
const COL = (o = {}) => ({ base: '#f0f1f6', acc: '#f4d9bd', alt: '#c9cde0', hi: '#f8e6de', lo: '#aab1cf', ...o });
