// These finite calculations illustrate the argument. None estimates an L-function zero.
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
  if ($('growth')) $('growth').setAttribute('d', Array.from({length: 201}, (_, i) =>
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

  let gap = 0.001, m = 12, p = 2;
  function noiseTest() {
    const delta = Number($('noise').value);
    // At a collision the training set fixes only the intercept. Show the constant minimizer.
    const score = gap ? delta / gap : 0.5;
    const rounded = Number(score.toFixed(7));
    const shown = Math.abs(rounded - score) > 1e-12 ? '≈ ' + rounded : String(rounded);
    set('noise-value', String(delta));
    set('gain', gap > 1 ? '1/' + gap + '×' : (gap ? 1 / gap : 0) + '×');
    set('noisy-score', gap ? '0 → ' + shown : '½ → ½');
    $('score-fill').style.width = (100 * score) + '%';
    let explanation;
    if (!gap) {
      explanation = say('The features coincide. We chose the constant head. It ignores noise but already misses both targets.',
        '两个特征重合。这里选用的常数预测头不受噪声影响，但它对两张原图都预测不准。');
    } else if (!delta) {
      explanation = say('With no noise, the head fits both targets exactly. Move the slider to test its stability.',
        '没有噪声时，两张图的分数都完全正确。拖动滑块，看看这个预测头有多稳定。');
    } else if (delta === gap) {
      explanation = say('The 2 now has the same feature as the clean 7. Both get a score of 1.',
        '加噪后的 2 和原来的 7 有了相同的特征，预测头给它们的分数都是 1。');
    } else if (gap < 1) {
      explanation = say('The score moves 1,000 times as far as the feature. Switch to m = 1 to compare.',
        '特征的扰动被放大了 1000 倍。切换到 m = 1，看看同样的扰动会怎样。');
    } else if (gap === 1) {
      explanation = say('Here the score moves by exactly δ. At m = 0.001 the same shift has 1,000 times the effect.',
        '这时分数刚好增加 δ。换成 m = 0.001，同样的扰动对分数的影响就会放大 1000 倍。');
    } else {
      explanation = say('The score moves by only 1/' + gap + ' of the feature shift. The required slope 1/' + gap + ' is fractional.',
        '分数的变化只有特征扰动的 1/' + gap + '。这个预测头很稳定，但所需的斜率 1/' + gap + ' 不是整数。');
    }
    set('fitting', explanation);
  }
  function fit() {
    mark('gap', gap);
    set('feature', String(gap));
    const rule = !gap ? '½' : gap < 1 ? (1 / gap) + 'z' : gap === 1 ? 'z' : 'z/' + gap;
    set('model', 'f(z) = ' + rule);
    set('first-score', gap ? '0' : '½');
    set('last-score', gap ? '1' : '½');
    set('gamma', gap ? 'Γ = 0' : 'Γ = ¼');
    noiseTest();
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
    const atlas = say('../Langlands/#en/', '../Langlands/#');
    document.querySelectorAll('[data-atlas-scene]').forEach(link => {
      link.href = atlas + link.dataset.atlasScene;
    });
    if ($('atlas-reader')) $('atlas-reader').href = atlas + 'start';
    if ($('atlas-end')) $('atlas-end').href = atlas + 'start';
    if ($('atg-reader')) $('atg-reader').href = say('../ATG/', '../ATG/?lang=zh');
    if ($('hub-reader')) $('hub-reader').href = say('../#en', '../#zh');
    if ($('sigma')) energy();
    if ($('noise')) { fit(); residues(); }
    if ($('angle')) joint();
  }
  for (const [id, update] of [['sigma',energy], ['angle',joint]]) {
    if (!$(id)) continue;
    $(id).addEventListener('input', update);
    bind(id, v => { $(id).value = v; update(); });
  }
  $('noise')?.addEventListener('input', noiseTest);
  bind('gap', v => { gap = v; fit(); });
  bind('integer', v => { m = v; residues(); });
  bind('prime', v => { p = v; residues(); });
  window.addEventListener('guide:language', render);
  window.addEventListener('pageshow', render);
  render();
})();
