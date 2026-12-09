(() => {
  'use strict';
  const produtos = Array.isArray(window.PRODUTOS) ? window.PRODUTOS : [];
  const categorias = Array.isArray(window.CATEGORIAS) ? window.CATEGORIAS : ['Todos'];
  const filters = document.querySelector('#filters');
  const grid = document.querySelector('#grid');
  const empty = document.querySelector('#empty');
  const count = document.querySelector('#count');
  document.querySelector('#year').textContent = new Date().getFullYear();
  let atual = 'Todos';
  const brl = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
  function criar(tag, cls, texto) { const el=document.createElement(tag); if(cls) el.className=cls; if(texto !== undefined) el.textContent=texto; return el; }
  function seguro(url) { try {const u=new URL(url);return u.protocol==='https:' ? u.href : null;} catch {return null;} }
  function misturarTodos(lista){
    // "Todos" misturado: cada rodada pega o produto mais recente de cada categoria,
    // depois o segundo de cada, e assim por diante; a ordem das categorias muda a
    // cada carregamento, entao nenhuma categoria domina o topo.
    const porCategoria={}; const ordem=[];
    lista.forEach(p=>{ if(!porCategoria[p.categoria]){porCategoria[p.categoria]=[];ordem.push(p.categoria);} porCategoria[p.categoria].push(p); });
    for(let i=ordem.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=ordem[i];ordem[i]=ordem[j];ordem[j]=t;}
    const resultado=[]; let rodada=0;
    for(;;){ let sobrou=false; for(const cat of ordem){ const item=porCategoria[cat][rodada]; if(item){resultado.push(item);sobrou=true;} } if(!sobrou) break; rodada++; }
    return resultado;
  }
  function render() {
    grid.replaceChildren();
    const filtrados=produtos.filter(p=>atual==='Todos'||p.categoria===atual).slice().reverse(); // mais recentes primeiro: o ultimo produto cadastrado aparece no topo
    const lista=atual==='Todos'?misturarTodos(filtrados):filtrados; // em "Todos" as categorias se misturam; dentro de cada categoria continua o mais recente primeiro
    count.textContent=`${lista.length} ${lista.length===1?'produto':'produtos'}`;
    empty.hidden=lista.length!==0;
    if(lista.length===0) { empty.querySelector('h3').textContent=produtos.length ? 'Nenhum produto nesta categoria ainda' : 'Novidades a caminho!'; empty.querySelector('p').textContent=produtos.length ? 'Experimente outra categoria para continuar explorando.' : 'Estamos preparando nossa seleção de achadinhos. Volte em breve para descobrir os produtos.'; }
    lista.forEach(p=>{
      const card=criar('article','card');
      const visual=criar('div','card-visual');
      const fotos=Array.isArray(p.imagens)&&p.imagens.length?p.imagens:(p.imagem?[p.imagem]:[]);
      if(fotos.length){const img=criar('img');img.src=fotos[0];img.alt=p.nome||'Imagem do produto';img.loading='lazy';img.decoding='async';img.draggable=false;visual.append(img);
        if(fotos.length>1){let atualFoto=0;const dots=[];
          const mostrar=(i)=>{atualFoto=(i+fotos.length)%fotos.length;img.src=fotos[atualFoto];img.alt=`${p.nome||'Imagem do produto'} — foto ${atualFoto+1} de ${fotos.length}`;dots.forEach((d,j)=>{d.setAttribute('aria-pressed',String(j===atualFoto));});};
          const btnFoto=(cls,rotulo,delta)=>{const b=criar('button',cls);b.type='button';b.setAttribute('aria-label',rotulo);b.textContent=delta<0?'‹':'›';b.addEventListener('click',()=>mostrar(atualFoto+delta));return b;};
          visual.append(btnFoto('car-btn prev','Foto anterior',-1),btnFoto('car-btn next','Próxima foto',1));
          const dotsWrap=criar('div','car-dots');
          fotos.forEach((_,j)=>{const d=criar('button','car-dot');d.type='button';d.setAttribute('aria-label',`Ir para foto ${j+1} de ${fotos.length}`);d.setAttribute('aria-pressed',String(j===0));d.addEventListener('click',()=>mostrar(j));dots.push(d);dotsWrap.append(d);});
          visual.append(dotsWrap);
          let arrasteX=null,arrastou=false;
          visual.addEventListener('pointerdown',(e)=>{if(e.target.closest('button'))return;arrasteX=e.clientX;arrastou=false;visual.classList.add('dragging');try{visual.setPointerCapture(e.pointerId);}catch(_){}});
          visual.addEventListener('pointermove',(e)=>{if(arrasteX===null)return;const dx=e.clientX-arrasteX;if(Math.abs(dx)>8)arrastou=true;img.style.transform=`translateX(${Math.max(-60,Math.min(60,dx*0.4))}px)`;});
          const fimArraste=(e)=>{if(arrasteX===null)return;const dx=e.clientX-arrasteX;img.style.transform='';visual.classList.remove('dragging');arrasteX=null;if(Math.abs(dx)>50)mostrar(atualFoto+(dx<0?1:-1));};
          visual.addEventListener('pointerup',fimArraste);
          visual.addEventListener('pointercancel',()=>{arrasteX=null;img.style.transform='';visual.classList.remove('dragging');});
          visual.addEventListener('click',(e)=>{if(arrastou){e.preventDefault();e.stopPropagation();arrastou=false;}},true);}
      } else {visual.append(criar('span','image-placeholder','Imagem em breve'));}
      if(p.destaque) visual.append(criar('span','badge','Destaque'));
      const body=criar('div','card-body');body.append(criar('h3','card-name',p.nome||'Produto'));
      if(typeof p.preco==='number' && Number.isFinite(p.preco)) body.append(criar('div','price',brl.format(p.preco)));
      const link=seguro(p.link);const cta=criar(link?'a':'span','cta');
      if(link){cta.append(criar('span','cta-label','Ver oferta'));const arrowWrap=criar('span','cta-arrow');arrowWrap.setAttribute('aria-hidden','true');const arrowSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'3','stroke-linecap':'round','stroke-linejoin':'round'}).forEach(([key,value])=>arrowSvg.setAttribute(key,value));arrowSvg.innerHTML='<path d="M7 17 17 7M8 7h9v9"/>';arrowWrap.append(arrowSvg);cta.append(arrowWrap);cta.href=link;cta.target='_blank';cta.rel='noopener noreferrer sponsored nofollow';cta.setAttribute('aria-label',`Ver oferta de ${p.nome} na TikTok Shop (abre nova aba)`);} else {cta.textContent='Oferta indisponível';cta.classList.add('disabled');}
      body.append(cta);card.append(visual,body);grid.append(card);
    });
  }
  const categoryIcons = {"Todos": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>", "Casa e Cozinha": "<path d=\"m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z\"/><path d=\"M9 21v-7h6v7\"/>", "Tecnologia e Eletrônicos": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"13\" rx=\"2\"/><path d=\"m4 16-2 4h20l-2-4\"/>", "Beleza e Cuidados": "<path d=\"m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3zM19 2v4m-2-2h4\"/>", "Pets": "<ellipse cx=\"5\" cy=\"9\" rx=\"2\" ry=\"3\"/><ellipse cx=\"10\" cy=\"5\" rx=\"2\" ry=\"3\"/><ellipse cx=\"15\" cy=\"5\" rx=\"2\" ry=\"3\"/><ellipse cx=\"20\" cy=\"9\" rx=\"2\" ry=\"3\"/><path d=\"M12 12c-3 0-7 4-7 7 0 4 5 1 7 1s7 3 7-1c0-3-4-7-7-7z\"/>", "Celular e Acessórios": "<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\"/><path d=\"M11 18h2\"/>", "Ferramentas": "<path d=\"M14.5 6.5a5 5 0 0 0-6-4L11 5l-1 4-4 1-3-3a5 5 0 0 0 6 7l8 8a2 2 0 0 0 3-3l-8-8a5 5 0 0 0 2.5-4.5z\"/>"};
  function categoryButton(cat) {
    const btn=criar('button','filter');
    if (categoryIcons[cat]) {
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      Object.entries({class:'filter-icon',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}).forEach(([key,value])=>svg.setAttribute(key,value));
      svg.innerHTML=categoryIcons[cat];
      btn.append(svg);
    }
    btn.append(criar('span','filter-label',cat));
    return btn;
  }
  categorias.forEach(cat=>{const btn=categoryButton(cat);btn.type='button';btn.setAttribute('aria-pressed',String(cat===atual));btn.addEventListener('click',()=>{atual=cat;filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));render();});filters.append(btn);});
  render();
})();
