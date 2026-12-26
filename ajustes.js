// Ajustes do jogador: escala da interface (1440p, 4K), tamanho de letra, movimento reduzido, alto contraste, volumes,
// teclas e botões do controle. Primeiro script da página: os outros já encontram tudo no lugar.
//   window.calmo()  movimento reduzido? (opção do jogo ou do sistema); muda ao vivo e avisa com o evento 'calmo'
//   Ajustes.apply(G) depois de carregar o progresso | Ajustes.ui() refaz os controles da tela de Opções
(function(){
const R=document.documentElement,$=i=>document.getElementById(i),tt=(...a)=>Lang.t(...a);
/* ---------- folhas de estilo: vw e vh descontam a escala; toda letra em px, vw ou vh obedece a --l ---------- */
const conv=c=>c.replace(/(-?\d*\.?\d+)([dsl]?v[wh])\b/g,'calc($1$2/var(--ui,1))').replace(/(font-size|font):([^;}]*)/g,(m,p,v)=>p+':'+v.replace(/calc\(-?[\d.]+[dsl]?v[wh]\/var\(--ui,1\)\)|\d*\.?\d+px/g,x=>`calc(${x}*var(--l,1))`));
const sheets=[...document.querySelectorAll('style')];for(const s of sheets)s.textContent=conv(s.textContent);
/* ---------- escala: o mesmo que o zoom do navegador faria, mas automático ----------
   A página inteira cresce com zoom; as medidas que os scripts leem voltam para px da página. */
let ui=1,ac={};const gW=Object.getOwnPropertyDescriptor(window,'innerWidth'),gH=Object.getOwnPropertyDescriptor(window,'innerHeight'),gD=Object.getOwnPropertyDescriptor(window,'devicePixelRatio'),rW=()=>gW.get.call(window),rH=()=>gH.get.call(window);
const can=(()=>{try{if(!gW.get||!gD.get)return false;const e=document.createElement('div');e.style.cssText='position:absolute;width:100px;height:1px;zoom:2';document.body.append(e);const w=e.getBoundingClientRect().width;e.remove();return Math.abs(w-200)<1}catch(e){return false}})();
if(can){Object.defineProperty(window,'innerWidth',{configurable:true,get:()=>rW()/ui});Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>rH()/ui});Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:()=>gD.get.call(window)*ui});
 for(const P of[Element.prototype,Range.prototype]){const f=P.getBoundingClientRect;P.getBoundingClientRect=function(){const r=f.call(this);return ui==1?r:new DOMRect(r.x/ui,r.y/ui,r.width/ui,r.height/ui)}}
 for(const k of['clientX','clientY','x','y']){const d=Object.getOwnPropertyDescriptor(MouseEvent.prototype,k);if(d&&d.get)Object.defineProperty(MouseEvent.prototype,k,{configurable:true,enumerable:true,get(){return d.get.call(this)/ui}})}}
// o jogador multiplica a escala automática; o teto é o que ainda deixa a tela inteira utilizável
const base=()=>{const k=Math.min(rW()/1920,rH()/1080);return k<1.12?1:Math.min(3,Math.round(k*50)/50)},teto=()=>Math.max(1,Math.floor((rW()<=900?rW()/340:Math.min(rW()/1120,rH()/700))*50)/50);
function fit(){if(!can)return;const n=Math.round(Math.min(teto(),base()*(ac&&ac.hud||1))*100)/100;if(n==ui)return;ui=n;R.style.zoom=n==1?'':n;R.style.setProperty('--ui',n)}
addEventListener('resize',fit,true);fit();
/* ---------- movimento reduzido, contraste e letra ---------- */
const sys=matchMedia('(prefers-reduced-motion:reduce)'),nat=window.matchMedia.bind(window);
try{const D=window.desk;ac=JSON.parse(D&&D.load&&D.load()||localStorage.getItem('odds-demo')||'{}').ac||{}}catch(e){}
const calmo=window.calmo=()=>!!ac.calmo||sys.matches;
window.matchMedia=q=>/prefers-reduced-motion:\s*reduce/.test(q)?{media:q,get matches(){return calmo()},addEventListener(t,f){addEventListener('calmo',f)},removeEventListener(t,f){removeEventListener('calmo',f)},addListener(){},removeListener(){}}:nat(q);
const RM=[];(function(){const go=L=>{for(const r of L)if(r.media&&/prefers-reduced-motion:\s*reduce/.test(r.conditionText||r.media.mediaText))RM.push([r,r.media.mediaText]);else if(r.cssRules)go(r.cssRules)};for(const s of sheets)try{go(s.sheet.cssRules)}catch(e){}})();
let was=null;function look(){R.toggleAttribute('data-calmo',calmo());R.toggleAttribute('data-contraste',!!ac.contraste);{const l=ac.letra||1;R.style.setProperty('--l',l);R.dataset.letra=l>=1.25?1.3:l>=1.1?1.15:1}fit();for(const[r,t]of RM)r.media.mediaText=ac.calmo?'all':t;if(was!==null&&was!=calmo())dispatchEvent(new Event('calmo'));was=calmo()}
sys.addEventListener&&sys.addEventListener('change',look);look();
/* ---------- japonês: a pontuação que o código cola entre frases (". ", ": ", ", ") vira a de lá ---------- */
const JA='[ぁ-んァ-ヶー一-龠々「」（）％]',JR=[[new RegExp('('+JA+'|^)\\. ','g'),'$1。'],[new RegExp('('+JA+')\\.(?=$)'),'$1。'],[/^\.$/,'。'],[new RegExp('('+JA+'|^): ?','g'),'$1：'],[new RegExp('('+JA+')[,;] ?','g'),'$1、'],[new RegExp('[,;] (?='+JA+')','g'),'、'],[new RegExp('\\. (?='+JA+')','g'),'。']];
const jfix=n=>{if(n.nodeType==1){if(/^(SCRIPT|STYLE)$/.test(n.tagName))return;for(const c of n.childNodes)jfix(c);return}if(n.nodeType!=3||!/[.,:;]/.test(n.data))return;let t=n.data;for(const[a,b]of JR)t=t.replace(a,b);if(t!=n.data)n.data=t};
new MutationObserver(L=>{if(R.lang!='ja')return;for(const m of L)m.type=='characterData'?jfix(m.target):m.addedNodes.forEach(jfix)}).observe(document.body,{childList:true,characterData:true,subtree:true});
/* ---------- ações: tecla e botão do controle, os dois trocáveis ---------- */
const A={ok:['Confirmar',null,0],volta:['Voltar',null,1],rolar:['Rolar de novo','r',2],passo:['Ação principal','m',3],ordem:['Reordenar dados','o',4],vel:['Velocidade da batalha','v',5],auto:['Plano automático','a',6],pula:['Pular a batalha','p',7],dica:['Fechar a dica','t',8],menu:['Menu',null,9],recua:['Voltar um passo','backspace',null]};if(!(window.DLC&&DLC.tatica))delete A.auto;
const FIXO={ok:'Enter',volta:'Esc',menu:'Esc'},NO=/^(arrow|enter$| $|escape$|tab$|shift$|control$|alt$|meta$|capslock$|dead$|f\d+$|\d$|unidentified$|process$|altgraph$|contextmenu$)/;
let G=null,cap=null,msg='';const S=()=>G||{},key=a=>A[a]?(S().tec||{})[a]||A[a][1]:'',pad=a=>{if(!A[a])return-1;const v=(S().bot||{})[a];return v===undefined?A[a][2]:v};
// a tecla escolhida vira a tecla que o jogo conhece; a antiga, se ficou sem dono, não faz nada
addEventListener('keydown',e=>{if(cap&&cap.d=='k'&&e.isTrusted){e.preventDefault();e.stopImmediatePropagation();const k=e.key.toLowerCase();if(k=='escape'){cap=null;msg='';binds()}else if(NO.test(k)){msg=tt('Esta tecla já tem função fixa. Escolha outra.');binds()}else bind('k',cap.a,k);return}
 if(cap&&e.isTrusted&&e.key=='Escape'){cap=null;e.stopImmediatePropagation();binds();return}
 if(!e.isTrusted||e.ctrlKey||e.metaKey||e.altKey||!S().tec||/^(INPUT|TEXTAREA)$/.test((e.target||{}).tagName))return;const k=e.key.toLowerCase(),a=Object.keys(A).find(a=>A[a][1]&&key(a)==k);
 if(a?A[a][1]==k:!Object.values(A).some(v=>v[1]==k))return;e.preventDefault();e.stopImmediatePropagation();if(a)(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:A[a][1],bubbles:true,cancelable:true,repeat:e.repeat}))},true);
function bind(d,a,v){const f=d=='k'?key:pad,n=d=='k'?'tec':'bot',o={...(G[n]||{})},b=Object.keys(A).find(x=>x!=a&&f(x)===v),old=f(a);o[a]=v;if(b)o[b]=old;G[n]=o;cap=null;msg=b?tt('Trocou de lugar com {0}.',tt(A[b][0])):'';H.save();binds();H.snd('lock')}
/* ---------- controle: nome de cada botão conforme o aparelho ---------- */
let kind='x';const sv=d=>`<svg viewBox="0 0 16 16"><path d="${d}"/></svg>`,PS=['M3 3L13 13M13 3L3 13','M8 2.5A5.5 5.5 0 1 0 8.01 2.5Z','M3 3H13V13H3Z','M8 2.5L14 13H2Z','M2 4H9V11H2ZM6 11V13H14V6H9','M2 4H14M2 8H14M2 12H14'];
const NM={x:['A','B','X','Y','LB','RB','LT','RT',4,5,'L3','R3'],p:[0,1,2,3,'L1','R1','L2','R2',4,5,'L3','R3'],n:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3']};
const btn=i=>{if(i==null)return'';const n=NM[kind][i],s=typeof n=='number';return`<kbd class="pb k${kind} b${i}">${s?sv(PS[n]):n===undefined?i:n}</kbd>`};
const seen=g=>{const k=/054c|dualsense|dualshock|playstation|wireless controller/i.test(g.id)?'p':/057e|nintendo|joy-?con|switch/i.test(g.id)?'n':'x';if(k!=kind){kind=k;binds()}};
// ícones na tela só enquanto o controle está em uso
const TG={rolar:'#bR',passo:'#bG,#plan .go,#rG,body:is([data-p=shop],[data-p=note]) #rB .go',auto:'#bA,#plan [data-a=au]',volta:'#bV,#plan [data-a=vo],.scr:not([hidden]) .sH [data-x=""],#rB [data-b=back],#hS',ordem:'#bO',vel:'#fight>span',pula:'#skip',dica:'#tipX',menu:'#bM'};
function icons(on){if(!on){document.querySelectorAll('kbd.pt').forEach(e=>e.remove());return}for(const a in TG)for(const e of document.querySelectorAll(TG[a])){const h=btn(pad(a)),o=e.querySelector('kbd.pt');if(o&&o.dataset.k==h.length+kind+pad(a))continue;o&&o.remove();e.insertAdjacentHTML('afterbegin',h);const n=e.firstElementChild;n.classList.add('pt');n.setAttribute('aria-hidden','true');n.dataset.k=h.length+kind+pad(a)}}
/* ---------- tela de Opções ---------- */
const V={g:['Volume geral',1],m:['Música',.7],e:['Efeitos',1]},vol=k=>{const v=(S().vol||{})[k];return typeof v=='number'?v:V[k][1]};
const kn=k=>k==null?'':k.length==1?k.toUpperCase():k[0].toUpperCase()+k.slice(1);
function vols(){const e=$('oV');if(!e)return;e.innerHTML=Object.keys(V).map(k=>{const p=Math.round(vol(k)*100);return`<div><b>${tt(V[k][0])}</b><span class="vo" role="group" aria-label="${tt(V[k][0])}"><button data-vo="${k}-" aria-label="${tt('Diminuir')}: ${tt(V[k][0])}" ${p<=0?'disabled':''}>−</button><i class="bar" aria-hidden="true"><i style="width:${p}%"></i></i><output>${p}%</output><button data-vo="${k}+" aria-label="${tt('Aumentar')}: ${tt(V[k][0])}" ${p>=100?'disabled':''}>+</button></span></div>`}).join('')}
const tg=(id,on,a='Ligado',b='Desligado')=>{const e=$(id);if(e){e.textContent=tt(on?a:b);e.setAttribute('aria-pressed',!!on)}};
const MD={letra:['Tamanho da letra','oT',.8,1.5,.05],hud:['Tamanho da interface','oU',.7,1.6,.1]};
function acUI(){if(!$('oT'))return;for(const k in MD){const[n,id,a,b,st]=MD[k],v=ac[k]||1,e=$(id),top=k=='hud'&&can?teto()/base():9;if(!e)continue;e.innerHTML=`<span class="vo" role="group" aria-label="${tt(n)}"><button data-md="${k}-" aria-label="${tt('Diminuir')}: ${tt(n)}" ${v<=a+.001?'disabled':''}>−</button><i class="bar" aria-hidden="true"><i style="width:${(v-a)/(b-a)*100}%"></i></i><output>${Math.round(v*100)}%</output><button data-md="${k}+" aria-label="${tt('Aumentar')}: ${tt(n)}" ${v>=b-.001||v+st>top+.001?'disabled':''}>+</button></span>${k=='hud'&&top<b?`<small>${tt('Nesta tela, o máximo que cabe é {0}%.',Math.floor(top*10+.001)*10)}</small>`:''}`}const uo=$('oU');if(uo&&!can)uo.parentElement.hidden=true;tg('oC',calmo());$('oC').disabled=sys.matches;tg('oK',ac.contraste);const j=S().ajuda;$('oJ').textContent=tt(j==1?'Sempre':j===0?'Nunca':'Até a dificuldade 2')}
function binds(){const e=$('oB');if(!e||!G)return;const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.bd;
 e.innerHTML=`<p class="bH"><span></span><b>${tt('Teclado')}</b><b>${tt('Controle')}</b></p>`+Object.keys(A).map(a=>{const c=d=>cap&&cap.a==a&&cap.d==d;return`<p><span>${tt(A[a][0])}</span>${A[a][1]?`<button data-bd="k${a}" class="${c('k')?'sel':''}" aria-label="${tt(A[a][0])}, ${tt('Teclado')}: ${kn(key(a))}">${c('k')?tt('Aperte…'):`<kbd>${kn(key(a))}</kbd>`}</button>`:`<i>${FIXO[a]}</i>`}${A[a][2]!=null?`<button data-bd="p${a}" class="${c('p')?'sel':''}" aria-label="${tt(A[a][0])}, ${tt('Controle')}">${c('p')?tt('Aperte…'):btn(pad(a))}</button>`:'<i></i>'}</p>`}).join('')+`<p class="bM" role="status">${msg}</p>`;if(f){const b=e.querySelector(`[data-bd="${f}"]`);b&&b.focus({preventScroll:true})}}
function uiAll(){if(!G)return;vols();acUI();binds()}
let H={save(){},snd(){},redraw(){}};
function apply(g,h){G=g;if(h)H=h;ac=G.ac=G.ac&&typeof G.ac=='object'?G.ac:{};for(const k in MD)if(!(ac[k]>=MD[k][2]&&ac[k]<=MD[k][3]))delete ac[k];for(const n of['tec','bot'])if(G[n]&&typeof G[n]!='object')delete G[n];look();try{window.Sfx&&Sfx.vol&&Sfx.vol(G.vol||{g:1,m:.7,e:1})}catch(e){}uiAll()}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled||!G)return;const d=b.dataset;
 if(d.vo){const k=d.vo[0];G.vol={g:vol('g'),m:vol('m'),e:vol('e'),[k]:Math.max(0,Math.min(1,Math.round(vol(k)*10+(d.vo[1]=='+'?1:-1))/10))};H.save();try{Sfx.vol&&Sfx.vol(G.vol)}catch(e){}vols();if(k!='m')H.snd('coin');const n=document.querySelector(`[data-vo="${d.vo}"]`),o=document.querySelector(`[data-vo="${k+(d.vo[1]=='+'?'-':'+')}"]`);(n.disabled?o:n).focus({preventScroll:true});return}
 if(d.md){const k=d.md.slice(0,-1),m=MD[k],up=d.md.endsWith('+');ac[k]=Math.round(Math.max(m[2],Math.min(m[3],(ac[k]||1)+(up?m[4]:-m[4])))*100)/100;look();dispatchEvent(new Event('resize'));H.save();acUI();H.snd('lock');H.redraw();const n=document.querySelector(`[data-md="${d.md}"]`),o=document.querySelector(`[data-md="${k+(up?'-':'+')}"]`);(n.disabled?o:n).focus({preventScroll:true});return}
 if(b.id=='oC'){ac.calmo=ac.calmo?0:1;look();H.save();acUI();return}if(b.id=='oK'){ac.contraste=ac.contraste?0:1;look();H.save();acUI();return}
 if(b.id=='oJ'){const j=G.ajuda;if(j==1)G.ajuda=0;else if(j===0)delete G.ajuda;else G.ajuda=1;H.save();acUI();H.redraw();return}
 if(b.id=='oR'){delete G.tec;delete G.bot;cap=null;msg=tt('Teclas e botões voltaram ao padrão.');H.save();binds();return}
 if(d.bd){const a=d.bd.slice(1);cap=cap&&cap.a==a&&cap.d==d.bd[0]?null:{a,d:d.bd[0]};msg=cap?tt(cap.d=='k'?'Aperte a tecla nova. Esc cancela.':'Aperte o botão novo no controle. Esc no teclado cancela.'):'';binds()}});
// o laço do controle (guia.js) entrega aqui o primeiro botão apertado
function took(i){if(!cap||cap.d!='p')return false;if(i>=12&&i<=16)return true;bind('p',cap.a,i);return true}
// chance em % e selo "Melhor": somem a partir da dificuldade 3, a não ser que o jogador religue
const ajuda=()=>{const j=S().ajuda;return j==1||j!==0&&(!(G&&G.run)||(G.run.tier|0)<3)};
// cabe(e): se o texto passar da caixa, diminui a letra só ali, até caber
const cabe=e=>{e.style.removeProperty('--l');for(let l=ac.letra||1;l>.72&&e.scrollHeight>e.clientHeight+2;l-=.04)e.style.setProperty('--l',l.toFixed(2))};
window.Ajustes={apply,cabe,ui:uiAll,pad,seen,icons,took,ajuda,get cap(){return cap&&cap.d=='p'},get ui1(){return ui},get letra(){return ac.letra||1}};
})();
