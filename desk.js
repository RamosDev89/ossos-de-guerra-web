// Só no aplicativo: avisos de gravação e de recuperação, e a lista de feitos já ganhos mandada de novo à Steam ao abrir.
// No navegador window.desk não existe e este arquivo não faz nada.
(function(){
const D=window.desk;if(!D||!D.aviso)return;const tt=(...a)=>window.Lang.t(...a);let h=0,mal=false;
const el=()=>{let e=document.getElementById('dsk');if(!e){e=document.createElement('div');e.id='dsk';e.dataset.raw='';document.body.append(e)}return e};
// A falha encolhe para uma etiqueta e só some quando voltar a gravar; os outros avisos somem sozinhos
const show=(t,s,k)=>{const e=el();clearTimeout(h);e.setAttribute('role',k=='mal'?'alert':'status');e.className='on '+k;e.innerHTML='<b></b><span></span>';e.firstChild.textContent=t;e.lastChild.textContent=s;h=setTimeout(()=>{e.className=mal?'on mal min':''},k=='mal'?14000:7000)};
// Versão nova: placa no menu principal, que não cobre a partida. "Depois" fecha até a próxima abertura
let N=null;function nova(a){N=a;let e=document.getElementById('upd');if(!e){e=document.createElement('div');e.id='upd';e.dataset.raw='';e.setAttribute('role','status');document.getElementById('menu').append(e);
  e.onclick=v=>{const b=v.target.closest('button');if(!b)return;v.stopPropagation();if(b.value=='b')D.baixaAt();else e.remove()}}pinta()}
function pinta(){const e=document.getElementById('upd');if(!e||!N)return;const l=String(document.documentElement.lang||'en').slice(0,2),n=N.nota&&(N.nota[l]||N.nota.en)||'';e.innerHTML='<b></b><p></p><p></p><div><button value="b"></button><button value="d"></button></div>';
 const[b,p,q,d]=e.children;b.textContent=tt('Versão {0} disponível',N.v);p.textContent=String(n).slice(0,300);p.hidden=!n;q.textContent=tt('Baixe no mesmo lugar onde você recebeu o jogo. Seu progresso continua.');q.hidden=!!N.link;d.children[0].textContent=tt('Baixar');d.children[0].hidden=!N.link;d.children[1].textContent=tt('Depois')}
// Créditos: versão instalada e procura na hora
try{const V=D.versao&&D.versao();if(V)addEventListener('load',()=>{const c=document.getElementById('cD');if(!c)return;const p=document.createElement('p'),s=document.createElement('span'),b=document.createElement('button');p.id='ver';p.dataset.raw='';p.append(s);if(V.procura)p.append(' ',b);c.before(p);let st='';
 const f=()=>{s.textContent=tt('Versão {0}',V.v)+(st?'. '+st:'');b.textContent=tt('Procurar atualização');pinta()};f();new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 b.onclick=async v=>{v.stopPropagation();b.disabled=true;st=tt('Procurando...');f();let r;try{r=await D.procuraAt()}catch(e){r={r:'erro'}}b.disabled=false;if(r.r=='nova')nova(r);st=r.r=='nova'?tt('Versão {0} disponível',r.v):r.r=='igual'?tt('Você já tem a mais nova'):tt('Não deu para acessar o servidor. Confira a internet');f();b.focus()}})}catch(e){}
D.aviso(a=>{
 if(a.t=='falha'){if(mal)return;mal=true;show(tt('Seu progresso não está sendo salvo'),tt(a.por=='ENOSPC'?'O disco está cheio. Libere espaço; o jogo tenta de novo sozinho.':'O jogo não conseguiu gravar no disco e vai tentar de novo sozinho. Confira o espaço livre e as permissões da pasta.'),'mal')}
 else if(a.t=='ok'){mal=false;show(tt('Tudo salvo de novo'),tt('O jogo voltou a gravar seu progresso.'),'bem')}
 else if(a.t=='nova')nova(a)
 else if(a.t=='copia')show(tt('Progresso recuperado'),tt('O arquivo principal estava estragado. O jogo usou a cópia de segurança.'),'bem')
 else if(a.t=='queda')show(tt('O jogo voltou de uma falha'),tt('A tela travou e foi aberta de novo com o último progresso salvo.'),'bem')});
addEventListener('load',()=>setTimeout(()=>{try{window.Meta.sync()}catch(e){}},800));
// venda direta: o nome de quem comprou aparece nos Créditos
try{const L=D.dono&&D.dono();if(L)addEventListener('load',()=>{const c=document.querySelector('#cred .cA');if(!c)return;const e=document.createElement('p');e.dataset.raw='';c.after(e);const f=()=>{e.textContent=tt('Licenciado para {0}',L.n)+' · '+L.id};f();new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})}catch(e){}
})();
