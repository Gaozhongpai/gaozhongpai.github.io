// The three guides and the Tensor Geometry essays sit one level below the index.
(() => {
  const brand = document.querySelector('.mast .brand');
  const current = document.currentScript.dataset.guide;
  const guides = [
    ['Langlands', 'Langlands Atlas', '朗兰兹图谱'],
    ['ATG', 'Arithmetic Tensor Geometry', '算术张量几何'],
    ['TensorGeometry', 'Tensor Geometry for Machine Learning', '面向机器学习的张量几何']
  ];
  const group = document.createElement('div');
  group.className = 'guide-picker';
  brand.before(group);
  group.append(brand);
  group.insertAdjacentHTML('beforeend', `
    <button type="button" class="guide-toggle" aria-expanded="false" aria-controls="guide-links">
      <span></span>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    <div id="guide-links" role="navigation" hidden></div>`);
  const toggle = group.querySelector('.guide-toggle');
  const panel = group.querySelector('#guide-links');

  const index = location.protocol === 'file:' ? 'index.html' : '';
  function localize() {
    const zh = document.documentElement.lang.startsWith('zh');
    toggle.querySelector('span').textContent = zh ? '导读' : 'Guides';
    toggle.title = zh ? '切换导读' : 'Switch guides';
    toggle.setAttribute('aria-label', toggle.title);
    panel.setAttribute('aria-label', zh ? '互动数学导读' : 'Interactive mathematics');
    panel.innerHTML = guides.map(([id, en, cn]) => {
      const target = id === 'Langlands' ? (zh ? '#start' : '#en/start') : (zh ? '?lang=zh' : '');
      return `<a href="../${id}/${index}${target}" ${id === current ? 'aria-current="true"' : ''}>
        <img src="../${id}/mark.svg" alt="" width="26" height="26">
        <span>${zh ? cn : en}</span>
      </a>`;
    }).join('') + `<a href="../${index}${zh ? '#zh' : '#en'}">${zh ? '全部导读' : 'All guides'} <span aria-hidden="true">→</span></a>`;
  }
  localize();
  new MutationObserver(localize).observe(document.documentElement, {attributeFilter:['lang']});

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  group.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {
      e.preventDefault();
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', e => {
    if (!panel.hidden && !toggle.contains(e.target)) setOpen(false);
  });
  document.addEventListener('focusin', e => {
    if (!panel.hidden && !group.contains(e.target)) setOpen(false);
  });
})();
