// Three finite calculations illustrate the argument. None estimates an L-function zero.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const say = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const set = (id, text) => {
    if ($(id).textContent !== text) $(id).textContent = text;
  };
  const buttons = key => document.querySelectorAll('button[data-' + key + ']');
  const mark = (key, v) => buttons(key).forEach(b =>
    b.setAttribute('aria-pressed', String(Number(b.dataset[key]) === v)));
  function bind(key, change) {
    buttons(key).forEach(b => b.addEventListener('click', () => change(Number(b.dataset[key]))));
  }

  // At x = ln 4 the squared length multiplier is 4^(2 sigma).
  const point = v => [33 + 420 * v, 158 - 9 * 4 ** (2 * v)];
  $('growth').setAttribute('d', Array.from({length: 201}, (_, i) =>
    (i ? 'L' : 'M') + point(i / 200).map(x => x.toFixed(3)).join(' ')).join(''));
  function energy() {
    const s = Number($('sigma').value) / 100;
    const [x,y] = point(s);
    const factor = 4 ** (2 * s);
    $('sigma').setAttribute('aria-valuetext', s.toFixed(2));
    set('sigma-label', 'σ = ' + s.toFixed(2));
    set('energy-value', +factor.toFixed(2) + '×');
    $('mode-stick').setAttribute('d', 'M' + x + ' ' + y + 'V158');
    $('mode-dot').setAttribute('cx', x);
    $('mode-dot').setAttribute('cy', y);
    mark('sigma', Math.round(s * 100));
    set('energy-result', s === .5 ?
      say('Exact match. The length doubles, so its square quadruples.', '正好吻合。长度变成 2 倍，长度的平方变成 4 倍。') : s < .5 ?
      say('Too slow. The squared length grows by less than a factor of four.', '增长太慢了。长度的平方还不到原来的 4 倍。') :
      say('Too fast. The squared length grows by more than a factor of four.', '增长太快了。长度的平方超过了原来的 4 倍。'));
  }

  let gap = 0, m = 12, p = 2;
  function fit() {
    mark('gap', gap);
    set('feature', String(gap));
    set('model', gap === 0 ? 'f(z) = ½' : gap === 1 ? 'f(z) = z' : 'f(z) = z/' + gap);
    set('first-score', gap ? '0' : '½');
    set('last-score', gap ? '1' : '½');
    set('gamma', gap ? 'Γ = 0' : 'Γ = ¼');
    set('fitting', gap ?
      say('A single slope of 1/' + gap + ' fits both targets exactly.', '取斜率 1/' + gap + '，同一个预测头就能准确拟合两张图。') :
      say('Both images look identical to the head. It has to give them the same score.', '对预测头来说，这两张图已经无法区分。它只能给出相同的分数。'));
  }
  function residues() {
    mark('prime', p);
    mark('integer', m);
    let n = m, layers = 0;
    while (n % p === 0) {
      n /= p;
      layers++;
    }
    document.querySelectorAll('.res-grid > div').forEach((cell, i) => {
      const modulus = p ** (i + 1);
      const r = m % modulus;
      cell.classList.toggle('yes', r === 0);
      cell.children[0].textContent = 'mod ' + modulus;
      cell.children[1].textContent = r;
      cell.children[2].textContent = r ? say('Different rows', '分开') : say('Same rows', '重合');
    });
    const denominator = p ** layers;
    const weight = denominator === 1 ? '1' : '1/' + denominator;
    set('place-value', 'log(1 + ' + weight + ') ≈ ' + Math.log1p(1/denominator).toFixed(3));
    set('layers', String(layers));
    set('adic', '|' + m + '|' + '₀₁₂₃₄₅'[p] + ' = ' + weight);
  }

  // At the optimal bisector project w onto each line to draw the residuals.
  function joint() {
    const a = +$('angle').value, t = a * Math.PI / 180;
    const x = 90 * Math.cos(t / 2), y = -90 * Math.sin(t / 2);
    const start = 'M' + x + ' ' + y;
    $('tilt').setAttribute('transform', 'rotate(' + (-a) + ')');
    $('solution').setAttribute('transform', 'rotate(' + (-a / 2) + ')');
    $('dropA').setAttribute('d', start + 'V0');
    $('dropB').setAttribute('d', start + 'L' + x * Math.cos(t) + ' ' + (-x * Math.sin(t)));
    $('line-b').setAttribute('x', 140 + 107 * Math.cos(t));
    $('line-b').setAttribute('y', Math.max(15, 111 - 108 * Math.sin(t)));
    set('angle-label', a + '°');
    $('angle').setAttribute('aria-valuetext', a + '°');
    mark('angle', a);
    const loss = 1 - Math.cos(t);
    set('penalty', a === 0 ? '0' : loss.toFixed(loss < .001 ? 5 : 3));
    set('joint-reading', a === 0 ?
      say('Both tasks accept the same two unit vectors. The shared loss is zero.', '两个任务接受同一对单位向量，共享损失为零。') : a === 90 ?
      say('At right angles every unit vector gives a total loss of one.', '两条线垂直时，每个单位向量的损失之和都是 1。') :
      say('The lines intersect only at zero. A unit vector cannot satisfy both tasks exactly.', '两条直线只在原点相交。单位向量无法同时让两个任务的损失为零。'));
  }
  function render() {
    $('atlas-reader').href = say('../Langlands/#en/start', '../Langlands/#start');
    $('atlas-end').href = $('atlas-reader').href;
    $('atg-reader').href = say('../ATG/', '../ATG/?lang=zh');
    $('hub-reader').href = say('../#en', '../#zh');
    energy();
    fit();
    residues();
    joint();
  }
  for (const [id, update] of [['sigma',energy], ['angle',joint]]) {
    $(id).addEventListener('input', update);
    bind(id, v => { $(id).value = v; update(); });
  }
  bind('gap', v => { gap = v; fit(); });
  bind('integer', v => { m = v; residues(); });
  bind('prime', v => { p = v; residues(); });
  window.addEventListener('guide:language', render);
  window.addEventListener('pageshow', render);
  render();
})();
