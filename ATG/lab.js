(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const beta = $('#beta');
  const powerButtons = all('button[data-power]');
  const fixed = n => n.toFixed(2);
  let power = 2;

  // The lattice example and the asymptotic statement share a weight, not a data set.
  for(const grid of all('.cells')){
    for(let n=0;n<49;n++)grid.append(document.createElement('span'));
  }
  function update(){
    const b=Number(beta.value)/100;
    const squared=power===2;
    const exponent=squared ? 2*b-1 : 0;
    const other=squared ? 0 : 2*b-1;
    const y=170-exponent*160;
    const weights=['Equal','Squared'];
    powerButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.power)===power)));
    $('#leftweight').textContent=String(7**power);
    $('#kernel-choice').textContent=squared ?
      'On an even cofactor such as 2, the square gives 4.' :
      'On an even cofactor such as 2, the parity rule gives 0.';
    $('.lab-board').classList.toggle('equal',!squared);
    $('#beta-value').value=fixed(b);
    beta.setAttribute('aria-valuetext',fixed(b)+(b===.5?' on the critical line':'')+', exponent '+fixed(exponent));
    beta.style.setProperty('--progress',(b-.5)*200+'%');
    $('#chosen').setAttribute('y2',y);
    $('#other').setAttribute('y2',170-other*160);
    $('#area-fill').setAttribute('d','M0 170L500 '+y+'V170Z');
    $('.plot').style.setProperty('--endpoint',y/180*100+'%');
    $('#slope').textContent=fixed(exponent);
    $('#active-key').textContent=weights[+squared];
    $('#other-key').textContent=weights[+!squared];
    $('#explain').textContent=b===.5 ? 'On the critical line, both exponents are zero.' :
      squared ? 'With squared cofactors, the exponent tracks β. 2β − 1 = '+fixed(exponent)+'.' :
      'Equal weights hide the difference. The exponent stays zero for every β.';
  }
  for(const btn of powerButtons)btn.addEventListener('click',()=>{
    power=Number(btn.dataset.power);
    update();
  });
  beta.addEventListener('input',update);
  // Dragging the endpoint offers the same operation as the keyboard-accessible slider.
  const handle=$('.end-dot');
  handle.addEventListener('pointerdown',e=>{
    if(power===2 && e.button===0)handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove',e=>{
    if(!handle.hasPointerCapture(e.pointerId) || power!==2)return;
    const rect=$('.plot').getBoundingClientRect();
    const y=(e.clientY-rect.top)*180/rect.height;
    beta.value=Math.round(50+50*(170-y)/160);
    update();
  });
  $('#lab-reset').addEventListener('click',()=>{beta.value=75;power=2;update()});
  $('#half').addEventListener('click',()=>{beta.value=50;update()});
  update();
  all('#framework [data-js]').forEach(el=>el.removeAttribute('data-js'));

  // All split primes in (64,128]. Each generator has norm p in Q(√2).
  const root=Math.SQRT2, tau=Math.PI/Math.log(1+root);
  const primes=[[11,5],[9,2],[9,1],[11,4],[13,6],[11,3],[11,2],[15,7]].map(([a,b])=>{
    const p=a*a-2*b*b;
    const angle=tau*Math.log((a+b*root)/(a-b*root));
    return {p,a,b,trace:2*Math.cos(angle)};
  });
  const chart=$('.cascade');
  const level=x=>(2.15-x)/7.9*100;
  for(const tick of [2,0,-2,-4]){
    const rule=document.createElement('span');
    rule.className='rule'+(tick?'':' zero');
    rule.textContent=String(tick).replace('-','−');
    rule.style.top=level(tick)+'%';
    rule.setAttribute('aria-hidden','true');
    chart.append(rule);
  }
  const signed=x=>(x<0?'−':x>0?'+':'')+fixed(Math.abs(x));
  const bars=primes.map(({p,trace},index)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='trace '+(trace<0?'minus':'plus');
    btn.innerHTML='<span class="step"></span><span class="join"></span><span class="p-label">'+p+'</span>';
    btn.addEventListener('click',()=>{active=index;inspect()});
    chart.append(btn);
    return btn;
  });
  let active=0, keep='all';
  function inspect(){
    bars.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===active)));
    const {p,a,b,trace}=primes[active];
    $('.prime-read').textContent=p+' = '+a+'² − 2·'+b+'²     λ('+p+') = '+signed(trace)+
      (keep==='negative'&&trace>0?'  (omitted)':'');
  }
  function waterfall(){
    let total=0;
    for(const [i,{trace,p}] of primes.entries()){
      const prev=total, skip=keep==='negative' && trace>0;
      if(!skip)total+=trace;
      const bar=bars[i];
      bar.style.setProperty('--step-top',level(Math.max(prev,total))+'%');
      bar.style.setProperty('--step-height',Math.abs(level(prev)-level(total))+'%');
      bar.style.setProperty('--join',level(total)+'%');
      bar.classList.toggle('omitted',skip);
      bar.setAttribute('aria-label','Prime '+p+', coefficient '+signed(trace)+(skip?', omitted':'')+', running sum '+signed(total));
    }
    $('#total').textContent=signed(total);
    $('#neg-label').textContent=keep==='all'?'Negative part':'Sum of negative parts';
    $('#negative').textContent=fixed(Math.max(0,-total));
    all('[data-keep]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.keep===keep)));
    inspect();
  }
  for(const b of all('[data-keep]'))b.addEventListener('click',()=>{
    keep=b.dataset.keep;
    waterfall();
  });
  waterfall();
  document.documentElement.classList.add('lab-ready');
  $('#signs').removeAttribute('data-js');
})();
