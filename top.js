// Vista superior: tropas e terreno desenhados de cima, em pixels inteiros. Arte original, gerada por código.
(function(){
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// cor '#rrggbb' -> inteiro ABGR para escrever direto no ImageData
const memo={},pk=(s,m=1)=>{const id=s+m;if(memo[id]!==undefined)return memo[id];const v=i=>Math.min(255,parseInt(s.substr(i,2),16)*m|0);return memo[id]=(255<<24|v(5)<<16|v(3)<<8|v(1))>>>0};

/* ================= TROPAS =================
   Coordenadas locais: x = para a frente, y = direita. A última forma cobre as anteriores.
   Quadros: a/b passos opostos, n passo neutro, w preparo do golpe, h golpe, r recuo, d morto.
   rk (opcional): 0 soldado, 1 herói, 2 chefe. */
const MET=['#8f8c84','#b4bec4','#dfe7ec','#e6ecee','#dca943','#f7e3a0'],TRIM=['#5d4a36','#97a5ac','#bccad1','#e6b34a','#ffd873','#fff3c4'];
const E=(c,x,y,a,b)=>({c,x,y,a,b}),L=(c,x,y,X,Y,w)=>({c,x,y,X,Y,w});
function dead(t){ // caído de costas, braços abertos e arma largada
 if(t==4)return[L('h',-3,1,-6,5,1.5),L('h',-1,1,-1,5.5,1.5),L('h',4,1,7,5,1.5),L('h',5,0,3,5,1.4),E('H',0,0,6.5,2.8),L('H',5,-1,9,-2,2.6),E('H',10,-2.4,2.2,1.4),E('T',-.5,-.4,3.6,2.8),L('t',-4,-4,-1,-6,2),E('T',1,-6,2.4,1.7),E('M',3.8,-6.6,1.5,1.5),L('W',-8,-7,4,-9.5,1)];
 if(t==12)return[L('g',-3,1,-5,4,1.2),L('g',-1,1,-1,4.4,1.2),L('g',2,1,4,4,1.2),L('g',-5,0,-9,-1.6,1.4),E('G',-1,0,4.8,2.1),E('T',-.8,-.3,2.4,1.8),E('G',4.6,-.6,2.1,1.7),L('G',5.6,-.8,7.4,-.2,1.3)];
 const o=[L('k',-2,-.8,-6.4,-2.2,1.7),L('k',-2,.8,-6.2,2.6,1.7),L('t',1,-1.6,-.6,-5,1.5),L('t',1,1.6,3.6,4.6,1.5),E('T',0,0,3.4,2.3)];
 if(t==6)o.push(E('Q',-1,-5.6,2.4,2.4),E('T',-1,-5.6,1.6,1.6),L('M',3,5.6,7.6,3.4,1));
 if(t==8)o.push(L('W',-4,5,0,6.6,1),L('W',0,6.6,4,5.4,1));
 if(t==10)o.push(L('W',-7,4,6,6,1),L('M',6,6,8.4,6.4,1.4));
 if(t==20)o.push(L('W',-5,5,3,6,1),E('Y',6.4,-3,2.2,2.2));
 o.push(E('S',4,0,1.6,1.6));if(t==6||t==10)o.push(E('M',4.3,0,1.5,1.7));return o}
// reserva enquanto a folha pintada não chega: os inimigos exclusivos usam o desenho parecido
const BASE={21:20,22:6,23:8,24:20};
function shapes(t,f,q,rk){t=BASE[t]||t;if(f=='d')return dead(t);
 const s=f=='a'?1:f=='b'?-1:0,h=f=='h',w=f=='w',r=f=='r',o=[],stand=h||w||r;
 const feet=()=>stand?o.push(E('k',2.4,-2,1.6,1.1),E('k',-2.6,2.1,1.6,1.1)):o.push(E('k',.3+2.5*s,-1.8,1.7,1.1),E('k',.3-2.5*s,1.8,1.7,1.1));
 // capa: lendários curta; herói comprida e partida; chefe larga e escura
 const cape=()=>{if(rk==2)o.push(E('Q',-4.6,s*.5,5,5.6),E('N',-4.4,s*.5,4.4,4.8),L('t',-8.6,s,-2,0,2.6));else if(rk)o.push(L('t',-1,-2.4,-7.6,-3+s*.7,2.6),L('t',-1,2.4,-7.2,3+s*.7,2.6),L('T',-1,0,-8.6,s*.9,3.2),L('Q',-1.4,-3.8,-1.4,3.8,1));else if(q>=3)o.push(E('Q',-2.7,0,2.6,3.9),E('t',-2.5,s*.3,2.1,3.2))};
 // topo da cabeça: penacho do elite, crista do herói, coroa com chifres do chefe
 const crest=()=>{if(rk==2)o.push(L('A',.4,-1.7,2.2,-4,1.2),L('A',2.2,-4,4.6,-4.1,.9),L('A',.4,1.7,2.2,4,1.2),L('A',2.2,4,4.6,4.1,.9),E('X',.1,0,1.7,1.7),E('N',.1,0,.8,.8));else if(rk)o.push(L('X',1.6,0,.4,0,1),L('P',.4,0,-4,s*.4,1.5));else if(q>=2)o.push(L('P',-.4,0,-3,0,1))};
 const torso=(a,b)=>{o.push(E(rk==2?'N':'T',0,0,a,b));if(rk==2)o.push(L('M',-1,-b,-2.6,-b-2.6,1.2),L('M',1,-b,1.6,-b-2.8,1.2),L('M',-1,b,-2.6,b+2.6,1.2),L('M',1,b,1.6,b+2.8,1.2),E('T',.2,-b+.6,1.9,1.9),E('T',.2,b-.6,1.9,1.9));else if(rk||q>=2)o.push(E('Q',.1,-b+.7,1.2,1.1),E('Q',.1,b-.7,1.2,1.1))};
 if(t==6){feet();cape();torso(2.7,4.6); // escudo redondo grande e espada
  o.push(...(w?[L('M',.4,4.4,-3,7.8,1.3)]:h?[L('S',1,3.8,3,2.6,1.3),L('M',3,2.6,9.6,-.4,1.4)]:r?[L('S',1,3.6,3,2.2,1.3),L('M',3,2.2,7.4,-3,1.3)]:[L('M',1.6+s*.6,4.3,7+s*.6,4.8,1.3)]));
  const g=h?2:2.8;o.push(E('Q',g,-3.1,2.3,3.4),E('T',g+.1,-3.1,1.5,2.5),E('M',g+.2,-3.1,.8,.9),E('M',.1,0,1.9,1.9),L('k',1.3,-.7,1.3,.7,.7))}
 if(t==8){feet();cape();o.push(L('W',-3.6,3,-1,1,1.7),E('A',-4,3.3,.9,.9));torso(2.2,3.5); // capuz escuro, aljava e arco claro
  const b=w?.6:0;o.push(L('B',1.6-b,-5.4,4.2,-2.9,1.1),L('B',4.2,-2.9,4.7,0,1.1),L('B',4.7,0,4.2,2.9,1.1),L('B',4.2,2.9,1.6-b,5.4,1.1));
  if(w)o.push(L('A',1.6,-5,-.6,0,.4),L('A',-.6,0,1.6,5,.4),L('A',-.6,0,7,0,.8));else if(!h)o.push(L('A',1.8,0,6.8,0,.8));
  o.push(E('S',4.1,0,.9,.9),L('t',.6,0,-2.6,0,1.9),E('t',.1,0,2.1,2),E('S',1.4,0,.8,1));if(q)o.push(L('Q',-1.8,0,0,0,1))}
 if(t==10){feet();cape();torso(2.5,4.3); // chapéu de ferro de aba larga e lança muito comprida
  o.push(...(h?[L('W',-3,2,11.4,1,1.1),L('M',11.4,1,14.4,.8,1.8)]:w?[L('W',-8,3.8,5,3,1.1),L('M',5,3,8,2.8,1.8)]:[L('W',-5+s*.5,3.4,8.6+s*.5,3.2,1.1),L('M',8.6+s*.5,3.2,11.6+s*.5,3.1,1.8)]));
  o.push(E('M',.1,0,3,3),E('m',.1,0,1.8,1.8),E('T',.1,0,1.2,1.2))}
 if(t==20){feet();cape();torso(2.3,4); // chapéu de palha e forcado
  const x=h?4.4:w?-2:s*.5,y=h?2:3.3;o.push(L('W',-4.4+x,3.3,5.6+x,y,1.1),L('M',5.6+x,y-2,5.6+x,y+2,1),L('M',5.6+x,y-2,8.4+x,y-2,.9),L('M',5.6+x,y,8.4+x,y,.9),L('M',5.6+x,y+2,8.4+x,y+2,.9));
  o.push(E('Y',0,0,2.9,2.9),E('T',0,0,1.8,1.8),E(q?'Q':'Y',0,0,1.1,1.1))}
 if(t==12){const g=h?1.8:w?-1:0,z=h?2:s*2; // lobo: corpo comprido com manta da cor do lado
  if(rk)o.push(E('g',1.4+g,0,3.6,3.6));
  o.push(L('g',-3+g,-1.5,-4.6-z,-2.9,1.3),L('g',-3+g,1.5,-4.6+(h?-2:s*2),2.9,1.3),L('g',2.2+g,-1.5,3.6+z,-2.9,1.3),L('g',2.2+g,1.5,3.6+(h?2:-s*2),2.9,1.3),L('g',-5.4,0,-9.4,s*1.3,1.6),E('G',-1+g*.5,0,5.2,2.4),E(q>=2?'Q':'t',-1.2+g*.5,0,3.3,2.7),E('T',-1.2+g*.5,0,2.6,2.3),L('g',-4,0,1.6,0,.7),E('G',2.6+g,0,1.9,2.6));
  if(q||rk)o.push(L('Q',3+g,-1.9,3+g,1.9,1));if(rk)o.push(L('A',2.4,-3,1.2,-4.6,1),L('A',2.4,3,1.2,4.6,1));
  o.push(E('G',5+g,0,2.2,1.9),L('G',6.2+g,0,8.2+g,0,1.6),L('k',8.4+g,0,8.6+g,0,.8),L('g',4.2+g,-1.5,3+g,-2.4,1.1),L('g',4.2+g,1.5,3+g,2.4,1.1));if(h)o.push(L('A',7.4+g,-.9,8.6+g,-.9,.5),L('A',7.4+g,.9,8.6+g,.9,.5))}
 if(t==4){const z=h?1.6:s*1.7; // cavaleiro: cavalo com manta larga e lança
  o.push(L('h',-3.4,-2,-5-z,-3.3,1.6),L('h',-3.4,2,-5+z,3.3,1.6),L('h',3.5,-2,5.4+z,-3.2,1.6),L('h',3.5,2,5.4-(h?-1.6:z),3.2,1.6),L('h',-6.5,0,-10.4,s*1.2,1.8),E('H',0,0,7.2,3),L('H',5,0,9,0,2.8),E('H',10.4,0,2.4,1.5),L('h',4,0,9.4,0,.9),E(q>=2?'Q':'t',-1,0,5.6,4.2),E('T',-1,0,4.9,3.5),L('P',-5,0,3,0,.9));
  if(q>=1)o.push(E('Q',9.8,0,1.3,1));
  if(rk==2)o.push(E('N',-3.4,0,4,4.2),L('t',-7,0,-2,0,2.4));else if(rk)o.push(L('t',-2,-1.6,-8,-2+s*.5,2.2),L('T',-2,1.2,-8.6,1.4+s*.5,2.6));else if(q>=3)o.push(E('t',-2.8,0,2.6,2.8));
  o.push(h?L('W',-3,2.6,14,.8,1.2):w?L('W',-6,3.6,9.4,2.8,1.2):L('W',-3,3.6,12,3,1.2),h?L('M',14,.8,17.4,.6,1.9):w?L('M',9.4,2.8,12.4,2.6,1.9):L('M',12,3,15,2.9,1.9),E(rk==2?'N':'M',-.6,0,2,3.7),E('Q',-.6,-3.3,1.6,1.5),E('T',-.6,-3.3,.9,.9),E('M',-.3,0,1.9,1.9),L('k',.9,-.7,.9,.7,.7))}
 crest();return o}

const FR='abnwhrd';let cache=new Map(),kin=new Map(),win=0,used=0;const luts={};
const SID=[{T:'#4bb7a0',t:'#1f6a60',P:'#a4eddb',o:'#08191a'},{T:'#d5403a',t:'#7a1c22',P:'#ff9a80',o:'#1d080a'}];
const COM={k:'#3a2a20',W:'#9a774a',B:'#d0a565',A:'#efe6cb',S:'#c0906c',Y:'#cba75a',H:'#74503a',h:'#3f2a20',G:'#8f8b86',g:'#55504f',N:'#2b2629',X:'#f0bf4c'};
const KEYS='TtPMmQkWBASYHhGgNX'.split('');
function unit(t,side,q,f,a16,k,fl,rk){q=Math.min(5,q|0);rk=rk||0;side=side?1:0;let fi=FR.indexOf(f);if(fi<0)fi=2;const kk=Math.round(k*100);
 const id=((((((kk*7+fi)*16+a16)*6+q)*32+t)*3+rk)*2+side)*2+(fl?1:0);let c=cache.get(id);if(c)return c;
 // orçamento: no máximo uns 4 ms de sprites novos por quadro; além disso, usa por um instante um parente já pronto
 const base=(((kk*6+q)*32+t)*3+rk)*2+side,t0=performance.now();if(t0-win>12){win=t0;used=0}
 let fam=kin.get(base);if(used>4&&f!='d'&&fam){for(const a of[0,1,15,2,14,3,13]){const o=fam[fi*16+(a16+a)%16]||fam[32+(a16+a)%16];if(o)return o}}
 if(cache.size>7000){cache=new Map();kin=new Map();fam=null} // telas de vários tamanhos não acumulam memória
 const R=Math.ceil((t==4?19:t==10?16:13)*k)+3,n=R*2+1,x=(c=mk(n,n)).getContext('2d'),a=a16*Math.PI/8,ca=Math.cos(a),sa=Math.sin(a),S=shapes(t,FR[fi],q,rk),dd=f=='d',sd=SID[side];
 const im=x.createImageData(n,n),D=new Uint32Array(im.data.buffer),G=new Uint8Array(n*n),V=new Uint8Array(n*n);
 for(const s of S){const ci=KEYS.indexOf(s.c)+1,ln=!!s.w,hw=ln?Math.max(s.w/2,.56/k):0;
  // caixa da forma em pixels, já girada
  let x0,x1,y0,y1;if(ln){const ax=s.x*ca-s.y*sa,ay=s.x*sa+s.y*ca,bx=s.X*ca-s.Y*sa,by=s.X*sa+s.Y*ca;x0=Math.min(ax,bx)-hw;x1=Math.max(ax,bx)+hw;y0=Math.min(ay,by)-hw;y1=Math.max(ay,by)+hw}
  else{const cx=s.x*ca-s.y*sa,cy=s.x*sa+s.y*ca,ex=Math.hypot(s.a*ca,s.b*sa),ey=Math.hypot(s.a*sa,s.b*ca);x0=cx-ex;x1=cx+ex;y0=cy-ey;y1=cy+ey}
  const i0=Math.max(1,Math.floor(x0*k)+R),i1=Math.min(n-2,Math.ceil(x1*k)+R),j0=Math.max(1,Math.floor(y0*k)+R),j1=Math.min(n-2,Math.ceil(y1*k)+R),dx=ln?s.X-s.x:0,dy=ln?s.Y-s.y:0,m=dx*dx+dy*dy||1;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const wx=(i-R)/k,wy=(j-R)/k,lx=wx*ca+wy*sa,ly=-wx*sa+wy*ca;let u,v;
   if(ln){const p=Math.max(0,Math.min(1,((lx-s.x)*dx+(ly-s.y)*dy)/m));u=lx-s.x-dx*p;v=ly-s.y-dy*p;if(u*u+v*v>hw*hw)continue;u/=hw*3.2;v/=hw*3.2}else{u=(lx-s.x)/s.a;v=(ly-s.y)/s.b;if(u*u+v*v>1)continue}
   const l=-((u*ca-v*sa)+(u*sa+v*ca))*.7,o=j*n+i;G[o]=ci|(ln?64:0);V[o]=l>.4?2:l<-.4?0:1}}
 // luz do noroeste em 3 tons; mortos perdem brilho e cor
 const lid=side+'.'+q+(dd?'d':fl?rk?'F':'f':''),fk=rk?.32:.66,LUT=luts[lid]||(luts[lid]=KEYS.map(K=>{const h=K=='M'?MET[q]:K=='m'?MET[q]:K=='Q'?TRIM[q]:sd[K]||COM[K],b=K=='m'?.72:1;return[.66,1,1.27].map(l=>{let v=[1,3,5].map(i=>parseInt(h.substr(i,2),16)*l*b);if(dd){const y=(v[0]+v[1]+v[2])/3;v=v.map((e,i)=>(e*.5+y*.5)*.5+[5,2,2][i])}else if(fl)v=v.map((e,i)=>e*(1-fk)+[243,233,214][i]*fk);return(255<<24|Math.min(255,v[2])<<16|Math.min(255,v[1])<<8|Math.min(255,v[0]))>>>0})}));
 const o=Math.max(1,Math.round((rk?2.6:2)*k)),SH=(107<<24|5<<16|4<<8|8)>>>0,OUT=pk(sd.o),RIM=q>=2&&!dd?pk(TRIM[q],q==2?.62:q==3?.8:.95):0;
 if(!dd)for(let j=0;j<n-o;j++)for(let i=0;i<n-o;i++)if(G[j*n+i])D[(j+o)*n+i+o]=SH;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const e=j*n+i,g=G[e];if(g){D[e]=LUT[(g&63)-1][V[e]];continue}
  const l=i>0&&G[e-1],r=i<n-1&&G[e+1],u=j>0&&G[e-n],d=j<n-1&&G[e+n];if(!(l||r||u||d))continue;
  // aro de metal: contorno iluminado do corpo (nunca das armas) a partir de Elite
  const lit=q>=5?1:q>=4?(r||d):(r&&!l&&!u||d&&!u&&!l),body=(r&&!(r&64))||(d&&!(d&64))||(q>=5&&((l&&!(l&64))||(u&&!(u&64))));
  D[e]=RIM&&lit&&body?RIM:OUT}
 x.putImageData(im,0,0);c.R=R;cache.set(id,c);if(!fl){if(!fam)kin.set(base,fam=[]);fam[fi*16+a16]=c}used+=performance.now()-t0;return c}

/* ================= TERRENO ================= */
const BIO=[
 {g:['#1f2418','#29301e','#343b25','#40472c','#525636'],tree:['#151d13','#26331c','#3d4c28'],w:['#1b2c32','#294049','#5d7f84'],road:'#5a4c33',st:['#34342f','#55544a','#7a7868']},
 {g:['#151314','#1e1b1c','#282424','#332e2d','#423b38'],tree:['#0c0a0a','#1b1615','#362a25'],w:['#0f0c0d','#1a1516','#c2571f'],road:'#4a423c',st:['#262325','#3d393a','#5b5553']},
 {g:['#485462','#576472','#687683','#7a8893','#97a4ac'],tree:['#16232a','#28414a','#c3cfd3'],w:['#2c4454','#41606f','#a9c3cb'],road:'#5c5c5c',st:['#39424b','#5d6871','#c0cbd0']},
 {g:['#150b13','#1f1019','#2a1720','#382027','#4b2f30'],tree:['#0e060b','#220d15','#4c1a20'],w:['#2c0a11','#480f18','#7d2226'],road:'#54332f',st:['#231a22','#3e2f38','#63505a']}];
const biome=w=>Math.floor((w-1)/3)%4,metas=new Map();
function back(W,H,wave,F){W|=0;H|=0;const c=mk(W,H),x=c.getContext('2d'),b=biome(wave),P=BIO[b],im=x.createImageData(W,H),D=new Uint32Array(im.data.buffer);
 let sd=(wave*7919+13)>>>0;const R=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return((sd^sd>>>15)>>>0)/4294967296};R();R();
 const hs=(i,j)=>{let n=Math.imul(i*374761+j*668265+wave*9176,1274126177);n^=n>>>15;n=Math.imul(n,2246822519);return((n^n>>>13)>>>0)/4294967296};
 // ruído de valor: interpola a grade em x uma vez por linha da grade, e em y por pixel
 const field=(sx,sy,k)=>{const A=new Float32Array(W*H),row=J=>{const r=new Float32Array(W);for(let i=0;i<W;i++){const f=i/sx,I=f|0,u=f-I,s=u*u*(3-2*u);r[i]=hs(I+k,J)*(1-s)+hs(I+1+k,J)*s}return r};let J=-1,p,q;
  for(let j=0,o=0;j<H;j++){const f=j/sy,Y=f|0,v=f-Y,s=v*v*(3-2*v);if(Y!=J){p=Y==J+1&&q?q:row(Y);q=row(Y+1);J=Y}for(let i=0;i<W;i++,o++)A[o]=p[i]+(q[i]-p[i])*s}return A};
 const N1=field(b==2?60*F:36*F,b==2?18*F:30*F,0),N2=field(12*F,10*F,500),N3=field(b==2?9*F:4*F,3*F,900);
 // sorteios do lugar: independentes do tamanho da tela
 const edge=[0,1,2,1,0][R()*5|0],ph=R()*9,rk=R()*4|0,pick=[R(),R(),R(),R(),R(),R()],amp=.07+R()*.09; // edge: 0 rio em cima, 1 embaixo, 2 sem rio
 const road=i=>H*.5+Math.sin(i/W*(4+rk)+ph)*H*amp,riv=i=>edge==0?H*.05+Math.sin(i/F/47+ph)*5*F:edge==1?H*.95+Math.sin(i/F/47+ph)*5*F:-1e4;
 const G=P.g.map(h=>pk(h)),mul=(v,m)=>((255<<24)|Math.min(255,(v>>>16&255)*m)<<16|Math.min(255,(v>>>8&255)*m)<<8|Math.min(255,(v&255)*m))>>>0,mix=(v,c,a)=>{const r=v&255,g=v>>>8&255,b=v>>>16&255;return(255<<24|(b+((c>>>16&255)-b)*a|0)<<16|(g+((c>>>8&255)-g)*a|0)<<8|(r+((c&255)-r)*a|0))>>>0},BNK=pk('#c3cfd3'),BR=pk('#5c2413');
 const RD=pk(P.road),wt=P.w.map(h=>pk(h)),MOON=pk('#8a3a34'),mx=edge?W*.8:W*.2;
 const rY=new Float32Array(W),vY=new Float32Array(W);for(let i=0;i<W;i++){rY[i]=road(i);vY[i]=riv(i)}
 for(let j=0,o=0;j<H;j++){const cy=(j/H-.5)/.42;for(let i=0;i<W;i++,o++){const bay=(B4[(j&3)*4+(i&3)]+.5)/16-.5,cx=(i-W/2)/Math.min(W*.42,H*.72),ce=Math.max(0,1-cx*cx*cx*cx-cy*cy*cy*cy);
  const n=N1[o]*.6+N2[o]*.28+N3[o]*.12;let v=n*5.6-.8;v=1.9+(v-1.9)*(1-.42*ce); // centro com menos contraste
  let p=G[Math.max(0,Math.min(4,Math.round(v+bay*.55)))];
  if(rk<3){const dr=Math.abs(j-rY[i])+N3[o]*5*F-1.5*F;if(dr<(6.5+bay*2)*F)p=mix(p,RD,.34);const e=j-rY[i];if((Math.abs(e-3*F)<.6*F||Math.abs(e+3*F)<.6*F)&&hs(i>>2,9)>.3)p=mul(p,.84)}
  if(b==3){const mi=(i-mx)/W,mj=(j-H*.1)/H*.8,m=1-Math.sqrt(mi*mi+mj*mj)*1.5;if(m>0&&m+bay*.16>.2)p=mix(p,MOON,m+bay*.16>.52?.2:.1)} // luar vermelho em faixas
  if(edge<2){const d=Math.abs(j-vY[i]),w=(6+N2[o]*6)*F;if(d<w+3*F)p=b==2?mix(p,BNK,.5):mul(p,.7);
   if(d<w){if(b==1){const k=Math.abs(N3[o]-.5)*8+Math.abs(N2[o]-.5)*5;p=k<.34?wt[2]:k<.8?BR:wt[d<w*.5?0:1]} // leito seco com brasa nas rachaduras
    else if(b==2){const k=Math.abs(N2[o]-.5);p=k<.012?wt[2]:N1[o]+bay*.3>.55?wt[1]:mix(wt[1],wt[2],.28)}
    else{const s=Math.sin((i/5+j*1.3)/F+N3[o]*6);p=s>.95?wt[2]:d>w-2*F?wt[0]:s<-.6?wt[0]:wt[1]}}}
  const e=Math.min(1,Math.min(i,W-i)/(W*.09)+.5),e2=Math.min(1,Math.min(j,H-j)/(H*.12)+.62);const q=e*e2+bay*.07;if(q<.96)p=mul(p,q);D[o]=p}}
 /* pincéis no buffer */
 const px=(i,j,c,a)=>{i=Math.floor(i);j=Math.floor(j);if(i<0||j<0||i>=W||j>=H)return;const o=j*W+i;D[o]=a===undefined||a>=1?c:mix(D[o],c,a)};
 const box=(X,Y,w,h,s,a)=>{const v=typeof s=='string'?pk(s):s;for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(X+i,Y+j,v,a)};
 const line=(X,Y,x1,y1,w,s,a)=>{const v=typeof s=='string'?pk(s):s,n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-X),Math.abs(y1-Y)))),h=Math.max(1,Math.round(w));let lx=1e9,ly=1e9;for(let k=0;k<=n;k++){const i=Math.round(X+(x1-X)*k/n-h/2),j=Math.round(Y+(y1-Y)*k/n-h/2);if(i==lx&&j==ly)continue;lx=i;ly=j;for(let q=0;q<h;q++)for(let e=0;e<h;e++)px(i+e,j+q,v,a)}};
 const disc=(X,Y,r,cols,rag=.25,a)=>{const C=cols.map(s=>typeof s=='string'?pk(s):s),n=Math.ceil(r);X=Math.round(X);Y=Math.round(Y);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const d=Math.sqrt(i*i+j*j)/r+(rag?hs(X+i,Y+j)*rag:0);if(d<1){const l=(-i-j)/r*.7+hs(X+i*3,Y+j)*.5;px(X+i,Y+j,C[C.length<3?0:l>.55?2:l>-.25?1:0],a)}}};
 const INK=pk(b==2?'#1b262d':'#0b0708'),shade=(X,Y,r)=>disc(X,Y,r,[INK],.12,.45);
 const sbox=(X,Y,w,h)=>box(X,Y,w,h,INK,.45);
 // telhado de duas águas com fileiras de telha, contorno e sombra
 const roof=(X,Y,w,h,A,snow,hole)=>{X|=0;Y|=0;w|=0;h|=0;const o=Math.max(2,Math.round(4*F));sbox(X+o,Y+o,w,h);const wide=w>=h;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ed=!i||!j||i==w-1||j==h-1,m=wide?j/h:i/w,al=wide?j:i,ac=wide?i:j;let v=ed?INK:pk(A,(m<.5?1.12:.7)*(al%Math.max(3,Math.round(3*F))==0?.72:1)*(hs(ac>>2,al)>.82?.85:1));if(!ed&&Math.abs(m-.5)<1/(wide?h:w))v=pk(A,1.45);if(snow&&!ed&&N3[Math.min(W*H-1,Math.max(0,(Y+j)*W+X+i))]>.42)v=pk(m<.5?'#c9d4d8':'#93a2ab');if(hole&&!ed&&hs((X+i)/F/5|0,(Y+j)/F/5|0)>.55)v=(ac+al)%Math.round(5*F)==0?pk('#3a2820'):pk('#0c0909');px(X+i,Y+j,v)}};
 const stone=(X,Y,r)=>{shade(X+r*.7,Y+r*.7,r+1);disc(X,Y,r+1,[INK],.1);disc(X,Y,r,P.st,.15)};
 /* detalhes do chão, discretos */
 const g0=G[0],g3=G[3],g4=G[4];
 for(let k=W*H/(300*F)|0;k>0;k--){const X=R()*W,Y=R()*H,r=R(),a=Math.abs(Y/H-.5)<.23?.38:.7;
  if(b==0){if(r<.75){px(X,Y,g4,a);px(X+1,Y-1,g4,a);px(X+2,Y,g4,a);px(X+1,Y,g0,a)}else if(r<.8&&a>.5)px(X,Y,pk('#a59a5e'));else box(X,Y,3,1,g0,a)}
  else if(b==1){if(r<.5)box(X,Y,2+r*4,1,g0,a);else if(r<.9){px(X,Y,g4,a);px(X+1,Y+1,g0,a)}else line(X,Y,X+(R()-.5)*16*F,Y+R()*8*F,1,g0,a)}
  else if(b==2){if(r<.7)box(X,Y,3+r*8,1,g4,a);else px(X,Y,g0,a)}
  else{if(r<.55){px(X,Y,g4,a);px(X,Y+1,g0,a)}else line(X,Y,X+(R()-.5)*12*F,Y+(R()-.5)*8*F,1,g0,a)}}
 for(let k=0;k<5;k++)disc(W*(.15+R()*.7),H*(.24+R()*.52),(3+R()*4)*F,[G[1],G[0],G[0]],.3,.4);
 /* marcos do lugar: 3 por batalha, sempre fora da faixa de combate */
 const u=F,mark=[];
 const house=(X,Y,A,sn,ho)=>{roof(X-15*u,Y-9*u,30*u,17*u,A,sn,ho);roof(X+8*u,Y-3*u,13*u,17*u,A,sn,ho);if(!ho){box(X-9*u,Y-6*u,4*u,4*u,INK);box(X-9*u+1,Y-6*u+1,4*u-2,4*u-2,'#5d5550')}};
 const ringStones=(X,Y)=>{for(let k=0;k<9;k++){const a=k*.698+ph;stone(X+Math.cos(a)*17*u,Y+Math.sin(a)*12*u,(2.2+hs(k,3)*1.5)*u)}stone(X,Y,3.4*u)};
 const wallRuin=(X,Y)=>{const w=36*u,h=22*u,T=Math.max(3,3.4*u|0);const seg=(i,j)=>{if(hs((i/T|0)+7,(j/T|0)+wave)<.24)return;const ii=X-w/2+i,jj=Y-h/2+j;sbox(ii+2*u,jj+2*u,T,T);box(ii,jj,T,T,INK);box(ii+1,jj+1,T-1,T-1,P.st[1+(hs(i|0,j|0)>.5)])};box(X-w/2,Y-h/2,w,h,g0,.5);for(let i=0;i<=w;i+=T){seg(i,0);seg(i,h)}for(let j=T;j<h;j+=T){seg(0,j);seg(w,j);if(j<h*.6)seg(w*.62,j)}for(let k=0;k<6;k++)stone(X+(hs(k,1)-.5)*w,Y+(hs(k,2)-.2)*h,1.4*u)};
 const crop=(X,Y,a,d)=>{const w=58*u,h=27*u,s=Math.max(3,Math.round(3.4*u)),ca=pk(a),cb=pk(a,1.18),cd=pk(d);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(hs((X+i)/3|0,(Y+j)/3|0)>.1){const m=((i+j*.35)|0)%s;px(X-w/2+i,Y-h/2+j,m==0?cd:m==1?cb:ca,m==0?1:hs(i,j)>.25?.9:.4)}for(let i=0;i<w;i+=4*u){px(X-w/2+i,Y-h/2-2,INK);px(X-w/2+i,Y+h/2+1,INK)}};
 const graves=(X,Y)=>{for(let k=0;k<11;k++){const i=X+((k%4)-1.5)*11*u+hs(k,5)*3*u,j=Y+((k/4|0)-1)*10*u+hs(k,6)*3*u;box(i-1.6*u,j,4*u,6*u,g0,.8);sbox(i+u,j+u,3.4*u,2*u);box(i-1.6*u,j-1,3.4*u+1,2*u+1,INK);box(i-1.6*u+1,j,3.4*u-1,1.6*u,P.st[2])}};
 const fissure=(X,Y)=>{const Q=[];let q=0;for(let k=0;k<=60;k++){q+=(hs(k>>2,wave)-.5)*2.2*u+(hs(k,wave+9)-.5)*1.4*u-q*.06;Q.push([X+(k-30)*u,Y+q])}
  const br=[12,24,37,48].map(k=>[k,(hs(k,4)-.5)*16*u,(hs(k,8)>.5?1:-1)*(6+hs(k,6)*8)*u]);
  for(const[e,c]of[[3,'#0b0808'],[1.2,'#5c2413'],[-.6,'#c2571f'],[-2,'#f3a13c']]){for(let k=1;k<=60;k++){const w=(Math.sin(k/60*3.14)*3.6+(hs(k>>1,5)-.5)*1.4+e)*u;if(w>.6)line(Q[k-1][0],Q[k-1][1],Q[k][0],Q[k][1],w,c)}if(e>0)for(const[k,a,d]of br)line(Q[k][0],Q[k][1],Q[k][0]+a,Q[k][1]+d,e*.8*u,c)}};
 const engine=(X,Y)=>{const w='#5a4029',l='#7d5d3b',T=2.2*u;for(const[e,c]of[[3*u,null],[0,w]]){const v=c||INK,a=c?1:.45;line(X-14*u+e,Y-6*u+e,X+12*u+e,Y-6*u+e,T,v,a);line(X-14*u+e,Y+6*u+e,X+12*u+e,Y+6*u+e,T,v,a);line(X-11*u+e,Y-8*u+e,X-11*u+e,Y+8*u+e,T,v,a);line(X+7*u+e,Y-8*u+e,X+7*u+e,Y+8*u+e,T,v,a);line(X-20*u+e,Y+3*u+e,X+17*u+e,Y-2*u+e,T,c?l:INK,a)}for(const[i,j]of[[-11,-9],[-11,9],[7,-9],[7,9]])disc(X+i*u,Y+j*u,2.6*u,['#120c0c','#3a2a1c','#5d4630'],0);stone(X-20*u,Y+3*u,3.6*u)};
 const pond=(X,Y,cs,rim)=>{const rx=26*u,ry=11*u;for(let j=-ry-3|0;j<ry+3;j++)for(let i=-rx-3|0;i<rx+3;i++){const X1=X+i|0,Y1=Y+j|0;if(X1<0||Y1<0||X1>=W||Y1>=H)continue;const d=Math.hypot(i/rx,j/ry)+(N2[Y1*W+X1]-.5)*.7;if(d<1){const k=Math.abs(N2[Y1*W+X1]-.52);px(X1,Y1,d>.93?pk(rim):b==2&&k<.018?pk('#c8dce1'):Math.sin((i+j*2)/u/4+N3[Y1*W+X1]*7)>.9?pk(cs[2]):pk(cs[d<.55?0:1]))}}};
 const ribs=(X,Y)=>{const B='#b9ac90',S='#6d6152';for(const[e,al]of[[2.6*u,1],[0,0]])for(let k=0;k<8;k++){const i=X-17*u+k*4.4*u,h=(5+Math.sin((k+1)/9*3.14)*7)*u;for(const s of[-1,1]){let q=Y,a=i;for(let z=1;z<=5;z++){const n=i+Math.sin(z/5*1.7)*4*u,m=Y+s*h*Math.sin(z/5*1.57);line(a+e,q+e,n+e,m+e,Math.max(1,1.5*u),al?INK:z<4?B:S,al?.5:1);a=n;q=m}}}line(X-23*u,Y,X+17*u,Y,2.2*u,INK);line(X-23*u,Y,X+17*u,Y,1.4*u,B);disc(X+22*u,Y,5.6*u,[INK],0);disc(X+22*u,Y,4.7*u,[S,B,'#d8cdb0'],.08);box(X+21*u,Y-3*u,2*u,2*u,INK);box(X+21*u,Y+1.4*u,2*u,2*u,INK);line(X+26*u,Y-2*u,X+30*u,Y-1*u,1.4*u,B);line(X+26*u,Y+2*u,X+30*u,Y+u,1.4*u,B)};
 const altar=(X,Y)=>{for(let k=0;k<100;k++){const a=k*.0628;px(X+Math.cos(a)*19*u,Y+Math.sin(a)*13*u,pk('#8e2423'));px(X+Math.cos(a)*12*u,Y+Math.sin(a)*8*u,pk('#6b1a1e'))}for(let k=0;k<5;k++){const a=k*1.2566+ph;const i=X+Math.cos(a)*19*u,j=Y+Math.sin(a)*13*u;line(i,j,i+9*u,j+9*u,3*u,INK,.45);box(i-2.4*u,j-2.4*u,5*u,5*u,INK);box(i-2.4*u+1,j-2.4*u+1,5*u-2,5*u-2,P.st[2]);box(i,j,2.4*u,2.4*u,P.st[1])}};
 const pyre=(X,Y)=>{disc(X,Y,11*u,['#0c0909'],.45,.8);for(let k=0;k<9;k++){const a=k*.7+ph;line(X+Math.cos(a)*9*u,Y+Math.sin(a)*7*u,X-Math.cos(a)*3*u,Y-Math.sin(a)*3*u,1.8*u,k%2?'#2a1d17':'#46301f')}disc(X,Y,4*u,['#7a2a12','#c2571f','#f3a13c'],.3);for(let k=0;k<6;k++){const i=X+(hs(k,1)-.5)*30*u,j=Y+(hs(k,2)-.5)*20*u;disc(i,j,1.6*u,['#6d6152','#a89c82','#c4b89a'],0);px(i,j,INK)}};
 const barrow=(X,Y)=>{for(let k=0;k<15;k++){const a=k*.419;stone(X+Math.cos(a)*21*u,Y+Math.sin(a)*12*u,(1.5+hs(k,7))*u)}for(let j=-10*u|0;j<10*u;j++)for(let i=-18*u|0;i<18*u;i++){const d=Math.hypot(i/18/u,j/10/u)+hs((X+i)>>1,(Y+j)>>1)*.12;if(d<1)px(X+i,Y+j,G[d<.5?4:(i/18+j/10)/u*.7>.35?1:(i/18+j/10)/u<-.3?4:3],.85)}box(X-3*u,Y+5*u,6*u,5*u,INK);box(X-5*u,Y+3.4*u,10*u,2.6*u,INK);box(X-5*u+1,Y+3.4*u+1,10*u-2,2.6*u-1,P.st[1])};
 const tower=(X,Y)=>{const r=11*u;shade(X+8*u,Y+8*u,r+2);disc(X,Y,r+1.5,[INK],0);disc(X,Y,r,P.st,.06);disc(X,Y,r*.68,[INK],0);disc(X,Y,r*.62,['#1a1516','#2a2422','#3a322d'],.1);for(let k=0;k<10;k++){const a=k*.628;box(X+Math.cos(a)*r*.86-u,Y+Math.sin(a)*r*.86-u,2.4*u,2.4*u,k%3?INK:P.st[2])}for(let k=0;k<5;k++)stone(X+(12+k*3)*u,Y+(6+hs(k,3)*8)*u,1.5*u)};
 const KIT=[[(X,Y)=>house(X,Y,'#7d6238'),ringStones,wallRuin,(X,Y)=>crop(X,Y,'#8a7638','#4a4224'),tower,engine],[(X,Y)=>house(X,Y,'#4a3a32',0,1),fissure,engine,pyre,wallRuin,tower],[(X,Y)=>house(X,Y,'#5b4433',1),(X,Y)=>pond(X,Y,['#35505f','#4a6a79','#8fb0bb'],'#c9d4d8'),barrow,ringStones,tower,wallRuin],[ribs,altar,graves,(X,Y)=>pond(X,Y,['#3a0a12','#541019','#7d2226'],'#1a090d'),tower,ringStones]][b];
 const order=KIT.map((f,i)=>[pick[i],f]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]),slot=[[.3,.135],[.7,.135],[.31,.865],[.69,.865]].filter((s,i)=>edge==2||(edge==0?i>1:i<2)||i==(wave&1)+(edge?2:0));
 slot.slice(0,3).forEach(([X,Y],i)=>{const yy=edge<2&&(Y<.5?edge==0:edge==1)?(Y<.5?.185:.815):Y,p=[W*(X+(hs(i,77)-.5)*.1),H*yy];if(!(yy!=Y&&W<360))order[i](p[0]|0,p[1]|0),mark.push(p)});
 /* acampamentos dos dois lados */
 const tent=(X,Y,r,A,Dk)=>{sbox(X-r+3,Y-r+3,r*2,r*2);for(let j=-r;j<r;j++)for(let i=-r;i<r;i++){const e=i==-r||j==-r||i==r-1||j==r-1,a=Math.abs(i+.5),q=Math.abs(j+.5),s=a>q?(i<0?1.12:.62):(j<0?1:.76);px(X+i,Y+j,e?INK:Math.abs(a-q)<1?pk(Dk,1.1):b==2&&s>.9&&hs(X+i,Y+j)>.45?pk('#b9c5ca'):pk(A,s))}box(X-1,Y-1,2,2,'#e0cfa8')};
 const fires=[];[[0,'#3b8073','#1f4f48'],[1,'#9a3330','#571a1f']].forEach(([s,A,Dk])=>{const f=v=>s?W-v:v;for(const[i,v,r]of[[11,.27,6],[13,.71,6],[30,.15,5],[28,.84,5],[14,.38,4],[12,.61,4]])tent(f((i+hs(i,s)*4)*F)|0,H*(v+(hs(s,i)-.5)*.04)|0,Math.round(r*F),A,Dk);
  const lg=Math.round(6*F),v=Math.max(1,Math.round(F));for(let j=H*.2;j<H*.8;j+=5*F)if((rk==3||Math.abs(j-road(f(28*F)))>13*F)&&hs(j|0,s)>.08){const X=f(26*F+Math.sin(j)*1.5)|0;box(X+2,j+2,lg,v+1,INK,.4);box(X,j,lg+1,v+2,INK);box(X+(s?0:1),j,lg,v,'#7a5a36');box(s?X-1:X+lg,j,2,v,'#b59664')}
  const X=f(14*F)|0,Y=H*.49|0;disc(X,Y,4*F,['#140d0e','#2a1a14','#59402c'],.2);fires.push([X,Y])});
 /* árvores: copa, tronco seco, pinheiro nevado ou galhos retorcidos */
 const T=[];for(let k=W/(b==1||b==3?7:5)/F|0;k>0;k--){const X=R()*W,Y=R()<.5?H*R()*.14:H*(1-R()*.14),r=(b==2?4:3)*F+R()*4*F;if(X>42*F&&X<W-42*F&&Math.abs(Y-riv(X))>13*F&&!mark.some(m=>Math.abs(m[0]-X)<34*F&&Math.abs(m[1]-Y)<21*F))T.push([X|0,Y|0,r])}T.sort((p,q)=>p[1]-q[1]);
 const TC=P.tree.map(h=>pk(h)),TD=P.tree.map(h=>pk(h,.72));
 for(const[X,Y,r]of T){
  if(b==1||b==3){for(const[e,s,a]of[[2.4*F,INK,.4],[0,b==1?'#0d0a0a':'#0d060a',1]])for(let k=0;k<7;k++){const an=k*.9+hs(X,k)*.8,l=r*(1.1+hs(k,Y)*.7),i=X+Math.cos(an)*l*.6,j=Y+Math.sin(an)*l*.6;line(X+e,Y+e,i+e,j+e,Math.max(1,1.4*F),s,a);line(i+e,j+e,X+Math.cos(an+.5)*l+e,Y+Math.sin(an+.5)*l+e,1,s,a);line(i+e,j+e,X+Math.cos(an-.5)*l+e,Y+Math.sin(an-.5)*l+e,1,s,a)}disc(X,Y,1.7*F,P.tree,0);if(b==3&&hs(X,Y)>.4)for(let k=0;k<8;k++)px(X+(hs(k,X)-.5)*r*2,Y+(hs(k,Y)-.5)*r*2,pk('#7d2226'))}
  else if(b==2){shade(X+r*.8,Y+r*.8,r);const n=Math.ceil(r)+1;for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const d=Math.sqrt(i*i+j*j)/r;if(d>1.3)continue;const a=Math.atan2(j,i),z=.78+.24*Math.cos(a*7+X);if(d<z+1.2/r&&d>=z)px(X+i,Y+j,INK);else if(d<z){const l=(-i-j)/r,ti=(d*3.2+Math.cos(a*7+X)*.3)%1;px(X+i,Y+j,(l<-.2&&ti<.42?TD:TC)[ti<.42&&l>-.7||d<.16?2:l>0?1:0])}}}
  else{shade(X+r*.8,Y+r*.8,r);disc(X,Y,r+1,[INK],.2);disc(X,Y,r,P.tree,.3);if(r>5*F)disc(X-r*.25,Y-r*.25,r*.45,[P.tree[1],P.tree[2],'#54632f'],.4)}}
 x.putImageData(im,0,0);if(metas.size>8)metas.clear();metas.set(W+'.'+H+'.'+wave,{fires,vY,edge});return c}

/* ambiente por cima de tudo: nuvens, fumaça, neve ou brasas; poucos pixels e nenhuma alocação por quadro */
let cloud=null;function clouds(){cloud=mk(240,130);const x=cloud.getContext('2d'),im=x.createImageData(240,130),D=new Uint32Array(im.data.buffer);for(let j=0;j<130;j++)for(let i=0;i<240;i++){let m=0;for(const[X,Y,r]of[[70,62,46],[120,52,50],[168,70,44],[104,86,36]])m=Math.max(m,1-Math.hypot((i-X)/r/1.25,(j-Y)/r*1.15));if(m*3.2>(B4[(j>>1&3)*4+(i>>1&3)]+.5)/16)D[j*240+i]=(38<<24|10<<16|6<<8|6)>>>0}x.putImageData(im,0,0)}
const fr=(n,k)=>{const s=Math.sin(n*k)*43758.5;return s-Math.floor(s)};
function front(x,W,H,t,wave,still,F){if(still)return;const b=biome(wave),me=metas.get(W+'.'+H+'.'+wave),px=(c,i,j,w,h)=>{x.fillStyle=c;x.fillRect(i|0,j|0,w,h)};
 if(b!=2){if(!cloud)clouds();for(let i=0;i<2;i++)x.drawImage(cloud,((t*(7+i*3)+i*W*.55+wave*90)%(W+300)-270)|0,(H*(i?.5:.02)+wave%5*14)|0,Math.round(270*F),Math.round(146*F))}
 if(me){for(let k=0;k<2;k++){const[X,Y]=me.fires[k],e=Math.floor(t*9+k*3)%3;px('#f0a040',X-1,Y-1-(e==1),3,2+(e==1));px('#ffe09a',X-(e==2),Y-(e>0),1,2);for(let i=0;i<5;i++){const a=(t*.35+i/5+k*.1)%1;px(a<.5?'rgba(150,140,130,.4)':'rgba(150,140,130,.2)',X+Math.sin(a*5+i)*3*F+a*14*F,Y-4-a*22*F,a>.4?3:2,a>.4?3:2)}}
  if(me.edge<2&&b!=2)for(let i=0;i<10;i++){const X=(fr(i,3)*W+(b==1?0:t*9))%W|0,o=Math.sin(t*1.7+i*2);if(o>0)px(b==0?'#7fa3a6':b==1?'#f3a13c':'#c24238',X,me.vY[X]+(fr(i,5)-.5)*7*F,b==1?2:4,1)}}
 if(b==0)for(let i=0;i<16;i++){const a=(t*(9+fr(i,3)*9)+fr(i,7)*W)%W,c=(t*(3+fr(i,5)*5)+fr(i,11)*H+Math.sin(t*2+i)*4)%H;px(i%3?'#8a7f4a':'#b09a55',a,c,1+(i%4==0),1)}
 if(b==1)for(let i=0;i<34;i++){const em=i<11,a=(t*(5+fr(i,3)*9)+fr(i,7)*W+Math.sin(t+i)*5)%W,c=em?H-(t*(9+fr(i,5)*11)+fr(i,11)*H)%H:(t*(4+fr(i,5)*6)+fr(i,11)*H)%H;px(em?Math.sin(t*5+i)>0?'#f0a040':'#a83f18':'#6f6863',a,c,1,1)}
 if(b==2){const g=Math.sin(t*.3)*8;for(let i=0;i<90;i++){const n=i%3==0,v=n?26:14,a=((t*(v+fr(i,3)*8)+fr(i,7)*W+Math.sin(t*1.3+i)*(4+g*.3))%W+W)%W,c=(t*(v*.9+fr(i,5)*9)+fr(i,11)*H)%H;px(n?'#eef3f5':'#c2ced4',a,c,n?2:1,n?2:1)}}
 if(b==3)for(let i=0;i<22;i++){const a=(fr(i,7)*W+Math.sin(t*.6+i*1.7)*16+t*3)%W,c=H-(t*(5+fr(i,5)*8)+fr(i,11)*H)%H;px(Math.sin(t*3+i*2)>.2?'#c8453a':'#5e161b',a,c,1,1)}
 if(b!=2)for(let i=0;i<3;i++){const X=(t*(17+i*4)+i*W*.4)%(W+60)-30|0,Y=(H*(.25+i*.22)+Math.sin(t*.4+i*2)*18)|0,w=Math.floor(t*5+i)%3-1?4:2;px('#0005',X-w+9,Y+13,w*2+1,1);px('#0d090a',X-1,Y,4,1);px('#0d090a',X,Y-w,1,w*2+1);px('#0d090a',X-1,Y-w+1,1,w*2-1)}}
window.Top={unit,back,front,biome};
})();
