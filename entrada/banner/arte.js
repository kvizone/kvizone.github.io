// Purr Ball: os desenhos (gatos, ratos, cachorro, caixas). Tudo em canvas. Usa gata.js para a gata preta.
(function () {
"use strict";
const K="#171614",CR="#fff6e6",AM="#ffb11f",AZ="#0134a7",RO="#f8135b",VD="#53d37e",VD2="#6fdf94",TR="#2c9e58",VM="#ff472f";
let c; // onde está desenhando
const TAU=Math.PI*2;
const H=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return (v-Math.floor(v))*2-1};
function rug(pts,amp,s){const o=[];pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(d/9));for(let k=0;k<n;k++){const t=k/n;o.push([p[0]+(q[0]-p[0])*t+H(o.length,s)*amp,p[1]+(q[1]-p[1])*t+H(o.length,s+9)*amp])}});return o}
function P(pts,f,w=0,st=K){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.lineJoin="round";if(w){c.lineWidth=w*2;c.strokeStyle=st;c.stroke()}if(f){c.fillStyle=f;c.fill()}}
const oval=(x,y,a,b,n=40)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*TAU)*a,y+Math.sin(i/n*TAU)*b]);
function L(pts,w,cor){c.beginPath();c.moveTo(...pts[0]);if(pts.length==3)c.quadraticCurveTo(...pts[1],...pts[2]);else pts.slice(1).forEach(p=>c.lineTo(...p));c.lineWidth=w;c.strokeStyle=cor;c.lineCap="round";c.lineJoin="round";c.stroke()}
function E(x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fillStyle=f;c.fill()}
function rr(x,y,w,h,r,f,st,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw;c.stroke()}}
const RA={
 laranja:{b:"#f39a43",d:"#c9661b",o:"#e8a21a",cl:"#ffe6c4"},
 cinza:{b:"#a59c91",d:"#51483f",o:"#8fbf4a",cl:"#efe7da"},
 preto:{b:"#34302d",d:"#34302d",o:"#f4c22b",cl:"#4b4641"},
 branco:{b:"#ffffff",d:"#cfc8be",o:"#58aee8",cl:"#ffffff"},
 siames:{b:"#fbeed8",d:"#5f4032",o:"#3f94dc",cl:"#fffaf0"},
 pelado:{b:"#efb9a8",d:"#cc8572",o:"#6cc3c0",cl:"#f8d5c8"},
 tricolor:{b:"#ffffff",d:"#cfc8be",o:"#8fbf4a",cl:"#ffffff"}};
const LJ="#ee8c35",PT="#38322e";

const suave=(pts,n=10)=>{const o=[],m=pts.length;for(let i=0;i<m;i++){const[a,b,d,e]=[pts[(i+m-1)%m],pts[i],pts[(i+1)%m],pts[(i+2)%m]];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(j=>.5*(2*b[j]+(d[j]-a[j])*t+(2*a[j]-5*b[j]+4*d[j]-e[j])*t*t+(3*b[j]-a[j]-3*d[j]+e[j])*t*t*t)))}}return o};
function clipP(p){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.clip()}
function tri(a,b,d,r,f,w){c.beginPath();c.moveTo((a[0]+d[0])/2,(a[1]+d[1])/2);c.arcTo(...a,...b,2);c.lineTo(...a);c.arcTo(...b,...d,r);c.lineTo(...d);c.closePath();c.lineJoin="round";if(w){c.lineWidth=w*2;c.strokeStyle=K;c.stroke()}c.fillStyle=f;c.fill()}
// rosto de filhote, raio 100
function risco(l,w,cor){for(const p of l)L(p,w,cor)}
function cabeca(n,m,out=9){const R=RA[n],si=n=="siames",pr=n=="preto",tg=n=="laranja"||n=="cinza",tc=n=="tricolor",sp=n=="pelado";
 const or=sp?[[-96,4],[-128,-122],[-16,-68]]:[[-94,-6],[-92,-122],[-14,-72]],es=or.map(([x,y])=>[-x,y]);
 const cr=suave([[0,-78],[-62,-66],[-101,-8],[-96,42],[-52,78],[0,84],[52,78],[96,42],[101,-8],[62,-66]]);
 for(const o of[or,es])tri(...o,20,K,out);P(cr,K,out);
 for(const o of[or,es]){tri(...o,20,si?R.d:tc?(o==or?LJ:PT):R.b);const g=[(o[0][0]+o[1][0]+o[2][0])/3,(o[0][1]+o[1][1]+o[2][1])/3+4];tri(...o.map(p=>[g[0]+(p[0]-g[0])*.52,g[1]+(p[1]-g[1])*.52]),10,si?"#94695a":pr?"#a8686c":"#f7a8ab")}
 P(cr,R.b);c.save();clipP(cr);
 if(tg){E(0,54,50,34,R.cl);L([[0,-90],[0,-46]],11,R.d);risco([[[-46,-80],[-32,-62],[-26,-40]],[[46,-80],[32,-62],[26,-40]]],11,R.d);for(const q of[-1,1]){L([[q*108,-8],[q*82,-2]],10,R.d);L([[q*108,20],[q*86,20]],10,R.d);L([[q*106,46],[q*84,40]],10,R.d)}}
 if(si)E(0,42,46,42,R.d);
 if(sp){E(0,52,44,30,R.cl);for(const y of[-54,-39,-24])L([[-26+(y+54)*.3,y],[0,y-9],[26-(y+54)*.3,y]],6,R.d);for(const q of[-1,1])L([[q*84,-26],[q*72,-16],[q*70,-2]],5,R.d)}
 if(tc){P(suave([[-110,-100],[-20,-100],[-14,-52],[-46,-24],[-84,-10],[-112,4]]),LJ);P(suave([[110,-100],[14,-100],[10,-58],[40,-22],[82,-8],[112,10]]),PT)}
 c.restore();
 const ex=48,ey=12,cor=pr?"#fff3d6":K;
 for(const q of[-1,1]){E(q*72,42,16,10,pr?"rgba(255,140,150,.38)":"rgba(255,120,140,.5)");const x=q*ex;
  if(m=="dorme"){L([[x-20,ey-2],[x,ey+20],[x+20,ey-2]],10,cor);continue}
  if(m=="feliz"){L([[x-20,ey+8],[x,ey-20],[x+20,ey+8]],10,cor);continue}
  if(m=="miau"){L([[x+q*16,ey-14],[x-q*14,ey+1],[x+q*16,ey+14]],10,cor);continue}
  const g=m=="susto"?1.14:1;E(x,ey,27*g,30*g,K);E(x,ey,23*g,26*g,R.o);E(x,ey,15*g,21*g,K);E(x-7,ey-10,8,9,"#fff");E(x+7,ey+10,4,4.5,"#fff")}
 const t=si||pr?"#fff3e2":K;tri([-9,28],[0,40],[9,28],4,si?"#e39aa0":"#f0788a");
 if(m=="miau"){E(0,60,19,19,t);E(0,60,14,14,"#a3083a");E(0,67,10,7,"#ff7f9c")}
 else if(m=="susto")E(0,57,8,9,t);
 else if(m=="feliz"){c.beginPath();c.moveTo(-18,46);c.quadraticCurveTo(0,84,18,46);c.closePath();c.fillStyle="#a3083a";c.fill();c.strokeStyle=t;c.lineWidth=6;c.lineJoin="round";c.stroke()}
 else{L([[-15,45],[-8,55],[0,43]],6,t);L([[0,43],[8,55],[15,45]],6,t)}
 if(out<12&&!sp)for(const q of[-1,1]){L([[q*88,30],[q*120,24]],4.5,K);L([[q*86,44],[q*117,48]],4.5,K)}
}
function gt(n,x,y,r,m="n",rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);cabeca(n,m);c.restore()}
// filhote enrolado feito um pãozinho, raio 100
function bolinha(n,x,y,r,m="dorme",rot=0){const R=RA[n],si=n=="siames",pr=n=="preto",tg=n=="laranja"||n=="cinza",tc=n=="tricolor",br=n=="branco",sp=n=="pelado";
 const linha=pr?"#6e665e":si?"#cfae7a":R.d,cauda=si?R.d:tc?PT:R.b,pata=si?R.d:tg?R.cl:R.b;
 c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);
 const co=oval(0,0,99,94,80);P(co,K,8);P(co,R.b);c.save();clipP(co);
 if(tg)for(const[a,l]of[[-2.35,30],[-1.95,36],[-1.55,40],[-1.15,40],[-.75,36]])L([[Math.cos(a)*108,Math.sin(a)*103],[Math.cos(a)*(108-l),Math.sin(a)*(103-l)]],13,R.d);
 if(sp){E(0,-84,60,16,R.cl);for(const k of[0,1,2,3])L([[-28+k*25,-82+k*k*3],[-14+k*25,-70+k*k*4],[-10+k*23,-52+k*k*5]],6,R.d)}
 if(si)E(0,-80,74,26,"#fffaf0");if(pr)E(4,-82,60,14,"#514b45");if(br)P(suave([[104,-70],[86,-30],[96,30],[60,60],[110,100],[130,0]]),"#ece6dd");
 if(tc){P(suave([[-90,-110],[-20,-110],[10,-74],[-14,-44],[-60,-40],[-100,-60]]),LJ);P(suave([[34,-104],[104,-80],[110,-26],[72,-30],[44,-52]]),PT)}
 c.restore();
 c.beginPath();c.moveTo(30,46);c.bezierCurveTo(14,-8,48,-38,88,-22);c.lineWidth=8;c.lineCap="round";c.strokeStyle=linha;c.stroke();
 const arco=(w,cor,a0,a1,cap="round")=>{c.beginPath();c.ellipse(0,0,84,79,0,a0,a1);c.lineWidth=w;c.lineCap=cap;c.strokeStyle=cor;c.stroke()};
 const f=2.62;c.save();clipP(oval(0,0,107,102,80));arco(48,K,.3,f);arco(31,cauda,.3,f);
 if(tg){for(const a of[.45,.8,1.15,1.5])arco(31,R.d,a,a+.14,"butt");arco(31,R.d,f-.32,f)}
 if(tc)arco(31,LJ,1.25,f);
 c.restore();
 c.save();c.translate(-27,3);c.rotate(-.12);c.scale(.6,.6);cabeca(n,m,12.5);c.restore();
 for(const px of[2,28]){E(px,54,18,14,K);E(px,54,12,8.5,pata)}
 c.restore()}
function membro(pts,w,cor){L(pts,w+18,K);L(pts,w,cor)}
function corpinho(n,barriga){const R=RA[n],b=suave([[0,40],[-44,56],[-56,120],[-40,172],[0,182],[40,172],[56,120],[44,56]]);P(b,K,9);P(b,R.b);c.save();clipP(b);
 if(n=="tricolor"){E(-46,84,34,30,LJ);E(46,140,30,32,PT)}if(barriga)E(0,128,31,44,R.cl);if(n=="pelado")for(const y of[92,104])L([[-18,y],[0,y+7],[18,y]],5,R.d);if(n=="laranja"||n=="cinza")for(const y of[96,126,154])for(const q of[-1,1])L([[q*62,y],[q*42,y]],10,R.d);c.restore()}
const pt=n=>n=="siames"?RA[n].d:RA[n].b,rab=n=>n=="tricolor"?PT:n=="laranja"||n=="cinza"?RA[n].d:pt(n);
function voa(n,x,y,r,ang,m="miau"){const p=pt(n);c.save();c.translate(x,y);c.rotate(ang+Math.PI/2);c.scale(r/100,r/100);
 membro([[8,170],[70,216],[34,276]],20,rab(n));membro([[-30,160],[-62,212]],30,p);membro([[30,160],[52,214]],30,p);corpinho(n,1);
 membro([[-44,80],[-122,18]],30,p);membro([[44,80],[122,18]],30,p);cabeca(n,m);c.restore()}
function pend(n,x,y,r,m="n"){const p=pt(n);c.save();c.translate(x,y);c.scale(r/100,r/100);
 membro([[30,160],[100,176],[92,112]],20,rab(n));corpinho(n,1);membro([[-24,170],[-28,194]],30,p);membro([[24,170],[28,194]],30,p);
 membro([[-36,92],[-50,122]],26,p);membro([[36,92],[50,122]],26,p);cabeca(n,m);c.restore()}
function estrela(x,y,r,f=CR){c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.3:r;c.lineTo(x+Math.sin(a)*q,y-Math.cos(a)*q)}c.closePath();c.fillStyle=f;c.fill()}
function raios(x,y,w,h,rx,ry,a,b){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=a;c.fillRect(x,y,w,h);c.fillStyle=b;const R=1200;for(let i=0;i<14;i++){const t=i*Math.PI/7+.1;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx+Math.cos(t)*R,ry+Math.sin(t)*R);c.lineTo(rx+Math.cos(t+Math.PI/14)*R,ry+Math.sin(t+Math.PI/14)*R);c.fill()}c.restore()}
function caixa(x,y,w,h,aba=1,seed=3){ // papelão, x central, y topo
 const f=rug([[x-w/2,y],[x+w/2,y],[x+w/2-w*.04,y+h],[x-w/2+w*.04,y+h]],1,seed);
 if(aba)for(const s of[-1,1]){const a=rug([[x+s*w/2,y+2],[x+s*w*.69,y+h*.2],[x+s*w*.66,y+h*.48],[x+s*w*.48,y+h*.22]],.8,seed+s+3);P(a,"#b9763a",3);P(a,"#b9763a")}
 P(f,"#d9964f",3);P(f,"#d9964f");P([[x-w*.07,y],[x+w*.07,y],[x+w*.07,y+h*.42],[x-w*.07,y+h*.42]],"#f0bd7c")}
// a gata sapeca. g: objeto Gata (gata.js). meio(): o que fica entre o corpo e os braços. corte: some abaixo desta altura (dentro da caixa)
function gata(g,x,y,k,meio,corte){const p=g.vivo||g.p;c.save();if(corte){c.beginPath();c.rect(x-400,y-900,800,corte-y+900);c.clip()}c.translate(x-180*k,y-560*k);c.scale(k,k);g.desenhar(c,false);
 c.save();c.translate(180+p.hx,278+p.hy);c.rotate(p.hr*Math.PI/180);c.translate(-180,-278);P(TOPETE,K);c.restore();c.restore();if(meio)meio();c.save();c.translate(x-180*k,y-560*k);c.scale(k,k);g.desenhar(c,true);c.restore()}
const TOPETE=rug([[140,72],[128,26],[160,50],[172,6],[194,48],[222,20],[222,74]],1.5,7);
// caixinha do veterinário
function vet(x,y,k,dentro){c.save();c.translate(x,y);c.scale(k,k);
 rr(-22,-62,44,26,10,null,K,15);rr(-22,-62,44,26,10,null,AZ,7);
 const b=rug([[-50,-34],[-38,-48],[38,-48],[50,-34],[54,44],[-54,44]],1,2);P(b,RO,4);P(b,RO);P([[-53,12],[53,12],[54,44],[-54,44]],"#c20c47");
 rr(-37,-34,74,66,12,K);
 if(dentro){c.save();c.beginPath();c.roundRect(-37,-34,74,66,12);c.clip();dentro();c.restore()}
 for(const i of[-18,0,18])L([[i,-32],[i,30]],4,"#d9d2c6");L([[-35,-1],[35,-1]],4,"#d9d2c6");rr(-37,-34,74,66,12,null,CR,5);
 c.restore()}
const RT="#c3bbc6",RT2="#938a99",OR="#f59aa8";
function ratoCara(m="n"){const or=q=>{E(q*66,-62,52,52,K);E(q*66,-62,43,43,RT);E(q*66,-60,27,27,OR)};or(-1);or(1);
 const f=suave([[0,-62],[-62,-44],[-84,8],[-52,58],[0,80],[52,58],[84,8],[62,-44]]);P(f,K,10);P(f,RT);E(0,48,36,24,"#ebe6ee");
 for(const q of[-1,1]){const x=q*36;if(m=="feliz")L([[x-16,8],[x,-16],[x+16,8]],9,K);else{E(x,0,17,21,K);E(x-5,-8,6.5,7.5,"#fff");if(m=="mau")L([[x-q*18,-22],[x+q*20,-36]],9,K)}E(q*60,30,13,9,"rgba(255,120,140,.5)");L([[q*62,44],[q*108,38]],4.5,K);L([[q*60,54],[q*104,60]],4.5,K)}
 E(0,30,12,9,"#f0607a");L([[-20,46],[0,60],[20,46]],6,K);rr(-10,54,20,17,4,"#fff",K,5);L([[0,55],[0,70]],4,K)}
function rato(x,y,r,m="mau",rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);const co=oval(0,8,96,88,70);P(co,K,8);P(co,RT);c.save();clipP(co);E(0,96,80,44,RT2);c.restore();
 const rb=(w,cor)=>{c.beginPath();c.moveTo(80,40);c.bezierCurveTo(60,92,-20,92,-62,70);c.lineWidth=w;c.lineCap="round";c.strokeStyle=cor;c.stroke()};rb(27,K);rb(13,OR);
 c.translate(-4,-14);c.scale(.74,.74);ratoCara(m);c.restore()}
function ratoCorre(x,y,r,esp=1,m="n"){c.save();c.translate(x,y);c.scale(esp*r/100,r/100);
 const rb=(w,cor)=>{c.beginPath();c.moveTo(-90,20);c.bezierCurveTo(-170,50,-160,-60,-220,-30);c.lineWidth=w;c.lineCap="round";c.strokeStyle=cor;c.stroke()};rb(26,K);rb(12,OR);
 for(const[a,b]of[[-80,-104],[-46,-28],[20,0],[52,78]])membro([[a,56],[b,92]],15,OR);
 const b=oval(-24,14,88,56,50);P(b,K,9);P(b,RT);c.translate(64,-20);c.scale(.62,.62);ratoCara(m);c.restore()}
function queijo(x,y,r,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);
 const t=[[-96,-6],[62,-78],[96,-10],[96,-4]],f=[[-96,-6],[96,-6],[96,70],[-96,70]];c.lineJoin="round";P([[-96,-6],[62,-78],[96,-14],[96,70],[-96,70]],K,10);P(t,"#ffe07a");P(f,"#ffc02e");
 c.save();clipP(f);E(38,34,24,22,"#e09a10");E(-96,56,34,30,"#e09a10");c.restore();c.restore()}
function novelo(n,x,y,r,rot=0){bolinha(n,x,y,r,"dorme",rot);c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);c.save();clipP(oval(0,0,99,94,80));
 for(const p of[[[-110,-52],[0,-96],[110,-34]],[[-110,-30],[0,-70],[110,-8]],[[-110,66],[10,34],[110,62]],[[-110,88],[10,58],[110,84]],[[44,-110],[96,0],[36,110]],[[66,-110],[122,0],[58,110]]]){L(p,21,K);L(p,12,RO)}c.restore();
 for(const[w,k]of[[21,K],[12,RO]]){c.beginPath();c.moveTo(70,74);c.bezierCurveTo(120,110,130,60,104,52);c.lineWidth=w;c.lineCap="round";c.strokeStyle=k;c.stroke()}c.restore()}
function surpresa(x,y,r,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);
 for(const q of[-1,1]){const a=[[q*84,-62],[q*30,-100],[q*2,-66],[q*4,-58]];P(a,K,9);P(a,"#b9763a")}
 rr(-88,-66,176,154,20,"#d9964f",K,18);rr(-79,-57,158,136,12,"#d9964f");rr(-14,-57,28,42,0,"#f0bd7c");rr(-60,-8,120,58,28,K);
 for(const q of[-1,1]){E(q*26,20,17,17,"#fbe44d");E(q*26,20,6,13,K)}c.restore()}
function relogio(x,y,r,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);
 for(const q of[-1,1]){membro([[q*46,66],[q*66,92]],16,"#0134a7");c.save();c.translate(q*56,-66);c.rotate(q*.7);c.beginPath();c.arc(0,8,36,Math.PI,0);c.closePath();c.fillStyle=AM;c.strokeStyle=K;c.lineWidth=18;c.lineJoin="round";c.stroke();c.fill();c.restore()}
 E(0,8,91,87,K);E(0,8,82,78,VM);E(0,8,60,57,"#fff");L([[0,8],[0,-30]],11,K);L([[0,8],[26,20]],11,K);E(0,8,9,9,K);c.restore()}
// o cachorro vem nas cores laranja (caramelo), preto e branco
const PELO={laranja:["#e0954a","#a85f25","#fbe3c0"],preto:["#4a443f","#2b2724","#e9ddcb"],branco:["#ffffff","#d9d2c8","#ffffff"]};let CB,CE,CC;const pelo=k=>{[CB,CE,CC]=PELO[k]||PELO.laranja};
function caoCara(m="n"){const f=suave([[0,-82],[-60,-70],[-86,-10],[-78,46],[-40,84],[0,90],[40,84],[78,46],[86,-10],[60,-70]]);P(f,K,10);P(f,CB);
 c.save();clipP(f);P(suave([[0,-60],[-14,-10],[-56,26],[-60,100],[60,100],[56,26],[14,-10]]),CC);c.restore();
 for(const q of[-1,1]){const o=suave([[q*40,-80],[q*84,-86],[q*122,-20],[q*112,36],[q*88,30],[q*72,-24]]);P(o,K,9);P(o,CE);
  const x=q*36;if(m=="feliz")L([[x-15,2],[x,-20],[x+15,2]],9,K);else{E(x,-6,15,19,K);E(x-4,-13,6,7,"#fff")}E(q*58,28,12,8,"rgba(255,110,120,.45)")}
 E(0,24,19,14,K);E(-5,19,5,3.5,"#fff");L([[0,36],[0,46]],6,K);
 c.beginPath();c.moveTo(-28,46);c.quadraticCurveTo(0,58,28,46);c.quadraticCurveTo(24,76,0,76);c.quadraticCurveTo(-24,76,-28,46);c.closePath();c.fillStyle="#8f1238";c.fill();c.lineWidth=7;c.strokeStyle=K;c.lineJoin="round";c.stroke();rr(-2,58,22,34,11,"#ff7f93",K,6)}
function cao(k,x,y,r,m="n",rot=0){pelo(k);c.save();c.translate(x,y);c.rotate(rot);c.scale(r/100,r/100);caoCara(m);c.restore()}
function caoCorre(k,x,y,r,esp=1){pelo(k);c.save();c.translate(x,y);c.scale(esp*r/100,r/100);
 membro([[-104,14],[-150,-20],[-138,-66]],24,CB);for(const[a,b]of[[-90,-138],[-60,-84],[40,84],[62,124]])membro([[a,60],[b,108]],27,a==-60||a==40?CE:CB);
 const b=suave([[-116,-4],[-60,-34],[30,-30],[80,6],[66,58],[0,72],[-80,66],[-118,38]]);P(b,K,9);P(b,CB);c.translate(84,-44);c.scale(.8,.8);caoCara("n");c.restore()}
function gatoCorre(n,x,y,r,esp=1,m="susto"){const p=pt(n),R=RA[n];c.save();c.translate(x,y);c.scale(esp*r/100,r/100);
 membro([[-84,16],[-140,-10],[-124,-66]],20,rab(n));for(const[a,b]of[[-72,-112],[-46,-64],[30,66],[48,100]])membro([[a,50],[b,92]],24,p);
 const b=oval(-14,20,84,46,50);P(b,K,9);P(b,R.b);c.save();clipP(b);if(n=="laranja"||n=="cinza")for(const x of[-66,-38,-10])L([[x,-30],[x,14]],12,R.d);c.restore();c.translate(62,-22);c.scale(.68,.68);cabeca(n,m,12.5);c.restore()}

window.Arte={em:(x)=>{c=x},K,CR,AM,AZ,RO,VD,VD2,TR,VM,P,L,E,rr,estrela,raios,caixa,vet,gata,gt,bolinha,novelo,voa,pend,gatoCorre,rato,ratoCorre,queijo,surpresa,relogio,cao,caoCorre};
})();
