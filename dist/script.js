(() => {
  const header = document.querySelector('.advanced-header');
  if (!header) return;
  const nav = header.querySelector('.nav'), toggle = header.querySelector('.mobile-toggle');
  const groups = [...nav.querySelectorAll('.nav-group')];
  const desktop = window.matchMedia('(min-width: 1021px)');
  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  let openTimer, closeTimer;
  function clearTimers() { clearTimeout(openTimer); clearTimeout(closeTimer); }
  function closeGroups(except) { groups.forEach(group => { if(group !== except) group.open = false; }); }
  function menuState(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    toggle.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
    if (!open) closeGroups();
  }
  toggle.addEventListener('click', () => menuState(!nav.classList.contains('open')));
  groups.forEach(group => {
    const summary = group.querySelector('summary');
    summary.addEventListener('click', () => { clearTimers(); if(!group.open) closeGroups(group); });
    group.addEventListener('pointerenter', e => {
      if(!desktop.matches || !hover.matches || e.pointerType !== 'mouse') return;
      clearTimers();
      openTimer = setTimeout(() => { closeGroups(group); group.open = true; }, 135);
    });
    group.addEventListener('pointerleave', e => {
      if(!desktop.matches || !hover.matches || e.pointerType !== 'mouse') return;
      clearTimers();
      if (group.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) return;
      closeTimer = setTimeout(() => { group.open = false; }, 180);
    });
    group.addEventListener('focusout', e => {
      if (desktop.matches && !group.contains(e.relatedTarget)) group.open = false;
    });
  });
  nav.querySelectorAll('.nav-direct').forEach(link => link.addEventListener('pointerenter', () => {
    if (desktop.matches && hover.matches) { clearTimers(); closeGroups(); }
  }));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    clearTimers(); menuState(false);
  }));
  document.addEventListener('click', e => {
    if(!header.contains(e.target)) { clearTimers(); menuState(false); }
  });
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape') return;
    clearTimers();
    const group = groups.find(item => item.open && item.contains(document.activeElement));
    if(group) { group.open = false; group.querySelector('summary').focus(); }
    else if(nav.classList.contains('open')) { menuState(false); toggle.focus(); }
    else closeGroups();
  });
  desktop.addEventListener('change', () => { clearTimers(); menuState(false); });
})();

// The image-led header is clear at the top and readable over content when scrolled.
(() => {
  const header = document.querySelector('.advanced-header');
  if (!header || !document.querySelector('.editorial-home .hero, .editorial-hero')) return;
  const update = () => header.classList.toggle('scrolled', window.scrollY > 36);
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('pageshow', update);
})();
