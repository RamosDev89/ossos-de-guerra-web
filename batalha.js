// Leitura da batalha: estandartes por grupo (um por dado), contagem de vivos, letreiros dos momentos importantes,
// cortes de herói e câmera lenta curta. Só observa a luta (nunca muda vida, posição ou regra).
// Uso: Bat.reset() | Bat.start(B,[seus,deles]) | Bat.die(u) | Bat.step(B,dt,geo) | Bat.slow(dt,spd) | Bat.end(B) | Bat.draw(ctx,geo,t)
//  geo = {X,Y,s,pr,fX,fY,fK,...}: ver GE no index.html
(function(){
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},tt=(...a)=>Lang.t(...a),$=i=>document.getElementById(i),P=s=>new Path2D(s);
const TY=[6,10,4,20,12,8],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---- estandartes ---- */
// desenhos em 24x24: espada, arco, lança com escudo, cavalo, lobo, forcado. [contorno cheio] ou [traço, largura]
const ICO={6:[['M22 1.5 L20.8 7.4 L10.6 17.2 L6.8 13.4 L16.6 3.2Z'],['M3.6 11.4 L12.6 20.4',2.8],['M8 16 L2.6 21.4',3]],
 8:[['M6 2.5 C20 5 20 19 6 21.5',2.6],['M6 2.5 V21.5',1],['M2.5 12 H19',1.9],['M17.5 8.2 L23 12 L17.5 15.8Z']],
 10:[['M12 0 L15.6 7 L12 9.6 L8.4 7Z'],['M12 8 V23',2.3],['M7 12.5 H17',2]],
 4:[['M9 1.5 L12 4.2 C17.5 5 20.5 10 20.5 22.5 H9 C9.2 18.5 11 16.8 11.6 14 L7.4 16 C5.6 16.8 4 15.6 3.4 13.6 L8 6.8Z']],
 12:[['M4 1 L9 6 H15 L20 1 L21.5 11 L16 17 L12 23 L8 17 L2.5 11Z']],
 20:[['M5 1.5 V8.5 Q5 12 12 12 Q19 12 19 8.5 V1.5',2.5],['M12 1.5 V23',2.5]],
 // só do inimigo: garras, pavês, pote de fogo, tambor
 21:[['M4 2 Q3 13 6 22',2.6],['M10 1 Q9 13 11 23',2.6],['M16 1 Q16 13 16 23',2.6],['M21.5 3 Q22 13 20.5 21',2.6]],
 22:[['M4 2 H20 V22 H4Z'],['M12 0 V24',1.2]],
 23:[['M5 12 Q5 22.5 12 22.5 Q19 22.5 19 12 Q12 15 5 12Z'],['M12 11 Q5.5 6 13 .5 Q12 4 16.5 6.5 Q18 9.5 12 11Z']],
 24:[['M3 8 Q12 4 21 8 V18 Q12 23 3 18Z'],['M2 1 L10 6.5',2],['M22 1 L14 6.5',2]]};
const EYES={12:'M6.5 9.2 L10.2 11.6 L7.6 12Z M17.5 9.2 L13.8 11.6 L16.4 12Z',4:'M11.4 8.2 a1.2 1.2 0 1 0 .1 0Z'};
let FC=new Map();
// pano com dobra que anda (4 quadros). Seu lado: rabo de andorinha; inimigo: ponta única. A forma separa os lados sem depender da cor
function flag(t,side,S,f){S=Math.round(S);const id=[t,side,S,f].join();let c=FC.get(id);if(c)return c;if(FC.size>240)FC=new Map();
 const w=S*1.02,h=S*1.18,m=Math.ceil(S*.22)+2;c=mk(Math.ceil(w+m*2),Math.ceil(h*1.42+m*2));const x=c.getContext('2d');x.translate(m,m);
 const p=new Path2D();p.moveTo(0,0);p.lineTo(w,0);if(side){p.lineTo(w,h*.8);p.lineTo(w/2,h*1.16);p.lineTo(0,h*.8)}else{p.lineTo(w,h*1.12);p.lineTo(w/2,h*.88);p.lineTo(0,h*1.12)}p.closePath();
 x.save();x.shadowColor='#000c';x.shadowBlur=S*.16;x.shadowOffsetY=S*.07;x.fillStyle='#000';x.fill(p);x.restore();
 const C=side==2?['#e8dfca','#9c9078']:side?['#c8362f','#6f1318']:['#2f9884','#0f4a42'],g=x.createLinearGradient(0,0,0,h*1.1);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);x.fillStyle=g;x.fill(p);
 x.save();x.clip(p);for(let i=-1;i<3;i++){const a=(i+f/4)*w*.5,q=x.createLinearGradient(a,0,a+w*.5,0);q.addColorStop(0,'#0000');q.addColorStop(.35,'#ffffff2e');q.addColorStop(.7,'#0000003d');q.addColorStop(1,'#0000');x.fillStyle=q;x.fillRect(a,0,w*.5,h*1.2)}
 x.lineWidth=Math.max(2,S*.13);x.strokeStyle=side?'#f0b45a':'#e9d79a';x.stroke(p);x.restore();
 x.strokeStyle='#160a08';x.lineWidth=Math.max(1,S*.05);x.stroke(p);
 x.lineCap='round';x.strokeStyle='#160a08';x.lineWidth=S*.17;x.beginPath();x.moveTo(-S*.1,0);x.lineTo(w+S*.1,0);x.stroke();x.strokeStyle='#b98a4a';x.lineWidth=S*.09;x.stroke();
 const k=S*.7/24;x.translate(w/2-12*k,S*.17);x.scale(k,k);x.lineJoin='round';for(const pass of[0,1])for(const[d,l]of ICO[t]){const q=P(d);x.lineCap='butt';x.strokeStyle=x.fillStyle=side==2?'#5a4a3a':pass?'#fff3d6':'#1a0907';if(l){x.lineWidth=l+(pass?0:2.6);x.stroke(q)}else{x.fill(q);if(!pass){x.lineWidth=2.6;x.stroke(q)}}}
 if(EYES[t]){x.fillStyle=side?'#8e1f1f':'#17685a';x.fill(P(EYES[t]))}
 c.m=m;c.w=w;FC.set(id,c);return c}
// um registro por grupo (dado) e lado: posição suavizada, vivos, total
let F=[],by=new Map(),topOn=false,off=false,WW=320;const vis=[];
const cid=u=>u.side*1000+(u.gid===undefined||u.gid===null?500+u.t:u.gid);
const cmdOf=u=>!!(u.cmd||u.big);
function census(B,dt){WW=(B.field&&B.field.w)||320;for(const f of F){f.n=0;f.mx=f.my=0;f.top=1e9;f.big=null}
 for(const u of B.u){if(u.hp<=0||u.drop>0)continue;const k=cid(u);let f=by.get(k);if(!f){f={k,s:u.side,g:u.gid,t:u.t,x:0,y:0,tp:0,n:0,n0:0,v:0,on:false,out:0,mx:0,my:0,top:1e9,st:'',big:null};by.set(k,f);F.push(f)}f.n++;f.mx+=u.x;f.my+=u.y;const y=u.y-(u.big?9:0);if(y<f.top)f.top=y;if(cmdOf(u))f.big=u}
 const e=Math.min(1,dt*5),J=B.g;topOn=F.length>0;
 for(const f of F){if(f.n>f.n0)f.n0=f.n;const g=J&&J[f.s]&&J[f.s][f.g];if(g){f.st=g.st;if(g.n0)f.n0=g.n0}
  if(f.n){const m=f.mx/f.n,q=f.my/f.n;if(f.on){f.x+=(m-f.x)*e;f.y+=(q-f.y)*e;f.tp+=(f.top-f.tp)*e}else{f.x=m;f.y=q;f.tp=f.top}f.on=true;f.v=Math.min(1,f.v+dt*4);f.out=0}else if(f.on){f.out+=dt;if(f.out>.6){f.on=false;f.v=0}}}}
// no plano, as tropas do jogador levam o selo colorido de plano.js no lugar do estandarte
function flags(x,o,t,pl){if(!topOn||off)return;const S=(o.small?15:23)*o.pr,gw=S*1.2,gh=S*2;vis.length=0;for(const f of F)if(f.on&&!(pl&&!f.s)){f.px=o.X(f.x);f.ax=f.px;f.ty=o.Y(f.tp);f.py=Math.max(S*(o.small?2.4:1.9),f.ty-S*1.85-4*o.pr);vis.push(f)}if(!vis.length)return;
 // cada estandarte fica sobre a sua tropa; os que se tocam escorregam para os lados
 vis.sort((a,b)=>a.px-b.px||a.s-b.s);for(let k=0;k<7;k++)for(let i=0;i<vis.length;i++)for(let j=i+1;j<vis.length;j++){const a=vis[i],b=vis[j],d=gw-Math.abs(b.px-a.px);if(d>0&&Math.abs(b.py-a.py)<gh){const q=b.px>=a.px?1:-1;a.px-=q*d/2;b.px+=q*d/2}}
 for(const f of vis){f.px=Math.max(gw*.6,Math.min(o.W-gw*.6,f.px));const c=flag(f.t,f.s,S,calm?0:(t*3+f.t+(f.g|0))&3),fall=f.out>0?f.out/.6:0;let y=f.py+(1-f.v)*-S*.5;x.globalAlpha=f.v*(1-fall);
  if(fall){x.save();x.translate(f.px,y);x.rotate(calm?0:fall*(f.s?1:-1)*1.1);x.drawImage(c,-c.w/2-c.m,fall*S-c.m);x.restore();continue}
  // haste até a tropa
  const b=y+S*1.72;if(f.ty-b>3*o.pr||Math.abs(f.ax-f.px)>4){x.strokeStyle='#120809a0';x.lineWidth=2.4*o.pr;x.beginPath();x.moveTo(f.px,b);x.lineTo(f.ax,Math.max(b,f.ty));x.stroke()}
  x.save();x.translate(f.px,y);x.drawImage(c,-c.w/2-c.m,-c.m);if(f.big&&!f.big.boss)crown(x,0,-S*.12,S*.5);x.restore();
  // barra: quantos restam
  const w=c.w*1.06,h=Math.max(3,S*.15),l=f.px-w/2,d=y+S*1.36;x.fillStyle='#120809e6';x.fillRect(l-1,d-1,w+2,h+2);x.fillStyle=f.s?'#ff8a78':'#7fe3cc';x.fillRect(l,d,w*Math.min(1,f.n/(f.n0||1)),h);
}
 x.globalAlpha=1}
function crown(x,X,Y,s){x.save();x.translate(X,Y);x.beginPath();x.moveTo(-s,0);x.lineTo(-s*1.1,-s*.95);x.lineTo(-s*.45,-s*.45);x.lineTo(0,-s*1.2);x.lineTo(s*.45,-s*.45);x.lineTo(s*1.1,-s*.95);x.lineTo(s,0);x.closePath();x.lineJoin='round';x.lineWidth=s*.4;x.strokeStyle='#1a0907';x.stroke();x.fillStyle='#f3c24c';x.fill();x.restore()}
/* ---- no chão, por baixo das tropas: alcance do comandante e golpes de flanco ---- */
const FK=Array.from({length:14},()=>({t:0}));let fk=0,told={};
// k: 1 flanco, 2 retaguarda. a: direção do golpe
function flank(v,a,k,o){for(const e of FK)if(e.t>0&&Math.hypot(e.x-v.x,e.y-v.y)<18){return}const e=FK[fk++%FK.length];e.t=.55;e.x=v.x;e.y=v.y;e.a=a;e.k=k;e.s=1-v.side;
 const id=e.s+'.'+k;if(!told[id]&&on){told[id]=1;tell(e.s?(k>1?tt('Atacaram sua retaguarda'):tt('Atacaram seu flanco')):(k>1?tt('Golpe na retaguarda!'):tt('Golpe de flanco!')),e.s?'en':'go',2)}}
// novidades da luta que as regras anotam em B.log
function news(B){const L=B.log||[];for(;nw<L.length;nw++){const e=L[nw],g=B.g[e.side][e.gid],v=e.v!==undefined&&B.g[1-e.side][e.v],k=e.k;if(!g)continue;const a=v?Math.atan2(v.y-g.y,v.x-g.x):0;
  if(v&&(k=='flanco'||k=='retaguarda'))flank({x:v.x-Math.cos(a)*10,y:v.y-Math.sin(a)*10,side:v.side},a,k=='flanco'?1:2);
  else if(k=='parada'&&!told['p'+e.side]){told['p'+e.side]=1;tell(e.side?tt('Sua carga foi parada'):tt('Carga inimiga parada'),e.side?'en':'go',2)}
  // regras dos chefes: a primeira vez de cada uma vira aviso
  else if(k=='ergue'){if(!told.bo1){told.bo1=1;tell(tt('A Mãe das Covas levanta os caídos. Chegue até ela!'),'en',3)}}
  else if(k=='investida'){snd('heavy');if(!told.bo2){told.bo2=1;tell(tt('O Touro investe contra a sua maior tropa!'),'en',3)}}
  else if(k=='tonto')tell(tt('Investida parada: o Touro ficou tonto!'),'go',3)
  else if(k=='furia')tell(tt('Um irmão caiu. O outro ficou furioso!'),'en',3)
  else if(k=='embosca'&&!told['e'+e.side]){told['e'+e.side]=1;tell(e.side?tt('Emboscada inimiga!'):tt('Emboscada!'),e.side?'en':'go',3)}}}
let nw=0;const flankMarks=(x,o)=>{for(const e of FK)if(e.t>0){const p=1-e.t/.55,R=(e.k>1?17:12)*o.s,X=o.X(e.x),Y=o.Y(e.y);x.save();x.translate(X,Y);x.rotate(e.a);x.globalAlpha=(1-p)*.95;const c=e.s?'#ff8a5a':'#ffe08a';x.fillStyle=c;for(let i=0;i<(e.k>1?2:1);i++){const d=-R*(1.5-p*1.1)+i*R*.55;x.beginPath();x.moveTo(d,-R*.62);x.lineTo(d+R*.62,0);x.lineTo(d,R*.62);x.lineTo(d+R*.2,0);x.closePath();x.fill()}x.restore()}x.globalAlpha=1};
function under(x,B,o,t){if(off)return;for(const u of B.u)if(u.hp>0&&!(u.drop>0)&&u.big){const cm=(B.cmd||[]).find(c=>c.u==u),r=(cm?cm.r:40)*o.s,X=o.X(u.x),Y=o.Y(u.y),c=u.side?'255,110,84':'116,226,200';const g=x.createRadialGradient(X,Y,r*.2,X,Y,r);g.addColorStop(0,`rgba(${c},.2)`);g.addColorStop(.86,`rgba(${c},.09)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();
  x.strokeStyle=`rgba(${c},.6)`;x.lineWidth=1.6*o.pr;x.setLineDash([9*o.pr,7*o.pr]);x.lineDashOffset=calm?0:-t*9*o.pr;x.beginPath();x.arc(X,Y,r*.98,0,7);x.stroke();x.setLineDash([])}}
/* ---- cortes largos de herói e chefe ---- */
const SL=Array.from({length:10},()=>({t:0,x:0,y:0,a:0,r:0,s:0}));let si=0;
function slashes(x,o){x.lineCap='butt';for(const s of SL)if(s.t>0){const p=1-s.t/.22,r=s.r*o.s,X=o.X(s.x),Y=o.Y(s.y),a=s.a-1.25+p*1.1;x.strokeStyle=s.s?'#ffb08a':'#d9fff2';for(let i=0;i<3;i++){x.globalAlpha=(1-p)*(.26+i*.2);x.lineWidth=r*(.34-i*.11);x.beginPath();x.arc(X,Y,r*(1+i*.07),a+i*.28,a+1.5+p*.3);x.stroke()}}x.globalAlpha=1}
/* ---- letreiros ---- */
let el=null,said=0,pr0=0,q=[],slowT=0,slowK=1;
function tell(s,c,p=1,sub){if(q.length>2)return;q.push([s,c,p,sub]);q.sort((a,b)=>b[2]-a[2])}
function board(dt){said-=dt;if(!q.length||said>(q[0][2]>pr0?1.1:.15))return;const[s,c,p]=q.shift();if(!el){el=document.createElement('div');el.id='bm';el.setAttribute('role','status');$('field').append(el)}
 pr0=p;said=p>4?2.6:1.75;el.style.setProperty('--d',said+'s');el.className='';el.offsetWidth;el.textContent=s;el.className='on '+c}
const hush=()=>{q=[];said=0;pr0=0;if(el){el.className='';el.textContent=''}};
/* ---- contagem de vivos nas pontas da barra de força ---- */
let nm=null,N=[1,1],U=[1,1],shown=['',''];
function counts(L){if(!nm){nm=[0,1].map(s=>{const e=document.createElement('b');e.className='nv s'+s;$('force').append(e);return e})}
 for(const s of[0,1]){const v=L[s]?Math.max(1,Math.round(N[s]*L[s]/U[s])):0,k=tt('{0} de pé',v);if(shown[s]!=k){shown[s]=k;nm[s].textContent=k}}}
/* ---- acompanhamento ---- */
let on=false,low=0,high=0,turn=0,last=[0,0],guard=false,inten=0,hitsA=0,near=false;const L=[0,0],HP=[0,0];
const pan=u=>Math.max(-.6,Math.min(.6,(u.x/WW*2-1)*.9)),snd=(n,u,v)=>{try{Sfx.play(n,{p:u?pan(u):0,v:v||1})}catch(e){}},nome=u=>u.bo?Sim.BOSS[u.bo].n:Sim.T[u.t].n;
// a tela de resultado assume: sai tudo o que é da luta
const over=()=>{hush();off=true;document.body.classList.remove('lut')};
function group(B){F=[];by=new Map();topOn=false;if(B)census(B,1)}
function reset(){off=false;nw=0;group();told={};for(const e of FK)e.t=0;on=false;for(const s of SL)s.t=0;slowT=0;hush();document.body.classList.remove('lut')}
function start(B,n){on=true;low=high=turn=0;last=[0,0];inten=hitsA=0;near=false;N=n;for(const s of[0,1])U[s]=B.u.filter(u=>u.side==s).length||1;shown=['',''];document.body.classList.add('lut');
 const b=B.u.find(u=>u.boss),h=B.u.filter(u=>u.big&&!u.boss);guard=!!(b&&b.imm);
 if(b)tell(b.bo?nome(b):tt('Senhor da guerra: {0}',nome(b)),'en',3);
 const m=h.filter(u=>!u.side),e=h.filter(u=>u.side);if(m.length)tell(m.length>1?tt('{0} comandantes em campo',m.length):tt('Comandante {0}',nome(m[0])),'me',2);if(e.length&&!b)tell(tt('Comandante inimigo: {0}',nome(e[0])),'en',1);
 if(b||h.length)setTimeout(()=>{if(on&&B.win===null)snd(b?'boss':'hero',b||h[0],.8)},950);
 if(B.u.some(u=>u.t==12&&!u.big))setTimeout(()=>{if(on&&B.win===null)snd('howl',B.u.find(u=>u.t==12),.8)},1500)}
function die(u){if(!on)return;if(u.boss){tell(u.bo?tt('{0}: derrotado',nome(u)):tt('O senhor da guerra caiu'),'go',4);slowT=.7;slowK=.25}else if(u.big){tell(u.side?tt('O comandante inimigo caiu'):tt('Seu comandante caiu: {0}',nome(u)),u.side?'go':'en',3);slowT=.45;slowK=.35;snd('fall',u)}}
function hit(u){hitsA++;hit.u=u}
// tranco da linha: quem está perto do choque recua e volta. Só no desenho; a regra não sabe disso
function kick(B,x,y,a,side,r,f){if(calm||window.calmo&&window.calmo())return;const c=Math.cos(a),s=Math.sin(a);for(const v of B.u){if(v.hp<=0||v.side!=side)continue;const X=v.x-x,Y=v.y-y,d=Math.sqrt(X*X+Y*Y);if(d>r)continue;const k=f*(1-d/r)*(v.big?.35:1),q=d||1;v.qx=(v.qx||0)+(c*.7+X/q*.45)*k;v.qy=(v.qy||0)+(s*.7+Y/q*.45)*k;v.kn=1}}
const decay=(u,dt)=>{const e=Math.min(1,dt*26),g=Math.exp(-dt*6);u.kx=(u.kx||0)+((u.qx||0)-(u.kx||0))*e;u.ky=(u.ky||0)+((u.qy||0)-(u.ky||0))*e;u.qx=Math.max(-3,Math.min(3,u.qx||0))*g;u.qy=Math.max(-3,Math.min(3,u.qy||0))*g;if(Math.abs(u.qx)+Math.abs(u.qy)+Math.abs(u.kx)+Math.abs(u.ky)<.03)u.kn=u.kx=u.ky=u.qx=u.qy=0};
function step(B,dt,o){census(B,dt);if(on)news(B);for(const s of SL)if(s.t>0)s.t-=dt;for(const e of FK)if(e.t>0)e.t-=dt;board(dt);if(!on)return;
 L[0]=L[1]=HP[0]=HP[1]=0;let fight=0,gallop=0,gx=null;
 for(const u of B.u){if(u.rv0===undefined)u.rv0=u.rev;if(u.hp<=0)continue;L[u.side]++;HP[u.side]+=u.hp;if(u.kn)decay(u,dt);
  if((u.nr|0)!=(u.nr0|0)){u.nr0=u.nr;Fx.emit('rise',{x:o.fX(u.x),y:o.fY(u.y),k:o.fK(u),side:u.side});snd('rise',u)}
  if(u.rev<u.rv0){u.rv0=u.rev;Fx.emit('rise',{x:o.fX(u.x),y:o.fY(u.y),k:o.fK(u),side:u.side});snd('rise',u);if(u.big)tell(tt('O comandante se levanta'),u.side?'en':'me',3)}
  const a=u.atk>.1;if(a){fight++;if(!u.a0){if(u.t!=8&&u.tg&&!told['c'+cid(u)]){told['c'+cid(u)]=1;Fx.emit('choque',{x:o.fX(u.tg.x),y:o.fY(u.tg.y)});kick(B,u.tg.x,u.tg.y,u.fa||0,u.tg.side,26,1.5)}
    if(u.big&&u.t!=8&&u.tg)kick(B,u.tg.x,u.tg.y,u.fa||0,u.tg.side,u.boss?20:15,1.3);if(u.big&&u.t!=8){const s=SL[si++%SL.length];s.t=.22;s.x=u.x;s.y=u.y;s.a=u.fa||0;s.r=(u.boss?17:15)*o.K(u)*.72;s.s=u.side;snd('heavy',u)}
    if(!u.ch0&&(u.t==4||u.t==12)&&u.tg){u.ch0=1;Fx.emit('impact',{x:o.fX(u.tg.x),y:o.fY(u.tg.y),a:u.fa||0,t:u.t});kick(B,u.tg.x,u.tg.y,u.fa||0,u.tg.side,u.t==4?13:8,u.t==4?1.5:.8);if(u.t==4)snd('impact',u)}}}
  else if(u.t==4&&u.mv&&!u.ch0){gallop++;gx=u}
  u.a0=a}
 if(gallop>1&&B.t>.3)snd('gallop',gx,Math.min(1.2,.5+gallop*.05));
 if(hitsA&&hit.u)snd('hit',hit.u);
 inten+=(Math.min(1,hitsA?.25+Math.sqrt(fight)/9:0)-inten)*Math.min(1,dt*(hitsA?2:.7));hitsA=0;
 counts(L);const sh=HP[0]/(HP[0]+HP[1]||1);try{Sfx.battle&&Sfx.battle(inten,sh)}catch(e){}
 // virada: quem esteve claramente atrás passou claramente à frente
 low=sh<.42?low+dt:low;high=sh>.58?high+dt:high;if(!turn&&B.t>2){if(low>.6&&sh>.56){turn=1;tell(tt('Virada!'),'go',2);glow('me');snd('turn')}else if(high>.6&&sh<.44){turn=1;tell(tt('O inimigo virou a luta'),'en',2);glow('en')}}
 if(guard&&!B.esc&&B.win===null){guard=false;tell(tt('A guarda caiu: o chefe sangra'),'go',3);snd('turn')}
 for(const s of[0,1])if(!last[s]&&L[s]==1&&U[s]>5&&B.win===null){last[s]=1;const u=B.u.find(v=>v.side==s&&v.hp>0);if(!u.boss)tell(s?tt('Último inimigo'):tt('Resta um dos seus'),s?'go':'en',1);snd('last',u);if(u.hp<u.max*.8||!u.big){slowT=.5;slowK=.45}}}
function glow(c){const f=$('force');f.classList.remove('vm','ve');f.offsetWidth;f.classList.add(c=='me'?'vm':'ve')}
const slow=(dt,spd)=>{if(slowT<=0||calm||spd>2)return 1;slowT-=dt;return slowK};
function end(B){if(!on)return;on=false;slowT=0;q=[];said=0;tell(B.win?tt('O campo é seu'):tt('Seu exército caiu'),B.win?'go':'en',5);snd(B.win?'cheer':'silence');try{Sfx.battle&&Sfx.battle(0,.5)}catch(e){}}
function draw(x,o,t,plano){flankMarks(x,o);slashes(x,o);flags(x,o,t,plano)}
window.Bat={reset,group,under,flank,crown,ICO,start,die,hit,step,slow,end,draw,flag,pan,over};
})();
