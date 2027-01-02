// The geometry labs use the shared-label formula and the scaled coordinates of the RH construction.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const say = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const set = (id, value) => { $(id).textContent = value; };
  const bits = n => say(n + (n === 1 ? ' bit' : ' bits'), n + ' 比特');
  const digits = [2,3,4,5];
  const paths = {
    2:'M5 12C9 -1 29 3 18 15L5 27Q14 25 22 27',
    3:'M6 9Q13 2 19 6Q25 11 12 16C25 12 23 31 8 27L5 25',
    4:'M14 4L4 20Q12 20 24 18M20 7L17 29',
    5:'M22 5L10 5 7 16C20 9 28 22 15 27Q9 29 4 25'
  };
  const state = {code:'ink', task:'digit', access:'ink', unfold:'sample', combine:'copy', source:'shape', goal:'both', spacing:'1', example:'0', mod:'2', witness:'ink'};
  const samples = [0,1].flatMap(ink => digits.map(y => ({ink,y})));
  const digit = s => s.y - 2;
  const encode = (s, mode = state.code) => mode === 'shape' ? digit(s) : 2*s.ink + s.y%2;
  const color = ink => ink ? say('Blue','蓝色') : say('Red','红色');
  const name = s => color(s.ink) + ' ' + s.y;
  const glyph = s => '<svg class="ink-digit ' + (s.ink ? 'blue' : 'red') +
    '" role="img" aria-label="' + name(s) + '" viewBox="0 0 28 32"><path d="' + paths[s.y] + '"/></svg>';
  const groups = () => digits.map((_,i) => samples.filter(s => encode(s) === i));
  const percent = a => Math.round(100 * a) + '%';
  // One entry per visible code, including repeated examples. All examples have equal weight.
  function groupByCode(codes, labels) {
    const groups = new Map();
    codes.forEach((code, i) => {
      if (!groups.has(code)) groups.set(code, [0, 0, 0, 0]);
      groups.get(code)[labels[i]]++;
    });
    const rows = Array.from(groups.values(), counts => {
      const n = counts.reduce((a, b) => a + b);
      return {weight:n / codes.length, target:counts.map(k => k / n)};
    });
    let loss = 0, accuracy = 0, joint = 0;
    for (const {weight, target} of rows) {
      accuracy += weight * Math.max(...target);
      for (const p of target) if (p > 0) {
        loss -= weight * p * Math.log2(p);
        joint++;
      }
    }
    return {rows, loss, accuracy, rank:rows.length, delta:Math.log2(joint / rows.length)};
  }

  // Full-batch gradient descent on the four rows of a linear probe.
  // In bits the gradient carries a factor 1/ln 2, cancelled by the chosen step size.
  function train() {
    const codes = samples.map(s => encode(s));
    const {rows, loss:floor} = groupByCode(codes, samples.map(digit));
    const redPair = [samples[0],samples[2]].map(s => [...new Set(codes)].indexOf(encode(s)));
    const weights = rows.map(() => [0, 0, 0, 0]);
    const history = [];
    for (let t = 0; t <= 100; t++) {
      let loss = 0, accuracy = 0;
      const probabilities = [];
      rows.forEach(({weight, target}, i) => {
        const logits = weights[i], high = Math.max(...logits);
        const exps = logits.map(z => Math.exp(z - high));
        const total = exps.reduce((a, b) => a + b);
        probabilities.push(exps.map(x => x / total));
        accuracy += weight * target[logits.indexOf(high)];
        exps.forEach((e, j) => {
          const p = e / total;
          loss -= weight * target[j] * Math.log2(p);
          logits[j] += 2 * weight * (target[j] - p);
        });
      });
      history.push({loss, accuracy, pair:redPair.map(i => probabilities[i])});
    }
    return {history, floor};
  }
  let run, timer;
  const curveY = loss => 120 - 55 * loss;
  const curveX = t => 24 + 323 * t / 100;
  function step() {
    const t = Number($('steps').value);
    run.history[t].pair.forEach((probs,i) => {
      probs.forEach((p,j) => {
        const bar = $('prob-' + i + '-' + j);
        bar.style.setProperty('--share', 100*p + '%');
        bar.textContent = (100*p).toFixed(1) + '%';
      });
    });
    const {loss, accuracy} = run.history[t];
    set('step-value', t);
    const upper = (Math.ceil(loss * 1000) / 1000).toFixed(3);
    set('current-loss', upper);
    set('loss-floor', run.floor.toFixed(3));
    // Round outward so the displayed interval still encloses the infimum.
    set('bound-low', (Math.floor(run.floor * 1000) / 1000).toFixed(3));
    set('bound-high', upper);
    set('train-acc', percent(accuracy));
    $('loss-line').setAttribute('d', run.history.slice(0,t+1).map(({loss}, i) =>
      (i ? 'L' : 'M') + curveX(i) + ' ' + curveY(loss)).join(''));
    $('floor-line').setAttribute('d', 'M24 ' + curveY(run.floor) + 'H347');
    $('loss-dot').setAttribute('cx', curveX(t));
    $('loss-dot').setAttribute('cy', curveY(loss));
  }
  function training() {
    run = train();
    step();
    set('loss-caption', state.code === 'ink' ?
      say('Same input, same scores. Pushing up the score for 2 also raises it on the red 4. The best compromise splits the probability equally.',
        '输入特征相同，两行概率始终一模一样。红色的 2 和 4 各自要求提高自己的概率，最优的折中就是各分一半。') :
      say('The images select different weights. Both correct probabilities can approach 100%.',
        '两张图选中不同的权重。两个正确类别的概率都能逼近 100%。'));
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    set('replay',say('Replay','重训'));
  }
  $('steps').addEventListener('input', () => { stop(); step(); });
  $('replay').addEventListener('click', () => {
    if (timer) { stop(); return; }
    $('steps').value = 0;
    step();
    set('replay',say('Pause','暂停'));
    timer = setInterval(() => {
      $('steps').stepUp();
      step();
      if ($('steps').value === '100') stop();
    }, 45);
  });
  window.addEventListener('pagehide', stop);

  // X is shared by the eight-row table and the matrix product below.
  function features(mode) {
    return samples.map(s => digits.map((_, j) => Number(encode(s,mode) === j)));
  }

  function matrixTable(x) {
    const shape = state.code === 'shape';
    const columns = shape ? digits.map(y => say('Shape ','轮廓 ') + y) :
      [say('Red even','红色偶数'), say('Red odd','红色奇数'),
       say('Blue even','蓝色偶数'), say('Blue odd','蓝色奇数')];
    $('feature-columns').innerHTML = '<th scope="col">' + say('Image','图片') + '</th>' +
      columns.map(label => '<th scope="col">' + label + '</th>').join('');
    $('label-rows').innerHTML = x.map((row, i) => {
      const sample = samples[i];
      return '<tr' + (row[0] ? ' class="matched"' : '') + '><th scope="row"><span>' +
        glyph(sample) + '<span aria-hidden="true">' + name(sample) + '</span></span></th>' +
        row.map(v => '<td' + (v ? ' class="on"' : '') + '>' + v + '</td>').join('') + '</tr>';
    }).join('');
    set('feature-partner', shape ?
      say('Rows 1 and 5 match. Both the red 2 and the blue 2 select the first column, shape 2.',
        '第 1 行与第 5 行相同。红色的 2 和蓝色的 2 都选中第一列，也就是数字 2 的轮廓。') :
      say('Rows 1 and 3 match. Both the red 2 and the red 4 select the first column, red and even.',
        '第 1 行与第 3 行相同。红色的 2 和红色的 4 都选中第一列，也就是红色偶数。'));
  }

  function drawMatrix(id, matrix) {
    const box = $(id);
    box.style.setProperty('--width',matrix[0].length);
    box.innerHTML = matrix.map(row => row.map(v =>
      '<span data-value="' + v + '">' + (v === 0.5 ? '½' : v) + '</span>').join('')).join('');
  }

  function matrixProduct(x) {
    // Each group assigns equal scores to its two compatible colored classes.
    const w = digits.map((_, j) => x.map(row => row[j] / 2));
    const prediction = x.map(row => samples.map((_, k) =>
      row.reduce((sum, v, j) => sum + v * w[j][k], 0)));
    drawMatrix('grid-x', x);
    drawMatrix('grid-w', w);
    drawMatrix('grid-y', prediction);
    set('product-note', state.code === 'shape' ?
      say('A gives the red 2 and blue 2 the same features. Both copy row 1 of W, so rows 1 and 5 of Ŷ match for every W.',
        '在 A 中，红色的 2 和蓝色的 2 都取出 W 的第一行。无论怎样改 W，Ŷ 的第 1 行和第 5 行总是相同。') :
      say('B gives the red 2 and red 4 the same features. Both copy row 1 of W, so rows 1 and 3 of Ŷ match for every W.',
        '在 B 中，红色的 2 和红色的 4 都取出 W 的第一行。无论怎样改 W，Ŷ 的第 1 行和第 3 行总是相同。'));
  }

  function labelRows() {
    const x = features(state.code);
    matrixTable(x);
    matrixProduct(x);
    const predictDigit = state.task === 'digit';
    const result = groupByCode(samples.map(s=>encode(s)),samples.map(s=>predictDigit?digit(s):s.ink));
    set('basic-rank',result.rank);
    set('task-loss',bits(result.loss));
    set('accuracy',percent(result.accuracy));
    set('basic-note', result.loss === 0 ?
      say('The two images in each group need the same answer. A linear probe can get them all right.',
        '每组的两张图片都需要相同的答案，线性分类头可以全部答对。') :
      say('Each group contains two different answers. The probe can get at most one image right per group.',
        '每组的两张图片需要不同的答案。分类头每组最多只能答对一张。'));
  }


  function splitRows() {
    const codes = samples.map(s => encode(s));
    const r = groupByCode(codes, samples.map(digit));
    const chip = pair => '<span class="group-chip">' + pair.map(glyph).join('') + '</span>';
    $('sorted-groups').innerHTML = groups().map(pair => {
      const split = pair[0].y !== pair[1].y;
      return '<div>' + chip(pair) + '<i aria-hidden="true">→</i><div>' +
        (split ? pair.map(s=>chip([s])).join('') : chip(pair)) + '</div></div>';
    }).join('');
    set('code-rank',r.rank);
    set('final-rank',new Set(samples.map((s,i)=>codes[i] + ':' + s.y)).size);
    set('rank-gain',bits(r.delta));
    document.querySelectorAll('[data-delta]').forEach(row => {
      row.setAttribute('aria-current',String(row.dataset.delta === state.code));
    });
    set('pair-note',r.delta ?
      say('Red 2 and red 4 split. So do the other three pairs. Four groups double to eight.',
        '红色的 2 和 4 分开了。其余三对也各自拆开，四组变成八组。') :
      say('Red 2 and blue 2 stay together. All four pairs already agree on their digit.',
        '红色的 2 和蓝色的 2 留在一组。四组里的数字本来就相同，无需细分。'));
  }

  function access() {
    const key = s => state.access === 'joint' ? s.y + ':' + s.ink : encode(s,state.access);
    $('access-map').innerHTML = samples.map(s =>
      '<span class="' + (key(s)===key(samples[0])?'match':'') + '">' + glyph(s) + '</span>').join('');
    set('access-acc',percent(new Set(samples.map(key)).size/samples.length));
    set('access-note',state.access==='joint' ?
      say('Only the red 2 matches both branches. All eight classes are distinguishable.',
        '只有红色的 2 同时符合两个分支的特征。八类都能分开。') :
      state.access==='ink' ?
      say('B groups red 2 with red 4. It knows the ink color but cannot choose between the digits.',
        'B 把红色的 2 和 4 分在一起，知道颜色，却无法确定是哪一个数字。') :
      say('A groups the two images of 2. It knows the digit but cannot identify the color.',
        'A 把两张 2 分在一起，知道数字，却无法确定颜色。'));
  }

  function unfold() {
    const key = state.unfold, bySample = key === 'sample';
    const n = bySample ? 8 : 4, m = bySample ? 16 : 32;
    const rows = Array.from({length:n},()=>new Set());
    samples.forEach((s,i)=>{
      const a = encode(s,'shape'), b = encode(s,'ink');
      if (bySample) rows[i].add(a*4+b);
      else if (key==='shape') rows[a].add(i*4+b);
      else rows[b].add(i*4+a);
    });
    // For these eight images each row is nonempty and its support is disjoint from every other row.
    const grid = $('unfold-grid');
    grid.style.setProperty('--cols',m);
    grid.innerHTML = rows.map(row=>Array.from({length:m},(_,j)=>
      '<i class="' + (row.has(j)?'active':'') + '"></i>').join('')).join('');
    set('unfold-size', n + ' × ' + m + say(' · rank ',' · 秩 ') + n);
    set('unfold-note', bySample ?
      say('Eight images give eight rows. The four A groups paired with the four B groups give 16 columns. Each image marks a different column, so all eight rows are independent.',
        '八张图对应 8 行。A 和 B 各有四组，两两配对，得到 4 × 4 = 16 列。每张图都标在不同的列上，八行彼此独立。') :
      say('The selected branch has four groups, one per row. Pairing eight images with four groups on the other branch gives 32 columns. No two rows share a marked column, so all four are independent.',
        '所选分支的四组对应 4 行。八张图与另一分支的四组配对，得到 8 × 4 = 32 列。没有两行在同一列做标记，四行彼此独立。'));
  }

  function spectrum() {
    const mode = state.combine;
    let choices;
    if (mode === 'product') choices = samples.map(s =>
      glyph(s) + '<span aria-hidden="true">' + name(s) + '</span>');
    if (mode === 'copy') choices = digits.map(y => say('Digit ','数字 ') + y + ' → ' + y);
    if (mode === 'sum') choices = digits.map(y => say('Digit ','数字 ') + y)
      .concat([0,1].map(ink => say('Ink · ','颜色 · ') + color(ink)));
    $('code-set').innerHTML = choices.map(c => '<b>' + c + '</b>').join('');
    const n = choices.length;
    drawMatrix('answer-matrix', choices.map((_, i) => choices.map((_, j) => Number(i === j))));
    set('spec-rank',mode === 'copy' ? String(n) : (mode === 'sum' ? '4 + 2 = ' : '4 × 2 = ') + n);
    set('spec-note',mode === 'copy' ?
      say('Only four pairs occur, from (2, 2) to (5, 5). Copying the same digit gives four independent rows, so the rank stays at 4.',
        '两次都报同一个数字，只有 (2, 2)、(3, 3)、(4, 4)、(5, 5) 四种答案。四行线性无关，秩仍是 4。') :
      mode === 'product' ?
      say('Red 2 and blue 2 now have separate columns. Each of the four digits comes in two colors, giving eight independent rows and rank 8.',
        '红色的 2 和蓝色的 2 各占一列。四个数字各有两种颜色，共八行，彼此线性无关，所以秩是 8。') :
      say('Four rows answer the digit question and two answer the color question. The two groups use separate columns, so their ranks add to 6.',
        '前四行回答数字，后两行回答颜色。两组的 1 落在不同的列里，秩相加得到 6。'));
  }

  // One column per observed feature group or target. Each used column
  // has disjoint support, so the number of groups is the matrix rank.
  function oneHotFit(source,both) {
    const joint = source === 'joint';
    const keys = samples.map(s => joint ? [encode(s,'shape'), encode(s,'ink')].join(':') : encode(s,source));
    const targets = samples.map(s => both ? s.y + ':' + s.ink : s.y);
    const classes = [...new Set(targets)];
    const groups = new Map();
    keys.forEach((key,i) => {
      if (!groups.has(key)) groups.set(key, Array(classes.length).fill(0));
      groups.get(key)[classes.indexOf(targets[i])]++;
    });
    // The least-squares optimum predicts the mean one-hot target in each group.
    const loss = [...groups.values()].reduce((total, counts) => {
      const n = counts.reduce((a,b) => a+b);
      return total + counts.reduce((s,c) => s+c*(1-c/n),0);
    },0) / samples.length;
    return {groups,classes,loss};
  }

  function comparisonBar(id,value,scale,display=String(value)) {
    set(id,display);
    $(id+'-bar').style.width=100*value/scale+'%';
  }

  function compareRank() {
    const {groups,classes,loss}=oneHotFit(state.witness,true);
    const capacity=groups.size, target=classes.length;
    comparisonBar('cap-rank',capacity,samples.length);
    comparisonBar('need-rank',target,samples.length);
    const short=capacity<target;
    set('rank-verdict',short ?
      say('No exact fit · '+capacity+' < '+target,'无法精确拟合 · '+capacity+' < '+target) :
      say('Exact fit · '+capacity+' = '+target,'可以精确拟合 · '+capacity+' = '+target));
    const collision=state.witness==='shape' ?
      say('A merges the red 2 and blue 2.','A 把红色 2 和蓝色 2 分到同一组。') :
      say('B merges the red 2 and red 4.','B 把红色 2 和红色 4 分到同一组。');
    set('rank-reason',(short ? collision :
      say('One-hot pairs give X = I₈ in image order. Choose W = Y.','每对特征独占一列，按图排序后 X = I₈。取 W = Y 即可。'))+
      say(' Minimum mean squared loss is '+loss+'.','平均平方损失最低为 '+loss+'。'));
  }

  // Illustrative bounds only. Neither rate nor the crossing is a theorem about RH.
  function compareExcess() {
    const k=Number($('dual-k').value);
    const upper=4/k, lower=k/4;
    set('dual-k-value','K = '+k);
    // Retain exact fractions in the inequality when two decimal places would round.
    comparisonBar('cap-excess',upper,4, +upper.toFixed(2)===upper ? String(upper) : '4/'+k);
    comparisonBar('need-excess',lower,4);
    const range=$('need-excess').textContent+' ≤ e ≤ '+$('cap-excess').textContent;
    set('excess-verdict',range);
    set('excess-reason',lower>upper ?
      say('Impossible. The floor exceeds the ceiling. No number satisfies both bounds.',
        '下界已经高于上界。没有一个数能同时满足这两个条件。') :
      lower===upper ? say('Only 1 fits. Move K one step to the right to rule it out.',
        '只剩下 1。把 K 再往右移一格，看看它还能不能满足两条界。') :
      say('Some numbers fit this interval. These bounds alone cannot prove that a tensor exists.',
        '还有数值满足两条界。仅凭这一点，不能断定有张量能达到这些值。'));
  }
  $('dual-k').addEventListener('input',compareExcess);

  // Freeze the illustrative per-output bounds from compareExcess at K = 8.
  function drawOffset() {
    const h = Number($('offset-h').value);
    const outputs = 4, allowance = 3, k = 8;
    const upper = h + allowance + outputs * (4 / k);
    const lower = h + allowance + outputs * (k / 4);
    set('offset-value', 'h = ' + h);
    set('offset-upper', h + ' + 3 + 4 × 0.5 = ' + upper);
    set('offset-lower', h + ' + 3 + 4 × 2 = ' + lower);
    const plot = $('offset-plot');
    plot.style.setProperty('--ceiling', 100 * upper / 30 + '%');
    plot.style.setProperty('--floor', 100 * lower / 30 + '%');
    set('offset-upper-tick', upper);
    set('offset-lower-tick', lower);
    set('offset-width', '+' + (lower - upper));
    set('offset-verdict', say('J(T⁺) must be at most ' + upper + ' and at least ' + lower + '.',
      'J(T⁺) 既要不超过 ' + upper + '，又要至少达到 ' + lower + '。'));
  }
  $('offset-h').addEventListener('input', drawOffset);

  function priceTest() {
    const joint = state.source === 'joint', shape = state.source === 'shape';
    const both = state.goal === 'both';
    const {groups,classes,loss} = oneHotFit(state.source,both);
    const d = Number(state.spacing);
    $('price-axis').dataset.distance = d;
    const available = d * Math.log2(groups.size), required = d * Math.log2(classes.length);
    for (const [id,rank] of [['input',groups.size],['target',classes.length]]) {
      set(id+'-dims', samples.length + ' × ' + rank);
      set(id+'-rank',rank);
      set(id+'-price',d + ' × log₂ ' + rank + ' = ' + d * Math.log2(rank));
    }
    set('price-source',joint ?
      say('Fusion gives each observed pair of features its own column. All eight images get different rows.',
        '融合时，每种实际出现的特征组合独占一列。八张图的特征行都不同。') :
      shape ? say('A keeps digit shape. A red 2 and a blue 2 produce the same row.',
        'A 保留数字轮廓。红色的 2 和蓝色的 2 特征相同。') :
      say('B keeps color and parity. A red 2 and a red 4 produce the same row.',
        'B 保留颜色和奇偶。红色的 2 和红色的 4 特征相同。'));
    const blocked = groups.size < classes.length;
    $('price-test').parentElement.dataset.result = blocked ? 'blocked' : loss ? 'collision' : 'fit';
    set('price-test',blocked ?
      say('Target price ' + required + ' exceeds input price ' + available + '. Zero loss is impossible.',
        '目标价格 ' + required + ' 高于输入价格 ' + available + '，无法达到零损失。') :
      loss ? say('Both prices are ' + available + ', yet zero loss is impossible.',
        '两边的价格都是 ' + available + '，仍然无法达到零损失。') :
      say('The price test passes. Here is a zero-loss solution.',
        '通过价格检验，还能直接构造零损失解。'));
    set('price-proof',blocked ?
      say('Every XW has rank at most 4. The eight target columns are independent, so no W can produce Y.',
        '无论 W 怎么选，XW 的秩最多是 4。目标 Y 有 8 个线性无关的列，所以 XW 不可能等于 Y。') :
      loss ? say('The red 2 and red 4 must get identical predictions. Their digit targets differ, so at least one prediction must be wrong.',
        '红色的 2 和红色的 4 被迫共用一个预测。它们的数字标签不同，同一个预测不可能同时等于两个标签。') :
      joint ? say('Order the feature columns by image. Then X is the identity, so choose W = Y.',
        '把特征列按图片顺序排列，X 就是单位矩阵，取 W = Y 即可。') :
      say('A already encodes each digit in its own column. X equals Y, so take W to be the four by four identity.',
        'A 的四列已经分别对应四个数字。X 和 Y 相同，取 W 为四阶单位矩阵即可。'));
    set('price-loss',loss);
  }

  // Read only color from B. Both the full class and the canonical redraw
  // need the shape supplied by A. Moving a site never changes these inputs.
  function predictionHeads() {
    const sample = samples[Number(state.example)];
    const codeB = encode(sample,'ink');
    const ink = Math.floor(codeB/2);
    const y = digits[encode(sample,'shape')];
    const parity = codeB%2 ? say('odd','奇数') : say('even','偶数');
    $('model-image').innerHTML = glyph(sample);
    set('encoder-ink',color(ink)+say(', ','、')+parity);
    set('encoder-digit',say('Digit ','数字 ')+y);
    set('out-ink',color(ink));
    set('out-class',name({ink,y}));
    $('out-copy').innerHTML = glyph({ink,y});
    set('copy-readout',say('Color shared by all three heads','三个头收到的颜色') + '  ·  ' + color(ink));
  }

  // Convert pointer positions back to the SVG's coordinates at any viewport size.
  function dragPoint(id, move, onKey) {
    const node = $(id);
    let active = null;
    // Some touch browsers ignore touch-action on SVG groups. Keep the rest
    // of the plot scrollable and reserve only a grip for dragging.
    node.addEventListener('touchstart', e => {
      if (e.cancelable && e.touches.length === 1) e.preventDefault();
    }, {passive:false});
    const point = e => new DOMPoint(e.clientX,e.clientY)
      .matrixTransform(node.ownerSVGElement.getScreenCTM().inverse());
    node.addEventListener('pointerdown', e => {
      if (e.button !== 0 || active) return;
      const p = point(e), center = node.transform.baseVal.getItem(0).matrix;
      active = {id:e.pointerId, dx:p.x-center.e, dy:p.y-center.f};
      node.setPointerCapture(e.pointerId);
    });
    node.addEventListener('pointermove', e => {
      if (e.pointerId !== active?.id) return;
      const p = point(e);
      move(p.x-active.dx, p.y-active.dy);
    });
    node.addEventListener('lostpointercapture', e => {
      if (e.pointerId === active?.id) active = null;
    });
    node.addEventListener('keydown', e => {
      if (onKey(e.key)) e.preventDefault();
    });
  }

  const clamp = (x,min,max) => Math.min(max,Math.max(min,x));
  const rootHeight = Math.sqrt(3)/2;
  const triPresets = {flat:[.5,0], equilateral:[.5,rootHeight], offset:[.22,.58]};
  let [cx,cy] = triPresets.equilateral;
  const decimal = x => String(+x.toFixed(3));
  function drawCopy() {
    const x = 100+200*cx, y = 211-200*cy;
    $('handle-c').setAttribute('transform','translate('+x+' '+y+')');
    $('copy-height').setAttribute('d','M'+x+' '+y+'V211');
    $('copy-hull').setAttribute('d','M100 211L'+x+' '+y+'L300 211Z');
    const u = Math.hypot(cx,cy), v = Math.hypot(1-cx,cy);
    const price = (1+u+v)/2;
    const exact = !cy || (cx===.5 && cy===rootHeight);
    set('perimeter','H '+(exact?'=':'≈')+' (1 + '+decimal(u)+' + '+decimal(v)+') / 2');
    set('triangle-price',decimal(price));
    set('triangle-gain',decimal(price-1));
    set('triangle-budget',decimal(price-1)+' × log 2 ≈ '+((price-1)*Math.LN2).toFixed(4));
    set('triangle-note',!cy ?
      say('The redraw head sits between the other two. The two short segments add up to 1, so the extra price is zero.',
        '重绘头位于颜色头和类别头之间。两段相加正好是 1，新增价格为零。') :
      exact ? say('Three unit sides give a perimeter of 3. Half of 3 is 1.5. Drag the redraw head down to the segment to see the extra 0.5 disappear.',
        '三条边各长 1，周长为 3。取一半得到 1.5。把重绘头拖回线段上，就能看到多出的 0.5 消失。') :
      say('Going via the redraw head adds about '+decimal(u+v-1)+' units of length. Half that detour is the extra price.',
        '经过重绘头比直接走多出约 '+decimal(u+v-1)+' 个长度单位。新增价格是这段绕路长度的一半。'));
    document.querySelectorAll('[data-tri]').forEach(el=>{
      const [a,b]=triPresets[el.dataset.tri];
      el.setAttribute('aria-pressed',String(cx===a && cy===b));
    });
  }
  function changeCopy(x,y) {
    cx = Math.abs(x-.5)<.015 ? .5 : clamp(x,.15,.85);
    cy = y<.035 ? 0 : Math.abs(y-rootHeight)<.015 ? rootHeight : clamp(y,0,.9);
    drawCopy();
  }
  document.querySelectorAll('[data-tri]').forEach(el=>el.addEventListener('click',
    ()=>changeCopy(...triPresets[el.dataset.tri])));
  dragPoint('handle-c',(x,y)=>changeCopy((x-100)/200,(211-y)/200),key=>{
    if (key==='ArrowLeft') changeCopy(cx-.05,cy);
    else if (key==='ArrowRight') changeCopy(cx+.05,cy);
    else if (key==='ArrowDown') changeCopy(cx,cy-.05);
    else if (key==='ArrowUp') changeCopy(cx,cy+.05);
    else if (key==='Enter'||key===' ') changeCopy(.5,cy?0:rootHeight);
    else return false;
    return true;
  });

  // Store the cutoffs in tenths so boundary ties survive pointer and key input.
  const windows = {paper:[20,30],wide:[10,35],empty:[30,20]};
  let [lower,upper] = windows.paper;
  const signed = n => (n<0?'−':'') + Math.abs(n)/10;
  // Half of cos(theta) d(theta) expressed in slope t = tan(theta).
  const massX = t => 22 + 80*t;
  const massY = t => 102 - 92 / Math.pow(1 + t*t, 1.5);
  function massPath(lo, hi) {
    let path = 'M'+massX(lo)+' '+massY(lo);
    for (let i=1; i<=120; i++) {
      const t = lo + (hi-lo)*i/120;
      path += 'L'+massX(t)+' '+massY(t);
    }
    return path;
  }
  $('mass-curve').setAttribute('d',massPath(0,4));

  function directionMass(probe) {
    const lo=lower/10, hi=upper/10, q=Number($('mass-q').value);
    const sine=t=>t/Math.hypot(1,t);
    const area=Math.max(0,(sine(hi)-sine(lo))/2);
    $('mass-fill').setAttribute('d',hi>lo ? massPath(lo,hi)+'L'+massX(hi)+' 102H'+massX(lo)+'Z' : '');
    $('mass-marker').setAttribute('d','M'+massX(probe)+' 10V102');
    $('mass-dot').setAttribute('cx',massX(probe));
    $('mass-dot').setAttribute('cy',massY(probe));
    set('mass-delta',area.toFixed(6));
    set('mass-c',(area*Math.log(q)/100).toFixed(8));
    set('mass-note',hi<=lo ?
      say('An empty interval or a single slope has zero area. This test gives no positive contribution.',
          '空区间和单个斜率的面积都是零。这项检验给不出正贡献。') :
      lo===2 && hi===3 ?
      say('The paper uses this interval. The example q shows the formula for c. The theorem requires a suitable sufficiently large prime.',
          '论文采用这个区间。示例 q 用来演示 c 的计算，定理还要求选取满足条件且足够大的素数。') :
      say('Only the geometry has changed. The proof uses [2, 3]. A larger area alone does not improve its bound.',
          '这里只改变了几何布局。证明使用 [2, 3]，单凭面积变大还不能改进下界。'));
  }
  $('mass-q').addEventListener('change',directionTest);

  const terms=Array.from(document.querySelectorAll('[data-term]'),(button,i)=>{
    const p=Number(button.dataset.term);
    const weight=(p-1)*Math.log(p)/(p*p);
    const bar=document.querySelectorAll('.prime-stack i')[i];
    button.addEventListener('click',()=>{
      button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
      primeSum();
    });
    return {button,bar,weight};
  });
  const fullWeight=terms.reduce((sum,term)=>sum+term.weight,0);
  function primeSum() {
    let sum=0;
    for (const {button,bar,weight} of terms) {
      const on=button.getAttribute('aria-pressed')==='true';
      button.querySelector('small').textContent=weight.toFixed(4);
      bar.style.width=(on?100*weight/fullWeight:0)+'%';
      if (on) sum+=weight;
    }
    set('term-sum',sum.toFixed(4));
    set('term-total',(6*sum).toFixed(4));
  }

  function directionTest() {
    const t = Math.round(Number($('test-slope').value)*10);
    const angle = Math.atan(t/10);
    $('probe-arrow').setAttribute('transform','translate(200 98) rotate('+(-angle*180/Math.PI)+')');
    $('probe-label').setAttribute('x',200 + 70*Math.cos(angle) + 15);
    $('probe-label').setAttribute('y',98 - 70*Math.sin(angle) - 6);
    const xA = 200 + 4*lower, xB = 200 - 4*upper;
    $('rh-hull').setAttribute('d','M200 98L'+xA+' 138L'+xB+' 58Z');
    for (const [key,x,y,n] of [['a',xA,138,lower],['b',xB,58,-upper]]) {
      const handle=$('handle-'+key);
      handle.setAttribute('transform','translate('+x+' '+y+')');
      handle.setAttribute('aria-valuenow',n/10);
      $('pos-'+key).setAttribute('x',clamp(x,52,348));
      set('pos-'+key,'('+signed(n)+', '+(key==='a'?'−1':'1')+')');
    }
    set('test-a','a · P / L₀ = '+signed(lower)+' − t');
    set('test-b','b · P / L₀ = t − '+signed(upper));
    const lab=$('aperture');
    for (const [name,n] of [['lower',lower],['upper',upper],['probe',t]]) {
      lab.style.setProperty('--'+name,(n*2.5)+'%');
    }
    lab.dataset.interval = lower>upper?'empty':lower===upper?'point':'range';
    directionMass(t/10);
    set('slope-readout','t = '+signed(t));
    set('window-result',lower>upper ? say('None','无解') : lower===upper ?
      't = '+signed(lower) : signed(lower)+' ≤ t ≤ '+signed(upper));
    const a=lower-t,b=t-upper;
    const scores = say('Scaled scores for a and b are '+signed(a)+' and '+signed(b)+'. ',
      '除以 L₀ 后，a 和 b 的分数分别是 '+signed(a)+' 和 '+signed(b)+'。');
    set('window-note',scores+(lower>upper ?
      say('No slope can satisfy both constraints. The lower bound exceeds the upper bound.',
        '下界大于上界，没有斜率能同时通过。') :
      a>0 ? say('Point a beats the origin. Increase t to at least '+signed(lower)+'.',
        'a 的分数超过原点。把 t 增大到至少 '+signed(lower)+'。') :
      b>0 ? say('Point b beats the origin. Decrease t to at most '+signed(upper)+'.',
        'b 的分数超过原点。把 t 减小到不超过 '+signed(upper)+'。') :
      a===0||b===0 ? say('The origin ties for first. This boundary is included.',
        '原点并列第一，边界也通过。') :
      say('Both scores are negative. The origin wins with a score of zero.',
        '两个分数都为负。原点得 0 分，排第一。')));
    document.querySelectorAll('[data-window]').forEach(el=>{
      const [lo,hi]=windows[el.dataset.window];
      el.setAttribute('aria-pressed',String(lower===lo && upper===hi));
    });
  }
  function moveCutoff(key,n) {
    if (key==='a') lower=clamp(Math.round(n),0,40);
    else upper=clamp(-Math.round(n),0,40);
    directionTest();
  }
  for (const key of ['a','b']) {
    dragPoint('handle-'+key,x=>moveCutoff(key,(x-200)/4),button=>{
      const n=key==='a'?lower:-upper;
      if (button==='ArrowLeft'||button==='ArrowDown') moveCutoff(key,n-1);
      else if (button==='ArrowRight'||button==='ArrowUp') moveCutoff(key,n+1);
      else if (button==='Home') moveCutoff(key,-40);
      else if (button==='End') moveCutoff(key,40);
      else return false;
      return true;
    });
  }
  document.querySelectorAll('[data-window]').forEach(el=>el.addEventListener('click',()=>{
    [lower,upper]=windows[el.dataset.window];
    $('test-slope').value='2.5';
    directionTest();
  }));
  $('test-slope').addEventListener('input',directionTest);

  function factors() {
    const p = Number(state.mod);
    const result = groupByCode(samples.map(s=>s.y%p),samples.map(digit));
    set('mod-rank', result.rank);
    set('mod-loss', bits(result.loss));
    set('mod-delta', bits(Number(result.delta.toFixed(3))));
    const edges = [];
    let exponent = 0;
    for (const i of digits) for (const j of digits) {
      if (i >= j) continue;
      const same = i % p === j % p;
      for (let n = j - i; n % p === 0; n /= p) exponent++;
      edges.push('<div class="' + (same ? 'hit' : '') + '"><b>' + j + ' − ' + i + ' = ' +
        (j - i) + '</b><span>' + (same ? say('Same code', '余数相同') : say('Distinct', '余数不同')) + '</span></div>');
    }
    $('mod-edges').innerHTML = edges.join('');
    set('prime-share', exponent ? (exponent === 1 ? '' : exponent + ' ') + 'log ' + p : '0');
    set('mod-note', [
      say('2 meets 4 and 3 meets 5. Each difference contributes one factor of 2.',
        '2 和 4 重合，3 和 5 重合。两对的差各贡献一个因子 2。'),
      say('Only 2 and 5 coincide. Their difference contributes the sole factor of 3.',
        '只有 2 和 5 重合。它们的差贡献了唯一的因子 3。'),
      say('All four remainders differ. None of the six differences is divisible by 5.',
        '四个余数各不相同。六个差中没有一个能被 5 整除。')
    ][[2,3,5].indexOf(p)]);
  }

  function grow() {
    const k = Number($('extra').value);
    const perImage = groupByCode(samples.map(s=>encode(s)),samples.map(digit));
    const count = perImage.rank ** k, gain = k*perImage.delta;
    set('a-value',k);
    set('many-code',count.toLocaleString('en-US'));
    set('many-label',(count*2**gain).toLocaleString('en-US'));
    set('many-gain',bits(gain));
    const strip = [0,5,2,7,1,6,3,4].slice(0,k).map(i=>samples[i]);
    $('strip').innerHTML = strip.map(s=>{
      const options = samples.filter(t=>encode(s)===encode(t)).map(t=>t.y);
      return '<span>'+glyph(s)+'<b>'+[...new Set(options)].join(say(' or ', ' 或 '))+'</b></span>';
    }).join('');
    set('many-note',state.code==='ink' ?
      say('Two candidates per image. This strip admits ' + 2**k + ' different digit sequences.',
        '每张图有两个候选数字。这串特征对应 ' + 2**k + ' 种可能的数字串。') :
      say('One candidate at each position. The labels add no distinctions.',
        '每个位置只有一个候选数字。补上标签，分组数不变。'));
  }

  // ψ is right-continuous. Each prime power contributes log of its base once.
  const maxX = Number($('prime-x').max);
  const primeBase = new Array(maxX + 1).fill(0);
  const psi = [0];
  for (let p = 2; p <= maxX; p++) {
    let prime = true;
    for (let k = 2; k * k <= p; k++) if (p % k === 0) prime = false;
    if (prime) for (let n = p; n <= maxX; n *= p) primeBase[n] = p;
  }
  for (let n = 1; n <= maxX; n++) psi.push(psi[n-1] + Math.log(primeBase[n] || 1));

  const plotLeft = 34, plotRight = 19;
  // Draw in CSS pixels so labels stay legible on narrow screens.
  function plotAxes(svg, xTicks, yTicks, top, bottom) {
    const width = Math.max(220, svg.clientWidth);
    const height = svg.id === 'wave-plot' ? 204 : 160;
    const left = plotLeft, right = width - plotRight;
    const x = fraction => left + (right - left) * fraction;
    const y = value => 12 + (height - 40) * (top - value) / (top - bottom);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    let grid = '';
    for (const tick of yTicks) {
      const row = y(tick);
      grid += '<path class="' + (tick === 0 ? 'zero-line' : 'grid-line') + '" d="M'+left+' '+row+'H'+right+'"/>' +
        '<text x="'+(left-7)+'" y="'+(row+4)+'" text-anchor="end">'+tick+'</text>';
    }
    for (const [position, label] of xTicks) {
      const col = x(position);
      grid += '<path class="grid-line" d="M'+col+' 12V'+(height-28)+'"/>' +
        '<text x="'+col+'" y="'+(height-8)+'" text-anchor="middle">'+label+'</text>';
    }
    const pt = (u,v) => x(u).toFixed(2) + ' ' + y(v).toFixed(2);
    return {x,y,pt,grid,height};
  }

  function showCounts(sync=true) {
    const n = Number($('prime-x').value);
    const value = psi[n], error = value - n, base = primeBase[n];
    set('cutoff-value','x = '+n);
    set('count-difference',say('Residual','残差')+' = '+value.toFixed(3)+' − '+n+' = '+(error>0?'+':'')+error.toFixed(3));
    const reason = !base ? say(n+' adds nothing to the count.',n+' 不增加计数。') :
      base === n ? say(n+' is prime.',n+' 是素数。') :
      say(n+' is a power of '+base+'.',n+' 是 '+base+' 的幂。');
    const jump = base ? say('The count jumps by log '+base+' ≈ '+Math.log(base).toFixed(3)+'. ',
      '计数增加 log '+base+' ≈ '+Math.log(base).toFixed(3)+'。') : '';
    set('count-note',reason+' '+jump+(error>0 ? say('The baseline is too low.','基线低估了计数。') :
      say('The baseline is too high.','基线高估了计数。')));
    for (const svg of document.querySelectorAll('.signal-plot.measured')) {
      const residual = svg.id === 'residual-plot';
      const selected = residual ? error : value;
      const at = plotAxes(svg, [0,10,20,30,40].map(t=>[t/maxX,t]),
        residual ? [-4,-2,0,2] : [0,10,20,30,40], residual ? 2 : maxX, residual ? -5 : 0);
      const {x,y,pt,grid,height} = at;
      let curve='M'+pt(0,0);
      for (let i=1; i<=maxX; i++) {
        const trend = residual ? i : 0;
        curve += 'L'+pt(i/maxX,psi[i-1]-trend);
        if (primeBase[i]) curve += 'L'+pt(i/maxX,psi[i]-trend);
      }
      const pos=x(n/maxX);
      const baseline = residual ? '' : '<path class="reference-line" d="M'+pt(0,0)+'L'+pt(1,maxX)+'"/>';
      svg.innerHTML = grid + baseline + '<path class="data-line" d="'+curve+'"/>' +
        '<path class="plot-cursor" d="M'+pos+' 9V'+(height-28)+'"/>' +
        '<circle class="plot-dot" cx="'+pos+'" cy="'+y(selected)+'" r="5"/>';
    }
    if(sync)rebuild();
  }
  $('prime-x').addEventListener('input',showCounts);
  for (const svg of document.querySelectorAll('.signal-plot.measured')) {
    const scan = e => {
      const box = svg.getBoundingClientRect();
      const fraction = (e.clientX-box.left-plotLeft)/(box.width-plotLeft-plotRight);
      const n = clamp(Math.round(maxX*fraction),1,maxX);
      if (+$('prime-x').value !== n) {
        $('prime-x').value=n;
        showCounts();
      }
    };
    svg.addEventListener('pointerdown',e=>{
      if (e.button !== 0) return;
      svg.setPointerCapture(e.pointerId);
      scan(e);
    });
    svg.addEventListener('pointermove',e=>{ if(svg.hasPointerCapture(e.pointerId)) scan(e); });
  }

  // First 128 positive ordinates, mpmath.zetazero(1..128), computed at 26 decimal digits.
  const ordinates = [
    14.134725141735, 21.022039638772, 25.010857580146, 30.424876125860,
    32.935061587739, 37.586178158826, 40.918719012147, 43.327073280915,
    48.005150881167, 49.773832477672, 52.970321477714, 56.446247697063,
    59.347044002602, 60.831778524610, 65.112544048082, 67.079810529494,
    69.546401711174, 72.067157674482, 75.704690699084, 77.144840068875,
    79.337375020249, 82.910380854086, 84.735492980517, 87.425274613125,
    88.809111207634, 92.491899270558, 94.651344040520, 95.870634228245,
    98.831194218194, 101.317851005731, 103.725538040478, 105.446623052326,
    107.168611184276, 111.029535543170, 111.874659176993, 114.320220915453,
    116.226680320858, 118.790782865976, 121.370125002421, 122.946829293553,
    124.256818554346, 127.516683879596, 129.578704199956, 131.087688530933,
    133.497737202998, 134.756509753374, 138.116042054533, 139.736208952121,
    141.123707404021, 143.111845807621, 146.000982486766, 147.422765342560,
    150.053520420785, 150.925257612241, 153.024693811199, 156.112909294238,
    157.597591817594, 158.849988171421, 161.188964137596, 163.030709687182,
    165.537069187900, 167.184439978175, 169.094515415569, 169.911976479412,
    173.411536519592, 174.754191523366, 176.441434297710, 178.377407776100,
    179.916484020257, 182.207078484366, 184.874467848387, 185.598783677707,
    187.228922583502, 189.416158656017, 192.026656360714, 193.079726603846,
    195.265396679529, 196.876481840958, 198.015309676252, 201.264751943704,
    202.493594514141, 204.189671803105, 205.394697202163, 207.906258887806,
    209.576509716856, 211.690862595365, 213.347919359713, 214.547044783491,
    216.169538508264, 219.067596349021, 220.714918839314, 221.430705554693,
    224.007000254604, 224.983324669582, 227.421444279679, 229.337413305525,
    231.250188700499, 231.987235253180, 233.693404178908, 236.524229665816,
    237.769820480925, 239.555477573328, 241.049157796217, 242.823271934223,
    244.070898497078, 247.136990074898, 248.101990060148, 249.573689644707,
    251.014947795016, 253.069986747999, 255.306256454914, 256.380713694434,
    258.610439491531, 259.874406989678, 260.805084504597, 263.573893904870,
    265.557851838876, 266.614973781501, 267.921915082824, 269.970449023998,
    271.494055641645, 273.459609188403, 275.587492649344, 276.452049503133,
    278.250743529842, 279.229250927745, 282.465114765052, 283.211185733234
  ];
  const pairPicker=$('pair-index'), plane=$('zero-plane');
  ordinates.slice(0,8).forEach((g,i)=>pairPicker.add(new Option('#'+(i+1)+' · '+g.toFixed(3),i)));
  function pairState() {
    const index=+pairPicker.value, beta=+$('wave-beta').value;
    const raw=+$('wave-gamma').value, actual=ordinates[index];
    // The slider rounds to hundredths. Use the full ordinate at its home tick.
    const gamma=raw===+actual.toFixed(2)?actual:raw;
    return {index,beta,gamma,trial:beta!==.5||gamma!==actual};
  }
  const planeX=b=>36+(b-.2)*420, planeY=g=>244-(g-2)*5;
  function showPlane({index,beta,gamma,trial}) {
    let svg='';
    for(const b of [.2,.35,.5,.65,.8]){
      const x=planeX(b);
      svg+='<path d="M'+x+' 12V244" class="'+(b===.5?'critical':'guide')+'"/><text x="'+x+'" y="263">'+b+'</text>';
    }
    for(const g of [5,15,25,35,45]){
      const y=planeY(g);
      svg+='<path class="guide" d="M36 '+y+'H288"/><text x="19" y="'+(y+4)+'">'+g+'</text>';
    }
    svg+='<text x="18" y="15">γ</text><text x="304" y="262">β</text>';
    for(let i=0;i<8;i++){
      const y=planeY(ordinates[i]);
      svg+='<circle class="home-zero" cx="162" cy="'+y+'" r="4.4"/>';
    }
    const x=planeX(beta),y=planeY(gamma);
    if(trial)svg+='<path class="shift" d="M162 '+planeY(ordinates[index])+'L'+x+' '+y+'"/>';
    plane.innerHTML=svg+'<circle class="pair-halo" cx="'+x+'" cy="'+y+'" r="11"/><circle id="active-pair" cx="'+x+'" cy="'+y+'" r="6.7"/>';
    const name=trial?say('Hypothetical pair','假设零点对'):say('Computed pair','数值零点对');
    set('pair-status',name+' #'+(index+1)+' · '+beta.toFixed(2)+' ± '+gamma.toFixed(3)+'i');
    $('pair-status').classList.toggle('trial',trial);
    $('pair-reset').disabled=!trial;
  }
  function choosePair(i) {
    pairPicker.value=String(i);
    $('wave-beta').value='0.5';
    $('wave-gamma').value=ordinates[i].toFixed(2);
    if(+$('pair-count').value<=i)$('pair-count').value=i+1;
    showWave();
  }
  pairPicker.addEventListener('change',()=>choosePair(+pairPicker.value));
  $('pair-reset').addEventListener('click',()=>choosePair(+pairPicker.value));
  const planePoint=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(plane.getScreenCTM().inverse());
  let dragPair=null;
  plane.addEventListener('pointerdown',e=>{
    if(e.button!==0||dragPair)return;
    const point=planePoint(e), {index,beta,gamma}=pairState();
    const distance=(x,y)=>Math.hypot(point.x-x,point.y-y);
    let best=distance(planeX(beta),planeY(gamma)), pick=index, restore=false;
    for(let i=0;i<8;i++){
      const d=distance(162,planeY(ordinates[i]));
      if(d<best){best=d;pick=i;restore=true;}
    }
    if(best>20)return;
    plane.setPointerCapture(e.pointerId);
    if(restore)choosePair(pick);
    const state=pairState();
    dragPair={id:e.pointerId,point,beta:state.beta,gamma:state.gamma};
  });
  plane.addEventListener('pointermove',e=>{
    if(!dragPair||e.pointerId!==dragPair.id)return;
    const point=planePoint(e), dx=point.x-dragPair.point.x,dy=point.y-dragPair.point.y;
    $('wave-beta').value=clamp(dragPair.beta+(Math.abs(dx)<3?0:dx/420),.2,.8).toFixed(2);
    $('wave-gamma').value=clamp(dragPair.gamma-(Math.abs(dy)<3?0:dy/5),2,46).toFixed(2);
    showWave();
  });
  plane.addEventListener('lostpointercapture',()=>{dragPair=null;});

  // Each addend is -2 Re(exp(rho * u) / rho). Cache the genuine partial sums
  // so dragging replaces only one term, including its conjugate.
  function pairTerm(u,b,g) {
    return -2*Math.exp(b*u)*(b*Math.cos(g*u)+g*Math.sin(g*u))/(b*b+g*g);
  }
  const sampleX=Array.from({length:1601},(_,i)=>2*Math.exp(i*Math.log(maxX/2)/1600));
  const gridSize=sampleX.length;
  const midpoints=Array.from({length:maxX-2},(_,i)=>i+2.5);
  const allU=[...sampleX,...midpoints,...midpoints.map(x=>x-.5),maxX].map(Math.log);
  const partial=[Float64Array.from(allU,u=>-Math.log(2*Math.PI)-.5*Math.log1p(-Math.exp(-2*u)))];
  for(const g of ordinates){
    const last=partial[partial.length-1];
    partial.push(last.map((v,i)=>v+pairTerm(allU[i],.5,g)));
  }
  const countInput=$('pair-count');
  function rebuild() {
    const {index,beta,gamma,trial}=pairState();
    const count=Number(countInput.value), changed=trial&&index<count;
    const value=i=>partial[count][i]+(changed ?
      pairTerm(allU[i],beta,gamma)-pairTerm(allU[i],.5,ordinates[index]) : 0);
    const pos=+$('prime-x').value;
    const current=Math.max(2,pos);
    $('inspect-x').value=current;
    set('inspect-value','x = '+current);
    set('pair-total',count);
    document.querySelectorAll('[data-pairs]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.pairs===count)));
    const number='#'+(index+1);
    set('sum-status',changed ? say('Simulation · '+number+' is replaced. The counted data stay fixed.',
      '模拟 · 已替换第 '+(index+1)+' 对，实测数据保持不变。') :
      index>=count ? say('Computed zeros only. '+number+' is outside this sum.','只用数值零点。当前叠加范围不含第 '+(index+1)+' 对。') :
      say('Computed zeros only · includes '+number+'.','只用数值零点 · 包含第 '+(index+1)+' 对。'));
    $('sum-status').classList.toggle('trial',changed);
    let min=-5,max=2;
    for(let i=0;i<gridSize;i++){min=Math.min(min,value(i));max=Math.max(max,value(i));}
    const left=2, frac=x=>(x-left)/(maxX-left);
    const top=Math.ceil(max),bottom=Math.floor(min);
    const {pt,grid,x,y}=plotAxes($('reconstruction'),[2,10,20,30,40].map(t=>[frac(t),t]),
      [bottom,0,top],top,bottom);
    let truth='M'+pt(0,psi[1]-2),sum='';
    for(let j=2;j<=maxX;j++)truth+='L'+pt(frac(j),psi[j-1]-j)+'L'+pt(frac(j),psi[j]-j);
    for(let i=0;i<gridSize;i++)sum+=(i?'L':'M')+pt(frac(sampleX[i]),value(i));
    const actual=psi[current]-current, jump=primeBase[current]!==0;
    const target=actual-.5*Math.log(primeBase[current]||1);
    const prediction=value(gridSize+midpoints.length+current-2);
    const cursor=x(frac(current));
    $('reconstruction').innerHTML=grid+'<path class="data-line" d="'+truth+'"/><path class="sum-line" d="'+sum+'"/>'+
      '<path class="plot-cursor" d="M'+cursor+' 9V132"/><circle class="plot-dot" cx="'+cursor+'" cy="'+y(target)+'" r="5"/>'+
      '<circle class="sum-dot" cx="'+cursor+'" cy="'+y(prediction)+'" r="3.4"/>';
    const mse=midpoints.reduce((s,t,i)=>s+(value(gridSize+i)-(psi[Math.floor(t)]-t))**2,0)/midpoints.length;
    set('fit-error',Math.sqrt(mse).toFixed(4));
    set('target-kind',jump?say('Jump midpoint','跳跃中点'):say('Residual','实测残差'));
    set('target-residual',target.toFixed(4));
    set('rebuilt-value',prediction.toFixed(4));
    set('fit-note',(pos===1?say('The formula needs x > 1. This panel starts at 2. ','公式要求 x > 1，本图从 2 开始。'):'')+
      (jump?say('At '+current+' panel 2 takes the full jump ('+actual.toFixed(3)+'). The formula takes its midpoint, half a log '+primeBase[current]+' lower.',
        '在 '+current+' 处，图 2 取跳完后的残差 '+actual.toFixed(3)+'。公式取跳跃中点，所以要减去 ½ log '+primeBase[current]+'。'):
        say('No jump at '+current+'. The target is the same residual as in panel 2.','在 '+current+' 处没有跳跃，比较的正是图 2 的残差。')));
  }
  countInput.addEventListener('input',rebuild);
  document.querySelectorAll('[data-pairs]').forEach(btn=>btn.addEventListener('click',()=>{
    countInput.value=btn.dataset.pairs;rebuild();
  }));
  $('inspect-x').addEventListener('input',()=>{$('prime-x').value=$('inspect-x').value;showCounts();});

  function showWave() {
    const pair=pairState(), {beta,gamma}=pair;
    showPlane(pair); rebuild();
    const span = Math.log(1000);
    const amplitude = (b,u) => 2*Math.exp(b*u)/Math.hypot(b,gamma);
    const end = amplitude(beta,span), ref = amplitude(0.5,span);
    const phase = Math.atan2(gamma,beta);
    const limit = Math.ceil(end*1.04);
    const svg = $('wave-plot');
    const {pt,grid} = plotAxes(svg, [1,10,100,1000].map((t,i)=>[i/3,t]), [-limit,0,limit], limit,-limit);
    // Add the conjugate terms -x^rho/rho and -x^conj(rho)/conj(rho).
    function trace(fn,steps=120) {
      let path='';
      for(let i=0;i<=steps;i++) path+=(i?'L':'M')+pt(i/steps,fn(span*i/steps));
      return path;
    }
    const wave=trace(u=>-amplitude(beta,u)*Math.cos(gamma*u-phase),720);
    const upper=trace(u=>amplitude(0.5,u));
    const lower=trace(u=>-amplitude(0.5,u));
    const band=trace(u=>amplitude(beta,u))+'L'+pt(1,-end);
    let edge='';
    for (let i=119; i>=0; i--) edge+='L'+pt(i/120,-amplitude(beta,span*i/120));
    svg.innerHTML='<path class="wave-band" d="'+band+edge+'Z"/>'+grid+'<path class="reference-line" d="'+upper+lower+'"/><path class="data-line" d="'+wave+'"/>';
    set('beta-value',beta.toFixed(2));
    set('gamma-value',gamma.toFixed(3));
    $('wave-gamma').setAttribute('aria-valuetext',gamma.toFixed(3));
    set('cycles',(gamma*span/(2*Math.PI)).toFixed(2));
    set('wave-amplitude',end.toFixed(2));
    set('wave-note',beta===0.5 ? say('The wave stays inside the square-root envelope. Raise β to compare growth rates.',
      '波形落在平方根增长的两条虚线之间。增大 β，比较两种增长速度。') :
      say('At x = 1000 the amplitude is '+end.toFixed(2)+', compared with '+ref.toFixed(2)+' at β = ½ with the same γ. That is '+(end/ref).toFixed(2)+' times as large.',
      '固定 γ，在 x = 1000 处，振幅是 '+end.toFixed(2)+'，而 β = ½ 时是 '+ref.toFixed(2)+'。前者是后者的 '+(end/ref).toFixed(2)+' 倍。'));
  }
  for(const id of ['wave-beta','wave-gamma']) $(id).addEventListener('input',showWave);
  const chartResize = new ResizeObserver(()=>{showCounts(false);showWave();});
  chartResize.observe($('prime-regression'));
  chartResize.observe($('zero-wave'));
  chartResize.observe($('rebuild'));

  // Section 2's one-power estimate, in natural logarithms.
  const totalDegree = Number($('power-degree').max);
  const logChoices = [0];
  const degreeCells = [];
  let choices = 1;
  for (let k = 1; k <= totalDegree; k++) {
    choices = choices * (totalDegree + 1 - k) / k;
    logChoices.push(Math.log(choices));
    const cell = document.createElement('i');
    degreeCells.push(cell);
    $('power-strip').append(cell);
  }

  function drawPowerBudget() {
    const k = Number($('power-degree').value);
    const gap = Number($('power-gap').value);
    const funds = logChoices[k], need = k * gap;
    set('gap-value', 'R = ' + gap.toFixed(2));
    set('degree-value', 'k = ' + k);
    set('power-funds-label', say('Budget', '可用预算') + ' · log binom(' + totalDegree + ', ' + k + ')');
    set('power-need-label', say('Required', '至少需要') + ' · ' + k + ' × ' + gap);
    const scale = Math.max(1, logChoices[totalDegree / 2], need);
    comparisonBar('power-funds', funds, scale, funds.toFixed(2));
    comparisonBar('power-need', need, scale, need.toFixed(2));
    let last = 0;
    degreeCells.forEach((cell, i) => {
      const degree = i + 1;
      const fits = logChoices[degree] >= degree * gap;
      if (fits) last = degree;
      cell.classList.toggle('fits', fits);
      cell.classList.toggle('selected', degree === k);
    });
    const margin = Math.abs(funds - need).toFixed(2);
    const prefix = 'k = ' + k + say('. ', '。');
    set('power-verdict', prefix + (funds >= need ?
      say('Passes this test with ' + margin + ' left.', '通过这项检验，预算还剩 ' + margin + '。') :
      say('Cannot dominate in this example. Shortfall of ' + margin + '.', '预算还差 ' + margin + '，在这个简化例子里不能占主导。')));
    set('power-range', last === 0 ? say('No positive exponent passes.', '没有正幂次通过这项检验。') :
      last === 1 ? say('Only k = 1 passes.', '只有 k = 1 通过。') :
      say('Exponents 1 to ' + last + ' pass.', '从 1 到 ' + last + ' 次幂都通过。'));
  }
  $('power-degree').addEventListener('input', drawPowerBudget);
  $('power-gap').addEventListener('input', drawPowerBudget);

  const updates = {code: () => { stop(); training(); labelRows(); splitRows(); grow(); },
    task:labelRows, unfold, combine:spectrum, access, source:priceTest, goal:priceTest, spacing:priceTest, example:predictionHeads, mod:factors, witness:compareRank};
  for (const key of Object.keys(state)) {
    const group = document.querySelectorAll('button[data-' + key + ']');
    const select = value => {
      state[key] = value;
      group.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[key] === value)));
    };
    group.forEach(button => button.addEventListener('click', () => {
      select(button.dataset[key]);
      updates[key]();
    }));
    select(state[key]);
  }
  $('extra').addEventListener('input', grow);
  function render() {
    drawOffset(); drawPowerBudget(); primeSum();
    showCounts(false); showWave(); compareRank(); compareExcess();
    $('samples').innerHTML = samples.map(s=>'<span>'+glyph(s)+'</span>').join('');
    $('pair-prob').innerHTML = [0,2].map((idx,i) =>
      '<tr><th scope="row">' + glyph(samples[idx]) + '</th>' +
      digits.map((y,j) => '<td class="prob' + (j===idx?' correct':'') +
        '" id="prob-' + i + '-' + j + '"></td>').join('') + '</tr>').join('');
    stop(); training(); labelRows(); splitRows(); access(); unfold(); spectrum(); priceTest(); predictionHeads(); drawCopy(); directionTest(); factors(); grow();
  }
  window.addEventListener('guide:language', render);
  window.addEventListener('pageshow', render);
  render();
})();
