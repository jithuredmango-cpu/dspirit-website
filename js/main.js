(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Read CMS JSON files so content changes can be published without editing HTML.
  const loadCMSContent = async () => {
    try {
      const [portfolioRes, servicesRes, clientsRes, settingsRes] = await Promise.all([
        fetch('content/portfolio.json'), fetch('content/services.json'), fetch('content/clients.json'), fetch('content/settings.json')
      ]);
      if (!portfolioRes.ok || !servicesRes.ok || !clientsRes.ok || !settingsRes.ok) return;
      const [portfolioData, servicesData, clientsData, settingsData] = await Promise.all([portfolioRes.json(), servicesRes.json(), clientsRes.json(), settingsRes.json()]);
      if (settingsData) {
        if (settingsData.studio_name) { document.title = settingsData.seo_title || `${settingsData.studio_name} — Creative Portfolio`; const brand=document.querySelector('.wordmark'); if(brand) brand.firstChild.textContent=settingsData.studio_name.toUpperCase(); }
        if (settingsData.seo_description) { const meta=document.querySelector('meta[name="description"]'); if(meta) meta.content=settingsData.seo_description; const og=document.querySelector('meta[property="og:description"]'); if(og) og.content=settingsData.seo_description; }
        if (settingsData.seo_title) { const ogTitle=document.querySelector('meta[property="og:title"]'); if(ogTitle) ogTitle.content=settingsData.seo_title; }
        if (settingsData.email) { const mail=document.querySelector('.contact-link'); if(mail){ mail.href=`mailto:${settingsData.email}`; mail.textContent=settingsData.email; } }
        if (settingsData.location) { const locationEl=document.querySelector('.contact-details p:first-child'); if(locationEl) locationEl.textContent=settingsData.location; }
        const socials=document.querySelector('.contact-details p:nth-child(2)'); if(socials){ socials.innerHTML=''; if(settingsData.instagram){const a=document.createElement('a');a.href=settingsData.instagram;a.textContent='Instagram ↗';a.target='_blank';a.rel='noopener noreferrer';socials.appendChild(a);socials.appendChild(document.createElement('br'));} if(settingsData.behance){const b=document.createElement('a');b.href=settingsData.behance;b.textContent='Behance ↗';b.target='_blank';b.rel='noopener noreferrer';socials.appendChild(b);} }
      }
      const projectGrid = document.getElementById('project-grid');
      if (projectGrid && Array.isArray(portfolioData.items)) {
        projectGrid.innerHTML = '';
        portfolioData.items.sort((a,b) => (a.order||0)-(b.order||0)).forEach((project,idx) => {
          const card = document.createElement('button'); card.className = 'project reveal'; card.dataset.category = project.category || 'identity';
          card.dataset.project = String(idx+1).padStart(2,'0'); card.dataset.title = project.title || 'Project'; card.dataset.type = project.type || '';
          card.dataset.desc = project.description || ''; card.setAttribute('aria-label', `Preview ${project.title||'project'}`);
          const imgWrap = document.createElement('span'); imgWrap.className='project-image cms-project-image';
          if (project.image) { const img=document.createElement('img'); img.src=project.image; img.alt=project.alt||project.title||'Portfolio project'; img.loading='lazy'; img.decoding='async'; imgWrap.appendChild(img); }
          else { const fallback=document.createElement('span'); fallback.className='cms-art-placeholder'; fallback.textContent=project.title||'Project'; imgWrap.appendChild(fallback); }
          const meta=document.createElement('span'); meta.className='project-meta';
          const nameWrap=document.createElement('span'); const title=document.createElement('b'); title.textContent=project.title||'Project'; const type=document.createElement('small'); type.textContent=project.type||project.category||''; nameWrap.append(title,type);
          const number=document.createElement('span'); number.className='project-number'; number.textContent=`${String(idx+1).padStart(2,'0')} ↗`; meta.append(nameWrap,number); card.append(imgWrap,meta); projectGrid.append(card);
        });
      }
      const serviceContainer = document.querySelector('.services-accordion');
      if (serviceContainer && Array.isArray(servicesData.items)) {
        serviceContainer.innerHTML=''; servicesData.items.sort((a,b)=>(a.order||0)-(b.order||0)).forEach((service,idx)=>{
          const details=document.createElement('details'); details.className='service-item'; const summary=document.createElement('summary');
          const num=document.createElement('span'); num.className='service-index'; num.textContent=String(idx+1).padStart(2,'0');
          const name=document.createElement('span'); name.className='service-title'; name.textContent=service.title||'Service';
          const mark=document.createElement('span'); mark.className='service-toggle'; mark.textContent='+';
          summary.append(num,name,mark); const content=document.createElement('div'); content.className='service-content'; const inner=document.createElement('div'); inner.className='service-content-inner';
          const desc=document.createElement('p'); desc.textContent=service.description||service.details||''; inner.appendChild(desc); content.appendChild(inner); details.append(summary,content); serviceContainer.appendChild(details);
        });
      }
      const clientsTrack=document.getElementById('client-pages');
      if (clientsTrack && Array.isArray(clientsData.items)) {
        clientsTrack.innerHTML=''; const sorted=clientsData.items.sort((a,b)=>(a.order||0)-(b.order||0));
        for(let offset=0;offset<sorted.length;offset+=4){ const page=document.createElement('div'); page.className='client-page'; const grid=document.createElement('div'); grid.className='client-grid';
          sorted.slice(offset,offset+4).forEach(client=>{ const logoCell=document.createElement('div'); if(client.logo){ const logoImg=document.createElement('img'); logoImg.src=client.logo; logoImg.alt=`${client.name||'Client'} logo`; logoImg.loading='lazy'; logoImg.decoding='async'; logoCell.appendChild(logoImg); } else { logoCell.textContent=client.name||'Client'; logoCell.classList.add('client-text-logo'); } grid.appendChild(logoCell); }); page.appendChild(grid); clientsTrack.appendChild(page); }
        if(clientsTrack.children.length>0){ const label=document.getElementById('client-page-label'); if(label) label.textContent=`01 / ${String(clientsTrack.children.length).padStart(2,'0')}`; }
      }
      // Rebind cards after CMS projects replace demo content.
      cards=[...document.querySelectorAll('.project')]; const newCards=cards;
      newCards.forEach(card=>card.addEventListener('click',()=>{
        if(!modal) return; const artwork=card.querySelector('.project-image'); const clone=artwork.cloneNode(true); clone.classList.add('modal-project-image'); modalArt.replaceChildren(clone);
        document.getElementById('modal-number').textContent=`PROJECT / ${card.dataset.project}`; document.getElementById('modal-title').textContent=card.dataset.title;
        document.getElementById('modal-type').textContent=card.dataset.type; document.getElementById('modal-desc').textContent=card.dataset.desc; modal.showModal();
      }));
      applyFilter(currentFilter);
      // Hand the CMS-generated cards to the reveal-on-scroll observer; without this they stay at opacity 0.
      observeReveal(newCards);
      serviceItems = [...document.querySelectorAll('.service-item')]; serviceItems.forEach(item=>item.addEventListener('toggle',()=>{if(item.open)serviceItems.forEach(other=>{if(other!==item)other.open=false;});}));
      // Reinitialize the client paging state for the CMS-generated groups.
      clientPageList = [...(document.getElementById('client-pages')?.querySelectorAll('.client-page')||[])]; clientPage=0; setClientPage(0);
    } catch (err) { /* retain the hand-authored HTML fallback */ }
  };
  loadCMSContent();

  // Category filter and lightweight progressive display: avoid a very long portfolio wall.
  let cards = [...document.querySelectorAll('.project')];
  const filters = [...document.querySelectorAll('.filter-btn')];
  const countLabel = document.getElementById('work-count');
  const initialVisible = 6;
  let currentFilter = 'all';
  function applyFilter(filter) {
    currentFilter = filter;
    let visible = 0;
    cards.forEach(card => {
      const matches = filter === 'all' || card.dataset.category.split(' ').includes(filter);
      const show = matches && visible < initialVisible;
      if (matches) visible++;
      card.hidden = !show;
    });
    const totalMatches = cards.filter(card => filter === 'all' || card.dataset.category.split(' ').includes(filter)).length;
    if (countLabel) countLabel.textContent = `${Math.min(totalMatches, initialVisible)} of ${totalMatches} projects`;
    filters.forEach(btn => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }
  filters.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));
  applyFilter('all');

  // Full-screen preview overlay, generated from the clicked card's artwork.
  const modal = document.getElementById('project-modal');
  const modalArt = document.getElementById('modal-art');
  const closeBtn = modal?.querySelector('.modal-close');
  cards.forEach(card => card.addEventListener('click', () => {
    if (!modal) return;
    const art = card.querySelector('.project-image');
    const clone = art.cloneNode(true);
    clone.classList.add('modal-project-image');
    modalArt.replaceChildren(clone);
    document.getElementById('modal-number').textContent = `PROJECT / ${card.dataset.project}`;
    document.getElementById('modal-title').textContent = card.dataset.title;
    document.getElementById('modal-type').textContent = card.dataset.type;
    document.getElementById('modal-desc').textContent = card.dataset.desc;
    modal.showModal();
  }));
  closeBtn?.addEventListener('click', () => modal.close());
  modal?.addEventListener('click', event => { if (event.target === modal) modal.close(); });

  // Subtle reveal-on-scroll; gracefully defaults to visible without JS/observer support.
  let revealObserver = null;
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
    }), { threshold: .08 });
  }
  function observeReveal(list) {
    list.forEach(card => {
      if (revealObserver) revealObserver.observe(card);
      else card.classList.add('in-view');
    });
  }
  observeReveal(cards);

  // Custom cursor only on precise desktop pointers.
  const cursor = document.querySelector('.cursor');
  if (cursor && window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', event => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.classList.add('visible');
    }, { passive:true });
    window.addEventListener('pointerleave', () => cursor.classList.remove('visible'));
  }
  // Smooth single-open services accordion.
  let serviceItems = [...document.querySelectorAll('.service-item')];
  serviceItems.forEach(item => item.addEventListener('toggle', () => {
    if (item.open) serviceItems.forEach(other => { if (other !== item) other.open = false; });
  }));

  // Clients move in discrete groups of four, not a continuous marquee.
  const clientPages = document.getElementById('client-pages');
  let clientPageList = clientPages ? [...clientPages.querySelectorAll('.client-page')] : [];
  const clientLabel = document.getElementById('client-page-label');
  let clientPage = 0;
  const setClientPage = (next) => {
    if (!clientPages || !clientPageList.length) return;
    clientPage = (next + clientPageList.length) % clientPageList.length;
    clientPages.style.transform = `translateX(-${clientPage * 100}%)`;
    if (clientLabel) clientLabel.textContent = `${String(clientPage + 1).padStart(2,'0')} / ${String(clientPageList.length).padStart(2,'0')}`;
  };
  document.querySelector('.client-next')?.addEventListener('click', () => setClientPage(clientPage + 1));
  document.querySelector('.client-prev')?.addEventListener('click', () => setClientPage(clientPage - 1));
  let clientTimer;
  const clientSection = document.querySelector('.clients-section');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const startClientTimer = () => {
    if (reducedMotion || clientPageList.length < 2 || clientTimer) return;
    clientTimer = window.setInterval(() => setClientPage(clientPage + 1), 5200);
  };
  const stopClientTimer = () => { if (clientTimer) { window.clearInterval(clientTimer); clientTimer = null; } };
  clientSection?.addEventListener('mouseenter', stopClientTimer);
  clientSection?.addEventListener('mouseleave', startClientTimer);
  clientSection?.addEventListener('focusin', stopClientTimer);
  clientSection?.addEventListener('focusout', startClientTimer);
  startClientTimer();

})();
