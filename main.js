// Search entries for pages. Stones come from data.js.
window.siteIndex = [
  ['Introduction', 'Page', 'introduction.html', 'company factory group about history machines markets export'], ['Stone Collection', 'Page', 'collection.html', 'types materials finishes guide compare'],
  ['How We Work', 'Page', 'how-we-work.html', 'steps sample production delivery process oem odm quality lead time'], ['Finished pieces', 'Section', 'how-we-work.html#finished', 'products vanity tops kitchen countertops table tops coffee dining reception'],
  ['Who we work with', 'Section', 'how-we-work.html#partners', 'partners retailers distributors contractors'], ['Certificates', 'Section', 'how-we-work.html#certificates', 'bsci scan audit test report'], ['Contact Us', 'Page', 'contact.html', 'quote email phone address map']];
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const press = (list, on) => list.forEach(b => b.setAttribute('aria-pressed', b === on));


  // Room view: marble, granite, terrazzo and engineered stone have an image.
  const picks = $('.picks');
  if (picks) {
    const rooms = $$('#room img');
    picks.innerHTML = ['Marble', 'Granite', 'Terrazzo', 'Engineered Stone'].map(n => `<button type="button">${n}</button>`).join('');
    const show = i => {
      press([...picks.children], picks.children[i]);
      swap(rooms, i);
    };
    [...picks.children].forEach((b, i) => b.addEventListener('click', () => show(i))); show(0);
  }

  // How we work: the picture follows the step in the middle of the screen.
  const steps = $$('.steps li'), shots = $$('.shots img');
  if (steps.length) {
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const i = steps.indexOf(e.target);
      steps.forEach((s, k) => s.classList.toggle('on', k === i)); swap(shots, i);
    }), { rootMargin: '-55% 0px -44%' });
    steps.forEach(s => spy.observe(s)); steps[0].classList.add('on');
  }
}
