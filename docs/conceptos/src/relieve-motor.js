// Superficies como mapas de altura: la primera pasada calcula el relieve y la segunda lo ilumina desde arriba a la izquierda.
const COM = `#version 300 es
precision highp float; precision highp int;
uniform vec2 R; uniform float t,b; uniform vec4 ca[24],cb[24]; uniform vec3 bp; uniform int bn; uniform sampler2D tx;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
float box(vec2 p,vec2 s,float r){vec2 q=abs(p)-s+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float up(float d,float w){return smoothstep(w,-w,d);}
float aa(float d){return smoothstep(.6,-.6,d);}
float dome(float d,float r){float q=clamp(-d/r,0.,1.);return sqrt(q*(2.-q));}
float bowl(float r,float a){float q=clamp(1.-r*r/(a*a),0.,1.);return q*q*(3.-2.*q);}
float sm(float a,float c,float k){float h=max(k-abs(a-c),0.)/k;return min(a,c)-h*h*k*.25;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float arch(vec2 p,float w,float h){return max(length(vec2(p.x,min(p.y+h-w,0.)))-w,p.y);}
vec2 bod(vec2 q){vec2 p=(q-bp.xy)/bp.z;float d=1e5,c=1e5,id=0.,z=0.,y=0.;for(int i=0;i<24;i++){if(i>=bn)break;vec4 A=ca[i],B=cb[i];if(A.w!=id){d=sm(d,c,5.);z+=y*y*y*y;c=1e5;y=0.;id=A.w;}vec2 v=B.xy-A.xy,w=p-A.xy;float h=clamp(dot(w,v)/max(dot(v,v),1e-4),0.,1.),r=mix(A.z,B.z,h),l=length(w-h*v);c=min(c,l-r);y=max(y,sqrt(max(r*r-l*l,0.)));}z+=y*y*y*y;return vec2(sm(d,c,5.),sqrt(sqrt(z)))*bp.z;}
float ball(vec2 q,float r){return sqrt(max(r*r-dot(q,q),0.));}
float gota(vec2 q,float r){float z=max(1.-dot(q,q)/(r*r),0.);return r*r*z*z;}
float liq(float z){return 46.*tanh(sqrt(z)*.82/46.);}
bool falta(int i){return i==5||i==11||i==12;}
`;
const LUZ = `#version 300 es
precision highp float; uniform vec2 R; uniform sampler2D hm; uniform vec3 base,acc,alt,hi,lo; uniform vec2 fu; out vec4 o;
vec2 p; vec4 S(vec2 q){return texture(hm,vec2(q.x/300.,1.-q.y/650.));}
const vec2 L=vec2(-.7071);
float g(float r){return (S(p-L*r).x-S(p+L*r).x)/(2.*r);}
void main(){p=vec2(gl_FragCoord.x/R.x*300.,650.-gl_FragCoord.y/R.y*650.);vec4 s=S(p);float h=s.x;
float lum=.34*g(.9)+.26*g(2.4)+.30*g(6.)+.42*g(12.)+.38*g(20.);
float sh=0.;for(int i=1;i<=18;i++){float q=float(i)*1.5;sh=max(sh,(S(p+L*q).x-h-q*.5)/(2.5+q*.32));}sh=clamp(sh,0.,1.);
float ao=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;ao+=max(0.,S(p+vec2(cos(a),sin(a))*6.).x-h);}ao=1.-exp(-ao*.022);
float k=s.y;vec3 c=k>0.?mix(base,acc,min(k,1.)):mix(base,alt,min(-k,1.));
vec3 D=mix(lo,c*c*.45,min(abs(k),1.));vec3 Hc=mix(hi,mix(c,vec3(1.),.14+.5*dot(c,vec3(.3,.6,.1))),min(abs(k),1.));
c*=1.045-.09*dot(p/vec2(300.,650.),vec2(.5));
c=lum>0.?mix(c,Hc,(1.-exp(-lum*fu.x*1.7))*.95):mix(c,D,(1.-exp(lum*fu.y*1.25))*.85);
c=mix(c,D,sh*.5*fu.y);c=mix(c,D,ao*.5*fu.y);
float G=s.w;if(G>0.){vec2 dn=vec2(S(p+vec2(1.3,0)).x-S(p-vec2(1.3,0)).x,S(p+vec2(0,1.3)).x-S(p-vec2(0,1.3)).x)/2.6;vec3 n=normalize(vec3(-dn,1.1));
float sp=pow(max(dot(n,normalize(vec3(-.55,-.65,1.1))),0.),70.),fr=1.-n.z;c+=min(G,1.)*(sp*.9+pow(max(dot(n,normalize(vec3(.7,.75,.9))),0.),24.)*.16);
if(G>1.){vec3 ir=.5+.5*cos(6.283*(fr*1.7+p.y*.0016+vec3(.0,.33,.62)));c=mix(c,c*(.62+ir*.62)+ir*.1,(G-1.)*smoothstep(.02,.4,fr));}}
float E=s.z;c=mix(c,acc,clamp(E,0.,1.));c+=acc*max(0.,E-.65)*.55;
o=vec4(c,1.);}`;
const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';
const GLC = document.createElement('canvas'), gl = GLC.getContext('webgl2', { antialias: false, alpha: false });
let luz, fbo, htex, blanco, FW = 0, FH = 0;
const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
function programa(fs) {
  const p = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x), fs.slice(-900)); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; return { p, u: n => n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)) };
}
function tamano(w, h) {
  if (w <= FW && h <= FH) return; FW = Math.max(w, FW); FH = Math.max(h, FH); GLC.width = FW; GLC.height = FH;
}
function iniciar() {
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  const v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  luz = programa(window.LUZ_PROPIA || LUZ); fbo = gl.createFramebuffer(); htex = new Map();
  blanco = textura(null);
}
function textura(src) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); for (const [k, m] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, m); return x; }
function alturas(w, h) { const k = w + 'x' + h; if (!htex.has(k)) { const x = textura(null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); htex.set(k, x); } return htex.get(k); }
// Texto como relieve: rojo = nítido, verde = difuso
function molde(fn) { const c = document.createElement('canvas'); c.width = 600; c.height = 1300; const x = c.getContext('2d'); x.scale(2, 2); x.textAlign = 'center'; x.globalCompositeOperation = 'lighter'; x.fillStyle = '#f00'; fn(x); x.filter = 'blur(5px)'; x.fillStyle = '#0f0'; fn(x); return textura(c); }
function pintar(v, t) {
  const { q, c, cv } = v, w = Math.min(780, Math.round((cv.clientWidth || 300) * Math.min(devicePixelRatio || 1, 2))), h = Math.round(w * 650 / 300);
  if (cv.width !== w) { cv.width = w; cv.height = h; }
  if (!v.p) { v.p = programa(COM + 'out vec4 o;' + (q.pre || '') + 'void main(){vec2 p=vec2(gl_FragCoord.x/R.x*300.,650.-gl_FragCoord.y/R.y*650.);float H=0.,K=0.,E=0.,G=0.;' + q.gl + '\no=vec4(H,K,E,G);}'); v.m = q.molde ? molde(q.molde) : blanco; }
  tamano(w, h); const x = alturas(w, h);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); gl.viewport(0, 0, w, h);
  const { p, u } = v.p; gl.useProgram(p); gl.uniform2f(u('R'), w, h); gl.uniform1f(u('t'), t); gl.uniform1f(u('b'), br(t + (q.f || 0)));
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, v.m); gl.uniform1i(u('tx'), 0);
  if (q.pose) { const [P, X, Y, k, n] = q.pose(t), B = body(P, br(t)), a = new Float32Array(96), d = new Float32Array(96); B.caps.forEach((e, i) => { a.set([e[0], e[1], e[2], e[6]], i * 4); d.set([e[3], e[4], e[5], 0], i * 4); }); gl.uniform4fv(u('ca'), a); gl.uniform4fv(u('cb'), d); gl.uniform1i(u('bn'), B.caps.length); gl.uniform3f(u('bp'), X, Y, k);
    if (n && v.nom !== n) { v.nom = n; const e = cv.nextElementSibling.querySelectorAll('[data-f]'); e.forEach(x => { x.textContent = FICHA[n][x.dataset.f]; }); } }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); const z = luz; gl.useProgram(z.p); gl.uniform2f(z.u('R'), w, h); gl.uniform1f(z.u('t'), t); gl.uniform1f(z.u('pen'), q.pen || 0); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(z.u('hm'), 0);
  for (const k of ['base', 'acc', 'alt', 'hi', 'lo']) gl.uniform3fv(z.u(k), rgb(c.col[k])); gl.uniform2fv(z.u('fu'), c.fu || [1, 1]);
  gl.drawArrays(gl.TRIANGLES, 0, 3); v.x2.drawImage(GLC, 0, FH - h, w, h, 0, 0, w, h);
}
