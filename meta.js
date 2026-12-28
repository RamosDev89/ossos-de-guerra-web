// O que atravessa as campanhas: feitos, crônicas, desafio do dia e o que o compêndio lembra dos inimigos.
// O index.html chama Meta.wire(ponte, funções) uma vez, antes de abrir o jogo, e recebe de volta as mesmas funções com estes ganchos por fora.
// Campos novos em G: feats, fo (encontros), cr (crônicas), rc (recordes), dia (pontos por data), park (a outra campanha guardada).
(function(){
const S=window.Sim,L=window.Lang,tt=L.t,$=i=>document.getElementById(i),low=s=>L.lc(s);
let A=null,F=null; // A: ponte com o jogo; F: funções já com ganchos

/* ---------- sorteio com semente ----------
   Só no desafio do dia. sim.js sorteia por Math.random(); aqui ele é trocado, durante uma única chamada, por um gerador
   cuja chave vem da data e do ponto da campanha. Como a chave não depende de nada guardado em memória, recarregar não muda o sorteio. */
const nat=Math.random,hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0};
const gen=k=>{let a=hash(k);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const use=(f,fn)=>{const o=Math.random;Math.random=f;try{return fn()}finally{Math.random=o}};
// Fortaleza do desafio: a mesma para todos, para a pontuação não depender de quanto já se jogou
const DU={vida:2,dano:2,bolsa:1,mapas:3,forma:5,flanco:4,tatica:6};
const run=()=>A&&A.G&&A.G.run,day=()=>{const r=run();return r&&r.day};
let cur=null; // jogada em andamento: k = chave, n = contagem de sorteios por função
const sub=(n,fn)=>{const d=day(),r=run();if(!d||!cur&&n!='shop')return fn();
 const k=n=='map'?[d,n,r.act]:cur?[cur.k,n,cur.n[n]=(cur.n[n]||0)+1]:[d,n,r.act,r.pos,r.rc];return use(gen(k.join('|')),fn)};
const act=(n,f)=>function(...a){const d=day();if(!d||cur)return f.apply(this,a);const r=run(),w=n=='enter'?'':r.pos+'|'+(r.tn|0)+'|'+r.phase+(n=='reroll'?'|'+r.rr:'');
 cur={k:[d,n,r.act,w,a.filter(x=>typeof x=='number')].join('|'),n:{},b:n=='march'};try{return use(gen(cur.k),()=>f.apply(this,a))}finally{cur=null}};
const S0={...S};
for(const[k,i]of Object.entries({mods:0,rerolls:0,relic:1,offers:1,shop:1,glory:2,loot:-1,roll:-1}))S[k]=(...a)=>{if(i>=0&&day())a[i]=DU;return sub(k,()=>S0[k](...a))};
{const Q=window.Tatica;for(const[k,i]of[['unlocked',0],['auto',3],['valid',2],['zone',1]]){const f=Q[k];Q[k]=(...a)=>{if(day()&&(k!='auto'||a[3]))a[i]=DU;return f(...a)}}const f=Q.preview;Q.preview=(r,p,o)=>f(r,p,day()?{...o,up:DU}:o)}
// O terceiro argumento marca mapas de referência (níveis de perigo): sempre os mesmos, em qualquer campanha
S.map=(a,t,ref)=>ref===undefined?sub('map',()=>S0.map(a,t)):use(gen('ref|'+a+'|'+ref),()=>S0.map(a,t));
for(const e of Object.values(S.EV))for(const o of e.o){const f=o.f;o.f0=f;o.f=(r,up)=>sub('ev',()=>f(r,day()?DU:up))}
// Batalha do desafio: gerador próprio, passo único e o mesmo número de bonecos em qualquer aparelho
S.units=(t,m,s,o)=>{return cur&&cur.b?sub('units',()=>S0.units(t,m,s,o)):S0.units(t,m,s,o)};
S.battle=(a,b,o)=>{const B=S0.battle(a,b,o);if(day()&&cur&&cur.b)B.rng=gen(cur.k+'|luta');return B};
S.step=(B,dt)=>{if(!B.rng)return S0.step(B,dt);use(B.rng,()=>{for(let n=Math.max(1,Math.round(dt*60));n>0;n--)S0.step(B,1/60)})};

/* ---------- datas ---------- */
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const date=(s,o)=>{const[y,m,d]=s.split('-');try{return new Date(y,m-1,d).toLocaleDateString(L.cur,o||{day:'numeric',month:'short',year:'numeric'})}catch(e){return s}};

/* ---------- feitos ----------
   [id fixo em ASCII (o mesmo nome serve na Steam), ícone, nome, descrição, [feito, total] para os de contagem] */
const same=(r,f)=>Math.max(0,...Object.values(S.groups(r.dice,f,r.rel).reduce((o,x)=>(o[x]=(o[x]||0)+1,o),{})));
const straight=f=>{const s=new Set(f);let b=0;for(const x of s){let n=1;while(s.has(x+n))n++;b=Math.max(b,n)}return b};
const HZK=()=>Object.keys(S.HZ),EVK=()=>Object.keys(S.EV),got=(o,K)=>K.filter(k=>o[k]).length;
const FE=[
 ['FEAT_FOUR_OF_A_KIND','gemeos','Quatro vozes','Vença com 4 dados iguais'],
 ['FEAT_STRAIGHT_FIVE','escada','Degrau por degrau','Vença com 5 números em sequência'],
 ['FEAT_THREE_MAX','titan','Até a borda','Vença com 3 dados na face máxima'],
 ['FEAT_SUM_60','mare','Maré de ossos','Vença com números que somem 60 ou mais'],
 ['FEAT_BOSS_FIRST_ROLL','chumbo','Primeira palavra','Vença um chefe sem rolar de novo'],
 ['FEAT_LAST_REROLL','mao','A última mão','Forme uma trinca na última nova rolagem'],
 ['FEAT_ALL_TROOPS','mista','Todas as bandeiras','Vença com todos os tipos de tropa em campo'],
 ['FEAT_ONE_BLOOD','heroi','Um só sangue','Vença com 4 dados ou mais, todos do mesmo tipo'],
 ['FEAT_DIVINE_DIE','coroa','Obra divina','Leve um dado à qualidade Divino'],
 ['FEAT_RUNE_THREE','amarra','Traço profundo','Leve uma runa ao nível 3'],
 ['FEAT_FIVE_RUNES','sorte','Escrito nos ossos','Tenha 5 dados com runa na mesma campanha'],
 ['FEAT_NO_LOSSES','couraca','Lápide em branco','Da batalha 4 em diante, vença sem perder nenhum soldado'],
 ['FEAT_LAST_MAN','solitario','O último de pé','Vença com um único soldado vivo'],
 ['FEAT_UNDERDOG','vinganca','Contra a maré','Vença com menos de 40% da força em campo'],
 ['FEAT_LAST_BANNER','band','Por um fio','Vença um chefe com seu último estandarte'],
 ['FEAT_OUTNUMBERED_TEN','tambor','Olho de general','Vença 10 batalhas com menos soldados que o inimigo',()=>[A.G.fo.mn|0,10]],
 ['FEAT_ALL_HAZARDS','h_eclipse','Nada mais assusta','Vença cada tipo de perigo',()=>[got(A.G.fo.h,HZK()),HZK().length]],
 ['FEAT_FULL_CHEST','soldo','Cofre de guerra','Junte 80 de ouro'],
 ['FEAT_ALL_EVENTS','tributo','Todas as estradas','Encontre todos os eventos',()=>[got(A.G.fo.ev,EVK()),EVK().length]],
 ['FEAT_UNBEATEN','nobreza','Bandeira inteira','Vença a campanha sem perder nenhuma batalha'],
 ['FEAT_FIVE_DICE','juramento','Cinco bastam','Vença a campanha com 5 dados ou menos'],
 ['FEAT_NO_SHOP','bolsa','Nada a comprar','Vença a campanha sem comprar nas lojas'],
 ['FEAT_DAILY_FIVE','infinito','Palavra mantida','Jogue o desafio em 5 dias diferentes',()=>[Object.keys(A.G.dia).length,5]]
];
const steam=id=>{try{window.desk&&desk.feat&&desk.feat(id)}catch(e){}}; // gancho para as conquistas da Steam
function grant(id,wait){const G=A.G,f=FE.find(f=>f[0]==id);if(!f||G.feats[id])return;G.feats[id]=today();A.save();steam(id);TQ.push(f);setTimeout(toast,wait||0)}
const counts=()=>{for(const f of FE)if(f[4]){const[a,b]=f[4]();if(b>0&&a>=b)grant(f[0])}};
/* aviso: um por vez, sem tomar o foco nem o clique */
const TQ=[];let tOn=false;function toast(){if(tOn||!TQ.length)return;tOn=true;const f=TQ.shift(),e=$('ft');e.innerHTML=`<canvas></canvas><span><i>${tt('Feito alcançado')}</i><b>${f[2]}</b></span>`;ico(e.firstChild,f[1]);e.className='on';setTimeout(()=>{e.className='';setTimeout(()=>{tOn=false;toast()},350)},3400)}
const ico=(c,id,hide)=>{if(!(window.Gal&&Gal.item(c,id,false)))A.icon(c,'elite');c.classList.toggle('dk',!!hide)};

// Foto do momento da vitória, tirada antes de o espólio mudar os dados
function snap(){const r=run(),n=A.node(),B=A.B,me=B.u.filter(u=>!u.side),c=S.ctx(r,n.hz),m=S.mods(A.G.up,c),a=S.power(A.mine(),m),b=S.power(n.en.tr,S.foe(n.en,n.hz));
 return{n,f:[...r.faces],tr:A.mine(),rr:r.rr,mr:S.rerolls(A.G.up,c),had:me.length,left:me.filter(u=>u.hp>0).length,k:a/(a+b||1),types:[...new Set(n.en.tr.map(t=>t.t))],en:n.en.form||'linha',mn:me.length<B.u.length-me.length,ban:r.ban,same:same(r,r.faces),N:r.dice.length,mono:new Set(r.dice.map(d=>d.t)).size}}
function won(c){const r=run(),G=A.G,o=G.fo,boss=c.n.k=='boss',t=(q,id)=>q&&grant(id);
 for(const h of(c.n.hz||'').split('+'))if(h)o.h[h]=(o.h[h]|0)+1;if(c.mn)o.mn=(o.mn|0)+1;
 t(c.same>3,'FEAT_FOUR_OF_A_KIND');t(straight(c.f)>4,'FEAT_STRAIGHT_FIVE');t(c.f.filter((f,i)=>f==c.tr[i].t).length>2,'FEAT_THREE_MAX');t(c.f.reduce((a,b)=>a+b,0)>59,'FEAT_SUM_60');
 t(boss&&c.rr>=c.mr,'FEAT_BOSS_FIRST_ROLL');t(c.mono>=S.TYPES.length,'FEAT_ALL_TROOPS');t(c.N>3&&c.mono==1,'FEAT_ONE_BLOOD');t(c.n.w>3&&c.left==c.had,'FEAT_NO_LOSSES');t(c.had>1&&c.left==1,'FEAT_LAST_MAN');t(c.k<.4,'FEAT_UNDERDOG');t(boss&&c.ban==1,'FEAT_LAST_BANNER');
 if(c.n.w==S.GOAL){t(!r.lost&&!r.ls,'FEAT_UNBEATEN');t(c.N<6,'FEAT_FIVE_DICE');t(!r.buy,'FEAT_NO_SHOP')}}
// Coisas que valem a qualquer momento: dados, runas, ouro e encontros
function scan(){const r=run(),G=A.G,o=G.fo;let ch=false;const s=(x,k)=>{if(!x[k])x[k]=1,ch=true};
 for(const d of r.dice){if(d.q>4)grant('FEAT_DIVINE_DIE');if(d.r){s(o.ru,d.r.id);if(d.r.l>2)grant('FEAT_RUNE_THREE')}}if(r.dice.filter(d=>d.r).length>4)grant('FEAT_FIVE_RUNES');if(r.gold>79)grant('FEAT_FULL_CHEST');
 if(r.phase=='event'&&r.ev)s(o.ev,r.ev);counts();if(ch)A.save()}

/* ---------- crônicas ---------- */
const KEEP=20;
function chron(r,quit){if(!r||r.cr||!r.dice.length)return;r.cr=1;const G=A.G,c=r.map[r.pos[0]],n=c&&c[r.pos[1]],x=r.rep,R=G.rc,rel=Object.keys(r.rel).filter(k=>r.rel[k]);
 const why=(quit&&!r.won)||r.fim=='para'?{k:'para'}:r.won&&r.ban>0?{k:'won'}:n&&n.k=='event'?{k:'event',ev:r.ev}:{k:n&&n.k||'battle',en:x&&!x.win&&x.en?x.en[0]:null,hz:n&&n.hz||null};
 G.cr.unshift({d:r.day||today(),day:r.day?r.sc|0:undefined,w:r.w,v:r.v|0,won:!!r.won,tier:r.tier|0,g:r.got|0,dice:r.dice.map(d=>[d.t,d.q,d.l,d.r?d.r.id:0]),rel,why});G.cr.length=Math.min(KEEP,G.cr.length);
 R.runs=(R.runs|0)+1;if(r.won){R.won=(R.won|0)+1;R.tier=Math.max(R.tier??-1,r.tier|0)}R.got=Math.max(R.got|0,r.got|0);R.rel=Math.max(R.rel|0,rel.length);R.v=Math.max(R.v|0,r.v|0);
 if(r.day){const d=G.dia[r.day]=G.dia[r.day]||{};d.s=r.sc|0;d.w=r.w;d.won=!!r.won;d.end=1}A.save()}
const whyTxt=c=>{const y=c.why||{},z=y.hz&&S.HZ[y.hz]?' '+tt('Perigo')+': '+S.HZ[y.hz].n+'.':'';if(y.k=='won')return tt('A guerra acabou com sua bandeira de pé.');if(y.k=='para')return tt('Você deixou esta campanha.');if(y.k=='event')return tt('O último estandarte ficou na estrada.')+(S.EV[y.ev]?' '+S.EV[y.ev].n+'.':'');
 const e=y.en&&(S.T[y.en.slice(1)]||S.BOSS[y.en.slice(1)]),who=e?S.BOSS[y.en.slice(1)]?e.n:y.en[0]=='b'?tt('Senhor da guerra'):y.en[0]=='h'?tt('Comandante {0}',e.n):e.p:'';return tt(y.k=='boss'?'Queda diante de um chefe.':y.k=='elite'?'Queda diante de uma elite.':'Queda em batalha comum.')+(who?' '+tt('Quem mais derrubou os seus: {0}.',who):'')+z};
let tab='feats';
function cronUI(){const G=A.G,n=FE.filter(f=>G.feats[f[0]]).length;document.querySelectorAll('#cron [data-tab]').forEach(b=>{b.classList.toggle('sel',b.dataset.tab==tab);b.setAttribute('aria-pressed',b.dataset.tab==tab)});$('cF').hidden=tab!='feats';$('cH').hidden=tab=='feats';
 if(tab=='feats'){$('cF').innerHTML=`<p class="cn">${tt('Feitos alcançados: {0} de {1}',n,FE.length)}</p><div class="fe">`+FE.map(f=>{const o=G.feats[f[0]],p=!o&&f[4]?f[4]():null;return`<div class="${o?'ok':''}"><canvas></canvas><span><b>${f[2]}</b>${f[3]}${p?`<em>${Math.min(...p)}/${p[1]}</em>`:o&&typeof o=='string'?`<em>${date(o)}</em>`:''}</span></div>`}).join('')+'</div>';$('cF').querySelectorAll('canvas').forEach((c,i)=>ico(c,FE[i][1],!G.feats[FE[i][0]]));return}
 const R=G.rc,bd=Math.max(0,...Object.values(G.dia).map(d=>d.s|0)),T=S.TIERS||[];
 $('cH').innerHTML='<dl class="rcs">'+[[tt('Campanhas jogadas'),R.runs|0],[tt('Campanhas vencidas'),R.won|0],[tt('Batalha mais distante'),G.best],[tt('Maior dificuldade vencida'),R.tier>=0&&T[R.tier]?T[R.tier].n:'0'],[tt('Mais glória numa campanha'),R.got|0],[tt('Mais relíquias'),R.rel|0],[tt('Melhor desafio do dia'),bd]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')+'</dl>'+(G.cr.length?G.cr.map(c=>`<article class="${c.won?'won':''}"><canvas></canvas><div><h3>${c.w>S.GOAL?tt('Infinito')+' '+c.w:tt('Batalha {0}',c.w+'/'+S.GOAL)} <small>${c.won?tt('Vitória'):c.why&&c.why.k=='para'?tt('Abandonada'):tt('Derrota')}</small></h3><p class="dt">${date(c.d)}${c.day!==undefined?' · '+tt('Desafio do dia')+': '+tt('{0} pontos',c.day):c.tier&&T[c.tier]?' · '+T[c.tier].n:''} · ${tt('{0} de glória',c.g)}</p><p>${whyTxt(c)}</p><div class="ld">${c.dice.filter(d=>S.T[d[0]]).map(d=>`<span title="${S.T[d[0]].n}, ${S.qn(d[1])}${d[3]&&S.RUNES[d[3]]?', '+S.RUNES[d[3]].n:''}"><canvas data-d="${d[0]},${d[1]}"></canvas>d${d[0]}</span>`).join('')}</div>${c.rel.length?`<div class="lr">${c.rel.filter(k=>S.RELICS[k]).map(k=>`<canvas data-r="${k}" title="${S.RELICS[k].n}" role="img" aria-label="${S.RELICS[k].n}"></canvas>`).join('')}</div>`:''}</div></article>`).join(''):`<p class="cn">${tt('Nenhuma campanha terminada ainda. A primeira página está em branco.')}</p>`);
 $('cH').querySelectorAll('article').forEach((e,i)=>{const c=G.cr[i];ico(e.firstChild,c.won?'coroa':c.why&&c.why.k=='para'?'vazio':c.day!==undefined?'recruta':'h_silencio')});$('cH').querySelectorAll('[data-d]').forEach(c=>{const[t,q]=c.dataset.d.split(',').map(Number);A.dieArt(c,t,Math.min(5,q))});$('cH').querySelectorAll('[data-r]').forEach(c=>A.relicArt(c,c.dataset.r))}

/* ---------- desafio do dia ----------
   Duas campanhas podem existir ao mesmo tempo: a comum e a do dia. A que não está em jogo fica em G.park. */
const alive=r=>!!r&&r.dice.length>0&&r.phase!='end',PT={battle:100,elite:150,boss:250};
function show(r){const G=A.G;G.run=r;F.fix(G);A.reset();A.save();A.deploy()}
function leave(){const G=A.G,r=G.run,o=G.park;if(!r.day)return;G.park=r.phase=='end'?null:r;show(o||A.newRun())}
// Desafio de outro dia que ficou aberto: fecha com os pontos que tinha
function stale(){const G=A.G,d=today();if(G.run.day&&G.run.day!=d){chron(G.run);G.run.phase='end';leave()}if(G.park&&G.park.day&&G.park.day!=d){chron(G.park);G.park=null}}
function startDay(){stale();const G=A.G,d=today();if((G.dia[d]||{}).end)return;
 if(!G.run.day){const o=G.run;if(G.park&&G.park.day)G.run=G.park;else{const r=use(gen(d+'|nova'),()=>S0.newRun(DU,0));r.day=d;r.sc=0;r.tn=0;r.form=Object.keys(S.FORMS)[0];G.dia[d]={s:0,w:0};G.run=r}G.park=o;show(G.run);counts()}F.menu(false)}
function diaUI(){stale();const G=A.G,d=today(),x=G.dia[d],r=G.run.day?G.run:G.park&&G.park.day?G.park:null,H=Object.entries(G.dia).filter(([k,v])=>k!=d).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,7),best=Math.max(0,...Object.values(G.dia).map(v=>v.s|0)),st=(r?[]:use(gen(d+'|nova'),()=>S0.newRun(DU,0)).of).map(o=>o.t),dd=r&&r.dice.length?r.dice.map(d=>[d.t,d.q]):r?r.of.map(o=>[o.t,0]):x&&x.end?[]:st.map(t=>[t,0]);
 $('dP').innerHTML=`<h3>${date(d,{weekday:'long',day:'numeric',month:'long'})}</h3><p>${tt('Uma campanha igual para todos: o mesmo mapa, as mesmas lojas e os mesmos dados. A Fortaleza não conta; todos recebem as mesmas melhorias.')}</p><p>${tt('Uma tentativa por dia. Sua campanha comum fica guardada enquanto isso.')}</p>${dd.length?`<p class="dl">${r&&r.dice.length?tt('Dados'):tt('Primeiro dado, à sua escolha')}</p><div class="ld">${dd.map(q=>`<span><canvas data-d="${q}"></canvas>d${q[0]}</span>`).join('')}</div>`:''}<p class="dl">${tt('Pontos')}</p><p>${tt('Vitória: {0}. Elite: {1}. Chefe: {2}. Cada nova rolagem guardada numa vitória: +10.',PT.battle,PT.elite,PT.boss)}</p>${x?`<p class="sc"><b>${x.s|0}</b> ${tt(x.end?'pontos hoje':'pontos até agora')}</p>`:''}${x&&x.end?`<p>${tt('O desafio de hoje terminou. Amanhã há outro.')}</p>`:`<button id="dG" class="go">${tt(r?'Continuar desafio':'Começar desafio')}</button>`}`;
 $('dR').innerHTML=H.length||best?`<h3>${tt('Dias anteriores')}</h3>${best?`<p>${tt('Melhor pontuação')}: <b>${best}</b></p>`:''}<ul>${H.map(([k,v])=>`<li><span>${date(k)}</span><span>${v.won?tt('Vitória'):tt('Batalha {0}',v.w||1)}</span><b>${v.s|0}</b></li>`).join('')}</ul>`:'';$('dR').hidden=!$('dR').innerHTML;
 $('dP').querySelectorAll('[data-d]').forEach(c=>{const[t,q]=c.dataset.d.split(',').map(Number);A.dieArt(c,t,Math.min(5,q))});if(window.Gal)Gal.scene($('dC'),'arena')}
// Ganchos de tela: placar no cabeçalho e no fim, textos do menu
function after(){const r=run();if(!r)return;scan();if(r.phase=='end')chron(r);if(!r.day)return;$('tier').hidden=true;const b=document.querySelector('#rB [data-b=new]');if(b)b.textContent=tt(alive(A.G.park)?'Voltar à campanha':'Nova campanha');
 if(!$('sum').hidden)$('sum').insertAdjacentHTML('afterbegin',`<p class="dS">${tt('Desafio do dia')}: <b>${tt('{0} pontos',r.sc|0)}</b></p>`)}
function hudX(){const r=run();if(!r.day)return;$('hT').hidden=false;$('hT').title=tt('Desafio do dia');$('hT').innerHTML=`<i class="hd">${tt('Desafio do dia')}</i><b>${tt('{0} pts',r.sc|0)}</b>`}
function menuX(){const G=A.G,r=G.run,d=today(),x=G.dia[d],n=FE.filter(f=>G.feats[f[0]]).length;$('nF').textContent=n+'/'+FE.length;const on=r.day||G.park&&G.park.day;$('nJ').textContent=x&&x.end?tt('{0} pontos',x.s|0):on?tt('Em andamento'):tt('Jogar hoje');
 if(r.day&&alive(r)){$('nC').querySelector('i').textContent=tt('Desafio do dia');$('nN').textContent=tt(alive(G.park)?'Voltar à campanha':'Nova campanha')}}
function toMain(){const G=A.G;leave();if(alive(G.run))F.menu(false);else{F.menu(false);F.begin()}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!A)return;if(b.dataset.tab){tab=b.dataset.tab;cronUI();return}if(b.id=='dG'){startDay();return}
 if(day()&&(b.id=='nN'||b.dataset.b=='new')){e.stopImmediatePropagation();e.preventDefault();toMain()}},true);

/* ---------- compêndio: inimigos e encontros ---------- */
// tira a margem vazia do boneco para ele encher o quadro
function crop(s){const d=document.createElement('canvas');d.width=s.width;d.height=s.height;const x=d.getContext('2d');x.drawImage(s,0,0);const p=x.getImageData(0,0,d.width,d.height).data;let l=d.width,t=d.height,r=0,b=0;for(let j=0;j<d.height;j++)for(let i=0;i<d.width;i++)if(p[(j*d.width+i)*4+3]>40){if(i<l)l=i;if(i>r)r=i;if(j<t)t=j;if(j>b)b=j}return r<l?[0,0,d.width,d.height]:[l,t,r-l+1,b-t+1]}
function codexX(){const o=A.G.fo,E=EVK();const TY=S.TYPES.concat(S.FOES);$('fI').innerHTML=TY.map(t=>{const x=o.e[t]||{w:0,l:0},on=x.w||x.l;return`<div class="${on?'':'un'}"><canvas></canvas><span><b>${on?S.T[t].p:tt('Ainda não enfrentados')}</b>${on&&S.T[t].foe?S.T[t].tip+'. ':''}${on?tt('Batalhas vencidas: {0}. Perdidas: {1}.',x.w|0,x.l|0):S.T[t].foe?'':'d'+t}</span></div>`}).join('');
 $('fI').querySelectorAll('canvas').forEach((c,i)=>{const s=(Campo.ready?Campo:window.Top).unit(TY[i],1,0,'h',8,3,false),[l,t,w,h]=crop(s);c.width=w;c.height=h;c.classList.add('hq');c.style.width=Math.round(w*Math.min(48/w,44/h))+'px';c.style.height='auto';const x=c.getContext('2d');x.drawImage(s,-l,-t);const q=o.e[TY[i]];if(!q){x.globalCompositeOperation='source-in';x.fillStyle='#0d0708';x.fillRect(0,0,c.width,c.height)}});
 $('fT').textContent=tt('Encontros na estrada: {0} de {1}',got(o.ev,E),E.length);$('fV2').innerHTML=E.map(k=>`<li class="${o.ev[k]?'':'un'}">${o.ev[k]?`<b>${S.EV[k].n}</b>${S.EV[k].d}`:`<b>${tt('Desconhecido')}</b>`}</li>`).join('')}

/* ---------- telas e entradas do menu ---------- */
const nav=document.querySelector('#menu nav'),q=nav.querySelector('#nQ');
q.insertAdjacentHTML('beforebegin','<button data-x="dia">Desafio do dia<i id="nJ"></i></button><button data-x="cron">Crônicas<i id="nF"></i></button>');
const HD=n=>`<div class="sH"><h2 tabindex="-1">${n}</h2>`,X='<button data-x="">Fechar</button></div>';
$('marks').insertAdjacentHTML('afterend',`<section id="dia" class="scr" hidden aria-label="Desafio do dia">${HD('Desafio do dia')}${X}<div id="dB"><div class="dA" aria-hidden="true"><canvas id="dC"></canvas></div><div id="dP" class="pg" data-raw></div><div id="dR" class="pg" data-raw hidden></div></div></section><section id="cron" class="scr" hidden aria-label="Crônicas">${HD('Crônicas')}${X}<div class="tb"><button data-tab="feats">Feitos</button><button data-tab="runs">Campanhas</button></div><div id="cF" data-raw></div><div id="cH" data-raw hidden></div></section>`);
document.querySelector('#rules .sB').insertAdjacentHTML('beforeend','<h3>Inimigos enfrentados</h3><div class="ls" id="fI" data-raw></div><h3 id="fT" data-raw></h3><ul id="fV2" data-raw></ul>');
document.body.insertAdjacentHTML('beforeend','<div id="ft" role="status" data-raw></div>');
$('wC').firstElementChild.insertAdjacentHTML('afterend','<p>Também apaga os feitos, as crônicas e as pontuações do desafio do dia.</p>');
L.bind(FE);

/* ---------- ligação com o jogo ---------- */
const obj=x=>x&&typeof x=='object'&&!Array.isArray(x)?x:{};
function wire(a,f){A=a;const w={...f};a.SCR.push('dia','cron');
 // efeitos sonoros sorteiam variações: ficam fora do sorteio com semente
 try{const p=window.Sfx.play;window.Sfx.play=function(...x){return use(nat,()=>p.apply(this,x))}}catch(e){}
 w.fix=g=>{f.fix(g);g.feats=obj(g.feats);const o=g.fo=obj(g.fo);for(const k of['e','h','ev','ru'])o[k]=obj(o[k]);g.cr=(Array.isArray(g.cr)?g.cr:[]).filter(c=>c&&Array.isArray(c.dice)&&Array.isArray(c.rel)&&typeof c.d=='string');g.rc=obj(g.rc);g.dia=obj(g.dia);
  if(g.park){const q={run:g.park,up:{},tip:{},tierMax:9};try{f.fix(q);g.park=q.run}catch(e){g.park=null}}else g.park=null;return g};
 for(const k of['onward','choose','engraveOn','march'])w[k]=act(k,f[k]);
 w.enter=act('enter',(...x)=>{run().tn=0;return f.enter(...x)});
 const sold=(k)=>{const g=w[k];w[k]=(...x)=>{const r=run(),n=r=>(r.of||[]).filter(o=>o&&o.sold).length,b=n(r),shop=r.phase=='shop'||r.pend&&r.pend.from=='shop';g(...x);if(shop&&n(r)>b){r.buy=(r.buy|0)+1;a.save()}}};sold('choose');sold('engraveOn');
 w.azarar=act('azarar',f.azarar);w.revanche=act('revanche',f.revanche);const rr=act('reroll',f.reroll);w.reroll=()=>{const r=run(),n=r.rr,b=r.faces&&same(r,r.faces);rr();if(r.rr<n&&!r.rr&&b<3&&same(r,r.faces)>2)grant('FEAT_LAST_REROLL',1700)};
 const ov=act('over',f.over);w.over=()=>{const B=a.B,r=run(),n=a.node(),live=B&&!B.idle&&!B.done&&B.win!==null&&r.phase=='roll',c=live&&snap();if(live){const e=a.G.fo.e;for(const t of c.types){const x=e[t]=e[t]||{w:0,l:0};x[B.win?'w':'l']++}
   if(B.win){if(r.day)r.sc=(r.sc|0)+(PT[n.k]||100)+10*(r.rr|0)}else r.ls=(r.ls|0)+1;if(r.day)a.G.dia[r.day]={...a.G.dia[r.day],s:r.sc|0,w:n.w}}
  ov();if(live){r.tn=(r.tn|0)+1;if(B.win){won(c);counts()}a.save()}};
 w.begin=()=>{const r=run();if(r&&alive(r))chron(r,true);f.begin()};
 w.ui=()=>{f.ui();after()};w.hud=()=>{f.hud();hudX()};w.menuUI=()=>{f.menuUI();menuX()};w.codexUI=()=>{f.codexUI();codexX()};
 w.menu=on=>{const r=run();if(on&&r.day&&r.phase=='end')leave();f.menu(on)};
 w.screen=k=>{if(k=='cron')cronUI();if(k=='dia')diaUI();f.screen(k)};
 return F=w}
window.Meta={wire,feats:FE,ids:FE.map(f=>f[0]),today,sync:()=>{for(const id in A.G.feats)steam(id)},DU};
})();
