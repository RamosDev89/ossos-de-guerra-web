// Tela de recompensas: painel de madeira, cartas pintadas e a arte de cada prêmio.
//   Premio.draw(lista, novo)  desenha as molduras em volta do que o index.html já escreveu. novo: anima a entrada
//   Premio.pedra(canvas, id)  pedra de uma runa (loja, alvo, coleção) | Premio.arte: figuras das cartas
(function(){
const M=window.Mold,D=window.Dado2,$=i=>document.getElementById(i);if(!M||!D){window.Premio=null;return}
const put=(c,o)=>{c.width=o.width;c.height=o.height;c.getContext('2d').drawImage(o,0,0);c.classList.add('hq')},mem=new Map(),memo=(k,f)=>{let o=mem.get(k);if(!o){if(mem.size>90)mem.delete(mem.keys().next().value);mem.set(k,o=f())}return o};
const L='#ff8a2a',mini={};for(const[t,i]of[[4,0],[6,1],[8,2],[10,3],[12,4],[20,5]]){const m=mini[t]=new Image;m.src='img/mini'+i+'.webp'}
const RUN=Object.keys(D.RN),mat=q=>D.MAT[Math.min(5,q|0)];
const A={
 dado:(t,q)=>memo('d'+t+q,()=>D.dado(512,t,mat(q))),reforco:(t,q)=>memo('l'+t+q,()=>D.dado(512,t,mat(q),{gl:'#6fe08a'})),forja:t=>memo('f'+t,()=>D.dado(512,t,'forja',{ic:'bigorna',gl:L,raio:D.faiscas})),brasa:t=>memo('b'+t,()=>D.dado(320,t,'forja',{gl:L,raio:D.faiscas})),antes:(t,q)=>memo('a'+t+q,()=>D.dado(320,t,q?mat(q):'bronze',{k:0,vista:t==8?[-.72,.62]:undefined})),peca:(t,q)=>memo('p'+t+q,()=>D.dado(320,t,mat(q),{k:0})),
 runa:id=>memo('r'+id,()=>D.pedra(512,'cristal',RUN.includes(id)?{rn:id}:{n:'?'},{raio:D.nevoa})),runaP:id=>memo('s'+id,()=>D.pedra(300,'cristal',RUN.includes(id)?{rn:id}:{n:'?'},{k:0})),ouro:()=>memo('ouro',()=>D.pedra(512,'ouro',{ic:'coroa'},{n:12,gl:'#ffb52e',r2:.30})),roxa:()=>memo('roxa',()=>D.pedra(512,'roxo',{n:''},{gl:'#b060ff',raio:D.nevoa,r2:.29}))};
const arte=k=>(...a)=>c=>put(c,A[k](...a));
const boneco=t=>c=>{const m=mini[t],go=()=>put(c,m);m.naturalWidth?go():m.addEventListener('load',go,{once:true})};
// medida na página, sem contar transformações nem animação de entrada
const box=e=>[e.offsetLeft,e.offsetTop,e.offsetWidth,e.offsetHeight];
let last=null;
function moldura(b,k,lado){const c=b.querySelector('.mf'),W=b.offsetWidth/k,H=b.offsetHeight/k,q=s=>{const e=b.querySelector(s);return e&&e.offsetHeight?box(e).map(v=>v/k):null},ti=q('b'),pl=q('.pl'),dp=Math.min(2.5,Math.max(1,devicePixelRatio*k)),o={aba:q('.ab')};if(o.aba)o.aba[0]=(W-o.aba[2])/2;
 if(lado)o.lado=q('.fi')?q('.fi')[2]+14:90;else{o.arte=ti?ti[1]-4:H*.42;o.f1=ti&&ti[1]-7;o.f2=pl&&pl[1]+pl[3]/2;o.band=q('.bd');o.bt=q('.bt')}
 const key=[b.dataset.cor,W,H,dp,JSON.stringify(o)].join();put(c,memo('m'+key,()=>{M.q=dp;return M.carta(b.dataset.cor,W,H,o)}));c.style.cssText=`left:${-28*k}px;top:${-28*k}px;width:${(W+56)*k}px;height:${(H+56)*k}px`}
function draw(){const w=document.querySelector('#tray>.w'),rw=$('rw');if(document.body.dataset.p!='reward'||!rw||rw.hidden)return;last=1;const R=document.documentElement.style,H=document.querySelector('header.w').getBoundingClientRect().bottom,N=$('of').children.length||1,lado=innerWidth<=900,av=innerHeight-H;
 // k: escala do conjunto. Em tela baixa a figura encolhe antes de aparecer rolagem
 const kw=(innerWidth-24)/(249*N+20*(N-1)+16),k=lado?1:Math.max(Math.min(1,kw),Math.min(1.55,av/806,kw)),set=(a,v)=>R.setProperty(a,v);set('--hh',H+'px');set('--k',k);set('--pw',lado?Math.min(560,innerWidth-16)+'px':(249*N+20*(N-1)-95)*k+'px');set('--ar',(lado?86:170)*k+'px');set('--cp',1);
 if(!lado){const so=()=>rw.offsetHeight+43*k+(innerWidth<1101?w.offsetHeight-rw.offsetHeight:0)-av;let s=so();if(s>0){set('--cp',Math.max(0,1-s/(190*k)));s=so();if(s>0)set('--ar',Math.max(92*k,170*k-s)+'px')}}
 for(const b of $('of').querySelectorAll('.pc'))moldura(b,k,lado);
 let c=$('pn');if(!c){c=document.createElement('canvas');c.id='pn';c.setAttribute('aria-hidden','true');rw.prepend(c)}const W=rw.offsetWidth/k,h=rw.offsetHeight/k,h1=$('rT').offsetTop/k-10,kt=$('kit'),h2=kt.hidden||!kt.offsetHeight?h:kt.offsetTop/k-4,dp=Math.min(2,Math.max(1,devicePixelRatio*k)),wd=M.madeira.complete;
 put(c,memo(['p',W,h,h1,h2,dp,wd].join(),()=>{M.q=dp;return M.painel(W,h,h1,h2,W/2)}));c.style.cssText=`left:${-26*k}px;top:${-26*k}px;width:${(W+52)*k}px;height:${(h+52)*k}px`}
M.madeira.addEventListener('load',()=>last&&draw());let rz=0;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(draw)});document.fonts&&document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',()=>last&&draw());
const enf={faixa:()=>memo('faixa',M.faixa),moedas:()=>memo('moedas',()=>{M.q=3;return M.moedas()}),estrela:()=>memo('estrela',()=>{M.q=3;return M.estrela()}),voluta:()=>memo('voluta',()=>{M.q=3;return M.voluta()})};
window.Premio={draw,arte,boneco,put,pedra:(c,id)=>{put(c,A.runaP(id));c.classList.add('pd')},enfeite:(c,k)=>put(c,enf[k]())};
})();
