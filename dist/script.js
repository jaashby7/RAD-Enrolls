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

(() => {
 const ID='G-Z3C35J2WWP',KEY='rad.analytics.preference';
 let started=false;
 window.dataLayer=window.dataLayer||[];
 function choice(){try{return localStorage.getItem(KEY)}catch{return null}}
 function start(){
  if(started)return;
  started=true;
  window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('js',new Date());
  window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
  window.gtag('event','page_view',{page_location:location.origin+location.pathname,page_title:document.title});
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);
 }
 const old=choice();if(old==='yes')start();
 const panel=document.createElement('aside');panel.className='rad-analytics-choice';panel.setAttribute('aria-label','Analytics preferences');
 panel.innerHTML='<div><strong>Analytics preferences</strong><p>Help us understand how our website is used. Optional analytics can be declined.</p><a href="/privacy-policy/">Privacy policy</a></div><div class="rad-analytics-actions"><button type="button" data-choice="no">Decline</button><button type="button" data-choice="yes">Accept analytics</button></div>';
 panel.hidden=!!old;document.body.appendChild(panel);
 const control=document.createElement('button');control.className='rad-analytics-settings';control.type='button';control.textContent='Analytics preferences';
 const footer=document.querySelector('footer');(footer||document.body).appendChild(control);
 control.addEventListener('click',()=>{panel.hidden=false;panel.querySelector('button').focus()});
 panel.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{
  const allow=button.dataset.choice==='yes';
  try{localStorage.setItem(KEY,allow?'yes':'no')}catch{}
  if(allow){
   if(started)window.gtag('consent','update',{analytics_storage:'granted'});else start();
   window['ga-disable-'+ID]=false;
  }else if(started){window.gtag('consent','update',{analytics_storage:'denied'});window['ga-disable-'+ID]=true}
  panel.hidden=true;control.focus({preventScroll:true});
 }));
 window.radTrackLead=(type)=>{
  window.dataLayer.push({event:'rad_form_submit_success',form_type:type});
  if(started&&choice()==='yes')window.gtag('event','generate_lead',{form_type:type});
 };
})();
