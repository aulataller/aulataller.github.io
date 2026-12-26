/* Núcleo del armador: sorteo con semilla, escritura de números y fórmulas, dibujos en una tinta y registro de libros.
   Cada libro (m1.js a m5.js) llama a GEN.libro(número, capítulos, k => lista). Cada ejercicio de la lista es
   [capítulo, nivel 1 a 3, título, r => ({q: consigna, r: respuesta, ok: control de la cuenta})].
   El id es "capítulo.orden dentro del capítulo": los nuevos van siempre al final de su capítulo, para no cambiar los que ya están guardados. */
(function(G){
const azar=s=>{let a=s>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const r={n:f,e:(a,b)=>a+Math.floor(f()*(b-a+1)),de:l=>l[Math.floor(f()*l.length)],mez:l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l},
  busca:(g,c)=>{for(let i=0;i<5000;i++){const v=g();if(c(v))return v}throw Error('sin caso')},
  z:(a,b)=>r.busca(()=>r.e(a,b),x=>x!==0),                              // entero distinto de 0
  otro:(a,b,...no)=>r.busca(()=>r.e(a,b),x=>!no.includes(x))};return r}; // entero que no sea ninguno de esos
/* cuentas */
const mcd=(a,b)=>b?mcd(b,a%b):Math.abs(a), mcm=(a,b)=>a/mcd(a,b)*b;
const primos=n=>{const o=[];for(let q=2;n>1;q++)while(n%q===0){o.push(q);n/=q}return o};
const fac=n=>n<2?1:n*fac(n-1), com=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r)}, vr=(n,k)=>{let v=1;for(let i=0;i<k;i++)v*=n-i;return v};
const sum=l=>l.reduce((a,b)=>a+b,0), med=l=>{const s=[...l].sort((a,b)=>a-b),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
const rad=g=>g*Math.PI/180, gra=x=>x*180/Math.PI, sen=g=>Math.sin(rad(g)), cos=g=>Math.cos(rad(g)), tg=g=>Math.tan(rad(g));
const cerca=(a,b,e=1e-6)=>Math.abs(a-b)<=e*Math.max(1,Math.abs(a),Math.abs(b));
const TERNAS=[];for(let a=3;a<70;a++)for(let b=a+1;b<100;b++){const c=Math.sqrt(a*a+b*b);if(Number.isInteger(c)&&c<=100)TERNAS.push([a,b,c])} // ternas pitagóricas
/* números y letras */
const N=(x,d=6)=>{x=+(+x).toFixed(d);const n=x<0,[e,c]=String(Math.abs(x)).split('.');return(n?'−':'')+e.replace(/\B(?=(\d{3})+$)/g,'.')+(c?','+c:'')};
const $=x=>x<0?'−$'+N(-x,2):'$'+N(x,2), P=x=>x<0?`(${N(x)})`:N(x), I=s=>`<i>${s}</i>`, X=I('x'), Y=I('y');
const F=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const Q=(a,b=1)=>{const g=mcd(a,b)*(b<0?-1:1);a/=g;b/=g;return b===1?N(a):(a<0?'−':'')+F(N(Math.abs(a)),N(b))};
const PQ=(a,b=1)=>a*b<0?`(${Q(a,b)})`:Q(a,b);                             // fracción con paréntesis si es negativa
const pw=(b,e)=>`${b}<sup>${typeof e==='number'?N(e):e}</sup>`, sb=(a,b)=>`<i>${a}</i><sub>${b}</sub>`;
const R=(s,n)=>`<span class="raiz">${n?`<sup>${n}</sup>`:''}√<span class="rz">${typeof s==='number'?N(s):s}</span></span>`;
const saca=(n,i=2)=>{let k=1;for(let q=2;q**i<=n;q++)while(n%q**i===0){n/=q**i;k*=q}return[k,n]}; // raíz i de n = k por raíz i de m
const RS=(n,c=1,i=2)=>{const[k,m]=saca(n,i),t=k*c;return m===1?N(t):(t===1?'':t===-1?'−':N(t))+R(m,i>2?i:0)}; // c·√n simplificada
const O=(...l)=>`<ol>${l.map(x=>`<li>${x}</li>`).join('')}</ol>`, p=s=>`<p>${s}</p>`;
const S=(b,k=0)=>b===0?'':(b<0?' − ':' + ')+N(Math.abs(b));               // término suelto con su signo
const T=(a,v=X)=>a===1?v:a===-1?'−'+v:N(a)+v;                             // coeficiente y letra
const RG=(a,b,v=X)=>a===0?N(b):T(a,v)+S(b);                               // ax + b
const T2=(a,v=X)=>a===0?'':(a<0?' − ':' + ')+T(Math.abs(a),v);
const pol=(l,v=X)=>{let s='';l.forEach((c,i)=>{const g=l.length-1-i;if(!c)return;const m=g?(g>1?pw(v,g):v):'',a=Math.abs(c);s+=(s?(c<0?' − ':' + '):c<0?'−':'')+(m?(a===1?'':N(a))+m:N(a))});return s||'0'}; // coeficientes de mayor a menor grado
const ev=(l,x)=>l.reduce((s,c)=>s*x+c,0), por=(a,b)=>{const o=Array(a.length+b.length-1).fill(0);a.forEach((x,i)=>b.forEach((y,j)=>o[i+j]+=x*y));return o};
const bi=(r,v=X)=>r===0?v:`(${v}${S(-r)})`;                               // factor (x − r)
const pt=(...l)=>`(${l.map(x=>typeof x==='string'?x:N(x)).join('; ')})`;
const pot=(n,x='×')=>{const m={};primos(n).forEach(q=>m[q]=(m[q]||0)+1);return Object.entries(m).map(([b,e])=>e>1?`${b}<sup>${e}</sup>`:b).join(` ${x} `)};
const cien=(a,e)=>`${N(a)} × ${pw(10,e)}`;                                // notación científica
const pct=(x,d=1)=>N(x*100,d)+' %';
const NC=(n,k)=>`<span class="nc"><svg class="pa" viewBox="0 0 5 30" width="5" height="30"><path d="M4.4 1Q-1.6 15 4.4 29"/></svg><span class="nk"><span>${n}</span><span>${k}</span></span><svg class="pa" viewBox="0 0 5 30" width="5" height="30"><path d="M.6 1Q6.6 15 .6 29"/></svg></span>`;
const LL=(nom,filas)=>{const h=filas.length*27;return`<div class="llave"><span>${nom} =</span><svg class="pa" viewBox="0 0 9 ${h}" width="9" height="${h}"><path d="M8.4 1C3 1 7 ${h/2-1} .8 ${h/2}C7 ${h/2+1} 3 ${h-1} 8.4 ${h-1}"/></svg><span class="ramas">${filas.map(([a,b])=>`<span>${a}</span><span>${b}</span>`).join('')}</span></div>`}; // función por partes o sistema
const SI=(...ec)=>`<div class="llave"><svg class="pa" viewBox="0 0 9 ${ec.length*25}" width="9" height="${ec.length*25}"><path d="M8.4 1C3 1 7 ${ec.length*12.5-1} .8 ${ec.length*12.5}C7 ${ec.length*12.5+1} 3 ${ec.length*25-1} 8.4 ${ec.length*25-1}"/></svg><span class="ecs">${ec.map(e=>`<span>${e}</span>`).join('')}</span></div>`;
const LIM=(a,v=X)=>`<span class="lim"><span>lím</span><span>${v} → ${a}</span></span> `;
const hora=m=>`${Math.floor(m/60)%24}:${String(m%60).padStart(2,'0')}`, dur=m=>[Math.floor(m/60)?Math.floor(m/60)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ');
const lista=l=>l.length<2?String(l[0]):l.slice(0,-1).join(', ')+(/^(i|hi)/i.test(l[l.length-1])?' e ':' y ')+l[l.length-1];
const pl=(n,u,v)=>`${N(n)} ${n===1?u:v||u+'s'}`;
/* dibujo en una tinta, con medidas de la hoja */
const svg=(w,h,c)=>`<div class="fig"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${c}</svg></div>`;
const f1=v=>+(+v).toFixed(1);
const tx=(x,y,s,c='')=>`<text x="${f1(x)}" y="${f1(y)}" class="${c}">${s}</text>`, ln=(a,b,c,d,k='fino')=>`<path class="${k}" d="M${f1(a)} ${f1(b)}L${f1(c)} ${f1(d)}"/>`;
const ci=(x,y,q=4,c='pto')=>`<circle class="${c}" cx="${f1(x)}" cy="${f1(y)}" r="${q}"/>`, re=(x,y,w,h,c='gc')=>`<rect class="${c}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"/>`;
const ca=(ps,c='gr',cierra=true)=>`<path class="${c}" d="M${ps.map(q=>q.map(f1).join(' ')).join('L')}${cierra?'Z':''}"/>`;
function ejes(w,h,x0,x1,y0,y1,{px=1,py=1,nx='',ny='',cad=1,cay=1}={}){ // cuadrícula, ejes y números. k.f dibuja una función recortada; k.pt, un punto
  const m=34,W=w-m-14,H=h-22-24,ux=v=>+(m+(v-x0)/(x1-x0)*W).toFixed(1),uy=v=>+(22+H-(v-y0)/(y1-y0)*H).toFixed(1);let s='';
  for(let v=x0;v<=x1+1e-9;v+=px)s+=ln(ux(v),uy(y0),ux(v),uy(y1),'cua');for(let v=y0;v<=y1+1e-9;v+=py)s+=ln(ux(x0),uy(v),ux(x1),uy(v),'cua');
  s+=ln(ux(x0),uy(0),ux(x1)+7,uy(0),'ejes')+ln(ux(0),uy(y0),ux(0),uy(y1)-7,'ejes');
  for(let v=x0,i=0;v<=x1+1e-9;v+=px,i++)if(Math.abs(Math.round(v/px))%cad===0&&(Math.abs(v)>1e-9||x0===0))s+=tx(ux(v),uy(0)+15,N(v),'ch');for(let v=y0;v<=y1+1e-9;v+=py)if(Math.abs(Math.round(v/py))%cay===0&&Math.abs(v)>1e-9)s+=tx(ux(0)-5,uy(v)+4,N(v),'ch der');
  s+=tx(ux(x1)+8,uy(0)-6,nx,'ch der')+tx(ux(0)+7,14,ny,'ch izq');
  const f=(g,a=x0,b=x1,c='traz',n=240)=>{let d='',ab=true,an;for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,v=g(u),fu=!isFinite(v)||v<y0-1e-9||v>y1+1e-9;if(fu||(an!==undefined&&Math.abs(v-an)>(y1-y0)*.7)){ab=true;an=fu?undefined:v;if(fu)continue}d+=(ab?'M':'L')+ux(u)+' '+uy(v);ab=false;an=v}return`<path class="${c}" d="${d}"/>`};
  const punto=(x,y,t='',dx=8,dy=-8,c='pto')=>ci(ux(x),uy(y),4,c)+(t?tx(ux(x)+dx,uy(y)+dy,t,'ng halo '+(dx<0?'der':dx>0?'izq':'')):'');
  return{s,ux,uy,f,pt:punto}}
const plano=(f,{x=[-6,6],y=[-6,6],w=300,h=280,...o}={})=>{const g=ejes(w,h,x[0],x[1],y[0],y[1],{nx:'<tspan class="it">x</tspan>',ny:'<tspan class="it">y</tspan>',cad:2,cay:2,...o});return svg(w,h,g.s+f(g))};
const tab=(filas,cab=true)=>`<table>${filas.map((f,i)=>`<tr>${f.map(c=>i===0&&cab?`<th>${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const tabF=filas=>`<table>${filas.map(f=>`<tr>${f.map((c,j)=>j?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table>`; // rótulos en la primera columna
const recta=(a,b,marcas,o={})=>{const w=o.w||340,u=v=>18+(v-a)/(b-a)*(w-36),pa=o.paso||1;let s=ln(6,34,w-6,34,'ejes');for(let v=a;v<=b+1e-9;v+=pa)s+=ln(u(v),30,u(v),38,'ejes')+(o.rot&&!o.rot(+v.toFixed(6))?'':tx(u(v),54,N(v)));return svg(w,60,s+marcas.map(([v,t,c])=>ci(u(v),34,4.5,c||'pto')+tx(u(v),20,t,'ng')).join('')+(o.mas?o.mas(u):''))};
const barras=(et,v,{w=330,h=150,py,ny='',nx='',junto=false}={})=>{const mx=Math.max(...v),pa=py||[1,2,5,10,20,25,50,100,200,500].find(q=>mx/q<=6)||1000,top=Math.ceil(mx/pa)*pa,H=h-46,W=w-48,a=W/v.length,uy=q=>22+H-q/top*H;let s='';for(let q=0;q<=top;q+=pa)s+=ln(38,uy(q),w-8,uy(q),'cua')+tx(33,uy(q)+4,N(q),'ch der');s+=v.map((q,i)=>re(38+a*(i+(junto?0:.18)),uy(q),a*(junto?1:.64),uy(0)-uy(q),'gc')).join('')+ln(38,uy(0),w-6,uy(0),'ejes')+ln(38,uy(0),38,14,'ejes')+tx(44,12,ny,'ch izq');
  s+=junto?et.map((t,i)=>tx(38+a*i,uy(0)+15,t,'ch')).join(''):et.map((t,i)=>tx(38+a*(i+.5),uy(0)+15,t,'ch')).join('');return svg(w,h+(nx?14:0),s+(nx?tx(38+W/2,h+10,nx,'ch'):''))};
const tri=(A,B,C,{a='',b='',c='',nA='A',nB='B',nC='C',w=300,rec='',an={}}={})=>{ // triángulo a escala; a, b y c, rótulos de los lados opuestos; an, rótulos de los ángulos
  const ps=[A,B,C],mx=Math.max(...ps.map(q=>q[0])),mn=Math.min(...ps.map(q=>q[0])),My=Math.max(...ps.map(q=>q[1])),my=Math.min(...ps.map(q=>q[1])),k=Math.min((w-90)/(mx-mn),150/(My-my)),z=ps.map(([x,y])=>[45+(w-90-(mx-mn)*k)/2+(x-mn)*k,24+(My-y)*k]),g=[(z[0][0]+z[1][0]+z[2][0])/3,(z[0][1]+z[1][1]+z[2][1])/3],h=(My-my)*k+48;
  const fu=(q,d)=>{const L=Math.hypot(q[0]-g[0],q[1]-g[1])||1;return[q[0]+(q[0]-g[0])/L*d,q[1]+(q[1]-g[1])/L*d+5]},mi=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];
  const lad=(u,v,o,t)=>{if(!t)return'';const m=mi(u,v),dx=v[0]-u[0],dy=v[1]-u[1],L=Math.hypot(dx,dy);let nx=-dy/L,ny=dx/L;if((o[0]-m[0])*nx+(o[1]-m[1])*ny>0){nx=-nx;ny=-ny}return tx(m[0]+nx*10,m[1]+ny*13+5,t,nx>.4?'izq':nx<-.4?'der':'')};
  let s=ca(z,'gr');if(rec!==''){const i='ABC'.indexOf(rec),v=z[i],[u,q]=z.filter((_,j)=>j!==i),e=(t)=>{const L=Math.hypot(t[0]-v[0],t[1]-v[1]);return[(t[0]-v[0])/L*11,(t[1]-v[1])/L*11]},m=e(u),n=e(q);s+=ca([[v[0]+m[0],v[1]+m[1]],[v[0]+m[0]+n[0],v[1]+m[1]+n[1]],[v[0]+n[0],v[1]+n[1]]],'fino nada',false)}
  s+=lad(z[1],z[2],z[0],a)+lad(z[0],z[2],z[1],b)+lad(z[0],z[1],z[2],c);[nA,nB,nC].forEach((t,i)=>{const q=fu(z[i],14);s+=tx(q[0],q[1],t,'ng')});
  Object.entries(an).forEach(([v,t])=>{const i='ABC'.indexOf(v),L=Math.hypot(z[i][0]-g[0],z[i][1]-g[1]),d=Math.min(34,L*.42);s+=tx(z[i][0]+(g[0]-z[i][0])/L*d,z[i][1]+(g[1]-z[i][1])/L*d+5,t)});return svg(w,h,s)};
/* que un número no quede separado de su unidad ni una cuenta partida después del signo */
const junto=t=>t.replace(/([=+−×÷·<>≤≥≈]|&lt;|&gt;) (?=\S)/g,'$1\u00a0').replace(/(\S) ([×÷·]\u00a0)/g,'$1\u00a0$2').replace(/; (?=[^;()<> ]{1,7}[)\]])/g,';\u00a0').replace(/(\d) (L|m|cm|mm|dm|cm²|cm³|m²|m³|mL|g|kg|km|km\/h|m\/s|s|h|°C|%|min|minutos|horas|días|años)(?![\wáéíóúñ²³/])/g,'$1\u00a0$2');
// una fórmula y el signo de puntuación que la sigue van en el mismo renglón
const pega=t=>{let o='',i=0;const re=/<span class="(?:fr|raiz|nc)">/g;let m;while(m=re.exec(t)){const e=/<(\/?)span[^>]*>/g;e.lastIndex=re.lastIndex;let n=1,x;while(n&&(x=e.exec(t)))n+=x[1]?-1:1;const f=e.lastIndex,s=t.slice(f).match(/^[.,;:?)]+/);if(s){o+=t.slice(i,m.index)+'<span class="nq">'+t.slice(m.index,f)+s[0]+'</span>';i=f+s[0].length}re.lastIndex=f}return o+t.slice(i)};
const K={azar,mcd,mcm,primos,fac,com,vr,sum,med,rad,gra,sen,cos,tg,cerca,TERNAS,N,$,P,I,X,Y,F,Q,PQ,pw,sb,R,saca,RS,O,p,S,T,RG,T2,pol,ev,por,bi,pt,pot,cien,pct,NC,LL,SI,LIM,hora,dur,lista,pl,svg,tx,ln,ci,re,ca,ejes,plano,tab,tabF,recta,barras,tri};
const libros={};
const libro=(n,CAP,f)=>{const cu={};libros[n]={n,CAP,gen:f(K).map(([cap,niv,tit,g])=>({id:cap+'.'+(cu[cap]=(cu[cap]||0)+1),cap,niv,tit,f:g}))}};
// Algunos sorteos dan un caso que no sirve (null): se prueba con la semilla siguiente.
const hacer=(l,id,s)=>{const g=libros[l].gen.find(x=>x.id===id);if(!g)throw Error(l+':'+id);for(let k=0;k<400;k++){const v=g.f(azar(s*1009+k*7919+13));if(v)return{...v,q:pega(junto(v.q)),r:pega(junto(v.r))}}throw Error(l+':'+id)};
G.GEN={libros,libro,hacer,K};if(typeof module!=='undefined')module.exports=G.GEN;
})(typeof globalThis!=='undefined'?globalThis:this);
