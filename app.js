"use strict";
const flowerSvg = `<svg viewBox="0 0 200 200" fill="none" aria-hidden="true">${Array.from({length:10},(_,i)=>`<g transform="rotate(${i*36} 100 100)"><path d="M100 103 Q63 56 100 5 Q137 56 100 103 Z" stroke="currentColor" stroke-width=".9"/><path d="M100 100V5M100 65L85 48M100 48L114 31" stroke="currentColor" stroke-width=".65"/></g>`).join('')}</svg>`;
document.querySelectorAll('.flower').forEach(el=>el.innerHTML=flowerSvg);
const attractions=[
 ['O Corsário','Ballet','2025','A aventura e o virtuosismo do ballet clássico em uma experiência de encontro com a arte.'],
 ['Frida','Dança','2025','Um espetáculo de dança inspirado na vida e na obra da pintora mexicana Frida Kahlo.'],
 ['A Viúva Alegre','Opereta','2025','A opereta de Franz Lehár integra os espetáculos apresentados no acervo do projeto.'],
 ['O Lago dos Cisnes','Ballet','2025','Um encontro com um dos clássicos mais conhecidos do ballet e a música de Tchaikovsky.'],
 ['O Quebra-Nozes','Ballet','2025','A tradição do ballet natalino faz parte da trajetória cultural da Nação de Abraão.'],
 ['O Afiador de Facas','Ópera','2025','A criação contemporânea brasileira também tem espaço nesta história de acesso à cultura.'],
 ['Carmina Burana','Música','2026','A cantata cênica de Carl Orff integra as atrações citadas na apresentação do projeto.'],
 ['Turandot','Ópera','2026','A obra de Puccini integra o repertório de experiências culturais apresentado pelo projeto.'],
 ['Rock in Rio','Festival','2026','A música e o encontro com grandes palcos ampliam os caminhos de acesso à cultura.']
];
const posters={
 'O Corsário':'cartaz-corsario','Frida':'cartaz-frida','A Viúva Alegre':'cartaz-viuva-alegre',
 'O Quebra-Nozes':'cartaz-quebra-nozes','O Afiador de Facas':'cartaz-afiador',
 'Carmina Burana':'cartaz-carmina','Turandot':'cartaz-turandot'
};
const $=s=>document.querySelector(s);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const menu=$('#menu-toggle'),navigation=$('#navigation');
function closeMenu(){navigation.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');menu.firstElementChild.textContent='☰';}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';navigation.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');menu.firstElementChild.textContent=open?'×':'☰';});
navigation.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});
function renderAttractions(year='Todos'){
 const list=$('#attraction-list');list.replaceChildren();
 attractions.filter(a=>year==='Todos'||a[2]===year).forEach((a,index)=>{
  const article=document.createElement('article');article.className='attraction';
  const id='attraction-'+attractions.indexOf(a);
  article.innerHTML=`<button aria-expanded="false" aria-controls="${id}"><span class="attraction-number">${String(index+1).padStart(2,'0')}</span><span class="attraction-name">${a[0]}</span><span class="attraction-meta">${a[1]} <span>· ${a[2]}</span></span><span class="attraction-toggle" aria-hidden="true">+</span></button><div id="${id}" hidden class="attraction-description">${posters[a[0]]?`<img class="attraction-poster" src="media/${posters[a[0]]}.webp" alt="Cartaz de ${escapeHTML(a[0])}" loading="lazy">`:""}<p>${a[3]}</p></div>`;
  article.querySelector('button').addEventListener('click',e=>{const b=e.currentTarget;const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));article.classList.toggle('expanded',open);article.querySelector('.attraction-description').hidden=!open;article.querySelector('.attraction-toggle').textContent=open?'−':'+';});list.append(article);
 });
}
$('#attraction-filters').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#attraction-filters button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});renderAttractions(b.dataset.year);}));
renderAttractions();
const media=window.NACAO_MEDIA||[];
let galleryYear='Todos',galleryEvent='Todos',visible=6,selectedIndex=0,opener=null;
const filteredMedia=()=>media.filter(m=>(galleryYear==='Todos'||m.year===galleryYear)&&(galleryEvent==='Todos'||m.event===galleryEvent));
const hero=media.find(m=>m.featured)||media[0];
if(hero){const img=document.createElement('img');img.className='hero-photo';img.src=hero.src;img.alt=hero.alt;img.fetchPriority='high';img.width=hero.width;img.height=hero.height;$('#hero-art').replaceWith(img);}
const years=['Todos',...new Set(media.map(m=>m.year))];
years.forEach(year=>{const button=document.createElement('button');button.textContent=year==='Todos'?'Todos os anos':year;button.setAttribute('aria-pressed',String(year===galleryYear));button.className=year===galleryYear?'active':'';button.addEventListener('click',()=>{galleryYear=year;galleryEvent='Todos';visible=6;document.querySelectorAll('#gallery-filters button').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});renderEvents();renderGallery();});$('#gallery-filters').append(button);});
function renderEvents(){const select=$('#event-select');select.replaceChildren(new Option('Todos os eventos','Todos'));[...new Set(media.filter(m=>galleryYear==='Todos'||m.year===galleryYear).map(m=>m.event))].forEach(e=>select.add(new Option(e,e)));select.value=galleryEvent;$('#event-control').hidden=media.length===0;}
$('#event-select').addEventListener('change',e=>{galleryEvent=e.target.value;visible=6;renderGallery();});
function renderGallery(){const gallery=filteredMedia(),grid=$('#gallery-grid');grid.replaceChildren();gallery.slice(0,visible).forEach((m,i)=>{const button=document.createElement('button');button.className=`gallery-card gallery-card-${i%6}`;button.setAttribute('aria-label',`Ampliar: ${m.alt}`);button.innerHTML=`<span class="gallery-image"><img src="${escapeHTML(m.src)}" alt="${escapeHTML(m.alt)}" width="${m.width}" height="${m.height}" loading="lazy"><span class="expand-icon" aria-hidden="true">↗</span></span><span class="gallery-caption"><span>${escapeHTML(m.title)}</span><span>${escapeHTML(m.year)}</span></span>`;button.addEventListener('click',()=>{selectedIndex=i;opener=button;updateLightbox();$('#lightbox').showModal();document.body.style.overflow='hidden';});grid.append(button);});$('#gallery-empty').hidden=gallery.length>0;$('#gallery-count').textContent=gallery.length?`${Math.min(visible,gallery.length)} de ${gallery.length} registros`:'';$('#load-more').hidden=visible>=gallery.length;}
$('#load-more').addEventListener('click',()=>{visible+=6;renderGallery();});
function updateLightbox(){const m=filteredMedia()[selectedIndex];if(!m)return;$('#lightbox-image').src=m.src;$('#lightbox-image').alt=m.alt;$('#lightbox-title').textContent=m.title;$('#lightbox-caption').textContent=`${m.event} · ${m.year} · ${selectedIndex+1} de ${filteredMedia().length}`;}
function moveLightbox(direction){const n=filteredMedia().length;if(!n)return;selectedIndex=(selectedIndex+direction+n)%n;updateLightbox();}
$('#lightbox-prev').addEventListener('click',()=>moveLightbox(-1));$('#lightbox-next').addEventListener('click',()=>moveLightbox(1));$('#lightbox-close').addEventListener('click',()=>$('#lightbox').close());
$('#lightbox').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close();});
$('#lightbox').addEventListener('close',()=>{document.body.style.overflow='';opener?.focus();});
$('#lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')moveLightbox(-1);if(e.key==='ArrowRight')moveLightbox(1);});
renderEvents();renderGallery();
