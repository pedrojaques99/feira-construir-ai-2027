/* Peças do Kit 2027: arquitetura de informação herdada de 2026 (logo, edição, data, local, prova, patrocínio, chamada)
   desenhada no idioma 2027 (blocos retos na grade das células). O fundo vem da máquina e desvia de tudo que a peça reserva.
   Números e patrocinadores de 2027 que ainda não existem ficam como placeholder visível — nada inventado. */
(function(){
const M = window.Maquina, {C, medir, esc, f2} = M;

const FEIRA = {
  edicao:'6ª EDIÇÃO', data:'14 A 17 DE SETEMBRO', ano:'2027', dataCurta:'14—17 SET 2027',
  local:'EXPOCENTRO', cidade:'BALN. CAMBORIÚ', gratis:'ENTRADA GRATUITA',
  claim:['A MAIOR FEIRA DA','CONSTRUÇÃO CIVIL','DE SANTA CATARINA'],
  prova:['+33 MIL','VISITANTES EM 2026'],           // VSN-854: 33.181 visitantes oficiais em 2026
  conceito:'CONCEITO 2027', tema:'BIOFILIA',
  insta:'@FEIRACONSTRUIRAI', site:'CONSTRUIR.AI',
};

/* ícones (traço 24×24, lucide) */
const ICONE = {
  data:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  local:'<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  seta:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  insta:'<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
  mic:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  loja:'<path d="M2 7l2-4h16l2 4M4 7v13h16V7M2 7h20M9 20v-6h6v6"/>',
  mapa:'<path d="M14.1 5.5 9.9 3.4a2 2 0 0 0-1.8 0L3.6 5.7A1 1 0 0 0 3 6.6v12.8a1 1 0 0 0 1.4.9l3.7-1.9a2 2 0 0 1 1.8 0l4.2 2.1a2 2 0 0 0 1.8 0l4.5-2.3a1 1 0 0 0 .6-.9V4.6a1 1 0 0 0-1.4-.9l-3.7 1.9a2 2 0 0 1-1.8 0ZM15 5.8v15M9 3.2v15"/>',
  ticket:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2ZM13 5v2M13 17v2M13 11v2"/>',
  jornal:'<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/>',
  folha:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
};
const icone = (k,x,y,t,cor) => `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(t/24)})" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONE[k]}</g>`;

/* contexto de desenho de uma peça: tudo encaixa na grade das células (cs) */
function Kx(G,P){
  const {box,s} = G, cs = G.W/P.celulas, out=[], res=[], claro = !M.escuro(M.FUNDOS[P.fundo]||C.mata);
  const up = v => Math.ceil(v/cs-1e-6)*cs, snap = v => Math.round(v/cs)*cs;
  const LS = (fs,ls) => ls ?? (fs >= s*.05 ? M.TRACK_DISPLAY : 0);   // Funnel Sans -4% no tamanho display (regra 2027)
  const k = {
    G, box, s, cs, up, snap, W:G.W, H:G.H, claro,
    tinta: claro ? C.floresta : C.areia, tinta2: claro ? C.oliva : C.pistache,   // texto solto e logo seguem o fundo
    m: Math.max(cs, snap(s*.06)),                         // margem na grade
    reserva(R,pad=0,opaco=false){ res.push({x:R.x-pad,y:R.y-pad,w:R.w+2*pad,h:R.h+2*pad,opaco}); return R },
    raw(svg){ out.push(svg) },
    /* bloco reto com texto (o idioma 2027); alinha: l | r | c (x é a borda/centro correspondente) */
    largura(txt,{fs,peso=600,ls,ic=null,padX=.55,w0=0}={}){ ls=LS(fs,ls); if(ic==='data'||ic==='local') return M.selo(ic,txt,0,0,fs).w; return Math.max(w0, up(medir(txt,fs,peso)+txt.length*fs*ls+fs*padX*2+(ic?fs*1.45:0))) },
    bloco(x,y,txt,{fs,fill=C.floresta,cor,peso=600,ls,ic=null,alinha='l',padX=.55,altura=1.9,w0=0,livre=false}={}){
      if(ic==='data'||ic==='local'){ // data e local: sempre os selos do Figma 2027 (mesmo componente da máquina)
        const hh = up(fs*M.SELO.d), S = M.selo(ic, txt, alinha==='l'?snap(x):x, snap(y)+(hh-fs*M.SELO.d)/2, fs, {alinha});
        out.push(S.svg); const R={x:S.x,y:snap(y),w:S.w,h:hh}; return livre ? R : k.reserva(R,0,true); }
      cor = cor || (M.escuro(fill)?C.areia:C.mata); ls = LS(fs,ls);
      const icW = ic ? fs*1.45 : 0, tw = medir(txt,fs,peso) + txt.length*fs*ls;
      const w = Math.max(w0, up(tw + fs*padX*2 + icW)), h = up(fs*altura);
      x = alinha==='r' ? snap(x)-w : alinha==='c' ? snap(x-w/2) : snap(x); y = snap(y);
      out.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fill}"/>`);
      const tx = x + (w - tw - icW)/2;
      if(ic) out.push(icone(ic, tx, y+h/2-fs*.55, fs*1.1, cor));
      out.push(`<text x="${f2(tx+icW)}" y="${f2(y+h/2+fs*.36)}" font-family="Funnel Sans" font-weight="${peso}" font-size="${f2(fs)}" letter-spacing="${f2(fs*ls)}" fill="${cor}">${esc(txt)}</text>`);
      return livre ? {x,y,w,h} : k.reserva({x,y,w,h},0,true);
    },
    /* pilha de blocos (como o título da máquina), em degrau */
    pilha(x,y,linhas,{fs,fill=C.floresta,cor,degrau=true,alinha='l',peso=600}={}){
      let yy=y, R=null;
      linhas.forEach((t,i)=>{ const dx = degrau&&i%2 ? cs : 0;
        const b = k.bloco(alinha==='r'?x-dx:x+dx, yy, t, {fs,fill,cor,peso,altura:1.5,padX:.4,alinha}); yy = b.y+b.h;
        R = R ? {x:Math.min(R.x,b.x),y:R.y,w:Math.max(R.x+R.w,b.x+b.w)-Math.min(R.x,b.x),h:yy-R.y} : {...b}; });
      return R;
    },
    /* texto sem bloco */
    texto(x,y,txt,{fs,cor,peso=600,ls,anchor='start'}={}){
      ls = LS(fs,ls);
      cor = cor===C.areia||!cor ? k.tinta : cor===C.pistache ? k.tinta2 : cor;
      const w = medir(txt,fs,peso) + txt.length*fs*ls;
      out.push(`<text x="${f2(x)}" y="${f2(y+fs*.8)}" text-anchor="${anchor}" font-family="Funnel Sans" font-weight="${peso}" font-size="${f2(fs)}" letter-spacing="${f2(fs*ls)}" fill="${cor}">${esc(txt)}</text>`);
      const x0 = anchor==='end'?x-w:anchor==='middle'?x-w/2:x;
      return k.reserva({x:x0,y,w,h:fs*1.05});
    },
    /* logo da feira (logos.js); alinha l|r|c */
    logo(x,y,h,{v='logo-vertical',par,alinha='l'}={}){
      par = par || [k.tinta, k.tinta2];
      const L = LOGOS[v], w = h*L.w/L.h;
      x = alinha==='r' ? x-w : alinha==='c' ? x-w/2 : x;
      out.push(`<svg x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" viewBox="${L.vb}">${L.inner.replaceAll('{{A}}',par[0]).replaceAll('{{B}}',par[1])}</svg>`);
      return k.reserva({x,y,w,h}, cs*.5);
    },
    larguraLogo(h,v='logo-vertical'){ const L=LOGOS[v]; return h*L.w/L.h },
    /* faixa de patrocínio: espaços de logo marcados (2027 ainda sem patrocinadores) */
    patrocinio(x,y,w,h,{cor=C.areia,fundo='rgba(16,28,18,.94)'}={}){
      x=snap(x); y=snap(y); w=up(w); h=up(h);
      const fs = Math.min(h*.16, cs*.9), lab = fs*1.6, gap = cs*.5;
      const tiers = [['OURO',2],['PRATA',1],['BRONZE',1]], tot = 4;
      out.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" fill="${fundo}"/>`);
      out.push(`<text x="${f2(x+gap)}" y="${f2(y+gap+fs*.8)}" font-family="Funnel Sans" font-weight="600" font-size="${f2(fs)}" letter-spacing="0" fill="${cor}" opacity=".7">PATROCÍNIO</text>`);
      let cx = x+gap; const iw = (w-gap*(tiers.length+1))/tot, ih = h-gap*2-lab-fs*1.4;
      tiers.forEach(([n,q])=>{
        const ww = iw*q;
        for(let i=0;i<q;i++){ const bx=cx+i*iw+(i?gap*.3:0), bw=iw-(q>1?gap*.3:0);
          out.push(`<rect x="${f2(bx)}" y="${f2(y+gap+lab)}" width="${f2(bw)}" height="${f2(ih)}" fill="none" stroke="${cor}" stroke-opacity=".28" stroke-width="${f2(Math.max(.4,h*.006))}" stroke-dasharray="${f2(fs*.5)} ${f2(fs*.4)}"/>`);
          out.push(`<text x="${f2(bx+bw/2)}" y="${f2(y+gap+lab+ih/2+fs*.35)}" text-anchor="middle" font-family="Funnel Sans" font-weight="500" font-size="${f2(fs)}" fill="${cor}" opacity=".4">[logo]</text>`); }
        out.push(`<text x="${f2(cx+ww/2)}" y="${f2(y+h-gap*.6)}" text-anchor="middle" font-family="Funnel Sans" font-weight="600" font-size="${f2(fs*.85)}" letter-spacing="0" fill="${cor}" opacity=".6">${n}</text>`);
        cx += ww + gap;
      });
      return k.reserva({x,y,w,h},0,true);
    },
    fim(){ return {svg:out.join(''), reserva:res} },
  };
  return k;
}

/* pedaços que se repetem */
function dataLocal(k,x,y,fs,{alinha='l',empilha=true,cores='claro'}={}){
  const fD = k.claro ? C.floresta : C.pistache, fL = k.claro ? C.mata : C.areia;
  const tD=`${FEIRA.data} DE ${FEIRA.ano}`, tL=`${FEIRA.local} | ${FEIRA.cidade}`;
  if(!empilha && alinha==='c'){ const wa=k.largura(tD,{fs,ic:'data',peso:700}), wb=k.largura(tL,{fs,ic:'local'}), x0=x-(wa+wb+k.cs)/2;
    const a=k.bloco(x0,y,tD,{fs,fill:fD,ic:'data',peso:700}); const b=k.bloco(a.x+a.w+k.cs,y,tL,{fs,fill:fL,ic:'local'});
    return {x:a.x,y:a.y,w:b.x+b.w-a.x,h:a.h}; }
  const a = k.bloco(x,y,tD,{fs,fill:fD,ic:'data',alinha,peso:700});
  const b = empilha ? k.bloco(x,a.y+a.h,tL,{fs,fill:fL,ic:'local',alinha,peso:600})
                    : k.bloco(alinha==='r'?a.x-k.cs:a.x+a.w+k.cs,a.y,tL,{fs,fill:fL,ic:'local',alinha,peso:600});
  return {x:Math.min(a.x,b.x), y:a.y, w:Math.max(a.x+a.w,b.x+b.w)-Math.min(a.x,b.x), h:Math.max(a.y+a.h,b.y+b.h)-a.y};
}
const edicao = (k,x,y,fs,o={}) => k.bloco(x,y,FEIRA.edicao,{fs,fill:C.lavanda,cor:C.mata,peso:700,...o});

/* ───────── modelos ───────── */
const PX = (w,h) => ({w,h,u:'px'}), MM = (w,h) => ({w,h,u:'mm'});
const PECAS = [
  // ── social ──
  {id:'std-feed', grupo:'Social', nome:'Save the date · feed', fmt:PX(1080,1350), p:{celulas:24, altMax:.7, altMin:.4},
   desenha(k){ const {box,m,s}=k, x=box.x+m;
     const lg = k.logo(x, box.y+m, s*.26);
     edicao(k, box.x+box.w-m, box.y+m, s*.032, {alinha:'r'});
     const c = k.pilha(x, lg.y+lg.h+k.cs*2, FEIRA.claim, {fs:s*.05});
     dataLocal(k, x, c.y+c.h+k.cs, s*.036); }},
  {id:'std-story', grupo:'Social', nome:'Save the date · story', fmt:PX(1080,1920), p:{celulas:24, altMax:.55, altMin:.3},
   desenha(k){ const {box,m,s}=k, x=box.x+m, top=box.y+k.snap(250);   // 250 px: área segura do topo do story
     const lg = k.logo(x, top, s*.3);
     edicao(k, box.x+box.w-m, top, s*.034, {alinha:'r'});
     const c = k.pilha(x, lg.y+lg.h+k.cs*2, FEIRA.claim, {fs:s*.058});
     const d = dataLocal(k, x, c.y+c.h+k.cs, s*.04);
     k.bloco(x, d.y+d.h+k.cs*2, `CREDENCIAMENTO  →  ${FEIRA.site}`, {fs:s*.034, fill:C.lavanda, cor:C.mata, peso:700}); }},
  {id:'avatar', grupo:'Social', nome:'Avatar (foto de perfil)', fmt:PX(1080,1080), p:{celulas:20, altMax:.5, altMin:.3, letrasOn:false},
   desenha(k){ const {box,s}=k, h=s*.56; const lg=k.logo(box.x+box.w/2, box.y+box.h/2-h*.56, h, {alinha:'c'});
     k.bloco(box.x+box.w/2, lg.y+lg.h+k.cs, FEIRA.ano, {fs:s*.05, fill:C.pistache, peso:700, alinha:'c'}); }},
  ...[['data','Agenda'],['mic','Palestras'],['loja','Expositores'],['mapa','Mapa'],['ticket','Credenciamento'],['folha','Conceito']].map(([ic,n],i)=>({
    id:'destaque-'+ic, grupo:'Destaques', nome:`Destaque · ${n}`, fmt:PX(1080,1080), seed:i*31, p:{celulas:16, altMax:.45, altMin:.25, letrasOn:false, esporos:.35},
    desenha(k){ const {box,s,cs}=k, t=k.up(s*.42), x=k.snap(box.x+box.w/2-t/2), y=k.snap(box.y+box.h/2-t/2);
      k.raw(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(t)}" height="${f2(t)}" fill="${C.floresta}"/>`); k.reserva({x,y,w:t,h:t},0,true);
      k.raw(icone(ic, x+t*.2, y+t*.2, t*.6, C.pistache)); }})),
  {id:'capa-linkedin', grupo:'Capas', nome:'Capa LinkedIn', fmt:PX(1584,396), p:{celulas:48, altMax:.95, altMin:.5},
   desenha(k){ const {box,m,s,cs}=k, h=s*.26, xr=box.x+box.w-m;   // a foto de perfil cobre o canto esquerdo: tudo à direita
     const lg = k.logo(xr, box.y+m, h, {v:'logo-horizontal', alinha:'r'});
     dataLocal(k, xr, lg.y+lg.h+cs*1.5, s*.055, {alinha:'r', empilha:false}); }},
  {id:'capa-facebook', grupo:'Capas', nome:'Capa Facebook', fmt:PX(1640,624), p:{celulas:40, altMax:.9, altMin:.45},
   desenha(k){ const {box,m,s,cs}=k, h=s*.3;
     const lg = k.logo(box.x+box.w-m, box.y+m, h, {v:'logo-horizontal', alinha:'r'});
     edicao(k, box.x+box.w-m, lg.y+lg.h+cs, s*.05, {alinha:'r'});
     dataLocal(k, box.x+box.w-m, lg.y+lg.h+cs*4, s*.05, {alinha:'r'}); }},
  {id:'capa-youtube', grupo:'Capas', nome:'Capa YouTube (texto na área segura)', fmt:PX(2560,1440), p:{celulas:48, altMax:.75, altMin:.4},
   desenha(k){ const {box,cs}=k, sx=box.x+(box.w-1546)/2, sy=box.y+(box.h-423)/2;   // área segura que aparece em todos os aparelhos
     const lg = k.logo(sx, sy+k.cs, 423-cs*2, {v:'logo-vertical'});
     const c = k.pilha(lg.x+lg.w+cs*2, sy+cs, FEIRA.claim, {fs:58});
     dataLocal(k, c.x, c.y+c.h+cs, 40, {empilha:false}); }},
  {id:'meet', grupo:'Capas', nome:'Fundo videochamada (Meet)', fmt:PX(1920,1080), p:{celulas:40, altMax:.6, altMin:.3},
   desenha(k){ const {box,m,s,cs,W,H}=k;
     k.reserva({x:W*.28,y:H*.12,w:W*.44,h:H*.88});    // o rosto fica no centro: o fundo deixa o meio limpo
     const lg = k.logo(box.x+box.w-m, box.y+m, s*.11, {v:'logo-horizontal', alinha:'r'});
     k.bloco(box.x+box.w-m, lg.y+lg.h+cs, `${FEIRA.dataCurta}  ·  ${FEIRA.local}`, {fs:s*.022, fill:C.pistache, alinha:'r', peso:700}); }},
  {id:'email', grupo:'Capas', nome:'Header de e-mail', fmt:PX(600,240), p:{celulas:30, altMax:.9, altMin:.5},
   desenha(k){ const {box,m,s,cs}=k;
     const lg = k.logo(box.x+m, box.y+m, s*.42, {v:'logo-vertical'});
     k.bloco(box.x+box.w-m, box.y+m, FEIRA.dataCurta, {fs:s*.07, fill:C.pistache, alinha:'r', peso:700});
     k.bloco(box.x+box.w-m, box.y+m+k.up(s*.07*1.9), `${FEIRA.local} | ${FEIRA.cidade}`, {fs:s*.06, fill:C.areia, alinha:'r'}); }},

  // ── mídia externa ──
  {id:'outdoor', grupo:'Mídia externa', nome:'Outdoor 9×3 m', fmt:MM(9000,3000), p:{celulas:54, altMax:.95, altMin:.6, sangria:0, _estrito:false},
   desenha(k){ const {box,m,s,cs}=k, x=box.x+m;
     const lh = box.h-m*2-cs*2, lw = k.larguraLogo(lh), px = k.snap(box.x+box.w-m-lw-cs*2);
     k.raw(`<rect x="${f2(px)}" y="0" width="${f2(k.W-px)}" height="${f2(k.H)}" fill="${C.mata}"/>`);   // painel do logo: as hastes passam por trás
     const lg = k.logo(box.x+box.w-m, box.y+m, lh, {alinha:'r'});
     const a = k.bloco(x, box.y+m, `${FEIRA.data}`, {fs:s*.11, fill:C.pistache, ic:'data', peso:700});
     const b = k.bloco(x, a.y+a.h, `${FEIRA.local}  |  ${FEIRA.cidade}  |  ${FEIRA.gratis}`, {fs:s*.06, fill:C.areia, ic:'local'});
     edicao(k, x, b.y+b.h+cs, s*.06);
     k.patrocinio(x, box.y+box.h-m-k.up(s*.24), Math.min(lg.x-x-cs*3, box.w*.46), s*.24); }},
  {id:'painel-digital', grupo:'Mídia externa', nome:'Painel digital vertical 576×1920', fmt:PX(576,1920), p:{celulas:16, altMax:.5, altMin:.3},
   desenha(k){ const {box,m,s,cs}=k, x=box.x+m;
     const lg = k.logo(x, box.y+m*2, (box.w-m*2)*1.05*LOGOS['logo-vertical'].h/LOGOS['logo-vertical'].w);
     const e = edicao(k, x, lg.y+lg.h+cs, s*.06);
     const a = k.bloco(x, e.y+e.h+cs, '14—17', {fs:s*.165, fill:C.pistache, peso:700, altura:1.5, padX:.25});
     const b = k.bloco(x, a.y+a.h, 'SETEMBRO 2027', {fs:s*.075, fill:C.pistache, peso:700, w0:a.w});
     k.bloco(x, b.y+b.h+cs, FEIRA.local, {fs:s*.06, fill:C.areia, ic:'local'}); }},

  // ── evento ──
  {id:'banner', grupo:'Evento', nome:'Banner roll-up 85×200 cm', fmt:MM(850,2000), p:{celulas:24, altMax:.5, altMin:.3, sangria:3, _estrito:false},
   desenha(k){ const {box,m,s,cs}=k, x=box.x+m;
     const lg = k.logo(x, box.y+m, s*.42);
     k.texto(lg.x+lg.w+cs*2, lg.y+cs, FEIRA.claim[0], {fs:s*.042, cor:C.areia, peso:700});
     k.texto(lg.x+lg.w+cs*2, lg.y+cs+s*.055, FEIRA.claim[1], {fs:s*.042, cor:C.areia, peso:700});
     k.texto(lg.x+lg.w+cs*2, lg.y+cs+s*.11, FEIRA.claim[2], {fs:s*.042, cor:C.pistache, peso:500});
     const t = k.texto(x, lg.y+lg.h+cs*3, FEIRA.conceito, {fs:s*.04, cor:C.pistache, peso:500, ls:0});
     const tema = k.bloco(x, t.y+t.h+cs*.5, FEIRA.tema, {fs:s*.16, fill:C.floresta, peso:700, altura:1.35, padX:.3});
     const p1 = k.bloco(x, tema.y+tema.h+cs*2, FEIRA.prova[0], {fs:s*.11, fill:C.lavanda, cor:C.mata, peso:700, altura:1.4, padX:.3});
     const p2 = k.bloco(x, p1.y+p1.h, FEIRA.prova[1], {fs:s*.035, fill:C.lavanda, cor:C.mata, w0:p1.w});
     const d = dataLocal(k, x, p2.y+p2.h+cs*2, s*.045);
     const f = k.bloco(x, d.y+d.h+cs*2, FEIRA.insta, {fs:s*.04, fill:'#16261A', cor:C.areia, ic:'insta', w0:box.w-m*2});
     k.bloco(x, f.y+f.h, `CREDENCIAMENTO  →  ${FEIRA.site}`, {fs:s*.04, fill:'#16261A', cor:C.pistache, peso:700, w0:box.w-m*2});
     k.patrocinio(x, box.y+box.h-m-k.up(s*.3), box.w-m*2, s*.3); }},
  {id:'telao', grupo:'Evento', nome:'Telão 8×3 m (1920×720)', fmt:PX(1920,720), p:{celulas:48, altMax:.9, altMin:.5},
   desenha(k){ const {box,s,cs}=k, h=s*.62, cx=box.x+box.w/2;
     const L=LOGOS['logo-horizontal'], lw=h*.6*L.w/L.h;
     const lg = k.logo(cx, box.y+box.h*.2, h*.6, {v:'logo-horizontal', alinha:'c'});
     dataLocal(k, cx, lg.y+lg.h+cs*2, s*.055, {alinha:'c', empilha:false}); }},
];

/* crachás: 8 categorias (como 2026), cada uma com sua cor; nome e empresa como campos de dado variável */
const CATEGORIAS = [
  ['VISITANTE', {fundo:'areia', par:'floresta'}, C.floresta],
  ['EXPOSITOR', {fundo:'mata', par:'original'}, C.pistache],
  ['STAFF', {fundo:'floresta', par:'pistache'}, C.lavanda],
  ['IMPRENSA', {fundo:'salvia', par:'salvia'}, C.mata],
  ['PALESTRANTE', {fundo:'mata', par:'lavanda'}, C.lavanda],
  ['CONVIDADO ESPECIAL', {fundo:'floresta', par:'original'}, C.areia],
  ['INFLUENCER', {fundo:'lavanda', par:'floresta'}, C.floresta],
  ['PRESTADOR DE SERVIÇOS', {fundo:'mata', par:'salvia'}, C.salvia],
];
CATEGORIAS.forEach(([cat,cores,faixa],i)=>PECAS.push({
  id:'cracha-'+i, grupo:'Crachás 10×14 cm', nome:cat, fmt:MM(100,140), seed:i*97, p:{celulas:22, celTam:.65, altMax:.78, altMin:.5, sangria:3, _estrito:false, ...cores},
  desenha(k,P){ const {box,m,s,cs,W}=k, x=box.x+m, claro=!M.escuro(M.FUNDOS[P.fundo]);
    const par = claro ? [C.floresta, C.oliva] : [C.areia, C.pistache];
    // furo do cordão: área livre no topo
    k.reserva({x:W/2-s*.12,y:0,w:s*.24,h:box.y+s*.1});
    const lg = k.logo(x, box.y+m+s*.06, s*.3, {par});
    k.texto(box.x+box.w-m, lg.y, FEIRA.edicao, {fs:s*.05, cor:par[0], peso:700, anchor:'end'});
    k.texto(box.x+box.w-m, lg.y+s*.065, FEIRA.dataCurta, {fs:s*.04, cor:par[1], peso:600, anchor:'end'});
    // campos de dado variável (impressão do credenciamento)
    const nome = k.bloco(x, lg.y+lg.h+cs*3, 'NOME DO PARTICIPANTE', {fs:s*.06, fill:C.areia, cor:C.mata, peso:700, w0:box.w-m*2, livre:true});
    k.bloco(x, nome.y+nome.h, 'EMPRESA', {fs:s*.045, fill:C.areia, cor:C.oliva, w0:box.w-m*2, livre:true});
    const fx = k.bloco(box.x-k.box.x, box.y+box.h-k.up(s*.34)-k.up(s*.075*1.9), cat, {fs:s*.075, fill:faixa, peso:700, w0:W, altura:1.9});
    k.patrocinio(0, fx.y+fx.h, W, k.H-(fx.y+fx.h)-box.y, {fundo:'rgba(16,28,18,.94)'});
    k.raw(`<rect x="0" y="${f2(k.H-box.y)}" width="${f2(W)}" height="${f2(box.y)}" fill="rgba(16,28,18,.94)"/>`); }  // sangria continua a faixa
}));
/* cordão: tira contínua 2×90 cm, logo repetido */
PECAS.push({id:'cordao', grupo:'Crachás 10×14 cm', nome:'Cordão 2×90 cm', fmt:MM(900,20), p:{celulas:180, altMax:.9, altMin:.5, sangria:0, letrasOn:false},
  desenha(k){ const {cs,H,W}=k, L=LOGOS['logo-horizontal'], h=H*.5, w=h*L.w/L.h, passo=w+H*4;
    for(let x=H*1.5, i=0; x+w<W; x+=passo, i++){
      k.raw(`<rect x="${f2(k.snap(x-H*.5))}" y="0" width="${f2(k.up(w+H))}" height="${f2(H)}" fill="${C.mata}"/>`);
      k.logo(x, (H-h)/2, h, {v:'logo-horizontal'});
      k.texto(x+w+H*1.2, H*.32, i%2?FEIRA.dataCurta:FEIRA.edicao+' · 2027', {fs:H*.32, cor:C.pistache, peso:700}); } }});

/* parâmetros por tema: os dois do conceito 2027 */
const TEMAS = {
  hibrido:{nome:'Híbrido', p:{modo:'hibrido', esporos:.55, alcance:.35, letras:.3, giroCel:.5}},
  copa:{nome:'Copa', p:{modo:'copa', arvores:0, abertura:.8, folhagem:.85, galhos:.55, aneis:.7, esporos:.45, alcance:.3, letras:.25, giroCel:.5}},
};

/* monta P e a camada de uma peça */
function preparar(peca, tema, seed, ajuste={}){
  const f = peca.fmt;
  const P = {...M.DEFAULT, _estrito:true, ...TEMAS[tema].p, ...peca.p, formato:'custom', cw:f.w, ch:f.h, cu:f.u,
    seed:(seed||2027)+(peca.seed||0), mostrarTexto:false, logo:'nenhum', mov:{}, extras:[], _t:0, ...ajuste};
  const camada = G => { const k = Kx(G, {...P, celulas:(ajuste.celulasGrade||peca.p.celulas||P.celulas)}); peca.desenha(k,P); return k.fim(); };
  return {P, camada};
}
function renderPeca(peca, tema, seed, opts={}, ajuste={}){ const {P,camada} = preparar(peca,tema,seed,ajuste); return M.render(P,{...opts, camada}); }

window.Kit = {PECAS, TEMAS, FEIRA, renderPeca, preparar};
})();
