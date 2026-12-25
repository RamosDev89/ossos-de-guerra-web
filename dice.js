// Dados 3D em WebGL, sem bibliotecas: osso, aço, ouro, obsidiana, rubi e mármore com veios de ouro.
(function(){
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]};
const {sub,add,mul,dot,cross}=V3,nor=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,k)=>add(mul(a,1-k),mul(b,k));
/* ---- quaternions [x,y,z,w] ---- */
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qa=(x,t)=>{const s=Math.sin(t/2);return[x[0]*s,x[1]*s,x[2]*s,Math.cos(t/2)]};
const nq=q=>{const k=1/Math.hypot(...q);return q.map(v=>v*k)},sl=(a,b,t)=>{const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1;return nq(a.map((v,i)=>v*(1-t)+b[i]*d*t))};
const mat=q=>{const[x,y,z,w]=q;return[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]}; // colunas
const app=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
const fromRows=(a,b,c)=>{const m=[a,b,c],t=m[0][0]+m[1][1]+m[2][2];let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(m[2][1]-m[1][2])/s,(m[0][2]-m[2][0])/s,(m[1][0]-m[0][1])/s,s/4]}else if(m[0][0]>m[1][1]&&m[0][0]>m[2][2]){const s=Math.sqrt(1+m[0][0]-m[1][1]-m[2][2])*2;q=[s/4,(m[0][1]+m[1][0])/s,(m[0][2]+m[2][0])/s,(m[2][1]-m[1][2])/s]}else if(m[1][1]>m[2][2]){const s=Math.sqrt(1+m[1][1]-m[0][0]-m[2][2])*2;q=[(m[0][1]+m[1][0])/s,s/4,(m[1][2]+m[2][1])/s,(m[0][2]-m[2][0])/s]}else{const s=Math.sqrt(1+m[2][2]-m[0][0]-m[1][1])*2;q=[(m[0][2]+m[2][0])/s,(m[1][2]+m[2][1])/s,s/4,(m[1][0]-m[0][1])/s]}return q};
/* ---- sólidos ---- */
const P=(1+Math.sqrt(5))/2,sg=[-1,1],RAW={4:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],6:sg.flatMap(x=>sg.flatMap(y=>sg.map(z=>[x,y,z]))),8:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
 10:(()=>{const h=1.12,c=h*(1-Math.cos(Math.PI/5))/(1+Math.cos(Math.PI/5)),o=[[0,h,0],[0,-h,0]];for(let k=0;k<10;k++)o.push([Math.cos(k*Math.PI/5),k%2?-c:c,Math.sin(k*Math.PI/5)]);return o})(),
 12:[...sg.flatMap(x=>sg.flatMap(y=>sg.map(z=>[x,y,z]))),...sg.flatMap(a=>sg.flatMap(b=>[[0,a/P,b*P],[a/P,b*P,0],[a*P,0,b/P]]))],20:sg.flatMap(a=>sg.flatMap(b=>[[0,a,b*P],[a,b*P,0],[a*P,0,b]]))};
const SZ={4:1.24,6:1.12,8:1.08,10:1.06,12:1.02,20:1.05},BV={4:.1,6:.1,8:.1,10:.12,12:.13,20:.13},NS={4:.56,6:1.12,8:.78,10:.78,12:.9,20:.64},SOL={};
function solid(t){if(SOL[t])return SOL[t];const R=Math.max(...RAW[t].map(v=>Math.hypot(...v))),V=RAW[t].map(v=>mul(v,SZ[t]/R)),F=[];
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)for(let k=j+1;k<V.length;k++){let n=nor(cross(sub(V[j],V[i]),sub(V[k],V[i])));let d=dot(n,V[i]);if(d<0)n=mul(n,-1),d=-d;if(d<1e-4||V.some(v=>dot(n,v)>d+1e-4)||F.some(f=>dot(f.n,n)>.9999))continue;const on=V.map((v,a)=>a).filter(a=>dot(n,V[a])>d-1e-4),c=mul(on.reduce((s,a)=>add(s,V[a]),[0,0,0]),1/on.length),u=nor(sub(V[on[0]],c)),w=cross(n,u);on.sort((a,b)=>Math.atan2(dot(sub(V[a],c),w),dot(sub(V[a],c),u))-Math.atan2(dot(sub(V[b],c),w),dot(sub(V[b],c),u)));F.push({n,d,c,on})}
 // faces opostas somam N+1; no d4 o número pertence ao vértice
 if(t!=4){let k=1;const o=[...F].sort((a,b)=>a.n[1]*3+a.n[0]*1.7+a.n[2]-b.n[1]*3-b.n[0]*1.7-b.n[2]),hf=o.slice(0,t/2);hf.map((f,i)=>[(i*7)%(t/2),f]).sort((a,b)=>a[0]-b[0]).forEach(([,f],i)=>{const g=F.find(x=>dot(x.n,f.n)<-.999);const lo=i%2?t-i:i+1;f.k=lo;g.k=t+1-lo})}
 for(const f of F){let e=t==6?nor(sub(mix(V[f.on[0]],V[f.on[1]],.5),f.c)):t==10?nor(sub(V[f.on.find(a=>a<2)],f.c)):nor(sub(V[f.on[0]],f.c));f.up=e;f.rt=cross(e,f.n)}
 const D=[],b=BV[t],ins=(f,a)=>add(V[a],mul(sub(f.c,V[a]),b)),vt=(p,n,uv,f)=>D.push(...p,...n,...uv,...f.rt,...f.up),blank=[-9,-9,0];
 for(const f of F){const q=f.on.map(a=>ins(f,a)),n=q.length;if(t==4)for(let i=0;i<3;i++){const a=V[f.on[i]],up=nor(sub(a,f.c)),rt=cross(up,f.n),o=add(f.c,mul(sub(a,f.c),.47)),uv=p=>[dot(sub(p,o),rt)/NS[4]*1.1,dot(sub(p,o),up)/NS[4]*1.1,f.on[i]+1],g={rt,up},m1=mix(q[i],q[(i+1)%3],.5),m0=mix(q[i],q[(i+2)%3],.5);for(const T of[[f.c,q[i],m1],[f.c,m0,q[i]]])for(const p of T)vt(p,f.n,uv(p),g)}
  else{const s=t==10?mul(f.up,-.1):t==8||t==20?mul(f.up,-.02):[0,0,0],o=add(f.c,s),uv=p=>[dot(sub(p,o),f.rt)/NS[t],dot(sub(p,o),f.up)/NS[t],f.k];for(let i=0;i<n;i++)for(const p of[f.c,q[i],q[(i+1)%n]])vt(p,f.n,uv(p),f)}
  // chanfros: a normal interpolada entre as faces faz a aresta parecer gasta e redonda
  for(let i=0;i<n;i++){const a=f.on[i],c=f.on[(i+1)%n],g=F.find(x=>x!==f&&x.on.includes(a)&&x.on.includes(c));if(F.indexOf(g)<F.indexOf(f))continue;const A=ins(f,a),B=ins(f,c),C=ins(g,c),E=ins(g,a);for(const[p,m]of[[B,f],[A,f],[C,g],[C,g],[A,f],[E,g]])vt(p,m.n,blank,f)}}
 V.forEach((v,a)=>{const fs=F.filter(f=>f.on.includes(a)),ax=nor(v),u=nor(sub(fs[0].n,mul(ax,dot(fs[0].n,ax)))),w=cross(ax,u);fs.sort((x,y)=>Math.atan2(dot(x.n,w),dot(x.n,u))-Math.atan2(dot(y.n,w),dot(y.n,u)));const c=mul(fs.reduce((s,f)=>add(s,ins(f,a)),[0,0,0]),1/fs.length),c2=add(c,mul(ax,.02));fs.forEach((f,i)=>{const g=fs[(i+1)%fs.length];vt(c2,ax,blank,f);vt(ins(f,a),f.n,blank,f);vt(ins(g,a),g.n,blank,g)})});
 return SOL[t]={V,F,D:new Float32Array(D),n:D.length/15,hull:V.map(v=>mul(v,1-b*.55))}}
// orientação final: a face sorteada para cima, com o número de pé para quem olha
function rest(t,k,yaw=0){const s=solid(t);let q;if(t==4){const up=nor(s.V[k-1]),f=s.F.find(f=>f.on.includes(k-1)),z=nor(sub(f.n,mul(up,dot(f.n,up))));q=fromRows(cross(up,z),up,z)}else{const f=s.F.find(f=>f.k==k);q=fromRows(f.rt,f.n,mul(f.up,-1))}return yaw?qm(qa([0,1,0],yaw),q):q}
const floor=(t,m)=>{let y=9;for(const v of solid(t).hull)y=Math.min(y,m[1]*v[0]+m[4]*v[1]+m[7]*v[2]);return-y};

/* ---- WebGL ---- */
const TL=Math.PI*.335,CT=Math.cos(TL),ST=Math.sin(TL); // inclinação da câmera
let gl,cv,pr,U={},buf={},ok=false,TS=0,GX=4,GY=2;
const VS=`attribute vec3 p,n,uv,tu,tv;uniform mat3 R;uniform vec3 O;uniform float K;varying vec3 vP,vN,vU,vA,vB,vW;uniform vec2 C;void main(){vP=p;vN=n;vU=uv;vA=tu;vB=tv;vec3 w=R*p;vW=w;vec3 c=vec3(w.x,w.y*C.x-w.z*C.y,w.y*C.y+w.z*C.x);float s=1.0/(1.0-c.z*.09);gl_Position=vec4(c.xy*s*K,-c.z*.3,1.0);}`;
const FS=`precision highp float;varying vec3 vP,vN,vU,vA,vB,vW;uniform mat3 R;uniform vec2 C;uniform sampler2D T;uniform float M,S,H;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*9.)*.08;}
vec2 num(vec2 u,float k){if(abs(u.x)>.49||abs(u.y)>.49||k<.5)return vec2(0.);float c=k-1.;vec2 g=vec2(mod(c,5.),floor(c/5.));return texture2D(T,(g+vec2(u.x+.5,.5-u.y))/vec2(5.,4.)).rg;}
vec3 env(vec3 d,float r){float y=d.y;vec3 c=mix(vec3(.10,.055,.045),vec3(.30,.24,.22),smoothstep(-.35,.9,y));
 vec3 k=normalize(vec3(-.55,.78,.34));float b=dot(d,k);c+=vec3(3.4,2.75,2.0)*smoothstep(.93-r*.55,.985-r*.12,b)*(1.-r*.72);c+=vec3(1.5,.62,.25)*smoothstep(.62-r*.5,.95,dot(d,normalize(vec3(.85,.22,-.45))))*(.75-r*.5);
 c+=vec3(.42,.55,.62)*smoothstep(.7-r*.4,.98,dot(d,normalize(vec3(.35,.5,.8))))*.5;return c;}
void main(){vec3 q=vP+S;vec2 t=num(vU.xy,vU.z);float e=.016;vec2 g=vec2(num(vU.xy+vec2(e,0.),vU.z).g-num(vU.xy-vec2(e,0.),vU.z).g,num(vU.xy+vec2(0.,e),vU.z).g-num(vU.xy-vec2(0.,e),vU.z).g);
 float face=smoothstep(.93,.995,length(vN));vec3 n=normalize(vN),bmp=vec3(ns(q*13.),ns(q*13.+7.),ns(q*13.+19.))-.5;
 vec3 al;float ro=.4,me=0.;float ink=smoothstep(.35,.65,t.r),A=fb(q*2.2),B=fb(q*vec3(3.,11.,3.)+A*2.);
 if(M<.5){al=mix(vec3(.80,.68,.47),vec3(.52,.36,.19),smoothstep(.32,.68,A));al=mix(al,vec3(.30,.18,.09),smoothstep(.5,.78,B)*.6);float cr=abs(ns(q*3.1+B)-.5);al*=mix(.55,1.,smoothstep(.0,.022,cr+smoothstep(.35,.6,A)*.05));al=mix(al,vec3(.90,.80,.60),(1.-face)*.45);float po=smoothstep(.70,.80,ns(q*24.));al*=1.-po*.28;ro=.36+B*.25;n=normalize(n+bmp*.10);al=mix(al,vec3(.09,.035,.025),ink*.93);ro=mix(ro,.7,ink);}
 else if(M<1.5){float sc=ns(q*vec3(40.,4.,9.));al=mix(vec3(.52,.55,.58),vec3(.70,.73,.75),A);al=mix(al,vec3(.30,.20,.14),smoothstep(.62,.8,B)*.6);al=mix(al,vec3(.88,.90,.92),(1.-face)*.6);me=1.;ro=.27+sc*.16+smoothstep(.6,.8,B)*.3;n=normalize(n+bmp*.05);al=mix(al,vec3(.035),ink*.9);ro=mix(ro,.6,ink);}
 else if(M<2.5){al=mix(vec3(.95,.64,.24),vec3(.80,.46,.13),A);al=mix(al,vec3(.36,.18,.06),smoothstep(.6,.85,B)*.55);al=mix(al,vec3(1.,.80,.42),(1.-face)*.6);me=1.;ro=.22+B*.2;n=normalize(n+bmp*.045);al=mix(al,vec3(.10,.035,.012),ink*.92);ro=mix(ro,.55,ink);}
 else if(M<3.5){al=mix(vec3(.022,.02,.028),vec3(.07,.05,.085),smoothstep(.45,.8,B));ro=.09+A*.08;float v=ink;al=mix(al,vec3(1.,.70,.28),v);me=v;ro=mix(ro,.25,v);}
 else if(M<4.5){al=mix(vec3(.20,.004,.010),vec3(.035,.0,.004),smoothstep(.3,.65,A));al=mix(al,vec3(.34,.012,.02),(1.-face)*.7);ro=.06;float v=ink;al=mix(al,vec3(1.,.84,.55),v);me=v;ro=mix(ro,.25,v);}
 else{float v=smoothstep(.02,.004,abs(fb(q*.95+3.)-.47))*(1.-smoothstep(.02,.2,t.g));al=mix(vec3(.78,.76,.72),vec3(.44,.46,.50),smoothstep(.35,.65,B));al=mix(al,vec3(.95,.60,.18),v);al=mix(al,vec3(.42,.20,.05),ink);me=max(v,ink*.7);ro=mix(.14,.24,me);}
 float dp=M>2.5&&M<4.5?.9:1.7;n=normalize(n+(vA*g.x+vB*g.y)*dp);
 vec3 N=normalize(R*n),V=normalize(vec3(0.,C.y,C.x)),L=normalize(vec3(-.55,.78,.34));float nv=max(dot(N,V),.02),nl=max(dot(N,L),0.);vec3 h=normalize(L+V);float nh=max(dot(N,h),0.),vh=max(dot(V,h),0.);
 float a=ro*ro,dn=nh*nh*(a*a-1.)+1.,D=a*a/(3.1416*dn*dn+1e-4),k=(ro+1.)*(ro+1.)/8.,G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));vec3 F0=mix(vec3(.045),al,me),F=F0+(1.-F0)*pow(1.-vh,5.),Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
 float w=M<.5?.32:.12;float df=max(0.,(dot(N,L)+w)/(1.+w));vec3 lc=vec3(3.3,2.85,2.25);
 vec3 amb=mix(vec3(.17,.10,.085),vec3(.42,.38,.38),N.y*.5+.5)+vec3(.35,.13,.05)*max(0.,dot(N,normalize(vec3(.85,.2,-.45))))*1.4;
 float ao=mix(.42,1.,smoothstep(-1.1,.35,vW.y))*(1.-t.g*.45*(1.-me));
 vec3 c=al*(1.-me)*(df*df*lc*.27+amb*.62)*ao+(D*G*F/(4.*nl*nv+.02))*nl*lc+env(reflect(-V,N),ro)*Fe*ao*(me>.5?1.05:.8);
 if(M<.5)c+=al*vec3(.25,.10,.04)*pow(1.-nv,2.)*.6;if(M>3.5&&M<4.5)c+=vec3(.75,.02,.03)*(pow(clamp(ns(q*1.6+V*1.3)*1.5-.35,0.,1.),2.)*.32+pow(1.-nv,3.)*.25)*(1.-ink);
 c*=1.08;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`;
function atlas(){const c=document.createElement('canvas');c.width=1280;c.height=1024;const x=c.getContext('2d'),d=(blur,col)=>{x.filter='none';for(let k=1;k<=20;k++){const X=((k-1)%5)*256+128,Y=((k-1)/5|0)*256+128;x.save();x.beginPath();x.rect(X-128,Y-128,256,256);x.clip();x.translate(X,Y+4);x.fillStyle=col;x.shadowColor=col;x.font=`900 ${k>9?158:186}px Georgia,'Times New Roman',serif`;x.textAlign='center';x.textBaseline='middle';if(blur){x.shadowBlur=blur;x.shadowOffsetX=3000;x.translate(-3000,0)}const s=String(k);for(let q=0;q<(blur?2:1);q++)x.fillText(s,0,6);if(k==6||k==9)x.fillRect(-42,82,84,13);x.restore()}};
 x.fillStyle='#000';x.fillRect(0,0,1280,1024);x.globalCompositeOperation='lighter';d(0,'#f00');d(12,'#0f0');return c}
function init(){try{cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);for(const k of['R','O','K','C','T','M','S','H'])U[k]=gl.getUniformLocation(pr,k);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas());for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.SCISSOR_TEST);ok=true;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;buf={};CA.clear()});cv.addEventListener('webglcontextrestored',()=>{init()})}catch(e){console.warn('Dados 3D indisponíveis',e.message);ok=false}}
const KZ=.84;
// desenha uma leva: cada dado num quadro da folha
function sheet(L,s){if(s!=TS){TS=s;cv.width=s*GX;cv.height=s*GY}gl.clearColor(0,0,0,0);gl.uniform1f(U.K,KZ);gl.uniform2f(U.C,ST,CT);
 // C.x multiplica a altura na tela; C.y, a profundidade
 gl.uniform2f(U.C,CT,ST);L.forEach((d,i)=>{const x=i%GX*s,y=(GY-1-(i/GX|0))*s;gl.viewport(x,y,s,s);gl.scissor(x,y,s,s);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!d)return;let b=buf[d.t];const g=solid(d.t);if(!b){b=buf[d.t]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,g.D,gl.STATIC_DRAW)}gl.bindBuffer(gl.ARRAY_BUFFER,b);[['p',0],['n',12],['uv',24],['tu',36],['tv',48]].forEach(([k,o])=>{const l=gl.getAttribLocation(pr,k);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,60,o)}});
  gl.uniformMatrix3fv(U.R,false,d.m);gl.uniform1f(U.M,Math.min(5,d.q||0));gl.uniform1f(U.S,(d.s||0)*3.7+d.t);gl.drawArrays(gl.TRIANGLES,0,g.n)})}
const shadow=(x,X,Y,R,h)=>{const s=1+h*.35,a=Math.max(.12,.72-h*.3),g=x.createRadialGradient(0,0,R*.25,0,0,R*s);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.6,`rgba(0,0,0,${a*.55})`);g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(X+R*(.13+h*.3),Y+R*(.1+h*.18));x.scale(1,.86);x.fillStyle=g;x.beginPath();x.arc(0,0,R*s,0,7);x.fill();x.restore()};
const CA=new Map();
// imagem parada, usada em toda a interface (loja, cartas, exército e bandeja)
function art(c,t,q,k,sd=0){if(!ok)return false;k=k||t;q=Math.min(5,q||0);const id=[t,q,k,sd].join();let o=CA.get(id);if(!o){const yaw=((k*37+sd*53+t)%17-8)/8*.16,m=mat(rest(t,k,t==4?0:yaw)),s=256;sheet([{t,q,m,s:sd}],s);if(!ok)return false;o=document.createElement('canvas');o.width=o.height=s;const x=o.getContext('2d'),f=floor(t,m);shadow(x,s/2,s/2+(f*CT*KZ-.02)*s/2,s*.36,0);x.drawImage(cv,0,0,s,s,0,0,s,s);if(CA.size>240)CA.clear();CA.set(id,o)}
 c.width=c.height=256;c.getContext('2d').drawImage(o,0,0);c.classList.add('d3');return true}
/* ---- lançamento ----
   Simulação de corpos rígidos feita de uma vez, antes do primeiro quadro: gravidade, vértices contra a mesa (com atrito e
   repique), dado contra dado, dado contra a borda. A tela só reproduz a trajetória gravada, e o som usa a mesma lista de
   contatos: cada batida tem hora, velocidade e lugar. A face sorteada é posta por simetria do sólido (gira os números,
   não o movimento), então o resultado não altera nem denuncia a queda.
   Unidade: raio do dado. x para a direita, y para cima, z para quem olha. */
const DT=1/240,GR=62,MASS={4:.62,6:1,8:.8,10:.95,12:1.2,20:1.3};
const frame=(t,k,j)=>{const s=solid(t);if(t==4){const up=nor(s.V[k-1]),fs=s.F.filter(f=>f.on.includes(k-1)),f=fs[j%3],z=nor(sub(f.n,mul(up,dot(f.n,up))));return fromRows(cross(up,z),up,z)}
 const f=s.F.find(f=>f.k==k),n=t==6?4:t==12?5:t==10?1:3;let u=f.up;if(j%n){const q=qa(f.n,j%n/n*Math.PI*2);u=app(mat(q),u)}return fromRows(cross(u,f.n),f.n,mul(u,-1))},conj=q=>[-q[0],-q[1],-q[2],q[3]],FL={4:3,6:4,8:3,10:1,12:5,20:3};
// face virada para cima numa orientação qualquer (no d4, o vértice)
const topo=(t,m)=>{const s=solid(t);let b=-9,k=1;if(t==4)s.V.forEach((v,i)=>{const y=app(m,v)[1];if(y>b)b=y,k=i+1});else for(const f of s.F){const y=app(m,f.n)[1];if(y>b)b=y,k=f.k}return k};
// A: dados lançados {t,x,z (destino),p,v,q,w}; fx: dados parados no caminho; R: limites da bandeja {x0,x1,z0,z1}. ev recebe os contatos
function simula(A,fx,R,Tm,ev){const N=Math.ceil(Tm/DT),B=A.map((a,i)=>({i,t:a.t,p:[...a.p],v:[...a.v],q:[...a.q],w:[...a.w],h:solid(a.t).hull,r:Math.max(...solid(a.t).hull.map(v=>Math.hypot(...v))),ms:MASS[a.t],tr:[],on:0,last:-1,lv:0,still:0,rim:0})),I=.36;
 const hit=(n,b,k,v)=>{if(!ev||v<.9)return;const t=n*DT;if(t-b.last<.022&&v<b.lv*1.6)return;b.last=t;b.lv=v;ev.push({t,i:b.i,k,v,d:b.t,x:b.p[0]})};
 for(let n=0;n<N;n++){let live=false;
  for(const b of B){if(b.dorme){b.tr.push([b.p,b.q,0]);continue}live=true;b.v[1]-=GR*DT;for(let a=0;a<3;a++)b.p[a]+=b.v[a]*DT;const W=Math.hypot(...b.w);if(W>1e-5)b.q=nq(qm(qa(mul(b.w,1/W),W*DT),b.q));
   const m=mat(b.q);let pen=0,sl=0,tc=0,vmax=0;
   if(b.p[1]<b.r+.02)for(const h of b.h){const r=app(m,h),y=b.p[1]+r[1];if(y>.004)continue;pen=Math.min(pen,y);tc++;const u=add(b.v,cross(b.w,r)),vn=u[1];sl=Math.max(sl,Math.hypot(u[0],u[2]));if(vn>=0)continue;vmax=Math.max(vmax,-vn);
     const e=vn<-2.2?.36:0,rn=cross(r,[0,1,0]),kn=1/(1+dot(rn,rn)/I),jn=-(1+e)*vn*kn,tg=[u[0],0,u[2]],tl=Math.hypot(...tg);b.v[1]+=jn;b.w=add(b.w,mul(rn,jn/I));
     if(tl>1e-4){const d=mul(tg,-1/tl),rt=cross(r,d),jt=Math.min(.42*jn,tl/(1+dot(rt,rt)/I));b.v=add(b.v,mul(d,jt));b.w=add(b.w,mul(rt,jt/I))}}
   if(pen<0)b.p[1]-=pen*.6;if(vmax)hit(n,b,'mesa',vmax);
   if(tc){const f=1-DT*3;b.w=mul(b.w,f);b.v=[b.v[0]*f,b.v[1],b.v[2]*f]}
   // borda da bandeja: só segura quem já entrou
   for(const[a,lo,hi]of[[0,R.x0,R.x1],[2,R.z0,R.z1]])if(b.dentro||a==0&&b.p[0]>R.x0&&b.p[0]<R.x1){const c=b.p[a]<lo?lo:b.p[a]>hi?hi:null;if(c!==null&&(b.dentro||0)){const s=b.p[a]<lo?1:-1;b.p[a]=c;if(b.v[a]*s<0){hit(n,b,'borda',-b.v[a]*s);b.v[a]*=-.4}}}
   if(!b.dentro&&b.p[0]>R.x0&&b.p[0]<R.x1&&b.p[2]>R.z0&&b.p[2]<R.z1)b.dentro=1;
   const E=Math.hypot(...b.v)+Math.hypot(...b.w)*.6;b.still=E<.75&&tc?b.still+1:0;if(b.still>14)b.dorme=1;b.tr.push([[...b.p],b.q,tc&&sl>.8?Math.min(1,sl/14):0])}
  const bate=(b,p2,r2,c)=>{const d=sub(b.p,p2),L=Math.hypot(...d)||1,D=b.r*.78+r2;if(L>=D)return;const u=mul(d,1/L),vr=dot(sub(b.v,c?c.v:[0,0,0]),u),k=c?c.ms/(b.ms+c.ms):1;b.p=add(b.p,mul(u,(D-L)*k));if(c)c.p=add(c.p,mul(u,-(D-L)*(1-k)));if(vr<0){const j=-1.5*vr;b.v=add(b.v,mul(u,j*k));b.w=add(b.w,mul(cross(u,b.v),.25*k));b.dorme=0;b.still=0;if(c){c.v=add(c.v,mul(u,-j*(1-k)));c.dorme=0;c.still=0}hit(n,b,'dado',-vr)}};
  for(let i=0;i<B.length;i++){for(let j=i+1;j<B.length;j++)bate(B[i],B[j].p,B[j].r*.78,B[j]);for(const f of fx)bate(B[i],[f.x,.8,f.z],.8,null)}
  if(!live){break}}
 return B}
// L: [{t,q,k,sd,x,y,s,fixo}] com o centro e o tamanho do lugar final, em px da tela de rolagem. fixo = segurado, já está na mesa
// som: {hit(evento, atraso em s), slide(força, lado), fim()}. box: a bandeja em px
let run=0,ult=null;
function toss(c,L,W,H,done,som,box){const id=++run,D=Math.min(2,devicePixelRatio||1);c.width=W*D;c.height=H*D;const x=c.getContext('2d'),FX=L.filter(l=>l.fixo);L=L.filter(l=>!l.fixo);const sz=Math.max(...L.map(l=>l.s)),U0=sz/2*KZ,TP=Math.min(256,Math.ceil(sz*D/32)*32),wx=l=>l.x/U0,wz=l=>l.y/(U0*ST);
 const m0=L.map(l=>floor(l.t,mat(rest(l.t,l.k)))),R=box?{x0:box.l/U0+1,x1:box.r/U0-1,z0:box.t/(U0*ST)+.9,z1:box.b/(U0*ST)-.7}:{x0:-99,x1:W/U0+99,z0:-99,z1:99};
 // a mão fica do lado de cá da mesa, um pouco para a direita ou esquerda; cada dado sai dela para o seu lugar
 const side=Math.random()<.5?-1:1,mx=L.reduce((a,l)=>a+wx(l),0)/L.length,hx=Math.max(2,Math.min(W/U0-2,mx+side*Math.min(11,W/U0*.3))),hz=Math.max(H/(U0*ST)+1.5,Math.max(...L.map(wz))+7);
 const A=L.map((l,i)=>{const X=wx(l),Z=wz(l),p=[hx+(Math.random()-.5)*2.4+(i%3-1)*1.5,3.4+Math.random()*1.4+(i%2)*1.1,hz+(i/3|0)*1.6+Math.random()*.8],a={t:l.t,x:X,z:Z,p,q:nq([Math.random()-.5,Math.random()-.5,Math.random()-.5,Math.random()-.5])},dx=X-p[0],dz=Z-p[2],T=.92+Math.random()*.16;
  a.v=[dx/T,3+Math.random()*4,dz/T];const v=Math.hypot(dx,dz)/T;a.w=[dz/T*.8+(Math.random()-.5)*7,(Math.random()-.5)*9,-dx/T*.8+(Math.random()-.5)*7];if(v>60)a.v=mul(a.v,60/v);
  // acerta a mira: solta este dado sozinho e corrige pela distância que faltou
  for(let n=0;n<3;n++){const e=simula([a],[],{x0:-999,x1:999,z0:-999,z1:999},2.6,null)[0].p,rx=X-e[0],rz=Z-e[2];if(Math.hypot(rx,rz)<.5)break;const g=Math.max(.7,Math.hypot(e[0]-p[0],e[2]-p[2])/(Math.hypot(a.v[0],a.v[2])||1));a.v[0]+=rx/g*.85;a.v[2]+=rz/g*.85}return a});
 const ev=[],B=simula(A,FX.map(l=>({x:wx(l),z:wz(l)})),R,2.1,ev);let fimT=0;
 const J=L.map((l,i)=>{const b=B[i],e=b.tr[b.tr.length-1],me=mat(e[1]),up=topo(l.t,me),yaw=l.t==4?0:((l.k*37+l.sd*53+l.t)%17-8)/8*.16,Qf=rest(l.t,l.k,yaw);
  // escolhe, entre as posições equivalentes, a que deixa o número mais perto de ficar de pé
  let g=null,bd=-1;for(let j=0;j<FL[l.t];j++){const G=qm(conj(frame(l.t,up,j)),frame(l.t,l.k,0)),q=qm(e[1],G),d=Math.abs(q[0]*Qf[0]+q[1]*Qf[1]+q[2]*Qf[2]+q[3]*Qf[3]);if(d>bd)bd=d,g=G}
  // para quando dorme; depois a mão o leva ao lugar: escorrega se está perto, dá um saltinho se está longe
  let n=b.tr.length-1;while(n>1&&b.tr[n-1][0]===b.tr[n][0])n--;const t1=n*DT,far=Math.hypot(e[0][0]-wx(l),e[0][2]-wz(l)),d=.16+Math.min(.26,far*.05),hop=far>2.4?.9:0,t0=t1+.05;if(hop)ev.push({t:t0+d,i,k:'mesa',v:5,d:l.t,x:wx(l)});fimT=Math.max(fimT,t0+d);
  return{...l,U0,tr:b.tr,g,Qf,t0,d,far,hop,X:wx(l),Z:wz(l),f0:m0[i]}});
 ev.sort((a,b)=>a.t-b.t);ult={id,ev,n:L.length,fim:fimT,t0:performance.now(),px:W/U0};const t0=ult.t0,pan=X=>Math.max(-1,Math.min(1,X*U0/W*2-1));let ne=0;
 function f(){if(id!=run){som&&som.fim();return}const t=(performance.now()-t0)/1000,live=t<fimT;let sl=0,sp=0;
  // agenda no relógio do som o que acontece nos próximos 220 ms: a batida não depende da duração do quadro
  while(som&&ne<ev.length&&ev[ne].t<t+.22){const e=ev[ne++];if(e.t>t-.06)som.hit({...e,q:L[e.i].q,p:pan(e.x)},Math.max(0,e.t-t))}
  const S=J.map(j=>{let p,q;const n=t/DT;if(t<j.t0){const a=Math.min(j.tr.length-1,Math.floor(n)),b=Math.min(j.tr.length-1,a+1),k=Math.min(1,n-a);p=mix(j.tr[a][0],j.tr[b][0],k);q=sl2(j.tr[a][1],j.tr[b][1],k);if(j.tr[a][2]>sl)sl=j.tr[a][2],sp=p[0];q=qm(q,j.g)}
   else{const e=j.tr[j.tr.length-1],u=Math.min(1,(t-j.t0)/j.d),k=u*u*(3-2*u);p=[e[0][0]+(j.X-e[0][0])*k,e[0][1]+(j.f0-e[0][1])*k+Math.sin(u*Math.PI)*j.hop,e[0][2]+(j.Z-e[0][2])*k];q=sl2(qm(e[1],j.g),j.Qf,k);if(u<1&&!j.hop&&j.far>.12){const v=Math.min(.5,j.far*.22)*Math.sin(u*Math.PI);if(v>sl)sl=v,sp=p[0]}}
   const m=mat(q);return{t:j.t,q:j.q,s:j.sd,m,X:p[0]*U0,Y:p[2]*U0*ST,h:p[1]-j.f0,f0:j.f0,low:Math.max(0,p[1]-floor(j.t,m)),j}});
  som&&som.slide(live?sl:0,pan(sp));
  x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);S.sort((a,b)=>a.Y-b.Y);sheet(S,TP);if(!ok){som&&som.fim();done();return}
  for(const s of S)shadow(x,s.X,s.Y+(s.f0*CT*KZ-.02)*s.j.s/2,s.j.s*.36,s.low);S.forEach((s,i)=>{const z=s.j.s;x.drawImage(cv,i%GX*TP,(i/GX|0)*TP,TP,TP,s.X-z/2,s.Y-z/2-s.h*CT*U0,z,z)});
  if(live)requestAnimationFrame(f);else{som&&som.fim();done()}}
 f()}
const sl2=(a,b,t)=>sl(a,b,t);
init();window.Dice={get ok(){return ok},art,toss,stop(){run++},get last(){return ult}};
})();
