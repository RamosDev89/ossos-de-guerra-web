// Medalhas cunhadas: cada ficha é desenhada em três camadas (altura, cor, metal) e iluminada pixel a pixel.
(function(){
const S=176,C=S/2,mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c},CA=new Map();
let hg,cg,mg;// contextos de altura, cor e metal
const g=v=>`rgb(${v},${v},${v})`;
// pinta a mesma forma nas três camadas, com a borda chanfrada na altura
function put(p,h,col,met=0,bev=5,from=0){hg.save();hg.fillStyle=g(h);hg.fill(p);if(bev){hg.clip(p);hg.lineJoin='round';for(let k=0;k<5;k++){hg.lineWidth=bev*2*(1-k/5);hg.strokeStyle=g(Math.round(from+(h-from)*(1-(1-k/5)*.6)));hg.globalAlpha=.8;hg.stroke(p)}}hg.restore();cg.fillStyle=col;cg.fill(p);mg.fillStyle=g(met*255|0);mg.fill(p)}
const cut=(p,h,col)=>{hg.fillStyle=g(h);hg.fill(p);if(col){cg.fillStyle=col;cg.fill(p);mg.fillStyle='#000';mg.fill(p)}};
const line=(p,w,h,col,met=0,cap='round')=>{for(const[x,s]of[[hg,g(h)],[cg,col],[mg,g(met*255|0)]]){x.lineWidth=w;x.lineCap=cap;x.lineJoin='round';x.strokeStyle=s;x.stroke(p)}};
const P=s=>new Path2D(s),circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p};
const at=(x,y,a,k,f)=>{for(const c of[hg,cg,mg]){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}f();for(const c of[hg,cg,mg])c.restore()};
const ST='#b3bcc1',STD='#76818a',GO='#c08a30',GOD='#7a5016',BO='#cdbb92',BOD='#7d6643',WO='#66401f',WOD='#4b2d17',RE='#8c1a1f',LE='#704523';
/* ---- glifos, centrados em 0,0, cerca de 84 de altura ---- */
const sword=()=>{put(P('M0-46 L7-34 L6 16 L-6 16 L-7-34Z'),215,ST,1,5,120);cut(P('M-1.4-34 L1.4-34 L1.2 12 L-1.2 12Z'),150);put(P('M-20 14 Q0 9 20 14 L21 21 Q0 17 -21 21Z'),225,GO,1,4,120);put(P('M-4 20 L4 20 L3.6 36 L-3.6 36Z'),190,LE,0,3,120);for(let i=0;i<4;i++)line(P(`M-4 ${23+i*4} L4 ${21+i*4}`),1.4,140,'#4a2c14');put(circ(0,41,6),230,GO,1,4,120)};
const axe=()=>{put(P('M-3.4-40 L3.4-40 L3.8 44 L-3.8 44Z'),185,WO,0,3,110);put(P('M2-36 Q22-44 30-26 Q32-10 22 0 Q18-14 2-14Z'),222,ST,1,7,110);put(P('M-2-32 L-16-24 L-2-18Z'),210,STD,1,4,110);for(const y of[-12,-38])line(P(`M-4 ${y} L4 ${y}`),3.4,220,GO,1)};
const skull=(k=1,eye='#1a0708')=>{put(P('M0-42 C26-42 38-26 37-7 C37 4 32 9 29 14 C27 19 28 25 22 27 L20 38 C12 43 -12 43 -20 38 L-22 27 C-28 25 -27 19 -29 14 C-32 9 -37 4 -37-7 C-38-26 -26-42 0-42Z'),214,BO,0,15,110);
 for(const s of[-1,1]){cut(P(`M${s*6} 0 C${s*8}-12 ${s*26}-13 ${s*29}-3 C${s*30} 8 ${s*20} 13 ${s*13} 11 C${s*7} 9 ${s*5} 6 ${s*6} 0Z`),70,eye);line(P(`M${s*5}-9 Q${s*16}-20 ${s*30}-12`),5,236,BO)}cut(P('M0 9 L6 20 Q0 23 -6 20Z'),80,'#2a1310');for(let i=-3;i<4;i++)line(P(`M${i*5.6} 27 L${i*5.4} 38`),1.8,110,'#5e4a30');line(P('M-19 27 Q0 31 19 27'),2,120,'#6b5537');line(P('M10-40 L14-30 L10-24 L15-17'),1.6,120,'#6b5537')};
const GL={1:()=>at(0,0,0,1.04,sword),
2:()=>{at(0,3,-.78,1.02,sword);at(0,3,.78,1.02,sword)},
3:()=>{at(0,-2,.62,1.12,axe);at(0,-2,-.62,1.12,()=>{for(const c of[hg,cg,mg])c.scale(-1,1);axe()});at(0,17,0,.68,()=>{put(P('M0-20 C10-15 19-14 25-15 C26 8 18 25 0 34 C-18 25 -26 8 -25-15 C-19-14 -10-15 0-20Z'),236,GO,1,5,130);put(P('M0-13 C8-9 14-8 19-9 C19 8 13 19 0 26 C-13 19 -19 8 -19-9 C-14-8 -8-9 0-13Z'),205,RE,0,4,150);put(P('M-2.6-9 L2.6-9 L2.6 21 L-2.6 21Z'),236,GO,1,2,170);put(P('M-16 0 L16 0 L15 5.4 L-15 5.4Z'),236,GO,1,2,170)})},
4:()=>{at(0,8,-.85,1.05,()=>line(P('M0-50 L0 46'),9,170,BOD));at(0,8,.85,1.05,()=>line(P('M0-50 L0 46'),9,170,BOD));for(const[x,y]of[[-34,40],[34,40],[-39,33],[39,33]])put(circ(x,y,6.4),185,BO,0,4,110);at(0,-3,0,.96,skull)},
5:()=>{for(const s of[-1,1])put(P(`M${s*20}-16 C${s*42}-14 ${s*54}-30 ${s*46}-58 C${s*66}-34 ${s*60} 6 ${s*26} 4Z`),205,'#6e5436',0,8,100);at(0,8,0,.9,()=>skull(1,'#ff3a1e'));put(P('M-34-22 L-38-50 L-22-36 L-12-58 L0-38 L12-58 L22-36 L38-50 L34-22 Q0-32 -34-22Z'),240,GO,1,5,120);for(const[x,y,c]of[[0,-33,RE],[-19,-30,'#2f8f7c'],[19,-30,'#2f8f7c']])put(circ(x,y,4.4),250,c,0,3,180)},
shop:()=>{put(P('M-14-22 C-40 0 -44 40 0 42 C44 40 40 0 14-22Z'),205,LE,0,17,90);put(P('M-14-22 L-24-42 Q-10-36 0-42 Q10-36 24-42 L14-22 Q0-18 -14-22Z'),200,'#a06c3c',0,6,100);line(P('M-15-22 Q0-17 15-22'),6,235,GO,1);put(circ(0,13,15),236,GO,1,4,150);line(P('M5 6 Q-6 1 -6 13 Q-6 25 5 20'),4,170,GOD,1);for(const[x,y]of[[-33,38],[-22,44],[32,40]])put(circ(x,y,8),225,GO,1,3,120)},
forge:()=>{at(8,-20,.72,.86,()=>{put(P('M-4-8 L4-8 L4 50 L-4 50Z'),180,WO,0,3,100);put(P('M-22-30 L22-30 L22-8 L-22-8Z'),225,STD,1,5,110)});put(P('M-44 0 L40 0 L40 8 Q22 10 17 20 L17 25 L28 34 L28 42 L-28 42 L-28 34 L-17 25 L-17 20 Q-24 12 -34 11 Q-44 8 -44 0Z'),215,'#77828a',1,6,95);line(P('M-40 3 L37 3'),4,240,ST,1);for(const[x,y]of[[-24,-14],[-30,-24],[-14,-10],[-36,-9]])put(circ(x,y,2.6),240,'#ffb43c',0,1)},
chest:()=>{put(P('M-42-6 L42-6 L39 36 L-39 36Z'),190,WO,0,6,95);put(P('M-43-6 C-43-34 -24-40 0-40 C24-40 43-34 43-6Z'),212,'#90602f',0,11,95);for(const x of[-28,28])line(P(`M${x}-32 L${x*1.02} 35`),7,232,GO,1,'butt');line(P('M-42-6 L42-6'),6,236,GO,1);put(P('M-10-13 L10-13 L10 6 Q0 14 -10 6Z'),248,GO,1,4,160);cut(circ(0,-4,3),110,'#2a1408');cut(P('M-1.6-3 L1.6-3 L2.4 5 L-2.4 5Z'),110,'#2a1408')},
event:()=>{put(P('M-23-19 C-23-36 -12-44 1-44 C17-44 27-33 26-19 C25-6 14-2 10 6 C8 10 8 13 8 17 L-8 17 C-9 6 -5-1 2-7 C8-12 10-15 9-20 C8-26 4-29 0-28 C-6-27 -8-24 -8-18Z'),220,BO,0,6,100);put(circ(0,33,10),222,BO,0,6,100)},
coin:()=>{for(const[x,y]of[[-25,30],[23,33],[-3,38],[30,14],[-32,10]]){at(x,y,0,1,()=>{for(let q=3;q>=0;q--){const p=new Path2D();p.ellipse(0,q*5-6,21,11,0,0,7);put(p,175+(3-q)*14,q%2?GOD:GO,1,3,90)}})}put(circ(0,-10,34),215,GO,1,5,100);cut(circ(0,-10,27),165);at(0,-9,0,.52,()=>{put(P('M0-42 C26-42 38-26 37-7 C37 4 32 9 29 14 C27 19 28 25 22 27 L20 38 C12 43 -12 43 -20 38 L-22 27 C-28 25 -27 19 -29 14 C-32 9 -37 4 -37-7 C-38-26 -26-42 0-42Z'),232,GO,1,12,150);for(const s of[-1,1])cut(circ(s*16,-1,11),120);cut(P('M0 9 L6 20 L-6 20Z'),120)})},
ban:()=>{line(P('M-30-46 L-30 48'),7,205,WO);put(circ(-30,-47,6),235,GO,1,4,120);put(P('M-26-40 C-6-48 10-30 38-38 L32-14 L38 10 C12 18 -6 2 -26 12Z'),205,RE,0,9,110);at(4,-14,0,.34,()=>skull())},
glory:()=>{const p=new Path2D();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?18:46;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();put(p,235,GO,1,14,100)}};
/* ---- aros ---- */
const RIM={1:['#767b74','#2a322d'],2:['#966430','#2e2010'],3:['#b4531c','#3a1606'],4:['#97242a','#30060b'],5:['#cf982f','#220408'],stop:['#5f7f88','#10262d']};
const CH=(w,c)=>P(`M${-w+c} ${-w} L${w-c} ${-w} L${w} ${-w+c} L${w} ${w-c} L${w-c} ${w} L${-w+c} ${w} L${-w} ${w-c} L${-w} ${-w+c}Z`),BT={bronze:['#a8733a','#3a0f14'],ouro:['#e0a93c','#4a0d14'],ferro:['#8a8f92','#1d2226'],verde:['#a8733a','#0f3330']};
// botões quadrados da bancada do mapa
function placa(k){const r=BT[k];put(CH(74,18),190,r[0],1,8,60);put(CH(62,13),95,r[0],1,0);cut(CH(58,12),72,r[1]);for(const x of[-1,1])for(const y of[-1,1])put(circ(x*62.5,y*62.5,5),235,r[0],1,3,150);for(const[x,y]of[[0,-67],[0,67],[-67,0],[67,0]])put(circ(x,y,3.4),225,r[0],1,2,170);for(let i=0;i<5;i++){hg.strokeStyle=g(80);hg.lineWidth=2;hg.strokeRect(-50+i*9,-50+i*9,100-i*18,100-i*18)}}
const dadinho=(x,y,a,k,col,n)=>at(x,y,a,k,()=>{put(P('M-20-15 Q-20-20 -15-20 L15-20 Q20-20 20-15 L20 15 Q20 20 15 20 L-15 20 Q-20 20 -20 15Z'),215,col,0,7,110);for(const[u,v]of n)cut(circ(u,v,3.8),90,'#1a0f0c')});
Object.assign(GL,{
menu:()=>{for(const y of[-24,0,24]){put(P(`M-34 ${y-6} L34 ${y-6} L40 ${y} L34 ${y+6} L-34 ${y+6} L-40 ${y}Z`),228,GO,1,5,110)}},
som:()=>{put(P('M-42-13 L-24-13 L-2-34 L-2 34 L-24 13 L-42 13Z'),225,GO,1,7,110);line(P('M11-14 Q22 0 11 14'),7,228,BO);line(P('M23-27 Q43 0 23 27'),7,222,BO)},
mudo:()=>{put(P('M-42-13 L-24-13 L-2-34 L-2 34 L-24 13 L-42 13Z'),205,BO,1,7,110);line(P('M13-14 L39 14 M39-14 L13 14'),8,228,RE)},
forte:()=>{const T=(x,w,t,c)=>{put(P(`M${x-w} ${t} L${x+w} ${t} L${x+w} 40 L${x-w} 40Z`),200,'#8f8a80',0,6,100);put(P(`M${x-w-5} ${t+2} L${x} ${t-c} L${x+w+5} ${t+2}Z`),225,RE,0,7,120);cut(P(`M${x-3} ${t+12} L${x+3} ${t+12} L${x+3} ${t+24} L${x-3} ${t+24}Z`),90,'#1a0f0c')};T(0,15,-16,30);put(P('M-40 8 L-32 8 L-32 14 L-24 14 L-24 8 L24 8 L24 14 L32 14 L32 8 L40 8 L40 41 L-40 41Z'),212,'#a29c90',0,5,120);T(-34,10,-2,22);T(34,10,-2,22);cut(P('M-9 41 L-9 26 Q0 14 9 26 L9 41Z'),80,'#1a0f0c');put(P('M0-48 L14-44 L0-39Z'),235,GO,1,2,170)},
amuleto:()=>{line(P('M-30-44 Q-34-10 0 0 Q34-10 30-44'),5,225,GO,1);for(const[x,y]of[[-31,-32],[-25,-16],[-12,-4],[31,-32],[25,-16],[12,-4]])put(circ(x,y,4.4),235,GO,1,3,150);put(circ(0,19,24),222,GO,1,6,110);put(P('M0 2 L13 9 L16 22 L8 34 L-8 34 L-16 22 L-13 9Z'),240,'#2f9f8c',0,9,120)},
troca:()=>{dadinho(-20,14,-.2,1,BO,[[-8,-8],[8,8]]);dadinho(21,-13,.2,1,RE,[[0,0],[-8,-8],[8,8]]);line(P('M-34-16 Q-26-40 -2-36'),6,232,GO,1);put(P('M-6-48 L10-34 L-8-26Z'),235,GO,1,3,150);line(P('M36 16 Q28 40 4 36'),6,232,GO,1);put(P('M8 48 L-8 34 L10 26Z'),235,GO,1,3,150)},
funde:()=>{const p=new Path2D();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?17:i%4?33:45;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r-2)}p.closePath();put(p,170,'#ffb43c',0,8,80);dadinho(-19,10,-.32,1.05,BO,[[-8,-8],[8,8]]);dadinho(19,10,.32,1.05,BO,[[-8,-8],[8,8],[0,0]]);}});
function plate(k,elite){const r=RIM[k],R=70;let o;
 if(k=='stop'){o=new Path2D();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;o[i?'lineTo':'moveTo'](Math.cos(a)*76,Math.sin(a)*76)}o.closePath()}else{o=circ(0,0,R);
  if(elite||k==5){const n=k==5?16:10,p=new Path2D();for(let i=0;i<n;i++){const a=(i+.5)*Math.PI*2/n,w=k==5?.13:.2,L=k==5?(i%2?86:80):86;p.moveTo(Math.cos(a-w)*64,Math.sin(a-w)*64);p.lineTo(Math.cos(a)*L,Math.sin(a)*L);p.lineTo(Math.cos(a+w)*64,Math.sin(a+w)*64);p.closePath()}put(p,205,r[0],1,7,60)}}
 put(o,190,r[0],1,8,60);const inn=k=='stop'?(()=>{const p=new Path2D();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;p[i?'lineTo':'moveTo'](Math.cos(a)*62,Math.sin(a)*62)}p.closePath();return p})():circ(0,0,57);
 // cordão de contas no aro e fundo esmaltado rebaixado
 if(k!='stop')for(let i=0;i<36;i++){const a=i*Math.PI/18;put(circ(Math.cos(a)*63.5,Math.sin(a)*63.5,3.1),222,r[0],1,2,170)}else for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;put(circ(Math.cos(a)*67.5,Math.sin(a)*67.5,3.6),230,r[0],1,2,170)}
 put(inn,95,r[0],1,0);const q=k=='stop'?(()=>{const p=new Path2D();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;p[i?'lineTo':'moveTo'](Math.cos(a)*58,Math.sin(a)*58)}p.closePath();return p})():circ(0,0,53.5);cut(q,72,r[1]);
 // raios gravados no esmalte
 if(k!='stop')for(let i=0;i<24;i++){const a=i*Math.PI/12;hg.strokeStyle=g(i%2?64:80);hg.lineWidth=4;hg.beginPath();hg.moveTo(Math.cos(a)*18,Math.sin(a)*18);hg.lineTo(Math.cos(a)*53,Math.sin(a)*53);hg.stroke()}}
/* ---- luz ---- */
const h2=(i,j)=>{let n=Math.imul(i*374761+j*668265+77,1274126177);n^=n>>>13;return((n^n>>>16)>>>0)/4294967296},sm=t=>t*t*(3-2*t),no=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return(h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v};
function lit(H,Cc,Mm,glow){const bl=(c,b)=>{const o=mk(),x=o.getContext('2d');x.filter=`blur(${b}px)`;x.drawImage(c,0,0);x.filter='none';return x.getImageData(0,0,S,S).data};
 const a=bl(H,1.1),w=bl(H,7),c=Cc.getContext('2d').getImageData(0,0,S,S),m=Mm.getContext('2d').getImageData(0,0,S,S).data,G=glow&&bl(glow,5),G0=glow&&glow.getContext('2d').getImageData(0,0,S,S).data,d=c.data,L=[-.5,-.62,.6];
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const q=(j*S+i)*4;if(!d[q+3])continue;const di=no(i/21+5,j/21)*.6+no(i/6,j/6+9)*.4;const X=(u,v)=>a[(Math.max(0,Math.min(S-1,v))*S+Math.max(0,Math.min(S-1,u)))*4],me=m[q]/255,gr=no(i/3.1,j/3.1)*.6+no(i/9,j/9)*.4,sc=no(i/1.6+j*.5,j/11);
  let nx=-(X(i+1,j)-X(i-1,j))/34+(gr-.5)*.16,ny=-(X(i,j+1)-X(i,j-1))/34+(sc-.5)*.13*me,nz=1;const l=1/Math.hypot(nx,ny,nz);nx*=l;ny*=l;nz*=l;
  const df=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),rx=2*nz*nx,ry=2*nz*ny,rz=2*nz*nz-1,sp=Math.max(0,rx*L[0]+ry*L[1]+rz*L[2]),ao=Math.max(.38,Math.min(1.12,1-(w[q]-a[q])/150)),pat=(me?1:.55)*Math.max(0,(w[q]-a[q])/60)+Math.max(0,di-.42)*1.7*(me?1:.8);
  const env=.10+.62*Math.max(0,-ry)*.9+.34*Math.max(0,rx)*.4+Math.pow(sp,6)*.55,s=Math.pow(sp,me?26:38)*(me?1.05:.5);
  for(let k=0;k<3;k++){const al=Math.pow(d[q+k]/255,2.2)*(1-Math.min(.85,pat)*.72);let v=al*(df*1.25*(1-me*.55)+.26+me*env*1.15)*ao+s*(me?Math.pow(d[q+k]/255,.8):1)*[1,.93,.8][k]*ao;if(G)v+=(G[q+3]/255*.7+G0[q+3]/255*.75)*[.16,.95,.72][k];v=v*(1+v*.12)/(1+v*.42);d[q+k]=Math.min(255,Math.pow(v,.4545)*248)}}
 Cc.getContext('2d').putImageData(c,0,0);return Cc}
const begin=()=>{const H=mk(),A=mk(),M=mk();hg=H.getContext('2d');cg=A.getContext('2d');mg=M.getContext('2d');hg.fillStyle='#000';hg.fillRect(0,0,S,S);for(const x of[hg,cg,mg])x.translate(C,C);return[H,A,M]};
const show=(c,o)=>{c.width=c.height=S;c.getContext('2d').drawImage(o,0,0);c.classList.add('hq')};
function token(c,k,lv,elite){const id=[k,lv,!!elite].join();let o=CA.get(id);if(!o){const L=begin(),st=isNaN(k);if(k=='coin'||k=='ban'||k=='glory')at(0,0,0,1.55,GL[k]);else{plate(st?'stop':lv,elite);at(0,st?1:lv==5?5:0,0,st?.98:lv==5?.9:1,GL[k]||GL.event)}o=lit(...L);CA.set(id,o)}show(c,o)}
// pedra rúnica: laje lascada com o sinal aceso
function rune(c,id,ln){const K='r'+id;let o=CA.get(K);if(!o){const L=begin(),G=mk(),x=G.getContext('2d'),p=new Path2D();let s=0;for(const q of id)s=s*31+q.charCodeAt(0)|0;for(let i=0;i<13;i++){const a=i*Math.PI*2/13,r=68+h2(i,s&255)*14;p[i?'lineTo':'moveTo'](Math.cos(a)*r*.86,Math.sin(a)*r)}p.closePath();put(p,205,'#6a6670',0,16,70);for(let i=0;i<9;i++)line(P(`M${(h2(i,s&99)-.5)*120} ${(h2(i,7)-.5)*130} l${(h2(i,3)-.5)*30} ${(h2(i,4)-.5)*30}`),1.6,165,'#4d4a54');
  hg.globalCompositeOperation='source-atop';const w=new Path2D();for(const[a,b,e,f]of ln){w.moveTo((a-6)*13,(b-5.6)*13);w.lineTo((e-6)*13,(f-5.6)*13)}line(w,13,110,'#26413f');x.translate(C,C);x.lineWidth=6;x.lineCap=x.lineJoin='round';x.strokeStyle='#fff';x.stroke(w);o=lit(...L,G);CA.set(K,o)}show(c,o)}
// dá relevo a um desenho chapado: o claro sobe, o escuro afunda, e a luz faz o resto
function relief(src){const L=begin(),G=S/src.width;for(const x of L.map(c=>c.getContext('2d')))x.setTransform(1,0,0,1,0,0);cg.drawImage(src,0,0,S,S);const d=cg.getImageData(0,0,S,S),H=hg.createImageData(S,S),M=mg.createImageData(S,S);for(let q=0;q<d.data.length;q+=4){const R=d.data[q],V=d.data[q+1],B=d.data[q+2],l=R*.35+V*.5+B*.15,a=d.data[q+3],gold=R>120&&R-B>70&&V>70?.75:Math.abs(R-B)<34&&l>95?.55:0,h=60+l*.62;for(let k=0;k<3;k++){H.data[q+k]=a?h:0;M.data[q+k]=gold*255}H.data[q+3]=M.data[q+3]=255;if(a>0){for(let k=0;k<3;k++)d.data[q+k]=Math.min(255,d.data[q+k]*1.04)}}
 hg.putImageData(H,0,0);mg.putImageData(M,0,0);cg.putImageData(d,0,0);return lit(...L)}
function botao(c,k,b){const L=begin();placa(b);at(0,0,0,.98,GL[k]);show(c,lit(...L))}
window.Token={token,rune,relief,botao};
})();
