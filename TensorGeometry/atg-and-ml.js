'use strict';
(() => {
  const lab = document.querySelector('.compare-lab');
  const code = lab.querySelector('#symbol-row').cells;
  const color = lab.querySelector('#color-row').cells;
  const symbols = ['A', 'B', 'C', 'D'];
  const notes = {
    2: 'With two symbols, the encoder preserves the digit and loses both red labels.',
    3: 'The third symbol separates the red 7 from the blue 7. Only the red 2 is misclassified.',
    4: 'Four symbols encode all four label pairs. Sharing now costs zero.'
  };

  function update() {
    const d = Number(lab.querySelector('[name=size]:checked').value);
    const s = Number(lab.querySelector('[name=distance]:checked').value);
    const n = Number(lab.querySelector('[name=points]:checked').value);
    // One shared index on a segment or equilateral triangle, in the plane.
    const halfPerimeter = n === 3 ? 1.5 * s : s;
    const price = halfPerimeter * Math.log2(d);
    const shown = Number(price.toFixed(3));
    const sign = shown === price ? '=' : '≈';

    lab.dataset.distance = s;
    lab.dataset.points = n;
    lab.querySelector('#wire-points').textContent = 'n = ' + n;
    lab.querySelector('#wire-formula').textContent = n === 3 ? 'H = (3s/2) log₂ d' : 'H = s log₂ d';
    lab.querySelector('#wire-distance').textContent = 's = ' + s;
    lab.querySelector('#index-set').textContent = 'j ∈ {' + symbols.slice(0,d).join(', ') + '}';
    lab.querySelector('#wire-total').textContent = (sign === '=' ? '' : '≈ ') + shown;

    // Columns are blue 7, blue 2, red 7, red 2. Unassigned red inputs
    // share a code with the same digit in blue, so only the color can be wrong.
    let errors = 0;
    for (let i = 0; i < symbols.length; i++) {
      const j = i < d ? i : i - 2;
      const wrong = j !== i;
      code[i+1].textContent = symbols[j];
      color[i+1].textContent = j < 2 ? 'Blue' : 'Red';
      color[i+1].classList.toggle('miss',wrong);
      if (wrong) {
        const mark = document.createElement('b');
        mark.textContent = '×';
        color[i+1].append(mark);
        errors++;
      }
    }
    lab.querySelector('#shared-total').textContent = errors;
    lab.querySelector('#cost-total').textContent = errors / 8;
    lab.querySelector('#summary-stats').textContent = 'd = ' + d + ' · n = ' + n + ' · s = ' + s + ' · H ' + sign + ' ' + shown + ' · Γ = ' + errors / 8;
    lab.querySelector('#example-note').textContent = notes[d];
  }
  lab.addEventListener('change', update);
  // Restore radio state on navigation back to the experiment.
  window.addEventListener('pageshow', update);
  update();
})();

// The four digit counts fix the row order. Only the color column is unknown.
(() => {
  const root = document.getElementById('pairings');
  const get = id => document.getElementById(id);
  const say = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const reports = root.querySelectorAll('[data-report]');
  const fractions = ['0','1/6','1/3','1/2','2/3','5/6','1'];
  const permute = xs => xs.length ? xs.flatMap(x =>
    permute(xs.filter(y => y !== x)).map(tail => [x, ...tail])) : [[]];
  const all = permute([0,1,2,3]).map(colors => ({
    colors,
    product: colors.reduce((sum, c, i) => sum + i*c, 0),
    best: Math.min(...colors.map((c,i) => i+c))
  }));
  const paired = all.filter(r => r.product === 10);
  // The recovered report is the homepage's set B.
  const known = paired.filter(r => r.colors.join() === '2,1,0,3');
  const levels = [all, paired, known];
  let level = 0, chosen = 0, index = 0;
  function inspect() {
    const examples = levels[level].filter(r => r.best === chosen);
    const row = examples[index];
    get('pair-more').hidden = examples.length === 1;
    get('pair-position').textContent = say('Pairing ', '配对 ')+(index+1)+' / '+examples.length;
    for (const b of get('pair-buttons').children)
      b.setAttribute('aria-pressed',String(+b.value === chosen));
    get('pair-rows').innerHTML = row.colors.map((c,i) =>
      '<tr class="'+(i+c === chosen ? 'winning' : '')+'"><th scope="row">M'+(i+1)+
      '</th><td>'+i+'</td><td>'+c+'</td><td>'+(i+c)+'/6</td></tr>').join('');
    const best = row.colors.flatMap((c,i)=>i+c === chosen ? ['M'+(i+1)] : []);
    get('pair-answer').textContent = say('Best row', '最优行')+
      (best.length>1 ? say('s ', ' ') : ' ')+best.join(' · ')+
      '　E* = '+chosen+'/6　I* = 0　Γ = '+fractions[chosen];
  }
  function render() {
    const rows = levels[level];
    reports.forEach(b => b.setAttribute('aria-pressed',String(+b.dataset.report === level)));
    get('pair-info').textContent = [
      say('Hold the digit column fixed. All 24 orders of the color column are possible.',
        '按数字错误次数排好行。颜色列的 24 种排列都可能出现。'),
      say('Keep only pairings with correlation 1/5. Compare the two possible costs below.',
        '只保留两列相关系数为 1/5 的配对。切换下面两个代价值，比较最优行。'),
      say('The recovered IDs give color counts 2, 1, 0, 3 in digit order. This is set B on the homepage.',
        '找回编号后，按数字错数排序，颜色错数依次是 2、1、0、3。这就是首页的 B 组。')
    ][level];
    const options = [...new Set(rows.map(r => r.best))].sort((a,b)=>a-b);
    if (!options.includes(chosen)) chosen = options[0];
    get('pair-count').textContent = rows.length;
    get('pair-values').textContent = options.map(i=>fractions[i]).join(' · ');
    get('pair-buttons').replaceChildren(...options.map(i=>{
      const b = document.createElement('button');
      b.type = 'button';
      b.value = i;
      b.textContent = 'Γ = '+fractions[i];
      b.addEventListener('click',()=>{chosen=i;index=0;inspect();});
      return b;
    }));
    inspect();
  }
  get('next-pair').addEventListener('click',()=>{
    index = (index+1) % levels[level].filter(r=>r.best === chosen).length;
    inspect();
  });
  reports.forEach(b=>b.addEventListener('click',()=>{level=+b.dataset.report;index=0;render();}));
  window.addEventListener('guide:language',render);
  render();
})();
