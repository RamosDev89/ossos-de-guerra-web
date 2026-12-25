// História inicial: seis quadros pintados com uma ou duas frases. Aparece uma vez, logo depois da escolha do idioma, e pode ser revista em Opções.
// Historia.open(aoFechar). Imagens img/h1..h6.webp, feitas com o renderizador próprio do jogo.
(function(){
const tt=(...a)=>Lang.t(...a),still=()=>calmo();
// texto, câmera (de, para: x% y% escala), luz que pulsa (x%, y%, tamanho, cor), partículas (cor, sobe ou desce), som, recorte no celular
const Q=[
 ['A guerra durou tanto que faltaram vivos para lutar. Sobraram os ossos.',[0,1.5,1.12],[0,-1,1.02],[58,22,34,'#ff7a4a33'],['#d9a58f',1],'silence','47%'],
 ['Um gravador talhou dados com os ossos dos mortos. Cada número cortado na face era uma dívida a cobrar.',[-1.5,1,1.04],[1,-1.5,1.14],[18,50,30,'#ffb54a55'],['#ffcf7a',-1],'lock','46%'],
 ['Quando um dado cai, os mortos se levantam. O dado diz qual tropa vem; o número, quantos.',[0,-1.5,1.14],[0,1,1.03],[50,84,46,'#3fe0c84d'],['#7ff0da',-1],'rise','50%'],
 ['Os senhores da guerra ficaram com os dados e apostam reinos sobre a mesa. Quem perde vira osso.',[1.5,0,1.03],[-1,1.5,1.13],[50,68,36,'#ffa83a4d'],['#ffcf7a',-1],'turn','50%'],
 ['Restou um estandarte que não se ajoelhou: o seu. Enquanto ele estiver de pé, haverá quem lute.',[0,3.5,1.08],[0,1,1.02],[50,48,40,'#ffd08a40'],['#ffd9a0',1],'horn','52%'],
 ['Atrás dele, uma fortaleza em ruínas. Cada campanha, até as perdidas, ergue mais uma pedra.',[-1,-1.5,1.03],[1,1.5,1.13],[50,42,30,'#ffbf6a4d'],['#ffb45a',-1],'relic','50%']];
let box=null,n=0,cb=null,back=null;
const el=()=>{if(box)return;box=document.createElement('section');box.id='hist';box.hidden=true;box.setAttribute('role','dialog');
 box.innerHTML='<div class="hQ" aria-hidden="true"></div><button id="hS"></button><div class="hT"><p aria-live="polite" tabindex="-1"></p><div><button id="hP"></button><span></span><button id="hN" class="go"></button></div></div>';document.body.append(box);
 box.addEventListener('click',e=>{const b=e.target.closest('button');e.stopPropagation();if(!b){if(e.target.closest('.hQ'))go(n+1);return}b.id=='hS'?close():go(n+(b.id=='hP'?-1:1))});
 addEventListener('keydown',e=>{if(box.hidden)return;const k=e.key;if(k=='Tab')return;e.stopImmediatePropagation();const b=document.activeElement&&document.activeElement.id;if(k=='Escape')close();else if(k=='ArrowRight'||k=='ArrowDown')go(n+1);else if(k=='ArrowLeft'||k=='ArrowUp')go(n-1);else if((k=='Enter'||k==' ')&&!e.pad&&(b=='hN'||!box.contains(document.activeElement)))go(n+1);else return;e.preventDefault()},true)};
const src=i=>'img/h'+(i+1)+'.webp';
function go(i){if(i<0)return;if(i>=Q.length){close();return}n=i;const[t,a,b,l,p,s,cr]=Q[i],V=box.querySelector('.hQ'),tr=v=>`translate(${v[0]}%,${v[1]}%) scale(${v[2]})`,o=[...V.children];
 const f=document.createElement('div');f.className='hF';let P='';if(!still())for(let k=0;k<16;k++){const r=()=>Math.random();P+=`<i style="left:${(r()*100).toFixed(1)}%;--d:${(5+r()*8).toFixed(1)}s;--w:-${(r()*12).toFixed(1)}s;--x:${(r()*90-45)|0}px;--z:${(2+r()*4).toFixed(1)}px"></i>`}
 f.innerHTML=`<div class="hK" style="--a:${tr(a)};--b:${tr(b)}"><img src="${src(i)}" alt="" style="object-position:${cr} 50%"><b style="background:radial-gradient(circle at ${l[0]}% ${l[1]}%,${l[3]},transparent ${l[2]}%)"></b></div><div class="hE ${p[1]>0?'cai':'sobe'}" style="color:${p[0]}">${P}</div>`;
 V.append(f);o.forEach(x=>{x.classList.add('fora');setTimeout(()=>x.remove(),still?0:900)});
 const e=box.querySelector('p');e.textContent=tt(t);if(!still()){e.style.animation='none';e.offsetWidth;e.style.animation=''}
 box.setAttribute('aria-label',tt('História'));box.querySelector('span').innerHTML=Q.map((_,k)=>`<i class="${k==i?'on':k<i?'ok':''}"></i>`).join('');box.querySelector('span').setAttribute('aria-label',(i+1)+'/'+Q.length);
 const B=j=>document.getElementById(j);B('hS').textContent=tt('Pular história');B('hS').hidden=i==Q.length-1;B('hP').textContent=tt('Voltar');B('hP').style.visibility=i?'':'hidden';B('hN').textContent=tt(i<Q.length-1?'Continuar':'À guerra');B('hN').focus({preventScroll:true});
 try{Sfx.play(s,{v:.6})}catch(x){}if(i+1<Q.length)new Image().src=src(i+1)}
function open(f){el();cb=f||null;back=document.activeElement;box.hidden=false;box.querySelector('.hQ').innerHTML='';window.Guia&&Guia.layers();go(0)}
function close(){if(!box||box.hidden)return;box.hidden=true;box.querySelector('.hQ').innerHTML='';window.Guia&&Guia.layers();const f=cb;cb=null;if(f)f();else if(back&&back.isConnected)back.focus({preventScroll:true})}
window.Historia={open,close,Q,get on(){return!!box&&!box.hidden}};
})();
