// Só no aplicativo: avisos de gravação e de recuperação, e a lista de feitos já ganhos mandada de novo à Steam ao abrir.
// No navegador window.desk não existe e este arquivo não faz nada.
(function(){
const D=window.desk;if(!D||!D.aviso)return;const tt=(...a)=>window.Lang.t(...a);let h=0,mal=false;
const el=()=>{let e=document.getElementById('dsk');if(!e){e=document.createElement('div');e.id='dsk';e.dataset.raw='';document.body.append(e)}return e};
// A falha encolhe para uma etiqueta e só some quando voltar a gravar; os outros avisos somem sozinhos
const show=(t,s,k)=>{const e=el();clearTimeout(h);e.setAttribute('role',k=='mal'?'alert':'status');e.className='on '+k;e.innerHTML='<b></b><span></span>';e.firstChild.textContent=t;e.lastChild.textContent=s;h=setTimeout(()=>{e.className=mal?'on mal min':''},k=='mal'?14000:7000)};
D.aviso(a=>{
 if(a.t=='falha'){if(mal)return;mal=true;show(tt('Seu progresso não está sendo salvo'),tt(a.por=='ENOSPC'?'O disco está cheio. Libere espaço; o jogo tenta de novo sozinho.':'O jogo não conseguiu gravar no disco e vai tentar de novo sozinho. Confira o espaço livre e as permissões da pasta.'),'mal')}
 else if(a.t=='ok'){mal=false;show(tt('Tudo salvo de novo'),tt('O jogo voltou a gravar seu progresso.'),'bem')}
 else if(a.t=='copia')show(tt('Progresso recuperado'),tt('O arquivo principal estava estragado. O jogo usou a cópia de segurança.'),'bem')
 else if(a.t=='queda')show(tt('O jogo voltou de uma falha'),tt('A tela travou e foi aberta de novo com o último progresso salvo.'),'bem')});
addEventListener('load',()=>setTimeout(()=>{try{window.Meta.sync()}catch(e){}},800));
// venda direta: o nome de quem comprou aparece nos Créditos
try{const L=D.dono&&D.dono();if(L)addEventListener('load',()=>{const c=document.querySelector('#cred .cA');if(!c)return;const e=document.createElement('p');e.dataset.raw='';c.after(e);const f=()=>{e.textContent=tt('Licenciado para {0}',L.n)+' · '+L.id};f();new MutationObserver(f).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})})}catch(e){}
})();
