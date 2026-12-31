(()=>{'use strict';
const $=s=>document.querySelector(s),el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e};
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=(x,a=0,b=1)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const sai=x=>1-Math.pow(1-clamp(x),3.2),ent=x=>Math.pow(clamp(x),2.4),mola=x=>{x=clamp(x);return 1-Math.exp(-5.2*x)*Math.cos(7.5*x)*(1-x)};
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
const zap=t=>'https://wa.me/5516981243463?text='+encodeURIComponent(t);
const ic=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
document.querySelectorAll('[data-zap]').forEach(a=>{a.href=zap(a.dataset.zap);a.target='_blank';a.rel='noopener'});
/* ---------- roteiro: cada cor, um produto ---------- */
const M=.42,INK='#26103a',BR='#fff';
const C=[
{k:'caixa',n:'Início',d:3.9,t:0,c:['#ff4b45','#e3202f','#a30a22'],tx:BR,o:{x:0,y:11,s:.62}},
{k:'tenis',n:'Vermelho',cor:'#e3202f',t:1,d:1.9,c:['#ff6a5c','#ea2a35','#a50c25'],tx:BR,p:BR,pt:'#a50c25',o:{x:9,y:0,s:.8,r:-7,a:-24,b:24}},
{k:'gato',n:'Laranja',cor:'#ff7d14',t:0,d:1.9,c:['#ffb347','#ff8416','#e25300'],tx:INK,p:INK,pt:BR,o:{x:0,y:-1,s:.8,r:4,a:22,b:-22}},
{k:'vestido',n:'Amarelo',cor:'#ffc526',t:0,d:1.9,c:['#ffe169','#ffc71f','#f79f00'],tx:INK,p:INK,pt:BR,pano:1,o:{x:14,y:0,s:1.02,r:0,a:-20,b:20}},
{k:'camiseta',n:'Verde',cor:'#5cb82e',t:3,d:1.9,c:['#c5ee6b','#7fcf3a','#2f9430'],tx:'#0c3312',p:'#0c3312',pt:BR,pano:1,o:{x:-4,y:1,s:.94,r:0,a:20,b:-20}},
{k:'mochila',n:'Azul',cor:'#1f9be6',t:1,d:1.9,c:['#7fd4ff','#2aa5f0','#0a63b8'],tx:BR,p:BR,pt:'#0a4d92',o:{x:8,y:2,s:.84,r:6,a:-26,b:22}},
{k:'jeans',n:'Anil',cor:'#3a45c4',t:0,d:1.9,c:['#6d7bff','#3a45c4','#171c70'],tx:BR,p:'#ffc71f',pt:INK,pano:1,o:{x:15,y:1,s:.96,r:0,a:22,b:-20}},
{k:'macacao',n:'Violeta',cor:'#9a3fc0',t:3,d:1.9,c:['#e3b6ff','#b471e8','#6a2aa8'],tx:'#2c0b4a',p:'#2c0b4a',pt:BR,pano:1,o:{x:0,y:0,s:.86,r:0,a:-20,b:20}},
{k:'caixa',n:'Todas',fim:1,d:1.75,t:0,c:['#c98af0','#9a3fc0','#5a1f92'],tx:BR,o:{x:0,y:24,s:.44,r:0,a:-8,b:8}}];
let U=0;for(const c of C){c.s=U;U+=c.d}const FIM=U-.5,N=C.length;
const tras=$('#tras'),frente=$('#frente'),palco=$('#palco'),filme=$('#filme');
C.forEach(c=>{c.a=el('div','m',tras);c.b=el('div','m',frente);for(const x of[c.a,c.b]){x.style.color=c.tx;x.style.setProperty('--p',c.p);x.style.setProperty('--pt',c.pt)}c.fx=[]});
let vw=1,vh=1,cel=false,DPR=1,qual=1,lento=0,qn=0;
/* ---------- pecas de cena ---------- */
const imgs=[],ang=n=>n.startsWith('b_');
const foto=(p,n)=>{const i=el('img','f',p);i.alt='';i.decoding='async';i.src='a/'+n+'.webp';imgs.push(i);return i};
const poe=(e,x,y,s,r,o)=>{e.style.transform=`translate3d(${(x*vw/100*(cel?1.12:1)).toFixed(1)}px,${(y*vh/100-(cel?7*vh/100:0)).toFixed(1)}px,0) translate(-50%,-50%) rotate(${r.toFixed(2)}deg) scale(${(s*(cel?.62:1)).toFixed(4)})`;if(o!==undefined)e.style.opacity=o};
const desl=s=>rm?0:s*.45+1.9*s*s*s;
// [img,x,y,altura vh,rot,z,vx,vy,giro]
function soltas(c,L){for(const[n,x,y,t,r,z,vx,vy,g]of L){const e=foto(z<0?c.a:c.b,n);e.style.height=t+'vh';if(Math.abs(z)>1.4)e.style.filter=`blur(${((Math.abs(z)-1)*.5).toFixed(2)}vh)`;c.fx.push((s,t0)=>{const q=desl(s),m=cel&&z>0&&y>24,X=m?(x<0?-44:44):x,Y=m?y*.45:y,b=ang(n)&&!rm?Math.sin(tempo*1.1+x)*1.1:0;poe(e,X+vx*q,Y+vy*q+b,m?.9:1,r+g*q*40)})}}
function orbita(c,L,o){const n=L.length;L.forEach(([im,t],i)=>{const A=foto(c.a,im),B=foto(c.b,im);A.style.height=B.style.height=t+'vh';c.fx.push((s,t0)=>{const e=rm?1:sai((t0+.24)/.8),x=rm?0:ent((t0-(c.d-.5))/.8),R=mix(2.6,1,e)*(1+x*2),a=i/n*6.2832+(rm?.6:s*2.2)+(o.a||0),d=Math.sin(a),X=Math.cos(a)*o.rx*R*(cel?1.05:1),Y=d*o.ry*R+(o.y||0)+Math.cos(a)*(o.inc||0),S=.74+.34*d,f=d>0;A.style.visibility=f?'hidden':'visible';B.style.visibility=f?'visible':'hidden';poe(f?B:A,X,Y,S,Math.sin(a*1+i)*12)})})}
function anel(c,txt,o={}){const L=[...txt],mk=p=>{const r=el('div','anel',p);r.setAttribute('aria-hidden','true');return L.map(h=>{const b=el('b','',r);b.textContent=h===' '?'\u00a0':h;return b})},A=mk(c.a),B=mk(c.b);let an=null;
 const med=()=>{const g=document.createElement('canvas').getContext('2d');g.font='700 100px Fr';const w=L.map(h=>g.measureText(h).width*1.12+(h===' '?10:7)),T=w.reduce((a,b)=>a+b);let k=0;an=w.map(x=>{const v=(k+x/2)/T*6.2832;k+=x;return v})};
 c.fx.push((s,t0)=>{if(!an)med();const e=rm?1:sai((t0+.26)/.8),x=rm?0:ent((t0-(c.d-.5))/.8),R=(cel?56:36)*vw/100*mix(1.9,1,e)*(1+x*1.4),R2=cel?1:Math.min(1,.62*vh*1.5/R),gi=(rm?0:-s*1.5)+(o.a||0);
 L.forEach((h,i)=>{const a=1.5708-an[i]-gi+3.1416,z=-Math.sin(a),X=Math.cos(a)*R*R2,fr=z<0?1:0,Y=(-z)*vh*.1+(o.y||0)*vh/100-(cel?7*vh/100:0)+X*.12,S=.82-.26*z,ry=Math.cos(a)*-62;for(const[q,on]of[[A,!fr],[B,fr]]){const b=q[i];b.style.visibility=on?'visible':'hidden';if(on)b.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${S.toFixed(3)}) rotateY(${ry.toFixed(1)}deg)`}})})}
const palavras=[];
function palavra(c,txt,o={}){const p=el('div','pal',c.a);p.setAttribute('aria-hidden','true');if(o.cor)p.style.color=o.cor;const L=[...txt].map((h,i)=>{const s=el('span','',p);s.textContent=h===' '?'\u00a0':h;if(o.foto)s.style.cssText+=`background:url(a/${o.foto}.webp) ${i/(txt.length-1)*100}% 45%/auto 170%;-webkit-background-clip:text;background-clip:text;color:transparent`;return s});palavras.push({p,o});
 if(!o.manual)c.fx.push((s,t0)=>L.forEach((l,i)=>{const e=rm?1:sai((t0+.22-i*.035)/.7),x=rm?0:ent((t0-(c.d-.62)-i*.03)/.6);l.style.transform=`translate3d(0,${((1-e)*115-x*115).toFixed(2)}%,0) rotate(${((1-e)*14).toFixed(2)}deg)`}));return L}
function filas(c,L,cor){const f=el('div','filas',c.a);f.setAttribute('aria-hidden','true');L.forEach((t,i)=>{const d=el('div','',f);d.textContent=(t+' ').repeat(6);d.style.color=cor[i%cor.length];const v=i%2?1:-1;c.fx.push((s,t0)=>{const e=rm?1:sai((t0+.2-i*.04)/.75),x=rm?0:ent((t0-(c.d-.8)-i*.03)/.8);d.style.transform=`translate3d(${((v*(s*(rm?0:26)+(1-e)*90+x*90)-(i%2?70:30))).toFixed(2)}vw,0,0)`})})}
function texto(c,pos,h,p,o={}){const t=el('div','txt '+pos+(o.h1?' hero':''),c.b);el(o.h1?'h1':'h2','',t).textContent=h;if(p){const P=el('p','',t);P.textContent=p;if(o.cr)el('small','',P).textContent=o.cr}if(o.bt){const a=el('a','bt',t);a.href=zap(o.zap);a.target='_blank';a.rel='noopener';a.innerHTML=ic('zap');a.append(o.bt)}
 const a=o.de??.3,b=o.ate??c.d-.5;c.fx.push((s,t0)=>{const e=o.h1?1:sai((t0-a+.22)/.45),x=ent((t0-b)/.32),c0=pos.includes('c')&&!cel?'-50%':'0px',v=clamp(e*1.2)*(1-x);t.style.opacity=v;t.style.visibility=v<.02?'hidden':'visible';t.style.transform=rm?`translateY(${c0})`:`translate3d(0,calc(${c0} + ${((1-e)*7-x*9).toFixed(2)}vh),0)`})}
/* ---------- cenas ---------- */
let entrada=0,tempo=0;
{let c=C[0];const L=palavra(c,'Arco Íris',{cor:'#fff',y:-13,manual:1});
c.fx.push((s,t)=>L.forEach((l,i)=>{const e=rm?1:mola((entrada*1.9-i*.085)),x=rm?+(t>.5):ent((t-.14-i*.03)/.55);l.style.transform=`translate3d(0,${((1-e)*120-x*120).toFixed(2)}%,0)`}));
texto(c,'e b','Roupa de marca para a família toda, com preço de outlet','',{h1:1,ate:.22});c.b.querySelector('.txt').style.color=INK;
texto(c,'d b estr','Uma loja, sete cores','Role para atravessar o arco-íris.',{h1:1,ate:.22});{const h=c.b.querySelectorAll('h1')[1],n=el('p');n.style.cssText='font:700 clamp(20px,1.7vw,32px)/1.1 var(--d)';n.textContent=h.textContent;h.replaceWith(n)}
[['5,0','no Google, em 24 avaliações de clientes.',.8,1.62],['10h','é quando a loja abre, de segunda a sábado. Fecha às 18h na semana e às 14h no sábado.',1.62,2.44],['1261','da Av. 7 de Setembro, no Centro de Araraquara.',2.44,3.3]].forEach(([n,p,a,b])=>{const d=el('div','num',c.b);d.style.color=INK;const g=el('strong','',d);g.textContent=n;el('p','',d).textContent=p;c.fx.push((s,t)=>{const e=rm?+(t>=a):sai((t-a)/.3),x=rm?+(t>=b):ent((t-b+.2)/.24),v=clamp(e*1.3)*(1-x);d.style.opacity=v;d.style.visibility=v<.02?'hidden':'visible';d.style.transform=`translate3d(0,calc(${cel?'0px':'-50%'} + ${rm?0:((1-e)*16-x*16).toFixed(2)}vh),0)`})});
soltas(c,[['b_amarelo',-38,-6,21,-8,-1,-14,-40,.2],['b_azul',37,-9,25,7,-1,12,-46,.2],['b_verde',30,27,14,4,-1,20,-52,.2],['b_laranja',-29,24,13,-5,-1,-18,-50,.2]]);

c=C[1];palavra(c,'Vermelho',{cor:'#fff'});soltas(c,[['b_vermelho',-40,-32,24,-6,-1,-6,-70,.2],['f_carro',-20,-33,13,-8,-1,-50,-20,.2],['b_laranja',44,36,44,8,2.1,8,-150,.3],['b_amarelo',34,-34,15,5,-1,4,-90,.2]]);
texto(c,'e b','Calçado para o pé que não para','Diga o número e a gente confere o que tem na loja.',{bt:'Perguntar pelo número',zap:'Oi! Quero ver calçados. O número é: '});

c=C[2];anel(c,'BRINQUEDO • BRINQUEDO • BRINQUEDO • ',{y:-4});orbita(c,[['f_pato0',17],['f_dino',30],['f_pato2',16],['f_carro',13],['f_pato4',18]],{rx:36,ry:15,inc:7,a:.7,y:3});
texto(c,'e b','Brinquedo que vira companheiro','Diga a idade da criança e quanto quer gastar.',{bt:'Ver brinquedos',zap:'Oi! Quero ver brinquedos. A idade da criança é: '});

c=C[3];filas(c,['roupa adulta','preço de outlet','roupa adulta','preço de outlet'],['#fff','#ffb300']);soltas(c,[['f_perfume',39,20,40,10,1,8,-120,-.3],['b_amarelo',-42,-34,22,5,-1,-4,-60,.2]]);
texto(c,'e b','Marca boa, preço de outlet','Marcas nacionais para vestir os adultos da casa também.',{bt:'Ver roupa adulta',zap:'Oi! Quero ver roupa adulta. O tamanho é: '});

c=C[4];palavra(c,'Verde',{cor:'#fff',y:-9});soltas(c,[['f_dino',26,15,60,6,1,10,-60,-.15],['b_verde',-41,-32,26,-4,-1,-6,-70,.2],['b_amarelo',-16,-40,12,0,-1,0,-90,.2],['f_pato3',-20,39,17,-12,1,-6,-120,.5]]);
texto(c,'e b','Roupa infantil para usar até não servir','Vestido, conjunto, short e pijama.',{bt:'Perguntar pelo tamanho',zap:'Oi! Quero ver roupa infantil. O tamanho é: '});

c=C[5];palavra(c,'Azul',{cor:'#fff',y:-18});soltas(c,[['f_oculos',-20,-34,22,-10,1,-16,-60,-.4],['b_azul',-43,-30,28,6,-1,-6,-70,.2],['b_anil',45,38,46,-8,2.1,8,-150,.3]]);
texto(c,'e b','Presente que serve em qualquer pessoa','Acessórios e lembranças, sem precisar adivinhar o tamanho.',{bt:'Pedir uma sugestão',zap:'Oi! Quero um presente. É para: '});

c=C[6];palavra(c,'Anil',{foto:'p_jeans',y:-15});soltas(c,[['b_anil',-42,-33,24,6,-1,-6,-70,.2],['b_azul',42,33,20,-6,1,8,-130,.2],['b_violeta',38,-36,13,4,-1,6,-80,.2]]);
texto(c,'e b','Coleção nova também','“Apesar de ter no nome ‘Outlet’ você encontra roupas de grandes marcas e coleção nova.”',{cr:'Cliente há quase 4 anos, no Google',bt:'Perguntar pelas marcas',zap:'Oi! Quais marcas vocês têm na loja?'});

c=C[7];anel(c,'BEBÊ • RECÉM-NASCIDO • ',{y:-6});orbita(c,[['f_pato5',19],['b_violeta',20],['f_pato',28],['f_pato1',16]],{rx:35,ry:14,inc:8,a:.9,y:3});
texto(c,'e b','A primeira roupa da vida','Body, conjunto e lembrança para recém-nascido.',{bt:'Ver roupa de bebê',zap:'Oi! Quero ver roupa de bebê. A idade é: '});

c=C[8];{const G=[['tenis',-35,24,.27],['gato',-26,-1,.3],['vestido',-13.5,-15,.42],['camiseta',0,-19,.38],['mochila',13.5,-14,.3],['jeans',26,0,.38],['macacao',36,23,.32]];
G.forEach(([k,x,y,h],i)=>{const e=foto(c.b,'t_'+k);e.style.height=h*100+'vh';e.dataset.t=1;c.fx.push((s,t)=>{const v=rm?1:mola((t-.12-i*.05)/.85),X=cel?x*1.12:x,Y=cel?y*.72-3:y;poe(e,X*v,mix(34,Y,v),mix(.2,cel?.78:1,v),(1-v)*(i%2?40:-40)+x*.34+(rm?0:Math.sin(tempo*1.2+i)*1.6))})});
const t=el('div','num',c.b);t.style.cssText='left:0;right:0;width:auto;text-align:center;top:auto;bottom:4vh';const h=el('h2','',t);h.style.cssText='font-size:clamp(28px,4.4vw,84px);text-shadow:0 .04em .5em #5a1f9299';h.textContent='O arco-íris inteiro, no Centro de Araraquara';c.fx.push((s,x)=>{const e=rm?1:sai((x-.55)/.5);t.style.opacity=e;t.style.transform=`translate3d(0,${((1-e)*8).toFixed(2)}vh,0)`})}}
/* ---------- webgl ---------- */
const VS='#version 300 es\nin vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
// fundo: o arco-iris. Toda troca de cor e uma faixa do arco passando pela tela.
const FF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 R,Q,O;uniform vec3 a[3],b[3],K[21];uniform int ta,tb,modo;uniform float p,tm,g;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
vec3 luz(vec3 c0,vec3 c1,vec3 c2,float l){return mix(mix(c0,c1,smoothstep(0.,.52,l)),c2,smoothstep(.42,1.15,l));}
vec3 mundo(vec2 q,vec3 c0,vec3 c1,vec3 c2,int t){vec2 d=q-Q;float l=length(d*vec2(.8,1.));vec3 c=luz(c0,c1,c2,l);
 if(t==1){float k=d.x-d.y*.22+.06,w=fwidth(k);c=mix(c,c*mix(1.12,.86,smoothstep(-.2,.7,d.y)),smoothstep(-w,w,k)*.75);}
 else if(t==3){float r=length(q-vec2(R.x/R.y*.5,1.18))*5.6,f=fract(r),w=fwidth(r);float s=smoothstep(0.,w,f)*(1.-smoothstep(.5,.5+w,f));c*=mix(1.,1.075,s);}
 return c;}
// arcos do inicio e do fim
vec3 arcos(vec2 q,vec3 f,float g){float r=length(q-vec2(R.x/R.y*.5,1.12)),w=fwidth(r)*1.1;vec3 c=f;vec2 d=q-Q;float l=length(d*vec2(.55,.8));
 for(int i=0;i<7;i++){float R0=(1.3-float(i)*.152)*g;if(R0<=.001)continue;float e=R0-r;
  c*=1.-.24*exp(-max(-e,0.)*20.)*step(e,0.)*smoothstep(0.,.1,R0);
  vec3 k=luz(K[i*3],K[i*3+1],K[i*3+2],l+.12);k*=1.+.16*exp(-max(e,0.)*42.);c=mix(c,k,smoothstep(-w,w,e));}
 return c;}
void main(){float ar=R.x/R.y;vec2 q=vec2(v.x*ar,1.-v.y);vec3 c;
 vec3 A=mundo(q,a[0],a[1],a[2],ta);
 if(modo==0)c=arcos(q,A,g);
 else if(modo==2)c=arcos(q,mundo(q,a[0],a[1],a[2],ta),g);
 else if(p<=0.)c=A;
 else{vec3 B=mundo(q,b[0],b[1],b[2],tb);
  vec2 d=q-O*vec2(ar,1.);float r=length(d),mx=length(max(O,1.-O)*vec2(ar,1.));
  float fx=.42*sin(3.14159*min(p*1.02,1.)),rr=mix(0.,mx,p*1.0),w=fwidth(r)*1.1;
  c=A;for(int i=0;i<7;i++){float R0=rr+fx*(1.-float(i)/7.)*(.35+p);float e=R0-r;if(R0<=.002)continue;
   c*=1.-.22*exp(-max(-e,0.)*24.)*step(e,0.);vec3 k=K[i*3+1]*(1.+.12*exp(-max(e,0.)*44.));c=mix(c,k,smoothstep(-w,w,e));}
  float e=rr-r;c*=1.-.22*exp(-max(-e,0.)*24.)*step(e,0.);c=mix(c,B*(1.+.14*exp(-max(e,0.)*30.)),smoothstep(-w,w,e)*step(.002,rr));}
 c+=(h(gl_FragCoord.xy)-.5)/170.;o=vec4(c,1);}`;
// objeto: a foto vira relevo com o mapa de profundidade e gira em perspectiva
const VO=`#version 300 es
in vec2 p;out vec2 v;uniform sampler2D D;uniform vec2 T,S;uniform vec4 G;uniform vec3 P;uniform float asp,rel,pano,tm,piv,som;
void main(){v=p;float z=texture(D,p).r;vec3 q=vec3((p.x-.5)*asp,.5-p.y,(z-.42)*rel*(1.-som));
 float y=p.y;if(pano>0.){float k=smoothstep(.12,1.,y);q.z+=pano*k*.022*sin(q.x*9.+y*5.-tm*1.7);q.x+=pano*k*.007*sin(y*7.-tm*1.5)+G.w*k*k;}
 float cy=cos(G.y),sy=sin(G.y),cx=cos(G.x),sx=sin(G.x),cz=cos(G.z),sz=sin(G.z);
 q=vec3(q.x*cy+q.z*sy,q.y,-q.x*sy+q.z*cy);q=vec3(q.x,q.y*cx-q.z*sx,q.y*sx+q.z*cx);
 q.y-=piv;q.xy=vec2(q.x*cz-q.y*sz,q.x*sz+q.y*cz);q.y+=piv;
 q*=P.z;float f=2.7/(2.7-q.z);vec2 n=q.xy*f;n+=vec2(som*.05,-som*.075)*P.z;
 gl_Position=vec4((n.x*2.)/T.x+P.x,n.y*2.+P.y,-q.z*.3+som*.6,1);}`;
const FO=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D M,D;uniform vec4 G;uniform float rel,som,asp,op;
void main(){if(som>0.){float a=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;a+=textureLod(M,v+vec2(cos(t),sin(t))*.022,4.5).a;}o=vec4(vec3(.05,0.,.08)*a/8.*.3,a/8.*.3)*op;return;}
 vec4 c=texture(M,v,-.4);if(c.a<.02)discard;vec2 e=vec2(.014,0);
 vec3 n=normalize(vec3((texture(D,v-e).r-texture(D,v+e).r)*rel/(.028*asp),(texture(D,v+e.yx).r-texture(D,v-e.yx).r)*rel/.028,1.4));
 float cy=cos(G.y),sy=sin(G.y);vec3 m=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);vec3 L=normalize(vec3(-.5,.62,.75));
 float d=dot(m,L)-dot(n,L);vec3 k=c.rgb*(1.+d*.62)+c.a*pow(max(dot(m,normalize(L+vec3(0,0,1))),0.),34.)*.05;o=vec4(clamp(k,0.,1.),c.a)*op;}`;
const cf=$('#fundo'),co=$('#obj');let F,O,uF,uO,nI=0;const TX={};
const HEX=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),RGB=C.map(c=>new Float32Array(c.c.flatMap(HEX)));
const KS=new Float32Array(C.slice(1,8).flatMap(c=>c.c.flatMap(HEX)));
function prog(g,vs,fs){const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())console.error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);g.useProgram(p);g.enableVertexAttribArray(0);const m={};return n=>n in m?m[n]:m[n]=g.getUniformLocation(p,n)}
const PR=['caixa','tenis','gato','vestido','camiseta','mochila','jeans','macacao'];
function liga(){F=cf.getContext('webgl2',{alpha:false,antialias:false});O=co.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:true});if(!F||!O){F=O=null;return}
 F.bindBuffer(F.ARRAY_BUFFER,F.createBuffer());F.bufferData(F.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),F.STATIC_DRAW);uF=prog(F,VS,FF);F.vertexAttribPointer(0,2,F.FLOAT,false,0,0);F.uniform3fv(uF('K[0]'),KS);
 const n=110,V=[],I=[];for(let y=0;y<=n;y++)for(let x=0;x<=n;x++)V.push(x/n,y/n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*(n+1)+x;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}nI=I.length;
 O.bindBuffer(O.ARRAY_BUFFER,O.createBuffer());O.bufferData(O.ARRAY_BUFFER,new Float32Array(V),O.STATIC_DRAW);O.bindBuffer(O.ELEMENT_ARRAY_BUFFER,O.createBuffer());O.bufferData(O.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),O.STATIC_DRAW);
 uO=prog(O,VO,FO);O.vertexAttribPointer(0,2,O.FLOAT,false,0,0);O.uniform1i(uO('M'),0);O.uniform1i(uO('D'),1);O.enable(O.BLEND);O.blendFunc(O.ONE,O.ONE_MINUS_SRC_ALPHA);O.enable(O.DEPTH_TEST);O.depthFunc(O.LEQUAL)}
const FT={};function sobe(k){if(!O||!FT[k])return;const g=O,t={asp:FT[k][0].naturalWidth/FT[k][0].naturalHeight};FT[k].forEach((im,i)=>{const x=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);if(i)g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);else{g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}t[i?'d':'m']=x});TX[k]=t}
for(const c of[cf,co]){c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>{liga();PR.forEach(sobe);mede()})}
/* ---------- medir ---------- */
function mede(){vw=raiz.clientWidth;vh=palco.offsetHeight||innerHeight;cel=vw<=760||vw<=vh;DPR=Math.min(devicePixelRatio||1,cel?2:1.75);filme.style.height=(FIM+1)*vh+'px';
 const e=Math.min(1,2560/(vw*DPR));for(const[c,k]of[[cf,cel?.75:.8],[co,1]]){c.width=Math.round(vw*DPR*e*k*qual);c.height=Math.round(vh*DPR*e*k*qual)}
 for(const q of palavras){q.p.style.transform='none';if(!q.w){const m=q.p.parentNode,d=m.style.display;m.style.display='block';q.w=q.p.offsetWidth;m.style.display=d}const k=Math.min(vw*(cel?.96:.95)/q.w,vh*(cel?.4:.74)/200);q.p.style.transform=`translate(${((vw-q.w*k)/2).toFixed(1)}px,-50%) translateY(${((cel?-.07*vh:0)+(q.o.y||0)*vh/100).toFixed(1)}px) scale(${k.toFixed(4)})`}
 for(const c of C)if(c.on===undefined)c.on=false}
/* ---------- quadro ---------- */
let cur=0,alvo=0,ult=0,atual=-1,pronto=false,vel=0,pen=0,pv=0,mx=0,my=0,mxa=0,mya=0;
const trilho=$('#trilho'),topo=$('#topo');let uy=0;
const KH=[[0,0,11,.62,0,-14],[.14,0,11,.62,0,-12],[.95,20,2,1.16,-6,20],[1.62,22,-4,1.22,-3,-8],[2.44,21,2,1.3,4,-24],[3.3,22,-4,1.36,7,16]];
function posObj(c,t){const o=c.o,e=rm?1:sai((t+.34)/.85),x=rm?0:ent((t-(c.d-.52))/.86),q=clamp((t+.1)/(c.d+.1));let X=o.x,Y=o.y,s=o.s,rz=o.r||0,ry=mix(o.a||0,o.b||0,q);
 if(c===C[0]){let i=0;while(i<KH.length-2&&t>KH[i+1][0])i++;const a=KH[i],b=KH[i+1],f=sm(t,a[0],b[0]);[X,Y,s,rz,ry]=[1,2,3,4,5].map(j=>mix(a[j],b[j],f));if(rm)ry*=.4;const g=rm?1:mola(entrada*1.15-.12);Y+=(1-g)*-95;rz+=(1-g)*24;ry+=(1-g)*70;
  if(cel){const z=sm(t,.14,.95);X=mix(0,9,z);Y=mix(9,-17,z);s*=mix(.72,.5,z)}}
 else if(cel){X*=.25;Y=c.fim?16:Y-(c.pano?11:9);s*=c.fim?.55:c.k==='tenis'?.5:c.pano?.6:.56}
 const l=C.indexOf(c)%2?1:-1;Y+=(1-e)*112-x*118;X+=(1-e)*l*-16+x*l*12;rz+=(1-e)*l*-24+x*l*16;ry+=(1-e)*l*-75+x*l*70;return[X,Y,s*mix(.7,1,e),rz,ry]}
function pinta(c,t,limpa){const T=TX[c.k];if(!T)return;const g=O,[X,Y,s,rz,ry]=posObj(c,t),rad=Math.PI/180,pano=c.pano?1:0,H=pano?.5:0;
 g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,T.m);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,T.d);
 const asp=T.asp,rel=(c.k==='caixa'?.42:pano?.17:.34)*Math.min(1,asp);
 g.uniform2f(uO('T'),vw/vh,1);g.uniform3f(uO('P'),X/50*(1),-Y/50,s);g.uniform1f(uO('asp'),asp);g.uniform1f(uO('rel'),rel);g.uniform1f(uO('pano'),rm?0:pano);g.uniform1f(uO('tm'),tempo);g.uniform1f(uO('piv'),H);g.uniform1f(uO('op'),1);
 g.uniform4f(uO('G'),(mya*5+(rm?0:Math.sin(tempo*.9)*1.2))*rad,(ry+mxa*9)*rad,(-rz+(pano?pen*16:pen*4))*rad,pano?pen*.10:0);
 for(const q of[1,0]){g.uniform1f(uO('som'),q);g.depthMask(!q);g.drawElements(g.TRIANGLES,nI,g.UNSIGNED_SHORT,0)}g.clear(g.DEPTH_BUFFER_BIT)}
const OR=[[.5,1.1],[.5,1.1],[-.05,1.05],[1.05,1.05],[.5,1.1],[-.05,-.05],[1.05,-.05],[.5,1.1],[.5,1.1]];
function desenha(u){let i=N-1;while(i>0&&u<C[i].s)i--;let j=i;if(i<N-1&&u>C[i+1].s-M)j=i+1;let q=j>0?clamp((u-(C[j].s-M))/(2*M)):1;if(rm){if(j>0&&q<.5)j--;q=1}
 const A=C[Math.max(0,j-1)],B=C[j];
 C.forEach((c,n)=>{const t=u-c.s,on=rm?n===j:t>-M-.02&&t<c.d+M+.06;if(on!==c.on){c.on=on;c.a.classList.toggle('on',on);c.b.classList.toggle('on',on)}if(on){const s=t-c.d/2;for(const f of c.fx)f(s,t)}});
 const v=q<.5&&j>0?j-1:j;if(v!==atual){atual=v;raiz.style.setProperty('--topo',C[v].tx);[...trilho.children].forEach((a,n)=>n+1===v?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));if(!F)palco.style.background=`radial-gradient(circle at 50% 50%,${C[v].c.join(',')})`}
 if(!F)return;
 const g=F;g.viewport(0,0,cf.width,cf.height);g.uniform2f(uF('R'),cf.width,cf.height);g.uniform2f(uF('Q'),vw/vh/2,cel?.42:.5);g.uniform1f(uF('tm'),tempo);
 let modo=1,arc=0,ca=j>0?j-1:0,cb=j,p=j>0?sm(q,.02,.98):0;
 if(j===0){modo=0;ca=0;arc=(rm?1:mola(entrada*1.05))*mix(1,1.12,sm(u,0,.9));}
 if(j===1){modo=0;ca=1;arc=1.12*(1-sm(q,.0,.95))}
 if(j===N-1){modo=2;ca=N-2;arc=rm?1:mix(0,1,sai(q*.98))*(1+.06*sm(u-B.s,M,1.2))}
 if(modo===1&&(q>=1)){ca=j;p=0}
 g.uniform1i(uF('modo'),modo);g.uniform1f(uF('g'),arc);g.uniform1f(uF('p'),p);g.uniform2f(uF('O'),...OR[j]);g.uniform3fv(uF('a[0]'),RGB[ca]);g.uniform3fv(uF('b[0]'),RGB[cb]);g.uniform1i(uF('ta'),C[ca].t);g.uniform1i(uF('tb'),C[cb].t);g.drawArrays(g.TRIANGLES,0,3);
 const o=O;o.viewport(0,0,co.width,co.height);o.depthMask(true);o.clearColor(0,0,0,0);o.clear(o.COLOR_BUFFER_BIT|o.DEPTH_BUFFER_BIT);
 if(rm)pinta(B,u-B.s);else{if(j>0&&q<1)pinta(A,u-A.s);pinta(B,u-B.s)}}
function laco(ts){requestAnimationFrame(laco);const bruto=ts-ult,dt=Math.min(.05,bruto/1000||.016);ult=ts;if(pronto&&bruto<250){lento+=bruto;if(++qn>=45){if(lento/qn>23&&qual>.5){qual=Math.max(.5,qual*.8);mede()}lento=qn=0}}alvo=clamp(scrollY/vh,0,FIM);
 if(pronto&&entrada<1)entrada=Math.min(1,entrada+dt/1.7);
 const an=cur;if(rm)cur=alvo;else{const d=alvo-cur;if(Math.abs(d)>3)cur=alvo-Math.sign(d)*3;cur+=(alvo-cur)*(1-Math.exp(-dt*6.5));if(Math.abs(alvo-cur)<.0003)cur=alvo;tempo+=dt}
 // pendulo: os cabides balancam com a rolagem
 const ac=rm?0:clamp((cur-an)/dt,-3,3);pv+=((ac*.34-pen)*62-pv*5.2)*dt;pen+=pv*dt;mxa+=(mx-mxa)*(1-Math.exp(-dt*5));mya+=(my-mya)*(1-Math.exp(-dt*5));
 const d=scrollY/vh,fora=d>FIM+.45;trilho.style.opacity=fora||d<.3?0:1;trilho.style.visibility=fora||d<.3?'hidden':'visible';const dp=d>FIM+.93;topo.classList.toggle('dp',dp);if(!dp||scrollY<uy-3)topo.classList.remove('some');else if(scrollY>uy+3)topo.classList.add('some');uy=scrollY;if(dp)atual=-1;
 if(d<FIM+1.02)desenha(cur);
 if(d>FIM+.93)raiz.style.setProperty('--topo',INK)}
if(matchMedia('(hover:hover)').matches&&!rm)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
/* ---------- navegacao ---------- */
const irPara=n=>{const c=C[n];scrollTo({top:n?(c.s+.95)*vh:0,behavior:'instant'})};
C.slice(1,8).forEach((c,n)=>{const a=el('a','',trilho);a.href='#cor-'+(n+1);a.style.setProperty('--c',c.cor);el('span','',a).textContent=c.n;a.addEventListener('click',e=>{e.preventDefault();irPara(n+1)})});
$('#marca').addEventListener('click',e=>{e.preventDefault();irPara(0)});
/* ---------- depois do filme ---------- */
const FX=[['tenis','Calçados','Pergunte pelo número','calçados. O número é: ',BR,-14],['gato','Brinquedos','Diga a idade','brinquedos. A idade da criança é: ',INK,6],['vestido','Adulto','Preço de outlet','roupa adulta. O tamanho é: ',INK,0],['camiseta','Infantil','Pergunte pelo tamanho','roupa infantil. O tamanho é: ','#0c3312',0],['mochila','Acessórios','Para dar de presente','acessórios. É para: ',INK,5],['jeans','Jeans','Pergunte pelas marcas','jeans. O tamanho é: ',BR,0],['macacao','Bebê','Do recém-nascido em diante','roupa de bebê. A idade é: ',BR,0]];
FX.forEach(([k,n,s,z,t,r],i)=>{const a=el('a','',$('#faixas'));a.href=zap('Oi! Quero ver '+z);a.target='_blank';a.rel='noopener';a.style.cssText=`--c:${C[i+1].cor};--t:${t};--r:${r}deg`;const m=el('img','',a);m.src=`a/t_${k}.webp`;m.alt='';m.loading='lazy';const d=el('span','n',a);d.append(n);el('small','',d).textContent=s});
$('.est').innerHTML=ic('estrela').repeat(5);
try{const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()),g=t=>f.find(x=>x.type===t).value,D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),h=+g('hour')+g('minute')/60,F=D===0?0:D===6?14:18;
document.querySelectorAll('dl [data-d]').forEach(d=>d.classList.toggle('hj',d.dataset.d.includes(D)));const fer=x=>['1/1','4/21','5/1','9/7','10/12','11/2','11/15','11/20','12/25'].includes(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',month:'numeric',day:'numeric'}).format(Date.now()+x*864e5));if(!fer(0)&&!fer(1))$('#status').textContent=F&&h>=10&&h<F?`Pelo horário normal, aberta agora até as ${F}h.`:F&&h<10?'Pelo horário normal, abre hoje às 10h.':`Fechada agora. Abre ${D===6?'segunda':'amanhã'} às 10h.`}catch(e){}
/* ---------- carga ---------- */
history.scrollRestoration='manual';
window.AI={C,FIM,crava:u=>{scrollTo({top:u*vh,behavior:'instant'});cur=alvo=u},pos:()=>cur,pronto:()=>pronto&&entrada>=1};
async function comeca(){const sv=$('#carga svg'),arcs=C.slice(1,8).map((c,i)=>{const r=95-i*9.4,p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',`M${100-r} 104A${r} ${r} 0 0 1 ${100+r} 104`);p.setAttribute('pathLength',1);p.style.cssText=`stroke:${c.cor};stroke-dasharray:1;stroke-dashoffset:1`;sv.append(p);return p});
 let feitos=0,tot=0;const conta=p=>{tot++;return p.catch(()=>{}).then(()=>feitos++)};
 const L=PR.map(k=>conta(Promise.all(['m_','d_'].map(x=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='a/'+x+k+'.webp'}))).then(r=>{FT[k]=r})));
 const fo=conta(Promise.race([document.fonts.load('700 20px Fr'),new Promise(r=>setTimeout(r,4000))]));imgs.forEach(i=>conta(i.decode?i.decode():Promise.resolve()));
 let m=0;const t0=performance.now();await new Promise(ok=>{const v=()=>{m+=(feitos/tot-m)*.14;arcs.forEach((a,i)=>a.style.strokeDashoffset=1-clamp(m*1.7-i*.1));if((feitos>=tot&&m>.985)||performance.now()-t0>25000)return ok();requestAnimationFrame(v)};v()});
 await fo;try{liga()}catch(e){console.error(e);F=O=null}PR.forEach(sobe);mede();if(!O){co.style.display='none';C.forEach(c=>{if(c.fim)return;const i=foto(c.a,'t_'+c.k);i.style.height=c.o.s*80+'vh';c.fx.push((s,t)=>poe(i,c.o.x,c.o.y-s*8,1,c.o.r||0))})}
 requestAnimationFrame(laco);$('#carga').classList.add('foi');setTimeout(()=>{pronto=true},rm?0:240);setTimeout(()=>$('#carga').remove(),1000)}
let rz;addEventListener('resize',()=>{const u=alvo,w=vw;clearTimeout(rz);rz=setTimeout(()=>{if(cel&&raiz.clientWidth===w&&palco.offsetHeight===vh)return;const no=scrollY<=(FIM+1)*vh;mede();if(no)scrollTo({top:u*vh,behavior:'instant'})},120)});
comeca().catch(e=>{console.error(e);$('#carga')?.remove();pronto=true})})();
