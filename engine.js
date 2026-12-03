/* Motor da Máquina Procedural · Feira Construir Aí 2027
   Puro: recebe parâmetros, devolve SVG. A interface (index.html) só chama Maquina.render(). */
(function(){
/* ───────── Paleta 2027 (Figma: Paleta de Cores + variáveis) ───────── */
const C = {
  mata:'#1E3320', floresta:'#2C4A2C', oliva:'#879760', pistache:'#C9CE9C',
  salvia:'#D4DCCC', lavanda:'#CDB4E8', areia:'#F1EEE6',
  // tons intermediários amostrados do banner-conceito (barras)
  musgo:'#3F5E28', folha:'#5F803B', olivaSol:'#96A250', lima:'#ADB85C',
};
// rampas das barras: 0 = ponta (escura) → 1 = base
const RAMPAS = {
  lima:   [[0,'#707F3E'],[.5,C.olivaSol],[.72,'#C8CE9E'],[1,C.lima]],
  folha:  [[0,C.musgo],[.5,C.folha],[.72,'#B8C4A5'],[1,C.folha]],
  salvia: [[0,'#4E683C'],[.5,C.oliva],[.72,C.salvia],[1,'#ABBB88']],
  pistache:[[0,C.oliva],[.5,C.pistache],[.75,'#E3E6CC'],[1,C.pistache]],
};
RAMPAS.lavanda = [[0,mix(C.lavanda,C.mata,.6)],[.5,mix(C.lavanda,C.mata,.25)],[.72,C.lavanda],[1,mix(C.lavanda,C.areia,.35)]];

const FUNDOS = {mata:C.mata, floresta:C.floresta, areia:C.areia, salvia:C.salvia, pistache:C.pistache, lavanda:C.lavanda};

// logo bicolor: A = palavra, B = contorno/símbolo (mesma lógica das variações 2026)
const LOGO_CORES = {
  'auto':0,
  'Areia + Pistache':[C.areia,C.pistache],
  'Areia + Lavanda':[C.areia,C.lavanda],
  'Areia':[C.areia,C.areia],
  'Floresta + Oliva':[C.floresta,C.oliva],
  'Floresta + Lavanda':[C.floresta,'#9C7CC4'],
  'Mata':[C.mata,C.mata],
};

const FORMATOS = {
  post:{n:'Post 4:5 · 1080×1350',w:1080,h:1350,u:'px'},
  feed:{n:'Feed 1:1 · 1080',w:1080,h:1080,u:'px'},
  story:{n:'Story 9:16 · 1080×1920',w:1080,h:1920,u:'px'},
  tela:{n:'Tela 16:9 · 1920×1080',w:1920,h:1080,u:'px'},
  bannerweb:{n:'Banner web · 1920×600',w:1920,h:600,u:'px'},
  linkedin:{n:'Capa LinkedIn · 1584×396',w:1584,h:396,u:'px'},
  email:{n:'Header e-mail · 600×240',w:600,h:240,u:'px'},
  a4:{n:'A4 retrato',w:210,h:297,u:'mm'},
  a4h:{n:'A4 paisagem',w:297,h:210,u:'mm'},
  a3:{n:'A3 retrato',w:297,h:420,u:'mm'},
  cartaz:{n:'Cartaz 50×70 cm',w:500,h:700,u:'mm'},
  credencial:{n:'Credencial 10×14 cm',w:100,h:140,u:'mm'},
  totem:{n:'Totem 1×2 m',w:1000,h:2000,u:'mm'},
  backdrop:{n:'Backdrop 3×2 m',w:3000,h:2000,u:'mm'},
  testeira:{n:'Testeira 5×1 m',w:5000,h:1000,u:'mm'},
  custom:{n:'Personalizado',w:1000,h:1000,u:'px'},
};

/* ───────── Parâmetros ───────── */
const DEFAULT = {
  formato:'post', cw:1000, ch:1000, cu:'px', sangria:3,
  modo:'hibrido', seed:2027,
  // brotos
  orient:'baixo', fundo:'mata', colunas:16, altMin:.5, altMax:.92, ritmo:.9, niveis:8,
  jitter:.08, vel:.6, desloc:.545, degrau:.3, brilho:.5, par:'original', lavanda:0, protegerTexto:true,
  // mosaico
  fundoM:'areia', celulas:32, densidade:.18, borda:.6, letras:.35, lavandaM:.12, fotoArea:'nenhuma', esporos:.55, alcance:.35,
  // layout
  titulo:'Feira Construir Aí\n2027', sub:'Data · Local do evento', mostrarTexto:true, pesoTitulo:600, mov:{}, extras:[],
  estilo:'blocos', bloco:'floresta', textoPos:'auto', tamTitulo:.11, margem:.06,
  logo:'logo-vertical', logoPos:'tl', tamLogo:.12, logoCor:'auto',
  // export
  giroCel:.5, ritmoCel:.7, padraoCel:'cubo', letrasOn:false,
  vento:.5, ramos:.5,
  arvores:0, abertura:.7, galhos:.6, aneis:.7, folhagem:.82,   // copa (árvores 0 = uma árvore grande)
  animCopa:'vento', celForma:'misto', celComp:4, celVao:.12, arvTam:1, celTam:1, arvPos:'auto', arvX:.55, arvY:.4,                // tamanho e posição da árvore (auto = onde mais cabe)
  // fotos: fundo (por baixo do pattern) e frame (por cima, na grade; o pattern desvia)
  fundoFoto:false, veu:.35, fundoZoom:1, fundoFx:.5, fundoFy:.5, fundoTrat:'cor',
  frame:false, frameProp:'retrato', tamFrame:.42, framePos:'mr', frameBorda:'nenhuma', frameZoom:1, frameFx:.5, frameFy:.5, frameTrat:'cor',
  frameEstilo:'reto', frameDissolve:3, frameSangra:false,   // pixels: a foto se dissolve na grade; sangrar: encosta nas bordas da peça
  tonsAb:'verdes', faixaAb:1, balancoAb:.5, tamLogoAb:1, velAb:1,   // abertura
  pngEscala:2, dpi:150, tempo:0,
};
let FOTO = null, FOTO_FUNDO = null, FOTO_FRAME = null, FUID = ''; // fotos da peça ({href,w,h}; mosaico = URL), definidas a cada render
/* foto em "cover" com zoom e ponto de foco (fx, fy de 0 a 1); o <svg> aninhado recorta sem clipPath */
const TRATAMENTOS = {cor:null, pb:['#000000','#FFFFFF'], verde:['#1E3320','#C9CE9C'], lavanda:['#1E3320','#CDB4E8']};
function fotoCover(F,x,y,w,h,zoom=1,fx=.5,fy=.5,trat='cor'){
  const iw=F.w||w, ih=F.h||h, k=Math.max(w/iw,h/ih)*Math.max(1,zoom), dw=iw*k, dh=ih*k;
  const ox=(w-dw)*fx, oy=(h-dh)*fy, fl=TRATAMENTOS[trat]?` filter="url(#${FUID}${trat})"`:'';
  return `<svg x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}"><image href="${F.href}" x="${f2(ox)}" y="${f2(oy)}" width="${f2(dw)}" height="${f2(dh)}" preserveAspectRatio="none"${fl}/></svg>`;
}
function filtrosFoto(){ // duotone: luminância mapeada de uma cor escura a uma clara
  return Object.entries(TRATAMENTOS).filter(([,v])=>v).map(([n,[a,b]])=>{const A=hex2rgb(a),B=hex2rgb(b),t=i=>`${(A[i]/255).toFixed(3)} ${(B[i]/255).toFixed(3)}`;
    return `<filter id="${FUID}${n}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="${t(0)}"/><feFuncG type="table" tableValues="${t(1)}"/><feFuncB type="table" tableValues="${t(2)}"/></feComponentTransfer></filter>`}).join('');
}

/* ───────── Utilidades ───────── */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise1(r,n){const v=Array.from({length:n+2},r);return x=>{x=Math.max(0,x);const i=Math.floor(x)%(v.length-1),f=x-Math.floor(x),s=f*f*(3-2*f);return v[i]*(1-s)+v[i+1]*s}}
function hex2rgb(h){h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function rgb2hex(c){return'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('').toUpperCase()}
function mix(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(A.map((v,i)=>v+(B[i]-v)*t))}
function lum(h){const[r,g,b]=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
const escuro = h => lum(h) < .25;
function rampa(stops,t){t=Math.max(0,Math.min(1,t));for(let i=1;i<stops.length;i++){const[t1,c1]=stops[i],[t0,c0]=stops[i-1];if(t<=t1)return mix(c0,c1,(t-t0)/(t1-t0||1))}return stops.at(-1)[1]}
function pick(r,w){const tot=Object.values(w).reduce((a,b)=>a+b,0);let x=r()*tot;for(const[k,v]of Object.entries(w)){if((x-=v)<=0)return k}return Object.keys(w)[0]}
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f2 = n => +n.toFixed(2);
const ctx = document.createElement('canvas').getContext('2d');
function medir(txt,fs,peso=600){ctx.font=`${peso} ${fs}px "Funnel Sans"`;return ctx.measureText(txt).width}

/* ───────── Geometria do formato ───────── */
function geom(P){
  const f = P.formato==='custom' ? {w:P.cw,h:P.ch,u:P.cu} : FORMATOS[P.formato];
  const b = f.u==='mm' ? P.sangria : 0;
  return {W:f.w+2*b, H:f.h+2*b, u:f.u, box:{x:b,y:b,w:f.w,h:f.h}, s:Math.min(f.w,f.h), b};
}

/* ───────── Layout (título, sub, logo, textos livres) ─────────
   Cada elemento vira um grupo arrastável: <g data-el="id">.
   P.mov[id] = [dx,dy] em frações do menor lado; P.extras = [{t,x,y,fs}] com x,y em frações da área útil. */
function layout(P,G,snapX,snapY){
  const {box,s} = G, m = s*P.margem, out = {grupos:[],reserva:[]}, pesoT = P.pesoTitulo||600; // Funnel Sans variável: 300 a 800
  const mov = id => { const d=(P.mov||{})[id]||[0,0]; return [d[0]*s, d[1]*s]; };
  const fill = C[P.bloco]||C.floresta, txtBloco = escuro(fill)?C.areia:C.mata;
  const fundo = P.modo==='mosaico'?FUNDOS[P.fundoM]:FUNDOS[P.fundo];
  const txtLivre = escuro(fundo)?C.areia:C.floresta;
  const blocos = P.estilo==='blocos';
  const grupo = (id,items,rects) => {
    const [dx,dy] = mov(id);
    out.grupos.push({id, dx, dy, items});
    rects.forEach(R=>out.reserva.push({x:R.x+dx,y:R.y+dy,w:R.w,h:R.h,opaco:!!R.opaco}));
    return {dx,dy};
  };
  // frame com foto: bloco na grade, por cima do pattern (reservado e opaco: o fundo desvia)
  if(P.frame){
    const prop = {quadrado:1, retrato:5/4, paisagem:2/3, vertical:16/9}[P.frameProp] || 1;
    let fw = Math.min(box.w-2*m, s*P.tamFrame/Math.sqrt(prop)), fh = fw*prop;
    if(fh > box.h-2*m){ fh = box.h-2*m; fw = fh/prop; }
    if(snapX){ fw = Math.max(snapX, Math.round(fw/snapX)*snapX); fh = Math.max(snapY||snapX, Math.round(fh/(snapY||snapX))*(snapY||snapX)); }
    let x = P.framePos.includes('l') ? box.x+m : P.framePos.includes('r') ? box.x+box.w-m-fw : box.x+(box.w-fw)/2;
    let y = P.framePos.includes('t') ? box.y+m : P.framePos.includes('b') ? box.y+box.h-m-fh : box.y+(box.h-fh)/2;
    if(snapX){ x = Math.round(x/snapX)*snapX; y = Math.round(y/(snapY||snapX))*(snapY||snapX); }
    if(P.frameSangra){ // encosta nas bordas da peça nos lados ancorados; no eixo centralizado, ocupa de ponta a ponta
      const fp=P.framePos, hc=!/[lr]/.test(fp), vc=!/[tb]/.test(fp);
      if(fp.includes('l')||hc){ fw+=x; x=0 } if(fp.includes('r')||hc) fw=G.W-x;
      if(fp.includes('t')||vc){ fh+=y; y=0 } if(fp.includes('b')||vc) fh=G.H-y;
    }
    const pix = P.frameEstilo==='pixels';
    const bd = !pix && C[P.frameBorda] ? s*.012 : 0, it = [];
    if(bd) it.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(fw)}" height="${f2(fh)}" fill="${C[P.frameBorda]}"/>`);
    const ix=x+bd, iy=y+bd, iw=fw-2*bd, ih=fh-2*bd;
    it.push(FOTO_FRAME
      ? fotoCover(FOTO_FRAME,ix,iy,iw,ih,P.frameZoom,P.frameFx,P.frameFy,P.frameTrat)
      : `<rect x="${f2(ix)}" y="${f2(iy)}" width="${f2(iw)}" height="${f2(ih)}" fill="${C.floresta}" stroke="${C.oliva}" stroke-width="${f2(s*.003)}" stroke-dasharray="${f2(s*.012)} ${f2(s*.008)}"/><text x="${f2(ix+iw/2)}" y="${f2(iy+ih/2+s*.012)}" text-anchor="middle" font-family="Funnel Sans" font-weight="600" font-size="${f2(s*.035)}" fill="${C.oliva}">FOTO</text>`);
    let res = {x, y, w:fw, h:fh, opaco:true};
    if(pix){ // a borda da foto se desfaz em pixels: blocos invadem a foto e se espalham para fora, clareando até o fundo
      const cs = snapY||snapX||s/20, band = Math.max(1,Math.round(P.frameDissolve)), fg = cs*.01;
      const Wc=Math.ceil(G.W/cs), Hc=Math.ceil(G.H/cs), c0=Math.round(x/cs), r0=Math.round(y/cs), c1=Math.round((x+fw)/cs), r1=Math.round((y+fh)/cs);
      const livre = {l:x>cs*.5, r:x+fw<G.W-cs*.5, t:y>cs*.5, b:y+fh<G.H-cs*.5};
      const cores = [C.pistache,C.oliva,C.folha,C.musgo,C.floresta,C.salvia,C.lima,C.olivaSol,C.lavanda];
      const h01 = (i,j,k) => rng((P.seed*73856093) ^ (i*19349663) ^ (j*83492791) ^ (k*2654435761))();
      for(let j=Math.max(0,r0-band); j<Math.min(Hc,r1+band); j++) for(let i=Math.max(0,c0-band); i<Math.min(Wc,c1+band); i++){
        const dentro = i>=c0 && i<c1 && j>=r0 && j<r1; let d, pr;
        if(dentro){ d=Infinity; if(livre.l) d=Math.min(d,i-c0); if(livre.r) d=Math.min(d,c1-1-i); if(livre.t) d=Math.min(d,j-r0); if(livre.b) d=Math.min(d,r1-1-j);
          if(d>=band) continue; pr = .55*Math.pow(1-d/band,1.6); }
        else { if((i<c0&&!livre.l)||(i>=c1&&!livre.r)||(j<r0&&!livre.t)||(j>=r1&&!livre.b)) continue;
          d = Math.max(i<c0?c0-i:i>=c1?i-c1+1:0, j<r0?r0-j:j>=r1?j-r1+1:0); if(d>band) continue; pr = .92*(1-(d-1)/band); }
        if(h01(i,j,1)>=pr) continue;
        let cor = cores[Math.floor(h01(i,j,2)*cores.length)];
        if(!dentro) cor = mix(cor, fundo, Math.min(.8, d/(band+1)*.9));
        it.push(`<rect x="${f2(i*cs-fg)}" y="${f2(j*cs-fg)}" width="${f2(cs+fg*2)}" height="${f2(cs+fg*2)}" fill="${cor}"/>`);
      }
      const e = band*cs; res = {x:x-(livre.l?e:0), y:y-(livre.t?e:0), w:fw+(livre.l?e:0)+(livre.r?e:0), h:fh+(livre.t?e:0)+(livre.b?e:0), opaco:true};
    }
    grupo('frame', it, [res]);
  }
  // logo
  if(P.logo!=='nenhum' && P.modo!=='abertura'){   // na Abertura o logo é do gerador (surge no centro)
    const L = LOGOS[P.logo], lh = s*P.tamLogo*(P.logo==='logo-horizontal'?.55:1), lw = lh*L.w/L.h;
    const x = P.logoPos.includes('l') ? box.x+m : P.logoPos.includes('r') ? box.x+box.w-m-lw : box.x+(box.w-lw)/2;
    const y = P.logoPos.includes('t') ? box.y+m : P.logoPos.includes('b') ? box.y+box.h-m-lh : box.y+(box.h-lh)/2;
    out.logo = {x,y,w:lw,h:lh};
    const par = LOGO_CORES[P.logoCor] || (escuro(fundo) ? [C.areia,C.pistache] : [C.floresta,C.oliva]);
    grupo('logo',[`<svg x="${f2(x)}" y="${f2(y)}" width="${f2(lw)}" height="${f2(lh)}" viewBox="${L.vb}">${L.inner.replaceAll('{{A}}',par[0]).replaceAll('{{B}}',par[1])}</svg>`],
      [{x:x-m*.4,y:y-m*.4,w:lw+m*.8,h:lh+m*.8}]);
  }
  // bloco de linhas (título e textos livres usam a mesma gramática)
  const linhasEmBloco = (linhas,x0,y0,fs,degrau) => {
    const pad = blocos ? fs*.32 : 0, lh = blocos ? fs*1.22 : fs*1.02;
    const rowH = snapY ? Math.ceil(lh/snapY)*snapY : lh;
    const items=[], rects=[]; let y=y0;
    linhas.forEach((t,i)=>{
      let w = medir(t,fs,pesoT) + pad*2; if(snapX) w = Math.ceil(w/snapX)*snapX;
      const x = x0 + (degrau && blocos && i%2 ? (snapX||fs*.4) : 0);
      if(blocos) items.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(rowH)}" fill="${fill}"/>`);
      items.push(`<text x="${f2(x+pad)}" y="${f2(y+rowH/2+fs*.35)}" font-family="Funnel Sans" font-weight="${pesoT}" font-size="${f2(fs)}" letter-spacing="${f2(-fs*.01)}" fill="${blocos?txtBloco:txtLivre}">${esc(t)}</text>`);
      rects.push({x,y,w:blocos?w:w+fs*.2,h:rowH,opaco:blocos}); y+=rowH;
    });
    return {items,rects,altura:y-y0};
  };
  const quebra = t => String(t).split(/\n|\//).map(l=>l.trim()).filter(Boolean);

  if(P.mostrarTexto){
    const linhas = quebra(P.titulo);
    let fs = s*P.tamTitulo;
    const maior = Math.max(1,...linhas.map(t=>medir(t,100,pesoT)))/100, util = box.w-2*m;
    fs = Math.min(fs, util/(maior + (blocos?.64+.5:0)));
    const fsS = fs*.3;
    const lh = blocos ? fs*1.22 : fs*1.02, rowH = snapY ? Math.ceil(lh/snapY)*snapY : lh;
    const subW = medir(P.sub.toUpperCase(),fsS,500);
    const subH = P.sub ? (blocos ? fsS*2.4 : fsS*1.6) : 0;
    const subRow = snapY && subH ? Math.ceil(subH/snapY)*snapY : subH;
    const gap = blocos ? 0 : fs*.35;
    const altura = linhas.length*rowH + (P.sub ? gap+subRow : 0);
    let pos = P.textoPos;
    if(pos==='auto') pos = P.modo!=='mosaico' ? ({baixo:'topo',topo:'base',espelho:'centro',esquerda:'topo',direita:'topo'})[P.orient] : 'base';
    let y0 = pos==='topo' ? box.y+m : pos==='base' ? box.y+box.h-m-altura : box.y+(box.h-altura)/2;
    if(out.logo && !(P.mov||{}).logo && pos==='topo' && P.logoPos[0]==='t') y0 = out.logo.y+out.logo.h+m*.6;
    if(out.logo && !(P.mov||{}).logo && pos==='base' && P.logoPos[0]==='b') y0 = out.logo.y-m*.6-altura;
    let x0 = box.x+m;
    if(snapX) x0 = Math.ceil(x0/snapX)*snapX;
    if(snapY) y0 = Math.round(y0/snapY)*snapY;
    const T = linhasEmBloco(linhas,x0,y0,fs,true);
    const dT = grupo('titulo',T.items,T.rects);
    let faixa = [y0+dT.dy, y0+dT.dy+T.altura];
    if(P.sub){
      const y = y0+T.altura+gap;
      const sf = blocos ? (P.bloco==='oliva'?C.pistache:C.oliva) : null;
      let w = subW + (blocos ? fsS*1.6 : 0); if(snapX) w = Math.ceil(w/snapX)*snapX;
      const it=[];
      if(blocos) it.push(`<rect x="${f2(x0)}" y="${f2(y)}" width="${f2(w)}" height="${f2(subRow)}" fill="${sf}"/>`);
      it.push(`<text x="${f2(x0+(blocos?fsS*.8:0))}" y="${f2(y+subRow/2+fsS*.35)}" font-family="Funnel Sans" font-weight="500" font-size="${f2(fsS)}" letter-spacing="0" fill="${blocos?(escuro(sf)?C.areia:C.mata):txtLivre}">${esc(P.sub.toUpperCase())}</text>`);
      const dS = grupo('sub',it,[{x:x0,y,w,h:subRow,opaco:blocos}]);
      faixa = [Math.min(faixa[0],y+dS.dy), Math.max(faixa[1],y+dS.dy+subRow)];
    }
    // posição efetiva (depois de arrastar) decide de que lado as barras desviam
    const cy = (faixa[0]+faixa[1])/2, rel = (cy-box.y)/box.h;
    const movido = (P.mov||{}).titulo || (P.mov||{}).sub;
    out.texto = {pos: movido ? (rel<.4?'topo':rel>.6?'base':'centro') : pos, y0:faixa[0], y1:faixa[1]};
  }
  // textos livres (duplo clique na peça)
  (P.extras||[]).forEach((e,i)=>{
    const linhas = quebra(e.t); if(!linhas.length) return;
    const fs = s*(e.fs||.05), X = linhasEmBloco(linhas, box.x+e.x*box.w, box.y+e.y*box.h, fs, false);
    grupo('x'+i, X.items, X.rects);
  });
  return out;
}

function layoutSVG(lay,ocultar){
  return lay.grupos.map(g=>`<g data-el="${g.id}"${g.dx||g.dy?` transform="translate(${f2(g.dx)} ${f2(g.dy)})"`:''}${g.id===ocultar?' visibility="hidden"':''}>${g.items.join('')}</g>`).join('');
}

/* ───────── Gerador 1: Brotos — gramática exata do banner-conceito (Figma 111:6911) ─────────
   Cada haste = 4 retângulos altos que passam da borda:
     A (x, y)            opacidade .7   degradê cor → branco
     B (x − desloc, y)   opacidade .7   idem
     C (x − desloc, y+d) opacidade .7   idem
     D (x, y + d·.95)    opacidade 1    degradê branco → cor (em 1/3)
   As faixas nascem da sobreposição. Hastes alternam as duas cores do par. */
const PARES = {
  original:['#ADB850','#53792B'],          // exatamente o banner
  pistache:[C.pistache, C.oliva],
  salvia:  [C.salvia, '#53792B'],
  lavanda: [C.lavanda, '#53792B'],
  floresta:['#53792B', C.floresta],
};
function brotos(P,G,r,uid,lay){
  const {W,H} = G, defs=[], out=[];
  const vert = !['esquerda','direita'].includes(P.orient);
  const bandas = P.orient==='espelho' ? [['baixo',H/2],['topo',H/2]] : [[P.orient, vert?H:W]];
  const par = PARES[P.par] || PARES.original;
  let gi = 0; const topos = [];
  for(const [dir,B] of bandas){
    const A = vert ? W : H;
    // teto por haste: cada uma cresce até encostar no que está reservado (texto, logo),
    // levando em conta só o que fica do lado da ponta; as demais seguem com altura cheia.
    const m = G.s*P.margem*.6;
    const paraLocal = R => { // retângulo global → faixa transversal [c0,c1] e distância da base [d0,d1]
      if(dir==='baixo'){ const o = P.orient==='espelho'?H/2:0; return {c0:R.x, c1:R.x+R.w, d0:B-(R.y+R.h-o), d1:B-(R.y-o)}; }
      if(dir==='topo') return {c0:R.x, c1:R.x+R.w, d0:R.y, d1:R.y+R.h};
      if(dir==='esquerda') return {c0:R.y, c1:R.y+R.h, d0:R.x, d1:R.x+R.w};
      return {c0:R.y, c1:R.y+R.h, d0:W-(R.x+R.w), d1:W-R.x};
    };
    const bloqueios = P.protegerTexto ? (lay.reserva||[]).map(paraLocal).filter(L=>L.d1>0 && L.d0<B && L.d0>B*(P._estrito?0:.3)) : []; // _estrito (peças do kit): nada reservado fica atrás de haste
    const tetoEm = (c0,c1) => bloqueios.reduce((t,L)=> (L.c1>c0 && L.c0<c1) ? Math.min(t, L.d0-m) : t, B);
    const n = P.colunas, w = A/n, nz = noise1(r, Math.ceil((n+2)*P.ritmo)+64), fase = (P._t||0)*(P.vel||0);
    const snap = P._snap||0;
    const dx = w*P.desloc, dC = snap ? Math.max(snap,Math.round(B*P.degrau/snap)*snap) : B*P.degrau, dD = snap ? dC : dC*.95, fundoB = B*1.1;
    const brilho = P.brilho;
    const g = [];
    for(let i=0;i<=n;i++){ // +1 haste cobre o deslocamento à esquerda na borda direita
      // alturas como no banner: folha vai aos extremos, lima fica na faixa do meio,
      // e as pontas caem em poucos níveis (repetições formam os blocos de 3 faixas)
      let v = Math.max(0, Math.min(1, Math.pow(nz(i*P.ritmo+fase),.7) + (r()-.5)*2*P.jitter));
      if(i%2===0) v = .35 + v*.45;
      v = P.niveis>1 ? Math.round(v*(P.niveis-1))/(P.niveis-1) : v;
      const alt = P._topos ? P._topos[i%P._topos.length] : Math.max(.05, P.altMin + (P.altMax-P.altMin)*v);
      const x = P._xs ? P._xs[i] : i*w;
      let L = alt*Math.max(0, tetoEm(x-w*P.desloc, x+w));
      if(snap) L = Math.round(L/snap)*snap;
      const y = B - L;
      const cor = r()<P.lavanda ? C.lavanda : par[i%2];
      const fo = i%2 ? .86 : .82, foD = i%2 ? .91 : .81; // medidos no Figma: camadas A/B/C e D
      const h = fundoB - y;
      const desce = `<stop stop-color="${cor}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="${brilho}"/>`;
      const sobe  = `<stop stop-color="#FFFFFF" stop-opacity="${brilho}"/><stop offset="${i%2?.356:.308}" stop-color="${cor}" stop-opacity="${i%2?.91:1}"/>`;
      const camada = (cx,cy,op,stops,fop=fo) => {
        const id = `${uid}g${gi++}`;
        defs.push(`<linearGradient id="${id}" x1="0" y1="${f2(cy)}" x2="0" y2="${f2(cy+h)}" gradientUnits="userSpaceOnUse">${stops}</linearGradient>`);
        haste.push(`<rect x="${f2(cx)}" y="${f2(cy)}" width="${f2(P._ws?P._ws[i]:w)}" height="${f2(h)}" fill="url(#${id})" fill-opacity="${fop}"${op<1?` opacity="${op}"`:''}/>`);
      };
      const haste = [];
      camada(x,    y,    .7, desce);
      camada(x-(P._dx??dx), y,    .7, desce);
      camada(x-(P._dx??dx), y+dC, .7, desce);
      camada(x,    y+dD, 1,  sobe, foD);
      g.push({svg:haste.join(''), i});
      topos.push({i, x, w, y, cor, dir, B});
    }
    // ordem de empilhamento do banner: lima por baixo, folha por cima, com poucas trocas
    // (é o que deixa a folha cobrir metade da vizinha e o lima aparecer puro embaixo)
    let ordem;
    if(P._perm) ordem = P._perm.map(i=>g[i]).filter(Boolean);
    else {
      const emb = a => { for(let k=a.length-1;k>0;k--){ const j=Math.floor(r()*(k+1)); [a[k],a[j]]=[a[j],a[k]]; } return a; };
      ordem = [...emb(g.filter(c=>c.i%2===0)), ...emb(g.filter(c=>c.i%2===1))];
      for(let t=0;t<Math.round(g.length*.12);t++){ const k=Math.floor(r()*(ordem.length-1)); [ordem[k],ordem[k+1]]=[ordem[k+1],ordem[k]]; }
    }
    g.splice(0, g.length, ...ordem.map(c=>c.svg));
    // orienta a banda (gramática sempre desenhada "nascendo de baixo")
    const T = { baixo: P.orient==='espelho' ? `translate(0 ${H/2})` : '',
                topo: `matrix(1 0 0 -1 0 ${B})`,
                esquerda: `matrix(0 1 -1 0 ${B} 0)`,
                direita: `matrix(0 1 1 0 ${W-B} 0)` }[dir];
    out.push(`<g shape-rendering="crispEdges"${T?` transform="${T}"`:''}>${g.join('')}</g>`);
  }
  const clip = `${uid}clip`;
  defs.push(`<clipPath id="${clip}"><rect width="${W}" height="${H}"/></clipPath>`);
  return {defs:defs.join(''), body:`<g clip-path="url(#${clip})">${out.join('')}</g>`, topos};
}

/* ───────── Células que giram (falso 3D, tipo face de cubo mágico) ─────────
   Cada célula é um cubinho visto de frente: num giro a face da frente encolhe e escurece
   enquanto a face vizinha entra pelo outro lado; ao terminar, a célula mostra a próxima cor
   da paleta. Quando cada uma gira vem da posição (onda diagonal, do centro ou aleatório),
   então a peça parece "virar" em ondas. Aleatoriedade por posição: nada pula entre quadros. */
function hash3(a,b,c){ let h=(Math.imul(a|0,374761393) ^ Math.imul(b|0,668265263) ^ Math.imul(c|0,2246822519))|0;
  h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16; return (h>>>0)/4294967296; }
// faixas do passo m no padrão "Cubo": linhas ou colunas inteiras que giram juntas
const FAIXAS = new Map();
function faixasDoPasso(P,m,cols,rows){
  const chave = P.seed+'|'+P.giroCel+'|'+cols+'|'+rows+'|'+m;
  if(FAIXAS.has(chave)) return FAIXAS.get(chave);
  if(FAIXAS.size>4000) FAIXAS.clear();
  const nf = 1+Math.floor(P.giroCel*4), arr = [];
  for(let q=0;q<nf;q++){
    const lin = hash3(m,q,P.seed+5) < .5, tot = lin ? rows : cols;
    const esp = 1+Math.floor(hash3(m,q,P.seed+6)*3), ini = Math.floor(hash3(m,q,P.seed+7)*tot);
    arr.push({lin, ini, fim:ini+esp, sen: hash3(m,q,P.seed+8)<.5 ? -1 : 1});
  }
  FAIXAS.set(chave, arr); return arr;
}
function celula(P,G,x,y,w,h,pal,i0,ci,cj,extra=''){
  const ret=(X,Y,W,H,cor)=>`<rect x="${f2(X)}" y="${f2(Y)}" width="${f2(W)}" height="${f2(H)}" fill="${cor}"${extra}/>`;
  const n=pal.length, idx=v=>pal[((v%n)+n)%n];
  if(!(P.giroCel>0) || n<2) return ret(x,y,w,h,idx(i0));
  const suave=v=>{v=Math.min(1,Math.max(0,v));return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2};
  let A, B, e, d;
  if(P.padraoCel==='cubo'){
    // cubo mágico: a cada passo, faixas inteiras (linhas → giro horizontal, colunas → vertical)
    const cs=G.W/P.celulas, cols=P.celulas, rows=Math.ceil(G.H/cs);
    const u=(P._t||0)*P.ritmoCel, k=Math.floor(u), f=u-k;
    const pega=m=>faixasDoPasso(P,m,cols,rows).find(b=> b.lin ? (cj>=b.ini&&cj<b.fim) : (ci>=b.ini&&ci<b.fim));
    let giros=0; for(let m=Math.max(0,k-40); m<k; m++) if(pega(m)) giros++;
    const atual=pega(k);
    A=idx(i0+giros);
    if(!atual) return ret(x,y,w,h,A);
    B=idx(i0+giros+1); e=suave(f/.6);
    d = atual.lin ? (atual.sen>0?1:0) : (atual.sen>0?3:2);
  } else {
    const r0=hash3(ci,cj,P.seed), r1=hash3(cj+11,ci+5,P.seed+1), r2=hash3(ci+3,cj+17,P.seed+2);
    if(r1>P.giroCel) return ret(x,y,w,h,idx(i0));
    const cx=(x+w/2)/G.W, cy=(y+h/2)/G.H;
    const fase = P.padraoCel==='centro' ? Math.hypot(cx-.5,cy-.5)*2.4 : P.padraoCel==='aleatorio' ? r0*4 : cx*.9+cy*1.3;
    const u=(P._t||0)*P.ritmoCel*(.85+r0*.3) - fase - r0*.12, k=Math.floor(u), f=u-k;
    A=idx(i0+k); B=idx(i0+k+1); e=suave(f/.42); d=Math.floor(r2*4);
  }
  if(e<=0) return ret(x,y,w,h,A);
  if(e>=1) return ret(x,y,w,h,B);
  const frente=mix(A,C.mata,e*.55), entra=mix(B,C.mata,(1-e)*.55);
  if(d===0) return ret(x,y,w*(1-e),h,frente)+ret(x+w*(1-e),y,w*e,h,entra);      // gira pra esquerda
  if(d===1) return ret(x,y,w*e,h,entra)+ret(x+w*e,y,w*(1-e),h,frente);          // pra direita
  if(d===2) return ret(x,y,w,h*(1-e),frente)+ret(x,y+h*(1-e),w,h*e,entra);      // pra cima
  return ret(x,y,w,h*e,entra)+ret(x,y+h*e,w,h*(1-e),frente);                    // pra baixo
}

/* ───────── Gerador 3: Híbrido — brotos que viram grade ─────────
   As hastes crescem alinhadas à grade do mosaico (2 células de largura, pontas em linhas
   da grade) e, acima da ponta, se desfazem em blocos soltos, cada vez mais esparsos.
   Pilhas de letras ocupam o céu vazio. */
function hibrido(P,G,r,uid,lay){
  const {W,H} = G, cs = W/P.celulas, cols = P.celulas, rows = Math.ceil(H/cs);
  const orient = ['topo','espelho'].includes(P.orient) ? P.orient : 'baixo';
  const base = brotos({...P, orient, colunas:Math.max(2,Math.round(cols/2)), desloc:.5, niveis:0, _snap:cs}, G, r, uid, lay);
  const occ = Array.from({length:rows},()=>new Uint8Array(cols));
  lay.reserva.forEach(R=>{for(let y=Math.max(0,Math.floor(R.y/cs));y<Math.min(rows,Math.ceil((R.y+R.h)/cs));y++)for(let x=Math.max(0,Math.floor(R.x/cs));x<Math.min(cols,Math.ceil((R.x+R.w)/cs));x++)occ[y][x]=1});
  const out = [], K = Math.max(2, Math.round(rows*P.alcance));
  // hastes ocupam suas células (para as letras não invadirem)
  base.topos.forEach(t=>{
    const c0 = Math.round(t.x/cs);
    const linhaPonta = t.dir==='topo' ? Math.round((t.B - t.y)/cs) : Math.round((H - (t.B - t.y))/cs);
    for(let c=c0-1;c<=c0+1;c++){ if(c<0||c>=cols) continue;
      if(t.dir==='topo') for(let y=0;y<linhaPonta&&y<rows;y++) occ[y][c]=Math.max(occ[y][c],4);
      else for(let y=Math.max(0,linhaPonta);y<rows;y++) occ[y][c]=Math.max(occ[y][c],4); }
  });
  // esporos: blocos de 1 célula acima da ponta, na cor da haste, rareando com a distância
  base.topos.forEach(t=>{
    const c0 = Math.round(t.x/cs);
    const ponta = t.dir==='topo' ? Math.round((t.B - t.y)/cs) : Math.round((H - (t.B - t.y))/cs);
    const passo = t.dir==='topo' ? 1 : -1;
    for(let k=1;k<=K;k++){
      const pr = P.esporos * Math.pow(1-k/(K+1), 1.6);
      for(let d=-1; d<=1; d++){
        const sorte = r(), tom = r();
        const c = c0 + d, y = ponta + passo*(k-1) + (passo<0 ? -1 : 0);
        if(sorte>pr*(d===0?1:.55) || c<0 || c>=cols || y<0 || y>=rows || occ[y][c]) continue;
        occ[y][c] = 2;
        const pal = [t.cor, mix(t.cor, C.areia, .35), C.pistache, mix(t.cor, C.mata, .3)];
        out.push(celula(P, G, c*cs, y*cs, cs, cs, pal, tom<.7?0:1, c, y, ` opacity="${f2(.55+.45*(1-k/(K+1)))}"`));
      }
    }
  });
  // letras no céu vazio
  const fundo = FUNDOS[P.fundo], letras = 'CONSTRUIRAI', sub = cs*.42, fsL = cs*.36, tinta = escuro(fundo)?C.pistache:C.mata;
  const pilhas = P.letrasOn===false ? 0 : Math.round(cols*rows*P.letras/18), rL = rng(P.seed+977), letrasSVG = [];
  const occL = Array.from({length:rows},()=>new Uint8Array(cols));
  lay.reserva.forEach(R=>{for(let y=Math.max(0,Math.floor(R.y/cs));y<Math.min(rows,Math.ceil((R.y+R.h)/cs));y++)for(let x=Math.max(0,Math.floor(R.x/cs));x<Math.min(cols,Math.ceil((R.x+R.w)/cs));x++)occL[y][x]=1});
  for(let q=0,tt=0;q<pilhas&&tt<pilhas*30;tt++){
    const nc = 1+Math.floor(rL()**2*3), len = 2+Math.floor(rL()*6), x0 = Math.floor(rL()*cols), y0 = Math.floor(rL()*rows);
    const altC = Math.ceil(len*sub/cs), larg = Math.ceil(nc*fsL*.9/cs);
    let ok = true;
    for(let yy=y0-1;yy<=y0+altC&&ok;yy++)for(let xx=x0-1;xx<=x0+larg;xx++) if(!occL[yy]||occL[yy][xx]===undefined||occL[yy][xx]>0) ok=false;
    if(!ok) continue; q++;
    for(let yy=y0;yy<=Math.min(rows-1,y0+altC);yy++)for(let xx=x0;xx<=Math.min(cols-1,x0+larg);xx++)occL[yy][xx]=3;
    const L = Array.from({length:nc},()=>letras[Math.floor(rL()*letras.length)]);
    let tx=''; for(let j=0;j<len;j++) for(let c=0;c<nc;c++){ if(rL()<.12) continue; tx+=`<tspan x="${f2(x0*cs+cs*.2+c*fsL*.9)}" y="${f2(y0*cs+sub+j*sub)}">${L[c]}</tspan>`; }
    let cobre=false; for(let yy=y0;yy<=Math.min(rows-1,y0+altC)&&!cobre;yy++)for(let xx=x0;xx<=Math.min(cols-1,x0+larg);xx++) if(occ[yy]&&occ[yy][xx]===4){cobre=true;break}
    if(!cobre) letrasSVG.push(`<text font-family="Funnel Sans" font-weight="600" font-size="${f2(fsL)}" fill="${tinta}" opacity=".8">${tx}</text>`);
  }
  return {defs:base.defs, body:base.body + `<g shape-rendering="crispEdges">${out.join('')}</g><g>${letrasSVG.join('')}</g>`};
}

/* ───────── Gerador 5: Copa — uma árvore na grade (meio-termo entre Híbrido e Ramos) ─────────
   Referência: a coluna-árvore com nervuras que sobem por dentro do fuste e se abrem no telhado recíproco.
   Fuste e braços são traços grossos que se sobrepõem (a taça nasce da soma dos braços, sem funil);
   a copa é uma cúpula de folhas em blocos, mais densa na borda, com a estrutura aparecendo no miolo. */
const COPAS=new Map();
function plantarCopa(P,G,lay){
  const {W,H}=G, curto=Math.min(W,H), nS=Math.max(8,Math.round(26/(P.celTam||1))), cs=curto/nS;
  const cols=Math.ceil(W/cs-1e-6), rows=Math.ceil(H/cs-1e-6), x0=(W-cols*cs)/2, y0=H-rows*cs, base=rows-1;
  const chave=JSON.stringify([P.seed,W,H,P.celTam,P.celForma,P.celComp,P.arvTam,P.arvPos,P.arvX,P.arvY,P.arvores,P.abertura,P.galhos,P.aneis,P.folhagem,P.esporos,P.alcance,(lay.reserva||[]).map(R=>[R.x|0,R.y|0,R.w|0,R.h|0,R.opaco?1:0])]);
  const pronta=COPAS.get(chave); if(pronta) return pronta;
  const occ=Array.from({length:rows},()=>new Uint8Array(cols));            // 1 = protegido (logo, texto solto), 6 = opaco (pode passar por trás)
  (lay.reserva||[]).forEach(R=>{ for(let y=Math.max(0,Math.floor((R.y-y0)/cs));y<Math.min(rows,Math.ceil((R.y+R.h-y0)/cs));y++)
    for(let x=Math.max(0,Math.floor((R.x-x0)/cs));x<Math.min(cols,Math.ceil((R.x+R.w-x0)/cs));x++) if(occ[y][x]!==1) occ[y][x]=R.opaco?6:1; });
  const val=(c,l)=>c<0||c>=cols||l<0||l>=rows?0:occ[l][c]===1?0:occ[l][c]===6?.82:1;
  const dentroQ=(c,l)=>c>=0&&c<cols&&l>=0&&l<rows&&occ[l][c]!==1;
  // chão da coluna: a base do quadro, ou o topo da faixa cheia que fica nela (crachá, patrocínio)
  const chaoEm=c=>{ let l=base; while(l>0&&occ[l][c]===0&&base-l<2) l--;       // fresta de sangria abaixo da faixa
    if(occ[l][c]===0) return base; while(l>0&&occ[l][c]!==0) l--; return l>rows*.4?l:base; };
  const arvTam=P.arvTam||1, rxMax=Math.min(cols*.47,rows*.66)*(.62+.42*P.abertura)*arvTam;
  const raios=e=>{ const Rx=Math.max(3,rxMax*e); return {Rx, Ry:Math.max(2.5,Math.min(Rx*.82,rows*.36*Math.max(1,arvTam)*(.6+.5*P.abertura)))} };
  const arvores=[];
  const n=P.arvores<.12?1:Math.max(2,Math.round(1+P.arvores*4));
  if(n>1){
    for(let i=0;i<n;i++){ const bx=Math.round((i+.5)*cols/n), chao=chaoEm(bx), e=.75+.35*hash3(i,3,P.seed), Rx=Math.max(3,cols/n*.5*e*arvTam), Ry=Math.max(2.5,Math.min(Rx*.85,rows*.24));
      arvores.push({bx,chao,Rx,Ry,cy:chao-Math.max(Ry*1.5,(chao)*(.45+.25*hash3(i,5,P.seed)))}); }
  } else if(P.arvPos==='manual'){
    const bx=Math.max(1,Math.min(cols-2,P.arvX*(cols-1))), chao=chaoEm(Math.round(bx)), R=raios(1);
    arvores.push({bx,chao,...R,cy:Math.min(chao-R.Ry*1.05-2,P.arvY*rows)});
  } else {
    // auto: a maior cúpula que cabe inteira no quadro, no lugar mais livre, com o fuste desimpedido até o chão
    // se o logo fecha o caminho do fuste, a segunda passada deixa a copa brotar rente ao chão (arbusto)
    let melhor=-1, A=null; const pc=Math.max(1,cols>>5), mg=.8;
    for(const baixa of [false,true]){ if(A) break;
    for(const e of [1,.9,.8,.7,.6,.5,.42,.34]){ const {Rx,Ry}=raios(e);
      for(let bx=Math.min(cols/2,Math.ceil(Rx+mg)); bx<=Math.max(cols/2,cols-Rx-mg); bx+=pc){ const chao=chaoEm(Math.max(0,Math.min(cols-1,Math.round(bx))));
        for(let cy=Ry*1.02+mg; cy<=(baixa?chao+.5:chao-Ry*1.05-Math.max(2,rows*.1)); cy+=1){
          let v=0,tot=0; for(let yy=-Ry;yy<=Ry*.5;yy+=1.5) for(let xx=-Rx;xx<=Rx;xx+=1.5){ if((xx/Rx)**2+(yy/Ry)**2>1) continue; tot++; v+=val(Math.round(bx+xx),Math.round(cy+yy)); }
          v/=tot||1; let preso=0, vis=0, tr=0; for(let l=Math.round(cy);l<=chao;l++){ tr++; const q=val(Math.round(bx),l); if(q===0) preso++; else vis+=q; }
          if(preso||v<.5) continue;
          const s=Math.pow(v,1.3)*(.25+.75*e)*(.75+.25*vis/(tr||1))-.1*Math.abs(bx/cols-.5)-.12*Math.abs((chao-cy)/(chao+1)-.6)+hash3(Math.round(bx),Math.round(cy),P.seed)*.015;
          if(s>melhor){ melhor=s; A={bx,chao,Rx,Ry,cy}; } } } } }
    if(A) arvores.push(A);
  }
  const cel=new Map(), rr=rng(P.seed+51);
  const poe=(c,l,o)=>{ if(!dentroQ(c,l)) return; const k=l*cols+c, a=cel.get(k); if(!a||o.z>=a.z) cel.set(k,{c,l,...o,g:a&&a.z>=1&&o.z>=1?Math.min(a.g,o.g):o.g}); };
  // traço grosso: todas as células cujo centro está a menos de meia largura do caminho (sempre contínuo)
  const traco=(f,w,g0,g1,k,z)=>{ const N=Math.max(8,Math.ceil(rows*1.5)); let ant=null;
    for(let i=0;i<=N;i++){ const u=i/N,[x,y]=f(u),m=w(u)/2,g=g0+(g1-g0)*u, c=Math.floor(x), l=Math.floor(y);
      for(let yy=Math.floor(y-m);yy<=Math.ceil(y+m);yy++)for(let xx=Math.floor(x-m);xx<=Math.ceil(x+m);xx++) if(Math.hypot(xx+.5-x,yy+.5-y)<=m) poe(xx,yy,{k,z,g,u});
      poe(c,l,{k,z,g,u}); if(ant&&ant[0]!==c&&ant[1]!==l) poe(c,ant[1],{k,z,g,u}); ant=[c,l]; } };
  arvores.forEach((A,ai)=>{
    const {bx,chao,Rx,Ry,cy}=A, wT=Math.max(1.6,Rx*.25), fork=Math.min(chao-1.5,cy+Ry*1.02), X=bx+.5;
    A.fork=fork;
    // fuste: pé aberto, afina no meio e engrossa até a forquilha
    traco(u=>[X,chao+1+(fork-chao-1)*u],u=>wT*(.62+.5*Math.pow(1-u,5)+.5*u*u),0,.34,'fuste',3);
    const k=Math.max(3,Math.min(3+Math.round(P.galhos*4),Math.floor(Rx/2))), arms=[];      // só cabem tantos braços quantos a célula deixa ler
    for(let j=0;j<k;j++){ const th=(16+148*(j+.5)/k+(rr()-.5)*7)*Math.PI/180, cx=Math.cos(th), sy=Math.sin(th);
      const p0=[X+cx*wT*.32,fork+Math.min(Ry*.22,(chao-fork)*.4)], p1=[X+cx*Rx*.42,fork-Ry*.42], p2=[X+cx*Rx*.82,cy-sy*Ry*.8+Ry*.06];
      const f=u=>[(1-u)**2*p0[0]+2*u*(1-u)*p1[0]+u*u*p2[0],(1-u)**2*p0[1]+2*u*(1-u)*p1[1]+u*u*p2[1]];
      traco(f,u=>Math.max(1,wT*(.46-.36*u)),.3,.72,'braco',2); arms.push({th,f});
      const a=f(.6); if(Rx>13) for(const s of [-1,1]){ const t2=th+s*(.2+.12*rr()), e=[X+Math.cos(t2)*Rx*.9,cy-Math.sin(t2)*Ry*.9]; traco(u=>[a[0]+(e[0]-a[0])*u,a[1]+(e[1]-a[1])*u],()=>1,.6,.82,'braco',2); } }
    for(let j=0;j<k-1;j++){ if(rr()>P.aneis) continue; const a=arms[j].f(.72), b=arms[j+1].f(.72); traco(u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],()=>1,.68,.78,'anel',2); }
    // folhas: cúpula em blocos (ruído de 2×2, sem pontinho avulso); miolo aberto, borda cheia
    const lim=th=>{ const q=(th/(Math.PI*2)+1)*14, i=Math.floor(q), f=q-i, s=f*f*(3-2*f), h=v=>hash3(v%14,ai,P.seed+21); return .9+.14*(h(i)*(1-s)+h(i+1)*s); };
    const alc=.15+P.alcance, x1=Math.floor(X-Rx*(1+alc)), x2=Math.ceil(X+Rx*(1+alc));
    for(let l=Math.floor(cy-Ry*(1+alc));l<=Math.ceil(cy+Ry);l++)for(let c=x1;c<=x2;c++){
      const dx=(c+.5-X)/Rx, dy=(l+.5-cy)/(l+.5>cy?Ry*.5:Ry), ro=Math.hypot(dx,dy), b=lim(Math.atan2(dy,dx));
      const bl=hash3(c>>1,l>>1,P.seed+31), fino=hash3(c,l,P.seed+37), luz=.5-.3*dy-.14*dx+(bl-.5)*.75;
      if(ro<=b){ const e=Math.max(0,Math.min(1,(ro-.18)/.5)), dens=P.folhagem*(.22+1.05*e*e*(3-2*e));
        if(bl*.75+fino*.25<dens) poe(c,l,{k:'folha',z:ro>.5&&fino<.2+1.3*(ro-.5)?2.5:1,g:.55+.45*Math.min(1,ro),ro,luz}); }
      else if(dy<.15&&ro<b+alc&&fino<P.esporos*.5*Math.pow(1-(ro-b)/alc,2.2)) poe(c,l,{k:'solto',z:0,g:1,ro,luz}); }
  });
  // folha sem vizinha é sujeira: sai
  [...cel.values()].forEach(v=>{ if(v.k!=='folha') return; const viz=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const q=cel.get((v.l+b)*cols+v.c+a);return q&&q.k!=='solto'}); if(!viz) cel.delete(v.l*cols+v.c) });
  // perto do que é protegido as folhas rareiam em vez de cortar reto
  const dura=(c,l,d)=>{ for(let y=-d;y<=d;y++)for(let x=-d;x<=d;x++){ const C=c+x,L=l+y; if(C>=0&&C<cols&&L>=0&&L<rows&&occ[L][C]===1) return true } return false };
  [...cel.values()].forEach(v=>{ if(v.k!=='folha'&&v.k!=='solto') return; const h=hash3(v.c*3+1,v.l*5+2,P.seed+13);
    if((dura(v.c,v.l,1)&&h<.6)||(dura(v.c,v.l,2)&&h<.3)) cel.delete(v.l*cols+v.c) });
  // forma: ripas juntam células vizinhas do mesmo tipo (fuja do cubo: a 2027 é feita de barras)
  const forma=P.celForma||'quadrado', Lmax=Math.max(1,Math.round(P.celComp??4)), cls=v=>v.k==='folha'?'f':v.k==='solto'?'s':'e';
  const dirDe=v=> forma==='vertical'?[0,1] : forma==='horizontal'?[1,0] : cls(v)==='e'?[0,1] : hash3(Math.floor(v.c/3),Math.floor(v.l/3),P.seed+71)<.5?[1,0]:[0,1];
  let lista=[...cel.values()].map(v=>({...v,n:1,dx:1,dy:0}));
  if(forma!=='quadrado'&&Lmax>1){ const usado=new Set(); lista=[];
    [...cel.values()].sort((a,b)=>a.l-b.l||a.c-b.c).forEach(v=>{ const k0=v.l*cols+v.c; if(usado.has(k0)) return; usado.add(k0);
      const d=dirDe(v), lim=cls(v)==='s'?1:Math.max(2,Math.round(Lmax*(.45+.55*hash3(v.c,v.l,P.seed+73))));
      let n=1, luz=v.luz||0, g=v.g;
      while(n<lim){ const k=(v.l+d[1]*n)*cols+v.c+d[0]*n, q=cel.get(k);
        if(!q||usado.has(k)||cls(q)!==cls(v)||v.c+d[0]*n>=cols||dirDe(q)[0]!==d[0]) break;
        usado.add(k); luz+=q.luz||0; g=Math.min(g,q.g); n++; }
      lista.push({...v,n,dx:d[0],dy:d[1],luz:luz/n,g}); }); }
  const R={cs,cols,rows,x0,y0,occ,arvores,cel:lista.sort((a,b)=>a.z-b.z)};
  if(COPAS.size>60) COPAS.clear(); COPAS.set(chave,R); return R;
}
function copa(P,G,r,uid,lay){
  const A=plantarCopa(P,G,lay), {cs,cols,rows,x0,y0,occ,arvores}=A, {W,H}=G, par=PARES[P.par]||PARES.original;
  const t=P._t||0, u=t*(P.vel??.6)/.6, modo=P.animCopa||'vento', TAU=Math.PI*2, ciclo=((u/8)%1+1)%1;     // tudo fecha o laço em 8 s na velocidade padrão
  const tons=[mix(par[1],C.mata,.12),par[1],mix(par[1],par[0],.5),par[0],mix(par[0],C.pistache,.65)].map((c,i)=>mix(c,'#FFFFFF',P.brilho*.05*i));
  const T=tons.length-1, tom=v=>tons[Math.max(0,Math.min(T,Math.round(v)))];
  const cor=v=> v.k==='fuste' ? mix(tons[0],tons[1],v.u) : v.k==='braco' ? mix(tons[1],tons[2],v.u*.7) : v.k==='anel' ? tons[1] : tom(1.6+v.luz*(T-1.6));
  const suave=x=>{x=Math.max(0,Math.min(1,x));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
  const Pg={...P,celulas:cols}, out=[], vao=cs*(P.celVao||0), fg=vao>0?0:cs*.008;                                                    // folga mínima: sem risco entre células
  const ret=(x,y,w,h,c,o)=>out.push(`<rect x="${f2(x-fg)}" y="${f2(y-fg)}" width="${f2(w+fg*2)}" height="${f2(h+fg*2)}" fill="${c}"${o<1?` opacity="${f2(o)}"`:''}/>`);
  // crescer: cheia → recolhe → brota da base
  const frente = ciclo<.1?1.1 : ciclo<.3?1.1-1.2*suave((ciclo-.1)/.2) : ciclo<.33?-.1 : ciclo<.85?-.1+1.2*suave((ciclo-.33)/.52) : 1.1;
  // montar: cheia → espalha → junta
  const junta = ciclo<.12?0 : ciclo<.42?(ciclo-.12)/.3 : ciclo<.52?1 : ciclo<.94?1-(ciclo-.52)/.42 : 0;
  const ar=arvores.length===1?arvores[0]:null;
  A.cel.forEach(v=>{
    let x=x0+v.c*cs, y=y0+v.l*cs, s=1, c=cor(v), o=v.k==='solto'?.5+.5*hash3(v.c,v.l,P.seed+3):1;
    const h1=hash3(v.c,v.l,P.seed+61), h2=hash3(v.l,v.c,P.seed+67), folha=v.k==='folha'||v.k==='solto';
    const w0=cs*(v.dx?v.n:1)-(v.dx&&v.n>1?vao*.6:vao), h0=cs*(v.dy?v.n:1)-(v.dy&&v.n>1?vao*.6:vao); x+=(cs*(v.dx?v.n:1)-w0)/2; y+=(cs*(v.dy?v.n:1)-h0)/2;
    if(modo==='giro'){ out.push(celula(Pg,G,x-fg,y-fg,w0+fg*2,h0+fg*2,folha?[c,tom(1.6+v.luz*(T-1.6)+1),tom(1.6+v.luz*(T-1.6)-1)]:[c,mix(c,C.areia,.16),mix(c,C.mata,.12)],0,v.c,v.l,o<1?` opacity="${f2(o)}"`:'')); return }
    const dono=ar||arvores.reduce((m,q)=>Math.abs(q.bx-v.c)<Math.abs(m.bx-v.c)?q:m), alt=Math.max(0,(dono.chao-v.l)/Math.max(1,dono.chao-(dono.cy-dono.Ry)));
    if(modo==='vento'&&t){ const k=P.vento*3*Math.pow(alt,1.7); x+=cs*k*(Math.sin(TAU*u/4)*.75+Math.sin(TAU*u/2)*.2*alt);
      if(folha) c=tom(1.6+v.luz*(T-1.6)+.9*Math.sin(TAU*u/4-(v.c+v.l)*.45)-.9*Math.sin(-(v.c+v.l)*.45)); }
    else if(modo==='respirar'&&folha){ const env=Math.min(1,3*Math.abs(Math.sin(Math.PI*ciclo))); s=1-.55*env*(.5+.5*Math.sin(TAU*u/2-(v.ro||1)*4.2)); }
    else if(modo==='seiva'&&t){ const p=((u/4)%1)*1.35-.17, b=Math.exp(-Math.pow((v.g-p)/.075,2)); c=mix(c,C.areia,.85*b); }
    else if(modo==='crescer'&&t){ const e=Math.max(0,Math.min(1,(frente-v.g)/.07)); if(e<=0) return; s=suave(e); }
    else if(modo==='queda'&&t&&folha&&h1<.4){ const q=(u/8+h2)%1, q0=h2%1, f=z=>z<.55?[0,0]:z<.9?[(z-.55)/.35,0]:[0,1-(z-.9)/.1], [cai,br]=f(q);     // cada folha: presa, cai, rebrota
      if(br>0){ s=suave(1-br) } else if(cai>0){ y+=cs*rows*.6*cai*cai; x+=cs*1.6*Math.sin(cai*9+h1*20)*cai; o*=1-cai*cai; } }
    else if(modo==='montar'&&t&&junta>0){ const e=suave(junta*1.5-(1-v.g)*.5); x+=(h1*W-x)*e; y+=(h2*H-y)*e; s=1-.35*e; }
    if((modo==='vento'||modo==='respirar')&&t){ const cc=Math.round((x-x0)/cs), ll=Math.round((y-y0)/cs); if(occ[ll]&&occ[ll][cc]===1) return; }
    ret(x+w0*(1-s)/2,y+h0*(1-s)/2,w0*s,h0*s,c,o);
  });
  // letras no céu vazio (desligadas por padrão)
  const txt=[];
  if(P.letrasOn){ const usado=occ.map(l=>Uint8Array.from(l)); A.cel.forEach(v=>{usado[v.l][v.c]=4});
    const sub=cs*.3, fsL=cs*.26, tinta=escuro(FUNDOS[P.fundo])?C.pistache:C.mata, rL=rng(P.seed+977), alvo=Math.round(cols*rows*P.letras/40);
    for(let q=0,tt=0;q<alvo&&tt<alvo*30;tt++){ const len=2+Math.floor(rL()*6), c=Math.floor(rL()*cols), l=Math.floor(rL()*rows), hC=Math.ceil(len*sub/cs); let livre=true;
      for(let y=l-1;y<=l+hC&&livre;y++) for(let x=c-1;x<=c+1;x++) if(!usado[y]||usado[y][x]!==0) livre=false;
      if(!livre) continue; q++; for(let y=l;y<l+hC;y++) usado[y][c]=3; const L='CONSTRUIRAI'[Math.floor(rL()*11)]; let tx='';
      for(let j=0;j<len;j++) tx+=`<tspan x="${f2(x0+c*cs+cs*.3)}" y="${f2(y0+l*cs+sub*(j+1))}">${L}</tspan>`;
      txt.push(`<text font-family="Funnel Sans" font-weight="600" font-size="${f2(fsL)}" fill="${tinta}" opacity=".8">${tx}</text>`); } }
  // cada célula (ou ripa) com o degradê linear das barras da marca: cor no alto, clareando para baixo (brilho dosa)
  const grads=new Map(), defs=[], kG=.15+.6*(P.brilho??.5);
  const corpo=out.join('').replace(/fill="(#[0-9a-fA-F]{6})"/g,(m,c)=>{ let id=grads.get(c);
    if(!id){ id=`${uid}cg${grads.size}`; grads.set(c,id); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${mix(c,'#FFFFFF',kG)}"/></linearGradient>`); }
    return `fill="url(#${id})"`; });
  return {defs:defs.join(''), body:`<g shape-rendering="crispEdges">${corpo}</g><g>${txt.join('')}</g>`};
}

/* ───────── Gerador 4: Biofilia — a mesma gramática (paleta, degradê cor→branco, camadas
   translúcidas lima por baixo / folha por cima), com forma viva no lugar do pixel ───────── */
function dentro(R,x,y,pad){ return x>R.x-pad && x<R.x+R.w+pad && y>R.y-pad && y<R.y+R.h+pad; }

// Raízes: colonização de espaço (algoritmo de nervuras e galhos), composta como o Híbrido:
// atratores por amostragem de Poisson preenchem o vazio por igual; as origens são escolhidas nas
// bordas pelo espaço livre que alcançam (a base pesa mais, como gravidade); os ramos contornam
// texto e logo; as pontas viram folhas-célula na grade (que giram) e letras ocupam os bolsões.
function poisson(W,H,rmin,rr,ok){ // Bridson, com sementes extras para regiões separadas pelo texto
  const cs=rmin/Math.SQRT2, gw=Math.ceil(W/cs), gh=Math.ceil(H/cs), grid=new Int32Array(gw*gh).fill(-1), pts=[], act=[];
  const longe=(x,y)=>{ const gx=Math.floor(x/cs), gy=Math.floor(y/cs);
    for(let j=Math.max(0,gy-2);j<=Math.min(gh-1,gy+2);j++)for(let i=Math.max(0,gx-2);i<=Math.min(gw-1,gx+2);i++){const q=grid[j*gw+i];
      if(q>=0){const dx=pts[q].x-x,dy=pts[q].y-y; if(dx*dx+dy*dy<rmin*rmin) return false;}} return true; };
  const add=(x,y)=>{pts.push({x,y}); act.push(pts.length-1); grid[Math.floor(y/cs)*gw+Math.floor(x/cs)]=pts.length-1;};
  for(let rep=0; rep<40; rep++){
    let semente=false; for(let t=0;t<60;t++){ const x=rr()*W, y=rr()*H; if(ok(x,y)&&longe(x,y)){add(x,y);semente=true;break;} }
    if(!semente) break;
    while(act.length){ const ai=Math.floor(rr()*act.length), q=pts[act[ai]]; let achou=false;
      for(let k=0;k<18;k++){ const a=rr()*6.2832, d=rmin*(1+rr()), x=q.x+Math.cos(a)*d, y=q.y+Math.sin(a)*d;
        if(x>=0&&y>=0&&x<W&&y<H&&ok(x,y)&&longe(x,y)){add(x,y);achou=true;break;} }
      if(!achou) act.splice(ai,1); }
  }
  return pts;
}
const ARVORES=new Map();
function crescerArvore(P,G,lay){
  const {W,H,s}=G, rr=rng(P.seed+31), pad=s*.025;
  const alvoAt=220+P.ramos*380, rmin=Math.sqrt(W*H/alvoAt)*.75, D=rmin*.5, di=rmin*3, dk=rmin*.75;
  const cs=s/P.celulas, cols=Math.ceil(W/cs), rows=Math.ceil(H/cs); // folha pelo lado menor: mesmo peso em todo formato
  const livreTexto=(x,y)=>!(lay.reserva||[]).some(R=>dentro(R,x,y,pad));
  // clareiras: vazios de propósito, espalhados, onde moram as letras (ramos não entram)
  const clareiras=[], rC=rng(P.seed+977), nCl=P.letrasOn===false?0:Math.round(P.letras*7);
  for(let q=0,tt=0;q<nCl&&tt<nCl*60;tt++){
    const w=3+Math.floor(rC()*3), h=4+Math.floor(rC()*4), c0=Math.floor(rC()*(cols-w)), r0=Math.floor(rC()*(rows-h));
    const R={x:c0*cs,y:r0*cs,w:w*cs,h:h*cs};
    let ok=true; for(let a=0;a<=w&&ok;a++)for(let b=0;b<=h;b++){ if(!livreTexto(R.x+a*cs,R.y+b*cs)){ok=false;break;} }
    if(!ok || clareiras.some(C2=>!(R.x>C2.x+C2.w+cs*2||C2.x>R.x+R.w+cs*2||R.y>C2.y+C2.h+cs*2||C2.y>R.y+R.h+cs*2))) continue;
    clareiras.push({...R,c0,r0,w,h}); q++;
  }
  const livre=(x,y)=>livreTexto(x,y)&&!clareiras.some(R=>dentro(R,x,y,cs*.5));
  const mE=s*.05, at=poisson(W,H,rmin,rr,(x,y)=>livre(x,y)&&x>mE&&x<W-mE&&y>mE&&y<H-mE);
  // origens: candidatas nas 4 bordas, pontuadas pelo espaço livre que alcançam
  const cand=[], alcance=s*.42, add=(x,y,nx,ny,peso)=>{ if(livre(Math.min(W-1,Math.max(1,x)),Math.min(H-1,Math.max(1,y)))) cand.push({x,y,nx,ny,peso}); };
  for(let k=0;k<14;k++){ const f=(k+.5)/14; add(f*W,H,0,-1,1.6); add(f*W,0,0,1,.55); }
  for(let k=0;k<10;k++){ const f=(k+.5)/10; add(0,f*H,1,0,1); add(W,f*H,-1,0,1); }
  cand.forEach(c=>{ c.n=at.filter(a=>Math.hypot(a.x-c.x,a.y-c.y)<alcance).length*c.peso*(.85+rr()*.3); });
  const quantas=2+Math.round(P.ramos*2), orig=[];
  cand.sort((a,b)=>b.n-a.n).forEach(c=>{ if(orig.length<quantas && c.n>0 && orig.every(o=>Math.hypot(o.x-c.x,o.y-c.y)>s*.3)) orig.push(c); });
  const nos=orig.map(o=>({x:o.x-o.nx*D, y:o.y-o.ny*D, p:-1, nx:o.nx, ny:o.ny, raiz:0}));
  nos.forEach((n,k)=>n.raiz=k);
  const cel=new Map(), ch=(x,y)=>Math.floor(x/di)+','+Math.floor(y/di);
  const poe=i=>{const k=ch(nos[i].x,nos[i].y); if(!cel.has(k)) cel.set(k,[]); cel.get(k).push(i);};
  nos.forEach((_,i)=>poe(i));
  const perto=(x,y)=>{ let b=-1,bd=di*di; const cx=Math.floor(x/di), cy=Math.floor(y/di);
    for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){ const l=cel.get((cx+a)+','+(cy+c)); if(!l) continue;
      for(const i of l){ const dx=nos[i].x-x, dy=nos[i].y-y, d2=dx*dx+dy*dy; if(d2<bd){bd=d2;b=i;} } } return b; };
  const pontas=nos.map((_,i)=>i);
  const maxN=700+P.ramos*1100, colado=(x,y)=>{ const i=perto(x,y); return i>=0 && Math.hypot(nos[i].x-x,nos[i].y-y)<D*.45; };
  for(let it=0; it<420 && at.length && nos.length<maxN; it++){
    const dir=new Map();
    for(const a of at){ const i=perto(a.x,a.y); if(i<0) continue; const v=dir.get(i)||{x:0,y:0};
      const dx=a.x-nos[i].x, dy=a.y-nos[i].y, l=Math.hypot(dx,dy)||1; v.x+=dx/l; v.y+=dy/l; dir.set(i,v); }
    if(!dir.size){ // longe de tudo: troncos avançam para dentro
      pontas.forEach((j,k)=>{ const n=nos[j], o=nos[k], nx=n.x+o.nx*D+(rr()-.5)*D*.12, ny=n.y+o.ny*D+(rr()-.5)*D*.12;
        if(!livre(nx,ny)) return; nos.push({x:nx,y:ny,p:j,raiz:n.raiz}); poe(nos.length-1); pontas[k]=nos.length-1; });
      continue; }
    for(const [i,v] of dir){ const l=Math.hypot(v.x,v.y)||1, n=nos[i], nx=n.x+v.x/l*D+(rr()-.5)*D*.06, ny=n.y+v.y/l*D+(rr()-.5)*D*.06;
      if(!livre(nx,ny) || colado(nx,ny)) continue; nos.push({x:nx,y:ny,p:i,raiz:n.raiz}); poe(nos.length-1); }
    for(let q=at.length-1;q>=0;q--){ const a=at[q], i=perto(a.x,a.y); if(i>=0 && Math.hypot(nos[i].x-a.x,nos[i].y-a.y)<dk) at.splice(q,1); }
  }
  const N=nos.length, filhos=new Array(N).fill(0), folhas=new Array(N).fill(0), prof=new Array(N).fill(0);
  nos.forEach((n,i)=>{ if(n.p>=0){ filhos[n.p]++; prof[i]=prof[n.p]+1; } });
  for(let i=N-1;i>=0;i--){ if(!filhos[i]) folhas[i]=1; if(nos[i].p>=0) folhas[nos[i].p]+=folhas[i]; }
  const maxP=Math.max(1,...prof);
  // folhas-célula na grade: nas pontas e em parte dos ramos finos
  const ocupa=new Uint8Array(cols*rows), folhasCel=[];
  const celLivre=(c,r)=>c>=0&&r>=0&&c<cols&&r<rows&&!ocupa[r*cols+c]&&livre((c+.5)*cs,(r+.5)*cs)&&!(lay.reserva||[]).some(R=>dentro(R,(c+.5)*cs,(r+.5)*cs,cs*.6));
  for(let i=0;i<N;i++){
    const ponta=!filhos[i]&&hash3(i,4,P.seed)<.6;
    if(!ponta) continue;
    const c=Math.floor(nos[i].x/cs), r=Math.floor(nos[i].y/cs);
    const vizinhos=[[0,0]];
    vizinhos.forEach(([a,b],q)=>{ if(celLivre(c+a,r+b)){ ocupa[(r+b)*cols+c+a]=1; folhasCel.push({c:c+a,r:r+b,i,q}); } });
  }
  // letras dentro das clareiras (1 a 3 pilhas por clareira)
  const letras=[], rL=rng(P.seed+978);
  clareiras.forEach(Cl=>{ const pilhas=1+Math.floor(rL()*3);
    for(let k=0;k<pilhas;k++){ const nc=1+Math.floor(rL()**2*2), len=Math.min(Cl.h*2-1,3+Math.floor(rL()*6));
      const x0=Cl.c0+Math.min(Cl.w-1,Math.floor(k*Cl.w/pilhas)), y0=Cl.r0+Math.floor(rL()*Math.max(1,Cl.h-len*.42));
      letras.push({x0,y0,nc,len,L:Array.from({length:nc},()=>'CONSTRUIRAI'[Math.floor(rL()*11)]),buracos:Array.from({length:nc*len},()=>rL()<.12)}); } });
  const kids=Array.from({length:N},()=>[]); nos.forEach((n,i)=>{ if(n.p>=0) kids[n.p].push(i); });
  const cadeias=[], fila=[]; nos.forEach((n,i)=>{ if(n.p<0) kids[i].forEach(k=>fila.push([i,k])); });
  while(fila.length){ const [a,b]=fila.pop(), c=[a,b]; let u=b; while(kids[u].length===1){ u=kids[u][0]; c.push(u); }
    cadeias.push(c); kids[u].forEach(k=>fila.push([u,k])); }
  return {nos, filhos, folhas, prof, maxP, folhasCel, letras, cs, cadeias};
}
function bioRaizes(P,G,r,uid,lay){
  const {W,H,s}=G, t=P._t||0, par=PARES[P.par]||PARES.original;
  const chave=[P.seed,W,H,P.ramos,P.celulas,P.letras,P.letrasOn,(lay.reserva||[]).map(R=>[R.x|0,R.y|0,R.w|0,R.h|0].join(':')).join(';')].join('|');
  if(!ARVORES.has(chave)){ if(ARVORES.size>12) ARVORES.clear(); ARVORES.set(chave, crescerArvore(P,G,lay)); }
  const A=ARVORES.get(chave), {nos,filhos,folhas,prof,maxP,cs}=A;
  const ciclo=((t*P.vel*.08+.999)%1.35+1.35)%1.35, vis=Math.min(1,ciclo)*nos.length;
  // balanço: quanto mais longe da origem, mais a ponta mexe
  const bal=i=>{ const k=Math.pow(prof[i]/maxP,1.6)*P.vento*s*.014; return k ? [k*Math.sin(t*P.vel*1.5+nos[i].y/H*4+nos[i].raiz), k*.5*Math.cos(t*P.vel*1.1+nos[i].x/W*3)] : [0,0]; };
  const pos=nos.map((n,i)=>{ const b=bal(i); return [n.x+b[0], n.y+b[1]]; });
  const largura=i=>Math.min(s*.034, Math.max(s*.0016, s*.0026*Math.pow(folhas[i],.55)));
  const corEm=u=>{ const c=u<.5 ? mix(par[1],par[0],u*2) : mix(par[0],C.pistache,(u-.5)*1.4); return mix(c,'#FFFFFF',P.brilho*.22*u); };
  const chaikin=(pts,ws)=>{ let p=pts, w=ws;
    for(let k=0;k<2&&p.length>2;k++){ const np=[p[0]], nw=[w[0]];
      for(let q=0;q<p.length-1;q++){ const a=p[q], b=p[q+1];
        np.push([a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75]);
        nw.push(w[q]*.75+w[q+1]*.25, w[q]*.25+w[q+1]*.75); }
      np.push(p[p.length-1]); nw.push(w[w.length-1]); p=np; w=nw; }
    return [p,w]; };
  const defs=[], halos=[], ramos=[];
  A.cadeias.map(c=>c.filter(i=>i<vis)).filter(c=>c.length>=2)
    .sort((a,b)=>largura(b[1])-largura(a[1]))
    .forEach((c,k)=>{
      const ws=c.map((i,q)=> q===0 ? Math.min(largura(i), largura(c[1])*1.5) : largura(i)); // nasce da bifurcação sem calombo
      const [pts,w]=chaikin(c.map(i=>pos[i]), ws), n=pts.length, L=[], R=[];
      for(let q=0;q<n;q++){ const a=pts[Math.max(0,q-1)], b=pts[Math.min(n-1,q+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1;
        const nx=-dy/l*w[q]/2, ny=dx/l*w[q]/2; L.push(`${f2(pts[q][0]+nx)},${f2(pts[q][1]+ny)}`); R.push(`${f2(pts[q][0]-nx)},${f2(pts[q][1]-ny)}`); }
      const d=`M${L.join('L')}L${R.reverse().join('L')}Z`, id=`${uid}r${k}`, u0=prof[c[0]]/maxP, u1=prof[c[c.length-1]]/maxP;
      defs.push(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f2(pts[0][0])}" y1="${f2(pts[0][1])}" x2="${f2(pts[n-1][0])}" y2="${f2(pts[n-1][1])}"><stop stop-color="${corEm(u0)}"/><stop offset="1" stop-color="${corEm(u1)}"/></linearGradient>`);
      if(w[0]>s*.006) halos.push(`<path d="M${pts.map(p=>f2(p[0])+','+f2(p[1])).join('L')}" stroke="${par[0]}" stroke-width="${f2(w[0]*2.2)}" opacity=".1"/>`);
      ramos.push(`<path d="${d}" fill="url(#${id})"/>`);
    });
  const pal=[C.pistache, par[0], par[1], mix(par[0],C.areia,.4)];
  // folhas presas à ponta do ramo (acompanham o balanço), em tamanhos variados; continuam girando como pixel
  const cel=A.folhasCel.filter(f=>f.i<vis).map(f=>{ const lv=hash3(f.c,f.r,P.seed+3)<P.lavanda, [x,y]=pos[f.i];
    const sz=cs*(.42+.38*hash3(f.i,8,P.seed))*(1.1-.35*prof[f.i]/maxP);
    return celula(P,G,x-sz/2,y-sz/2,sz,sz,lv?[C.lavanda,C.pistache,par[0]]:pal,f.i%pal.length,f.c,f.r); });
  const fundo=FUNDOS[P.fundo], tinta=escuro(fundo)?C.pistache:C.mata, sub=cs*.42, fsL=cs*.36;
  const letras=P.letrasOn===false ? '' : A.letras.map(l=>{ let tx=''; for(let j=0;j<l.len;j++)for(let c=0;c<l.nc;c++){ if(l.buracos[j*l.nc+c]) continue;
      tx+=`<tspan x="${f2(l.x0*cs+cs*.2+c*fsL*.9)}" y="${f2(l.y0*cs+sub+j*sub)}">${l.L[c]}</tspan>`; }
    return `<text font-family="Funnel Sans" font-weight="600" font-size="${f2(fsL)}" fill="${tinta}" opacity=".8">${tx}</text>`; }).join('');
  return {defs:defs.join(''), body:`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${halos.join('')}</g><g>${ramos.join('')}</g><g shape-rendering="crispEdges">${cel.join('')}</g>${letras}`};
}
function bio(P,G,r,uid,lay){ return bioRaizes(P,G,r,uid,lay); }

/* ───────── Gerador 2: Mosaico (grid de blocos + colunas de letras) ───────── */
function mosaico(P,G,r,uid,lay){
  const {W,H} = G, cs = W/P.celulas, cols = P.celulas, rows = Math.ceil(H/cs);
  const occ = Array.from({length:rows},()=>new Uint8Array(cols)); // 1 = reservado, 2 = bloco, 3 = letra
  const marca = (R,v)=>{for(let y=Math.max(0,Math.floor(R.y/cs));y<Math.min(rows,Math.ceil((R.y+R.h)/cs));y++)for(let x=Math.max(0,Math.floor(R.x/cs));x<Math.min(cols,Math.ceil((R.x+R.w)/cs));x++)occ[y][x]=Math.max(occ[y][x],v)};
  lay.reserva.forEach(R=>marca(R,1));
  const out=[], defs=[];
  // foto
  let F = null;
  if(P.fotoArea!=='nenhuma'){
    const fx = P.fotoArea==='direita' ? Math.round(cols*.45) : 0, fw = P.fotoArea==='base' ? cols : Math.round(cols*.55);
    const fy = P.fotoArea==='base' ? Math.round(rows*.5) : 0, fh = P.fotoArea==='base' ? rows-fy : rows;
    F = {x:(P.fotoArea==='esquerda'?0:fx)*cs, y:fy*cs, w:fw*cs, h:fh*cs};
    const id = `${uid}foto`;
    defs.push(`<clipPath id="${id}"><rect x="${f2(F.x)}" y="${f2(F.y)}" width="${f2(F.w)}" height="${f2(F.h)}"/></clipPath>`);
    out.push(FOTO
      ? `<image href="${FOTO}" x="${f2(F.x)}" y="${f2(F.y)}" width="${f2(F.w)}" height="${f2(F.h)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`
      : `<rect x="${f2(F.x)}" y="${f2(F.y)}" width="${f2(F.w)}" height="${f2(F.h)}" fill="${C.mata}"/><text x="${f2(F.x+F.w/2)}" y="${f2(F.y+F.h/2)}" text-anchor="middle" font-family="Funnel Sans" font-weight="600" font-size="${f2(cs*.5)}" fill="${C.oliva}">FOTO</text>`);
  }
  // blocos
  const pesos = {oliva:5, floresta:4, musgo:1.5, pistache:1.5, lavanda:P.lavandaM*25, mata:.8};
  const fundo = FUNDOS[P.fundoM];
  delete pesos[Object.keys(pesos).find(k=>C[k]===fundo)];
  const alvo = Math.round(cols*rows*P.densidade/5);
  let tent = 0, feitos = 0;
  while(feitos<alvo && tent++<alvo*40){
    const bw = 1+Math.floor(r()**1.8*5), bh = 1+Math.floor(r()**2.5*2.4);
    let x, y;
    if(r()<P.borda){ // gruda numa borda (ou na borda da foto)
      const lado = Math.floor(r()*4);
      x = lado===1 ? cols-bw : lado===3 ? 0 : Math.floor(r()*(cols-bw+1));
      y = lado===0 ? 0 : lado===2 ? rows-bh : Math.floor(r()*(rows-bh+1));
      if(F && r()<.5){ const fx0=Math.round(F.x/cs), fy0=Math.round(F.y/cs);
        if(P.fotoArea==='base'){ x=Math.floor(r()*(cols-bw+1)); y=fy0-bh+Math.floor(r()*2)*bh; }
        else { x = (P.fotoArea==='direita'?fx0:Math.round((F.x+F.w)/cs)) - Math.floor(r()*bw); y=Math.floor(r()*(rows-bh+1)); } }
    } else { x = Math.floor(r()*(cols-bw+1)); y = Math.floor(r()*(rows-bh+1)); }
    let livre = true;
    for(let yy=y;yy<y+bh&&livre;yy++)for(let xx=x;xx<x+bw;xx++){if(!occ[yy]||occ[yy][xx]===1||occ[yy][xx]===undefined){livre=false;break}}
    if(!livre) continue;
    for(let yy=y;yy<y+bh;yy++)for(let xx=x;xx<x+bw;xx++)occ[yy][xx]=2;
    const k = pick(r,pesos);
    const pal = Object.keys(pesos).filter(q=>pesos[q]>0).map(q=>C[q]);
    out.push(celula(P, G, x*cs, y*cs, bw*cs+.3, bh*cs+.3, pal, Math.max(0,pal.indexOf(C[k])), x, y));
    feitos++;
  }
  // colunas de letras (C O N S T R U I R)
  const letras = 'CONSTRUIRAI', sub = cs*.42, fsL = cs*.36, tinta = escuro(fundo)?C.pistache:C.mata;
  const pilhas = P.letrasOn===false ? 0 : Math.round(cols*rows*P.letras/14);
  for(let p=0,tt=0;p<pilhas&&tt<pilhas*30;tt++){
    const nc = 1+Math.floor(r()**2*4), len = 2+Math.floor(r()*8);
    const x0 = Math.floor(r()*cols), y0 = Math.floor(r()*rows);
    const xs = x0*cs + cs*.2, ys = y0*cs + sub;
    let ok = true; const altC = Math.ceil(len*sub/cs);
    for(let yy=y0;yy<=y0+altC&&ok;yy++)for(let xx=x0;xx<=x0+Math.ceil(nc*fsL*.9/cs);xx++) if(!occ[yy]||occ[yy][xx]===undefined||occ[yy][xx]>0) ok=false;
    if(F && xs+nc*fsL>F.x && xs<F.x+F.w && ys+len*sub>F.y && ys<F.y+F.h) ok=false;
    if(!ok) continue;
    p++;
    for(let yy=y0;yy<=Math.min(rows-1,y0+altC);yy++)for(let xx=x0;xx<=Math.min(cols-1,x0+Math.ceil(nc*fsL*.9/cs));xx++)occ[yy][xx]=3;
    const colLet = Array.from({length:nc},()=>letras[Math.floor(r()*letras.length)]);
    const buraco = r()<.4 ? Math.floor(r()*len) : -1;
    let t = '';
    for(let j=0;j<len;j++){ if(j===buraco) continue;
      for(let c=0;c<nc;c++){ if(r()<.12) continue;
        t += `<tspan x="${f2(xs+c*fsL*.9)}" y="${f2(ys+j*sub)}">${colLet[c]}</tspan>`; } }
    out.push(`<text font-family="Funnel Sans" font-weight="600" font-size="${f2(fsL)}" fill="${tinta}">${t}</text>`);
  }
  return {defs:defs.join(''), body:out.join('')};
}

/* ───────── Gerador 6: Abertura — vinheta de 8 s: as hastes entram alternando de cima e de baixo,
   a faixa central se abre em pixels e o logo surge no meio. Parado (tempo 0), mostra o quadro final. ───────── */
const ABERTURA_T = {entra:1.6, abre:2.2, abreDur:2, logo:3.6, logoDur:1.4, fim:7.5, laco:8};
const TONS_AB = {
  verdes:  {hastes:[C.salvia,'#C9D3C2','#B5C2AE',C.pistache,C.lima,C.olivaSol,C.oliva,C.folha,C.musgo,'#8E9E89'], quadros:[C.salvia,C.pistache,C.lima,C.oliva,C.folha,C.musgo]},
  lavanda: {hastes:[mix(C.lavanda,C.areia,.5),C.lavanda,mix(C.lavanda,C.mata,.15),mix(C.lavanda,C.mata,.3),mix(C.lavanda,C.mata,.45),C.salvia,C.pistache], quadros:[mix(C.lavanda,C.areia,.5),C.lavanda,mix(C.lavanda,C.mata,.3),C.pistache,C.areia]},
  claros:  {hastes:[C.areia,'#E6E3D6',C.salvia,C.pistache,'#E3E6CC',C.lavanda,'#B8BFA8'], quadros:[C.areia,C.pistache,C.salvia,C.lavanda,C.oliva]},
  escuros: {hastes:[C.mata,C.floresta,C.musgo,'#4E683C',C.folha,C.oliva], quadros:[C.folha,C.oliva,C.floresta,C.pistache]},
};
const ABERTURAS = new Map();
function planoAbertura(P,G,cs,cols,rows){
  const chave=[P.seed,cols,rows].join('|');
  if(ABERTURAS.has(chave)) return ABERTURAS.get(chave);
  const R=rng(P.seed+404), faixas=[], sorte=[], forma=[];
  for(let c=0;c<cols;c++){                    // cada coluna: faixa contínua de segmentos em degradê que se repete
    const segs=[]; let len=0;
    while(len<rows*2){ const n=2+Math.floor(R()*7); segs.push({y:len,n,a:Math.floor(R()*1000),b:Math.floor(R()*1000)}); len+=n; }
    faixas.push({segs,len,fase:R()*Math.PI*2,vel:.35+R()*.35,dir:c%2?1:-1,amp:1.5+R()*2.5,atraso:R()*.5,base:Math.floor(R()*len)});
  }
  for(let i=0;i<cols*rows;i++) sorte.push([R(),R(),Math.floor(R()*1000)]);
  for(let c=0;c<cols;c++){ const u=(c+.5)/cols*2-1; forma.push(1-.3*u*u+(R()-.5)*.35); }
  const plano={faixas,sorte,forma};
  if(ABERTURAS.size>40) ABERTURAS.clear(); ABERTURAS.set(chave,plano); return plano;
}
function abertura(P,G,r,uid,lay){
  const {W,H}=G, T=ABERTURA_T, cols=Math.max(4,Math.round(P.celulas)), cs=W/cols, rows=Math.ceil(H/cs);
  const {faixas,sorte,forma}=planoAbertura(P,G,cs,cols,rows);
  const tons=TONS_AB[P.tonsAb]||TONS_AB.verdes, hastes=tons.hastes, quadros=tons.quadros, fundo=FUNDOS[P.fundo]||C.floresta;
  // tempo da vinheta: 0 (parado) = quadro final; animando, fecha o laço em 8 s na velocidade 1×
  const t0=P._t||0, t = t0 ? (((t0*(P.velAb??1))%T.laco)+T.laco)%T.laco : T.fim;
  const ease=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3), easeIO=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, c01=x=>Math.max(0,Math.min(1,x));
  const out=[], defs=[], grads=new Map();
  const grad=(a,b)=>{ const k=a+b; let id=grads.get(k);
    if(!id){ id=`${uid}ab${grads.size}`; grads.set(k,id); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`); }
    return id; };
  const fg=cs*.01;
  // 1. hastes
  const calma=c01((t-T.logo)/2);
  faixas.forEach((s,c)=>{
    const x=c*cs, pe=ease((t-s.atraso*.6)/T.entra), entra=(1-pe)*H*1.1*s.dir;
    const amp=s.amp*(P.balancoAb??.5)*2*(1-.7*calma), osc=Math.sin(t*s.vel*2.2+s.fase)*amp*cs;
    let off=(s.base*cs+entra+osc)%(s.len*cs); if(off>0) off-=s.len*cs;
    for(let k=0; off+k*s.len*cs<H; k++){ const y0=off+k*s.len*cs;
      for(const g of s.segs){ const y=y0+g.y*cs, hh=g.n*cs; if(y>H||y+hh<0) continue;
        out.push(`<rect x="${f2(x-fg)}" y="${f2(y-fg)}" width="${f2(cs+fg*2)}" height="${f2(hh+fg*2)}" fill="url(#${grad(hastes[g.a%hastes.length],hastes[g.b%hastes.length])})"/>`); } }
  });
  // 2. faixa central que se abre em pixels (cada linha agrupa as células vizinhas da mesma cor)
  const abre=easeIO((t-T.abre)/T.abreDur);
  if(abre>0){
    const cy=H/2/cs, base=rows*(W<H?.2:.32)*(P.faixaAb??1), livre=W<H?2.6:2.4;
    for(let l=0;l<rows;l++){ let ini=-1, cor=null;
      const fecha=c=>{ if(cor) out.push(`<rect x="${f2(ini*cs-fg)}" y="${f2(l*cs-fg)}" width="${f2((c-ini)*cs+fg*2)}" height="${f2(cs+fg*2)}" fill="${cor}"/>`); };
      for(let c=0;c<=cols;c++){ let f=null;
        if(c<cols){ const meia=base*forma[c]*abre, [j,p,ti]=sorte[c*rows+l], dr=Math.abs(l+.5-cy), d=dr/Math.max(meia,.001)+(j-.5)*.45;
          if(d<.7){ f=fundo; if(d>.4&&p<.14&&dr>livre) f=quadros[ti%quadros.length]; }
          else if(d<1.05) f = p<.5||dr<=livre ? fundo : quadros[ti%quadros.length]; }
        if(f!==cor){ fecha(c); ini=c; cor=f; } }
    }
  }
  // 3. logo surge no centro, subindo um pouco e se revelando de baixo para cima
  const p=ease((t-T.logo)/T.logoDur), L=LOGOS[P.logo];
  if(p>0 && L){
    const k=P.tamLogoAb??1, alto=rows*cs*(W<H?.2:.32)*(P.faixaAb??1)*.75*k, lw=Math.min(W*(W<H?.66:.5)*k, alto*L.w/L.h), lh=lw*L.h/L.w, x=(W-lw)/2, y=(H-lh)/2+(1-p)*cs*1.2;
    const par=LOGO_CORES[P.logoCor] || (escuro(fundo)?[C.areia,C.pistache]:[C.floresta,C.oliva]);
    defs.push(`<clipPath id="${uid}abl"><rect x="${f2(x-10)}" y="${f2(y+lh*(1-p)-4)}" width="${f2(lw+20)}" height="${f2(lh*p+8)}"/></clipPath>`);
    out.push(`<g clip-path="url(#${uid}abl)"${p<1?` opacity="${f2(p)}"`:''}><svg x="${f2(x)}" y="${f2(y)}" width="${f2(lw)}" height="${f2(lh)}" viewBox="${L.vb}">${L.inner.replaceAll('{{A}}',par[0]).replaceAll('{{B}}',par[1])}</svg></g>`);
  }
  return {defs:defs.join(''), body:`<g shape-rendering="crispEdges">${out.join('')}</g>`};
}

/* ───────── Render ───────── */
let UID = 0;
function render(P, opts={}){
  if(opts.t!=null) P = {...P, _t:opts.t}; else if(P.tempo) P = {...P, _t:P.tempo};
  const G = geom(P), r = rng(P.seed), uid = `m${UID++}_`; FUID = uid;
  FOTO = opts.foto || null; FOTO_FUNDO = opts.fotoFundo || null; FOTO_FRAME = opts.fotoFrame || null;
  const grade = P.modo==='mosaico'||P.modo==='hibrido'||P.modo==='copa'||P.modo==='abertura';
  const snapX = grade ? G.W/P.celulas : (['baixo','topo','espelho'].includes(P.orient) ? G.W/P.colunas : 0);
  const snapY = grade ? G.W/P.celulas : 0;
  const lay = layout(P,G,snapX,snapY);
  if(opts.camada){ const cam=typeof opts.camada==='function'?opts.camada(G,P):opts.camada; lay.reserva.push(...(cam.reserva||[])); lay.camada=cam.svg||''; } // peças do kit: layout externo + áreas que o fundo respeita
  const fundo = P.modo==='mosaico' ? FUNDOS[P.fundoM] : FUNDOS[P.fundo];
  const gen = ({brotos, mosaico, hibrido, bio, copa, abertura}[P.modo] || brotos)(P,G,r,uid,lay);
  const size = opts.export ? `width="${G.W}${G.u}" height="${G.H}${G.u}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${G.W} ${G.H}" ${size} preserveAspectRatio="xMidYMid meet">`
    + (opts.fontCSS ? `<style>${opts.fontCSS}</style>` : '')
    + `<defs>${gen.defs}${(P.fundoFoto&&FOTO_FUNDO)||(P.frame&&FOTO_FRAME)?filtrosFoto():''}<clipPath id="${uid}quadro"><rect width="${G.W}" height="${G.H}"/></clipPath></defs><rect width="${G.W}" height="${G.H}" fill="${fundo}"/>`
    + `<g clip-path="url(#${uid}quadro)">`
    + (P.fundoFoto && FOTO_FUNDO ? `<g id="foto-fundo">${fotoCover(FOTO_FUNDO,0,0,G.W,G.H,P.fundoZoom,P.fundoFx,P.fundoFy,P.fundoTrat)}${P.veu>0?`<rect width="${G.W}" height="${G.H}" fill="${fundo}" opacity="${f2(P.veu)}"/>`:''}</g>` : '')
    + `<g id="fundo-gerado">${gen.body}</g><g id="layout">${layoutSVG(lay,opts.ocultar)}${lay.camada||''}</g></g>`
    + (opts.guias && G.b ? `<rect x="${G.b}" y="${G.b}" width="${G.box.w}" height="${G.box.h}" fill="none" stroke="#CDB4E8" stroke-width="${G.s*.002}" stroke-dasharray="${G.s*.01}"/>` : '')
    + `</svg>`;
}

window.Maquina = {render, geom, medir, esc, f2, rng, PARES, DEFAULT, FORMATOS, FUNDOS, LOGO_CORES, C, RAMPAS, escuro};
})();
