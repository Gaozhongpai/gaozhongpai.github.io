// One header for the Tensor Geometry guide. Run before guides.js and language.js.
// Keep the menu in English here. zh.js translates it with the rest of the page.
(() => {
  'use strict';
  const file = location.pathname.split('/').pop() || 'index.html';
  const local = location.protocol === 'file:';
  const revision = new URL(document.currentScript.src).searchParams.get('rev');
  const parents = {
    'one-more-bit.html': ['from-constraints.html', 'why-one-half.html'],
    'experiments.html': ['one-bit.html', 'conflict.html', 'frames.html',
                          'routing.html', 'training.html', 'prediction.html']
  };
  const links = [
    ['Home', 'index.html', 'home-nav'],
    ['Theory map', 'theory-map.html'],
    ['Experiments', 'experiments.html'],
    ['Concepts', 'concepts.html'],
    ['Blog', 'one-more-bit.html', 'blog-nav'],
    ['ATG & ML', 'atg-and-ml.html', 'compare-nav'],
    ['Papers', 'index.html#directory'],
    ['arXiv', 'https://arxiv.org/abs/2612.37997', 'paper-link']
  ];

  // Stamp cross-page HTML links with the same release as the header. Preserve
  // in-page state and never put the release or language on a PDF or external URL.
  window.tgPageHref = (path, zh = document.documentElement.lang.startsWith('zh')) => {
    if (!path.startsWith('./')) return path;
    const url = new URL(path, location.href);
    if (!url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) return path;
    if (local && url.pathname.endsWith('/')) url.pathname += 'index.html';
    if (revision && !local) url.searchParams.set('nav', revision);
    if (zh) url.searchParams.set('lang', 'zh');
    else url.searchParams.delete('lang');
    return url.href;
  };

  const home = local ? './index.html' : './';
  const mast = document.querySelector('.mast');
  const brand = mast.querySelector('.brand');
  brand.href = file === 'index.html' ? '#top' : home;
  brand.innerHTML = '<picture><source media="(prefers-reduced-motion: reduce)" srcset="./icon.svg?v=amber">' +
    '<img src="./mark.svg?v=amber" width="42" height="42" alt=""></picture>' +
    '<span class="guide-name">Tensor Geometry for Machine Learning</span><span class="guide-short" hidden>TG for ML</span>';
  const nav = mast.querySelector('.project-nav');
  nav.replaceChildren();
  for (const [label, dest, cls] of links) {
    const a = document.createElement('a');
    a.textContent = label;
    if (cls) a.className = cls;
    if (dest.startsWith('https:')) {
      a.href = dest;
      a.insertAdjacentHTML('beforeend', ' <span aria-hidden="true">↗</span>');
    } else if (file === dest) {
      a.href = '#top';
      a.setAttribute('aria-current', 'page');
    } else {
      const [page, hash] = dest.split('#');
      const base = page === 'index.html' ? home : './' + page;
      a.href = page === file ? '#' + hash : base + (hash ? '#' + hash : '');
      if (parents[dest]?.includes(file)) a.setAttribute('aria-current', 'true');
    }
    nav.append(a);
  }

  // Langlands uses language-specific fragments rather than a lang parameter.
  addEventListener('guide:language', ({detail:{zh}}) => {
    for (const link of document.querySelectorAll('[data-atlas-scene]')) {
      link.href = '../Langlands/' + (local ? 'index.html' : '') + (zh ? '#' : '#en/') + link.dataset.atlasScene;
    }
  });

  // The paper directory shares the homepage URL.
  if (file === 'index.html') {
    const update = () => {
      const papers = location.hash === '#directory';
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
      nav.querySelector(papers ? 'a[href$="#directory"]' : '.home-nav')
        .setAttribute('aria-current', papers ? 'location' : 'page');
    };
    update();
    addEventListener('hashchange', update);
  }
})();
