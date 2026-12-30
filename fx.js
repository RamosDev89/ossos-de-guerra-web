// Efeitos da batalha: poeira, sangue, faíscas, corpos e tremor. Tudo em pixels inteiros e memória fixa.
// Uso: Fx.reset(W,H,wave) | Fx.emit(tipo,{x,y,a,side,k,t,q,rk}) | Fx.update(dt) | Fx.under(ctx,Z) | Fx.over(ctx,Z) | Fx.shake()
//  a = ângulo do golpe (de quem bate para quem apanha); em death, a direção para onde o corpo cai.
(function(){
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},R=Math.random,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// tipos de partícula: 0 faísca, 1 sangue, 2 poeira, 3 lasca, 4 brasa que sobe, 5 cinza que cai
const N=720,X=new Float32Array(N),Y=new Float32Array(N),H=new Float32Array(N),VX=new Float32Array(N),VY=new Float32Array(N),VH=new Float32Array(N),L=new Float32Array(N),M=new Float32Array(N),K=new Uint8Array(N),C=new Uint8Array(N),S=new Uint8Array(N);
let n=0,W=1,HH=1,Zz=1,bio=0,dc=null,dx=null,trauma=0,T=0,end=0,endT=0,endX=0,endY=0,acc=0,vig=null,smoke=null;
const bud={spark:0,dust:0,spawn:0},CAP={spark:26,dust:30,spawn:16},RATE={spark:260,dust:125,spawn:260}; // teto de emissão por segundo
const rings=Array.from({length:8},()=>({on:0,x:0,y:0,t:0,T:1,r:0,c:'',w:1})),aura=Array.from({length:16},()=>({x:0,y:0,k:1,s:0})),bossT={t:0,x:0,y:0,k:1};let na=0,cells=null,cw=1;
const sh={x:0,y:0};let ux=1;// ux: pixels da camada por pixel do desenho antigo; as medidas miúdas crescem com ele
const SPK=['#fff3cf','#f3c56a','#d5742c'],BLD=[['#a52a2a','#6e1a1d'],['#a52a2a','#6a181b'],['#a3262a','#7d1d22'],['#b03434','#7a1c22']],CHP=['#94703f','#8d979d','#5d4a36','#dca943'],EMB=['#ffd873','#e8843a','#a83f18'];
const DST=['125,114,83','182,162,140','214,224,230','184,146,128'],STAIN=[['#3c1512','#54191a'],['#33100f','#4c1717'],['#6a2a30','#8a2f35'],['#12060a','#3d0d14']],DARK=['#1f2418','#0e0c0c','#4b5864','#10070c'];
// nuvens de poeira pintadas: 4 formas macias por terreno, que crescem e somem
function mkSmoke(){smoke=[];for(let s=0;s<4;s++){const c=mk(96,96),x=c.getContext('2d');x.scale(2,2);for(let i=0;i<13;i++){const a=i*2.4+s,d=Math.sqrt(i/13)*13,X=24+Math.cos(a)*d,Y=24+Math.sin(a)*d*.85,r=7+((i*7+s*5)%6),g=x.createRadialGradient(X-r*.2,Y-r*.3,0,X,Y,Math.min(r,23-Math.max(Math.abs(X-24),Math.abs(Y-24))+6)),v=i%3?0:18;g.addColorStop(0,`rgba(${DST[bio].split(',').map(k=>Math.min(255,+k+v))},.34)`);g.addColorStop(1,`rgba(${DST[bio]},0)`);x.fillStyle=g;x.fillRect(0,0,48,48)}smoke.push(c)}}
// moldura escura da derrota, pontilhada, montada uma única vez por tamanho
function mkVig(){vig=mk(240,135);const x=vig.getContext('2d'),im=x.createImageData(240,135),D=new Uint32Array(im.data.buffer);for(let j=0;j<135;j++)for(let i=0;i<240;i++){const e=Math.hypot((i/240-.5)*1.7,(j/135-.5)*1.9);D[j*240+i]=(Math.max(0,Math.min(200,(e-.5)*330))<<24|10<<16|5<<8|8)>>>0}x.putImageData(im,0,0)}
// terra pisoteada: mancha larga e mole no chão
function mud(x,y,r,a){if(!room(x,y,3))return;dx.globalAlpha=a;dx.fillStyle=mud.g[bio]=mud.g[bio]||(()=>{const g=dx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,['#1d1709','#120c0a','#3f4a54','#160a0c'][bio]);g.addColorStop(1,['#1d170900','#120c0a00','#3f4a5400','#160a0c00'][bio]);return g})();dx.save();dx.translate(x,y);dx.rotate(R()*3);dx.scale(r,r*.6);dx.fillRect(-1,-1,2,2);dx.restore();dx.globalAlpha=1}mud.g=[];
function reset(w,h,wave,z){if(Fx.clean)Fx.clean();W=w|0;HH=h|0;Zz=z||HH*.0023;ux=Math.max(1,Zz/1.76);if(!dc){dc=mk(W,HH);dx=dc.getContext('2d')}if(dc.width!=W||dc.height!=HH){dc.width=W;dc.height=HH;vig=null}else dx.clearRect(0,0,W,HH);
 const b=wave&&window.Top?Top.biome(wave):bio;if(b!=bio||!smoke){bio=b;mkSmoke()}n=0;na=0;trauma=0;end=0;endT=0;acc=0;bossT.t=0;sh.x=sh.y=0;for(const r of rings)r.on=0;for(const b in bud)bud[b]=CAP[b];
 cw=Math.max(6,Math.round(9*Zz));const gw=Math.ceil(W/cw)+1,sz=gw*(Math.ceil(HH/cw)+1);cells=cells&&cells.length==sz?cells.fill(0):new Uint8Array(sz)}
function add(k,x,y,h,vx,vy,vh,l,c,s){if(n>=N)return;const i=n++;K[i]=k;X[i]=x;Y[i]=y;H[i]=h;VX[i]=vx;VY[i]=vy;VH[i]=vh;L[i]=M[i]=l;C[i]=c;S[i]=s}
function kill(i){const j=--n;if(i==j)return;K[i]=K[j];X[i]=X[j];Y[i]=Y[j];H[i]=H[j];VX[i]=VX[j];VY[i]=VY[j];VH[i]=VH[j];L[i]=L[j];M[i]=M[j];C[i]=C[j];S[i]=S[j]}
const spend=(b,q)=>bud[b]>=q&&(bud[b]-=q,true);
// quantidade de manchas por região: depois do teto o chão não vira um tapete vermelho
const room=(x,y,m)=>{const i=(y/cw|0)*(Math.ceil(W/cw)+1)+(x/cw|0);if(!cells||x<0||y<0||x>=W||y>=HH||cells[i]>=m)return false;cells[i]++;return true};
const dot=(x,y,w,h,c,a)=>{dx.globalAlpha=a;dx.fillStyle=c;dx.beginPath();dx.ellipse(x,y,w*.6*ux,h*.6*ux,(x*7+y*3)%3-1.5,0,7);dx.fill();dx.globalAlpha=1},bola=(x,X,Y,r)=>{x.beginPath();x.arc(X,Y,r*ux,0,7);x.fill()};
function sparks(x,y,a,q,Z){for(let i=0;i<q;i++){const b=a+(R()-.5)*1.9,v=(40+R()*75)*Z;add(0,x,y,3,Math.cos(b)*v,Math.sin(b)*v,20+R()*30,.1+R()*.16,0,R()<.3?2:1)}}
function blood(x,y,a,q,Z,f){for(let i=0;i<q;i++){const b=a+(R()-.5)*(f||1.3),v=(12+R()*48)*Z;add(1,x,y,3+R()*3,Math.cos(b)*v,Math.sin(b)*v,15+R()*35,1.2,R()<.5?0:1,R()<.35?2:1)}}
function chips(x,y,a,q,Z,g){for(let i=0;i<q;i++){const b=a+(R()-.5)*(a===0&&g?7:3),v=(18+R()*60)*Z;add(3,x,y,4,Math.cos(b)*v,Math.sin(b)*v,35+R()*50,1.6,g&&R()<.5?3:R()*3|0,R()<.4?2:1)}}
function dust(x,y,a,q,Z,v,s,l){for(let i=0;i<q;i++){const b=a+(R()-.5)*1.5,w=v*(.4+R()*.8)*Z;add(2,x+(R()-.5)*5*Z,y+(R()-.5)*5*Z,0,Math.cos(b)*w,Math.sin(b)*w,0,(l||.45)*(.7+R()*.6),R()<.35?1:0,s)}}
function ring(x,y,r,t,c,w){for(const g of rings)if(!g.on){g.on=1;g.x=x;g.y=y;g.r=r;g.t=0;g.T=t;g.c=c;g.w=w||1;return}}
function pool(x,y,k,m){const c=STAIN[bio];if(!room(x,y,m))return;const e=k/ux;for(let i=0;i<4+3*e;i++){const a=R()*7,r=R()*R()*5.5*k;dot(x+Math.cos(a)*r,y+Math.sin(a)*r,1+R()*3.4*e,1+R()*2.2*e,R()<.7?c[0]:c[1],.66)}for(let i=0;i<3;i++){const a=R()*7,r=(3+R()*5)*k;dot(x+Math.cos(a)*r,y+Math.sin(a)*r,.5+R(),.5+R()*.8,c[1],.6)}}
function body(e,k,rk){if(!window.Top||!e.t)return;const a=e.a||0,A=((Math.round(a/(Math.PI/8))+(R()*5|0)-2)%16+16)%16;if(Fx.corpse&&Fx.corpse(e,k,rk,A))return;const c=Top.unit(e.t,e.side,e.q||0,'d',A,k,false,rk);dx.globalAlpha=rk?1:.88;dx.drawImage(c,Math.round(e.x)-c.R,Math.round(e.y)-c.R);dx.globalAlpha=1}
const E={
 hit(e,Z){const soft=e.t==12||e.t==20||e.t==8;if(!spend('spark',2))return;const x=e.x-Math.cos(e.a||0)*4*Z,y=e.y-Math.sin(e.a||0)*4*Z;soft||R()<.3?blood(x,y,e.a||0,1+(R()<.5),Z):sparks(x,y,(e.a||0)+3.14,3,Z)},
 arrowHit(e,Z){if(spend('spark',2)){blood(e.x,e.y,e.a||0,1,Z);if(R()<.4)chips(e.x,e.y,(e.a||0)+3.14,1,Z)}
  if(R()<.28){const x=e.x+(R()-.5)*9*Z,y=e.y+(R()-.5)*9*Z,a=(e.a||0)+(R()-.5)*.5;if(room(x,y,7)){dx.lineCap='round';dx.lineWidth=1.05*ux;for(const[u,v,c]of[[0,3.4,'#6f5838'],[3.4,5,'#cfc4a4']]){dx.strokeStyle=c;dx.globalAlpha=.85;dx.beginPath();dx.moveTo(x-Math.cos(a)*u*Z,y-Math.sin(a)*u*Z);dx.lineTo(x-Math.cos(a)*v*Z,y-Math.sin(a)*v*Z);dx.stroke()}dx.globalAlpha=1}}},
 death(e,Z){const k=e.k||Z;pool(e.x,e.y,k,4);body(e,k,0);if(Fx.still)return;blood(e.x,e.y,e.a||0,3,Z,2.6);if(spend('dust',1))dust(e.x,e.y,e.a||0,1,Z,9,1,.4);if(R()<.3)chips(e.x,e.y,e.a||0,1,Z)},
 heroDeath(e,Z){const k=e.k||Z*1.75;for(let i=0;i<3;i++)pool(e.x+(R()-.5)*8*Z,e.y+(R()-.5)*8*Z,k,9);body(e,k,e.rk===undefined?1:e.rk);if(Fx.still)return;blood(e.x,e.y,0,16,Z,7);chips(e.x,e.y,0,9,Z,1);dust(e.x,e.y,0,1,Z,0,2,.7);for(let i=0;i<10;i++)dust(e.x,e.y,i*.63,1,Z,42,1,.6);ring(e.x,e.y,26*Z,.45,'#efe0b8');trauma=Math.max(trauma,.62)},
 bossDeath(e,Z){E.heroDeath({x:e.x,y:e.y,a:e.a,side:e.side,k:e.k||Z*2.3,t:e.t,q:e.q,rk:2,bo:e.bo},Z);for(let i=0;i<4;i++)pool(e.x+(R()-.5)*18*Z,e.y+(R()-.5)*18*Z,2*Z,12);if(Fx.still)return;chips(e.x,e.y,0,16,Z,1);sparks(e.x,e.y,0,10,Z);for(let i=0;i<14;i++)add(4,e.x+(R()-.5)*14*Z,e.y+(R()-.5)*14*Z,0,(R()-.5)*14,-(8+R()*22),0,.8+R()*1.1,0,1);bossT.t=.62;bossT.x=e.x;bossT.y=e.y;bossT.k=Z;trauma=1},
 // chamar por quadro para cada tropa em marcha: o orçamento interno espalha as nuvens
 charge(e,Z){const h=e.t==4,p=R();if(p<(h?.16:e.t==12?.1:.045)&&spend('dust',1)){const a=e.a||0,x=e.x-Math.cos(a)*5*Z,y=e.y-Math.sin(a)*5*Z;dust(x,y,a+3.14,1,Z,h?13:7,h?2:1+(R()<.3),h?1.2:.95);
  if(h&&p<.07&&room(x,y,5))for(let i=0;i<2;i++){const s=(i-.5)*3*Z;dx.save();dx.translate(x-Math.sin(a)*s,y+Math.cos(a)*s);dx.rotate(a);dx.globalAlpha=.34;dx.fillStyle=DARK[bio];dx.fillRect(-2*Z,-.5*Z,(2+R()*2.5)*Z,1*Z);dx.restore()}}},
 // duas tropas se encontram: poeira ao longo da linha e chão pisado
 choque(e,Z){for(let i=0;i<5;i++){const x=e.x+(R()-.5)*16*Z,y=e.y+(R()-.5)*34*Z;mud(x,y,(9+R()*9)*Z,.4);if(spend('dust',1))dust(x,y,R()*7,1,Z,16,2,1.2)}for(let i=0;i<3;i++)sparks(e.x+(R()-.5)*8*Z,e.y+(R()-.5)*26*Z,R()*7,1,Z);trauma=Math.min(.45,Math.max(trauma,.22))},
 clash(e,Z){for(let i=0;i<16;i++){const y=e.y+(R()-.5)*70*Z,x=e.x+(R()-.5)*12*Z;sparks(x,y,R()*7,1,Z);dust(x,y,R()<.5?0:3.14,1,Z,26,1+(R()<.5),1.3);if(i%3==0)mud(x,y,(10+R()*10)*Z,.45)}for(let i=0;i<4;i++)chips(e.x,e.y+(R()-.5)*60*Z,0,1,Z,0);trauma=Math.max(trauma,.42)},
 spawn(e,Z){const g=e.k>1.5*Z;if(g){ring(e.x,e.y,16*Z,.35,e.side?'#d5403a':'#4bb7a0');for(let i=0;i<7;i++)dust(e.x,e.y,i*.9,1,Z,30,1,.5);trauma=Math.max(trauma,.25)}else if(R()<.5&&spend('spawn',1))dust(e.x,e.y+2*Z,R()*7,1,Z,9,0,.32)},
 // cavalaria e lobos entrando na linha: terra para a frente e um tranco curto
 impact(e,Z){const h=e.t==4;if(!spend('dust',2))return;dust(e.x,e.y,e.a,h?3:2,Z,h?46:30,2,h?1.1:.8);mud(e.x,e.y,(h?11:7)*Z,.4);if(h)chips(e.x,e.y,e.a,2,Z);sparks(e.x,e.y,e.a,h?4:2,Z);trauma=Math.min(.5,Math.max(trauma,.2)+(h?.05:.02))},
 // quem volta da cova: luz fria subindo e terra remexida
 rise(e,Z){ring(e.x,e.y,(e.k||Z)*13,.5,'#c9f5d8');dust(e.x,e.y,0,3,Z,20,1,.6);for(let i=0;i<9;i++)add(6,e.x+(R()-.5)*9*Z,e.y+(R()-.5)*7*Z,0,0,-(14+R()*22),0,.5+R()*.6,0,R()<.4?2:1)},
 // chamar por quadro para cada herói vivo; o anel é desenhado no próximo under()
 heroAura(e,Z){if(na<16){const a=aura[na++];a.x=e.x;a.y=e.y;a.k=e.k||Z*1.75;a.s=e.side?1:0}if(!Fx.still&&R()<.05)add(4,e.x+(R()-.5)*12*Z,e.y+(R()-.5)*8*Z,0,(R()-.5)*5,-(7+R()*8),0,.5+R()*.5,0,1)},
 victory(e){end=1;endT=0;endX=e.x||W/2;endY=e.y||HH/2;if(!Fx.still)ring(endX,endY,HH*.3,.8,'#b8934e',0)},
 defeat(e){end=2;endT=0;endX=e.x||W/2;endY=e.y||HH/2;if(!Fx.still)trauma=Math.max(trauma,.35)}};
function emit(type,e){if(!dc||!E[type]||!e)return;if(Fx.still&&!/eath|Aura|victory|defeat/.test(type))return;E[type](e,Zz)}
function update(dt){if(!(dt>0))return;dt=Math.min(dt,.1);T+=dt;for(const b in bud)bud[b]=Math.min(CAP[b],bud[b]+RATE[b]*dt);trauma=Math.max(0,trauma-dt*1.7);if(end)endT+=dt;for(const r of rings)if(r.on&&(r.t+=dt)>r.T)r.on=0;
 if(bossT.t>0){const p=bossT.t;bossT.t-=dt;for(const[m,r,c]of BR)if(p>m&&bossT.t<=m){ring(bossT.x,bossT.y,r*bossT.k,.5,c);dust(bossT.x,bossT.y,R()*7,5,bossT.k,40,2,.7)}}
 if(end&&!Fx.still&&endT<3.2){acc+=dt*(end==1?34:46);while(acc>1){acc--;if(end==1){const a=R()*7,r=R()*HH*.2;add(4,endX+Math.cos(a)*r,endY+Math.sin(a)*r,0,(R()-.5)*10,-(14+R()*24),0,.9+R()*.9,0,R()<.25?2:1)}else add(5,R()*W,R()*HH*.7,0,-4-R()*8,8+R()*12,0,1.6+R()*1.4,0,1)}}
 const f=Math.max(0,1-4*dt),fd=Math.max(0,1-2.6*dt);
 for(let i=n-1;i>=0;i--){if((L[i]-=dt)<=0){kill(i);continue}const k=K[i];X[i]+=VX[i]*dt;Y[i]+=VY[i]*dt;
  if(k==1||k==3){VH[i]-=190*dt;H[i]+=VH[i]*dt;if(H[i]<=0){ // caiu: vira marca no chão
    if(k==1){if(room(X[i],Y[i],8))dot(X[i],Y[i],S[i]*1.1,S[i]*.8,STAIN[bio][C[i]],.75)}else if(room(X[i],Y[i],8))dot(X[i],Y[i],S[i]*1.2,.7,CHP[C[i]],.5);kill(i)}}
  else if(k==2){VX[i]*=fd;VY[i]*=fd}else if(k==0){VX[i]*=f;VY[i]*=f}}}
const BR=[[.45,34,'#efcf86'],[.25,48,'#d5742c'],[.02,64,'#8a3a22']];
// círculo achatado em pixels, com falhas para parecer poeira e não interface
function circ(x,cx,cy,r,c,gap,w){x.fillStyle=c;w*=ux;const m=Math.max(12,r*5/ux|0),s=6.28318/m;for(let i=0;i<m;i++)if(!gap||(i*7+(r|0))%16>=gap)x.fillRect(cx+Math.cos(i*s)*r-w/2,cy+Math.sin(i*s)*r*.82-w/2,w,w)}
function puffs(x,top,k){if(!smoke)return;for(let i=0;i<n;i++)if(K[i]==2&&C[i]==top){const p=1-L[i]/M[i],r=(6+S[i]*6)*Zz*(.5+1.3*Math.sqrt(p));x.globalAlpha=k*Math.min(1,p*9)*(1-p);x.drawImage(smoke[i&3],X[i]-r,Y[i]-r-p*3*Zz,r*2,r*2)}x.globalAlpha=1}
function under(x,Z){Zz=Z||Zz;if(!dc)return;x.drawImage(dc,0,0);
 for(let i=0;i<na;i++){const a=aura[i],r=8.2*a.k+(Fx.still?0:Math.sin(T*3+i)*.8);circ(x,a.x+1,a.y+2,r,'rgba(8,4,5,.5)',0,1);circ(x,a.x,a.y+1,r,a.s?'#d5403a':'#4bb7a0',0,1);x.fillStyle='#f0bf4c';const p=Fx.still?0:T*.8;for(let j=0;j<4;j++)bola(x,a.x+Math.cos(p+j*1.5708)*r,a.y+1+Math.sin(p+j*1.5708)*r*.82,1.1)}na=0;
 puffs(x,0,1)}
function over(x,Z){Zz=Z||Zz;if(!dc)return;
 // um terço da poeira passa por cima das tropas, bem rala
 puffs(x,1,.7);
 for(let i=0;i<n;i++){const k=K[i];if(k==2)continue;const p=1-L[i]/M[i];const a=X[i],b=Y[i]-H[i]*.55*ux;
  if(k==0){const l=Math.hypot(VX[i],VY[i])||1,q=(S[i]>1&&p<.6?3:1.8)*ux;x.strokeStyle=SPK[Math.min(2,p*3|0)];x.lineWidth=ux*(1.05-.5*p);x.beginPath();x.moveTo(a,b);x.lineTo(a-VX[i]/l*q,b-VY[i]/l*q);x.stroke()}
  else if(k==1){x.fillStyle=BLD[bio][C[i]];bola(x,a,b,S[i]*.58)}
  else if(k==3){x.strokeStyle=CHP[C[i]];x.lineWidth=ux;const g=T*9+i,q=(S[i]+1)*.5*ux;x.beginPath();x.moveTo(a-Math.cos(g)*q,b-Math.sin(g)*q);x.lineTo(a+Math.cos(g)*q,b+Math.sin(g)*q);x.stroke()}
  else if(k==6){x.fillStyle=p<.5?'#e6fff0':'#7fcf9d';x.fillRect(a,b,ux*.8,(S[i]+2)*ux)}
  else if(k==4){x.fillStyle=EMB[Math.min(2,p*3|0)];bola(x,a+Math.sin(T*4+i)*1.5*ux,b,S[i]*.55)}
  else{x.fillStyle=p<.7?'#8a807a':'#57504d';bola(x,a+Math.sin(T*2+i)*3*ux,b,.6)}}
 for(const r of rings)if(r.on){const p=r.t/r.T,e=1-(1-p)*(1-p);circ(x,r.x,r.y,Math.max(2,r.r*e),r.c,2+p*12|0,p<.4?r.w+1:r.w)}
}
// moldura da derrota: cobre a tela, não o mundo
function veil(x,w,h){if(end!=2)return;if(!vig)mkVig();x.globalAlpha=Fx.still?.75:Math.min(.75,endT*.6);x.drawImage(vig,0,0,w,h);x.globalAlpha=1}
function shake(){if(Fx.still||trauma<=0){sh.x=sh.y=0;return sh}const m=trauma*trauma*4.2*Zz;sh.x=Math.round(Math.sin(T*71)*m);sh.y=Math.round(Math.sin(T*93+1)*m*.7);return sh}
const Fx={still:false,reset,emit,update,under,over,veil,shake,get count(){return n}};
window.Fx=Fx;
})();
