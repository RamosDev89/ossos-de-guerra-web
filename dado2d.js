// Dados ilustrados: faces claras em cima, sombra quente embaixo, ícone da tropa no lugar do 1. Usado nas figuras paradas
// (loja, cartas, exército). A bandeja e a rolagem usam o mesmo traço em WebGL (dice.js).
//   Dado2.dado(tam, lados, material, {ic, gl, k, raio, vista}) | Dado2.pedra(tam, material, {rn|ic}, {...}) -> canvas
(function(){
const{sub,add,mul,dot,cross,nor,solid}=window.DG;
const IC={
 12:{p:'M19 0 Q30 7 36 18 Q50 13 64 18 Q70 7 81 0 Q88 14 87 29 L91 42 L88 43 L95 53 L90 53 L95 64 L88 62 L88 71 L80 67 L78 74 L72 71 Q64 78 62 87 Q61 97 56 99 L44 99 Q39 97 38 87 Q36 78 28 71 L22 74 L20 67 L12 71 L12 62 L5 64 L10 53 L5 53 L12 43 L9 42 L13 29 Q12 14 19 0 Z M22 9 Q19 18 21 27 Q24 23 31 21 Q28 14 22 9 Z M78 9 Q72 14 69 21 Q76 23 79 27 Q81 18 78 9 Z M26 44 Q36 45 43 55 Q32 58 26 44 Z M74 44 Q64 45 57 55 Q68 58 74 44 Z M43 88 Q50 85 57 88 Q55 94 50 94 Q45 94 43 88 Z'},
 4:{p:'M28 96 Q31 76 45 62 Q35 65 29 72 Q22 75 16 67 L11 57 Q10 51 15 46 Q25 33 32 22 Q36 14 46 11 L47 0 L57 9 Q60 9 63 11 L66 6 L70 15 L76 13 L77 23 L84 24 L82 34 L90 38 L86 47 L93 54 L88 62 L94 71 L88 78 L91 96 Z M35 33 Q41 27 47 30 Q44 37 36 37 Z M15 56 Q18 53 21 56 Q19 60 16 60 Z M62 25 Q76 48 74 86 L79 86 Q81 47 66 22 Z'},
 6:{p:'M4 2 L20 6 L75 63 L66 72 L9 17 Z M96 2 L80 6 L53 34 L62 43 L91 17 Z M45 42 L25 63 L34 72 L54 51 Z M60 80 L82 58 L88 64 L81 71 L97 87 L88 96 L72 80 L66 86 Z M40 80 L18 58 L12 64 L19 71 L3 87 L12 96 L28 80 L34 86 Z'},
 8:{p:'M78 5 L97 3 L95 22 L89 16 L23 82 L25 90 L14 100 L11 89 L0 86 L10 75 L18 77 L84 11 Z',l:[[8,'M24 9 Q31 5 36 13 Q70 27 87 64 Q95 69 91 76'],[3,'M24 9 L91 76']]},
 10:{p:'M50 0 L62 22 L55 33 L55 100 L45 100 L45 33 L38 22 Z M15 9 L33 25 L31 37 L45 58 L45 74 L24 42 L12 35 Z M85 9 L67 25 L69 37 L55 58 L55 74 L76 42 L88 35 Z M45 80 L32 96 L40 100 L45 94 Z M55 80 L68 96 L60 100 L55 94 Z'},
 20:{p:'M45 46 L55 46 L54.5 100 L45.5 100 Z M20 6 L27 0 L31 8 L31 29 Q32 38 44 39 L45.5 39 L45.5 8 L50 -2 L54.5 8 L54.5 39 L56 39 Q68 38 69 29 L69 8 L73 0 L80 6 L79 32 Q77 47 58 48 L42 48 Q23 47 21 32 Z'},
 bigorna:{p:'M6 51 L30 52 L30 48 L96 48 Q93 60 74 63 Q66 67 68 76 Q72 84 82 87 L82 95 L62 95 Q55 89 48 95 L28 95 L28 87 Q39 84 41 76 Q41 67 32 63 Q12 61 6 51 Z M53 4 L68 -3 Q74 6 79 22 L62 29 Q55 24 53 4 Z M52 13 L56 22 L13 42 L8 35 Z M72 44 L82 28 L79 40 L95 33 L82 45 Z M86 26 L97 20 L89 29 Z'},
 coroa:{p:'M8 26 L30 46 L50 12 L70 46 L92 26 L82 74 L18 74 Z M18 80 L82 80 L82 90 L18 90 Z M50 54 L57 62 L50 70 L43 62 Z'},
 estandarte:{p:'M16 0 L25 0 L25 100 L16 100 Z M28 7 L90 7 L81 21 L94 37 L74 42 L85 56 L63 55 L59 68 L47 57 L28 66 Z M52 17 Q63 17 63 28 Q63 34 59 36 L59 42 L45 42 L45 36 Q41 34 41 28 Q41 17 52 17 Z M47 27 L50 31 L46 32 Z M57 27 L58 32 L54 31 Z'}
};
// runas em haste, da família da runa da imagem
const RN={fortuna:['M0 -50 V50','M-29 -42 V-12 L0 16 L29 -12 V-42 L0 -14 Z','M-30 42 L0 14 L30 42'],comando:['M0 -50 V50','M-28 -20 L0 -48 L28 -20','M-28 12 L0 -16 L28 12'],gemea:['M-20 -48 V48','M20 -48 V48','M-20 -28 L20 8','M20 -28 L-20 8'],fartura:['M0 -50 V50','M0 -34 L28 -6 L0 22 L-28 -6 Z','M-22 50 L0 28 L22 50'],sangue:['M0 -50 V-8','M0 -50 L-28 12 L0 46 L28 12 Z','M-14 14 H14'],lamina:['M0 -50 V50','M0 -50 L18 -28','M0 -50 L-18 -28','M-26 18 H26','M-14 34 H14'],brasao:['M0 -50 V50','M-28 -44 V4 L0 34 L28 4 V-44','M-28 -20 H28'],ego:['M0 -50 V50','M-26 -48 L0 -22 L26 -48','M0 4 L26 -22','M0 4 L-26 -22'],eco:['M0 -50 V50','M-16 -30 V30','M16 -30 V30','M-32 -12 V12','M32 -12 V12'],martir:['M0 -50 V50','M-28 -22 H28','M-28 46 L0 14 L28 46']};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),cm=(a,b,t)=>'rgb('+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*t))+')';
// tons: escuro -> claro
const MT={
 osso:{c:['#5c4632','#8c755d','#d0bc99','#f5e9cc'],t:'#402c1c',o:'#54371d',f:'#fff7dd',r:'#e9dcc0'},
 aco:{c:['#363d46','#66717c','#aeb9c2','#e6edf1'],t:'#1f262e',o:'#1d242c',f:'#ffffff',r:'#dfe8ee'},
 ouro:{c:['#64390d','#a06a1f','#e0ab47','#ffe496'],t:'#4a2506',o:'#4a2708',f:'#fff8cd',r:'#ffeaa6'},
 obsidiana:{c:['#0c0910','#1e1926','#3a3346','#5d546e'],t:'#ffcf74',o:'#08060b',f:'#b7a4d4',r:'#8d7ba8',lit:'#ff9d2e'},
 rubi:{c:['#3a0207','#7a0c15','#c4212c','#f0605a'],t:'#ffe9c4',o:'#2a0105',f:'#ffd0c0',r:'#ff9d90',lit:'#ff7a50'},
 marmore:{c:['#7d7b83','#a9a7ad','#dddbde','#ffffff'],t:'#a86f18',o:'#58565e',f:'#ffffff',r:'#ffffff',v:'#c98a2c'},
 bronze:{c:['#2b1b14','#573b2c','#83604a','#b08c70'],t:'#f2deba',o:'#1d110b',f:'#cfa888',r:'#cfa888'},
 forja:{c:['#1d100b','#34241d','#4c4644','#7a777a'],t:'#ffd99a',o:'#2b1007',f:'#ffc27c',r:'#c98254',lit:'#ff7a18',brasa:1},
 cristal:{c:['#24414c','#3d6470','#6fa3a8','#b4e6e2'],t:'#b4f5ff',o:'#0f343b',f:'#8ff3e9',r:'#8ff3e9',lit:'#2fe0ea',vidro:1},
 roxo:{c:['#27183d','#48307080'.slice(0,7),'#8562b4','#d0b2f0'],t:'#fff0c4',o:'#1b0d30',f:'#dcbcff',r:'#dcbcff',lit:'#c77dff',vidro:1}
};
const V3L=nor([-.30,.62,.725]),ton=(m,k)=>{k=Math.max(0,Math.min(1,k));const p=[0,.34,.74,1];for(let i=0;i<3;i++)if(k<=p[i+1])return cm(m.c[i],m.c[i+1],(k-p[i])/(p[i+1]-p[i]));return m.c[3]};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647,mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const GR=(()=>{const c=mk(512),x=c.getContext('2d'),r=rnd(77);x.fillStyle='#808080';x.fillRect(0,0,512,512);for(let i=0;i<520;i++){const s=8+r()*60,g=x.createRadialGradient(0,0,0,0,0,s),v=r()<.5?0:255;g.addColorStop(0,`rgba(${v},${v},${v},.11)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.save();x.translate(r()*512,r()*512);x.rotate(r()*7);x.scale(1,.3+r()*.6);x.fillStyle=g;x.fillRect(-s,-s,s*2,s*2);x.restore()}
 for(let i=0;i<110;i++){const v=r()<.7?0:255;x.strokeStyle=`rgba(${v},${v},${v},${.05+r()*.16})`;x.lineWidth=.6+r()*1.2;const a=r()*512,b=r()*512,t=r()*7,l=6+r()*30;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(t)*l*.5+r()*6,b+Math.sin(t)*l*.5+r()*6,a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke()}return c})();
const poly=(x,P)=>{x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()},mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const grao=(x,P,S,k,g)=>{x.save();poly(x,P);x.clip();x.globalCompositeOperation='overlay';x.globalAlpha=k;x.translate(P[0][0],P[0][1]);x.rotate(g);x.drawImage(GR,-S,-S,S*2,S*2);x.restore()};
function sinal(x,m,o,s,pr){const q=f=>{x.save();f();x.restore()},put=st=>{x.fillStyle=x.strokeStyle=st;if(o.ic){x.save();x.scale(s/100,s/100);x.translate(-50,-50);const I=IC[o.ic];x.fill(new Path2D(I.p),'evenodd');x.lineCap='round';for(const[w,d]of I.l||[]){x.lineWidth=w;x.stroke(new Path2D(d))}x.restore()}else if(o.rn){x.save();x.scale(s/100,s/100);x.lineWidth=6.6;x.lineCap='round';x.lineJoin='round';for(const d of RN[o.rn])x.stroke(new Path2D(d));x.restore()}else{x.font=`700 ${s}px Roboto`;x.textAlign='center';x.textBaseline='alphabetic';x.fillText(o.n,0,s*.355);if(o.n==6||o.n==9)x.fillRect(-s*.2,s*.44,s*.4,s*.07)}},d=s*.022;
 if(m.lit&&(pr||!m.brasa)){q(()=>{x.globalAlpha=.75;x.translate(d,d);put(m.o)});q(()=>{x.shadowColor=m.lit;x.shadowBlur=s*(m.brasa?.10:.24)*(o.k||1);put(m.lit);if(!m.brasa)put(m.lit)});const g=x.createLinearGradient(0,-s*.5,0,s*.5);g.addColorStop(0,m.brasa?'#fff3cd':m.t);g.addColorStop(1,m.brasa?'#f6bf74':m.t);put(g)}
 else if(m.brasa){q(()=>{x.globalAlpha=.9;put('#d3ab8a')})}
 else{q(()=>{x.globalAlpha=.32;x.translate(d,d*1.2);put(m.f)});q(()=>{x.globalAlpha=.94;put(m.t)})}}
const VISTA={4:[.2,-.36],6:[.42,-.60],8:[-.235,0],10:[.06,0],12:[0,0],20:[0,0]},ESC={4:.36,6:.335,8:.385,10:.375,12:.375,20:.375};
const R3=(v,[a,b])=>{let[x,y,z]=v;let c=Math.cos(b),s=Math.sin(b);[x,z]=[c*x+s*z,-s*x+c*z];c=Math.cos(a);s=Math.sin(a);[y,z]=[c*y-s*z,s*y+c*z];return[x,y,z]};
const brilho=(x,S,cor,fn,k)=>{x.save();x.shadowColor=cor;x.fillStyle=cor;for(const[b,a]of[[.11,.55],[.055,.7],[.02,.6]]){x.globalAlpha=a*k;x.shadowBlur=S*b;fn();x.fill()}x.restore()};
const faiscas=(x,S,cor,sd=4)=>{const r=rnd(sd);x.save();x.globalCompositeOperation='lighter';x.shadowColor=cor;x.shadowBlur=S*.018;const ris=(t,a,l,w)=>{const c=Math.cos(t),s=Math.sin(t),X=S/2+c*a,Y=S/2+s*a,g=x.createLinearGradient(X,Y,X+c*l,Y+s*l);g.addColorStop(0,'#ffe9b8');g.addColorStop(.35,cor);g.addColorStop(1,cor+'00');x.fillStyle=g;x.beginPath();x.moveTo(X-c*l*.12,Y-s*l*.12);x.lineTo(X-s*w,Y+c*w);x.lineTo(X+c*l,Y+s*l);x.lineTo(X+s*w,Y-c*w);x.fill()};
 for(const[t,a,l,w]of[[-.87,.36,.15,.008],[-2.45,.40,.06,.005],[2.42,.37,.15,.008],[.72,.38,.11,.006],[-.62,.42,.05,.004],[3.14,.40,.07,.005],[.06,.42,.05,.004],[-2.2,.40,.035,.004],[2.1,.41,.04,.004],[1.02,.40,.05,.004],[-1.15,.40,.05,.005]])ris(t,S*a,S*l,S*w);for(let i=0;i<34;i++){const t=r()*6.3,a=S*(.34+r()*.13);x.globalAlpha=.3+r()*.7;x.fillStyle=cor;x.beginPath();x.arc(S/2+Math.cos(t)*a,S/2+Math.sin(t)*a,S*(.0012+r()*.0032),0,7);x.fill()}x.restore()};
const nevoa=(x,S,cor,sd=5)=>{const r=rnd(sd);x.save();x.globalCompositeOperation='lighter';x.strokeStyle=cor;x.lineCap='round';x.shadowColor=cor;x.shadowBlur=S*.045;for(let i=0;i<9;i++){const t=[-.9,-.5,.2,.8,2.2,2.7,3.4,4.2,-1.9][i],R=S*(.385+r()*.05),d=.6+r()*.7;for(let w=0;w<3;w++){x.globalAlpha=.05;x.lineWidth=S*(.005+w*.012);x.beginPath();for(let k=0;k<=20;k++){const u=k/20,q=R+Math.sin(u*5+i*2)*S*.022+u*S*.02;x[k?'lineTo':'moveTo'](S/2+Math.cos(t+u*d)*q,S/2+Math.sin(t+u*d)*q)}x.stroke()}}x.shadowBlur=S*.015;x.fillStyle='#dcfffb';for(let i=0;i<16;i++){const t=r()*6.3,a=S*(.38+r()*.09);x.globalAlpha=.25+r()*.6;x.beginPath();x.arc(S/2+Math.cos(t)*a,S/2+Math.sin(t)*a,S*(.0015+r()*.003),0,7);x.fill()}x.restore()};
const D12=[12,2,4,7,10];
function dado(S,t,mat='osso',{ic=t,gl='#ffcf4a',k=1,raio=0,vista}={}){const c=mk(S),x=c.getContext('2d'),m=MT[mat],s=solid(t),K=S*ESC[t],CC=[S/2,S/2],W=S/512;
 const f1=t==4?s.F.find(f=>f.on.includes(0)):s.F.find(f=>f.k==1),z=f1.n,up=t==4?nor(sub(s.V[0],f1.c)):t==12?mul(f1.up,-1):f1.up,rt=cross(up,z),VW=vista||VISTA[t],A=v=>R3([dot(v,rt),dot(v,up),dot(v,z)],VW),pj=v=>{const p=A(v),q=1/(1-p[2]*.06);return[CC[0]+p[0]*K*q,CC[1]-p[1]*K*q]};
 {const q=s.V.map(pj),a=q.map(p=>p[0]),b=q.map(p=>p[1]);CC[0]+=S/2-(Math.min(...a)+Math.max(...a))/2;CC[1]+=S/2-(Math.min(...b)+Math.max(...b))/2}
 const lum=n=>{const N=nor(A(n));return Math.max(0,Math.min(1,dot(N,V3L)*.80+.13))},vis=s.F.filter(f=>A(f.n)[2]>.02).sort((a,b)=>A(a.n)[2]-A(b.n)[2]);
 // contorno convexo
 const H=(()=>{const P=s.V.map(pj).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=L=>{const r=[];for(const p of L){while(r.length>1&&cr(r[r.length-2],r[r.length-1],p)<=0)r.pop();r.push(p)}r.pop();return r};return[...h(P),...h([...P].reverse())]})(),hull=()=>poly(x,H);
 if(k){const g=x.createRadialGradient(S/2,S/2,S*.25,S/2,S/2,S*.5);g.addColorStop(0,gl+'80');g.addColorStop(1,gl+'00');x.save();x.globalAlpha=.55*k;x.fillStyle=g;x.fillRect(0,0,S,S);x.restore();if(raio)raio(x,S,gl);brilho(x,S,gl,hull,k)}else{x.save();x.shadowColor='#000c';x.shadowBlur=S*.04;x.shadowOffsetY=S*.028;x.fillStyle='#120b08';hull();x.fill();x.restore()}
 x.lineJoin='round';x.strokeStyle=m.o;x.lineWidth=11*W;hull();x.stroke();
 for(const f of vis){const O=f.on.map(a=>pj(s.V[a])),l=lum(f.n),fr=f===f1,cc=pj(f.c),xs=O.map(p=>p[0]),ys=O.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const L=fr?.86:l,g=x.createLinearGradient(x0+(x1-x0)*.2,y0,x0+(x1-x0)*.75,y1);g.addColorStop(0,ton(m,L+.07));g.addColorStop(.6,ton(m,L-.02));g.addColorStop(1,ton(m,L-.12));x.fillStyle=g;poly(x,O);x.fill();x.strokeStyle=g;x.lineWidth=W;x.stroke();
  if(!m.brasa){const rg=x.createRadialGradient(cc[0]-S*.02,cc[1]-S*.03,0,cc[0],cc[1],Math.max(x1-x0,y1-y0)*.6);rg.addColorStop(0,`rgba(255,252,238,${fr?.22:.08*l+.02})`);rg.addColorStop(1,`rgba(48,26,10,${fr?.10:.17})`);x.fillStyle=rg;poly(x,O);x.fill()}
  grao(x,O,S*.55,m.vidro||mat=='rubi'?.35:m.brasa?.95:.6,f.on[0]+f.on[1]*.7);
  if(mat=='rubi'||mat=='obsidiana'){x.save();poly(x,O);x.clip();x.globalAlpha=.07+.16*l;x.fillStyle='#fff';for(const o of[-.10,.05]){const w=S*(o<0?.075:.026);x.beginPath();x.moveTo(cc[0]+S*o-S*.3,cc[1]+S*.3);x.lineTo(cc[0]+S*o+S*.3,cc[1]-S*.3);x.lineTo(cc[0]+S*o+S*.3+w,cc[1]-S*.3);x.lineTo(cc[0]+S*o-S*.3+w,cc[1]+S*.3);x.fill()}x.restore()}
  if(m.v){x.save();poly(x,O);x.clip();const r=rnd(f.on[0]*97+f.on[1]*13+5);for(let i=0;i<3;i++){let a=cc[0]+(r()-.5)*S*.3,b=cc[1]-S*.2,w=r()*2;x.strokeStyle=m.v;x.globalAlpha=.35+r()*.35;x.lineWidth=S*(.0015+r()*.003);x.beginPath();x.moveTo(a,b);for(let q=0;q<9;q++){a+=(r()-.5)*S*.07+(w-1)*S*.02;b+=S*.05;x.lineTo(a,b)}x.stroke()}x.restore()}
  if(m.brasa){x.save();poly(x,O);x.clip();x.globalCompositeOperation='lighter';x.shadowColor='#ff6a10';x.shadowBlur=(fr?20:12)*W;x.strokeStyle=fr?'#9c4110':'#5e260a';x.lineWidth=(fr?7:4)*W;poly(x,O);x.stroke();if(!fr&&A(f.n)[1]<0){const q=x.createLinearGradient(0,y0,0,y0+(y1-y0)*.6);q.addColorStop(0,'#a8450f58');q.addColorStop(1,'#a8450f00');x.fillStyle=q;poly(x,O);x.fill()}x.restore()}
  // arestas entre faces: sulco escuro e filete claro do lado de dentro
  const In=O.map(p=>mid(p,cc,.022*512*W/Math.max(20*W,Math.hypot(p[0]-cc[0],p[1]-cc[1]))));
  x.save();x.globalAlpha=m.brasa?.8:.62;x.strokeStyle=m.o;x.lineWidth=2.6*W;poly(x,O);x.stroke();x.restore();
  if(!fr){x.save();x.globalAlpha=.18+.42*l;x.strokeStyle=m.r;x.lineWidth=1.8*W;poly(x,In);x.stroke();x.restore()}}
 // face da frente: moldura clara, mais forte onde bate a luz (no d4 e no d6 vale para todas as visíveis)
 for(const f of t==6||t==4||t==10?vis:[f1]){const fr=f===f1,O=f.on.map(a=>pj(s.V[a])),cc=pj(f.c),n=O.length,In=O.map(p=>mid(p,cc,(m.brasa?0:.034)));x.save();x.lineCap='round';x.lineJoin='round';if(m.brasa){if(fr){x.shadowColor='#ff7a18';x.strokeStyle='#ff9a45';x.lineWidth=7*W;x.shadowBlur=20*W;poly(x,O);x.stroke();x.shadowBlur=8*W;x.strokeStyle='#ffe6bd';x.lineWidth=3.6*W;x.stroke()}}
  else for(let i=0;i<n;i++){const a=In[i],b=In[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=(a[0]+b[0])/2-cc[0],ny=(a[1]+b[1])/2-cc[1],h=Math.max(.2,Math.min(1,.62-(nx*.35+ny*.8)/(S*.18)*.42))*(fr?1:lum(f.n)*.9);x.globalAlpha=h;x.strokeStyle=m.f;x.shadowColor=m.f;x.shadowBlur=9*W*h;x.lineWidth=(fr?4.4:3)*W;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()}x.restore()}
 // sinais
 const sg=(o,u0,r0,sz,ob,pr,al=1)=>{const p=pj(o),e=.02,a=pj(add(o,mul(r0,e))),b=pj(add(o,mul(u0,e)));x.save();x.transform((a[0]-p[0])/e/K,(a[1]-p[1])/e/K,-(b[0]-p[0])/e/K,-(b[1]-p[1])/e/K,p[0],p[1]);x.globalAlpha=al;sinal(x,m,ob,sz*K,pr);x.restore()};
 for(const f of vis){const fr=f===f1;if(t==4){for(const a of f.on){const v=s.V[a],u=nor(sub(v,f.c)),um=a==0;sg(add(f.c,mul(u,um?.13:.60)),u,cross(u,f.n),um?.60:.27,um?{ic}:{n:a+1},um)}continue}
  if(fr){sg(add(f.c,mul(up,{6:0,8:-.02,10:.02,12:0,20:-.02}[t])),up,rt,{6:.98,8:.66,10:.60,12:.70,20:.46}[t],{ic},true);continue}
  const C=A(f.c),r=Math.hypot(C[0],C[1])||1;let v=add(mul(rt,C[0]/r),mul(up,C[1]/r));if(t==6)v=Math.abs(dot(f.n,up))>.9?mul(z,-1):up;else if(t!=12&&C[1]/r<-.35)v=mul(v,-1);v=nor(sub(v,mul(f.n,dot(v,f.n))));let n=f.k;if(t==12){const a=(Math.atan2(C[0],C[1])+6.2832)%6.2832;n=D12[Math.round(a/1.2566)%5]}if(t==8)n=C[1]<-.2?8:C[0]<0?2:5;
  if(A(f.n)[2]<.16)continue;sg(f.c,v,cross(v,f.n),{6:.86,8:.50,10:.42,12:.60,20:.29}[t],{n},false,1)}
 return c}
// pedra lapidada: anel de facetas e tampo, como a runa da imagem
function pedra(S,mat,o,{n=8,gl='#35d9cf',k=1,raio=0,r1=.378,r2=.264}={}){const c=mk(S),x=c.getContext('2d'),m=MT[mat],W=S/512,P=(r,i)=>{const a=-Math.PI/2+i*Math.PI*2/n;return[S/2+Math.cos(a)*r*S*.97,S/2+Math.sin(a)*r*S*1.02]},O=[...Array(n)].map((_,i)=>P(r1,i)),I=[...Array(n)].map((_,i)=>P(r2,i)),hull=()=>poly(x,O);
 if(k){const g=x.createRadialGradient(S/2,S/2,S*.25,S/2,S/2,S*.5);g.addColorStop(0,gl+'80');g.addColorStop(1,gl+'00');x.save();x.globalAlpha=.6*k;x.fillStyle=g;x.fillRect(0,0,S,S);x.restore();if(raio)raio(x,S,gl);brilho(x,S,gl,hull,k)}else{x.save();x.shadowColor='#000c';x.shadowBlur=S*.04;x.shadowOffsetY=S*.028;x.fillStyle='#0a1216';hull();x.fill();x.restore()}
 x.lineJoin='round';x.strokeStyle=m.o;x.lineWidth=12*W;hull();x.stroke();
 for(let i=0;i<n;i++){const j=(i+1)%n,a=-Math.PI/2+(i+.5)*Math.PI*2/n,N=nor([Math.cos(a)*.75,-Math.sin(a)*.75,.66]),l=Math.max(0,Math.min(1,dot(N,V3L)*.85+.08)),Q=[O[i],O[j],I[j],I[i]],g=x.createLinearGradient(...mid(O[i],O[j],.5),...mid(I[i],I[j],.5));g.addColorStop(0,ton(m,l-.06));g.addColorStop(1,ton(m,l+.12));x.fillStyle=g;poly(x,Q);x.fill();x.strokeStyle=g;x.lineWidth=W;x.stroke();grao(x,Q,S*.5,mat=='ouro'?.6:1,i*1.3)}
 const g=x.createLinearGradient(S*.34,S*.26,S*.64,S*.76);g.addColorStop(0,ton(m,mat=='ouro'?.92:.56));g.addColorStop(.5,ton(m,mat=='ouro'?.8:.40));g.addColorStop(1,ton(m,mat=='ouro'?.62:.24));x.fillStyle=g;poly(x,I);x.fill();grao(x,I,S*.45,mat=='ouro'?.6:1,2.1);
 if(m.vidro){const r=rnd(31);x.save();poly(x,I);x.clip();x.fillStyle='#cfd6dc';for(let i=0;i<5;i++){x.globalAlpha=.05+r()*.05;x.beginPath();const a=r()*6.3;for(let q=0;q<4;q++){const u=a+q*1.4+r()*.5,R=S*(.06+r()*.17);x.lineTo(S/2+Math.cos(u)*R,S/2+Math.sin(u)*R)}x.fill()}x.restore()}
 x.save();x.strokeStyle=m.f;x.shadowColor=m.lit||m.f;x.lineCap='round';for(let i=0;i<n;i++){const up=1-(I[i][1]-S*.2)/(S*.6);x.globalAlpha=.45+.5*Math.max(0,up);x.lineWidth=2.4*W;x.shadowBlur=(m.vidro?10:3)*W;x.beginPath();x.moveTo(...O[i]);x.lineTo(...I[i]);x.stroke()}x.globalAlpha=.95;x.lineWidth=4*W;x.shadowBlur=(m.vidro?14:5)*W;poly(x,I);x.stroke();x.globalAlpha=.5;x.lineWidth=2*W;poly(x,O.map(p=>mid(p,[S/2,S/2],.02)));x.stroke();x.restore();
 x.save();x.translate(S/2,S/2);sinal(x,m,{...o,k:.8},S*(o.rn?.37:.27),true);x.restore();return c}

const MAT=['osso','aco','ouro','obsidiana','rubi','marmore'];
window.Dado2={dado,pedra,sinal,faiscas,nevoa,IC,RN,MT,MAT,GR,mk,poly,mid,rnd};
})();
window.Dice&&Dice.init();
