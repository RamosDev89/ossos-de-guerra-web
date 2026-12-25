// Cenários grandes em pixel art (320x180): menu, fortaleza que cresce e balcão da loja.
(function(){
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],by=(x,y)=>(B[(y&3)*4+(x&3)]+.5)/16;
const h2=(i,j)=>{let n=Math.imul(i*374761+j*668265+91,1274126177);n^=n>>>15;n=Math.imul(n,2246822519);return((n^n>>>13)>>>0)/4294967296};
const mk=()=>{const c=document.createElement('canvas');c.width=320;c.height=180;return c};
let X;const r=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
// degradê vertical com pontilhado entre as cores
const grad=(x,y,w,h,C)=>{for(let j=0;j<h;j++){const v=j/h*(C.length-1);for(let i=0;i<w;i++){const k=Math.min(C.length-1,Math.floor(v+by(x+i,y+j)));X.fillStyle=C[k];X.fillRect(x+i,y+j,1,1)}}};
const disc=(cx,cy,R,f)=>{for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j)/R;if(d<=1){const c=f(i,j,d);if(c){X.fillStyle=c;X.fillRect(cx+i,cy+j,1,1)}}}};
// clarão pontilhado em volta de uma luz
const glow=(cx,cy,R,c,s=.5)=>{X.fillStyle=c;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j)/R;if(d<1&&(1-d)*s>by(cx+i,cy+j))X.fillRect(cx+i,cy+j,1,1)}};
const tri=(x,y,w,h,c,c2)=>{for(let j=0;j<h;j++){const k=Math.round(w/2*(j+1)/h);r(x+w/2-k,y+j,k,1,c);r(x+w/2,y+j,k,1,c2||c)}};
const poly=(P,f)=>{const ys=P.map(p=>p[1]),a=Math.floor(Math.min(...ys)),b=Math.ceil(Math.max(...ys));for(let y=a;y<b;y++){const s=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length];if(p[1]>y+.5!=q[1]>y+.5)s.push(p[0]+(y+.5-p[1])/(q[1]-p[1])*(q[0]-p[0]))});s.sort((m,n)=>m-n);for(let k=0;k+1<s.length;k+=2)for(let x=Math.round(s[k]);x<Math.round(s[k+1]);x++){X.fillStyle=typeof f=='function'?f(x,y):f;X.fillRect(x,y,1,1)}}};
const wood=(x,y,w,h,C=['#3b2618','#4d3220','#5f4029'])=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++){const p=Math.floor(i/5),v=h2(p,Math.floor(j/9)+7),g=i%5==0?0:v+h2(x+i,Math.floor((y+j)/4))*.4>.85?2:1;r(x+i,y+j,1,1,C[g])}};
const stone=(x,y,w,h,C=['#262027','#3a3239','#4a4149','#5d525a'])=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const row=Math.floor(j/4),o=row%2*4,m=j%4==3||(i+o)%8==7,v=h2(Math.floor((i+o)/8)+x,row+y);r(x+i,y+j,1,1,m?C[0]:i<2?C[3]:v>.7?C[2]:C[1])}};
const skull=(x,y,s=1)=>{r(x+s,y,5*s,s,'#d9c9a5');r(x,y+s,7*s,3*s,'#e6dabb');r(x+4*s,y+s,3*s,3*s,'#b9a583');r(x+s,y+2*s,2*s,2*s,'#1a1013');r(x+4*s,y+2*s,2*s,2*s,'#1a1013');r(x+s,y+4*s,5*s,2*s,'#a8946f');r(x+2*s,y+5*s,s,s,'#1a1013');r(x+4*s,y+5*s,s,s,'#1a1013')};
const banner=(x,y,h,c,c2,t=0)=>{r(x,y,1,h,'#1d1214');r(x-1,y,3,1,'#c9a35a');for(let i=1;i<12;i++){const o=Math.round(Math.sin(i*.6+t)*1);r(x+i,y+2+o,1,i>8&&i%2?5:8,i%4<2?c:c2)}};

/* ---------- menu: campo de guerra ao anoitecer, com um dado de osso colossal ---------- */
const P20=[[238,58],[282,82],[284,128],[244,156],[200,134],[196,88]];
function die20(){
 const v=P20,m=[[214,84],[266,92],[238,132]],F=[[v[0],m[0],m[1],'#e9dcbb'],[v[0],v[5],m[0],'#f6ecd0'],[v[0],m[1],v[1],'#c6b48e'],[v[5],v[4],m[0],'#dccca6'],[m[0],v[4],m[2],'#c9b891'],[m[0],m[2],m[1],'#efe3c4'],[m[1],m[2],v[2],'#9c8763'],[v[1],m[1],v[2],'#85714f'],[v[4],v[3],m[2],'#8d7956'],[m[2],v[3],v[2],'#6b583d']];
 poly(v.map(([x,y])=>[x+16,y+15]),'#0c0709');
 for(const[a,b,c,col]of F){const q=hexd(col);poly([a,b,c],(x,y)=>{const n=h2(x>>1,y>>1)*.16+h2(x>>3,y>>2)*.12-.12+(by(x,y)-.5)*.08;return rgb(q,1+n)})}
 const ln=(a,b,c)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let i=0;i<=n;i++)r(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,1,1,c)};
 for(const[a,b]of[[v[0],m[0]],[v[0],m[1]],[v[5],m[0]],[v[4],m[0]],[v[4],m[2]],[v[3],m[2]],[v[2],m[2]],[v[2],m[1]],[v[1],m[1]],[m[0],m[1]],[m[1],m[2]],[m[2],m[0]]])ln(a,b,'#54432f');
 v.forEach((a,i)=>{ln(a,v[(i+1)%6],'#120c0d')});ln([238,59],[198,89],'#fff8e0');
 // rachadura e o número 1 gravado
 [[262,64],[258,70],[261,76],[256,83],[258,90]].reduce((a,b)=>(ln(a,b,'#2a1c16'),b));
 for(const[x,y,w,h]of[[237,95,5,22],[233,98,4,3],[232,116,15,4]]){r(x+1,y+1,w,h,'#fff3d0');r(x,y,w,h,'#7a1f22')}}
const hexd=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),rgb=(q,k)=>`rgb(${q.map(v=>Math.max(0,Math.min(255,v*k|0)))})`;
let T0=null;
function titleBase(){const c=mk();X=c.getContext('2d');
 grad(0,0,320,112,['#130b14','#1f1019','#35141d','#571d20','#8a3222','#bd5a2c','#dd8f4a']);
 disc(150,92,30,(i,j,d)=>d>.93?by(i+40,j+40)>.5?'#f2b765':null:j>6&&by(i+40,j+40)>.55?'#e79a4e':'#f8d58c');
 for(const[y,x,w]of[[70,96,70],[74,132,90],[84,60,100],[88,150,80],[50,200,60],[36,30,80]])for(let i=0;i<w;i++)if(h2(i>>2,y)>.2)r(x+i,y+(h2(i>>3,y)>.5),1,1+(h2(i>>4,y)>.5),y>64?'#a8452a':'#481922');
 // montanhas, castelo sitiado e fumaça
 for(let x=0;x<320;x++){const a=96-Math.abs(Math.sin(x/37+1)*14+Math.sin(x/13)*4),b=104-Math.abs(Math.sin(x/23+2)*9+Math.sin(x/7)*2);r(x,a,1,40,'#5b2324');r(x,b,1,30,'#3f191e')}
 const cs='#1e0f14';r(56,82,62,26,cs);for(const[x,w,y]of[[52,11,66],[68,8,74],[80,16,54],[100,9,70],[112,10,62]]){r(x,y,w,50,cs);for(let i=0;i<w;i+=3)r(x+i,y-2,2,2,cs);r(x+w-1,y,1,40,'#6d2a22')}tri(78,40,20,14,cs);
 for(const[x,y]of[[86,64],[88,74],[56,76],[116,72],[104,80]]){r(x,y,2,3,'#f6b04a')}glow(74,84,16,'#d8662c',.5);r(70,78,8,6,'#f0903a');r(72,75,4,4,'#ffd070');
 for(let i=0;i<150;i++){const k=i/150,x=74-k*50+Math.sin(k*9)*5,y=74-k*70;X.globalAlpha=.5*(1-k);disc(Math.round(x),Math.round(y),3+Math.round(k*8),(a,b)=>by(a+20,b+20)>.45?'#170b11':null);X.globalAlpha=1}
 // fileiras do exército em marcha
 grad(0,106,320,74,['#331519','#26110f','#1d0e10','#140a0c','#0d0708']);
 for(let k=0;k<4;k++){const y=108+k*7,c=['#42191c','#30141a','#221015','#170b0f'][k];for(let x=-4+k*3;x<(k<2?300:190);x+=5+k){const o=h2(x,k)*2|0;r(x,y+o,2+(k>1),5+k*2,c);r(x,y-2+o,2,2,k>1?'#584048':c);if(h2(x,k+9)>.35)r(x+3,y-11-k*2+o,1,14+k*2,c);if(h2(x,k+9)>.35&&k>1)r(x+3,y-12-k*2+o,1,2,'#a06a4a')}}
 r(0,148,320,32,'#0d0708');for(let x=0;x<320;x++){const y=146-Math.sin(x/320*3.1)*3-h2(x>>2,3)*2-(x>170?Math.sin((x-170)/150*3)*7:0);r(x,y,1,40,'#0d0708');if(h2(x,5)>.55)r(x,y,1,1,'#5a2a20');if(h2(x,8)>.8)r(x,y-2,1,2,'#0d0708')}
 die20();
 for(let x=188;x<298;x++){const y=147-Math.sin((x-188)/110*3.1)*5+h2(x>>1,4)*3;r(x,y,1,40,'#0d0708');if(h2(x,6)>.5)r(x,y,1,1,'#6b3324')}
 // despojos em primeiro plano
 skull(176,152,2);skull(294,150,2);skull(214,160,1);skull(262,163,1);
 poly([[300,96],[303,96],[303,150],[300,150]],'#8d979d');r(303,96,1,54,'#3c4148');r(294,104,15,3,'#8a6426');r(300,88,3,8,'#5b4128');r(300,86,3,2,'#c9a35a');
 T0=c}
const em=Array.from({length:46},(_,i)=>[h2(i,1)*320,h2(i,2)*180,.3+h2(i,3),h2(i,4)*7]);
function title(c,t,still){if(!T0)titleBase();if(c.width!=320){c.width=320;c.height=180}X=c.getContext('2d');X.drawImage(T0,0,0);const q=still?0:t;
 for(const[x,y,h,a,b]of[[22,102,34,'#8e2a26','#641b20'],[142,110,34,'#2f7a6c','#1f5249'],[168,104,30,'#8e2a26','#641b20'],[96,108,30,'#2f7a6c','#1f5249']])banner(x,y,h,a,b,q*3+x);
 for(const[x,y,v,p]of em){const Y=(y-q*9*v+3600)%180,Z=(x+Math.sin(q*.7+p)*8+q*4*v)%320;r(Z,Y,1,1,Math.sin(q*3+p)>.2?'#ffb55a':'#b5482a')}
 const f=Math.floor(q*8)%3;r(72+f,72-f,2,4,'#ffd070')}

/* ---------- fortaleza ---------- */
// [centro x, base y, largura, altura]; também define onde o jogador toca
const LOT={ouro:[44,92,46,56],band:[118,92,40,66],sorte:[192,92,48,50],recruta:[272,92,52,58],vida:[46,166,62,52],mao:[126,166,56,42],dano:[204,166,58,52],bolsa:[280,166,54,46]};
const tierOf=(l,m)=>!l?0:l>=m?3:l/m>.34?2:1;
const win=(x,y,on)=>{r(x,y,3,4,'#120c0d');if(on){r(x,y,3,4,'#e08a34');r(x+1,y+1,1,3,'#ffd98a')}};
function roof(x,y,w,h,t){const C=t>2?['#8e2a26','#5d181d']:t>1?['#4a4149','#2c252b']:['#7a5a36','#4d3622'];tri(x-3,y-h,w+6,h,C[0],C[1]);for(let j=2;j<h;j+=3)r(x+w/2-(w/2+3)*j/h,y-h+j,(w+6)*j/h,1,'#0008');r(x-3,y,w+6,1,'#120c0d')}
function ruin(cx,by0,w){for(let i=0;i<w;i++)if(h2(i>>2,cx)>.45)r(cx-w/2+i,by0-1-(h2(i>>2,cx+3)*5|0),1,6,h2(i,2)>.5?'#3a3037':'#2a2228');r(cx-w/3,by0-13,2,13,'#3b2618');r(cx+w/4,by0-9,2,9,'#3b2618');r(cx-w/3-2,by0-11,8,1,'#4d3220');for(let i=0;i<7;i++)r(cx-w/2+h2(i,cx)*w,by0+1+h2(i,4)*3,2,1,'#4a4149')}
const DR={
 vida(x,y,t,q){const w=[0,40,50,58][t],h=[0,18,24,28][t],a=x-w/2;(t>1?stone:wood)(a,y-h,w,h);roof(a,y-h,w,[0,12,15,18][t],t);r(x-5,y-12,10,12,'#120c0d');r(x-4,y-11,8,11,'#2c1b14');for(let i=0;i<t+1;i++)win(a+5+i*(w-13)/t,y-h+5,1);r(a+w-8,y-9,5,9,'#59636b');r(a+w-7,y-8,3,5,'#8e2a26');if(t>2){banner(a+2,y-h-30,26,'#3f9c8a','#22675c',q);banner(a+w-4,y-h-30,26,'#3f9c8a','#22675c',q+1)}},
 dano(x,y,t,q){const w=[0,38,46,54][t],h=[0,18,24,28][t],a=x-w/2;(t>1?stone:wood)(a,y-h,w,h);roof(a,y-h,w,[0,10,13,16][t],t);const n=t>2?2:1;for(let k=0;k<n;k++){const c=a+w-12-k*(w-22);stone(c,y-h-22-t*2,8,26);r(c,y-h-23-t*2,8,2,'#120c0d');for(let i=0;i<16;i++){const g=(i+q*2)%16;r(c+3+Math.sin(g*.6+k)*2,y-h-26-g*1.6,2+g/5,2,by(i,k)>.4?'#4a4149':'#322a30')}}
  r(x-9,y-15,16,15,'#120c0d');r(x-7,y-12,12,12,'#8a2f1c');r(x-5,y-8-(Math.floor(q*7)%2),8,8,'#e0742c');r(x-3,y-5,4,5,'#ffd070');glow(x-1,y-4,18,'#d8662c',.35);r(a+3,y-6,8,2,'#aeb8bf');r(a+5,y-4,4,4,'#59636b')},
 mao(x,y,t,q){const w=[0,38,46,54][t],a=x-w/2;for(let i=0;i<w;i+=4)r(a+i,y-7,2,8,t>1?'#5d525a':'#5f4029');r(a,y-5,w,1,'#7a5a36');X.fillStyle='#4a3a2a';X.fillRect(a+3,y-3,w-6,3);for(let i=0;i<=t;i++){const c=a+9+i*(w-16)/Math.max(1,t);r(c,y-18,2,17,'#5b4128');r(c-4,y-14,10,2,'#5b4128');r(c-2,y-15,6,8,'#a08455');r(c-1,y-20,4,4,'#c9ae76')}if(t>1){r(x-9,y-34,18,16,'#120c0d');r(x-8,y-33,16,14,'#e6dabb');r(x+3,y-33,5,14,'#a8946f');for(const[i,j]of[[-5,-30],[0,-26],[-5,-22]])r(x+i,y+j,3,3,'#7a1f22')}if(t>2){banner(a,y-36,34,'#c9a35a','#8a6426',q);banner(a+w-8,y-36,34,'#c9a35a','#8a6426',q+2)}},
 bolsa(x,y,t,q){const w=[0,32,42,50][t],h=[0,16,22,28][t],a=x-w/2;stone(a,y-h,w,h);r(a-2,y-h-3,w+4,4,'#5d525a');r(a-2,y-h-3,w+4,1,'#8d828a');if(t>2){disc(x,y-h-3,13,(i,j)=>j>0?null:i<-3?'#f0cb6c':i>5?'#8a6426':'#d19f3f');r(x-1,y-h-20,2,5,'#ffe6a3')}else for(let i=0;i<w;i+=6)r(a+i,y-h-6,4,3,'#4a4149');disc(x,y-9,8,(i,j,d)=>d>.8?'#120c0d':d>.55?'#8a6426':i+j<0?'#d19f3f':'#a87a2c');r(x-1,y-13,2,8,'#3b2618');r(x-4,y-10,8,2,'#3b2618');for(let i=0;i<t*5;i++)r(a+w+1+(i%4)*2-i/4,y-1-(i/4|0)*2,2,1,i%2?'#ffd98a':'#d19f3f')},
 ouro(x,y,t,q){const w=[0,20,24,28][t],h=[0,26,36,42][t],a=x-w/2;(t>1?stone:wood)(a,y-h,w,h);roof(a,y-h,w,[0,11,14,16][t],t);for(let i=0;i<t;i++)win(x-1,y-h+6+i*11,1);r(x-4,y-9,8,9,'#120c0d');if(t>1){stone(a+w,y-18,13,18);roof(a+w,y-18,13,7,t);win(a+w+5,y-12,1)}r(a-10,y-10,9,1,'#e6dabb');r(a-9,y-9,7,6,'#cdbd9c');r(a-8,y-7,5,1,'#7a1f22');r(a-8,y-5,5,1,'#7a1f22');r(a-6,y-3,1,3,'#5b4128')},
 band(x,y,t,q){const w=[0,12,20,26][t],h=[0,8,16,22][t];stone(x-w/2,y-h,w,h);const H=[0,34,42,48][t];r(x-1,y-h-H+8,2,H-8,'#7a5a36');r(x-2,y-h-H+6,4,3,'#c9a35a');const W=[0,16,22,28][t];for(let i=0;i<W;i++){const o=Math.round(Math.sin(i*.45+q*3)*1.4),hh=[0,12,16,20][t]-(i>W-5?(i%3)*2:0);r(x+1+i,y-h-H+10+o,1,hh,i%6<3?'#c23a34':'#8e2a26')}skull(x+W/2-3,y-h-H+[0,12,14,16][t]+Math.round(Math.sin(W*.22+q*3)*1.4),1);if(t>2){r(x-w/2-6,y-9,3,9,'#5b4128');r(x-w/2-7,y-13,5,4,'#ffb55a');r(x+w/2+4,y-9,3,9,'#5b4128');r(x+w/2+3,y-13,5,4,'#ffb55a')}},
 sorte(x,y,t,q){const n=[0,3,5,7][t];for(let i=0;i<n;i++){const c=x-22+i*44/(n-1),h=10+t*4+h2(i,x)*6;stone(Math.round(c-3),Math.round(y-h),6,Math.round(h))}if(t>1)r(x-24,y-24-t*2,48,4,'#4a4149');r(x-7,y-7,14,7,'#120c0d');stone(x-6,y-6,12,6);const o=Math.round(Math.sin(q*1.6)*2),R=2+t*2;glow(x,y-15+o,R*3+4,'#3f9c8a',.55);poly([[x,y-15-R*1.6+o],[x+R,y-15+o],[x,y-15+R*1.6+o],[x-R,y-15+o]],i=>i<x?'#b8f5e2':'#4fb49e')},
 recruta(x,y,t,q){const w=[0,30,40,50][t],h=[0,22,28,34][t],a=x-w/2;(t>1?stone:wood)(a,y-h,w,h);for(let i=0;i<w;i+=6)r(a+i,y-h-3,4,3,t>1?'#5d525a':'#5f4029');if(t>1)for(const c of[a-4,a+w-6]){stone(c,y-h-9,10,h+9);for(let i=0;i<10;i+=4)r(c+i,y-h-12,3,3,'#5d525a')}r(x-8,y-18,16,18,'#120c0d');r(x-7,y-20,14,2,'#120c0d');for(let i=0;i<4;i++)r(x-7+i*4,y-18,1,t>2?6:11,'#59636b');for(let i=0;i<t*2;i++){const c=x-14+i*6;r(c,y+1,3,6,'#22675c');r(c,y-1,3,2,'#aeb8bf');r(c+3,y-7,1,14,'#7a5a36')}if(t>2)banner(x-1,y-h-22,20,'#3f9c8a','#22675c',q)}};
let F0=null;
function fortBase(){const c=mk();X=c.getContext('2d');grad(0,0,320,80,['#0e0b16','#15101d','#241725','#3d1f29','#5f2c2b']);
 disc(238,24,13,(i,j,d)=>i+j>9?'#b9a98e':h2(i>>2,j>>2)>.75?'#cbbb9d':'#ece0c4');for(let i=0;i<50;i++)r(h2(i,1)*320,h2(i,2)*46,1,1,h2(i,3)>.6?'#8d7f92':'#4a3f52');
 for(let x=0;x<320;x++)r(x,58-Math.abs(Math.sin(x/41+.6)*13+Math.sin(x/17)*4),1,40,'#2a1720');
 stone(0,62,320,24,['#1a151b','#282128','#312930','#3a3139']);for(let x=0;x<320;x+=9)r(x,58,6,5,'#282128');
 grad(0,84,320,96,['#2c211f','#352722','#3b2b24','#34261f','#271c19']);for(let i=0;i<420;i++){const x=h2(i,5)*320,y=86+h2(i,6)*94;r(x,y,h2(i,7)>.7?3:2,1,h2(i,8)>.5?'#4a372c':'#231816')}
 // caminho de pedra e degrau entre os dois pátios
 stone(0,108,320,5,['#1d171c','#332b31','#3f363c','#4d434a']);for(let j=108;j<180;j+=3){const w=16+(j-108)*.2;for(let i=-w;i<w;i+=6)r(164+i+(j%2)*2,j,5,2,h2(i,j)>.5?'#4d423f':'#41372f')}
 for(const x of[4,86,234,314]){r(x,112,2,12,'#3b2618');r(x-1,109,4,4,'#ffb55a')}F0=c}
function fort(c,lv,max,t,still){if(!F0)fortBase();if(c.width!=320){c.width=320;c.height=180}X=c.getContext('2d');X.drawImage(F0,0,0);const q=still?0:t;
 for(const k in LOT){const[x,y,w]=LOT[k],T=tierOf(lv[k]|0,max[k]||1);X.fillStyle='rgba(8,4,5,.4)';X.fillRect(x-w/2+3,y-1,w+3,4);T?DR[k](x,y,T,q):ruin(x,y,w)}
 for(const x of[5,87,235,315])glow(x,111,11,'#e08a34',.3+Math.sin(q*9+x)*.06)}

/* ---------- loja: tenda do mercador ---------- */
let S0=null;
function shop(c){if(!S0){const k=mk();X=k.getContext('2d');grad(0,0,320,100,['#160d10','#24141a','#2e1a1d','#3a2221']);
 for(let x=0;x<320;x++){const f=(x%40)/40,v=Math.sin(f*Math.PI);for(let y=0;y<16+v*7;y++)r(x,y,1,1,(Math.floor(x/40)%2?['#6d1f22','#8e2a26']:['#a08a66','#c4ad84'])[v+by(x,y)*.6>.95?1:0]);r(x,16+v*7,1,2,'#120c0d')}
 for(const[x,w]of[[8,82],[230,82]])for(const y of[46,72]){wood(x,y,w,4);r(x,y+4,w,2,'#120c0d');for(let i=4;i<w-9;i+=10+h2(i,y)*4|0){const v=h2(i,y+x),z=x+i;if(v<.3)skull(z,y-6);else if(v<.55){r(z+1,y-9,4,9,v<.42?'#2f6b62':'#7a1f22');r(z+2,y-11,2,3,'#a08a66');r(z+1,y-8,1,6,'#d9c9a5')}else if(v<.78){r(z,y-7,7,7,'#5b4128');r(z,y-5,7,1,'#c9a35a')}else{r(z,y-8,6,8,'#cdbd9c');r(z+4,y-8,2,8,'#8f7b62');r(z+1,y-6,2,2,'#1a1013');r(z+3,y-3,2,2,'#1a1013')}}}
 // mercador encapuzado, só o queixo e as mãos na luz
 poly([[134,98],[138,62],[147,42],[160,34],[173,42],[182,62],[186,98]],(x,y)=>x<150?'#5a4030':x<166?'#46302a':'#2c1d1c');poly([[148,62],[150,49],[160,42],[170,49],[172,62],[160,68]],'#0d0708');r(154,60,10,4,'#9a6f50');r(156,63,7,2,'#6e4a38');r(154,55,3,1,'#c98a4a');r(163,55,3,1,'#c98a4a');r(138,90,14,7,'#9a6f50');r(168,90,14,7,'#7a543f');for(let i=0;i<4;i++){r(139+i*3,95,2,4,'#b98a68');r(169+i*3,95,2,4,'#8d6148')}
 for(const x of[112,208]){r(x,18,1,14,'#120c0d');glow(x,38,34,'#a8552a',.4);r(x-4,32,9,11,'#120c0d');r(x-3,33,7,9,'#e08a34');r(x-1,35,3,6,'#ffe09a')}
 // balcão coberto por pano escuro, onde ficam as mercadorias
 wood(0,98,320,6,['#4d3220','#6b4a2e','#8a6540']);r(0,104,320,2,'#120c0d');for(let y=106;y<180;y++)for(let x=0;x<320;x++){const f=Math.sin(x/11)*.5+Math.sin(x/29)*.4;r(x,y,1,1,f+by(x,y)*.7>.55?'#4a1a20':f+by(x,y)*.6<-.25?'#260e13':'#371319')}for(let x=0;x<320;x+=8){r(x,106,8,2,'#c9a35a');r(x+2,108,4,2,'#8a6426')}
 S0=k}c.width=320;c.height=180;c.getContext('2d').drawImage(S0,0,0)}

/* ---------- letreiro: letras de osso ---------- */
const FT={O:['.####.','##..##','##..##','##..##','##..##','##..##','.####.'],S:['.#####','##....','##....','.####.','....##','....##','#####.'],D:['#####.','##..##','##..##','##..##','##..##','##..##','#####.'],E:['######','##....','##....','#####.','##....','##....','######'],G:['.#####','##....','##....','##.###','##..##','##..##','.#####'],U:['##..##','##..##','##..##','##..##','##..##','##..##','.####.'],R:['#####.','##..##','##..##','#####.','####..','##.##.','##..##'],A:['.####.','##..##','##..##','######','##..##','##..##','##..##']};
FT.F=['######','##....','##....','#####.','##....','##....','##....'];FT.W=['##..##','##..##','##..##','######','######','######','##..##'];
function logo(c){const L=[['OSSOS',4],['DE',2],['GUERRA',4]];c.width=141;c.height=79;X=c.getContext('2d');
 const w=(s,k,x,y)=>{[...s].forEach((ch,n)=>{const g=FT[ch],q=(i,j)=>g[j]&&g[j][i]=='#';for(const m of[0,1])for(let j=0;j<7*k;j++)for(let i=0;i<6*k;i++){if(!q(i/k|0,j/k|0))continue;const a=x+n*7*k+i,b=y+j;if(!m){r(a-1,b-1,3,4,'#0d0708');continue}const up=!q(i/k|0,(j-1)/k|0)||j<1,dn=!q(i/k|0,(j+1)/k|0),cr=h2(a>>1,b>>1);r(a,b,1,1,up?'#fff6dc':dn?'#7d6748':cr>.93?'#5b4630':j/(7*k)+by(a,b)*.3>.75?'#b8a27a':'#e2d4b0')}})};
 w('ODDS',5,2,2);w('OF',2,4,54);w('WAR',5,37,41)}
window.Stage={title,fort,shop,logo,LOT,tierOf};
})();
