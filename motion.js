// Motion, shared by both websites. Keep identical in every site. Loaded in <head>, before main.js.
{
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const file = url => new URL(url, location.href).pathname.split('/').pop();

  // Shows picture i of a stack. The new one is cut in from the left over the old one.
  window.swap = (pics, i) => {
    const next = pics[i], box = next.parentElement;
    box.want = next; next.loading = 'eager';
    next.decode().catch(() => {}).then(() => {
      const now = pics.find(p => p.classList.contains('on'));
      if (box.want !== next || now === next) return;
      pics.forEach(p => { p.classList.toggle('on', p === next); p.classList.toggle('was', p === now && !still); });
      if (still) return;
      const time = { duration: 950, easing: 'cubic-bezier(.6,.05,.2,1)' };
      let blade = box.querySelector('.blade');
      if (!blade) { blade = document.createElement('i'); blade.className = 'blade'; box.append(blade); }
      blade.getAnimations().forEach(a => a.cancel());
      blade.animate({ left: ['0%', '100%'], opacity: [1, 1] }, time);
      next.animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0)'] }, time).finished.then(() => { if (box.want === next) now?.classList.remove('was'); }, () => {});
    });
  };

  // Page change: name the picture of the stone being opened, or of the one being left, so both pages share it.
  const card = url => [...document.querySelectorAll('a[href]')].find(a => a.querySelector('.pic') && file(a.href) === file(url))?.querySelector('.pic img');
  addEventListener('pageswap', e => {
    const pic = e.viewTransition && e.activation?.entry?.url && card(e.activation.entry.url);
    if (!pic) return;
    const slab = document.querySelector('.slab img');
    if (slab) slab.style.viewTransitionName = 'none';
    pic.style.viewTransitionName = 'slab';
    e.viewTransition.finished.finally(() => { pic.style.viewTransitionName = ''; if (slab) slab.style.viewTransitionName = ''; });
  });
  addEventListener('pagereveal', e => {
    const from = e.viewTransition && window.navigation?.activation?.from?.url;
    const pic = from && !document.querySelector('.slab') && card(from);
    if (!pic) return;
    pic.style.viewTransitionName = 'slab';
    e.viewTransition.finished.finally(() => { pic.style.viewTransitionName = ''; });
  });

  if (!still) addEventListener('DOMContentLoaded', () => {
    // Light on stone follows the pointer.
    document.querySelectorAll('.pic,.types li,.ecosystem li').forEach(p => {
      p.classList.add('lit');
      p.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        const r = p.getBoundingClientRect();
        p.style.setProperty('--mx', e.clientX - r.left + 'px'); p.style.setProperty('--my', e.clientY - r.top + 'px');
      });
    });
    // Introductions: one span per word, --i runs from 0 to 1.
    document.querySelectorAll('.intro .split p,.we>.wrap>p,.opening p').forEach(p => {
      const words = p.textContent.trim().split(/\s+/);
      p.classList.add('read');
      p.replaceChildren(...words.flatMap((w, i) => {
        const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i / words.length);
        return [s, ' '];
      }));
    });
  });
}
