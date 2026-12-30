// Tela do mapa: mesa em 3D já renderizada (img/mesa.webp). O mapa desenhado na hora é projetado sobre a folha
// com a mesma câmera da cena e escurecido pela luz das velas (mistura "multiply", recortada por img/mesa-folha.webp).
(function(){
const W=1600,H=1500,TOP=180,MW=1560,MH=990; // cena; TOP = quanto a cena sobe além do quadro original; folha do mapa
// câmera igual à de mesa.cpp ("mapaC")
const E=[0,5.35,3.75],A=[0,0,.56],K=Math.tan(32.5*Math.PI/360),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const F=nrm(sub(A,E)),R=nrm(cross(F,[0,1,0])),U=cross(R,F);
const proj=(u,v)=>{const d=sub([(u-.5)*4.9,.03,v*3.1-1.45],E),z=dot(d,F);return[800+dot(d,R)/z/K*450,450-dot(d,U)/z/K*450+TOP]};
// matriz que leva o retângulo do mapa plano para os quatro cantos da folha na cena
function matrix(){const[a,b,c,d]=[[0,0],[1,0],[1,1],[0,1]].map(p=>proj(...p)),dx1=b[0]-c[0],dx2=d[0]-c[0],dx3=a[0]-b[0]+c[0]-d[0],dy1=b[1]-c[1],dy2=d[1]-c[1],dy3=a[1]-b[1]+c[1]-d[1],q=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/q,h=(dx1*dy3-dx3*dy1)/q;
 return`matrix3d(${[(b[0]-a[0]+g*b[0])/MW,(b[1]-a[1]+g*b[1])/MW,0,g/MW,(d[0]-a[0]+h*d[0])/MH,(d[1]-a[1]+h*d[1])/MH,0,h/MH,0,0,1,0,a[0],a[1],0,1]})`}
// trilha: leve ondulação na folha, já em perspectiva
const curve=(p,q)=>{const L=Math.hypot(q[0]-p[0],(q[1]-p[1])*.63),s=Math.sin(p[0]*97+p[1]*53+q[1]*31)>0?1:-1,am=Math.min(.012,L*.09)*s,nx=-(q[1]-p[1])*.63/L,ny=(q[0]-p[0])/L,o=[];for(let i=0;i<=24;i++){const t=i/24,f=Math.sin(t*Math.PI)*am+Math.sin(t*9.42)*am*.2;o.push([p[0]+(q[0]-p[0])*t+nx*f,p[1]+(q[1]-p[1])*t+ny*f*1.58])}return o},
way=(p,q)=>curve(p,q).map((c,i)=>{const m=proj(...c);return(i?'L':'M')+m[0].toFixed(1)+' '+m[1].toFixed(1)}).join('');
for(const n of['mesa','mesa-folha','peca'])new Image().src='img/'+n+'.webp';
window.Mesa={W,H,MW,MH,proj,matrix,curve,way,sheet:{x:133,y:255,w:1334,h:625}};
})();
