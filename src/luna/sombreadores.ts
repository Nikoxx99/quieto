// Dos pasadas: la primera calcula alturas (relieve), tinte, luz propia y brillo; la segunda las ilumina desde arriba a la izquierda.
const COMUN = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 R; uniform vec3 V; uniform float t;
vec2 lugar(vec2 f){return vec2((f.x-V.y)/V.x,(R.y-f.y-V.z)/V.x);}
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
`;

export const VERTICES = "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}";

/**
 * luna: x, y, radio, fase · forma: borde de la fase, corte a creciente, halo, arco
 * brillo: intensidad y alcance de dos resplandores · nivel: peso, nivel actual, cuerpo, pulso
 */
export const RELIEVE = `${COMUN}
uniform vec4 luna,forma,brillo,nivel; uniform vec4 ca[24],cb[24]; uniform vec3 bp; uniform int bn; out vec4 o;
float up(float d,float w){return smoothstep(w,-w,d);}
float aa(float d){return smoothstep(.6,-.6,d);}
float dome(float d,float r){float q=clamp(-d/r,0.,1.);return sqrt(q*(2.-q));}
float sm(float a,float c,float k){float h=max(k-abs(a-c),0.)/k;return min(a,c)-h*h*k*.25;}
float fase(vec2 q,float R1,float f,float w){float l=R1*(1.-2.*f)*sqrt(max(1.-q.y*q.y/(R1*R1),0.));return smoothstep(-w,w,q.x-l);}
float mares(vec2 q){return smoothstep(.22,.90,ns(q/38.+4.)*.75+ns(q/17.+1.)*.25);}
vec2 bod(vec2 q){vec2 p=(q-bp.xy)/bp.z;float d=1e5,c=1e5,id=0.,z=0.,y=0.;
for(int i=0;i<24;i++){if(i>=bn)break;vec4 A=ca[i],B=cb[i];if(A.w!=id){d=sm(d,c,5.);z+=y*y*y*y;c=1e5;y=0.;id=A.w;}
vec2 v=B.xy-A.xy,w=p-A.xy;float h=clamp(dot(w,v)/max(dot(v,v),1e-4),0.,1.),r=mix(A.z,B.z,h),l=length(w-h*v);c=min(c,l-r);y=max(y,sqrt(max(r*r-l*l,0.)));}
z+=y*y*y*y;return vec2(sm(d,c,5.),sqrt(sqrt(z)))*bp.z;}
void main(){vec2 p=lugar(gl_FragCoord.xy);float H=0.,K=0.,E=0.,G=0.;
float R1=luna.z,f=luna.w,corte=forma.y,halo=forma.z,arco=forma.w;
vec2 q=p-luna.xy;float r=length(q);
if(arco>.01){vec2 a=p-vec2(150,430);float s=a.y<0.?abs(length(a)-112.):min(length(a-vec2(112,0)),length(a+vec2(112,0)));H-=arco*3.*up(s-1.6,1.4);}
if(halo>.01)for(int i=0;i<3;i++){float e=r-R1*(1.6+.52*float(i));H+=halo*2.6*up(e,1.6);}
if(nivel.x>.01)for(int i=0;i<9;i++){float n=float(i);if(abs(n-nivel.y)<.5)continue;float a=3.14159*(1.-n/8.);
vec2 g=p-vec2(150.+cos(a)*112.,348.-sin(a)*206.);float d=length(g)-14.5,l=aa(d),z=i==8?1.:fase(g,14.5,(n+1.)/9.,1.4);
if(n<nivel.y){H+=nivel.x*(5.*up(d,1.2)+4.*dome(d,14.5));K=mix(K,mix(-.34,.80,z),l*nivel.x);E=max(E,nivel.x*(1.-l)*.7*smoothstep(-14.5,14.5,g.x)*exp(-max(d,0.)/6.5));}
else{H-=nivel.x*2.6*up(d,1.6);K=mix(K,.42*z,up(d+2.,1.)*nivel.x);}}
float d1=r-R1;vec2 lejos=mix(vec2(1.15,-2.),vec2(.12,-.211),corte)*R1;float d2=length(q-lejos)-R1*.859;
float d=max(d1,-d2);float l=aa(d);float z=fase(q,R1,f,forma.x);
float m=mix(.66-.22*mares(p-luna.xy*.0),.72-.18*mares(p),halo);
H=mix(H,0.,l*(1.-halo));
H+=mix(5.*up(d,1.6)+min(R1*.085,9.)*dome(d,R1),7.*up(d,2.)+11.*dome(d,24.),corte)*min(1.,R1/40.+.3)+l*z*5.*(1.-corte);
K=mix(K,mix(-.24,m,z),l);
float lado=mix(smoothstep(-.6*R1,.9*R1,q.x),1.,max(smoothstep(.5,1.,f),max(corte,halo)));
float e=max(d,0.);float luz=lado*((brillo.x+nivel.w)*exp(-e/brillo.y)+brillo.z*exp(-e/brillo.w));
luz+=corte*.25*exp(-max(d2+20.,0.)/60.)*step(d2,0.);
if(halo>.01){float an=r-R1*2.62;luz+=halo*.22*exp(-an*an/40.);}
E=max(E,(1.-l)*luz);
if(nivel.z>.005){vec2 B=bod(p);float w=up(B.x,1.6)*nivel.z;H=mix(H,15.+B.y*1.3,w);K=mix(K,-.46,w);G=.2*w;E*=1.-w;}
o=vec4(H,K,E,G);}`;

export const LUZ = `${COMUN}
uniform float pen; uniform sampler2D hm; out vec4 o; vec2 p;
const vec3 base=vec3(.933,.945,.965),acc=vec3(1.,.918,.796),alt=vec3(.706,.733,.839),hi=vec3(.953,.902,.902),lo=vec3(.639,.682,.804);
vec4 S(vec2 q){return texture(hm,vec2((q.x*V.x+V.y)/R.x,1.-(q.y*V.x+V.z)/R.y));}
const vec2 L=vec2(-.6,-.8);
float g(float r){return (S(p-L*r).x-S(p+L*r).x)/(2.*r);}
void main(){p=lugar(gl_FragCoord.xy);vec4 s=S(p);float h=s.x;
float lum=.22*g(1.)+.26*g(3.)+.18*g(5.)+.20*g(8.)+.26*g(12.)+.24*g(17.)+.22*g(22.)+.20*g(28.);
vec2 M=vec2(-L.y,L.x);float lado=(S(p+M*7.).x-S(p-M*7.).x)/14.;
float sh=0.;for(int i=1;i<=20;i++){float q=float(i)*2.2;sh=max(sh,(S(p+L*q).x-h-q*.42)/(5.+q*.5));}sh=smoothstep(0.,1.,sh);
float ao=0.;for(int i=0;i<10;i++){float a=float(i)*.6283;ao+=max(0.,S(p+vec2(cos(a),sin(a))*9.).x-h);}ao=1.-exp(-ao*.014);
float aire=ns(p/150.+vec2(t*.03,-t*.02))*.6+ns(p/70.-t*.025)*.4;
vec3 c=mix(base,mix(hi,lo,.35),.10+.20*smoothstep(.35,.8,aire)*clamp(p.y/650.,0.,1.));
vec2 u=(p-vec2(80,60))/vec2(260.,330.);c=mix(c,vec3(1),.55*exp(-dot(u,u)));
float k=s.y;vec3 T=k>0.?acc:alt;c=mix(c,T,min(abs(k),1.));
vec3 som=mix(lo,hi*.93,.5+.5*tanh(lado*1.5))*mix(vec3(1),T,min(abs(k),1.)*.75);
c=lum>0.?mix(c,mix(vec3(1),T,abs(k)*.18),(1.-exp(-lum*2.2))*.96):mix(c,som,(1.-exp(lum*1.25))*.86);
c=mix(c,som,sh*.44);c=mix(c,som*.97,ao*.42);
float G=s.w;if(G>0.){vec2 dn=vec2(S(p+vec2(1.5,0)).x-S(p-vec2(1.5,0)).x,S(p+vec2(0,1.5)).x-S(p-vec2(0,1.5)).x)/3.;vec3 n=normalize(vec3(-dn,1.15));float fr=1.-n.z;
vec3 ir=.5+.5*cos(6.283*(fr*.72+n.x*.16-n.y*.22+aire*.3+vec3(.02,.30,.58)));c=mix(c,c*(.885+.135*ir)+.022*ir,min(G,1.)*smoothstep(.0,.35,fr+.08));
float a=max(dot(n,normalize(vec3(-.5,-.68,1.15))),0.);c+=G*(pow(a,90.)*.55+pow(a,14.)*.07+pow(max(dot(n,normalize(vec3(.75,.6,.75))),0.),16.)*.10*vec3(1.,.93,.9));}
float luz=clamp(k*1.9,0.,1.);c=mix(c,mix(c*vec3(.255,.275,.365),c*vec3(.98,.97,.97),luz),pen);
c=mix(c,mix(mix(vec3(1),hi,.10),vec3(.66,.70,.86),pen),clamp(s.z,0.,1.)*mix(1.,.62,pen));
c+=(hs(gl_FragCoord.xy)-.5)/170.;o=vec4(c,1.);}`;

export const COPIA = `#version 300 es
precision highp float; uniform vec2 R; uniform sampler2D hm; out vec4 o;
void main(){o=texture(hm,gl_FragCoord.xy/R);}`;
