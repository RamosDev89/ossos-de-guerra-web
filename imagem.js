// Toda imagem do jogo tenta de novo quando o download falha (rede oscilando, página aberta há horas), até chegar. Vem antes dos outros arquivos.
(function(){
const N=window.Image,fila=new Set(),MAX=40;
const volta=i=>{const v=i._v;if(!v||!v.t)return;clearTimeout(v.t);v.t=0;fila.delete(i);v.e++;i.src=v.u+(v.e%2?'':'?r'+v.e)};
function vigia(i){if(i._v)return i;const v=i._v={e:0,t:0,u:''};
 i.addEventListener('load',()=>{clearTimeout(v.t);v.t=0;v.e=0;fila.delete(i)});
 i.addEventListener('error',()=>{const u=(i.getAttribute('src')||'').split('?')[0];if(!/^img\//.test(u)||v.t||v.e>=MAX)return;v.u=u;fila.add(i);v.t=setTimeout(volta,Math.min(15000,500*Math.pow(1.6,v.e)),i)});return i}
const I=function(w,h){return vigia(new N(w,h))};I.prototype=N.prototype;window.Image=I;
// <img> escritos no HTML
document.addEventListener('error',e=>{const i=e.target;if(i&&i.tagName=='IMG'&&!i._v){vigia(i);i.dispatchEvent(new Event('error'))}},true);
// voltou a rede, ou a pessoa voltou para a janela: tenta na hora
const ja=()=>{for(const i of[...fila])volta(i)};addEventListener('online',ja);addEventListener('focus',ja);document.addEventListener('visibilitychange',()=>document.hidden||ja());
// fundos do CSS: o navegador não repete sozinho. Se um falhou, troca o endereço na folha quando a imagem enfim chegar
addEventListener('load',()=>{const S=[...document.querySelectorAll('style')],L=new Set();for(const s of S)for(const m of s.textContent.matchAll(/url\((img\/[\w-]+\.webp)\)/g))L.add(m[1]);
 for(const u of L){const i=new I();let ruim=0;const sem=b=>u=='img/pergaminho.webp'&&document.documentElement.classList.toggle('semP',b);i.addEventListener('error',()=>{ruim=1;sem(true)});i.addEventListener('load',()=>{sem(false);if(!ruim)return;ruim=0;const a=i.getAttribute('src'),b=a==u?u+'?c':a;for(const s of S)if(s.textContent.includes('url('+u+')'))s.textContent=s.textContent.split('url('+u+')').join('url('+b+')')});i.src=u}});
})();
