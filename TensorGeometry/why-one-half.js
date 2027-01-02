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
    set('locked-error', gap ? '0' : '1');
    set('gamma', gap ? 'Γ = 0' : 'Γ = ¼');
    set('fit-explanation', gap ?
      say('The same head solves both problems. Test its sensitivity below.',
        '同一个预测头把两张图都拟合对了。下面测测它对扰动有多敏感。') :
      say('Locking the 2 forces both scores to zero. The 7 misses by 1. Allowing a compromise gives each image an error of ½, so the mean squared error is ¼.',
        '保护 2 时两张图都得 0 分，7 离目标差 1。允许折中时，两张图各差 ½，平方后取平均就是 ¼。'));
    noiseTest();
  }
  // With the first score fixed at zero the feasible edits are precisely m times an integer.
  let target = 6, lag = 2;
  const fmt = n => String(Number(n.toFixed(4)));
  function integerEdit() {
    const lower = Math.floor(target / m), upper = Math.ceil(target / m);
    const error = Math.min(target - lower*m, upper*m - target);
    const slopes = [...new Set([lower, upper])].filter(b => Math.abs(target - b*m) === error);
    const x = n => 20 + 320 * n / 24;
    const points = [];
    for (let n = 0; n <= 24; n += m) {
      points.push('<g transform="translate(' + x(n) + ' 55)"><circle r="6"/><text y="24">' +
        n + '</text><text class="slope" y="43">b=' + n/m + '</text></g>');
    }
    $('score-options').innerHTML = points.join('');
    $('score-pointer').setAttribute('transform', 'translate(' + x(target) + ' 0)');
    for (const id of ['target-gap', 'local-target']) $(id).value = String(target);
    for (const id of ['target-score', 'd-local', 'score-text']) set(id, target);
    const real = Number.isInteger(target / m) ? target / m : target + '/' + m;
    set('real-weight', 'b = ' + real);
    set('int-weight', 'b = ' + slopes.join(say(' or ', ' 或 ')));
    set('edit-error', error);
    const nearest = slopes.map(b => m*b).join(say(' and ', ' 和 '));
    set('edit-reading', !error ?
      say('Exact fit. Slope ' + lower + ' gives the scores (0, ' + target + ').',
        '可以精确拟合。斜率取 ' + lower + '，两个分数就是 (0, ' + target + ')。') :
      say('Only multiples of ' + m + ' are reachable. The closest we can get to ' + target + ' is ' +
        nearest + '. The minimum squared error is ' + error**2 + '.',
        '只能走到 ' + m + ' 的倍数。离目标 ' + target + ' 最近的是 ' + nearest +
        '。最小平方误差为 ' + error**2 + '。'));
  }

  function residues() {
    mark('prime', p);
    mark('integer', m);
    function distance(n) {
      if (n === 0) return {weight: '0', denominator: null};
      let denominator = 1, layers = 0;
      while (n % p === 0) {
        n /= p;
        layers++;
        denominator *= p;
      }
      return {layers, denominator, weight: denominator === 1 ? '1' : '1/' + denominator};
    }
    const {layers, denominator, weight} = distance(m);
    const cards = [];
    let conflict = 0;
    for (let k = 1; k <= 3; k++) {
      const modulus = p ** k, a = m % modulus, b = target % modulus;
      // Only equal input rows force equal scores. Distinct rows alone prove no sufficiency.
      const status = a ? 'distinct' : b ? 'conflict' : 'same';
      const text = a ? say('Rows differ', '两行不同') :
        b ? say('Conflict', '冲突') : say('Match', '一致');
      if (status === 'conflict' && !conflict) conflict = modulus;
      cards.push('<div class="' + status + '"><strong>mod ' + modulus + '</strong>' +
        '<span>' + say('Input', '特征') + ' ' + a + '</span><span>' +
        say('Target', '目标') + ' ' + b + '</span><b>' + text + '</b></div>');
    }
    $('probe-cards').innerHTML = cards.join('');
    set('place-value', 'log(1 + ' + weight + ') ≈ ' + Math.log1p(1/denominator).toFixed(3));
    set('layers', layers);
    const sub = '₀₁₂₃₄₅'[p];
    set('adic', '|' + m + '|' + sub + ' = ' + weight);
    set('target-adic', '|' + target + '|' + sub + ' = ' + distance(target).weight);
    let verdict;
    if (conflict) {
      verdict = say('Modulo ' + conflict + ', both features give 0. The target gap gives ' + target%conflict +
        '. This rules out every integer slope.',
        '模 ' + conflict + ' 时，两个特征都是 0，目标分差却余 ' + target%conflict +
        '。只凭这一处冲突，就能排除所有整数斜率。');
    } else if (target % m) {
      const other = p === 2 || (p === 5 && target % (m / 3) === 0) ? 3 : 2;
      verdict = say('No conflict at ' + p + '. A local pass can miss an error elsewhere. Try p = ' + other + '.',
        '在 ' + p + ' 处没有冲突。一个地方通过，还可能在其他地方失败。试试 p = ' + other + '。');
    } else {
      verdict = say('No conflict here. We can also exhibit a global solution with b = ' + target/m + '.',
        '这里没有冲突。还可以直接给出整体解，取 b = ' + target/m + '。');
    }
    set('local-meaning', verdict);
  }

  function lattice() {
    const x = u => 58 + 22*u, y = v => 190 - 9*v;
    const labels = [0,6,12];
    const parts = [];
    for (let v=0; v<=18; v+=3) {
      parts.push('<path d="M58 ' + y(v) + 'h264"/><text text-anchor="end" x="47" y="' + (y(v)+4) + '">' + v + '</text>');
    }
    for (let u=0; u<=12; u++) {
      parts.push('<path d="M' + x(u) + ' 28v162"/>');
      if (labels.includes(u)) parts.push('<text x="' + x(u) + '" y="208" text-anchor="middle">' + u + '</text>');
    }
    parts.push('<text x="58" y="15">' + say('Score on 7', '7 的分数') + '</text>' +
      '<text x="190" y="221" text-anchor="middle">' + say('Score on 2','2 的分数') + '</text>');
    parts.push('<path class="locked" d="M58 28V190"/>');
    // One fundamental cell based at (3,3), using generators (1,1) and (0,m).
    const corners = [[3,3],[4,4],[4,4+m],[3,3+m]];
    parts.push('<polygon points="' + corners.map(([u,v])=>x(u) + ',' + y(v)).join(' ') + '"/>');
    for (let u=0; u<=12; u++) for (let v=0; v<=18; v++) if ((v-u)%m === 0) {
      parts.push('<circle cx="' + x(u) + '" cy="' + y(v) + '" r="4.4"/>');
    }
    parts.push('<circle class="goal" cx="58" cy="' + y(12) + '" r="9"/>');
    $('lattice-points').innerHTML = parts.join('');
    set('area',m);
    set('degree','−log ' + m);
    const options = m === 6 ? '0, 6, 12, 18' : '0, 12';
    set('lattice-note', say('Along the left edge the 2 stays at zero. Visible scores for the 7 are ' + options +
      '. The shaded cell has area ' + m + ' in score units.',
      '沿左边竖线，2 的分数保持为零。图中 7 可以取到的分数为 ' + options +
      '。阴影是一个基本单元，按分数坐标计算，面积为 ' + m + '。'));
  }

  function clock() {
    mark('lag',lag);
    const x = 54 + 114.5 * Math.log(lag);
    $('time-mark').setAttribute('d','M' + x + ' 37V69M' + x + ' 90V112');
    const match = {
      2:say('The first return of 2. On the row for 3, the first return is still ahead.',
        '2 第一次返回。看下面一行，3 还没到第一次返回的时间。'),
      3:say('The first return of 3 lies between the first two returns of 2.',
        '3 第一次返回，落在 2 的第一次和第二次返回之间。'),
      4:say('This is the second return of 2. A prime square contributes another visit to the same orbit.',
        '这是 2 的第二次返回。素数的平方对应同一条轨道又走了一圈。'),
      6:say('Neither row returns here. Although 6 = 2 × 3, it is not a power of a single prime.',
        '两行都没有在这里返回。虽然 6 = 2 × 3，但 6 不是任何一个素数的幂。')
    };
    set('clock-reading', 'log ' + lag + ' ≈ ' + fmt(Math.log(lag)) + '. ' + match[lag]);
  }
  function scoreTests() { integerEdit(); residues(); lattice(); }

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
    if ($('noise')) { fit(); scoreTests(); clock(); }
    if ($('angle')) joint();
  }
  for (const [id, update] of [['sigma',energy], ['angle',joint]]) {
    if (!$(id)) continue;
    $(id).addEventListener('input', update);
    bind(id, v => { $(id).value = v; update(); });
  }
  $('noise')?.addEventListener('input', noiseTest);
  bind('gap', v => { gap = v; fit(); });
  bind('integer', v => { m = v; scoreTests(); });
  bind('lag', v => { lag = v; clock(); });
  for (const id of ['target-gap','local-target']) {
    $(id)?.addEventListener('input', e => {
      target = Number(e.currentTarget.value);
      integerEdit();
      residues();
    });
  }
  bind('prime', v => { p = v; residues(); });
  window.addEventListener('guide:language', render);
  window.addEventListener('pageshow', render);
  render();
})();
