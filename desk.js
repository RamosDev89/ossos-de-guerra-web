// Só no aplicativo: avisos de gravação e de recuperação, e a lista de feitos já ganhos mandada de novo à Steam ao abrir.
// No navegador window.desk não existe e este arquivo não faz nada.
(function(){
const D=window.desk;if(!D||!D.aviso)return;const tt=(...a)=>window.Lang.t(...a);let h=0,mal=false;
const el=()=>{let e=document.getElementById('dsk');if(!e){e=document.createElement('div');e.id='dsk';e.dataset.raw='';document.body.append(e)}return e};
// A falha encolhe para uma etiqueta e só some quando voltar a gravar; os outros avisos somem sozinhos
const show=(t,s,k)=>{const e=el();clearTimeout(h);e.setAttribute('role',k=='mal'?'alert':'status');e.className='on '+k;e.innerHTML='<b></b><span></span>';e.firstChild.textContent=t;e.lastChild.textContent=s;h=setTimeout(()=>{e.className=mal?'on mal min':''},k=='mal'?14000:7000)};
// Versão nova: placa no menu principal, que não cobre a partida. "Depois" fecha até a próxima abertura
let N=null,E=null;const ERR={rede:'O download parou. Confira a internet e tente de novo.',disco:'Falta espaço no disco para atualizar.',pasta:'O jogo não pode trocar os próprios arquivos nesta pasta. No Mac, mova o jogo para Aplicativos e tente de novo.',arquivo:'A atualização não pôde ser instalada. Sua versão continua funcionando.'};
function nova(a){N=a;let e=document.getElementById('upd');if(!e){e=document.createElement('div');e.id='upd';e.dataset.raw='';e.setAttribute('role','status');e.innerHTML='<b></b><p></p><p></p><i><u></u></i><div><button value="s"></button><button value="d"></button></div>';document.getElementById('menu').append(e);
  e.onclick=v=>{const b=v.target.closest('button');if(!b)return;v.stopPropagation();if(b.value=='s'){if(N.pac){E={f:'baixa',p:0};pinta();D.atualiza()}else D.baixaAt()}else if(E&&E.f=='baixa'){D.paraAt()}else e.remove()}}pinta()}
function anda(a){E=a.f=='erro'&&a.por=='cancelado'?null:a;pinta()}
function pinta(){const e=document.getElementById('upd');if(!e||!N)return;const l=String(document.documentElement.lang||'en').slice(0,2),n=N.nota&&(N.nota[l]||N.nota.en)||'',[b,p,q,i,d]=e.children,[s,x]=d.children,f=E&&E.f,T=(o,t)=>{if(o.textContent!=t)o.textContent=t};
 T(b,f=='baixa'?tt('Baixando a versão {0}',N.v):f=='instala'?tt('Instalando a versão {0}',N.v):tt('Versão {0} disponível',N.v));T(p,String(n).slice(0,300));p.hidden=!n||!!f;
 T(q,f=='baixa'?Math.floor(100*E.p)+'%':f=='instala'?tt('O jogo vai fechar e abrir de novo sozinho. Seu progresso está salvo.'):f=='erro'?tt(ERR[E.por]||ERR.arquivo):N.pac?tt('{0} MB. O jogo fecha, atualiza e abre de novo. Seu progresso continua.',Math.ceil(N.pac/1e6)):tt('Baixe no mesmo lugar onde você recebeu o jogo. Seu progresso continua.'));q.hidden=!f&&!N.pac&&!!N.link;
 i.hidden=f!='baixa';i.firstChild.style.width=100*(E&&E.p||0)+'%';T(s,f=='erro'?tt('Tentar de novo'):N.pac?tt('Atualizar agora'):tt('Baixar'));s.hidden=!N.pac&&!N.link||f=='baixa'||f=='instala';T(x,f=='baixa'?tt('Cancelar'):tt('Depois'));x.hidden=f=='instala'}
// Créditos: versão instalada e procura na hora
try{const V=D.versao&&D.versao();if(V)addEventListener('load',()=>{const c=document.getElementById('cD');if(!c)return;const p=document.createElement('p'),s=document.createElement('span'),b=document.createElement('button');p.id='ver';p.dataset.raw='';p.append(s);if(V.procura)p.append(' ',b);c.before(p);let st='';
 const f=()=>{s.textContent=tt('Versão {0}',V.v)+(st?'. '+st:'');b.textContent=tt('Procurar atualização');pinta()};f();new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 b.onclick=async v=>{v.stopPropagation();b.disabled=true;st=tt('Procurando...');f();let r;try{r=await D.procuraAt()}catch(e){r={r:'erro'}}b.disabled=false;if(r.r=='nova')nova(r);st=r.r=='nova'?tt('Versão {0} disponível',r.v):r.r=='igual'?tt('Você já tem a mais nova'):tt('Não deu para acessar o servidor. Confira a internet');f();b.focus()}})}catch(e){}
D.aviso(a=>{
 if(a.t=='falha'){if(mal)return;mal=true;show(tt('Seu progresso não está sendo salvo'),tt(a.por=='ENOSPC'?'O disco está cheio. Libere espaço; o jogo tenta de novo sozinho.':'O jogo não conseguiu gravar no disco e vai tentar de novo sozinho. Confira o espaço livre e as permissões da pasta.'),'mal')}
 else if(a.t=='ok'){mal=false;show(tt('Tudo salvo de novo'),tt('O jogo voltou a gravar seu progresso.'),'bem')}
 else if(a.t=='nova')nova(a)
 else if(a.t=='at')anda(a)
 else if(a.t=='feita')a.ok?show(tt('Jogo atualizado'),tt('Você está na versão {0}.',a.v),'bem'):show(tt('A atualização não foi concluída'),tt('A atualização não pôde ser instalada. Sua versão continua funcionando.'),'bem')
 else if(a.t=='copia')show(tt('Progresso recuperado'),tt('O arquivo principal estava estragado. O jogo usou a cópia de segurança.'),'bem')
 else if(a.t=='queda')show(tt('O jogo voltou de uma falha'),tt('A tela travou e foi aberta de novo com o último progresso salvo.'),'bem')});
addEventListener('load',()=>setTimeout(()=>{try{window.Meta.sync()}catch(e){}},800));
// venda direta: o nome de quem comprou aparece nos Créditos
try{const L=D.dono&&D.dono();if(L)addEventListener('load',()=>{const c=document.querySelector('#cred .cA');if(!c)return;const e=document.createElement('p');e.dataset.raw='';c.after(e);const f=()=>{e.textContent=tt('Licenciado para {0}',L.n)+' · '+L.id};f();new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})}catch(e){}
})();
