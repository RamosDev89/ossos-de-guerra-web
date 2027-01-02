// Campo de batalha em alta resolução: terrenos e tropas prontos (img/campo*.webp, img/tropas*.webp).
(function(){
const IM={},get=n=>{let o=IM[n];if(!o){const i=new Image();o=IM[n]={i,ok:false};i.onload=()=>{o.ok=true};i.src='img/'+n+'.webp'}return o};
const T=[4,6,8,10,12,20],FR='abnwhrd',mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const bg=w=>'campo'+(Top.biome(w)+4*((w-1)%3%2));
// Folhas em grade: célula i = linha*42 + pose*6 + tropa. Tela pequena usa a versão de meio tamanho (p), que pesa um quarto na memória
const P2=Math.min(screen.width,screen.height)*(window.devicePixelRatio||1)<900||(navigator.deviceMemory||8)<=2?'p':'',fo=n=>IM[n+P2];
for(const n of['tropas0','tropas1','herois0','herois1','inimigos','chefes'])get(n+P2);
// copia a célula i de uma folha com G colunas
const cel=(y,n,G,i,z)=>{const im=fo(n).i,c=im.naturalWidth/G;y.drawImage(im,i%G*c,(i/G|0)*c,c,c,-z/2,-z/2,z,z)};
const CH=['mae','cobrador','touro','juiz','portao','irmaos'];
const pronto=()=>fo('tropas0').ok&fo('tropas1').ok&fo('herois0').ok&fo('herois1').ok,ok=w=>get(bg(w)).ok&pronto();
// adianta o terreno das próximas batalhas
const ahead=w=>{for(let k=0;k<3;k++)get(bg(w+k))};
// ---- chão do mundo ----
// O terreno pintado (1920x1080) vira o chão de um mundo de qualquer tamanho sem esticar: nas faixas lisas a leitura da
// imagem vai, volta e segue (espelho contínuo), então nada repete em bloco nem revela a borda.
const zig=(L,q,parts)=>{const o=[];let p=0;for(const[b,e]of parts){o.push([p,b]);if(e>0){const m=Math.ceil(e/(2*q)),l=e/2/m;for(let i=0;i<m;i++)o.push([b,b-l],[b-l,b])}p=b}o.push([p,L]);return o};
// centros lisos de cada pintura (x,y,x,y...), medidos por r3d/liso.py
const LISO=[[780,710,1000,350,620,290,920,730,640,730,1260,390,440,690,1120,370,1400,790],[400,770,920,750,1020,750,500,770,1380,770,1240,710,1460,710,1120,730,820,730],[660,410,1220,770,540,350,1100,810,1400,690,1600,750,1600,650,980,770,1500,690],[480,690,680,750,1260,410,840,350,580,730,780,750,940,350,1120,410,740,330],[1600,730,840,390,960,430,1500,750,800,790,900,310,700,390,1020,350,620,310],[1560,370,960,750,1060,790,400,690,1020,350,860,750,1280,370,1420,370,1160,350],[1600,770,1300,670,600,290,1500,770,1380,750,800,690,1520,290,1280,770,1120,810],[1140,330,1020,770,820,790,1160,750,480,370,1160,850,560,310,1240,330,920,790]];
let G0=null,gc=null,gk='';const LM=P2?[3000,2000]:[4400,2700];// teto do chão montado: telas grandes guardam a nitidez da pintura mesmo com exército enorme
function ground(w,wd,ht,vw,vh){const bio=get(bg(w));const gw=Math.max(wd+60,vw)+4,gh=Math.max(ht+24,vh)+4,D=Math.max(1.3,1920/gw),
  ex=Math.max(0,gw*D-1920),ey=Math.max(0,(ht/2+4)*D-325,(gh*D-1080)/2),k=bg(w)+[Math.round(gw),Math.round(gh),Math.round(D*50),Math.round(ey)]+(bio.ok?1:0);
 if(k==gk)return G0;gk=k;const V=+k.slice(5,6)>3,XC=V?1400:1200,/* emenda longe da ruína de cada variante */SX=zig(1920,V?740:900,[[XC,ex]]),SY=zig(1080,170,[[405,ey],[782,ey]]),LW=1920+ex,LH=1080+2*ey,q=Math.min(bio.ok?bio.i.naturalWidth/1920:1,LM[0]/LW,LM[1]/LH),cut=Math.max(0,(LH-gh*D)/2);
 gc=gc||mk(1,1);gc.width=Math.ceil(LW*q);gc.height=Math.ceil((LH-2*cut)*q);const c=gc.getContext('2d');let img=bio.i,iw=img.naturalWidth||1920,ih=img.naturalHeight||1080;if(!bio.ok){img=Top.back(480,270,w,.7);iw=480;ih=270}c.imageSmoothingEnabled=bio.ok;c.imageSmoothingQuality='high';
 let py=0;for(const[y0,y1]of SY){const h=Math.abs(y1-y0);let px=0;for(const[x0,x1]of SX){const l=Math.abs(x1-x0),fx=x1<x0,fy=y1<y0;c.save();c.translate((px+(fx?l:0))*q,(py-cut+(fy?h:0))*q);c.scale(fx?-1:1,fy?-1:1);
   const e=.6;c.drawImage(img,Math.min(x0,x1)*iw/1920,Math.min(y0,y1)*ih/1080,l*iw/1920,h*ih/1080,-e,-e,l*q+2*e,h*q+2*e);c.restore();px+=l}py+=h}
 // desfaz a simetria dos espelhos com manchas largas de sombra e luz
 if(ex||ey)for(let i=0;i<46;i++){const r=(60+(i*37%90))*q*2,X=(i*.6180339%1)*gc.width,Y=(i*.7548776%1)*gc.height,g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,i%3?'#0000001c':'#ffe2b00d');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2)}
 // cobre as faixas espelhadas (fora da estrada) com pedaços lisos do próprio terreno, girados e de borda macia: pedras e ossos não aparecem mais em dobro
 if((ex||ey)&&bio.ok){const P=LISO[+k.slice(5,6)],Z=240,e2=iw/1920,Ze=Z*e2,st=mk(Ze,Ze),t=st.getContext('2d'),m=t.createRadialGradient(Ze/2,Ze/2,Ze*.24,Ze/2,Ze/2,Ze/2);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');let h=7;const rnd=()=>(h=(h*16807)%2147483647)/2147483647,D1=Z*.52;
  const zone=(x0,x1,y0,y1)=>{for(let y=y0;y<=y1;y+=D1)for(let x=x0;x<=x1;x+=D1){const Y=y-rnd()*(y1>y0?40:8),X=x+(rnd()-.5)*60,i=(rnd()*P.length/2|0)*2;t.globalCompositeOperation='copy';t.setTransform(1,0,0,1,Ze/2,Ze/2);t.rotate((rnd()-.5)*.7);t.drawImage(img,(P[i]-Z/2)*e2,(P[i+1]-Z/2)*e2,Z*e2,Z*e2,-Z*e2/2,-Z*e2/2,Z*e2,Z*e2);t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='destination-in';t.fillStyle=m;t.fillRect(0,0,Ze,Ze);const r=Z*(1+rnd()*.12)*q;c.drawImage(st,X*q-r/2,(Y-cut)*q-r/2,r,r)}},tira=(x0,x1,a,b)=>{let y0=a+60,y1=b-100;if(y1<y0)y0=y1=Math.min((a+b)/2,b-100);zone(x0,x1,y0,y1)};
  if(ey){tira(0,LW,405,405+ey);tira(0,LW,782+ey,782+2*ey)}if(ex){const a=XC+90,b=XC+ex-95;tira(a,b,V?280:310,405+ey);tira(a,b,730+ey,2*ey+(V?900:890))}
  // acampamentos: a coluna inteira volta por cima, sem espelho nem remendo, com borda macia (o rio e as árvores ficam de fora)
  if(ey){const w=290,y0=V?165:115,y1=V?950:915,h=y1-y0,s2=iw/1920,o=mk(w*s2,h*s2),z=o.getContext('2d');for(const d of[0,1]){z.globalCompositeOperation='copy';z.drawImage(img,(d?1920-w:0)*s2,y0*s2,w*s2,h*s2,0,0,o.width,o.height);z.globalCompositeOperation='destination-in';let f=z.createLinearGradient(d?o.width:0,0,d?0:o.width,0);f.addColorStop(.72,'#000');f.addColorStop(1,'#0000');z.fillStyle=f;z.fillRect(0,0,o.width,o.height);f=z.createLinearGradient(0,0,0,o.height);f.addColorStop(0,'#0000');f.addColorStop(.05,'#000');f.addColorStop(.95,'#000');f.addColorStop(1,'#0000');z.fillStyle=f;z.fillRect(0,0,o.width,o.height);c.drawImage(o,(d?LW-w:0)*q,(y0+ey-cut)*q,w*q,h*q)}}}
 // x0,y0: canto do chão em unidades do mundo; u: pixels do chão por unidade
 return G0={c:gc,b:+k.slice(5,6)%4,x:wd/2-LW/D/2,y:ht/2-(LH-2*cut)/D/2,u:D*q,w:LW/D,h:(LH-2*cut)/D,D,fy:ht/2+22/D,fx:[wd/2-LW/D/2+102/D,wd/2+LW/D/2-102/D]}}
// Grão fino repetível: só entra quando a câmera amplia a pintura além da resolução dela. Fica preso ao mundo e some ao afastar
const GR=[];function grao(b){if(GR[b])return GR[b];const n=512,c=mk(n,n),x=c.getContext('2d');let h=91+b;const R=()=>(h=(h*16807)%2147483647)/2147483647;x.lineCap='round';
 const em=(X,Y,r,f)=>{for(const a of[-n,0,n])for(const d of[-n,0,n])if(X+a>-r&&X+a<n+r&&Y+d>-r&&Y+d<n+r){x.save();x.translate(X+a,Y+d);f();x.restore()}};
 for(let i=0;i<5200;i++){const X=R()*n,Y=R()*n,e=R()<.52,A=.10+.20*R(),a=b==0?.6+(R()-.5)*1.5:R()*6.3,L=b==0?3+R()*7:.6+R()*2.2;x.strokeStyle=x.fillStyle=e?`rgba(0,0,0,${A})`:`rgba(${['214,212,160','216,200,186','255,255,255','226,190,170'][b]},${A*(b==2?1:.62)})`;
  if(b==0)em(X,Y,12,()=>{x.rotate(a);x.lineWidth=.8+R()*.5;x.beginPath();x.moveTo(-L/2,0);x.quadraticCurveTo(0,L*.12,L/2,0);x.stroke()});
  else em(X,Y,6,()=>{x.rotate(a);x.beginPath();x.ellipse(0,0,L,L*(b==2?.5:.7),0,0,7);x.fill()})}
 // riscos e trincas miúdas (cinzas, gelo e casca seca)
 if(b)for(let i=0;i<90;i++){let X=R()*n,Y=R()*n,a=R()*6.3;const P=[[0,0]];let u=0,v=0;for(let j=0;j<5;j++){a+=(R()-.5)*1.1;u+=Math.cos(a)*(3+R()*5);v+=Math.sin(a)*(3+R()*5);P.push([u,v])}em(X,Y,44,()=>{for(const[o,c]of[[1,b==2?'#ffffff50':'#ffe6d01c'],[0,b==2?'#22384a40':'#0000004d']]){x.strokeStyle=c;x.lineWidth=.9;x.beginPath();P.forEach((p,j)=>j?x.lineTo(p[0]+o,p[1]+o):x.moveTo(p[0]+o,p[1]+o));x.stroke()}})}
 return GR[b]=c}
let fT=0,fM=16;// sem folga de quadro (mais de 34 ms em média), o grão se desliga sozinho e volta quando sobra tempo
function fino(x,g,C,v,dx,dy){const n=performance.now(),d=n-fT;fT=n;if(d<400)fM+=(d-fM)*.05;fino.on=fM<(fino.on===false?24:34);if(!fino.on)return;const z=C.s/g.u,a=Math.min(.8,(z-1.02)*1.3);if(a<=.04)return;const p=x.createPattern(grao(g.b),'repeat'),k=z/2,T=512*k;p.setTransform(new DOMMatrix([k,0,0,k,-((v.x-g.x)*C.s%T)+(dx||0),-((v.y-g.y)*C.s%T)+(dy||0)]));x.globalAlpha=a;x.fillStyle=p;x.fillRect(0,0,C.W,C.H);x.globalAlpha=1}
function back(x,g,C,dx,dy){const v=C.view();x.fillStyle='#120c0d';x.fillRect(0,0,C.W,C.H);let sx=(v.x-g.x)*g.u,sy=(v.y-g.y)*g.u,sw=v.w*g.u,sh=v.h*g.u,ox=0,oy=0,ow=C.W,oh=C.H;
 const L=Math.max(0,sx),T=Math.max(0,sy),R=Math.min(g.c.width,sx+sw),B=Math.min(g.c.height,sy+sh);ox=(L-sx)/sw*C.W;oy=(T-sy)/sh*C.H;ow=(R-L)/sw*C.W;oh=(B-T)/sh*C.H;x.drawImage(g.c,L,T,R-L,B-T,ox,oy,ow,oh);if(dx||dy)x.drawImage(g.c,L,T,R-L,B-T,ox+dx,oy+dy,ow,oh);
 fino(x,g,C,v,dx,dy);
 if(!back.g||back.h!=C.H){back.h=C.H;back.g=x.createLinearGradient(0,0,0,C.H*.26);back.g.addColorStop(0,'#0a0506a8');back.g.addColorStop(1,'#0a050600')}x.fillStyle=back.g;x.fillRect(0,0,C.W,C.H*.26)}
// fogueiras do acampamento: clarão no chão, línguas de fogo e fagulhas, na resolução da tela
let CL=null;function clarao(){CL=mk(256,256);const c=CL.getContext('2d'),q=c.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,158,70,.42)');q.addColorStop(.25,'rgba(255,140,56,.22)');q.addColorStop(.6,'rgba(255,120,44,.07)');q.addColorStop(1,'rgba(255,110,40,0)');c.fillStyle=q;c.fillRect(0,0,256,256)}
function fires(x,g,C,t){if(!CL)clarao();x.globalCompositeOperation='lighter';for(const s of[0,1]){const X=C.X(g.fx[s]),Y=C.Y(g.fy),e=C.s/g.D,R=175*e*(1+.05*Math.sin(t*9.1+s*2)+.04*Math.sin(t*23+s)+.03*Math.sin(t*3.7));if(X<-R||X>C.W+R)continue;x.drawImage(CL,X-R,Y-R,R*2,R*2);
  // a chama é vista de cima: línguas curtas que sobem um pouco e giram em volta da brasa
  for(let i=0;i<9;i++){const p=(t*(1.5+h1(i,s+3)*.9)+h1(i,s+1))%1,a=i*2.4+Math.sin(t*2.1+i)*.5,r=(3.4+3.6*h1(i,5))*(1-p*.75)*e*1.25,q=Math.sin(p*3.1416),fx=X+(Math.cos(a)*5.5*(1-p*.5)+Math.sin(t*6+i*3)*1.1)*e,fy=Y+(Math.sin(a)*4.5*(1-p*.5)-p*11)*e;x.fillStyle=i%3?`rgba(255,122,34,${.34*q})`:`rgba(255,196,96,${.42*q})`;x.beginPath();x.moveTo(fx,fy-r*2.1);x.quadraticCurveTo(fx+r*1.05,fy-r*.3,fx+r*.75,fy+r*.45);x.quadraticCurveTo(fx,fy+r*1.15,fx-r*.75,fy+r*.45);x.quadraticCurveTo(fx-r*1.05,fy-r*.3,fx,fy-r*2.1);x.fill()}
  for(let i=0;i<7;i++){const p=(t*(.35+.3*h1(i,s+9))+h1(i,s+13))%1;ponto(x,X+((h1(i,17)-.5)*22+Math.sin(t*2.4+i*2)*7*p)*e,Y+(6-p*52)*e,(.55+.5*h1(i,19))*e*(1-p*.5),`rgba(255,${190-90*p|0},${90-50*p|0},${.85*(1-p)})`)}}x.globalCompositeOperation='source-over'}
// ---- câmera ---- mundo -> pixels do canvas. x,y: centro; s: pixels por unidade. Vai suave até o alvo; livre = o jogador mexeu
const Cam={W:1,H:1,w:320,h:100,x:160,y:50,s:4,T:{x:160,y:50,s:4},s0:1,pad:[0,0,0,0],free:null,g:null,wv:1,
 X:v=>(v-Cam.x)*Cam.s+Cam.W/2,Y:v=>(v-Cam.y)*Cam.s+Cam.H/2,ix:p=>(p-Cam.W/2)/Cam.s+Cam.x,iy:p=>(p-Cam.H/2)/Cam.s+Cam.y,
 view(){const w=Cam.W/Cam.s,h=Cam.H/Cam.s;return{x:Cam.x-w/2,y:Cam.y-h/2,w,h}},
 fit(b,max){const[t,r,l,d]=Cam.pad,s=Math.min(max||1e9,(Cam.W-l-r)/b.w,(Cam.H-t-d)/b.h);return{s,x:b.x+b.w/2+(r-l)/2/s,y:b.y+b.h/2-(t-d)/2/s}},
 // mundo novo: refaz o chão para cobrir a vista mais aberta
 world(w,h,wv){Cam.w=w;Cam.h=h;Cam.wv=wv;const f=Cam.fit({x:0,y:0,w,h});Cam.s0=f.s;Cam.g=ground(wv,w,h,Math.max(Cam.W/f.s+2*Math.abs(f.x-w/2),1),Cam.H/f.s+2*Math.abs(f.y-h/2));return f},
 clamp(o){const g=Cam.g;if(!g)return o;o.s=Math.max(o.s,Cam.W/g.w,Cam.H/g.h);const a=Cam.W/2/o.s,b=Cam.H/2/o.s;o.x=Math.max(g.x+a,Math.min(g.x+g.w-a,o.x));o.y=Math.max(g.y+b,Math.min(g.y+g.h-b,o.y));return o},
 look(b,max){Cam.T=Cam.clamp(Cam.fit(b,max))},snap(){Object.assign(Cam,Cam.clamp({...(Cam.free||Cam.T)}))},
 // zoom do jogador em volta de um ponto da tela; volta sozinho ao enquadramento quando afasta tudo
 zoom(k,px,py,max){const s=Math.min(max,Cam.s*k),wx=Cam.ix(px),wy=Cam.iy(py);if(s<=Cam.s0*1.02){Cam.free=null;return}Cam.free=Cam.clamp({s,x:wx-(px-Cam.W/2)/s,y:wy-(py-Cam.H/2)/s});Object.assign(Cam,Cam.free)},
 pan(dx,dy){if(Cam.s<=Cam.s0*1.02&&!Cam.free)return false;Cam.free=Cam.clamp({s:Cam.s,x:Cam.x-dx/Cam.s,y:Cam.y-dy/Cam.s});Object.assign(Cam,Cam.free);return true},
 step(dt,rate=2.6){const t=Cam.free||Cam.T,e=1-Math.exp(-dt*rate),c={s:Cam.s*Math.pow(t.s/Cam.s,e),x:Cam.x+(t.x-Cam.x)*e,y:Cam.y+(t.y-Cam.y)*e};Object.assign(Cam,Cam.clamp(c))}};
// Clima desenhado na resolução da tela: sombra de nuvens, folhas, brasas, neve e corvos. k: pixels por pixel de CSS
let NU=null;const h1=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)};
function nuvem(){NU=mk(640,360);const c=NU.getContext('2d');for(let i=0;i<11;i++){const X=130+380*h1(i,1),Y=120+120*h1(i,2),r=70+60*h1(i,3),g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(8,8,16,.15)');g.addColorStop(1,'rgba(8,8,16,0)');c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2)}}
const ponto=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
function clima(x,W,H,t,wv,k){const b=Top.biome(wv);x.save();x.imageSmoothingEnabled=true;
 if(b!=2){if(!NU)nuvem();for(let i=0;i<2;i++){const w=700*k;x.drawImage(NU,(t*(14+i*6)*k+i*W*.55+wv*180*k)%(W+w)-w,H*(i?.45:-.05)+wv%5*22*k,w,400*k)}}
 if(b==0)for(let i=0;i<15;i++){const X=(t*(16+h1(i,3)*16)*k+h1(i,7)*W)%W,Y=(t*(5+h1(i,5)*8)*k+h1(i,11)*H+Math.sin(t*1.6+i)*8*k)%H,a=t*(1+h1(i,2))+i;x.save();x.translate(X,Y);x.rotate(a);x.scale(1,.35+.65*Math.abs(Math.sin(t*1.9+i)));x.fillStyle=i%3?'#7d7440c0':'#a58c4bc0';x.beginPath();x.ellipse(0,0,3.2*k,1.5*k,0,0,7);x.fill();x.restore()}
 if(b==1)for(let i=0;i<34;i++){const e=i<12,X=((t*(9+h1(i,3)*16)*k+h1(i,7)*W+Math.sin(t+i)*9*k)%W+W)%W,Y=e?H-(t*(16+h1(i,5)*20)*k+h1(i,11)*H)%H:(t*(7+h1(i,5)*11)*k+h1(i,11)*H)%H;if(e){const q=.55+.45*Math.sin(t*5+i);ponto(x,X,Y,3.6*k,`rgba(255,120,40,${.16*q})`);ponto(x,X,Y,1.2*k,`rgba(255,190,90,${.9*q})`)}else ponto(x,X,Y,(.8+.6*h1(i,9))*k,'#8c847da0')}
 if(b==2){const g=Math.sin(t*.3)*8;for(let i=0;i<110;i++){const n=i%3==0,v=n?46:25;ponto(x,((t*(v+h1(i,3)*14)*k+h1(i,7)*W+Math.sin(t*1.3+i)*(7+g*.5)*k)%W+W)%W,(t*(v*.9+h1(i,5)*16)*k+h1(i,11)*H)%H,(n?1.7+h1(i,4):.9+.5*h1(i,4))*k,n?'#f4f8facc':'#d5e0e699')}}
 if(b==3)for(let i=0;i<24;i++){const X=((h1(i,7)*W+Math.sin(t*.6+i*1.7)*28*k+t*5*k)%W+W)%W,Y=H-(t*(9+h1(i,5)*14)*k+h1(i,11)*H)%H,q=.5+.5*Math.sin(t*3+i*2);ponto(x,X,Y,3.4*k,`rgba(220,50,40,${.14*q})`);ponto(x,X,Y,1.3*k,`rgba(225,80,64,${.35+.5*q})`)}
 // corvos: bater de asas e sombra no chão
 if(b!=2)for(let i=0;i<3;i++){const X=(t*(30+i*7)*k+i*W*.4)%(W+110*k)-55*k,Y=H*(.25+i*.22)+Math.sin(t*.4+i*2)*32*k,f=Math.sin(t*7+i*2)*Math.max(0,Math.sin(t*.9+i*1.3)+.35),z=(6.5+i*.7)*k,ave=(dx,dy,c,e)=>{x.save();x.translate(X+dx,Y+dy);x.rotate(.12*Math.cos(t*.4+i*2));x.fillStyle=c;x.beginPath();x.ellipse(0,0,z*.85,z*.24,0,0,7);x.fill();x.beginPath();x.moveTo(-z*.7,0);x.lineTo(-z*1.35,-z*.26);x.lineTo(-z*1.25,z*.26);x.fill();for(const s of[-1,1]){const w=z*(1.55-.5*Math.abs(f))*e;x.beginPath();x.moveTo(z*.42,0);x.quadraticCurveTo(z*.5,s*w*.6,-z*(.1+.35*f),s*w);x.quadraticCurveTo(-z*.25,s*w*.5,-z*.4,0);x.fill()}x.restore()};ave(17*k,24*k,'#00000040',.95);ave(0,0,'#141013',1)}
 x.restore()}
let CA=new Map(),PX=0;const COR=['95,210,184','255,96,76'];
// k: pixels por unidade local; devolve o quadro já girado, com sombra
// tamanhos prontos em escada: a câmera muda de zoom sem recriar bonecos a cada quadro (quem desenha ajusta o resto)
const LAD=[.3,.42,.6,.85,1.2,1.7,2.4,3.4,4.8,6.6,9],step=k=>{for(const v of LAD)if(v>=k*.94)return v;return 9};
// vr (0 a 2): tom da roupa, para a tropa rasa não parecer carimbada
const TOM={20:['','#6b35126b','#f6e3b45e'],0:['','#2a1c1a22','#fff0d824']};
// Rascunhos: cada boneco novo é pintado sempre nas mesmas quatro telas do seu tamanho. Criar telas a cada boneco pesava na luta
const RAS=new Map();function rasc(n){let r=RAS.get(n);if(!r){if(RAS.size>24)RAS.clear();RAS.set(n,r=[0,1,2,3].map(()=>{const c=mk(n,n);c.x2=c.getContext('2d',CPU);return c}))}for(const c of r){const x=c.x2;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,n,n)}return r}
// Bonecos prontos, um por tela e já aparados: a borda vazia do desenho custava mais da metade da tinta gasta por quadro. cota: quantos bonecos novos cabem neste quadro
let FA=new Map(),FP=0,cota=0;const quadro=n=>{cota=n},CPU={willReadFrequently:true};
function guarda(c){const n=c.n,d=new Uint32Array(c.x2.getImageData(0,0,n,n).data.buffer);let x0=n,x1=0,y0=n,y1=0;for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++,i++)if(d[i]>>>24>9){if(k<x0)x0=k;if(k>x1)x1=k;if(j<y0)y0=j;if(j>y1)y1=j}
 if(x1<x0)x0=y0=0,x1=y1=1;const w=x1-x0+1,h=y1-y0+1,o=mk(w,h);o.getContext('2d',CPU).drawImage(c,-x0,-y0);FP+=w*h;return{c:o,n,X:x0,Y:y0,w,h}}
// modo 0: tela inteira e guardada (menus, guia); 1: aparado, respeitando a cota (devolve null se ela acabou); 2: uso único, sem guardar (corpos)
function unit(t,side,q,f,a16,k,fl,rk,bo,vr,modo){const cb=bo&&fo('chefes').ok?CH.indexOf(bo):-1,sp=Sim.T[t].foe?Sim.T[t].spr:-1;if(sp>=0&&!fo('inimigos').ok)return Top.unit(t,side,q,f,a16,k,fl,rk);const ti=T.indexOf(t),fi=FR.indexOf(f);q=Math.min(5,q|0);const row=rk==2?9:rk?(q<2?6:q<4?7:8):q,id=((((((k*20|0)*7+fi)*16+a16)*10+row)*12+(cb>=0?6+cb:sp>=0?20+sp:ti))*2+side)*2+(fl?1:0)+(vr?vr*1e10:0)+(sp>=0||cb>=0?'x':'');if(modo==1){let e=FA.get(id);if(e)return e;if(cota<=0)return null;cota--;if(FP>3e7||FA.size>4000){FA=new Map();FP=0}e=guarda(pinta(t,f,k,fl,rk,vr,a16,q,side,cb,sp,ti,fi,row));FA.set(id,e);return e}
 if(modo==2)return pinta(t,f,k,fl,rk,vr,a16,q,side,cb,sp,ti,fi,row);
 let c=CA.get(id);if(c)return c;if(CA.size>1500||PX>4e7){CA=new Map();PX=0}const r=pinta(t,f,k,fl,rk,vr,a16,q,side,cb,sp,ti,fi,row);c=mk(r.n,r.n);c.getContext('2d').drawImage(r,0,0);c.R=r.R;PX+=r.n*r.n;CA.set(id,c);return c}
function pinta(t,f,k,fl,rk,vr,a16,q,side,cb,sp,ti,fi,row){
 const s=40*k,R=Math.ceil(s*.62)+4,n=R*2;const[c,p,h,o2]=rasc(n),x=c.x2,y=p.x2;y.imageSmoothingQuality='high';y.translate(R,R);y.rotate(a16*Math.PI/8);if(cb>=0){const z=s*.68;cel(y,'chefes',7,cb*7+fi,z)}else if(sp>=0)cel(y,'inimigos',14,(q<2?0:q<4?1:2)*28+fi*4+sp,s);else if(row>5)cel(y,'herois'+side,14,(row-6)*42+fi*6+ti,s);else cel(y,'tropas'+side,21,row*42+fi*6+ti,s);y.setTransform(1,0,0,1,0,0);if(vr){y.globalCompositeOperation='source-atop';y.fillStyle=(TOM[t]||TOM[0])[vr];y.fillRect(0,0,n,n);y.globalCompositeOperation='source-over'}
 if(f!='d'){// luz fixa da tela: o boneco gira, o sol não
  y.globalCompositeOperation='source-atop';const l=k*(rk?11:8),g=y.createLinearGradient(R-l*.7,R-l*.7,R+l*.7,R+l*.7);g.addColorStop(0,'#fff0d226');g.addColorStop(.45,'#fff0d200');g.addColorStop(.55,'#0a071800');g.addColorStop(1,'#0a071830');y.fillStyle=g;y.fillRect(0,0,n,n);y.globalCompositeOperation='source-over';
  const z=h.x2;z.drawImage(p,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#060304';z.fillRect(0,0,n,n);const o=Math.max(1,k*(rk?2.6:t==4?2.4:1.7));{const e=Math.max(.6,k*.24);x.globalAlpha=.42;for(const[a,b]of[[-e,0],[e,0],[0,-e],[0,e]])x.drawImage(h,a,b)}x.globalAlpha=.5;x.drawImage(h,o,o*.8);x.globalAlpha=.25;x.drawImage(h,o*1.5,o*1.25);x.globalAlpha=1}
 // mortos: quase sem cor e mais escuros, para nunca parecerem tropa viva
 if(f=='d'){const o=o2,v=o.x2;v.drawImage(p,0,0);y.globalCompositeOperation='saturation';y.globalAlpha=.6;y.fillStyle='#777';y.fillRect(0,0,n,n);y.globalAlpha=1;y.globalCompositeOperation='destination-in';y.drawImage(o,0,0)}
 if(fl||f=='d'){y.globalCompositeOperation='source-atop';y.fillStyle=f=='d'?'#160b0a4d':rk?'#fff0d655':'#fff0d6a0';y.fillRect(0,0,n,n)}
 x.drawImage(p,0,0);c.R=R;c.n=n;return c}
// brilho da cor do time no chão. É desenhado antes de todos os bonecos: assim nunca cai como névoa por cima do vizinho
const HA=[];function halo(x,a,b,k,side,t,rk){let h=HA[side];if(!h){h=HA[side]=mk(128,128);const c=h.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,`rgba(${COR[side]},.30)`);g.addColorStop(.62,`rgba(${COR[side]},.18)`);g.addColorStop(1,`rgba(${COR[side]},0)`);c.fillStyle=g;c.fillRect(0,0,128,128)}const r=k*(rk?12:t==4||t==12?9.5:7.6);x.drawImage(h,a-r,b-r,r*2,r*2)}
// ---- restos da luta ---- poça, escudo, lança partida, espada e elmo desenhados uma só vez na camada dos corpos
function caco(x,X,Y,r,t,side){const R=Math.random,a=R()*6.3;x.save();x.translate(X,Y);
 const g=x.createRadialGradient(0,0,0,0,0,r*1.05);g.addColorStop(0,'#3a0c0c9c');g.addColorStop(.55,'#2e0a0b6b');g.addColorStop(1,'#2a090a00');x.save();x.rotate(a);x.scale(1,.62);x.fillStyle=g;x.fillRect(-r*1.1,-r*1.1,r*2.2,r*2.2);x.restore();if(R()>.5){x.restore();return}
 x.translate((R()-.5)*r*1.5,(R()-.5)*r*1.5);x.rotate(a);const u=r/10,ln=(w,c,...p)=>{x.strokeStyle=c;x.lineWidth=w*u;x.beginPath();x.moveTo(p[0]*u,p[1]*u);for(let i=2;i<p.length;i+=2)x.lineTo(p[i]*u,p[i+1]*u);x.stroke()},k=t==6?(R()<.5?0:2):t==20||t==8?1:t==12?3:R()<.45?1:R()<.6?0:3;x.lineCap='round';x.shadowColor='#000a';x.shadowBlur=u*1.5;x.shadowOffsetY=u*.7;
 if(k==0){x.fillStyle=side?'#7a2320':'#1f6157';x.beginPath();x.arc(0,0,3.6*u,0,7);x.fill();x.shadowColor='#0000';x.lineWidth=.8*u;x.strokeStyle='#8d8577';x.stroke();x.fillStyle='#a79e8c';x.beginPath();x.arc(0,0,1.1*u,0,7);x.fill();ln(.5,'#0006',-3,-1,2.6,1.8)}
 else if(k==1){ln(1.1,'#6e5233',-7,0,-1,.4);ln(1.1,'#7d5f3c',1,1.6,6.5,3.4);ln(1.5,'#a9adac',6.5,3.4,8.6,4.1)}
 else if(k==2){ln(1.4,'#9aa1a3',-1,0,6.5,0);ln(1.2,'#6e5233',-3.6,0,-1.4,0);ln(1.1,'#a5803f',-1.2,-1.5,-1.2,1.5)}
 else{x.fillStyle='#878d8e';x.beginPath();x.arc(0,0,2.4*u,3.4,6.2);x.closePath();x.fill();ln(.9,'#5b5f61',-2.6,-.4,2.6,-.4)}
 x.restore()}
window.Campo={quadro,get prontos(){return FA.size},ok,clima,caco,ahead,back,fires,unit,halo,step,ground,Cam,get ready(){return !!pronto()}};
})();
