(()=>{'use strict';
const $=s=>document.querySelector(s),el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e};
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const sai=x=>1-Math.pow(1-clamp(x),3.2),ent=x=>Math.pow(clamp(x),2.6);
const url=n=>window.ARQ?window.ARQ[n]:'a/'+n;
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- roteiro ---------- */
const M=.42; // meia duracao de cada troca
const C=[
{k:'classica',n:'Energy Drink',d:4.0,w:{t:1,c:['#1450e0','#0a2fa6','#04103f']},tx:'#fff',p:'#ffc20e',pt:'#04103f'},
{k:'sugarfree',n:'Sugarfree',d:1.8,w:{t:1,c:['#35bfe0','#0f8fb8','#04506f'],e:1},tx:'#fff',p:'#e2001a',pt:'#fff',o:{x:12,y:0,s:1,r:4}},
{k:'zero',n:'Zero',d:1.9,w:{t:3,f:'gelo',c:['#a9d6ee','#5aa6cf','#235f8f'],e:2},tx:'#06294a',p:'#e2001a',pt:'#fff',nf:{x:.5464,y:.4883,h:.909,r:7.9}},
{k:'tropical',n:'Tropical',d:1.95,w:{t:0,c:['#ffd62e','#fdb400','#ee8a00'],e:0},tx:'#3a1a00',p:'#0b3f94',pt:'#fff',o:{x:0,y:0,s:.92,r:-5}},
{k:'melancia',n:'Melancia',d:1.8,w:{t:0,c:['#ff4a4f','#dd0f27','#8d0017'],e:3},tx:'#fff',p:'#0d6b2d',pt:'#fff',o:{x:-14,y:0,s:1.02,r:-9}},
{k:'melao',n:'Melão',d:1.8,w:{t:0,c:['#d6ef86','#93cc3f','#3f8a1c'],e:0},tx:'#123a06',p:'#123a06',pt:'#f4ffd0',o:{x:0,y:2,s:.86,r:5}},
{k:'pessego',n:'Pêssego',d:1.8,w:{t:5,c:['#ff9a4d','#f2603a','#ffb45e'],e:1},tx:'#fff',p:'#8e0f26',pt:'#fff',o:{x:0,y:0,s:1,r:0}},
{k:'cereja',n:'Cereja',d:1.8,w:{t:3,f:'cereja',c:['#0c4a78','#062a4a','#020c18'],e:2,v:.35},tx:'#fff',p:'#0c78b4',pt:'#fff',o:{x:23,y:0,s:1.06,r:8}},
{k:'carnaval',n:'Carnaval',d:1.75,w:{t:2,c:['#ffd21f','#ffd21f','#ffb400'],e:0,v:0},tx:'#1b1033',p:'#e6007e',pt:'#fff',o:{x:0,y:-1,s:.94,r:-4}},
{k:'carnavalsf',n:'Carnaval Sugarfree',d:1.35,w:{t:2,c:['#fff3c4','#fff3c4','#ffe27a'],e:0,v:.66},tx:'#1b1033',p:'#0a4fb0',pt:'#fff',o:{x:0,y:-1,s:.94,r:6}},
{k:'white',n:'White',d:1.8,w:{t:0,c:['#ffffff','#eef0f2','#c9ced5'],e:0},tx:'#4a0a1c',p:'#a80d34',pt:'#fff',o:{x:0,y:0,s:.98,r:-6}},
{k:'maca',n:'Maçã',d:1.8,w:{t:4,c:['#a80c1b','#e2461c','#ffc02c'],e:3},tx:'#fff',p:'#fff6d8',pt:'#8e0f1a',o:{x:-15,y:0,s:1.02,r:7}},
{k:'nectarina',n:'Nectarina',d:1.8,w:{t:3,f:'nectarina',c:['#ff8a3c','#e8471f','#a01d10'],e:0,v:.6},tx:'#fff',p:'#bb1068',pt:'#fff',o:{x:20,y:0,s:1.04,r:-7}},
{k:'ice',n:'Ice',d:1.8,w:{t:3,f:'gelorach',c:['#8fcfe8','#3f8fb8','#0f4668'],e:2,v:.35},tx:'#fff',p:'#0f3c8a',pt:'#fff',o:{x:0,y:-5,s:.94,r:4}},
{k:'amora',n:'Amora',d:1.8,w:{t:0,c:['#ff7fa8','#ea3f7a','#a3124a'],e:1},tx:'#fff',p:'#5a0b35',pt:'#fff',o:{x:0,y:0,s:.98,r:-5}},
{k:'pomelo',n:'Pomelo',d:1.8,w:{t:0,c:['#d9c9f5','#b099e0','#6a4bb0'],e:3},tx:'#2a0f52',p:'#4a1d80',pt:'#fff',o:{x:0,y:0,s:.9,r:6}},
{k:'classica',n:'Todas',fim:1,d:1.7,w:{t:3,f:'grupo',c:['#101218','#08090d','#030406'],e:0},tx:'#fff',nf:{x:.5,y:.5326,h:.4975,r:0}}];
let U=0;for(const c of C){c.s=U;U+=c.d}
const FIM=U-.55,N=C.length;
const tras=$('#tras'),frente=$('#frente'),palco=$('#palco'),filme=$('#filme'),lata=$('#lata');
C.forEach(c=>{c.a=el('div','m',tras);c.b=el('div','m',frente);for(const x of[c.a,c.b]){x.style.color=c.tx;x.style.setProperty('--p',c.p);x.style.setProperty('--pt',c.pt)}c.fx=[]});
/* ---------- medidas ---------- */
let vw=1,vh=1,cel=false,H0=1,W0=1,DPR=1;
/* ---------- pecas ---------- */
const imgs=[];
const fruta=(p,n)=>{const i=el('img','f',p);i.alt='';i.decoding='async';i.src=url('f_'+n+'.webp');imgs.push(i);return i};
const poe=(e,x,y,s,r,o)=>{const k=cel?.62:1;e.style.transform=`translate3d(${(x*vw/100*(cel?1.15:1)).toFixed(1)}px,${(y*vh/100-(cel?6*vh/100:0)).toFixed(1)}px,0) translate(-50%,-50%) rotate(${r.toFixed(2)}deg) scale(${(s*k).toFixed(4)})`;if(o!==undefined)e.style.opacity=o};
const desl=s=>rm?0:s*.5+2.1*s*s*s;
// frutas soltas: [img,x,y,tam vh,rot,z,vx,vy,giro]
function soltas(c,L){for(const[n,x,y,t,r,z,vx,vy,g]of L){const e=fruta(z<0?c.a:c.b,n);e.style.height=t+'vh';if(Math.abs(z)>1.4)e.style.filter=`blur(${(Math.abs(z)-1)*.5}vh)`;c.fx.push(s=>{const q=desl(s),m=cel&&z>0&&y>27,X=m?(x<0?-43:43):x,Y=m?y*.5:y;poe(e,X+vx*q,Y+vy*q,m?.9:1,r+g*q*40)})}}
function orbita(c,L,o={}){const n=L.length;L.forEach(([im,t],i)=>{const A=fruta(c.a,im),B=fruta(c.b,im);A.style.height=B.style.height=t+'vh';c.fx.push((s,t0)=>{const e=rm?1:sai((t0+.24)/.8),x=rm?0:ent((t0-(c.d-.5))/.8),R=mix(2.6,1,e)*(1+x*2),a=i/n*6.2832+(rm?.6:s*2.1)+(o.a||0),d=Math.sin(a),X=Math.cos(a)*(o.rx||31)*R*(cel?1.05:1),Y=d*(o.ry||11)*R+(o.y||0)+Math.cos(a)*(o.inc||-7),S=.74+.34*d;const f=d>0;A.style.visibility=f?'hidden':'visible';B.style.visibility=f?'visible':'hidden';poe(f?B:A,X,Y,S,s*70*(i%2?1:-1)+i*47)})})}
function anel(c,txt,o={}){const L=[...txt],n=L.length,mk=p=>{const r=el('div','anel',p);r.setAttribute('aria-hidden','true');return L.map(h=>{const b=el('b','',r);b.textContent=h===' '?'\u00a0':h;return b})},A=mk(c.a),B=mk(c.b);let ag=null;const med=()=>{const g=document.createElement('canvas').getContext('2d');g.font='900 100px Ar';const w=L.map(h=>g.measureText(h).width+(h===' '?14:9)),T=w.reduce((a,b)=>a+b);let k=0;ag=w.map(x=>{const r=(k+x/2)/T*6.2832;k+=x;return r})};c.fx.push((s,t)=>{const e=rm?1:sai((t+.2)/.75),x=rm?0:ent((t-(c.d-.45))/.7),R=(cel?30:39)*(1+(1-e)*1.4+x*1.6)*vh/100*(cel?.72:1);if(!ag)med();L.forEach((_,i)=>{const a=ag[i]+2.2+(rm?0:s*-1.9),z=Math.cos(a),X=Math.sin(a)*R,k=.72+.28*z,Y=(o.y||0)*vh/100+z*R*.2+Math.sin(a)*R*(o.inc||-.13)-(cel?.06*vh:0),T=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) rotate(${(Math.atan(clamp((o.inc||-.13)-.2*Math.tan(a),-.5,.5))*57*Math.abs(z)).toFixed(2)}deg) scale(${(k*z).toFixed(3)},${k.toFixed(3)})`,f=z>0;A[i].style.opacity=f?0:.82;B[i].style.opacity=f?1:0;(f?B:A)[i].style.transform=T})})}
const palavras=[];
function palavra(c,txt,o={}){const p=el('div','pal'+(o.fio?' fio':''),o.frente?c.b:c.a);p.setAttribute('aria-hidden','true');if(o.cor)p.style.color=o.cor;const L=[...txt].map((h,i)=>{const s=el('span','',p);s.textContent=h;if(o.cores)s.style.color=o.cores[i%o.cores.length];if(o.foto){s.style.cssText+=`background:url(${url('p_'+o.foto+'.webp')}) ${i/(txt.length-1)*100}% 40%/auto 210%;-webkit-background-clip:text;background-clip:text;color:transparent;padding:.3em .02em .2em;margin:-.3em -.02em -.2em`}return s});palavras.push({p,o,w:0});c.fx.push((s,t)=>{L.forEach((l,i)=>{const e=rm?1:sai((t+.12-i*.03)/.6),x=rm?0:ent((t-(c.d-.52)-i*.02)/.58);l.style.transform=`translate3d(0,${((1-e)*128-x*128).toFixed(2)}%,0)`})})}
function filas(c,L,o={}){const f=el('div','filas',c.a);f.setAttribute('aria-hidden','true');L.forEach((t,i)=>{const d=el('div',o.fio&&i%2?'fio':'',f);d.textContent=(t+' ').repeat(5);if(o.cores)d.style.color=o.cores[i%o.cores.length];else d.style.opacity=[.16,1,.2,.13,.13][i];const v=i%2?1:-1;c.fx.push((s,t0)=>{if(!i)f.style.opacity=rm?1:1-sm(t0,c.d-.4,c.d);const e=rm?1:sai((t0+.2-i*.04)/.75),x=rm?0:ent((t0-(c.d-.86)-i*.03)/.62);d.style.transform=`translate3d(${(-60+v*(rm?0:s)*26+v*(1-e)*150-v*x*170).toFixed(2)}vw,0,0)`})})}
function texto(c,pos,h,p,o={}){const t=el('div','txt '+pos,c.b),H=el(o.h1?'h1':'h2','',t);H.textContent=h;const P=el('p','',t);P.textContent=p;if(o.ed){const s=el('span','ed',t);s.textContent=o.ed}const a=o.de??.3,b=o.ate??c.d-.5;c.fx.push((s,t0)=>{const e=o.h1?1:sai((t0-a+.22)/.45),x=ent((t0-b)/.32),c0=pos.includes('c')&&!cel?'-50%':'0px';t.style.opacity=clamp(e*1.2-x);t.style.transform=rm?`translateY(${c0})`:`translate3d(0,calc(${c0} + ${((1-e)*9-x*9).toFixed(2)}vh),0)`;t.style.visibility=e<=0||x>=1?'hidden':'visible'})}
function veu(c,cor,a,b,k=''){const v=el('div','veu '+k,c.b);v.style.setProperty('--v',cor);c.b.prepend(v);c.fx.push((s,t)=>{v.style.opacity=sm(t,a,a+.3)*(1-sm(t,b-.3,b))})}
function agua(c,n,o){const i=el('img','f',o.frente?c.b:c.a);i.alt='';i.src=url('w_'+n+'.webp');i.style.width=o.w+'vh';imgs.push(i);c.fx.push((s,t)=>{const e=rm?1:sm(t,o.de,o.de+.7),x=sm(t,o.ate-.45,o.ate);poe(i,o.x,o.y,mix(.35,1,e)+x*.5+(rm?0:s*.06),(o.r||0)+s*6,(e*(1-x)*(o.op||1)).toFixed(3))})}
/* ---------- cenas ---------- */
const S=k=>C.find(c=>c.k===k);
{let c=S('classica');palavra(c,'aaasas',{cor:'#fff',y:4});c.fx.pop();const L=[...c.a.querySelectorAll('span')];let ini=0;c.ini=v=>{ini=v};c.fx.push((s,t)=>L.forEach((l,i)=>{const e=rm?1:sai(ini*1.6-i*.1),x=rm?+(t>.5):ent((t-.16-i*.035)/.55);l.style.transform=`translate3d(0,${((1-e)*128-x*128).toFixed(2)}%,0)`}));
texto(c,'e t','Red Bull te dá','',{h1:1,ate:.2});texto(c,'e b','Dezesseis latas, uma atrás da outra','Role para começar pela que deu origem a todas.',{h1:1,ate:.28});c.b.querySelector('h1').setAttribute('aria-label','Red Bull te dá aaasas');{const h=c.b.querySelectorAll('h1')[1],n=document.createElement('p');n.className='sub';n.textContent=h.textContent;h.replaceWith(n)}
agua(c,'a',{x:14,y:0,w:190,de:.55,ate:3.3,op:.9});
veu(c,'#04103f',.55,3.5);[['80','mg','de cafeína em cada lata de 250 ml, quase o mesmo que uma xícara de café.',.85,1.5],['1000','mg','de taurina, um aminoácido que o corpo também produz.',1.5,2.15],['27','g','de açúcares na versão original.',2.15,2.75],['B3 B5 B6 B12','','Vitaminas que ajudam a reduzir o cansaço e a fadiga.',2.75,3.4]].forEach(([n,m,p,a,b])=>{const d=el('div','num',c.b),g=el('strong','',d);g.textContent=n;if(m)el('small','',g).textContent=m;else{g.style.fontSize='min(6.6vw,14vh)'}el('p','',d).textContent=p;c.fx.push((s,t)=>{const e=sai((t-a)/.3),x=ent((t-b+.2)/.3);d.style.opacity=clamp(e*1.3-x*1.2);d.style.visibility=t<a||t>b+.12?'hidden':'visible';d.style.transform=`translate3d(0,calc(${cel?'0px':'-50%'} + ${(rm?0:(1-e)*22-x*22).toFixed(2)}vh),0)`})});

c=S('sugarfree');filas(c,['sem açúcar','só aaasas','sem açúcar','só aaasas','sem açúcar']);texto(c,'e b','As mesmas aaasas, sem açúcares','O sabor clássico, na lata azul-turquesa e prata.',{ed:'Red Bull Sugarfree'});

c=S('zero');veu(c,'#0b2f52',.2,1.5);c.b.classList.add('zero');texto(c,'e a','Zero açúcar, 100% aaasas','Outra receita sem açúcar, na lata azul-clara fosca. Vai direto do gelo para a mão.',{ed:'Red Bull Zero',de:.4});

c=S('tropical');anel(c,'FRUTAS TROPICAIS • FRUTAS TROPICAIS • ',{y:-9});orbita(c,[['abacaxi',30],['maracuja',26],['citrus0',22],['maracuja',20],['citrusb0',19]],{rx:34,ry:12,inc:11,a:.94,y:-2});texto(c,'e b','Amarela por fora, verão por dentro','Sabor de frutas tropicais.',{ed:'Tropical Edition'});

c=S('melancia');palavra(c,'Melancia',{cor:'#ffd9d6'});soltas(c,[['melancia0',-38,-24,46,-24,-1,10,-70,.5],['melancia3',-24,30,10,20,-1,-10,-95,1.4],['melanciab1',6,-40,30,12,-1.2,-6,-80,-.6],['melancia5',8,-34,9,0,-1,0,-110,1.2],['melanciab1',43,35,56,-30,1,8,-130,.6],['melancia0',4,40,34,70,1,-6,-150,-.9],['melancia3',14,6,13,10,1,4,-160,1.6],['melancia5',-37,34,12,40,1,0,-170,-1.4],['melancia0',-46,44,74,150,2.6,-10,-190,.4]]);texto(c,'d a','Daquelas que escorrem pelo braço','Sabor de melancia madura.',{ed:'Melancia Edition'});

c=S('melao');{const d=fruta(c.a,'melao');d.style.height='112vh';c.fx.push((s,t)=>{const e=rm?1:sai((t+.35)/.85),x=rm?0:ent((t-(c0.d-.45))/.8);poe(d,0,(1-e)*90-x*120,mix(.4,1,e)*(cel?1.05:1),s*46)});const c0=c}orbita(c,[['maracuja',27],['cantalupo0',21],['maracuja',19],['cantalupo0',25]],{rx:34,ry:16,inc:9,a:.8});texto(c,'e b','O maracujá puxa, o melão devolve','Azedinho primeiro, doce logo depois.',{ed:'Melão Edition'});

c=S('pessego');{const a=fruta(c.a,'pessego'),b=fruta(c.a,'morango0');a.style.height='76vh';b.style.height='104vh';const k=c;k.fx.push((s,t)=>{const e=rm?1:sai((t+.38)/.8),x=rm?0:ent((t-(k.d-.45))/.85);poe(a,-26-(1-e)*75-x*85,-17,1,-4+s*10);poe(b,28+(1-e)*75+x*85,2,1,14-s*10)})}soltas(c,[['morango1',-13,33,24,-40,1,-8,-120,1],['morango1',37,40,40,30,2.2,4,-170,-.6]]);texto(c,'e b','Morango de um lado, pêssego do outro','E a lata no meio, resolvendo a disputa.',{ed:'Pêssego Edition'});

c=S('cereja');palavra(c,'Cereja',{cor:'#ffc9d5'});soltas(c,[['mirtilo1',4,-30,15,0,1,0,-120,1],['cerejab',40,34,56,14,1.9,10,-150,-.3],['mirtilo2',10,37,19,40,1.2,0,-160,-1],['amorab',45,-30,20,30,-1,0,-80,.8]]);texto(c,'e b','Cereja com frutas silvestres','Escura na fruta, azul-mar na lata.',{ed:'Cereja Edition'});

const fest=['#e4002b','#00843d','#0a4fb0','#e6007e','#7a2a90','#e4002b','#0a4fb0','#00843d'];
c=S('carnaval');palavra(c,'Carnaval',{cor:'#34106b'});soltas(c,[['citrus0',-36,-28,34,0,-1,-30,-60,2],['citrusb0',34,-30,30,20,-1,30,-60,-2],['citrus1',12,41,20,50,1,10,-120,-2],['toranja0',30,31,42,10,1,40,-120,1.6],['citrus0',46,2,20,10,1,60,-20,2],['citrus1',-53,4,40,10,2.4,-70,-50,1]]);texto(c,'e b','A folia em lata','Frutas cítricas com um toque de pomelo e casca de limão. Edição limitada para o Carnaval.',{ed:'Carnaval Edition'});

c=S('carnavalsf');palavra(c,'Folia zero',{cores:fest});soltas(c,[['citrus1',-33,-30,26,0,-1,-20,60,-2],['toranja0',35,-26,34,20,-1,20,70,2],['citrusb0',13,41,20,50,1,8,120,2],['citrus0',32,35,36,10,1,30,130,-1.6]]);texto(c,'e b','O mesmo bloco, sem açúcares','Frutas cítricas, também em versão Sugarfree.',{ed:'Carnaval Edition Sugarfree',ate:1.02});

c=S('white');palavra(c,'White',{cor:'#c1123f'});soltas(c,[['orquidea',-31,-12,62,-14,-1,-26,-40,.3],['cereja',36,17,54,10,-1,20,50,-.3],['orquidea',18,41,34,30,1,12,-110,-.5],['cereja',-17,37,30,-24,1,-6,-140,.5]]);texto(c,'d a','Cereja e baunilha, sem barulho','A única lata branca da família. Sem açúcares.',{ed:'White Edition Sugarfree'});

c=S('maca');palavra(c,'Maçã',{cor:'#ffe9b0',y:12});agua(c,'c',{x:-14,y:4,w:170,de:-.3,ate:1.9,op:.85});soltas(c,[['maca',31,20,56,8,-1,26,-60,.4],['macab',-41,26,42,-16,1,-20,-120,-.6],['maca',53,46,50,-20,2.3,20,-170,.3],['macab',7,39,21,20,1,4,-150,1]]);texto(c,'d a','Amadurece do vermelho ao amarelo','Maçã Fuji, sem açúcares.',{ed:'Maçã Edition Sugarfree'});

c=S('nectarina');palavra(c,'Nectarina',{cor:'#fff'});soltas(c,[['nectarina',42,34,58,20,1.8,10,-150,.6],['nectarina',5,38,26,-30,1,0,-130,-1]]);texto(c,'e b','Pêssego de pele lisa','Doce no começo, ácida no fim. Sem açúcares.',{ed:'Nectarina Edition Sugarfree'});

c=S('ice');palavra(c,'Ice',{cor:'#fff',y:15});{const g=el('img','f',c.b);g.alt='';g.dataset.s='p_pilha.webp';g.src=url('p_pilha.webp');imgs.push(g);g.style.width='max(104vw,178vh)';const k=c;c.fx.push((s,t)=>{const e=rm?1:sai((t+.3)/.75),x=rm?0:ent((t-(k.d-.42))/.7);g.style.transform=`translate(-50%,-50%) translate3d(0,${((1-e)*70+x*80).toFixed(2)}vh,0) scale(${1.02+(rm?0:s*.04)})`})}soltas(c,[['mirtilo1',-15,-36,17,0,-1,-6,-60,1],['mirtilo2',31,-28,17,30,-1,6,-70,-1],['mirtilo5',22,4,14,60,1,4,-110,1.4],['mirtilo2',-20,14,12,60,1,-4,-120,-1.4]]);veu(c,'#0f4668',.1,1.5);c.b.append(c.b.querySelector('.veu'));texto(c,'e a','Servida na cor do gelo','Blueberry e baunilha, sem açúcares.',{ed:'Ice Edition Sugarfree'});

c=S('amora');palavra(c,'Amora',{foto:'frutas'});soltas(c,[['morango0',-35,-22,42,-20,-1,-14,-70,.6],['amorab',33,-25,40,20,-1,12,-60,-.6],['mirtilo5',-15,-37,15,0,-1,0,-90,1],['amorab',-12,38,25,-30,1,-6,-130,.7],['morango1',29,34,40,30,1,10,-140,-.7],['amorab',47,8,24,0,1.3,6,-160,1]]);texto(c,'e b','Frutas vermelhas em bando','Amora, morango e companhia, sem açúcares.',{ed:'Amora Edition Sugarfree'});

c=S('pomelo');{const d=fruta(c.a,'pomelo0');d.style.height='116vh';const k=c;c.fx.push((s,t)=>{const e=rm?1:sai((t+.35)/.85),x=rm?0:ent((t-(k.d-.45))/.8);poe(d,0,(1-e)*-100+x*60,mix(.5,1,e)*(1-x*.7),20-s*40)})}orbita(c,[['toranja0',27],['pomelo1',30],['toranja0',21],['pomelo1',22]],{rx:35,ry:14,inc:9,a:.8});texto(c,'e b','O maior dos cítricos','Pomelo, sem açúcares, na lata lilás.',{ed:'Pomelo Edition Sugarfree'});

c=C[N-1];veu(c,'#050609',.6,9,'sempre');texto(c,'e b larga','Dezesseis latas. As mesmas aaasas.','Toda a linha de 250 ml vendida no Brasil.',{de:.75,ate:9});}
/* ---------- quadros da lata ---------- */
let KF=[];
function quadros(){KF=[];const pos=(c,o)=>cel?[c.s,o.x*.0,o.y-6,o.s*1,o.r]:[c.s,o.x,o.y,o.s,o.r];
C.forEach((c,i)=>{const a=c.s+(i?M:0),b=c.s+c.d-M;
if(!i){const z=cel?1.75:2.15,X=cel?14:21;KF.push([0,0,cel?-6:3,1,0],[.12,0,cel?-6:3,1,0],[.95,X,cel?34:52,z,-7],[1.5,X,cel?20:30,z,-7],[2.15,X,cel?0:2,z,-3],[2.75,X,cel?-16:-22,z,2],[c.d-M-.12,X*.9,cel?-34:-46,z,5]);return}
if(c.nf){const f=c.nf,h=Math.max(vh,vw*9/16),w=h*16/9,p=[(f.x-.5)*w/vw*100,(f.y-.5)*h/vh*100,f.h*h/.9225/H0,f.r];KF.push([c.fim?a:c.s-.1,...p]);if(!c.fim)KF.push([c.s+c.d-.12,...p]);return}
const o=c.o,x=cel?0:o.x,y=o.y-(cel?6:0);KF.push([a,x,y+1.5,o.s*.985,o.r-1.5],[b,x,y-1.5,o.s*1.03,o.r+1.5])})}
function posLata(u){let i=0;while(i<KF.length-2&&u>KF[i+1][0])i++;const a=KF[i],b=KF[i+1],t=sm(u,a[0],b[0]);return[1,2,3,4].map(j=>mix(a[j],b[j],t))}
/* ---------- webgl ---------- */
const VS='#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
const FF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 R,Q;uniform vec3 a[3],b[3];uniform int ta,tb,est;uniform vec4 fa,fb;uniform float p,tm;uniform sampler2D xa,xb;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb2(vec2 q){return n(q)*.62+n(q*2.1+7.)*.28+n(q*4.3+3.)*.1;}
vec3 festa(float i){i=mod(i,6.);return i<1.?vec3(1.,.8,.1):i<2.?vec3(.95,.08,.24):i<3.?vec3(1.,.8,.1):i<4.?vec3(.02,.42,.78):i<5.?vec3(1.,.8,.1):vec3(.0,.58,.3);}
vec3 mundo(vec2 q,vec3 c0,vec3 c1,vec3 c2,int t,vec4 f,sampler2D x){float ar=R.x/R.y;vec2 d=q-Q;float l=length(d*vec2(.86,1.));
 vec3 g=mix(mix(c0,c1,smoothstep(0.,.52,l)),c2,smoothstep(.42,1.12,l));
 if(t==1){float k=d.x+d.y*.2;float w=fwidth(k);float s=smoothstep(-w,w,k);float y=d.y+.02+k*0.;float z=smoothstep(-w,w,y);float c=s*(1.-z)+z*(1.-s);g*=mix(1.,.72,c);g=mix(g,g*1.08+.012,1.-c);}
 else if(t==2){float an=atan(d.y,d.x)/6.28318+.5+tm*.045;float m=an*24.;float i=floor(m),r=fract(m),w=fwidth(d.x)/max(l,.02)*24./6.28;vec3 e=mix(festa(i),festa(i+1.),smoothstep(1.-w,1.,r));e=mix(e,vec3(1.,.97,.86),f.w);g=mix(c0,e,smoothstep(.16,.34,l));g*=1.-.22*smoothstep(.4,1.2,l);g=mix(g,c0,.93*smoothstep(.62,.22,length((q-vec2(.3,.84))*vec2(.72,1.25))));}
 else if(t==3&&f.x>0.){vec2 s=vec2(ar,1.);float k=max(ar*9./16.,1.);vec2 uv=(q-vec2(ar*.5,.5))/(k*f.y)*vec2(9./16.,1.)+.5;vec3 e=texture(x,uv).rgb*f.z;float vv=f.w;e*=1.-vv*smoothstep(.75,-.1,q.x/ar);g=e;}
 else if(t==4){float y=q.y;g=mix(mix(c0,c1,smoothstep(.0,.55,y)),c2,smoothstep(.45,1.05,y));g+=.08*(1.-smoothstep(0.,.6,l));}
 else if(t==5){float k=d.x+d.y*.2;float w=fwidth(k);vec3 e=mix(c1,c2,smoothstep(.0,1.,abs(d.x)));vec3 r=mix(vec3(.86,.07,.16),vec3(.62,.0,.1),smoothstep(0.,1.,l));vec3 q2=mix(c0,vec3(.95,.45,.12),smoothstep(0.,1.,l));g=mix(q2,r,smoothstep(-w,w,k));}
 return g;}
void main(){vec2 q=vec2(v.x*R.x/R.y,1.-v.y);vec3 c;
 if(p<=0.)c=mundo(q,a[0],a[1],a[2],ta,fa,xa);else if(p>=1.)c=mundo(q,b[0],b[1],b[2],tb,fb,xb);
 else{float ar=R.x/R.y;vec2 d=q-Q;float s,mx;vec2 dir;
  if(est==0){s=length(d);mx=length(vec2(max(Q.x,ar-Q.x),max(Q.y,1.-Q.y)));dir=d/max(s,.001);}
  else if(est==1){s=q.x+(1.-q.y)*.2;mx=ar+.2;dir=vec2(1,-.2);}
  else if(est==2){s=1.-q.y;mx=1.;dir=vec2(0,-1);}
  else{s=q.y;mx=1.;dir=vec2(0,1);}
  float am=est==1?.05:.17;vec2 nq=est==3?q*vec2(4.2,.9):q*2.1;
  float nn=fb2(nq+vec2(tm*.35,-tm*.6)+float(est)*9.);float f=s+(nn-.5)*am*2.*sin(3.14159*clamp(p,0.,1.));
  float th=mix(-.16,mx+.16,p);float e=th-f;float w=max(fwidth(f),.0008);
  float m=smoothstep(-w,w,e);
  float g=exp(-max(e,0.)*26.);vec2 nr=normalize(dir+vec2(dFdx(nn),-dFdy(nn))*R.y*.12+1e-4);
  vec3 A=mundo(q,a[0],a[1],a[2],ta,fa,xa),B=mundo(q+nr*g*.05*m,b[0],b[1],b[2],tb,fb,xb);
  float lz=dot(nr,normalize(vec2(-.5,-.85)));B*=1.+g*(lz*.42-.06);B+=pow(max(lz,0.),6.)*exp(-pow((e-.022)*62.,2.))*.55;
  A*=1.-.32*exp(-max(-e,0.)*22.);c=mix(A,B,m);}
 c+=(h(gl_FragCoord.xy)-.5)/160.;o=vec4(c,1);}`;
const FL=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D M,A,L0,L1,G;uniform float fi,df,k,meio;
const vec3 cam=vec3(0,-62,9.6);
vec3 li(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 sr(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
float seg(float z,float a,float b,float x,float y){return mix(x,y,clamp((z-a)/(b-a),0.,1.));}
float raio(float z){return z<0.330?seg(z,0.140,0.330,2.325,2.345):z<0.400?seg(z,0.330,0.400,2.345,2.365):z<0.460?seg(z,0.400,0.460,2.365,2.430):z<0.620?seg(z,0.460,0.620,2.430,2.530):z<0.800?seg(z,0.620,0.800,2.530,2.600):z<1.000?seg(z,0.800,1.000,2.600,2.642):z<1.180?seg(z,1.000,1.180,2.642,2.650):z<11.800?seg(z,1.180,11.800,2.650,2.650):z<12.000?seg(z,11.800,12.000,2.650,2.643):z<12.220?seg(z,12.000,12.220,2.643,2.625):z<12.420?seg(z,12.220,12.420,2.625,2.600):z<12.560?seg(z,12.420,12.560,2.600,2.580):z<12.640?seg(z,12.560,12.640,2.580,2.574):z<12.690?seg(z,12.640,12.690,2.574,2.566):z<12.740?seg(z,12.690,12.740,2.566,2.540):z<12.840?seg(z,12.740,12.840,2.540,2.518):z<12.960?seg(z,12.840,12.960,2.518,2.502):z<13.060?seg(z,12.960,13.060,2.502,2.494):2.55;}
vec3 rot(float s,float y,vec2 dx,vec2 dy){float u=s/6.2831853+.5;return u<1.?li(textureGrad(L0,vec2(u,y),dx,dy).rgb):li(textureGrad(L1,vec2(u-1.,y),dx,dy).rgb);}
vec3 tom(vec3 c){c=pow(c,vec3(.9));vec3 s=c*c*(3.-2.*c);c=mix(c,s,.34);float l=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(l),c,1.2),0.,1.);}
void main(){vec2 h=vec2(v.x,1.-v.y);vec4 m=texture(M,h),a=texture(A,h),g=texture(G,h);float al=max(m.a,g.a*k);if(al<.003){o=vec4(0);return;}
 vec3 f=normalize(vec3(0,62,-2.92)),r=vec3(1,0,0),up=cross(r,f);vec2 n=(v*2.-1.)*.12;vec3 d=f+r*n.x*.435185+up*n.y;
 float z=6.7,R=2.65;vec3 P=vec3(0);for(int i=0;i<5;i++){R=raio(z);float A2=dot(d.xy,d.xy),B=dot(cam.xy,d.xy),Q=dot(cam.xy,cam.xy)-R*R;float D=max(B*B-A2*Q,0.);P=cam+d*((-B-sqrt(D))/A2);z=clamp(P.z,.3,13.2);}
 float s=atan(P.x,-P.y),y=1.-z/13.4;vec2 q=vec2(s/6.2831853,y),dx=dFdx(q),dy=dFdy(q);
 vec3 mm=li(m.rgb/max(m.a,.001)),aa=li(a.rgb/max(a.a,.001));
 vec3 e=vec3(0);if(df>.004){for(int i=0;i<7;i++)e+=rot(clamp(s+fi+(float(i)/6.-.5)*df,-3.1415,9.4247),y,dx,dy);e/=7.;}else e=rot(s+fi,y,dx,dy);
 vec3 c=sr(e*mm+aa);
 if(k>0.){vec3 c0=sr(rot(s+meio*6.2831853,y,dx,dy)*mm+aa);vec3 w=g.rgb/max(g.a,.001);c=m.a>.02?mix(c,c+(w-c0),k):w;if(fi==0.)c=mix(c,w,k);}
 o=vec4(tom(clamp(c,0.,1.))*al,al);}`;
function ctx(cv,op){const g=cv.getContext('webgl2',op);if(!g)return null;return g}
function prog(g,f){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())console.error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);g.useProgram(p);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);const c={};return n=>c[n]??=g.getUniformLocation(p,n)}
const fila=[];let ocupado=0;
function banco(g,ops){const T=new Map();return{T,quer(n,extra={}){let t=T.get(n);if(t)return t;t={ok:false,n};T.set(n,t);ocupado++;const pm=!!extra.pm;(async()=>{let src;const b=window.ARQB?window.ARQB[n]:await(await fetch(url(n))).blob();const o={premultiplyAlpha:pm?'premultiply':'none',colorSpaceConversion:'none'};if(extra.w)Object.assign(o,{resizeWidth:extra.w,resizeHeight:Math.round(extra.w*9/16),resizeQuality:'high'});try{src=await createImageBitmap(b,o)}catch(e){src=new Image;src.src=URL.createObjectURL(b);await src.decode();t.im=1}
 fila.push(()=>{if(T.get(n)!==t){src.close&&src.close();return}t.t=g.createTexture();g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,t.t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!t.im&&pm);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,src);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,extra.mip?g.REPEAT:g.CLAMP_TO_EDGE);if(extra.mip||extra.pm){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);const an=g.getExtension('EXT_texture_filter_anisotropic');if(an&&extra.mip)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);src.close&&src.close();t.ok=true;ocupado--;sujo=true})})().catch(e=>{ocupado--;T.delete(n);console.warn('arquivo',n,e)});return t},solta(n){const t=T.get(n);if(t&&t.ok){g.deleteTexture(t.t);T.delete(n)}}}}
let sujo=true,G,GF,BL,BF,uF,uL;
const cf=$('#fundo'),cl=$('#lata-c');
const HEX=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
C.forEach(c=>{c.w.v3=new Float32Array(c.w.c.flatMap(HEX))});
function liga(){G=ctx(cl,{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});GF=ctx(cf,{alpha:false,antialias:false,powerPreference:'high-performance'});
 if(!G||!GF){G=GF=null;cl.style.display=cf.style.display='none';$('#lata-i').style.display='block';return}
 BL=banco(G);BF=banco(GF);uL=prog(G,FL);uF=prog(GF,FF);['M','A','L0','L1','G'].forEach((n,i)=>G.uniform1i(uL(n),i));GF.uniform1i(uF('xa'),0);GF.uniform1i(uF('xb'),1);const vz=GF.createTexture();for(const i of[0,1]){GF.activeTexture(GF.TEXTURE0+i);GF.bindTexture(GF.TEXTURE_2D,vz);GF.texImage2D(GF.TEXTURE_2D,0,GF.RGBA8,1,1,0,GF.RGBA,GF.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))}}
for(const c of[cf,cl])c.addEventListener('webglcontextlost',e=>{e.preventDefault()}),c.addEventListener('webglcontextrestored',()=>{fila.length=0;ocupado=0;liga();mede()});
const LW=()=>cel?1600:2560;
function janela(i){if(!G)return;BL.quer('M.webp',{pm:1});BL.quer('A.webp',{pm:1});const quero=new Set(['M.webp','A.webp']),qf=new Set;for(const j of[i,i+1,i-1,i+2,i-2]){const c=C[j];if(!c)continue;const r='r_'+c.k+'.webp',s='s_'+c.k+'.webp';quero.add(r).add(s);if(ocupado<6||Math.abs(j-i)<2){BL.quer(r,{mip:1});BL.quer(s,{pm:1})}if(c.w.f){const f='p_'+c.w.f+'.webp';qf.add(f);if(ocupado<6||Math.abs(j-i)<2)BF.quer(f,{w:fotoW})}}
 for(const n of[...BL.T.keys()])if(!quero.has(n))BL.solta(n);for(const n of[...BF.T.keys()])if(!qf.has(n))BF.solta(n)}
let fotoW=3840;
/* ---------- medir ---------- */
function mede(){vw=document.documentElement.clientWidth;vh=palco.offsetHeight||innerHeight;cel=vw<=760||vw<=vh;DPR=Math.min(devicePixelRatio||1,cel?2:2.5);H0=vh*(cel?.6:.9);W0=H0*940/2160;
 filme.style.height=(FIM+1)*vh+'px';lata.style.width=W0+'px';lata.style.height=H0+'px';lata.style.margin=`${-H0/2}px 0 0 ${-W0/2}px`;
 const e=Math.min(1,3840/(vw*DPR));cf.width=Math.round(vw*DPR*e);cf.height=Math.round(vh*DPR*e);const alv=Math.min(2160,Math.round(H0*DPR*(cel?1.5:1.75)));cl.height=alv;cl.width=Math.round(alv*940/2160);
 const novo=Math.min(3840,Math.ceil(Math.max(vw,vh*16/9)*DPR*e*1.06/320)*320);if(novo>fotoW||!mede.f){fotoW=novo;mede.f=1}
 for(const q of palavras){q.p.style.transform='none';if(!q.w){const m=q.p.parentNode,d=m.style.display;m.style.display='block';q.w=q.p.offsetWidth;m.style.display=d}const alvo=vw*(cel?.95:.965),k=Math.min(alvo/q.w,vh*(cel?.4:.72)/200/1.0);q.p.style.transform=`translate(${(vw-q.w*k)/2}px,-50%) translateY(${(cel?-.06*vh:0)+(q.o.y||0)*vh/100}px) scale(${k})`}
 quadros();sujo=true}
/* ---------- quadro ---------- */
let borrou=false,cur=0,alvo=0,ant=-1,ult=0,fiA=0,atual=-1,entrada=0;
const trilho=$('#trilho'),raiz=document.documentElement;
function cena(u){let i=N-1;while(i>0&&u<C[i].s)i--;return i}
function desenha(u){
 const i=cena(u);let j=i;if(i<N-1&&u>C[i+1].s-M)j=i+1; // j = troca vigente (entre j-1 e j)
 let q=j>0?clamp((u-(C[j].s-M))/(2*M)):1;if(rm){if(j>0&&q<.5)j--;q=1}
 const A=C[Math.max(0,j-1)],B=C[j];
 janela(q<.5&&j>0?j-1:j);
 // cenas DOM
 C.forEach((c,n)=>{const t=u-c.s,on=rm?n===j:t>-M-.02&&t<c.d+M+.06;if(on!==c.on){c.on=on;c.a.classList.toggle('on',on);c.b.classList.toggle('on',on)}if(on){const s=t-c.d/2;for(const f of c.fx)f(s,t)}});
 // lata
 let[x,y,s,r]=posLata(rm?clamp(u,B.s+(j?M:0),B.s+B.d-M):u);const sub=rm?0:(1-sai(entrada))*95;let op=1;
 if(G)for(const c of C)if(c.nf){const t=u-c.s;if(t>M-.02){const f=sm(t,M-.02,M+.1);op=Math.min(op,c.fim?1-f:Math.max(1-f,sm(t,c.d-M-.16,c.d-M)))}}
 const incl=rm||A.nf||B.nf?0:Math.sin(q*Math.PI)*(j%2?5:-5);
 lata.style.transform=`translate3d(${(x*vw/100).toFixed(2)}px,${((y+sub)*vh/100).toFixed(2)}px,0) rotate(${(r+incl).toFixed(3)}deg) scale(${(s*(1-.05*Math.sin(q*Math.PI))).toFixed(4)})`;lata.style.opacity=op;lata.style.visibility=op<=0?'hidden':'visible';
 // cores do topo e trilho
 const v=q<.5&&j>0?j-1:j;if(v!==atual){atual=v;raiz.style.setProperty('--topo',C[v].tx);[...trilho.children].forEach((a,n)=>n===v?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(!G){$('#lata-i').src=url('s_'+C[v].k+'.webp');palco.style.background=`radial-gradient(circle,${C[v].w.c.join(',')})`}}
 if(!G)return;
 // webgl lata
 const e=q*q*(3-2*q),fi=e*6.2831853,passo=Math.min(Math.abs(fi-fiA),.5);fiA=fi;
 const gira=q>0&&q<1,la=BL.T.get('r_'+A.k+'.webp'),lb=BL.T.get('r_'+B.k+'.webp'),sx=BL.T.get('s_'+(gira&&q<.5?A:B).k+'.webp'),m=BL.T.get('M.webp'),a=BL.T.get('A.webp');
 const dist=gira?Math.min(fi,6.2831853-fi):0;let k=sx&&sx.ok?1-sm(dist,.12,1.25):0;
 if(op>0&&m&&m.ok&&a&&a.ok){const L0=gira?la:lb,L1=lb;if(L0&&L0.ok&&(L1.ok||!gira)){G.viewport(0,0,cl.width,cl.height);[m,a,L0,L1.ok?L1:L0,sx&&sx.ok?sx:m].forEach((t,n)=>{G.activeTexture(G.TEXTURE0+n);G.bindTexture(G.TEXTURE_2D,t.t)});
  G.uniform1f(uL('fi'),gira?fi:0);G.uniform1f(uL('df'),gira?passo:0);G.uniform1f(uL('k'),k);G.uniform1f(uL('meio'),gira&&q>=.5?1:0);G.drawArrays(G.TRIANGLES,0,3)}}
 // webgl fundo
 const g=GF;let p=j>0?sm(q,.06,.94):1;if(rm)p=q;g.viewport(0,0,cf.width,cf.height);g.uniform2f(uF('R'),cf.width,cf.height);g.uniform2f(uF('Q'),(vw/2)/vh,cel?.44:.5);g.uniform1f(uF('p'),p);g.uniform1f(uF('tm'),u);g.uniform1i(uF('est'),B.w.e||0);
 [[A,'a',0],[B,'b',1]].forEach(([c,n,un])=>{const w=c.w,t=u-c.s;g.uniform3fv(uF(n+'[0]'),w.v3);g.uniform1i(uF('t'+n),w.t);let ok=0,z=1.0,br=1;if(w.f){const x=BF.T.get('p_'+w.f+'.webp');if(x&&x.ok){ok=1;g.activeTexture(g.TEXTURE0+un);g.bindTexture(g.TEXTURE_2D,x.t)}if(rm);else if(c.nf&&!c.fim)z=1+.05*Math.pow(Math.sin(Math.PI*clamp((t-M-.14)/(c.d-2*M-.3))),2);else if(c.fim){z=1+.05*sm(t,M+.14,c.d);br=mix(.1,1,sm(t,.2,.8))}else z=1.12-.1*clamp((t+M)/(c.d+2*M))}g.uniform4f(uF('f'+n),ok,z,br,w.v||0)});g.drawArrays(g.TRIANGLES,0,3)}
function laco(ts){const dt=Math.min(.05,(ts-ult)/1000||.016);ult=ts;const n=fila.shift();if(n)n();
 alvo=clamp(scrollY/vh,0,FIM);if(pronto&&entrada<1){entrada=Math.min(1,entrada+dt/1.5);C[0].ini(rm?1:entrada);sujo=true}
 if(rm)cur=alvo;else{const d=alvo-cur;if(Math.abs(d)>3.2)cur=alvo-Math.sign(d)*3.2;cur+=(alvo-cur)*(1-Math.exp(-dt*6.5));if(Math.abs(alvo-cur)<.0004)cur=alvo}
 const visivel=scrollY<(FIM+1.02)*vh;$('#aviso').style.opacity=scrollY>(FIM+.6)*vh?0:1;trilho.style.opacity=scrollY>(FIM+.4)*vh?0:1;trilho.style.pointerEvents=scrollY>(FIM+.4)*vh?'none':'auto';if(!visivel)raiz.style.setProperty('--topo','#fff'),atual=-1;
 if(visivel&&(cur!==ant||sujo||borrou)){sujo=false;ant=cur;const f=fiA;desenha(cur);borrou=f!==fiA}
 requestAnimationFrame(laco)}
/* ---------- navegacao ---------- */
const irPara=n=>{const c=C[n];scrollTo({top:n?(c.s+Math.min(c.d/2,c.fim?1.1:9))*vh:0,behavior:'instant'})};
C.forEach((c,n)=>{const a=el('a','',trilho);a.href='#sabor-'+n;el('span','',a).textContent=c.n;a.addEventListener('click',e=>{e.preventDefault();irPara(n)})});
$('#marca').addEventListener('click',e=>{e.preventDefault();irPara(0)});
const grade=$('#grade');C.slice(0,-1).forEach((c,n)=>{const a=el('a','',el('li','',grade));a.href='#sabor-'+n;const i=el('img','',a);i.alt='';i.loading='lazy';i.decoding='async';i.width=940;i.height=2160;i.src=url('t_'+c.k+'.webp');a.append(c.n);a.addEventListener('click',e=>{e.preventDefault();irPara(n)})});
/* ---------- carga ---------- */
let pronto=false;history.scrollRestoration='manual';
window.RB={C,FIM,vai:u=>{scrollTo({top:u*vh,behavior:'instant'})},pos:()=>cur,ocupado:()=>ocupado+fila.length,crava:u=>{scrollTo({top:u*vh,behavior:'instant'});cur=alvo=u;sujo=true}};
async function comeca(){const n=$('#carga-n'),b=$('#carga-b i');await Promise.race([document.fonts.load('900 20px Ar').catch(()=>{}).then(()=>document.fonts.ready),new Promise(r=>setTimeout(r,4000))]);try{liga()}catch(e){console.error(e);G=GF=null;cl.style.display=cf.style.display='none';$('#lata-i').style.display='block'}mede();janela(0);requestAnimationFrame(laco);
 const tot=imgs.length+7;let f=0,mostra=0;imgs.forEach(i=>{(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>f++)});
 const t0=performance.now();await new Promise(ok=>{const v=()=>{const g=G?['M.webp','A.webp','r_classica.webp','s_classica.webp','r_sugarfree.webp','s_sugarfree.webp','r_zero.webp'].filter(x=>BL.T.get(x)?.ok).length:7;const p=(f+g)/tot;mostra+=(p*100-mostra)*.16;if(p>=1&&mostra>99.2||performance.now()-t0>25000){n.textContent=100;b.style.transform='none';return setTimeout(ok,120)}n.textContent=Math.floor(mostra);b.style.transform=`scaleX(${mostra/100})`;requestAnimationFrame(v)};v()});
 $('#carga').classList.add('foi');setTimeout(()=>{$('#carga').remove()},1000);setTimeout(()=>{pronto=true},260)}
let rz;addEventListener('resize',()=>{const u=alvo,w=vw;clearTimeout(rz);rz=setTimeout(()=>{if(cel&&document.documentElement.clientWidth===w&&palco.offsetHeight===vh)return;mede();scrollTo({top:u*vh,behavior:'instant'})},120)});
comeca().catch(e=>{console.error(e);$('#carga')?.remove();pronto=true})})();
