/* Nação de Abraão: menu, vídeos, galeria e visualizador de fotos. */
(function(){
  const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>[...el.querySelectorAll(s)];

  // Símbolo provisório (substituir pelo logo oficial quando chegar).
  const flower=`<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">${Array.from({length:10},(_,i)=>`<g transform="rotate(${i*36} 100 100)"><path d="M100 103 Q63 56 100 5 Q137 56 100 103 Z" stroke="currentColor" stroke-width="2.2"/><path d="M100 100V5M100 65L85 48M100 48L114 31" stroke="currentColor" stroke-width="1.4"/></g>`).join('')}</svg>`;
  $$('.flower').forEach(el=>el.innerHTML=flower);

  // Menu lateral no celular.
  const toggle=$('.menu-toggle');
  if(toggle){
    const setOpen=open=>{document.body.classList.toggle('menu-open',open);toggle.setAttribute('aria-expanded',open);toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');toggle.textContent=open?'✕':'☰';};
    toggle.addEventListener('click',()=>setOpen(!document.body.classList.contains('menu-open')));
    $('.drawer-backdrop')?.addEventListener('click',()=>setOpen(false));
    $$('.nav a').forEach(a=>a.addEventListener('click',()=>setOpen(false)));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false);});
  }

  // Vídeos: só carregam quando a pessoa aperta o play.
  function wirePlayers(root=document){
    $$('.player',root).forEach(p=>{
      const btn=$('.play',p), v=$('video',p); if(!btn||!v||p.dataset.wired)return; p.dataset.wired=1;
      btn.addEventListener('click',()=>{$$('.player.playing video').forEach(o=>o!==v&&o.pause());p.classList.add('playing');v.controls=true;v.play();});
    });
  }
  wirePlayers();

  // Visualizador.
  const data=window.NACAO;
  let lb, list=[], idx=0, opener=null;
  function ensureLightbox(){
    if(lb)return lb;
    lb=document.createElement('dialog');lb.className='lightbox';lb.setAttribute('aria-label','Visualizador de fotos');
    lb.innerHTML='<div class="lb-stage"></div><p class="lb-caption"></p><button class="lb-btn lb-close" aria-label="Fechar">✕</button><button class="lb-btn lb-prev" aria-label="Anterior">←</button><button class="lb-btn lb-next" aria-label="Próxima">→</button>';
    document.body.appendChild(lb);
    $('.lb-close',lb).onclick=()=>lb.close();
    $('.lb-prev',lb).onclick=()=>show(idx-1);
    $('.lb-next',lb).onclick=()=>show(idx+1);
    lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1);});
    lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lb-stage'))lb.close();});
    lb.addEventListener('close',()=>{$('.lb-stage',lb).innerHTML='';document.body.style.overflow='';opener?.focus();});
    let x0=null;lb.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
    lb.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)show(idx+(dx<0?1:-1));x0=null;});
    return lb;
  }
  function label(m){const e=data?.events[m.e];return [m.title,e&&e.title,e&&(e.date||e.year),e&&e.place].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' · ');}
  function show(i){
    idx=(i+list.length)%list.length;const m=list[idx],st=$('.lb-stage',lb);
    st.innerHTML=m.t==='v'?`<video src="${m.src}" poster="${m.p}" controls autoplay playsinline></video>`:`<img src="${m.src}" alt="${label(m)}">`;
    $('.lb-caption',lb).textContent=`${label(m)} — ${idx+1} de ${list.length}`;
    const multi=list.length>1;$('.lb-prev',lb).hidden=!multi;$('.lb-next',lb).hidden=!multi;
  }
  function open(items,i,from){ensureLightbox();list=items;opener=from;document.body.style.overflow='hidden';lb.showModal();show(i);}
  window.NACAO_OPEN=open;

  // Fotos soltas nas páginas (mosaicos): abrem no visualizador.
  $$('[data-lightbox]').forEach(group=>{
    const links=$$('a[href$=".webp"]',group);
    const items=links.map(a=>({t:'i',src:a.getAttribute('href'),e:a.dataset.event||''}));
    links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();open(items,i,a);}));
  });

  // Página da galeria.
  const root=$('#gallery-root');
  if(root&&data){
    const nav=$('#gallery-sections');
    data.sections.forEach(sec=>{
      const evs=Object.entries(data.events).filter(([,e])=>e.section===sec.id).map(([id])=>id);
      const items=data.media.filter(m=>evs.includes(m.e));
      if(!items.length)return;
      const photos=items.filter(m=>m.t==='i').length, vids=items.length-photos;
      const s=document.createElement('section');s.className='g-section';s.id=sec.id;
      s.innerHTML=`<div class="wrap"><h2>${sec.title} <em>${sec.year}</em></h2><p class="meta">${photos} fotos${vids?` e ${vids} vídeo${vids>1?'s':''}`:''}</p></div>`;
      const w=$('.wrap',s);
      evs.forEach(ev=>{
        const evItems=items.filter(m=>m.e===ev);if(!evItems.length)return;
        const e=data.events[ev];
        if(evs.length>1){const h=document.createElement('p');h.className='g-event';h.textContent=[e.title,e.date].filter(Boolean).join(' · ');w.appendChild(h);}
        const g=document.createElement('div');g.className='grid';w.appendChild(g);
        const ordered=[...evItems.filter(m=>m.t==='v'),...evItems.filter(m=>m.t==='i')];
        const LIMIT=16;let shown=0;
        const render=()=>{
          ordered.slice(shown,shown+LIMIT).forEach((m,k)=>{
            const i=shown+k,b=document.createElement('button');b.className='g-item';b.type='button';
            b.setAttribute('aria-label',(m.t==='v'?'Assistir vídeo: ':'Ampliar foto: ')+label(m));
            b.innerHTML=`<img src="${m.t==='v'?m.p:m.th}" width="${m.w}" height="${m.h}" loading="lazy" alt="">${m.t==='v'?'<span class="badge">Vídeo</span><span class="pi"><span>▶</span></span>':''}`;
            b.addEventListener('click',()=>open(ordered,i,b));g.appendChild(b);
          });
          shown=Math.min(shown+LIMIT,ordered.length);
        };
        render();
        if(ordered.length>LIMIT){const more=document.createElement('button');more.className='more';more.type='button';
          const upd=()=>{more.textContent=`Ver mais fotos (${ordered.length-shown})`;more.hidden=shown>=ordered.length;};upd();
          more.addEventListener('click',()=>{render();upd();});w.appendChild(more);}
      });
      root.appendChild(s);
      const a=document.createElement('a');a.href='#'+sec.id;a.textContent=`${sec.title} ${sec.year}`;nav.appendChild(a);
    });
    const links=$$('a',nav);
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){links.forEach(l=>l.classList.toggle('active',l.hash==='#'+en.target.id));}}),{rootMargin:'-40% 0px -55% 0px'});
    $$('.g-section',root).forEach(s=>io.observe(s));
  }
})();
