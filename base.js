// Shared behaviour: header, light that follows the pointer, enquiry form. Keep identical in every site.
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const top = $('.top'), menu = $('.menu'), dialog = $('.search');
  // The menu row tucks away while scrolling down and returns on the way up.
  let last = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - last) < 6) return;
    top.classList.toggle('down', scrollY > last && scrollY > 140); last = scrollY;
  }, { passive: true });
  const toggle = open => { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => toggle(!top.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') { toggle(false); $('.lang').open = false; } });

  const lang = $('.lang');
  document.addEventListener('click', e => { if (!lang.contains(e.target)) lang.open = false; });

  // Search covers the whole website. Each site lists its pages and stones in window.siteIndex: [name, kind, link, extra words].
  const box = $('#find'), list = $('.search ul'), note = $('.search p');
  const search = () => {
    const q = box.value.trim().toLowerCase(); list.replaceChildren();
    if (!q) { note.textContent = 'Type a stone, a colour or a service.'; return; }
    const hits = [...stoneList, ...siteIndex].filter(h => `${h[0]} ${h[3] || ''}`.toLowerCase().includes(q)).slice(0, 7);
    note.textContent = hits.length ? '' : 'Nothing found. Try "white" or "marble", or send us an enquiry.';
    hits.forEach(([name, kind, url]) => {
      const li = document.createElement('li'), a = document.createElement('a'), k = document.createElement('span');
      a.href = url; a.append(name, k); k.textContent = kind; li.append(a); list.append(li);
      a.addEventListener('click', () => dialog.close());
    });
  };
  $('.find').addEventListener('click', () => { toggle(false); dialog.showModal(); box.value = ''; search(); box.focus(); });
  $('.search .x').addEventListener('click', () => dialog.close());
  box.addEventListener('input', search);
  box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); list.querySelector('a')?.click(); } });

  document.querySelectorAll('.glow').forEach(g => g.parentElement.addEventListener('pointermove', e => {
    const r = g.getBoundingClientRect();
    g.style.setProperty('--x', e.clientX - r.left + 'px'); g.style.setProperty('--y', e.clientY - r.top + 'px');
  }));

  // Filter bar above a stone grid: dropdowns, toggle buttons and a name search work together.
  const bar = $('.bar');
  if (bar) {
    const items = [...bar.parentElement.querySelector('ul').children], count = $('.count span'), clear = $('.count button'), none = $('.none');
    const q = bar.querySelector('.q input'), tags = [...bar.querySelectorAll('[data-tag]')], drops = [...bar.querySelectorAll('.dd')];
    const run = () => {
      const picked = [...bar.querySelectorAll('input:checked')].filter(i => i.value), on = tags.filter(t => t.getAttribute('aria-pressed') === 'true').map(t => t.dataset.tag), word = q.value.trim().toLowerCase();
      let n = 0;
      items.forEach(li => {
        const ok = picked.every(i => li.dataset[i.name].split('|').includes(i.value)) && (!on.length || li.dataset.tags.split('|').some(t => on.includes(t))) && li.textContent.toLowerCase().includes(word);
        li.hidden = !ok; n += ok;
      });
      drops.forEach(d => { const v = d.querySelector('input:checked'); d.querySelector('summary span').textContent = v.value || 'All'; });
      count.textContent = n + (n === 1 ? ' stone' : ' stones'); none.hidden = n > 0; clear.hidden = !(picked.length || on.length || word);
    };
    bar.addEventListener('change', e => { run(); if (e.target.type === 'radio' && matchMedia('(hover:hover)').matches) e.target.closest('details').open = false; });
    q.addEventListener('input', run);
    tags.forEach(t => t.addEventListener('click', () => { const was = t.getAttribute('aria-pressed') === 'true'; tags.forEach(o => o.setAttribute('aria-pressed', o === t && !was)); run(); }));
    clear.addEventListener('click', () => { q.value = ''; drops.forEach(d => d.querySelector('input').checked = true); tags.forEach(t => t.setAttribute('aria-pressed', false)); run(); });
    drops.forEach(d => d.addEventListener('toggle', () => { if (d.open) drops.forEach(o => { if (o !== d) o.open = false; }); }));
    document.addEventListener('click', e => drops.forEach(d => { if (!d.contains(e.target)) d.open = false; }));
    bar.addEventListener('keydown', e => { if (e.key === 'Escape') drops.forEach(d => { if (d.open) { d.open = false; d.querySelector('summary').focus(); } }); });
    run();
  }

  // Stone page: enlarge the picture.
  const zoom = $('.zoom');
  if (zoom) {
    $('.slab').addEventListener('click', () => zoom.showModal());
    zoom.addEventListener('click', e => { if (e.target.tagName !== 'IMG') zoom.close(); });
  }
  // contact.html#stone-name selects that stone in the form.
  const pick = $('#stone'), slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (pick && window.stoneList) { if (!pick.options.length) pick.add(new Option('Several stones')); stoneList.forEach(([n, kind]) => { if (kind !== 'Stone type') pick.add(new Option(n)); }); }
  if (pick && location.hash) { const o = [...pick.options].find(o => slug(o.value) === location.hash.slice(1)); if (o) pick.value = o.value; }

  // TODO before launch: send FormData to the real endpoint here.
  document.querySelector('form')?.addEventListener('submit', e => {
    e.preventDefault();
    e.target.querySelector('.status').textContent = 'Preview only. This form is not connected yet, so nothing was sent.';
  });
}
