// Roleta de osso e bronze (agente 4). A regra sorteia antes (R() em sim.js); aqui se descobre qual fatia corresponde
// ao que já aconteceu e a roda para exatamente nela. As fatias têm o tamanho das chances verdadeiras.
(function(root){
const rnd=Math.random,S=root.Sim,tt=root.Lang?Lang.t:s=>s,TAU=Math.PI*2;
const okr=(r,k)=>!(r.ban_it||[]).includes('rune:'+k),lesser=r=>Object.keys(r.rel).filter(k=>S.RELICS[k]&&S.RELICS[k].r<2),near=r=>Object.keys(S.RUNES).filter(k=>okr(r,k)).filter(k=>r.dice.length>1||!['comando','gemea','eco'].includes(k)).filter(k=>r.dice.length>2||k!='martir');
const even=(L,f)=>L.map(x=>({p:1/L.length,...f(x)})),dn=d=>'d'+d.t+' '+S.T[d.t].n,die=(d,i)=>({key:'d'+i,ic:{k:'die',t:d.t,q:d.q||0},lb:dn(d),g:1});
// chance de cada relíquia, refazendo a conta de Sim.relic (raridade pretendida, vizinhas e sorteio igual dentro do grupo)
function relics(r,up,min){const s=.08*S.sina(up.sorte),l=.07+s*.5,m=.34+s,W=[Math.max(0,1-Math.max(m,l)),Math.max(0,m-l),Math.min(1,l)],ban=k=>(r.ban_it||[]).includes('relic:'+k);
 const w=[0,0,0];W.forEach((p,q)=>w[Math.max(min,q)]+=p);const all=Object.keys(S.RELICS).filter(k=>!r.rel[k]&&!ban(k)&&S.RELICS[k].r>=min),good=all.filter(k=>S.fits(r,k)),o={};
 w.forEach((p,q)=>{if(p<=0)return;for(const L of[good,all])for(const x of[q,q-1,q+1,0,1,2]){const c=L.filter(k=>S.RELICS[k].r==x);if(c.length){for(const k of c)o[k]=(o[k]||0)+p/c.length;return}}});return o}
const RN=['Comum','Rara','Lendária'];
// ev -> opção -> r => {s: fatias, hit(antes, depois, sorteios) => chave}
const T={
 aposta:{0:()=>({s:[{key:'g',p:.5,lb:tt('{0} de ouro','+12'),ic:{k:'coin'},g:1},{key:'b',p:.5,lb:tt('{0} de ouro','-8'),ic:{k:'skull'},g:0}],hit:(a,b)=>b.gold>a.gold?'g':'b'})},
 ferreiro:{0:()=>({s:[{key:'g',p:.5,lb:tt('+2 qualidade'),ic:{k:'up',id:'dano'},g:1},{key:'b',p:.5,lb:tt('-1 qualidade'),ic:{k:'skull'},g:0}],hit:(a,b,u)=>u[1]<.5?'g':'b'})},
 mercenarios:{0:()=>({s:even(S.TYPES,t=>die({t},t)),hit:(a,b)=>'d'+b.dice[b.dice.length-1].t}),1:r=>({s:even(r.dice.map((d,i)=>[d,i]),([d,i])=>die(d,i)),hit:(a,b)=>'d'+b.dice.findIndex((d,i)=>d.l!=a.dice[i].l)})},
 altar:{0:(r,up)=>rar(r,up,1)},
 colecionador:{0:(r,up)=>{const o=relics({...r,rel:r.rel},up,2);return{s:Object.keys(o).map(k=>({key:k,p:o[k],lb:S.RELICS[k].n,ic:{k:'relic',id:k},g:1})),hit:(a,b)=>Object.keys(b.rel).find(k=>!a.rel[k])}},1:r=>lose(r,lesser(r))},
 fiandeira:{1:r=>lose(r,Object.keys(r.rel).filter(k=>S.RELICS[k]))},
 ponte:{1:()=>({s:[{key:'g',p:.5,lb:tt('Todos reforçados'),ic:{k:'up',id:'vida'},g:1},{key:'b',p:.5,lb:tt('O último perde os reforços'),ic:{k:'skull'},g:0}],hit:(a,b,u)=>u[0]<.5?'g':'b'})},
 caravana:{1:r=>rune(r)},gravador:{2:r=>rune(r),0:r=>({s:even(r.dice.map((d,i)=>[d,i]).filter(x=>x[0].r),([d,i])=>({key:'d'+i,ic:{k:'rune',id:d.r.id},lb:S.RUNES[d.r.id].n+' '+d.r.l,g:1})),hit:(a,b)=>'d'+b.dice.findIndex((d,i)=>d.r&&a.dice[i].r&&d.r.l!=a.dice[i].r.l)})},
 fundidor:{0:r=>{const n=r.dice.length;return{s:S.TYPES.map(t=>({...die({t},t),p:r.dice.filter(d=>d.t!=t).length/n/(S.TYPES.length-1)})),hit:(a,b)=>'d'+b.dice.find((d,i)=>d.t!=a.dice[i].t).t}}},
 arena:{0:r=>{const t=r.dice[0].t;return{s:Array.from({length:t},(_,i)=>({key:'n'+(i+1),p:1/t,lb:''+(i+1),num:i+1,g:i+1>t/2?1:0,ic:{k:i+1>t/2?'chest':'skull'}})),hit:(a,b,u)=>'n'+(1+Math.floor(u[0]*t)),lg:[{lb:tt('Acima da metade: relíquia'),g:1},{lb:tt('{0} de ouro','-10'),g:0}]}}},
 campeao:{0:r=>{const t=r.dice[0].t;let w=0;for(let x=1;x<=t;x++)for(let y=1;y<=6;y++)if(x>=y)w++;return{s:[{key:'g',p:w/t/6,lb:tt('+3 qualidade'),ic:{k:'die',t,q:3},g:1},{key:'b',p:1-w/t/6,lb:tt('O dado fica no túmulo'),ic:{k:'skull'},g:0}],hit:(a,b)=>b.dice.length<a.dice.length?'b':'g'}}}
};
function rar(r,up,min){const o=relics(r,up,min),s=[0,0,0];for(const k in o)s[S.RELICS[k].r]+=o[k];return{s:s.map((p,q)=>({key:'r'+q,p,lb:tt(RN[q]),ic:{k:'relic',id:['couraca','chumbo','coroa'][q]},g:1,rr:q})).filter(x=>x.p>0),hit:(a,b)=>{const k=Object.keys(b.rel).find(k=>!a.rel[k]);return k?'r'+S.RELICS[k].r:null}}}
function lose(r,L){return{s:even(L,k=>({key:k,ic:{k:'relic',id:k},lb:S.RELICS[k].n,g:1})),hit:(a,b)=>Object.keys(a.rel).find(k=>!b.rel[k])}}
function rune(r){const L=near(r);return{s:even(L,k=>({key:k,ic:{k:'rune',id:k},lb:S.RUNES[k].n,g:1})),hit:(a,b)=>{const i=b.dice.findIndex((d,i)=>JSON.stringify(d.r||0)!=JSON.stringify(a.dice[i].r||0));return i<0?null:b.dice[i].r.id}}}
const table=(r,up,ev,i)=>{const f=T[ev]&&T[ev][i];try{const w=f?f(r,up):null;if(w)w.s=w.s.filter(x=>x.p>1e-9);return w&&w.s.length>1?w:null}catch(e){return null}};
// reparte poucas fatias grandes em várias menores, sem mudar a soma de cada uma
function cut(s){const m=Math.min(...s.map(x=>x.p)),n=m<.12?1:s.length<3?m>.3?4:2:s.length==3?2:1,o=[];for(let k=0;k<n;k++)for(const x of s)o.push({...x,p:x.p/n});return o}
// atrito seco + viscoso resolvido na mão: a velocidade cai até zero em u = 1
const KP=2.9,AQ=Math.exp(-KP)/(1-Math.exp(-KP)),sh=u=>(1+AQ)*(1-Math.exp(-KP*u))/KP-AQ*u,F=u=>sh(Math.min(1,u))/sh(1);
const COL=['#2f8f7e','#d9a53c','#5876a8','#b8743a','#7d8a3c','#8b5b95','#3f8fa8','#c98f6a'],BAD='#9c2320',GOOD=['#d9a53c','#2f8f7e'],RC=['#b08a5c','#5c93bd','#e2ab34'];
let IMG={};const img=n=>IMG[n]||(IMG[n]=Object.assign(new Image(),{src:'img/'+n+'.webp'}));
let cur=null;
function spin(o){const{w,key,paint,snd,still,done}=o;stop();const s=cut(w.s),hits=s.map((x,i)=>x.key==key?i:-1).filter(i=>i>=0),h=hits[Math.floor(rnd()*hits.length)]||0,A=[];let a=0;for(const x of s){A.push(a);a+=x.p*TAU}
 const gb=w.s.some(x=>!x.g),col=(x,i)=>x.g?gb?GOOD[0]:x.rr!==undefined?RC[x.rr]:COL[i%w.s.length%COL.length]:BAD;
 const e=document.createElement('div');e.id='ro';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',o.title);const L=w.lg?w.lg.map(x=>({...x,p:w.s.filter(y=>y.g==x.g).reduce((t,y)=>t+y.p,0)})):w.s;
 e.innerHTML=`<div class="rM"><h2>${o.title}</h2><div class="rV"><canvas class="rD"></canvas><i class="rC"></i><i class="rP"></i></div><div class="rL"><ul>${L.map((x,i)=>`<li class="${x.g?'g':'b'}" ${x.key?`data-y="${x.key}"`:''}><u style="background:${col(x,i)}"></u><span>${x.lb}</span><b>${pc(x.p)}</b></li>`).join('')}</ul><p class="rR" aria-live="assertive"></p><button id="roB">${tt('Toque para acelerar')}</button></div></div>`;
 document.body.append(e);const c=e.querySelector('.rD'),x=c.getContext('2d'),cl=e.querySelector('.rP'),hub=e.querySelector('.rC'),B=e.querySelector('button'),Z=760;c.width=c.height=Z;const D=document.createElement('canvas');D.width=D.height=Z;const I=document.createElement('canvas');I.width=I.height=Z;
 const ic=s.map(x=>{const k=document.createElement('canvas');try{paint(k,x.ic)}catch(e){}return k});
 function disc(){let g=D.getContext('2d');const C=Z/2,R=Z*.366;g.clearRect(0,0,Z,Z);g.save();g.translate(C,C);
  s.forEach((x,i)=>{const b=A[i]-Math.PI/2,q=b+x.p*TAU;g.beginPath();g.moveTo(0,0);g.arc(0,0,R,b,q);g.closePath();g.fillStyle=col(x,i);g.fill();const v=g.createRadialGradient(0,0,R*.2,0,0,R);v.addColorStop(0,'#0005');v.addColorStop(.5,'#0000');v.addColorStop(1,'#0004');g.fillStyle=v;g.fill()});
  s.forEach((x,i)=>{g.save();g.rotate(A[i]);g.fillStyle='#2a170c';g.fillRect(-2.5,-R,5,R);g.fillStyle='#ffe2a055';g.fillRect(1,-R,1.5,R);g.restore()});g.restore();g=I.getContext('2d');g.clearRect(0,0,Z,Z);g.save();g.translate(C,C);s.forEach((x,i)=>{g.save();g.rotate(A[i]+x.p*Math.PI);const wd=x.p*TAU*R*.7;
   if(x.num){g.fillStyle='#fff3d6';g.shadowColor='#000';g.shadowBlur=6;g.font=`700 ${Math.min(110,wd*.68)}px Serifa,'Jersey 25',serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(x.num,0,-R*(wd<80?.8:.7));g.shadowBlur=0}else{const z=Math.min(108,wd*.86);if(ic[i].width>1){g.shadowColor='#000a';g.shadowBlur=9;g.shadowOffsetY=5;g.drawImage(ic[i],-z/2,-R*.73-z/2,z,z);g.shadowColor='#0000'}}g.restore()});g.restore()}
 const pins=A.length>=12?A:Array.from({length:24},(_,i)=>i*TAU/24);
 // ponto de parada: dentro da fatia sorteada, longe da divisa
 const T0=still?0:5.6,stopA=A[h]+s[h].p*TAU*(.2+.6*rnd()),end=TAU*(s.length>9?5:6)-stopA;
 let u=0,rate=1,last=0,ang=0,over=false,raf=0,bend=0,np=0,rb=0,dead=false;disc();
 const cross=v=>{let n=0;for(const p of pins)n+=Math.floor((v+p)/TAU+1e-9);return n};np=cross(0);
 const pinD=v=>{let b=1;for(const p of pins){const d=((v+p)%TAU+TAU)%TAU;b=Math.min(b,d>Math.PI?TAU-d:1)}return b};
 function draw(lit){x.clearRect(0,0,Z,Z);const C=Z/2,b=img('roda');if(b.complete&&b.naturalWidth)x.drawImage(b,0,0,Z,Z);x.save();x.translate(C,C);x.rotate(ang);x.globalCompositeOperation='multiply';x.globalAlpha=.9;x.drawImage(D,-C,-C);x.globalCompositeOperation='source-over';x.globalAlpha=.42;x.drawImage(D,-C,-C);x.globalAlpha=1;x.drawImage(I,-C,-C);
  for(const p of pins){x.save();x.rotate(p);x.fillStyle='#24130a';x.beginPath();x.arc(1,-Z*.353+2,6.5,0,7);x.fill();x.fillStyle='#e8b75a';x.beginPath();x.arc(0,-Z*.353,5,0,7);x.fill();x.restore()}
  if(lit){x.fillStyle='#0d0708a8';x.beginPath();x.moveTo(0,0);const p=A[h]-Math.PI/2,q=p+s[h].p*TAU;x.arc(0,0,Z*.366,q,p+TAU);x.closePath();x.fill();x.strokeStyle='#ffe28a';x.lineWidth=6;x.beginPath();x.moveTo(0,0);x.arc(0,0,Z*.364,p,q);x.closePath();x.stroke()}x.restore();
  hub.style.rotate=ang+'rad';cl.style.rotate=-bend*24+'deg'}
 function fin(){if(over)return;over=true;ang=end;bend=0;draw(true);e.classList.add('fim',s[h].g?'g':'b');const li=e.querySelector(`[data-y="${s[h].key}"]`);li&&li.classList.add('on');e.querySelector('.rR').textContent=o.text;B.textContent=tt('Continuar');B.classList.add('go');B.focus({preventScroll:true});snd(s[h].g?'coin':'azar')}
 function f(n){if(dead)return;raf=requestAnimationFrame(f);const dt=Math.min(.05,(n-(last||n))/1000);last=n;if(over){return}if((rb+=dt)>.3&&u<.6){rb=0;s.forEach((x,i)=>{if(ic[i].width<20||!ic[i]._k){try{paint(ic[i],x.ic)}catch(e){}ic[i]._k=1}});disc()}
  u+=dt*rate/T0;ang=end*F(u);const c=cross(ang);if(c!=np){np=c;bend=1;snd('tique',{v:.55+.45*Math.min(1,u*1.3)})}const slow=pinD(ang),near=.05;bend=Math.max(bend*Math.exp(-dt*16),slow<near?1-slow/near:0);if(u>=1)fin();else draw()}
 const go=()=>{if(over){stop();done()}else rate=Math.min(14,rate*3.2)};cur={e,kill(){dead=true;cancelAnimationFrame(raf);removeEventListener('keydown',K,true);e.remove()}};
 const K=v=>{if(v.ctrlKey||v.metaKey||v.altKey)return;v.stopPropagation();if(['Enter',' ','Escape'].includes(v.key)){v.preventDefault();if(!v.repeat)go()}else if(v.key=='Tab')v.preventDefault()};addEventListener('keydown',K,true);
 e.addEventListener('click',v=>{v.stopPropagation();go()});B.focus({preventScroll:true});
 if(still){draw();img('roda').addEventListener('load',()=>over&&draw(true));setTimeout(fin,30);setTimeout(()=>{if(!dead){disc();draw(true)}},400)}else raf=requestAnimationFrame(f)}
const pc=p=>{const v=p*100;return(v<10&&v%1>.05&&v%1<.95?v.toFixed(1):Math.round(v))+'%'};
function stop(){if(cur){cur.kill();cur=null}}
// roda a regra anotando os sorteios que ela fez
function run(f){const u=[],m=Math.random;Math.random=()=>{const v=m();u.push(v);return v};try{return[f(),u]}finally{Math.random=m}}
root.Roda={table,spin,stop,run,pc,relics,T,get on(){return!!cur}};
if(root.document)for(const n of['roda','roda-cubo','roda-garra'])img(n);
})(window);
