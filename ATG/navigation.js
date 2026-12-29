// Route fragments that point inside a figure or a closed theorem.
(() => {
  'use strict';
  const load = performance.getEntriesByType('navigation')[0]?.type;
  let restoring = false;
  function remember() {
    history.replaceState({...history.state, guide: true}, '');
  }
  function visit(scroll) {
    const hash = location.hash;
    const result = document.getElementById(hash.slice(1));
    if(result?.matches('.results details')) {
      result.open = true;
      if(scroll) result.scrollIntoView({block:'start',behavior:'instant'});
    }
    dispatchEvent(new CustomEvent('guide:visit',{detail:{hash,scroll}}));
    remember();
  }
  // For Back and Forward the browser restores the reader's own scroll position.
  addEventListener('popstate', e => {restoring = Boolean(e.state?.guide)});
  addEventListener('hashchange', () => {
    visit(!restoring);
    restoring = false;
  });
  addEventListener('DOMContentLoaded', () => visit(load!=='reload' && load!=='back_forward'));
  document.addEventListener('click', e => {
    if(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
    const a = e.target.closest('a[href^="#"]');
    if(!a || a.target || a.hasAttribute('download'))return;
    let hash = a.hash;
    if(/^#l-functions\/[a-z]+$/.test(hash) && document.getElementById('l-functions').lang==='zh'){
      hash = hash.replace('#l-functions/','#l-functions/zh/');
    }
    if(hash===location.hash){
      // Call figure handlers again even when hashchange won't fire.
      visit(true);
      if(hash.includes('/'))e.preventDefault();
    }else if(hash!==a.hash){
      e.preventDefault();
      location.hash=hash;
    }
  });
  const closed = new Set();
  addEventListener('beforeprint', () => {
    document.querySelectorAll('main details:not([open])').forEach(d=>{
      closed.add(d);
      d.open = true;
    });
  });
  addEventListener('afterprint', () => {
    closed.forEach(d=>{d.open = false});
    closed.clear();
  });
})();
