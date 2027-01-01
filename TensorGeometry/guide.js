'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  // Direct links also work when the paper list or a proof is collapsed.
  function reveal() {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    let closed = target.closest('details:not([open])');
    if (!closed) return;
    while (closed) {
      closed.open = true;
      closed = closed.parentElement.closest('details:not([open])');
    }
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange', reveal);
  reveal();

  if (!$('#outline')) return;
  const links = $$('#outline a');
  const menu=$('#jump');
  // Opening a details target changes the location of every following section.
  function expandTarget(hash) {
    const details = $(hash)?.closest('details');
    if (details) details.open = true;
  }
  links.forEach(a=>{
    menu.add(new Option(a.textContent,a.hash));
    a.addEventListener('click',e=>{
      if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) expandTarget(a.hash);
    });
  });
  menu.onchange=()=>{
    if (!menu.value) return;
    const target=$(menu.value);
    if(!target)return;
    expandTarget(menu.value);
    if(location.hash===menu.value) target.scrollIntoView({block:'start'});
    else location.hash=menu.value;
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  };
  $('#pocket-nav').hidden=false;
  function track() {
    const now=links.filter(a=>$(a.hash).getBoundingClientRect().top <= window.innerHeight*.3);
    const end=window.innerHeight+window.scrollY >= document.documentElement.scrollHeight-4;
    const cur = end ? links.at(-1) : now.at(-1) || (menu.options[0].disabled ? null : links[0]);
    if(document.activeElement!==menu)menu.value=cur?.hash || '';
    links.forEach(a=>{
      if (a===cur) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let waiting=false;
  function scheduleTrack() {
    if (waiting) return;
    waiting=true;
    requestAnimationFrame(()=>{waiting=false;track();});
  }
  window.addEventListener('scroll',scheduleTrack,{passive:true});
  for (const event of ['resize', 'load', 'hashchange', 'guide:language']) {
    window.addEventListener(event,scheduleTrack);
  }
  document.addEventListener('toggle',scheduleTrack,true);
  track();
})();
