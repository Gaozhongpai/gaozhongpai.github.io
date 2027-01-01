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
  const state = {code: 'parity', side: 'masked', pair: '0', access: 'split', mod: '2'};
  function labelRows() {
    const parity = state.code === 'parity';
    const codes = digits.map(y => parity ? y % 2 : y);
    const columns = Array.from(new Set(codes));
    $('label-rows').innerHTML = codes.map((c, y) => {
      const row = columns.map(i => '<i class="' + (c === i ? 'on' : '') + '">' + Number(c === i) + '</i>').join(' ');
      return '<div><svg role="img" aria-label="' + y + '" viewBox="0 0 28 32"><path d="' +
        paths[y] + '"/></svg><b>' + c + '</b><span>' + row + '</span></div>';
    }).join('');
    set('basic-rank', columns.length);
    set('accuracy', 100 * columns.length / digits.length + '%');
    set('basic-note', parity ?
      say('0 and 2 share a row, as do 1 and 3. For each pair a decoder can get just one of the two right.',
        '0 和 2 的向量相同，1 和 3 也一样。每对数字中，分类器只能猜对一个。') :
      say('Each digit has a different row. The position of the 1 tells us the digit.',
        '四个数字各占一行，向量互不相同。看 1 在哪一列，就知道是哪个数字。'));
  }

  function coinRows() {
    const masked = state.side === 'masked';
    const visible = new Set(), labelled = new Set(), matches = new Set();
    const pair = Number(state.pair).toString(2).padStart(2,'0');
    const rows = [];
    for (const y of digits) {
      const u = y % 2, v = Math.floor(y / 2);
      for (const b of [0, 1]) {
        const c = masked ? (v + b) % 2 : v;
        const code = String(u) + c;
        visible.add(code);
        labelled.add(code + y);
        if (code === pair) matches.add(y);
        rows.push('<tr class="' + (code === pair ? 'hit' : '') + '"><td>' + y + '</td><td>' +
          b + '</td><td>' + code + '</td><td>(' + u + ', ' + c + ', ' + y + ')</td></tr>');
      }
    }
    $('coin-rows').innerHTML = rows.join('');
    set('code-rank', visible.size);
    set('final-rank', labelled.size);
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

  const updates = {code: labelRows, pair: coinRows, side: () => { coinRows(); grow(); },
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
  function render() { labelRows(); coinRows(); access(); factors(); grow(); }
  window.addEventListener('guide:language', render);
  window.addEventListener('pageshow', render);
  render();
})();
