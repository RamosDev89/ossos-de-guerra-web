// Bancada do mapa: uma barra só com dados, reordenar, fundir, relíquias e fortaleza; menu, som, nome do lugar e números no alto.
// Os botões são os mesmos do resto do jogo (mesmos ids): aqui eles só mudam de lugar enquanto o mapa está aberto.
//   Bancada.lay(p)  muda os botões de lugar e acerta as medidas   | Bancada.ui(r)  dados, relíquias e textos
//   Bancada.cab()  desenhos dos botões e da faixa, em todas as telas
//   Bancada.menu() desenhos do menu principal
//   Bancada.topo / Bancada.pe   quanto a tela perde em cima e embaixo, em px
(function(){
const $=i=>document.getElementById(i),B=document.body,H=document.querySelector('header.w');let X,on=false,larga=null,placa=null,k=1;
const bc=document.createElement('section');bc.id='bc';bc.hidden=true;bc.innerHTML='<canvas id="bcM" aria-hidden="true"></canvas><div class="bD"><h3></h3><div class="ds"></div></div><div class="bA"></div><div class="bR"><h3></h3><div class="rs"></div></div><div class="bG"></div>';$('rc').before(bc);
const bp=document.createElement('div');bp.id='bp';bp.hidden=true;H.append(bp);const q=s=>bc.querySelector(s),novo=document.createElement('small');novo.id='bN';
const nums=[...H.children].filter(e=>e.tagName=='SPAN');
// imagens pintadas uma vez só, na primeira vez que o mapa abre
const im={},pinta=(id,f)=>im[id]=im[id]||(()=>{const c=document.createElement('canvas');f(c);return`url(${c.toDataURL('image/webp',.95)})`})(),med=(e,g,b)=>{const v=pinta(g+b,c=>Token.botao(c,g,b));if(e.im!=v){e.im=v;e.style.setProperty('--im',v)}};
let pk='';function painel(){if(!larga||bc.hidden)return;const W=bc.offsetWidth/k,h=bc.offsetHeight/k,dp=Math.min(2.5,Math.max(1,devicePixelRatio*k)),id=[W,h,dp,Mold.madeira.complete].join();if(id==pk||!W)return;pk=id;Mold.q=dp;Premio.put($('bcM'),Mold.painel(W,h,0,h,-1));$('bcM').style.cssText=`left:${-26*k}px;top:${-26*k}px;width:${(W+52)*k}px;height:${(h+52)*k}px`}
function lay(p){const m=p=='map',g=innerWidth>900;k=g?Math.min(1.5,Math.max(.86,Math.min(innerWidth/1280,innerHeight/760))):1;B.style.setProperty('--b',k);B.style.setProperty('--c',g?Math.min(1.2,k):1);
 // a placa de números vale em todas as telas largas; os botões da barra só vão para lá no mapa
 if(g!=placa){placa=g;bp.hidden=!g;if(g)bp.append(...nums);else for(const e of nums)H.insertBefore(e,on?$('mute'):$('bF'))}
 if(m!=on){on=m;bc.hidden=!m;
  if(m){q('.bA').append($('bO'),$('bU'));q('.bR').append($('bL'));q('.bG').append($('bF'));$('bF').append(novo)}
  else{$('tools').append($('bU'),$('bO'),$('bL'));H.insertBefore($('bF'),$('mute'));novo.remove();$('bU').disabled=false;for(const b of['bO','bU','bL','bF'])$(b).removeAttribute('aria-label');$('bU').title='';$('bL').classList.remove('vz');for(const b of['bO','bU'])$(b).style.removeProperty('--l');$('bL').style.left=''}}
 larga=m?g:null;
 if(m){B.style.setProperty('--bh',(g?126*k:bc.offsetHeight+8)+'px');painel()}}
// imagens dos botões e da faixa do título, iguais em todas as telas
let mk='';function menu(){const f=pinta('faixa',c=>Premio.enfeite(c,'faixa'));if(B.fx!=f){B.fx=f;B.style.setProperty('--faixa',f)}const n=document.querySelector('#mB nav');for(const[s,g]of[['#nN','ban'],['[data-x=fort]','forte'],['[data-x=marks]','glory'],['[data-x=rules]','livro'],['[data-x=opts]','roda'],['[data-x=dia]','sol'],['[data-x=cron]','rolo'],['#nQ','sai']]){const e=n.querySelector(s);e&&med(e,g,g=='forte'?'ouro':'bronze')}
 // a madeira da bancada, do tamanho do menu
 if(innerWidth<821||!n.offsetHeight)return;const u=parseFloat(getComputedStyle(n).width)/97,W=Math.round(u*99),h=n.offsetHeight+20,id=[W,h,Mold.madeira.complete].join();if(id==mk)return;mk=id;Mold.q=Math.min(2,Math.max(1,devicePixelRatio));n.style.setProperty('--doca',`url(${Mold.painel(W,h,0,h,-1).toDataURL('image/webp',.95)})`)}
function cab(){for(const[b,g]of[['bM','menu'],['mute',X.G.snd?'som':'mudo'],['bO','troca'],['bU','funde']])med($(b),g,'bronze');med($('bF'),'forte','ouro');med($('bL'),'amuleto','verde');const h=document.querySelector('header h1');if(!h.im){h.im=1;h.style.setProperty('--im',pinta('faixa',c=>Premio.enfeite(c,'faixa')))}$('bM').setAttribute('aria-label','Menu');innerWidth>900&&h.offsetHeight&&cabe(h)}
function rel(){cab();if(!on)return;const r=X.G.run,S=X.S,tt=X.tt,R=Object.keys(r.rel).filter(i=>r.rel[i]&&S.RELICS[i]).reverse(),L=[...(S.GENS[r.gen]?[['g_'+r.gen,S.GENS[r.gen]]]:[]),...R.map(i=>[i,S.RELICS[i]])],b=$('bL'),op=b.getAttribute('aria-expanded')=='true',e=q('.rs');
 b.hidden=false;b.disabled=!L.length;b.setAttribute('aria-label',tt(op?'Fechar relíquias':'Relíquias')+` (${L.length})`);
 let n=0;if(larga){e.innerHTML='';b.textContent=tt('Ver tudo')+' +9';const w=q('.bR').clientWidth-b.offsetWidth-10*k;n=Math.max(0,Math.min(L.length,Math.floor((w+8*k)/(66*k))))}
 const v=L.slice(0,n),id=v.map(x=>x[0]).join()+L.length+X.G.lang;e.innerHTML=L.length?v.map(()=>'<canvas></canvas>').join(''):`<p>${tt('Nenhuma ainda')}</p>`;e.querySelectorAll('canvas').forEach((c,i)=>{const[j,x]=v[i];if(j.startsWith('g_'))window.Gal&&Gal.item(c,j);else X.relicArt(c,j);c.title=x.n+': '+x.d});
 b.innerHTML=larga?tt(op?'Fechar':'Ver tudo')+(!op&&L.length>n?` <i>+${L.length-n}</i>`:''):`${tt(op?'Fechar':'Relíquias')}${L.length?`<i>${L.length}</i>`:''}`;b.classList.toggle('vz',!L.length);b.style.left=larga?(14+66*n)*k+'px':''}
function ui(r){if(!on)return;const tt=X.tt,S=X.S,D=r.dice,mv=$('bO').getAttribute('aria-pressed')=='true';bc.setAttribute('aria-label',tt('Seu exército'));q('.bD h3').textContent=tt('Seus dados');q('.bR h3').textContent=tt('Relíquias');
 // no mapa estes dois ficam sempre no lugar, apagados quando não servem
 const o=$('bO'),u=$('bU');o.hidden=!mv&&!X.ordem(r);if(D.length<2)o.disabled=true;o.textContent=tt(mv?'Concluir':'Reordenar');o.setAttribute('aria-label',tt(mv?'Concluir ordem':'Reordenar dados'));u.disabled=u.hidden||mv;u.hidden=false;u.textContent=tt('Fundir');u.setAttribute('aria-label',tt('Fundir dados'));u.title=u.disabled&&!mv?tt('Escolha dois dados iguais'):'';
 novo.textContent='▲ '+tt('Melhorias disponíveis');$('bF').setAttribute('aria-label',tt('Fortaleza')+', '+tt('{0} de glória',X.G.g));
 const e=q('.ds');e.style.setProperty('--p',D.length>6?56:D.length>5?62:70);e.innerHTML=D.map(d=>`<span title="d${d.t} ${S.T[d.t].n}${d.r?', '+S.RUNES[d.r.id].n+' '+d.r.l:''}"><canvas></canvas><b class="${d.r?'ru':''}">d${d.t}${d.l?' +'+d.l*X.M():''}</b></span>`).join('');e.querySelectorAll('canvas').forEach((c,i)=>{const d=D[i];window.Premio?Premio.arte('peca')(d.t,d.q)(c):X.dieArt(c,d.t,d.q)});rel();
 for(const x of[o,u])x.offsetHeight&&cabe(x);lay('map')}
// nome comprido: diminui a letra só ali
function cabe(e){e.style.removeProperty('--l');for(let l=Ajustes.letra;l>.6&&e.scrollWidth>e.clientWidth+1;l-=.04)e.style.setProperty('--l',l.toFixed(2))}
q('.rs').addEventListener('click',e=>{if(e.target.tagName=='CANVAS')$('bL').click()});
Mold.madeira.addEventListener('load',()=>{pk=mk='';painel();menu()});
window.Bancada={lay,cab,menu,ui,rel,init:x=>{X=x;addEventListener('resize',()=>{lay(B.dataset.p);on&&ui(X.G.run);cab();menu()})},get topo(){return on&&larga?62*k:0},get pe(){return on&&larga?168*k:0},get barra(){return on&&larga?130*k:14}};
})();
