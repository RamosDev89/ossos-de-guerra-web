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
const SZ={4:1.24,6:1.12,8:1.08,10:1.06,12:1.02,20:1.05},BV={4:.055,6:.055,8:.06,10:.065,12:.075,20:.085},NS={4:.56,6:1.16,8:.78,10:.74,12:.9,20:.62},SOL={};
function solid(t){if(SOL[t])return SOL[t];const R=Math.max(...RAW[t].map(v=>Math.hypot(...v))),V=RAW[t].map(v=>mul(v,SZ[t]/R)),F=[];
 for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)for(let k=j+1;k<V.length;k++){let n=nor(cross(sub(V[j],V[i]),sub(V[k],V[i])));let d=dot(n,V[i]);if(d<0)n=mul(n,-1),d=-d;if(d<1e-4||V.some(v=>dot(n,v)>d+1e-4)||F.some(f=>dot(f.n,n)>.9999))continue;const on=V.map((v,a)=>a).filter(a=>dot(n,V[a])>d-1e-4),c=mul(on.reduce((s,a)=>add(s,V[a]),[0,0,0]),1/on.length),u=nor(sub(V[on[0]],c)),w=cross(n,u);on.sort((a,b)=>Math.atan2(dot(sub(V[a],c),w),dot(sub(V[a],c),u))-Math.atan2(dot(sub(V[b],c),w),dot(sub(V[b],c),u)));F.push({n,d,c,on})}
 // faces opostas somam N+1; no d4 o número pertence ao vértice
 if(t!=4){let k=1;const o=[...F].sort((a,b)=>a.n[1]*3+a.n[0]*1.7+a.n[2]-b.n[1]*3-b.n[0]*1.7-b.n[2]),hf=o.slice(0,t/2);hf.map((f,i)=>[(i*7)%(t/2),f]).sort((a,b)=>a[0]-b[0]).forEach(([,f],i)=>{const g=F.find(x=>dot(x.n,f.n)<-.999);const lo=i%2?t-i:i+1;f.k=lo;g.k=t+1-lo})}
 for(const f of F){let e=t==6?nor(sub(mix(V[f.on[0]],V[f.on[1]],.5),f.c)):t==10?nor(sub(V[f.on.find(a=>a<2)],f.c)):nor(sub(V[f.on[0]],f.c));f.up=e;f.rt=cross(e,f.n)}
 const D=[],b=BV[t],ins=(f,a)=>add(V[a],mul(sub(f.c,V[a]),b)),vt=(p,n,uv,f)=>D.push(...p,...n,...uv,...f.rt,...f.up),blank=[-9,-9,0];
 for(const f of F){const q=f.on.map(a=>ins(f,a)),n=q.length;if(t==4)for(let i=0;i<3;i++){const a=V[f.on[i]],up=nor(sub(a,f.c)),rt=cross(up,f.n),o=add(f.c,mul(sub(a,f.c),.50)),uv=p=>[dot(sub(p,o),rt)/NS[4]*1.1,dot(sub(p,o),up)/NS[4]*1.1,f.on[i]+1],g={rt,up},m1=mix(q[i],q[(i+1)%3],.5),m0=mix(q[i],q[(i+2)%3],.5);for(const T of[[f.c,q[i],m1],[f.c,m0,q[i]]])for(const p of T)vt(p,f.n,uv(p),g)}
  else{const s=t==10?mul(f.up,-.1):t==8||t==20?mul(f.up,-.02):[0,0,0],o=add(f.c,s),uv=p=>[dot(sub(p,o),f.rt)/NS[t],dot(sub(p,o),f.up)/NS[t],f.k];for(let i=0;i<n;i++)for(const p of[f.c,q[i],q[(i+1)%n]])vt(p,f.n,uv(p),f)}
  // chanfros: a normal interpolada entre as faces faz a aresta parecer gasta e redonda
  for(let i=0;i<n;i++){const a=f.on[i],c=f.on[(i+1)%n],g=F.find(x=>x!==f&&x.on.includes(a)&&x.on.includes(c));if(F.indexOf(g)<F.indexOf(f))continue;const A=ins(f,a),B=ins(f,c),C=ins(g,c),E=ins(g,a);for(const[p,m]of[[B,f],[A,f],[C,g],[C,g],[A,f],[E,g]])vt(p,m.n,[-9,m==f?0:1,0],f)}}
 V.forEach((v,a)=>{const fs=F.filter(f=>f.on.includes(a)),ax=nor(v),u=nor(sub(fs[0].n,mul(ax,dot(fs[0].n,ax)))),w=cross(ax,u);fs.sort((x,y)=>Math.atan2(dot(x.n,w),dot(x.n,u))-Math.atan2(dot(y.n,w),dot(y.n,u)));const c=mul(fs.reduce((s,f)=>add(s,ins(f,a)),[0,0,0]),1/fs.length),c2=add(c,mul(ax,.02));fs.forEach((f,i)=>{const g=fs[(i+1)%fs.length];vt(c2,ax,[-9,.5,0],f);vt(ins(f,a),f.n,[-9,.12,0],f);vt(ins(g,a),g.n,[-9,.12,0],g)})});
 return SOL[t]={V,F,D:new Float32Array(D),n:D.length/15,hull:V.map(v=>mul(v,1-b*.55))}}
window.DG={...V3,nor,mix,qm,qa,nq,sl,mat,app,solid};
// orientação final: a face sorteada para cima, com o número de pé para quem olha
function rest(t,k,yaw=0){const s=solid(t);let q;if(t==4){const up=nor(s.V[k-1]),f=s.F.find(f=>f.on.includes(k-1)),z=nor(sub(f.n,mul(up,dot(f.n,up))));q=fromRows(cross(up,z),up,z)}else{const f=s.F.find(f=>f.k==k);q=fromRows(f.rt,f.n,mul(f.up,-1))}return yaw?qm(qa([0,1,0],yaw),q):q}
const floor=(t,m)=>{let y=9;for(const v of solid(t).hull)y=Math.min(y,m[1]*v[0]+m[4]*v[1]+m[7]*v[2]);return-y};

/* ---- WebGL ---- */
const TL=Math.PI*.335,CT=Math.cos(TL),ST=Math.sin(TL); // inclinação da câmera
let gl,cv,pr,U={},buf={},ok=false,TS=0,GX=4,GY=2;
const VS=`attribute vec3 p,n,uv,tu,tv;uniform mat3 R;uniform float K,E;varying vec3 vP,vN,vU,vA,vB,vW;uniform vec2 C;void main(){vP=p;vN=n;vU=uv;vA=tu;vB=tv;vec3 w=R*(p*(1.0+E));vW=w;vec3 c=vec3(w.x,w.y*C.x-w.z*C.y,w.y*C.y+w.z*C.x);float s=1.0/(1.0-c.z*.09);gl_Position=vec4(c.xy*s*K,-c.z*.3,1.0);}`;
const FS=`precision highp float;varying vec3 vP,vN,vU,vA,vB,vW;uniform mat3 R;uniform vec2 C;uniform sampler2D T;uniform float M,S,H,I,X;uniform vec3 c0,c1,c2,c3,ct,co,cf,cr,cl;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*9.)*.08;}
vec2 num(vec2 u,float k){if(abs(u.x)>.49||abs(u.y)>.49||k<.5)return vec2(0.);float c=k<1.5?I:k-1.;vec2 g=vec2(mod(c,8.),floor(c/8.));return texture2D(T,(g+vec2(u.x+.5,.5-u.y))/vec2(8.,4.)).rg;}
vec3 ton(float k){k=clamp(k,0.,1.);return k<.34?mix(c0,c1,k/.34):k<.74?mix(c1,c2,(k-.34)/.4):mix(c2,c3,(k-.74)/.26);}
// traço ilustrado: um tom por face, tinta lisa, sulco escuro na aresta e filete claro do lado de dentro
void main(){if(X>.5){gl_FragColor=vec4(co,1.);return;}vec3 q=vP+S,N=normalize(R*normalize(vN)),V=vec3(N.x,N.y*C.x-N.z*C.y,N.y*C.y+N.z*C.x);
 vec3 w=vec3(vW.x,vW.y*C.x-vW.z*C.y,vW.y*C.y+vW.z*C.x);float l=clamp(dot(V,normalize(vec3(-.30,.62,.725)))*.8+.13,0.,1.),fr=smoothstep(.70,.86,V.z),L=mix(l,max(l,.80),fr);if(H>.5)L=max(l,.56+.36*smoothstep(.3,.9,V.z));
 L+=w.y*.07-w.x*.03;float A=fb(q*2.4),B=ns(q*vec3(2.,5.,2.)+A*1.6),gr=(A-.5)*.55+(B-.5)*.35;float vd=M>2.5&&M<4.5?1.:0.;L+=gr*mix(.42,.22,vd);
 vec3 c=ton(L);c*=1.-.05*smoothstep(.62,.85,ns(q*vec3(30.,7.,12.)))*(1.-vd);
 if(vd>.5){float d=w.x+w.y;float s=smoothstep(.0,.02,d+.42)*smoothstep(.02,.0,d+.16)+smoothstep(.0,.02,d-.16)*smoothstep(.02,.0,d-.27);c+=vec3(1.)*s*(.045+.12*l);}
 if(M>4.5){float v=smoothstep(.011,.002,abs(fb(q*.9+3.)-.47));c=mix(c,cr,v*.7);}
 if(vU.z>.5){vec2 t=num(vU.xy,vU.z);float a=smoothstep(.42,.58,t.r);if(cl.r>0.){c+=cl*t.g*1.1*(1.-t.g*.2);c=mix(c,ct,a);}else{float h=smoothstep(.42,.58,num(vU.xy+vec2(-.012,.016),vU.z).r);c=mix(c,cf,h*(1.-a)*.35);c=mix(c,ct,a*.95);}}
 else{float e=abs(vU.y-.5)*2.;vec3 b=mix(co,c,.25);c=mix(b,mix(c,mix(cr,cf,fr),(.30+.45*l)*(1.-fr)+.92*fr),smoothstep(.34,.66,e));}
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
// 32 casas de 256: 1 a 20 e, da 21ª em diante, o ícone de cada tropa (vai no lugar do 1). Verde: a mesma forma borrada
const ICN=[4,6,8,10,12,20];
function atlas(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d'),n=document.createElement('canvas');n.width=n.height=256;const y=n.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,2048,1024);x.globalCompositeOperation='lighter';
 for(let k=0;k<26;k++){const X=k%8*256,Y=(k/8|0)*256;for(const[col,bl]of[['#f00',0],['#0f0',13]]){y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,256,256);y.save();if(bl){y.shadowColor=col;y.shadowBlur=bl;y.shadowOffsetX=600;y.translate(-600,0)}y.translate(128,128);y.fillStyle=y.strokeStyle=col;for(let z=0;z<(bl?2:1);z++){if(k<20){const s=k>8?172:196;y.font=`700 ${s}px Roboto,Arial,sans-serif`;y.textAlign='center';y.textBaseline='alphabetic';y.fillText(k+1,0,s*.355);if(k==5||k==8)y.fillRect(-40,s*.355+16,80,13)}else if(window.Dado2){const I=Dado2.IC[ICN[k-20]];y.save();y.scale(2,2);y.translate(-50,-50);y.fill(new Path2D(I.p),'evenodd');y.lineCap='round';for(const[w,d]of I.l||[]){y.lineWidth=w;y.stroke(new Path2D(d))}y.restore()}}y.restore();x.drawImage(n,X,Y)}}return c}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function tex(){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas());gl.generateMipmap(gl.TEXTURE_2D)}
function init(){try{cv=document.createElement('canvas');gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);for(const k of['R','O','K','C','T','M','S','H','I','X','E','c0','c1','c2','c3','ct','co','cf','cr','cl'])U[k]=gl.getUniformLocation(pr,k);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());tex();for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.SCISSOR_TEST);ok=true;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;buf={};CA.clear()});cv.addEventListener('webglcontextrestored',()=>{init()})}catch(e){console.warn('Dados 3D indisponíveis',e.message);ok=false}}
const KZ=.84;
// desenha uma leva: cada dado num quadro da folha
function sheet(L,s){if(s!=TS){TS=s;cv.width=s*GX;cv.height=s*GY}gl.clearColor(0,0,0,0);gl.uniform1f(U.K,KZ);gl.uniform2f(U.C,ST,CT);
 // C.x multiplica a altura na tela; C.y, a profundidade
 gl.uniform2f(U.C,CT,ST);L.forEach((d,i)=>{const x=i%GX*s,y=(GY-1-(i/GX|0))*s;gl.viewport(x,y,s,s);gl.scissor(x,y,s,s);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(!d)return;let b=buf[d.t];const g=solid(d.t);if(!b){b=buf[d.t]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,g.D,gl.STATIC_DRAW)}gl.bindBuffer(gl.ARRAY_BUFFER,b);[['p',0],['n',12],['uv',24],['tu',36],['tv',48]].forEach(([k,o])=>{const l=gl.getAttribLocation(pr,k);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,60,o)}});
  const mt=Dado2.MT[Dado2.MAT[Math.min(5,d.q||0)]];mt.c.forEach((c,i)=>gl.uniform3fv(U['c'+i],rgb(c)));for(const[k,v]of[['ct',mt.t],['co',mt.o],['cf',mt.f],['cr',mt.v||mt.r],['cl',mt.lit||'#000000']])gl.uniform3fv(U[k],rgb(v));gl.uniformMatrix3fv(U.R,false,d.m);gl.uniform1f(U.M,Math.min(5,d.q||0));gl.uniform1f(U.S,(d.s||0)*3.7+d.t);gl.uniform1f(U.H,d.t==4?1:0);gl.uniform1f(U.I,20+ICN.indexOf(d.t));
  gl.uniform1f(U.X,1);gl.uniform1f(U.E,5/s);gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,g.n);gl.enable(gl.DEPTH_TEST);gl.uniform1f(U.X,0);gl.uniform1f(U.E,0);gl.drawArrays(gl.TRIANGLES,0,g.n)})}
const shadow=(x,X,Y,R,h)=>{const s=1+h*.35,a=Math.max(.12,.72-h*.3),g=x.createRadialGradient(0,0,R*.25,0,0,R*s);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.6,`rgba(0,0,0,${a*.55})`);g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.translate(X+R*(.13+h*.3),Y+R*(.1+h*.18));x.scale(1,.86);x.fillStyle=g;x.beginPath();x.arc(0,0,R*s,0,7);x.fill();x.restore()};
const CA=new Map();
// k: número que saiu (bandeja: vista de cima, igual ao fim da rolagem). Sem k: retrato de frente, com o ícone da tropa
function art(c,t,q,k,sd=0){if(!ok)return false;q=Math.min(5,q||0);const id=[t,q,k||0,sd].join();let o=CA.get(id);if(!o){const s=256;o=document.createElement('canvas');o.width=o.height=s;const x=o.getContext('2d');
  if(k){const yaw=((k*37+sd*53+t)%17-8)/8*.16,m=mat(rest(t,k,t==4?0:yaw)),f=floor(t,m);sheet([{t,q,m,s:sd}],s);if(!ok)return false;shadow(x,s/2,s/2+(f*CT*KZ-.02)*s/2,s*.36,0);x.drawImage(cv,0,0,s,s,0,0,s,s)}
  else{const d=Dado2.dado(320,t,Dado2.MAT[q],{k:0}),e=t==4?278:286;x.drawImage(d,(320-e)/2,(320-e)/2,e,e,0,0,s,s)}
  if(CA.size>240)CA.clear();CA.set(id,o)}
 c.width=c.height=256;c.getContext('2d').drawImage(o,0,0);c.classList.add('d3');return true}
/* ---- lançamento (reserva) ----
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
/* ---- lançamento com a forma real de cada dado (Rapier, em fisica.js) ----
   Mesma entrada e mesma saída de simula(). Solta alguns arremessos e fica com o melhor: dados assentados, dentro da bandeja,
   com batidas entre eles e parando perto do lugar de cada um. */
function real(A,fx,Rr,box,U0){const RP=window.Rapier,W0=performance.now();let best=null;const LG=Rr.x1-Rr.x0,ZM=(Rr.z0+Rr.z1)/2,DZ=Math.max(0,(Rr.z1-Rr.z0)/2);
 const lanca=n=>{const w=new RP.World({x:0,y:-GR,z:0}),ev=new RP.EventQueue(true),H=new Map,Q=RP.ColliderDesc,add0=(d,k)=>{H.set(w.createCollider(d).handle,k)};w.timestep=DT;w.integrationParameters.numSolverIterations=8;
  try{add0(Q.cuboid(400,1,400).setTranslation(0,-1,0).setFriction(.55).setRestitution(.3),'mesa');
  if(box){const x0=Rr.x0-1,x1=Rr.x1+1,z0=Rr.z0-.75,z1=Rr.z1+.6,mx=(x0+x1)/2,mz=(z0+z1)/2;for(const[x,y,z,a,b,c]of[[x0-1,16,mz,1,18,60],[x1+1,16,mz,1,18,60],[mx,16,z0-1,200,18,1],[mx,16,z1+1,200,18,1]])add0(Q.cuboid(a,b,c).setTranslation(x,y,z).setFriction(.3).setRestitution(.45),'borda')}
  for(const f of fx){const m=rest(f.t,f.k),y=floor(f.t,mat(m));add0(Q.convexHull(new Float32Array(solid(f.t).V.flat())).setTranslation(f.x,y,f.z).setRotation({x:m[0],y:m[1],z:m[2],w:m[3]}).setFriction(.4).setRestitution(.4),'dado')}
  // a mão solta os dados por uma das pontas da bandeja, em cacho; quem tem o lugar mais longe sai na frente. A parede da entrada só fecha depois que todos passam
  const lad=Math.random()<.5?1:-1,xe=lad>0?Rr.x0-1:Rr.x1+1,ord=A.map((a,i)=>i).sort((a,b)=>lad*(A[b].x-A[a].x)),porta=box?[...H].find(([h,k])=>k=='borda'&&(lad>0?w.getCollider(h).translation().x<Rr.x0:w.getCollider(h).translation().x>Rr.x1)):null;if(porta)w.getCollider(porta[0]).setEnabled(false);let fechou=!porta;
  if(box)ord.forEach((i,o)=>{const a=A[i],d=Math.abs(a.x-xe),fz=DZ>1.1?(o%2?1:-1)*(DZ*.25+Math.random()*DZ*.5):0;a.p=[xe-lad*(1.5+(o>>1)*2.3+Math.random()*.5),2.2+Math.random()*1.6+(DZ>1.1?0:(o%2)*2.3),ZM+fz];const v=11+Math.min(24,d*(1.05+Math.random()*.5));a.v=[lad*v,1.5+Math.random()*4,(a.z-a.p[2])*.7+(Math.random()-.5)*7];a.w=[(Math.random()-.5)*14,(Math.random()-.5)*12,-lad*v*(.5+Math.random()*.5)]});
  const j=()=>n&&!box?(Math.random()-.5):0,B=A.map((a,i)=>{const b=w.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(a.p[0]+j(),a.p[1]+j()*.6,a.p[2]+Math.abs(j())).setRotation({x:a.q[0],y:a.q[1],z:a.q[2],w:a.q[3]}).setLinvel(a.v[0]*(1+j()*.25),a.v[1]*.6,a.v[2]*(1+j()*.2)).setAngvel({x:a.w[0]+j()*8,y:a.w[1]+j()*8,z:a.w[2]+j()*8}).setCcdEnabled(true).setAngularDamping(.5).setLinearDamping(.12)),c=w.createCollider(Q.convexHull(new Float32Array(solid(a.t).V.flat())).setFriction(.42).setRestitution(.36).setMass(MASS[a.t]).setActiveEvents(RP.ActiveEvents.COLLISION_EVENTS),b);H.set(c.handle,i);return b});
  const T=A.map(()=>[]),E=[],lt={};let q0=0,t=0;
  for(let k=0;k<2.8/DT;k++){if(!fechou)B.forEach((b,i)=>{const l=b.linvel();if(lad*(b.translation().x-xe)<1.3&&lad*l.x<7&&k>40)b.setLinvel({x:lad*9,y:l.y,z:l.z},true)});if(!fechou&&B.every(b=>lad*(b.translation().x-xe)>1.15)){w.getCollider(porta[0]).setEnabled(true);fechou=true}const v=B.map(b=>b.linvel()),av=B.map(b=>b.angvel());w.step(ev);t=k*DT;
   ev.drainCollisionEvents((a,b,on)=>{if(!on)return;let i=H.get(a),o=H.get(b);if(typeof i!='number')[i,o]=[o,i];if(typeof i!='number')return;const vi=v[i],vo=typeof o=='number'?v[o]:{x:0,y:0,z:0},f=Math.hypot(vi.x-vo.x,vi.y-vo.y,vi.z-vo.z)*(o=='mesa'?.75:1)+(o=='mesa'?Math.hypot(av[i].x,av[i].z)*.12:0),K=i+'/'+o,p=B[i].translation();if(f<.9||t-(lt[K]||-1)<.03)return;lt[K]=t;E.push({t,i,k:typeof o=='number'?'dado':o,v:f,d:A[i].t,x:p.x,o})});
   let mv=0;B.forEach((b,i)=>{const p=b.translation(),r=b.rotation(),l=b.linvel(),a=b.angvel(),g=Math.hypot(l.x,l.z);mv=Math.max(mv,Math.hypot(l.x,l.y,l.z)+Math.hypot(a.x,a.y,a.z)*.6);T[i].push([[p.x,p.y,p.z],[r.x,r.y,r.z,r.w],p.y<1.15&&Math.abs(l.y)<1.5&&g>2&&Math.abs(Math.hypot(a.x,a.z)-g)>g*.45?Math.min(1,g/22):0])});
   q0=mv<.16?q0+1:0;if(q0>10)break}
  // corta o fim parado de cada dado
  let nota=0,pr=new Set;const z=A.map((a,i)=>{const L=T[i],e=L[L.length-1];let n=L.length-1;while(n>2&&Math.hypot(...sub(L[n-1][0],e[0]))<.012&&Math.abs(L[n-1][1][0]*e[1][0]+L[n-1][1][1]*e[1][1]+L[n-1][1][2]*e[1][2]+L[n-1][1][3]*e[1][3])>.99995)n--;const m=mat(e[1]),s=solid(a.t);let u=-1;if(a.t==4)for(const v of s.V)u=Math.max(u,app(m,nor(v))[1]);else for(const f of s.F)u=Math.max(u,app(m,f.n)[1]);if(u<.998||e[0][1]>1.35)nota-=6;if(box&&(e[0][0]<Rr.x0-.4||e[0][0]>Rr.x1+.4||e[0][2]<Rr.z0-.4||e[0][2]>Rr.z1+.6))nota-=30;nota-=Math.hypot(e[0][0]-a.x,e[0][2]-a.z)*.4;return{t:a.t,p:[...a.p],tr:L.slice(0,n+1)}});
  for(const e of E)if(e.k=='dado'&&e.t>.3){pr.add([e.i,e.o].sort()+'');nota+=.25}nota+=pr.size*1.5-Math.max(0,t-2)*4;if(!best||nota>best.nota)best={nota,B:z,E}}
  finally{ev.free();w.free()}};
 let n=0;do lanca(n++);while(n<24&&performance.now()-W0<(n<4?170:110));return best}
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
  for(let n=0;n<(window.Rapier&&box?0:3);n++){const e=simula([a],[],{x0:-999,x1:999,z0:-999,z1:999},2.6,null)[0].p,rx=X-e[0],rz=Z-e[2];if(Math.hypot(rx,rz)<.5)break;const g=Math.max(.7,Math.hypot(e[0]-p[0],e[2]-p[2])/(Math.hypot(a.v[0],a.v[2])||1));a.v[0]+=rx/g*.85;a.v[2]+=rz/g*.85}return a});
 let ev=[],B=null;if(window.Rapier)try{const r=real(A,FX.map(l=>({t:l.t,k:l.k,x:wx(l),z:wz(l)})),R,box,U0);B=r.B;ev=r.E}catch(e){console.warn('Física simples',e&&e.message);B=null;ev=[]}if(!B)B=simula(A,FX.map(l=>({x:wx(l),z:wz(l)})),R,2.1,ev);let fimT=0;
 const J=L.map((l,i)=>{const b=B[i],e=b.tr[b.tr.length-1],me=mat(e[1]),up=topo(l.t,me),yaw=l.t==4?0:((l.k*37+l.sd*53+l.t)%17-8)/8*.16,Qf=rest(l.t,l.k,yaw);
  // escolhe, entre as posições equivalentes, a que deixa o número mais perto de ficar de pé
  let g=null,bd=-1;for(let j=0;j<FL[l.t];j++){const G=qm(conj(frame(l.t,up,j)),frame(l.t,l.k,0)),q=qm(e[1],G),d=Math.abs(q[0]*Qf[0]+q[1]*Qf[1]+q[2]*Qf[2]+q[3]*Qf[3]);if(d>bd)bd=d,g=G}
  // para quando dorme; depois a mão o leva ao lugar: escorrega se está perto, dá um saltinho se está longe
  let n=b.tr.length-1;while(n>1&&b.tr[n-1][0]===b.tr[n][0])n--;const t1=n*DT+.12,far=Math.hypot(e[0][0]-wx(l),e[0][2]-wz(l)),d=.2+Math.min(.34,far*.05),hop=far>2.4?Math.min(2.2,.7+far*.12):0,t0=t1+.05;if(hop)ev.push({t:t0+d,i,k:'mesa',v:5,d:l.t,x:wx(l)});fimT=Math.max(fimT,t0+d);
  return{...l,U0,tr:b.tr,g,Qf,t0,d,far,hop,X:wx(l),Z:wz(l),f0:m0[i]}});
 ev.sort((a,b)=>a.t-b.t);ult={id,ev,n:L.length,longe:+Math.max(...J.map(j=>j.far)).toFixed(1),fora:J.filter(j=>{const p=j.tr[j.tr.length-1][0];return p[2]>R.z1+1||p[2]<R.z0-1||p[0]<R.x0-1||p[0]>R.x1+1}).length,fim:fimT,t0:performance.now(),px:W/U0};const t0=ult.t0,pan=X=>Math.max(-1,Math.min(1,X*U0/W*2-1));let ne=0;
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
window.Dado2?init():0;
// letra dos números: quando chega, refaz a folha e as figuras já guardadas
if(document.fonts&&document.fonts.load)document.fonts.load('700 100px Roboto').then(()=>{if(!ok)return;tex();CA.clear();if(window.Dice.pronto)Dice.pronto()}).catch(()=>{});
window.Dice={init,get ok(){return ok},art,toss,stop(){run++},get last(){return ult}};
})();
