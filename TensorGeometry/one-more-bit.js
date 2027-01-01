// The labs compute finite one-hot ranks and integer factors, not tensor prices.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const say = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const set = (id, value) => { $(id).textContent = value; };
  const bits = n => say(n + (n === 1 ? ' bit' : ' bits'), n + ' 比特');
  const digits = [0, 1, 2, 3];
  const paths = [
    'M18 5C10 0 2 17 6 25S23 26 22 12Q22 6 17 5',
    'M6 12L16 4 13 27M6 28L20 27',
    'M5 12C9 -1 29 3 18 15L5 27Q14 25 22 27',
    'M6 9Q13 2 19 6Q25 11 12 16C25 12 23 31 8 27L5 25'
  ];
  const state = {code:'parity', head:'lookup', task:'digit', side:'masked', pair:'0',
    access:'split', combine:'copy', mod:'2'};
  const encode = y => state.code === 'full' ? y : state.code === 'parity' ? y % 2 : 0;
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

  // Full-batch descent on the actual four logit vectors (or fewer for tied codes).
  // In bits the gradient carries a factor 1/ln 2, cancelled by the chosen step size.
  function train() {
    const codes = digits.map(y => state.head === 'bias' ? 0 : encode(y));
    const {rows, loss:floor} = groupByCode(codes, digits);
    const weights = rows.map(() => [0, 0, 0, 0]);
    const history = [];
    for (let t = 0; t <= 100; t++) {
      let loss = 0, accuracy = 0;
      rows.forEach(({weight, target}, i) => {
        const logits = weights[i], high = Math.max(...logits);
        const exps = logits.map(z => Math.exp(z - high));
        const total = exps.reduce((a, b) => a + b);
        accuracy += weight * target[logits.indexOf(high)];
        exps.forEach((e, j) => {
          const p = e / total;
          loss -= weight * target[j] * Math.log2(p);
          logits[j] += 2 * weight * (target[j] - p);
        });
      });
      history.push({loss, accuracy});
    }
    return {history, floor};
  }
  let run, timer;
  const curveY = loss => 120 - 55 * loss;
  const curveX = t => 24 + 323 * t / 100;
  function step() {
    const t = Number($('steps').value);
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
    set('loss-caption', state.head === 'bias' ?
      say('The head ignores the code. It can only learn the four class frequencies. Try one prediction per code.',
        '这个分类头忽略编码，只能学四类的总体频率。试试让每种编码独立预测。') :
      state.code === 'constant' ?
      say('All four images look identical to the head. Its best prediction is uniform.',
        '四张图片在分类头看来完全相同。最优预测只能是每类各占四分之一。') :
      state.code === 'parity' ?
      say('0 and 2 share a prediction. So do 1 and 3. More steps can close the gap to 1 bit, but cannot cross it.',
        '0 和 2 共用一个预测，1 和 3 也一样。多训几步能逼近 1 比特，无法低于它。') :
      say('Each digit gets its own prediction. Accuracy can reach 100% before the loss is close to zero.',
        '每个数字都能有自己的预测。准确率可以先达到 100%，损失再逐渐趋近于零。'));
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

  function spectrum() {
    const sets = {
      copy:['00','11'],
      product:['00','01','10','11'],
      sum:['A0','A1','B0','B1']
    };
    const choices = sets[state.combine];
    $('code-set').replaceChildren(...choices.map(code => {
      const token = document.createElement('b');
      token.textContent = code;
      return token;
    }));
    set('spec-rank',state.combine === 'copy' ? '2' : state.combine === 'sum' ? '2 + 2 = 4' : '2 × 2 = 4');
    set('spec-note',state.combine === 'copy' ?
      say('Both slots hold the same bit. There are only two possibilities, even with two slots.',
        '两格里放的是同一位。复制一次，仍然只有两种可能。') :
      state.combine === 'product' ?
      say('Read the low and high bits of a uniform digit together. All four combinations occur. This is a tensor product of two binary identity matrices.',
        '同时读取均匀数字的低位和高位，四种组合都会出现。按位排列后，独热矩阵是两个二阶单位矩阵的张量积。') :
      say('Read one binary code, keeping a tag A or B for its source. The resulting matrix has two diagonal blocks.',
        '只读一个二值编码，同时保留来源标记 A 或 B。按来源排列后，矩阵对角线上有两个独立的块。'));
  }
  function labelRows() {
    const codes = digits.map(encode);
    const columns = Array.from(new Set(codes));
    $('label-rows').innerHTML = codes.map((c, y) => {
      const row = columns.map(i => '<i class="' + (c === i ? 'on' : '') + '">' + Number(c === i) + '</i>').join(' ');
      return '<div><svg role="img" aria-label="' + y + '" viewBox="0 0 28 32"><path d="' +
        paths[y] + '"/></svg><b>' + c + '</b><span>' + row + '</span></div>';
    }).join('');
    const parity = state.task === 'parity';
    const result = groupByCode(codes, digits.map(y => parity ? y % 2 : y));
    set('basic-rank', result.rank);
    set('task-loss', bits(result.loss));
    set('accuracy', percent(result.accuracy));
    set('basic-note', state.code === 'constant' ?
      say('One code for all four images. Parity leaves two choices. The digit task leaves four.',
        '四张图共用一种编码。判断奇偶还剩两个选择，识别数字还剩四个。') :
      state.code === 'full' ?
      say('Knowing the digit also tells you its parity. Try keeping parity only and changing tasks.',
        '知道具体数字也就知道了奇偶。试试只保留奇偶性，然后切换任务。') :
      parity ? say('Parity is the answer. The very same rank-two matrix now suffices for zero loss.',
        '奇偶性本身就是答案。同一个秩为 2 的矩阵，现在足以让最优损失为零。') :
      say('One bit is missing. Switch to predicting parity without changing a single row.',
        '还缺 1 比特。切换成预测奇偶，注意矩阵的每一行都没有变。'));
  }

  function coinRows() {
    const masked = state.side === 'masked';
    const visible = new Set(), labelled = new Set(), matches = new Set();
    const pair = Number(state.pair).toString(2).padStart(2,'0');
    const rows = [], codes = [], labels = [];
    for (const y of digits) {
      const u = y % 2, v = Math.floor(y / 2);
      for (const b of [0, 1]) {
        const c = masked ? (v + b) % 2 : v;
        const code = String(u) + c;
        visible.add(code);
        codes.push(code);
        labels.push(y);
        labelled.add(code + y);
        if (code === pair) matches.add(y);
        rows.push('<tr class="' + (code === pair ? 'hit' : '') + '"><td>' + y + '</td><td>' +
          b + '</td><td>' + code + '</td><td>(' + u + ', ' + c + ', ' + y + ')</td></tr>');
      }
    }
    $('coin-rows').innerHTML = rows.join('');
    set('code-rank', visible.size);
    set('final-rank', labelled.size);
    set('pair-loss', bits(groupByCode(codes, labels).loss));
    set('rank-gain', bits(Math.log2(labelled.size / visible.size)));
    const [a, b] = matches;
    set('pair-note', masked ?
      say('Code ' + pair + ' can mean ' + a + ' or ' + b + '. Adding y separates these rows.',
        '编码 ' + pair + ' 可能来自 ' + a + ' 或 ' + b + '。补上 y 就能分开这两行。') :
      say('Both highlighted rows mean ' + a + '. Code ' + pair + ' already tells you the digit.',
        '高亮的两行都对应数字 ' + a + '。只看编码 ' + pair + ' 就够了。'));
  }

  function access() {
    const joint = state.access === 'joint';
    $('access-map').classList.toggle('joint', joint);
    set('join-symbol', joint ? '+' : '∥');
    set('recover-v', joint ? say('Yes', '能') : say('No', '不能'));
    set('access-note', joint ?
      say('Compute v = (c + b) mod 2. When c = b = 1, the original bit was 0.',
        '把两位相加再除以 2 取余，就得到 v。例如 c 和 b 都是 1，原来的 v 就是 0。') :
      say('Seeing only c or only b leaves both values of v possible. This tests local access only.',
        '单独看到 c 或 b，v 都可能是 0 或 1。这里只考察一个位置能读出什么。'));
  }

  function factors() {
    const p = Number(state.mod);
    const result = groupByCode(digits.map(y => y % p), digits);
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
      say('0 meets 2 and 1 meets 3. Each difference contributes one factor of 2.',
        '0 和 2 重合，1 和 3 重合。两对的差各贡献一个因子 2。'),
      say('Only 0 and 3 coincide. Their difference contributes the sole factor of 3.',
        '只有 0 和 3 重合。它们的差贡献了唯一的因子 3。'),
      say('All four remainders differ. None of the six differences is divisible by 5.',
        '四个余数各不相同。六个差中没有一个能被 5 整除。')
    ][[2,3,5].indexOf(p)]);
  }

  function grow() {
    const a = Number($('extra').value);
    const hidden = state.side === 'masked';
    const codes = 2 ** (a + 1), choices = hidden ? 2 ** a : 1;
    set('a-value', a);
    set('many-code', codes);
    set('many-label', codes * choices);
    set('many-gain', bits(Math.log2(choices)));
    document.querySelectorAll('.bit-track i').forEach((el, i) => {
      el.className = i < a ? (hidden ? 'unknown' : 'known') : '';
    });
    set('many-note', hidden ?
      say('Each visible code fits ' + choices + ' labels. Revealing y multiplies the rank by ' + choices + '.',
        '每个可见编码都对应 ' + choices + ' 个可能的标签。揭晓 y 后，秩变为原来的 ' + choices + ' 倍。') :
      say('Each code already determines one label, however many high bits it contains.',
        '无论增加多少个高位，每个编码都已经唯一确定了标签。'));
  }

  const updates = {code: () => { training(); labelRows(); }, head: training,
    task:labelRows, combine:spectrum, pair: coinRows, side: () => { coinRows(); grow(); },
    access, mod: factors};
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
  function render() { stop(); training(); spectrum(); labelRows(); coinRows(); access(); factors(); grow(); }
  window.addEventListener('guide:language', render);
  window.addEventListener('pageshow', render);
  render();
})();
