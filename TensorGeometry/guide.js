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
  links.forEach(a=>menu.add(new Option(a.textContent,a.hash)));
  menu.onchange=()=>{
    const target=$(menu.value);
    if(!target)return;
    if(location.hash===menu.value) target.scrollIntoView({block:'start'});
    else location.hash=menu.value;
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  };
  $('#pocket-nav').hidden=false;
  function track() {
    const now=links.filter(a=>$(a.hash).getBoundingClientRect().top <= window.innerHeight*.3);
    const end=window.innerHeight+window.scrollY >= document.documentElement.scrollHeight-4;
    const cur = end ? links.at(-1) : now.at(-1) || links[0];
    if(document.activeElement!==menu)menu.value=cur.hash;
    links.forEach(a=>{
      if (a===cur) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let waiting=false;
  window.addEventListener('scroll',()=>{
    if(!waiting){waiting=true;requestAnimationFrame(()=>{track();waiting=false;});}
  },{passive:true});
  window.addEventListener('resize',track);
  window.addEventListener('load',track);
  track();
})();
