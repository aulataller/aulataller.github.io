#!/usr/bin/env python3
"""Arma el sitio de los juegos.
   python3 tools/armar.py CARPETA_DE_PDF [--base https://...]
CARPETA_DE_PDF tiene N_grado/CC_Nombre.pdf y N_grado/Juegos_N_grado.pdf.
--base es la dirección pública: solo la usan los QR y la vista previa al compartir. Todos los enlaces internos son relativos.
Necesita segno, pillow y pdftoppm (poppler)."""
import argparse,html,json,pathlib,re,shutil,subprocess,tempfile,unicodedata
from concurrent.futures import ThreadPoolExecutor
import segno
from PIL import Image
ap=argparse.ArgumentParser(); ap.add_argument('pdf'); ap.add_argument('--base',default='https://aperisse.com.ar/juegos-primaria/')
A=ap.parse_args(); BASE=A.base.rstrip('/')+'/'; PDF=pathlib.Path(A.pdf); S=pathlib.Path(__file__).resolve().parent.parent
J=json.loads((S/'tools/juegos.json').read_text())
AVISO='© 2026 Alexis Marcelo Perissé. Uso libre en el aula, prohibida su venta.'
GC={1:'#007F8C',2:'#C24600',3:'#1450A8',4:'#6A2C9E',5:'#0A8048',6:'#D61F6E',7:'#D0112B'}
def slug(s):
    s=re.sub(r'(?<=\d)\.(?=\d)','',s)
    return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip('-')
def lum(c):
    v=[int(c[i:i+2],16)/255 for i in(1,3,5)]; v=[x/12.92 if x<=.03928 else((x+.055)/1.055)**2.4 for x in v]
    return .2126*v[0]+.7152*v[1]+.0722*v[2]
def osc(c,k): return '#'+''.join(f'{int(int(c[i:i+2],16)*k):02x}' for i in(1,3,5))
def colores(c):
    """c: fondo; t: letra sobre ese fondo; k: el color oscurecido hasta leerse sobre blanco."""
    t='#fff' if 1.05/(lum(c)+.05)>=4.5 else '#151515'; k=c
    while 1.05/(lum(k)+.05)<4.5: k=osc(k,.92)
    return f'--c:{c};--co:{osc(c,.72)};--t:{t};--k:{k}'
def plano(s): return re.sub(r'<[^>]+>','',re.sub(r'<span class="fr"><i>(\d+)</i><i>(\d+)</i></span>',r'\1/\2',s))
CSS='''*{box-sizing:border-box;min-width:0}:root{color-scheme:only light;--n:#22252e;--g:#5a6070}
body{margin:0;background:#fff;color:var(--n);font:18px/1.45 Figtree,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3,.btn,.gr b{font-family:Fredoka,system-ui,sans-serif;font-weight:600;line-height:1.12;text-wrap:balance}h1,h2,h3,p{margin:0}
a{color:inherit}:focus-visible{outline:3px solid #22252e;outline-offset:3px}
header{background:var(--c);border-bottom:7px solid var(--co);color:var(--t);padding:12px 18px 24px}header>div,main{max-width:940px;margin:0 auto}header>div{max-width:904px}
header :focus-visible{outline-color:currentColor}
.mig{display:flex;flex-wrap:wrap;gap:0 18px;font-weight:600;font-size:16px;margin-bottom:12px}.mig a{display:inline-flex;align-items:center;min-height:44px;text-underline-offset:4px}
h1{font-size:clamp(34px,7vw,54px)}header h1+p{margin-top:10px;font-size:clamp(18px,2.4vw,21px);max-width:38em}
main{padding:26px 18px 50px}h2{font-size:26px;margin:32px 0 12px;color:var(--k)}
.btn{display:flex;align-items:center;justify-content:center;min-height:56px;padding:12px 22px;border-radius:18px;font-size:20px;text-align:center;text-decoration:none;background:var(--c);color:var(--t);border-bottom:6px solid var(--co)}.btn:hover{filter:brightness(1.07)}
.btn+p,.nota{font-size:16px;color:var(--g);margin-top:10px}
.juegos,.grados{list-style:none;margin:0;padding:0;display:grid;gap:16px}
.ju{display:grid;grid-template-columns:104px 1fr;height:100%;text-decoration:none;border:3px solid var(--c);border-radius:20px;overflow:hidden;background:#fff}
.ju .v{background:var(--c);padding:10px 10px 0;overflow:hidden;display:flex}.ju img{display:block;width:100%;height:118px;object-fit:cover;object-position:top;border-radius:5px 5px 0 0;background:#fff;align-self:flex-end}
.ju div{padding:12px 14px 14px}.ju h3{font-size:22px;color:var(--k)}.ju p{font-size:16px;line-height:1.35;margin-top:4px}.ju small{display:block;font-size:15px;font-weight:600;color:var(--g);margin-top:6px}.ju:hover h3,.gr:hover b{text-decoration:underline;text-underline-offset:4px}
.gr{display:block;height:100%;text-decoration:none;background:var(--c);color:var(--t);border-bottom:7px solid var(--co);border-radius:22px;padding:16px 20px 18px}.gr b{font-size:30px;display:block}.gr span{font-size:16px;line-height:1.4;display:block;margin-top:6px}
.dat{display:grid;gap:14px 28px;margin:0}.dat dt{font-weight:700;color:var(--k);font-size:16px}.dat dd{margin:0}
ol.pa{margin:0;padding:0;list-style:none;counter-reset:n}.pa li{counter-increment:n;position:relative;padding:4px 0 10px 46px}.pa li::before{content:counter(n);position:absolute;left:0;top:2px;width:32px;height:32px;border-radius:11px;display:grid;place-items:center;background:var(--c);color:var(--t);font:600 18px/1 Fredoka,sans-serif}
.hojas{display:flex;gap:14px;overflow-x:auto;padding:4px 4px 14px;margin:0 -4px;scroll-snap-type:x proximity}.hojas img{display:block;flex:none;width:min(62vw,250px);height:auto;border:1px solid #c9cdd6;border-radius:6px;scroll-snap-align:start}
.fr{display:inline-block;vertical-align:middle;text-align:center;font-size:.8em;line-height:1.1;margin:0 .15em}.fr i{display:block;font-style:normal;padding:0 .15em}.fr i+i{border-top:1.5px solid}
.sig{display:grid;gap:10px;margin-top:36px}.sig a{display:flex;align-items:center;min-height:52px;padding:10px 16px;border:3px solid #d5d9e2;border-radius:16px;font-weight:600;text-decoration:none}.sig a:hover{border-color:var(--k)}
footer{border-top:1px solid #d5d9e2;padding:20px 18px 34px;text-align:center;font-size:16px;color:var(--g)}
@media(min-width:720px){.juegos,.grados,.sig{grid-template-columns:1fr 1fr}.dat{grid-template-columns:1fr 1fr}.sig a:last-child{justify-content:flex-end;text-align:right}.abrir{max-width:420px}}
@media print{.hojas,.sig,.btn{display:none}}'''
FU='<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&family=Figtree:wght@400;600;700&display=swap">'
def pagina(ruta,titulo,desc,color,cab,cuerpo,img=None):
    n=ruta.count('/'); r='../'*n; d=S/ruta; d.mkdir(parents=True,exist_ok=True); e=lambda s:html.escape(plano(s))
    og=f'<meta property="og:image" content="{BASE}{img}">' if img else ''
    cab,cuerpo=[re.sub(r'\$ (?=\d)','$\u00a0',x) for x in(cab,cuerpo)]
    (d/'index.html').write_text(f'''<!DOCTYPE html>
<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(desc)}"><meta property="og:title" content="{e(titulo)}"><meta property="og:description" content="{e(desc)}">{og}
<link rel="canonical" href="{BASE}{ruta}"><link rel="icon" href="{r}icono.svg">{FU}<link rel="stylesheet" href="{r}estilo.css"></head>
<body style="{colores(color)}"><header><div>{cab}</div></header>
<main>{cuerpo}</main><footer>{AVISO}</footer></body></html>
''')
def kb(p): v=p.stat().st_size/1024; return f'{v:.0f} KB' if v<1000 else f'{v/1024:.1f} MB'.replace('.',',')
def hojas(j):
    """Copia el PDF y hace una imagen de cada página."""
    d=S/j['ruta']; d.mkdir(parents=True,exist_ok=True); o=PDF/f'{j["g"]}_grado'/j['pdf']; shutil.copyfile(o,d/f'{j["slug"]}.pdf')
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['pdftoppm','-r','62','-png',str(o),t+'/h'],check=True); f=sorted(pathlib.Path(t).glob('h*.png')); assert len(f)==j['pags'],(j['nombre'],len(f))
        for i,x in enumerate(f,1):
            im=Image.open(x).convert('RGB'); im.save(d/f'{i}.webp',quality=72,method=4); j['wh']=im.size
for g in range(1,8): shutil.rmtree(S/str(g),ignore_errors=True)
shutil.rmtree(S/'qr',ignore_errors=True); (S/'qr').mkdir()
for j in J: j['slug']=slug(j['nombre']); j['ruta']=f'{j["g"]}/{j["slug"]}/'
assert len({j['ruta'] for j in J})==len(J)
with ThreadPoolExecutor(4) as ex: list(ex.map(hojas,J))
(S/'estilo.css').write_text(CSS)
(S/'icono.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#22252e"/><g fill="#ffc20e"><circle cx="10" cy="10" r="3"/><circle cx="22" cy="10" r="3"/><circle cx="16" cy="16" r="3"/><circle cx="10" cy="22" r="3"/><circle cx="22" cy="22" r="3"/></g></svg>')
TIT='Juegos para la clase de matemática'
for j in J:
    g=j['g']; L=[x for x in J if x['g']==g]; i=L.index(j); f=S/j['ruta']/f'{j["slug"]}.pdf'; w,h=j['wh']
    dat=[('Qué se aprende',j['aprende']),('En el libro',j['cuando']),('Jugadores',j['jug']),('Tiempo',j['tiempo']),(j['mlab'],j['mesa']),('Qué imprimir',j['imp'])]
    alt=lambda n:'La primera hoja: cómo se juega' if n==1 else f'Hoja {n} de {j["pags"]}, para imprimir'
    sg=[(L[i-1],'← ')] if i else []; sg+=[(L[i+1],'')] if i<len(L)-1 else []
    pagina(j['ruta'],f'{j["nombre"]}, {g}.º grado',j['baj'],j['color'],
     f'<nav class="mig"><a href="../../index.html">Todos los juegos</a><a href="../index.html">{g}.º grado</a></nav><h1>{j["nombre"]}</h1><p>{j["baj"]}</p>',
     f'<a class="btn abrir" href="{j["slug"]}.pdf">Abrir el juego para imprimir</a><p>PDF a color, {j["pags"]} hojas A4, {kb(f)}. Imprimilo al 100 %.</p>'
     f'<h2>Cómo se juega</h2><ol class="pa">{"".join(f"<li>{p}</li>" for p in j["pasos"])}</ol>'
     f'<h2>Para prepararlo</h2><dl class="dat">{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a,b in dat)}</dl>'
     f'<h2>Las hojas</h2><div class="hojas" tabindex="0" role="group" aria-label="Las hojas del juego">{"".join(f"""<img loading="lazy" src="{n}.webp" width="{w}" height="{h}" alt="{alt(n)}">""" for n in range(1,j["pags"]+1))}</div>'
     f'<nav class="sig" aria-label="Más juegos">{"".join(f"""<a href="../{x["slug"]}/index.html">{fl}{x["nombre"]}{"" if fl else " →"}</a>""" for x,fl in sg)}</nav>',j['ruta']+'2.webp')
    q=segno.make(BASE+j['ruta'],error='m',micro=False); n=f'{g}-{j["cap"]:02d}-{j["slug"]}'
    q.save(S/f'qr/{n}.svg',border=4,scale=10); q.save(S/f'qr/{n}.png',border=4,scale=20)
for g in range(1,8):
    L=[x for x in J if x['g']==g]; f=S/f'{g}/juegos-{g}-grado.pdf'; shutil.copyfile(PDF/f'{g}_grado/Juegos_{g}_grado.pdf',f)
    li=''.join(f'<li style="{colores(j["color"])}"><a class="ju" href="{j["slug"]}/index.html"><span class="v"><img loading="lazy" src="{j["slug"]}/2.webp" width="{j["wh"][0]}" height="{j["wh"][1]}" alt=""></span><div><h3>{j["nombre"]}</h3><p>{j["aprende"]}</p><small>Capítulo {j["cap"]}. {j["jug"]}{"" if re.search("[a-z]{4}",j["jug"]) else " jugadores"}</small></div></a></li>' for j in L)
    pagina(f'{g}/',f'Juegos de matemática, {g}.º grado',f'{len(L)} juegos de matemática para {g}.º grado, con reglas, cartas y tableros para imprimir.',GC[g],
     f'<nav class="mig"><a href="../index.html">Todos los grados</a></nav><h1>{g}.º grado</h1><p>{len(L)} juegos, con las reglas y todo lo que hay que imprimir.</p>',
     f'<ul class="juegos">{li}</ul><h2>Todos juntos</h2><a class="btn abrir" href="{f.name}">Abrir el cuaderno de {g}.º</a><p>Los {len(L)} juegos en un solo PDF, {kb(f)}.</p>',L[0]['ruta']+'2.webp')
pagina('',TIT,f'{len(J)} juegos de matemática para la escuela primaria, de 1.º a 7.º grado, con reglas, cartas y tableros para imprimir.','#22252e',
 f'<h1 style="margin-top:14px">{TIT}</h1><p>{len(J)} juegos para la escuela primaria, con las reglas, las cartas y los tableros listos para imprimir.</p>',
 '<h2 style="margin-top:0">Elegí el grado</h2><ul class="grados">'+''.join(f'<li style="{colores(GC[g])}"><a class="gr" href="{g}/index.html"><b>{g}.º grado</b><span>{", ".join(j["nombre"] for j in J if j["g"]==g)}</span></a></li>' for g in range(1,8))+'</ul>','4/batalla-naval/2.webp')
# Hoja con todos los QR, para copiar o imprimir
css='@page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:600 10pt/1.2 Figtree,sans-serif;color:#151515}section{break-after:page}section:last-child{break-after:auto}h1{font:600 20pt/1 Fredoka,sans-serif;margin:0 0 6mm}.q{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm 6mm}.q div{text-align:center;break-inside:avoid}.q img{display:block;width:44mm;margin:0 auto}.q small{display:block;font:400 7pt/1.2 Figtree,sans-serif;overflow-wrap:anywhere;margin-top:1mm}p{font:400 8pt Figtree,sans-serif;margin:5mm 0 0}'
(S/'qr/index.html').write_text(f'<!DOCTYPE html><html lang="es-AR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Códigos QR de los juegos</title>{FU}<style>{css}</style><body>'+''.join(f'<section><h1>{g}.º grado</h1><div class="q">'+''.join(f'<div><img src="{j["g"]}-{j["cap"]:02d}-{j["slug"]}.svg" alt="">{j["nombre"]}<small>{re.sub("^https?://","",BASE)}{j["ruta"]}</small></div>' for j in J if j['g']==g)+f'</div><p>{AVISO}</p></section>' for g in range(1,8))+'</body></html>')
print(len(J),'juegos, base',BASE)
