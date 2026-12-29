(() => {
  'use strict';
  const id = x => document.getElementById(x);
  const number = x => x < 0 ? '−' + Math.abs(x) : String(x);
  const attr = (key, props) => {
    const el = id(key);
    Object.entries(props).forEach(([name,value]) => el.setAttribute(name,value));
  };

  // Divide P by c_w and use the cost of one nonnegative direction as the unit.
  // At total squared budget B, the spectra fill 0 ≤ y ≤ x, x + ρy ≤ B.
  const choices = [...document.querySelectorAll('[data-ratio]')];
  const slider = id('cross');
  function showRegion() {
    const rho = +choices.find(b => b.getAttribute('aria-pressed') === 'true').dataset.ratio;
    const r = +slider.value / 100;
    const a = 1+r, b = 1-r, budget = a+rho*b, end = 1+rho;
    const px = x => 29+306*x/end, py = y => 134-108*y;
    const path = k => 'M29 134L'+px(k/end)+' '+py(k/end)+'L'+px(k)+' 134Z';
    attr('mix-outer',{d:path(end)});
    attr('mix-inner',{d:path(budget)});
    attr('mix-diagonal',{d:'M'+px(1)+' 26L'+px(2)+' 134'});
    attr('mix-lines',{d:'M'+px(1)+' 26V134'});
    attr('mix-dot',{cx:px(a),cy:py(b)});
    attr('mix-all',{cx:px(1)});
    attr('mix-axes',{cx:px(2)});
    attr('mix-all-tag',{x:px(1)});
    attr('mix-unit',{x:px(1)});
    attr('mix-axes-tag',{x:rho===1 ? px(2)-16 : px(2),y:151,'text-anchor':rho===1?'end':'middle'});
    id('mix-edge').textContent = end;
    id('ratio-read').textContent = 'ρ = '+rho;
    id('cross-number').textContent = r.toFixed(2);
    id('mix-worst').textContent = r ? '−'+r.toFixed(2) : '0.00';
    slider.setAttribute('aria-valuetext',r.toFixed(2)+', least signed value '+(-r).toFixed(2)+', cost '+Math.sqrt(budget).toFixed(2)+' times the cost for one direction');
    slider.style.setProperty('--progress', slider.value+'%');
    id('mix-cost').textContent = Math.sqrt(budget).toFixed(2)+'×';
    id('mix-help').textContent = (rho===1 ?
      'For a shrinking window in the theorem, ρ tends to 1.' :
      'Full windows have ρ > 3. This illustration uses ρ = 4.') +
      ' ρ is the ratio of the leading two kernel eigenvalues. The darker triangle shows the selected budget.';
    id('mix-desc').textContent = 'The ratio of the two leading kernel eigenvalues is '+rho+
      '. The selected eigenvalues are '+a.toFixed(2)+' and '+b.toFixed(2)+
      '. Both coordinate tests are zero. The least signed value is '+(-r).toFixed(2)+'.';
  }
  choices.forEach(b=>b.addEventListener('click',()=>{
    choices.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
    showRegion();
  }));
  slider.addEventListener('input',showRegion);
  showRegion();

  // The displayed weights are illustrative. An odd-length step replaces an odd
  // prime by an even integer, so the endpoint subtraction is exact.
  const marks = new Map([[23,4],[29,-3],[31,2],[37,5],[41,-2]]);
  const prime = id('move-p'), length = id('move-h');
  function showWindows() {
    const p = +prime.value, H = +length.value, dx = 302/(H+1);
    const x = j => 29+dx*(j+0.5);
    let svg = '', left = 0, right = 0;
    for(let j=0;j<=H;j++){
      const v = marks.get(p+j)||0;
      if(j<H) left+=v;
      if(j>0) right+=v;
      svg+='<text x="'+x(j)+'" y="19" fill="#445673">'+(p+j)+'</text>';
      [0,1].forEach(row=>{
        if(j<row||j>=H+row)return;
        const end = !j||j===H, y = 29+row*43;
        const fill = !j?'#214bbf':j===H?'#08786c':'#eaf1fa';
        svg+='<rect x="'+(29+j*dx+1)+'" y="'+y+'" width="'+(dx-2)+'" height="37" rx="4" fill="'+fill+'"/>';
        svg+='<text x="'+x(j)+'" y="'+(y+24)+'" fill="'+(end?'#fff':v?'#183b79':'#65788c')+'">'+number(v)+'</text>';
      });
    }
    id('move-values').innerHTML=svg;
    id('move-sum').textContent = number(left)+' − '+(right<0?'('+number(right)+')':right)+' = '+number(left-right)+' = z('+p+')';
    id('move-description').textContent = 'The first window covers '+p+' through '+(p+H-1)+
      ' and sums to '+left+'. The next covers '+(p+1)+' through '+(p+H)+
      ' and sums to '+right+'. The incoming integer '+(p+H)+' has weight zero.';
  }
  prime.addEventListener('change',showWindows);
  length.addEventListener('change',showWindows);
  showWindows();

  document.querySelectorAll('#results [data-js]').forEach(el=>el.removeAttribute('data-js'));
})();
