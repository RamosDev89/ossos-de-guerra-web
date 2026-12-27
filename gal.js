// Galeria: artes prontas (img/*.webp). Enquanto uma imagem não chega, vale o desenho antigo.
(function(){
const IT='chumbo couraca tambor fogo tributo vinganca infinito fenix amarra gemeos trio escada mista bolsao coroa heroi linhagem juramento lenda presas foice enxame cova mare espelho nobreza solitario vazio bigorna titan cupom juros sobra soldo vida dano mao recruta bolsa band ouro sorte h_nevoa h_silencio h_fome h_furia h_maldicao h_eclipse h_ceifa h_escolta'.split(' '),IT2='balanca espinha coveiro mascara'.split(' '),SCN='altar mercenarios ossuario aposta ferreiro caravana vila road forge chest won end'.split(' '),IM={},T=192,COL=8;
const get=n=>{let o=IM[n];if(!o){const i=new Image();o=IM[n]={i,ok:false,q:[]};i.onload=()=>{o.ok=true;for(const f of o.q)f();o.q=[]};i.src='img/'+n+'.webp'}return o};
const when=(n,f)=>{const o=get(n);if(o.ok)return f(),true;o.q.push(f);return false};
// item(c,id,'?'): peça da vitrine; com '?' ela fica coberta pela sombra
const IT3='espora punhal estacas aljava flecha voz torto fileira ancora ampulheta febre rosario treze abismo irmandade sucessor caca pobreza relicario cabecas paves cisne g_ilda g_sarto g_cinza'.split(' '),IT4='ferradura hasta amolar pao botas guarda corvo mortalha corrente remendo primeiro casca sanguessuga poucos vidro dizimo trofeu aprendiz arauto negro'.split(' '),CHF='mae cobrador touro juiz portao irmaos'.split(' ');
// chefe: o próprio boneco dele, de frente, sobre um medalhão escuro
function chief(c,id){const k=CHF.indexOf(id.slice(2));if(id.slice(0,2)!='h_'||k<0)return false;c._g=id;c.classList.add('hq','it');when('chefes',()=>{if(c._g!=id)return;c.width=c.height=T;const x=c.getContext('2d'),g=x.createRadialGradient(96,84,10,96,96,92);g.addColorStop(0,'#5a2a22');g.addColorStop(1,'#1a0b0a');x.fillStyle=g;x.beginPath();x.arc(96,96,92,0,7);x.fill();x.lineWidth=7;x.strokeStyle='#b98a4a';x.stroke();x.save();x.beginPath();x.arc(96,96,88,0,7);x.clip();x.translate(96,96);x.rotate(Math.PI/2);x.drawImage(IM.chefes.i,400,k*200,200,200,-94,-94,188,188);x.restore()});return true}
function item(c,id,hide){if(chief(c,id))return true;let k=IT.indexOf(id),A='itens';if(k<0){k=IT2.indexOf(id);A='itens2'}if(k<0){k=IT3.indexOf(id);A='itens3'}if(k<0){k=IT4.indexOf(id);A='itens4'}if(k<0)return false;c._g=id;c.classList.add('hq','it');const go=()=>{if(c._g!=id)return;c.width=c.height=T;const x=c.getContext('2d');x.drawImage(IM[A].i,k%COL*T,(k/COL|0)*T,T,T,0,0,T,T);if(hide){x.globalCompositeOperation='source-atop';x.fillStyle='#0d0708d9';x.fillRect(0,0,T,T);x.globalCompositeOperation='source-over';x.fillStyle='#8f7b62';x.font="700 108px Serifa,'Jersey 25',serif";x.textAlign='center';x.textBaseline='middle';x.fillText('?',T/2,T/2)}};
 when(A,go);return true}
function scene(c,id){const ev=window.Sim&&Sim.EV[id];if(ev&&ev.sc)id=ev.sc;if(!SCN.includes(id)&&id!='shop'&&id!='banca'&&id!='title')id='road';c._s=id;c.classList.add('hq');const go=()=>{if(c._s!=id)return;const i=IM[id].i;c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);c.classList.remove('in');void c.offsetWidth;c.classList.add('in')};if(!get(id).ok){c.width=16;c.height=9;const x=c.getContext('2d');x.fillStyle='#120c0d';x.fillRect(0,0,16,9)}when(id,go);return true}
let gl=null;const glow=(x,X,Y,R,a,h='255,150,60')=>{if(!gl||gl.h!=h){}const g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,`rgba(${h},${a})`);g.addColorStop(1,`rgba(${h},0)`);x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2)};
const h=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},EM=Array.from({length:60},(_,i)=>[h(i,1)*1600,h(i,2)*900,.3+h(i,3),h(i,4)*7,1+h(i,5)*2.6]);
const big=c=>{if(c.width!=1600){c.width=1600;c.height=900;c.classList.add('hq')}return c.getContext('2d')};
// menu: mesa do comandante; as quatro velas tremem e a luz delas respira sobre o mapa
const VE=[[262,150,1],[210,268,.7],[1345,140,1],[1402,243,.7]];
function title(c,t,still){if(!get('menu').ok)return false;const x=big(c),q=still?0:t;x.globalCompositeOperation='source-over';x.drawImage(IM.menu.i,0,0);x.globalCompositeOperation='lighter';
 VE.forEach(([a,b,k],i)=>{const f=.5+.28*Math.sin(q*7.3+i*2.1)+.16*Math.sin(q*17.9+i*5)+.1*Math.sin(q*31+i);glow(x,a+3*Math.sin(q*5+i),b,75*k,.10+.16*f,'255,214,140');glow(x,a,b+40,360*k,.03+.07*f)});
 for(let i=0;i<22;i++){const[a,b,v,p,r]=EM[i],Y=((b-q*9*v)%700+700)%700,X=((a+Math.sin(q*.35+p)*50+q*6*v)%1600+1600)%1600,k=.16+.16*Math.sin(q*.9+p);if(k>.04){x.fillStyle=`rgba(255,226,170,${k})`;x.beginPath();x.arc(X,Y,r*.55,0,7);x.fill()}}x.globalCompositeOperation='source-over';return true}
const LT={vida:[46,166],dano:[204,166],mao:[126,166],bolsa:[280,166],ouro:[44,92],band:[118,92],sorte:[192,92],recruta:[272,92]};
function fort(c,lv,max,t,still,tier){if(!get('fort').ok)return false;const x=big(c),q=still?0:t,K=5;x.globalCompositeOperation='source-over';x.drawImage(IM.fort.i,0,0);
 for(const k of['ouro','band','sorte','recruta','vida','mao','dano','bolsa']){const n=tier(lv[k]|0,max[k]||1);if(!n)continue;const o=get('f_'+k+n),[a,b]=LT[k];if(o.ok)x.drawImage(o.i,Math.max(0,a-36)*K,(b-(b<100?64:62))*K)}
 x.globalCompositeOperation='lighter';[[4,106],[86,106],[234,106],[314,106]].forEach(([a,b],i)=>glow(x,a*K,b*K,120+12*Math.sin(q*11+i*2),.17+.05*Math.sin(q*9+i*3)+.03*Math.sin(q*27+i)));if(lv.dano)glow(x,208*K,158*K,95,.16+.07*Math.sin(q*8));if(lv.sorte)glow(x,192*K,76*K,140,.13+.06*Math.sin(q*1.7),'70,230,205');x.globalCompositeOperation='source-over';return true}
const A=window.Art,S=window.Stage;
if(A){for(const[k,p]of[['relic',''],['up',''],['hazard','h_']]){const f=A[k];A[k]=(c,id,w)=>item(c,p+id,w)||f(c,id)}A.scene=(c,id)=>scene(c,id)}
if(S){const f=S.fort,g=S.title,l=S.logo,tr=S.tierOf;S.shop=c=>scene(c,'banca');S.fort=(c,a,b,t,s)=>fort(c,a,b,t,s,tr)||f(c,a,b,t,s);S.title=(c,t,s)=>s&&c.closest('#ban')?scene(c,'title'):title(c,t,s)||g(c,t,s);S.logo=c=>{l(c);when('logo',()=>{const i=IM.logo.i;c.width=i.naturalWidth;c.height=i.naturalHeight;c.classList.add('hq');c.getContext('2d').drawImage(i,0,0)})}}
get('itens');get('itens2');get('menu');
// o resto entra na fila sem atrapalhar a abertura
const rest=['title','banca','fort','chest','forge',...SCN,...Object.keys(LT).flatMap(k=>[1,2,3].map(n=>'f_'+k+n))];let n=0;const step=()=>{if(n>=rest.length)return;const o=get(rest[n++]);o.ok?step():(o.i.addEventListener('load',step),o.i.addEventListener('error',step))};
addEventListener('load',()=>setTimeout(()=>{step();step()},300));
window.Gal={item,scene};
})();
