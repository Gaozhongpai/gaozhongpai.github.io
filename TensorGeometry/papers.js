'use strict';
// With scripts disabled the map links directly to the paper directory.
(() => {
  const map = document.getElementById('map');
  const papers = {
    T1: ['Can one feature serve two tasks?',
      'For a product of two independent standard normal features, keeping either feature leaves error one. Their normalized sum cuts the error to one half. Sharing raises the question of which rotation serves several targets.',
      './T1.pdf#page=1', 'See the rotation'],
    T2: ['Can two tasks look alike but need different amounts of information?',
      'Two polynomial teachers have identical second-order Gram matrices. To explain three quarters of the variance, one needs just one linear feature. The other needs 26.',
      './T2.pdf#page=1', 'Meet the two teachers'],
    T3: ['Can the wiring alone make prediction harder?',
      'Swap two addresses in a table. The information stays the same, yet one reader may now need more channels to use it.',
      './routing.html#layout', 'Swap addresses'],
    T4: ['Can integer corrections save channels?',
      'At the coarsest precision, exact Walsh recovery in dimension 64 still needs at least 63 channels. Appendix D gives an error bound when the crossing is fixed.',
      './T4.pdf?v=4#page=5', 'See Theorem 4.2'],
    T5: ['Does a Gaussian distribution guarantee a useful code?',
      'Two codes can follow the same distribution and keep different information. The question is what each task can recover from the code.',
      './T5.pdf#page=1', 'See the arrow example'],
    T6: ['Which upgrade is worth paying for?',
      'One feature bank can fit at least as well at every norm budget and still lose by 0.125 in squared error after ten gradient steps.',
      './training.html#test', 'Plan a capacity test'],
    T7: ['What can a short test tell us about a long training run?',
      'Two targets can agree on the first measurements and diverge later. Change the number of training steps to see how far apart the losses can get.',
      './training.html#steps', 'Change the training time'],
    T8: ['Do two encoders carry the same signal?',
      'Two encoders can share the same number of features and differ in what a prediction head can recover. Paired samples let us estimate the cost for a given target.',
      './prediction.html', 'Try the video experiment']
  };
  const panel = map.querySelector('#paper-preview');
  const nodes = [];
  const related = map.querySelector('#related');
  function localizeLink() {
    if (related.pathname.endsWith('.html')) {
      related.search = document.documentElement.lang.startsWith('zh') ? '?lang=zh' : '';
    }
  }
  addEventListener('guide:language',localizeLink);
  function select(id) {
    const [question, answer, href, label] = papers[id];
    for (const node of nodes) node.setAttribute('aria-pressed',String(node.value===id));
    map.querySelector('#paper-id').textContent=id;
    map.querySelector('#paper-question').textContent=question;
    map.querySelector('#paper-answer').textContent=answer;
    related.href=href;
    localizeLink();
    related.textContent=label+' ↗';
    const paper = map.querySelector('#open-paper');
    const listing = document.getElementById(id);
    paper.href=listing.querySelector('.series-title').href;
    const result = listing.querySelector('[data-theorem]');
    const shortcut = map.querySelector('#new-result');
    shortcut.hidden=!result;
    if (result) {
      shortcut.href=result.href;
      shortcut.textContent='Theorem '+result.dataset.theorem;
    }
    paper.textContent='Read '+id+' PDF';
    const record = map.querySelector('#open-record');
    record.href=listing.querySelector('.series-files a[href^="https://hexagonmath.org"]').href;
    record.textContent='Hexagon ↗';
    panel.hidden=false;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (panel.getBoundingClientRect().bottom>innerHeight) {
      panel.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'});
    }
    if (!reduce) {
      panel.animate([{opacity:0.45, transform:'translateY(5px)'},{opacity:1, transform:'none'}],{duration:180});
    }
  }
  for (const link of map.querySelectorAll('.branches a')) {
    const node = document.createElement('button');
    node.type='button';
    node.value=link.hash.slice(1);
    node.className=link.className;
    node.setAttribute('aria-controls',panel.id);
    node.setAttribute('aria-pressed','false');
    node.append(...link.childNodes);
    node.onclick=()=>select(node.value);
    nodes.push(node);
    link.replaceWith(node);
  }
  map.querySelector('#map-intro').hidden=false;
  map.querySelector('#map-fallback').hidden=true;
})();

// BibTeX is readable and selectable even when the Clipboard API is unavailable.
for (const button of document.querySelectorAll('.citation button')) {
  const bib = button.nextElementSibling;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(bib.textContent);
      button.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(bib);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Text selected · copy to clipboard';
    }
    setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 2500);
  });
}
