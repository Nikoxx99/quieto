window.DESDE = 21;
// Luz para blancos: sombra fría, rebote cálido, nácar y bruma.
window.LUZ_PROPIA = `#version 300 es
precision highp float; uniform vec2 R; uniform float t; uniform sampler2D hm; uniform vec3 base,acc,alt,hi,lo; uniform vec2 fu; out vec4 o;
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
c=mix(c,mix(vec3(1),hi,.10),clamp(s.z,0.,1.));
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
const CONCEPTOS = [
{ id: 'nube', n: 'Nube', font: 'Italiana', col: COL({ acc: '#ffe0b8' }), fu: [1, 1.05],
  d: 'Despiertas por encima de las nubes. Tu cuerpo se forma con ellas y cada respiración las reúne y las suelta.',
  s: [
  { c: 'Levantas el sol entre las nubes', gl: `float y=p.y+(fb(p/70.)-.5)*70.,m=smoothstep(330.,400.,y),n=nub(p*vec2(1.,1.25)+vec2(t*3.,0.));float S=length(p-vec2(150,352.-b*10.))-56.;float so=up(S,1.6)*(1.-smoothstep(.12,.62,m*(.35+n*.65)));K=so*.95;H=m*(12.+n*62.);E=.62*exp(-max(S,0.)/46.)*(1.-m)*(1.-so);E+=m*(.42*(1.-smoothstep(.35,.8,n))+.30*smoothstep(520.,650.,p.y));`, pre: PUFF, svg: () => hora(178, 92) },
  { c: 'La postura toma forma de nube', pose: t => { const c = cycle(['guerreroUno', 'guerrero', 'arbol'], t, 5, 2.8); return [c.p, 150, 484, 1.66, c.n]; }, gl: `vec2 B=bod(p);float n=nub(p*2.1);float e=B.x-(n-.66)*8.;float w=up(e,3.4);float fy=p.y+(fb(p/54.)-.5)*56.;float f=smoothstep(448.,500.,fy);float N=nub(p*vec2(.95,1.3)+vec2(t*2.,9.));H=w*(8.+B.y*1.3+n*12.);H=mix(H,max(H*.55,10.+N*48.),f);E=.45*exp(-max(e,0.)/26.)*(1.-w)*(1.-f)+f*(.30*(1.-smoothstep(.35,.8,N))+.85*smoothstep(520.,585.,p.y));`, pre: PUFF, svg: () => pos('guerreroUno', 96, 594) },
  { c: 'Se reúne al inhalar, se disipa al exhalar', f: 2.2, gl: `vec2 q=p-vec2(150,325);q+=vec2(ns(p/40.+t*.06),ns(p/40.+7.-t*.05))*10.-5.;float z=0.;for(int i=0;i<16;i++){float f=float(i),a=f*2.39996+sin(t*.13+f)*.12,l=sqrt((f+.4)/16.)*mix(150.,84.,b);vec2 c=vec2(cos(a),sin(a)*.80)*l;float R1=mix(40.,58.,b)*(.74+.5*hs(vec2(f,3.)))*mix(1.,1.12-l/300.,b);z+=gota(q-c,R1);}float v=smoothstep(0.,mix(34.,13.,b),sqrt(z));H=mix(20.,52.,b)*tanh(sqrt(z)*mix(.5,.86,b)/52.);E=mix(.62,0.,v)*exp(-length(q)/210.)+mix(.42,0.,b)*v;`, pre: PUFF, svg: () => '' },
  { c: 'Subes una capa de nubes por nivel', gl: `H=0.;for(int i=8;i>=0;i--){float f=float(i),y=466.-f*43.;vec2 q=p+vec2(f*71.+t*(1.+f*.3),0.);float l=y+(pf(q/50.)*.8+pf(q/24.)*.2)*-40.+10.*sin(q.x/60.+f*2.);float m=smoothstep(l-1.8,l+1.8,p.y);float z=(9.-f)*15.+13.*(1.-exp(-(p.y-l)/13.));H=mix(H,z,m);E=mix(E,(i<3?0.:.03+f*.025)+.42*smoothstep(14.,50.,p.y-l),m);K=mix(K,i<3?.22:0.,m);}float s=length(p-vec2(150,338.-b*4.))-15.;H=mix(H,128.+15.*dome(s,15.),up(s,1.3));K=mix(K,.95,up(s,1.));E=mix(E,0.,up(s,1.));E=max(E,smoothstep(470.,560.,p.y));`, pre: PUFF, svg: () => niv(572) },
] },
{ id: 'seda', n: 'Seda', font: 'Cormorant', col: COL({ base: '#f3f1f3', acc: '#f0cfc2', lo: '#b3b2c9', hi: '#f7e3da' }), fu: [1, 1.1],
  d: 'Un velo de seda cubre la pantalla. Lo retiras al despertar, se posa sobre tu cuerpo y flota cuando respiras.',
  s: [
  { c: 'Retiras el velo para levantarte', gl: `vec2 q=p-vec2(150,452);float r=length(q),a=atan(q.y,q.x);float n=ns(vec2(cos(a),sin(a))*4.6+r/260.+3.)*.62+ns(vec2(cos(a),sin(a))*10.+r/170.+8.)*.38;float v=smoothstep(236.,300.,p.y+(ns(vec2(p.x/60.,2.))-.5)*40.);H=(pow(n,1.4)*34.*smoothstep(6.,120.,r)-22.*exp(-r/26.))*v;float d=r-12.;H=mix(H,4.+12.*dome(d,12.),up(d,1.4));G=up(d,1.);K=.35*up(d,1.);`, svg: () => hora(162, 92, { w: 400 }) },
  { c: 'El velo dibuja tu cuerpo', pose: t => { const c = cycle(['nino', 'cobra', 'perro'], t, 5, 3); return [c.p, 150, 398, 1.74, c.n]; }, gl: `vec2 B=bod(p);float e=max(B.x,0.);float s=seda(p,2.);float v=smoothstep(128.,190.,p.y)*smoothstep(520.,452.,p.y);H=s*.62*smoothstep(2.,64.,e)*v+(11.*exp(-e/13.)+7.*exp(-e/38.)+B.y*1.12)*1.;H+=(1.-smoothstep(0.,30.,e))*2.2*ns(vec2(dot(p,vec2(.8,.6))/9.,dot(p,vec2(-.6,.8))/90.));`, pre: TELA, svg: () => pos('nino', 100, 574, 35) },
  { c: 'La tela flota con tu aire', f: 2, gl: `vec2 q=p-vec2(150,325);float r=length(q*vec2(1.,.86));float s=seda(p+vec2(0.,-b*26.),5.);H=s*mix(1.25,.55,b*exp(-r/150.))+mix(-6.,66.,b)*exp(-r*r/16000.);`, pre: TELA, svg: () => '' },
  { c: 'Nueve pliegues, tres con color', gl: `float g=clamp((p.y+20.)/500.,0.,1.);float x=(p.x-12.)/30.7+(.16+.26*g)*sin(p.y/120.+p.x/46.+t*.22)*g+.10*sin(p.x/17.+2.)*(1.-g*.5);float f=fract(x),i=clamp(floor(x),0.,8.);float w=.5-.5*cos(f*6.2832);w=pow(w,mix(.8,1.25,hs(vec2(i,3.))));float hem=478.+9.*sin(x*6.2832-1.57)+5.*hs(vec2(i,7.));float m=smoothstep(hem+1.5,hem-1.5,p.y);H=m*(5.+w*mix(15.,31.,g)*(.8+.4*hs(vec2(i,1.)))+3.*ns(vec2(x*3.,p.y/190.)));float l=i<2.?1.:i<3.?.5+.4*b:0.;K=m*l*.78*smoothstep(-.1,.7,g);E=.45*(1.-smoothstep(0.,.35,g))*m;`, svg: () => niv(556) },
] },
{ id: 'perla', n: 'Perla', font: 'Tenor Sans', col: COL({ base: '#f1f2f5', acc: '#f6dcd2', alt: '#fbfbff', lo: '#aeb5cc' }), fu: [1, 1],
  d: 'Nácar sobre blanco. Una perla te despierta, respira contigo y cada nivel suma otra al hilo.',
  s: [
  { c: 'Tocas la perla para empezar', gl: `vec2 q=p-vec2(150,430);float r=length(q);H=-20.*bowl(r,140.);float d=r-70.-b*1.5;float z=ball(q,71.5+b*1.5);H=mix(H,z*.92,up(d,1.1));K=-.5*aa(d);G=aa(d);`, svg: () => hora(170, 82) },
  { c: 'Tu figura, en nácar', pose: t => { const c = cycle(['triangulo', 'guerrero', 'saludo'], t, 5, 2.6); return [c.p, 150, 462, 1.56, c.n]; }, gl: `float D=length((p-vec2(150,334))/vec2(1.,1.))-134.;H=-7.*up(D,16.);vec2 B=bod(p);float e=B.x;H+=5.*up(e,2.)+1.25*B.y;K=-.5*aa(e);G=aa(e);for(int i=0;i<5;i++){vec2 q=p-vec2(98.+float(i)*26.,598.);float f=length(q)-8.;if(i<2){H+=1.1*ball(q,8.);G=max(G,aa(f));}else H-=3.4*up(f,2.);}`, svg: () => pos('triangulo', 100, 548, 28) },
  { c: 'Se eleva y vuelve a posarse', f: 1.7, gl: `vec2 q=p-vec2(150,mix(352.,300.,b));vec2 s=p-vec2(150.+mix(6.,34.,b),mix(372.,404.,b));H=-mix(20.,9.,b)*exp(-dot(s,s)/mix(5200.,15000.,b));float R1=mix(62.,78.,b),d=length(q)-R1;K=-.55*exp(-dot(s,s)/mix(3600.,9000.,b))*mix(.75,.42,b);H=mix(H,ball(q,R1+1.)*.95,up(d,1.1));K=mix(K,-.4,aa(d));G=aa(d);K=aa(d)>.5?0.:K;`, svg: () => '' },
  { c: 'Un hilo de nueve perlas', gl: `float X=(p.x-150.)/112.;float hy=128.+250.*(1.-pow(abs(X),2.6));float dh=abs(p.y-hy)/sqrt(1.+pow(250.*2.6*pow(abs(X),1.6)/112.,2.))-.9;if(abs(X)<1.02&&p.y<384.)H+=1.8*up(dh,.8);vec2 C[9]=vec2[9](vec2(39,146),vec2(45,214),vec2(61,286),vec2(97,348),vec2(150,377),vec2(203,348),vec2(239,286),vec2(255,214),vec2(261,146));for(int i=0;i<9;i++){float R1=i==2?24.+b:i<2?20.:12.;vec2 q=p-C[i];float d=length(q)-R1;if(i<3){H=mix(H,ball(q,R1+.8),up(d,1.));G=max(G,aa(d));if(i==2)K=.55*aa(d);}else{H=mix(H,-4.5,up(d,1.8));}}`, svg: () => niv(510) },
] },
{ id: 'flor', n: 'Flor', font: 'Bellefair', col: COL({ base: '#f3f2f4', acc: '#f7d9b0', alt: '#f6d5cf', lo: '#b2b3cc', hi: '#f9e2da' }), fu: [1, 1.05],
  d: 'Una flor blanca de papel de seda. Se abre al inhalar, se recoge al exhalar y gana un pétalo por nivel.',
  s: [
  { c: 'La abres con el dedo', gl: `flor(p-vec2(150,430),.38+.10*b,136.,H,K);`, pre: PETALO, svg: () => hora(168, 94) },
  { c: 'Los pétalos enmarcan la postura', pose: t => { const c = cycle(['loto', 'saludo', 'arbol'], t, 5, 2.8); return [c.p, 150, 482, 1.56, c.n]; }, gl: `vec2 q=p-vec2(150,322);float a=ang(q),r=length(q);for(int k=0;k<3;k++){float f=float(k),n=11.;float u=(a+t*.02+f*.29)*n/6.2832,v=fract(u)-.5;float e=(176.-f*27.)*(.76+.24*pow(max(cos(v*3.1416),0.),.45));float x=r/e;H=mix(H,3.+f*3.6+6.*x*x*x-abs(v)*7.*x,up(r-e,1.2));}H=mix(H,8.,up(r-78.,18.));E=.30*exp(-r*r/15000.);vec2 B=bod(p);float w=up(B.x,1.8);H=mix(H,14.+B.y*1.3,w);E*=1.-w;K=-.62*aa(B.x);`, pre: PETALO, svg: () => pos('loto', 92, 580, 34) },
  { c: 'Se abre cuando inhalas', f: 1.8, gl: `vec2 q=rot(b*.18)*(p-vec2(150,325));flor(q,b,mix(150.,212.,b),H,K);`, pre: PETALO, svg: () => '' },
  { c: 'Nueve pétalos por abrir', gl: `vec2 q=p-vec2(150,262);float a=ang(q)+.349,r=length(q);float u=a*9./6.2832;if(u<0.)u+=9.;float i=floor(u),v=fract(u)-.5;float on=i<2.?1.:i<3.?.7+.3*b:0.;float e=128.*pow(max(cos(v*3.1416),0.),.40)*(i<3.?1.:.93);float d=(r-e)*.7,x=clamp(r/128.,0.,1.);float m=up(d,1.5)*smoothstep(20.,26.,r);if(on>0.){H=m*(9.+24.*x*x*on-5.*exp(-v*v*130.)*x-abs(v)*10.*x);K=-.8*on*m;}else H=-4.5*up(d+1.,1.8)*smoothstep(24.,30.,r);float c=r-21.;H=mix(H,14.+9.*dome(c,20.)+1.2*sin(r*2.)*sin(a*12.),up(c,1.6));K=mix(K,.8,up(c,1.4));`, pre: PETALO, svg: () => niv(486) },
] },
{ id: 'luna', n: 'Luna', font: 'Forum', col: COL({ base: '#eef1f6', acc: '#ffeccf', alt: '#b4bbd6', lo: '#a3aecd', hi: '#f3e6e6' }), fu: [1, 1],
  d: 'La última luna del amanecer sobre un mar de leche. Tu quietud alisa el agua y los niveles la llevan hasta llena.',
  s: [
  { c: 'Tocas la luna y se posa en el agua', gl: `float y0=452.;vec2 c=vec2(150,408.-b*6.);vec2 q=p-c;float d=length(q)-80.;if(p.y<y0){H=up(d,1.2)*ball(q,81.)*.62;K=.42*aa(d);G=.12*aa(d);E=.75*exp(-max(d,0.)/44.)*(1.-aa(d));}else{vec2 w=p-vec2(150,y0);float z=ag(w+vec2(0.,2.),7.);H=z-3.;vec2 m=vec2(q.x+z*1.6,(2.*y0-p.y-c.y)+z*1.2);float f=length(m)-80.;K=.30*up(f,5.)*exp(-(p.y-y0)/80.);G=.35;}E=max(E,.55*exp(-abs(p.y-y0)/5.));`, pre: agua(), svg: () => hora(166, 86) },
  { c: 'El agua responde a tu peso', pose: t => { const c = cycle(['arbol', 'guerrero', 'triangulo'], t, 5, 2.8); return [c.p, 150, 462, 1.6, c.n]; }, gl: `float y0=458.;float D=length(p-vec2(150,322))-118.;vec2 B=bod(p);float w=up(B.x,1.6);if(p.y<y0+3.){H=5.*up(D,2.)+3.*dome(D,60.);K=.36*aa(D);E=.55*exp(-max(D,0.)/40.)*(1.-aa(D));}if(p.y>=y0){vec2 v=p-vec2(150,y0+4.);H=ag(v,7.5)-2.;G=.35;K=0.;vec2 M=bod(vec2(p.x+H*1.5,2.*y0+4.-p.y));K=-.62*up(M.x,5.)*exp(-(p.y-y0)/80.);}H=mix(H,9.+B.y*1.3,w);K=mix(K,-.42,w);G=mix(G,.3,w);E*=1.-w;`, pre: agua(), svg: () => pos('arbol', 94, 590, 33) },
  { c: 'El agua se alisa mientras te aquietas', f: 1.6, gl: `vec2 q=p-vec2(150,325);float r=length(q);float A=mix(9.,3.2,b);float z=A*sin(r*.135-t*1.1)*exp(-r/240.)+A*.35*sin(dot(p,vec2(.05,.03))+t*.7)+A*.3*sin(dot(p,vec2(-.03,.06))-t*.5);H=z;vec2 m=q+vec2(cos(r*.135-t*1.1),sin(r*.135-t*1.1))*A*.8;float d=length(m)-mix(64.,88.,b);K=.62*up(d,mix(9.,3.,b));E=.55*exp(-max(d,0.)/50.)*(1.-up(d,4.))*b;G=.5;`, svg: () => '' },
  { c: 'Nueve fases hasta la luna llena', gl: `for(int i=0;i<9;i++){vec2 c=vec2(66.+float(i%3)*84.,120.+float(i/3)*98.),q=p-c;float R1=i==2?33.+b:30.,d=length(q)-R1;float f=(float(i)+1.)/9.;float lim=R1*(1.-2.*f)*sqrt(max(1.-q.y*q.y/(R1*R1),0.));float lz=smoothstep(-5.,5.,q.x-lim);if(i==8)lz=1.;float m=up(d,1.1);if(i<3){H+=m*(ball(q,R1+.8)*.36+3.);K=mix(K,mix(-.62,.62,lz),aa(d));}else{H-=3.6*up(d,2.);K=mix(K,mix(0.,.34,lz),up(d+3.,1.2));}}`, svg: () => niv(500) },
] },
];
