// Finite examples from y² = x³ − x. Neither display estimates zeros.
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const say = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const fmt = x => (Math.abs(x) < .0005 ? 0 : x).toFixed(3).replace('-', '−');
  const buttons = key => document.querySelectorAll('button[data-' + key + ']');
  const select = (key, n) => buttons(key).forEach(b =>
    b.setAttribute('aria-pressed', String(+b.dataset[key] === n)));

  function count(p) {
    let total = 1; // Point at infinity
    for (let x = 0; x < p; x++) for (let y = 0; y < p; y++)
      if ((y*y - x*x*x + x) % p === 0) total++;
    return total;
  }
  function traces(p, det) {
    const a = (p + 1 - count(p)) / Math.sqrt(p);
    const t = [2, a];
    for (let k = 2; k <= 4; k++) t.push(a*t[k-1] - det*t[k-2]);
    return t;
  }
  const axis = (x, y, end) => '<path d="M'+x+' '+y+' H'+end+'" stroke="#7a939a"/>';
  function bar(x, baseline, height, color, width) {
    if (Math.abs(height) < .001)
      return '<circle cx="'+x+'" cy="'+baseline+'" r="3" fill="'+color+'"/>';
    return '<rect x="'+(x-width/2)+'" y="'+(baseline-Math.max(0,height))+'" width="'+width+
      '" height="'+Math.abs(height)+'" rx="2" fill="'+color+'"/>';
  }
  function tick(x, y, text) {
    return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#234658">'+text+'</text>';
  }
  const lap = el('lap-count');
  let prime = 5;
  function compare() {
    const k = +lap.value, p = prime;
    const left = traces(p, 1), right = traces(p, -1);
    const scale = 34/Math.max(...left.slice(1,k+1).map(Math.abs), ...right.slice(1,k+1).map(Math.abs), 1);
    select('place',p);
    el('local-data').textContent = say('First trace','第一圈的迹')+' = ('+p+' + 1 − '+count(p)+') / √'+p+' ≈ '+fmt(left[1]);
    el('lap-label').textContent = 'k = '+k;
    for (const [id, values, color] of [['true',left,'#087267'], ['test',right,'#a74213']]) {
      el(id+'-trace').textContent = fmt(values[k]);
      let svg = axis(2,40,198);
      for (let i=1;i<=4;i++) {
        const x = 25+50*(i-1);
        if (i<=k) svg+=bar(x,40,scale*values[i],color,23);
        svg+=tick(x,92,i);
      }
      el(id+'-bars').innerHTML = svg;
    }
    const msg = k === 1 ? say('A test of the first trace accepts both. Move to lap 2.',
      '只检验第一圈的迹，两边都通过。拖到第二圈试试。') :
      say('Lap 2 already distinguishes the matrices. ', '第二圈已经能区分两个矩阵。') +
      (k === 2 ? '' : Math.abs(left[k]-right[k]) < 1e-8 ? say('This lap happens to agree again.', '这一圈的迹碰巧又相等。') :
        say('The traces on this lap differ too.', '当前两边的迹不同。'));
    el('lap-caption').textContent = say('Trace at time ', '图中数值为时刻 ')+'log '+p**k+
      say('. ', ' 的迹。')+msg;
  }
  buttons('place').forEach(b => b.addEventListener('click', () => {prime=+b.dataset.place;compare();}));
  lap.addEventListener('input',compare);

  // The bump has compact support within positive time for the whole slider range.
  const pulses = [[3,1],[5,1],[3,2],[13,1],[5,2],[3,3]].map(([p,k]) => ({
    n:p**k, x:k*Math.log(p), value:Math.log(p)*traces(p,1)[k]/Math.sqrt(p**k)
  }));
  const slider = el('window-x');
  const bump = r => Math.abs(r) < 1 ? Math.exp(-r*r/(1-r*r)) : 0;
  const toX = x => 10+340*(x-.82)/2.77;
  function filter() {
    const target = pulses.find(a => Math.round(1000*a.x) === +slider.value);
    const center = target ? target.x : +slider.value/1000;
    const h = x => bump((x-center)/.48);
    select('power',target?.n);
    const readout = target ? 'log '+target.n : fmt(center);
    slider.setAttribute('aria-valuetext',readout);
    el('center-value').textContent=readout;
    const curve = Array.from({length:161},(_,i)=>{
      const x=center+.48*(i/80-1);
      return (i?'L':'M')+toX(x).toFixed(2)+' '+(132-121*h(x)).toFixed(2);
    }).join(' ');
    let svg='<path d="'+curve+'" fill="#d6eee8" stroke="#5a9a91" stroke-width="1.5"/>'+axis(6,72,354);
    let total=0;
    const terms=[];
    for (const a of pulses) {
      const weight=h(a.x), value=a.value*weight;
      total+=value;
      const x=toX(a.x);
      svg+=bar(x,72,47*a.value,weight>0 ? (a.value<0?'#af4518':'#00635e') : '#859da5',7);
      svg+=tick(x+(a.n===25?-8:a.n===27?8:0),154,a.n);
      if (weight>0) terms.push('N = '+a.n+' → '+fmt(value));
    }
    el('pulse-chart').innerHTML=svg;
    el('filtered').textContent=fmt(total);
    el('pulse-note').textContent=say('Contributions after filtering. ', '加权后的各项为 ')+terms.join(' · ');
  }
  buttons('power').forEach(b => b.addEventListener('click', () => {
    slider.value=Math.round(1000*Math.log(+b.dataset.power)); filter();
  }));
  slider.addEventListener('input',filter);
  function render(){compare();filter();}
  window.addEventListener('guide:language',render);
  window.addEventListener('pageshow',render);
  render();
})();
