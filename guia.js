// Guia de primeiros passos (um balão que aponta para o lugar certo), navegação por setas e por controle.
// Não conhece as regras: o index diz o que mostrar (Guia.show) e avisa a cada redesenho (Guia.after).
(function(){
const $=i=>document.getElementById(i),qa=(s,r=document)=>[...r.querySelectorAll(s)];let still=calmo();addEventListener('calmo',()=>still=calmo());
const seenEl=e=>{if(!e||!e.isConnected)return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&(!e.checkVisibility||e.checkVisibility({checkVisibilityCSS:true}))};

/* ---------- balão ---------- */
const box=document.createElement('aside'),ring=document.createElement('i');box.id='gB';ring.id='gR';box.hidden=ring.hidden=true;ring.setAttribute('aria-hidden','true');
box.innerHTML='<p role="status"></p><span><button id="tipS"></button><button id="tipX"></button></span><i></i>';
let cur=null,near=0,lastBox='';
const covered=()=>!!document.querySelector('#hist:not([hidden]),#menu:not([hidden]),.scr:not([hidden])');
// t: null ou {k,text,sel,ok,skip}
function show(t){if(!box.isConnected)document.body.append(ring,box);
 if(!t){cur=null;box.hidden=ring.hidden=true;return}
 const fresh=!cur||cur.k!=t.k;cur=t;const p=box.firstChild;if(p.textContent!=t.text)p.textContent=t.text;$('tipX').textContent=t.ok;$('tipS').textContent=t.skip;
 box.classList.toggle('faz',!!t.faz);if(fresh){near=performance.now()+500;lastBox='';place()}}
const cross=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t)),rc=e=>{const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom}};
function place(){if(!cur)return;const fn=typeof cur.sel=='function',e=covered()?null:fn?cur.sel():qa(cur.sel).find(seenEl);if(!e){box.hidden=ring.hidden=true;lastBox='';return}
 const W=innerWidth,H=innerHeight;let q=fn?e:rc(e);
 // no celular o alvo pode estar abaixo da dobra: traz para a tela uma única vez
 if(near&&performance.now()>near){near=0;if(q.t<8||q.b>H-8)(fn?$('field'):e).scrollIntoView({block:q.b-q.t>H*.5?'start':'center',inline:'nearest',behavior:still?'auto':'smooth'})}
 const out=q.b<8||q.t>H-8||q.r<8||q.l>W-8;box.hidden=false;ring.hidden=out;const w=box.offsetWidth,h=box.offsetHeight,k=[q.l,q.t,q.r,q.b,W,H,w,h].map(Math.round).join();if(k==lastBox)return;lastBox=k;
 ring.style.cssText=`left:${q.l-5}px;top:${q.t-5}px;width:${q.r-q.l+10}px;height:${q.b-q.t+10}px`;
 const m=8,g=16,cx=(q.l+q.r)/2,cy=(q.t+q.b)/2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),av=qa('#bG,#bR,#bB,#rG,#plan .go,#plan .pG,#plan .pC,#rB button,.die,#dH,#sd,#hz').filter(x=>x!=e&&seenEl(x)).map(rc);
 const C=[['b',cx-w/2,q.b+g],['t',cx-w/2,q.t-g-h],['r',q.r+g,cy-h/2],['l',q.l-g-w,cy-h/2]].map(([s,x,y],i)=>{const X=cl(x,m,W-w-m),Y=cl(y,m,H-h-m),b={l:X,t:Y,r:X+w,b:Y+h};return{s,X,Y,c:cross(b,q)*6+av.reduce((a,o)=>a+cross(b,o)*2,0)+(s=='b'||s=='t'?Math.abs(Y-y):Math.abs(X-x))*40+i}}).sort((a,b)=>a.c-b.c)[0];
 box.style.left=C.X+'px';box.style.top=C.Y+'px';box.dataset.s=cross({l:C.X,t:C.Y,r:C.X+w,b:C.Y+h},q)>0||out?'':C.s;const v=C.s=='b'||C.s=='t';box.style.setProperty('--a',(v?cl(cx-C.X,18,w-18):cl(cy-C.Y,18,h-18))+'px')}

/* ---------- camadas: o que está por baixo de uma tela aberta não recebe foco ---------- */
const layer=()=>{const h=$('hist');if(h&&!h.hidden)return[h];const s=qa('.scr').find(e=>!e.hidden);if(s)return[s];if(!$('menu').hidden)return[$('menu')];return document.body.dataset.p=='reward'?[$('tray'),box]:null};
function layers(){const L=layer();for(const e of document.body.children)if(!/^(SCRIPT|STYLE)$/.test(e.tagName))e.inert=!!L&&!L.includes(e)}

/* ---------- foco ---------- */
let kb='',last='',lastP='';// kb: '' mouse ou toque, 'k' teclado, 'p' controle
const mode=m=>{if(kb!=m){kb=m;document.body.classList.toggle('kb',!!m);document.body.classList.toggle('pad',m=='p');Ajustes.icons(m=='p')}};
const list=()=>{const L=layer()||[document.body];return L.flatMap(r=>qa('button:not(:disabled),a[href],input,select',r)).filter(e=>seenEl(e)&&!e.closest('[inert]'))};
const key=e=>e.id?'#'+e.id:['o','b','n','k','f','x','h','g'].filter(d=>e.dataset[d]!==undefined).map(d=>`button[data-${d}="${e.dataset[d]}"]`)[0]||'';
const FIRST=['#rG','#plan .go','#bG','#skip','#of .sel','#of button','#kit .open','#mn .open','#rB .go','#rB button','.scr:not([hidden]) button','nav #nC','nav button'];
// sem rolagem suave: numa sequência rápida de setas a conta seria feita com a tela em movimento
const focus=e=>{e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'})};
function first(){const L=list();for(const s of FIRST){const e=L.find(e=>e.matches(s));if(e)return e}return L[0]}
// Depois de um redesenho o botão focado pode ter sumido: volta para o mesmo botão ou para a ação principal
function keep(){layers();if(!kb)return;const a=document.activeElement,p=document.body.dataset.p;if(a&&a!=document.body&&seenEl(a)&&!a.closest('[inert]')&&(a.tagName=='BUTTON'||kb=='k'&&p!='target'))return;
 let e=last&&p==lastP&&list().find(e=>e.matches(last));e=e||(p=='roll'&&$('bG').disabled?null:first());if(e)focus(e)}
let due=0;const after=()=>{if(!due)due=setTimeout(()=>{due=0;keep();place()},0)};
addEventListener('focusin',e=>{if(e.target.tagName=='BUTTON'){last=key(e.target);lastP=document.body.dataset.p}});
addEventListener('pointerdown',()=>mode(''),true);
function move(d){const L=list(),a=document.activeElement;if(!L.length)return false;if(!a||a==document.body||!seenEl(a)||a.closest('[inert]')){const e=first();if(e)focus(e);return!!e}
 const r=rc(a),h=d=='left'||d=='right',s=d=='right'||d=='down'?1:-1;let best=null,bs=1e9;
 for(const e of L){if(e==a)continue;const q=rc(e),m=h?(s>0?q.l-r.r:r.l-q.r):(s>0?q.t-r.b:r.t-q.b),c=h?((q.l+q.r)-(r.l+r.r))*s:((q.t+q.b)-(r.t+r.b))*s;if(c<=4||m<-12&&!(m>-Math.min(h?r.r-r.l:r.b-r.t,h?q.r-q.l:q.b-q.t)*.5))continue;
  const gap=h?Math.max(0,q.t-r.b,r.t-q.b):Math.max(0,q.l-r.r,r.l-q.r),cen=Math.abs(h?(q.t+q.b)-(r.t+r.b):(q.l+q.r)-(r.l+r.r))/2,v=Math.max(0,m)+gap*3+cen*(h?.6:.25);if(h&&gap>0&&m<0)continue;if(v<bs)bs=v,best=e}
 if(!best)return false;focus(best);return true}
// entra na fila depois do teclado do jogo, que tem preferência (menu, idioma e reordenar)
addEventListener('DOMContentLoaded',()=>addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;if(!e.pad&&/^(Arrow|Tab|Enter| $|Escape|[a-z0-9]$)/i.test(k))mode('k');if(k.toLowerCase()=='t'&&!box.hidden){$('tipX').click();return}
 if(!k.startsWith('Arrow')||/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement||{}).tagName))return;if(e.defaultPrevented)return;
 if(move(k.slice(5).toLowerCase()))e.preventDefault()}));

/* ---------- controle ---------- */
const send=k=>{const e=new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true});e.pad=true;(document.activeElement||document.body).dispatchEvent(e)};
const held={},T0=380,T1=130;
function back(){if(window.Plano&&Plano.back())return;const b=document.querySelector('#rB [data-b=back],#plan:not([hidden]) [data-a=vo]');if(covered()||seenEl($('rX'))||$('bO').classList.contains('sel'))send('Escape');else if(!box.hidden)$('tipX').click();else if(seenEl(b))b.click()}
const PAD={ok:()=>{const a=document.activeElement;if(a&&a.tagName=='BUTTON'&&seenEl(a)&&!a.disabled&&!a.closest('[inert]'))a.click();else{const e=first();e&&focus(e)}},volta:back,rolar:()=>send('r'),passo:()=>send('m'),ordem:()=>send('o'),vel:()=>send('v'),auto:()=>send('a'),pula:()=>send('p'),dica:()=>box.hidden||send('t'),menu:()=>send('Escape')};
function scroller(){return qa('.scr').find(e=>!e.hidden)||(document.body.dataset.p=='reward'?$('tray'):document.scrollingElement)}
function pads(now){let P=[];try{P=[...navigator.getGamepads()].filter(Boolean)}catch(e){}const g=P[0];if(!g)return;Ajustes.seen(g);const B=i=>!!g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.5),[x=0,y=0,,z=0]=g.axes;
 const D={up:B(12)||y<-.55&&Math.abs(y)>Math.abs(x),down:B(13)||y>.55&&Math.abs(y)>Math.abs(x),left:B(14)||x<-.55&&Math.abs(x)>=Math.abs(y),right:B(15)||x>.55&&Math.abs(x)>=Math.abs(y)};
 if(Ajustes.cap){for(let i=0;i<g.buttons.length;i++){const on=B(i);if(on&&!held['b'+i]&&Ajustes.took(i)){for(let j=0;j<g.buttons.length;j++)held['b'+j]=B(j);return}held['b'+i]=on}return}
 for(const d in D){if(!D[d]){held[d]=0;continue}if(!held[d]||now>held[d]){held[d]=now+(held[d]?T1:T0);mode('p');send('Arrow'+d[0].toUpperCase()+d.slice(1))}}
 for(let i=0;i<g.buttons.length;i++){if(i>11&&i<17)continue;const on=B(i);if(on&&!held['b'+i]){held['b'+i]=on;mode('p');for(const a in PAD)if(Ajustes.pad(a)===i){PAD[a]();break}}held['b'+i]=on}
 if(Math.abs(z)>.25)scroller().scrollTop+=z*16}
let n=0;(function loop(t){requestAnimationFrame(loop);if(++n%4==0&&cur)place();if(n%12==0&&kb=='p')Ajustes.icons(true);if(navigator.getGamepads)pads(t||0)})();
// nas Opções o nome fica fora do botão: liga um ao outro para o leitor de tela
qa('.oP>div>b').forEach((b,i)=>{b.id=b.id||'oN'+i;qa('button',b.parentElement).forEach(x=>x.setAttribute('aria-describedby',b.id))});
// o aro pisca em verde quando o passo é cumprido
function feito(){if(ring.hidden||still)return;const r=ring.cloneNode();r.id='';r.style.cssText=ring.style.cssText+';position:fixed;z-index:14;pointer-events:none;border:4px solid #7fe0c8;border-radius:8px;animation:gok .55s ease-out both';document.body.append(r);setTimeout(()=>r.remove(),600)}
window.Guia={show,feito,after,layers,move,get on(){return!box.hidden}};
})();
