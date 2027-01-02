// A common logarithmic clock. The feature changes only on completed returns.
(() => {
  'use strict';
  const lab = document.getElementById('prime-orbits');
  const el = id => document.getElementById(id);
  const slider = el('orbit-time'), play = el('orbit-play');
  const stops = [...lab.querySelectorAll('[data-lag]')];
  const say = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const show = (node, text) => {
    if (node.textContent !== text) node.textContent = text;
  };
  const fmt = x => String(+x.toFixed(3)).replace('-', '−');
  const end = Math.log(32), tau = 2 * Math.PI;
  const powers = [];
  const orbits = [
    {p: 2, angle: Math.PI/2, denominator: '1 + u²'},
    {p: 3, angle: Math.PI/3, denominator: '1 − u + u²'},
    {p: 5, angle: Math.acos(-1/Math.sqrt(5)), denominator: '1 + (2/√5)u + u²'}
  ];
  let time = Math.log(4), selected = orbits[0], playing = false;
  let frame = 0, previous = 0, hold = 0, lastState;
  for (const o of orbits) {
    const {p} = o;
    o.period = Math.log(p);
    o.button = lab.querySelector('[data-orbit="'+p+'"]');
    o.count = o.button.querySelector('.lap-count');
    const track = lab.querySelector('[data-track="'+p+'"]');
    for (let n = p, k = 1; n <= 32; n *= p, k++) {
      const mark = document.createElement('span');
      mark.style.left = (100 * Math.log(n) / end) + '%';
      mark.textContent = n;
      track.append(mark);
      powers.push({n, k, o, x: Math.log(n), mark});
    }
    const r = 47 * o.period / Math.log(5);
    const top = 58 - r;
    const svg = o.button.querySelector('svg');
    svg.innerHTML =
      '<circle cx="60" cy="58" r="'+r+'" fill="none" stroke="currentColor" stroke-width="3" opacity=".21"/>' +
      '<circle cx="60" cy="58" r="'+r+'" fill="none" stroke="currentColor" stroke-width="3.5" transform="rotate(-90 60 58)" pathLength="1" stroke-dasharray="1" class="sweep"/>' +
      '<path d="M60 '+(top-7)+'v14" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M'+(60+r-5)+' 56l5 6 5-6" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<g class="runner"><circle cx="60" cy="'+top+'" r="10" fill="currentColor" opacity=".18"/>' +
      '<circle cx="60" cy="'+top+'" r="6" fill="currentColor" stroke="white" stroke-width="2"/></g>';
    o.sweep = svg.querySelector('.sweep');
    o.runner = svg.querySelector('.runner');
    o.button.addEventListener('click', () => { selected = o; draw(); });
  }
  powers.sort((a,b) => a.x - b.x);
  const snaps = [...powers, {n: 6, x: Math.log(6)}];
  function describe(hit) {
    const {p, angle, k, denominator} = selected;
    const sub = {2:'₂',3:'₃',5:'₅'}[p];
    let note;
    if (hit?.o) {
      note = say('Prime '+hit.o.p+' completes lap '+hit.k+'.', '素数 '+hit.o.p+' 第 '+hit.k+' 次返回。');
    } else if (hit) {
      note = say('No return. 6 is not a power of a single prime.', '没有返回。6 不是单个素数的幂。');
    } else if (!time) {
      note = say('All three start at the top.', '三个圆点都从顶端出发。');
    } else {
      const next = powers.find(a => a.x > time);
      note = say('Next return at log ', '下一次返回在 log ')+next.n+say(' for ','，对应素数 ')+next.o.p+say('.','。');
    }
    show(el('clock-reading'), hit ? 'log '+hit.n+' ≈ '+fmt(time)+'. '+note : note);
    for (const b of stops) b.setAttribute('aria-pressed', String(+b.dataset.lag === hit?.n));
    for (const a of powers) {
      a.mark.classList.toggle('passed', a.x <= time);
      a.mark.classList.toggle('now', a === hit);
    }
    for (const o of orbits) {
      o.button.setAttribute('aria-pressed', String(o === selected));
      show(o.count, say(o.k+(o.k === 1 ? ' lap' : ' laps'), '已走 '+o.k+' 圈'));
    }
    const theta = k * angle, c = Math.cos(theta), s = Math.sin(theta);
    const stage = lab.querySelector('.feature-return');
    stage.dataset.prime = p;
    show(el('orbit-model'), 'p = '+p+' · k = '+k);
    el('feature-arrow').setAttribute('transform', 'rotate('+(-theta*360/tau)+')');
    // The short arc marks the most recent step, not a continuous evolution between laps.
    const before = theta - angle;
    el('feature-path').setAttribute('d', k ?
      'M'+(37*Math.cos(before))+' '+(-37*Math.sin(before))+' A37 37 0 0 0 '+(37*c)+' '+(-37*s) : '');
    show(el('feature-rule'), say('Per lap ', '每圈旋转 ')+fmt(angle*360/tau)+'°');
    const rounded = (p === 5 && k > 0) || (p === 3 && k%3 !== 0);
    show(el('feature-state'), 'h'+'₀₁₂₃₄₅'[k] + (rounded ? ' ≈ ' : ' = ') +
      '('+fmt(c)+', '+fmt(s)+')');
    const tr = p === 5 && k === 1 ? ' ≈ ' : ' = ';
    show(el('orbit-trace'), k ? 'tr(A'+sub+' ¹²³⁴⁵'[k]+')'+tr+fmt(2*c)
      : say('Waiting for the first return', '还没有第一次返回'));
    show(el('orbit-factor'), '1/L'+sub+'(s) = '+denominator);
    show(el('feature-note'), !k ?
      say('The arrow stays at (1, 0) until the first full lap.', '第一次走完一圈之前，箭头一直指向 (1, 0)。') :
      say('Last update at log '+p**k+'. Return weight ',
          '最近一次更新在 log '+p**k+'，该次返回的权重为 ')+
      'log '+p+' × tr(A'+sub+' ¹²³⁴⁵'[k]+') ≈ '+fmt(2*c*selected.period)+say('. ', '。')+
      say('Here u = ', '这里 u = ')+p+'⁻ˢ.');
  }
  function draw() {
    const hit = snaps.find(a => a.x === time);
    const frac = time / end;
    slider.value = Math.round(frac * slider.max);
    slider.setAttribute('aria-valuetext', hit ? 'log '+hit.n : fmt(time));
    el('time-mark').style.left = (100*frac)+'%';
    show(el('orbit-now'), 'x ≈ '+time.toFixed(3));
    for (const o of orbits) {
      const laps = time / o.period;
      o.k = Math.floor(laps + 1e-10);
      const part = Math.max(0, laps - o.k);
      o.runner.setAttribute('transform', 'rotate('+(360*part)+' 60 58)');
      o.sweep.setAttribute('stroke-dashoffset', o.k && !part ? 0 : 1-part);
    }
    const state = [hit?.n, selected.p, ...orbits.map(o => o.k), time === 0].join('/');
    if (state !== lastState) { describe(hit); lastState = state; }
  }
  function labelPlay() {
    show(play.firstElementChild, playing ? 'Ⅱ' : '▶');
    show(el('play-label'), playing ? say('Pause','暂停') : say('Play loop','循环播放'));
  }
  function tick(now) {
    const dt = previous ? Math.min(now-previous, 80) : 0;
    previous = now;
    if (hold > 0) hold -= dt;
    else if (time >= end) { time = 0; hold = 600; }
    else {
      const next = powers.find(a => a.x > time);
      time = Math.min(next.x, time + dt / 4000);
      if (time === next.x) hold = 700;
    }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function pause() {
    playing = false;
    cancelAnimationFrame(frame);
    labelPlay();
  }
  play.addEventListener('click', () => {
    if (playing) return pause();
    playing = true;
    previous = 0;
    if (time >= end) time = 0;
    hold = 300;
    labelPlay();
    frame = requestAnimationFrame(tick);
  });
  function seek(x) {
    pause();
    time = Math.max(0, Math.min(end, x));
    const near = snaps.find(a => Math.abs(time - a.x) < .026);
    if (near) time = near.x;
    draw();
  }
  for (const b of stops) b.addEventListener('click', () => {
    const n = +b.dataset.lag;
    const hit = powers.find(a => a.n === n);
    if (hit) selected = hit.o;
    seek(Math.log(n));
  });
  slider.addEventListener('input', () => seek(end * slider.value / slider.max));
  slider.addEventListener('pointerdown', pause);
  slider.addEventListener('keydown', e => {
    const steps = {ArrowLeft:-.05, ArrowDown:-.05, ArrowRight:.05, ArrowUp:.05};
    if (steps[e.key]) { e.preventDefault(); seek(time + steps[e.key]); }
  });
  const chart = el('orbit-timeline');
  function move(e) {
    const rect = chart.getBoundingClientRect();
    seek(end * (e.clientX - rect.left) / rect.width);
  }
  chart.addEventListener('pointerdown', e => {chart.setPointerCapture(e.pointerId); move(e);});
  chart.addEventListener('pointermove', e => {if (chart.hasPointerCapture(e.pointerId)) move(e);});
  document.addEventListener('visibilitychange', () => { previous = 0; });
  window.addEventListener('guide:language', () => {lastState = null; labelPlay(); draw();});
  labelPlay();
  draw();
})();
