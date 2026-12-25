'use strict';
(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const blue = '#11607b', rust = '#a54120', ink = '#183950', grid = '#d8e1df';
  const t = (x,y,s,cls='',anchor='middle') =>
    '<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+s+'</text>';
  const path = (d,stroke,width=1.5,fill='none',extras='') =>
    '<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" fill="'+fill+'" '+extras+'/>';
  const dot = (x,y,r,fill,stroke='white',sw=2) =>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const seg = (x,y,a,b,c=grid,w=1,dash='') =>
    path('M'+x+' '+y+'L'+a+' '+b,c,w,'none',dash?'stroke-dasharray="'+dash+'"':'');
  const put = (id,s) => { $('#'+id).textContent = s; };
  const fmt = (n) => n.toFixed(2);
  const text = (s) => String(Number(s.toFixed(2)));

  // Section 9. With c = 1/2, the three optimal codes at equal task weights
  // are a constant, agreement, and the number of bright lights.
  const save = (size) => {
    const groups = [[0,0,0,0],[1,0,0,1],[2,1,1,0]][size-1];
    const mid = size === 1 ? [121] : size === 2 ? [164,78] : [190,121,52];
    const values = [[1,1],[1,0],[0,1],[0,0]];
    const truth = size === 1 ? ['50%'] : size === 2 ? ['No','Yes'] : ['Yes','No','Yes'];
    const risks = [[1,1],[.2,.5],[.05,.05]][size-1];
    const names = [
      'One value fits every scene. The picture is always gray, and the chance of agreement is always one half. Neither reader gains from a separate code.',
      'Two values store whether the lights match. The answer is perfect, but both bright and both dim get the same code. Their average picture is gray.',
      'Three values store the number of bright lights. Both readers reach their separate optima. The picture still loses the difference between the lights.'
    ];
    const tone = (value) => value === .5 ? '#b9c1c4' : value ? '#ffc06a' : '#253f53';
    let s = t(70,20,'Lights') + t(252,20,'Saved value') + t(416,20,'Picture') + t(529,20,'Match?');
    values.forEach((pair,i)=>{
      const y = 52 + i*46, dest = groups[i];
      const hue = size>1 && dest !== 1 ? '#c26843' : blue;
      s+=path('M109 '+y+'C170 '+y+' 166 '+mid[dest]+' 232 '+mid[dest],hue,2.3,'none','opacity=".72"');
      pair.forEach((v,j)=>{
        s+=dot(53+34*j,y,13,tone(v),v?'#e4a854':'#253f53',1);
        if(v) s+=dot(49+34*j,y-4,4,'#ffdf9f','none');
      });
    });
    mid.forEach((y,i)=>{
      const hue = size>1 && i!==1 ? rust : blue;
      s+=dot(252,y,19,hue,'none')+t(252,y+6.5,String(i),'code');
      s+=seg(274,y,373,y,'#a7b5bb',1.7)+path('M367 '+(y-5)+'l6 5-6 5','#8a9ba2',1.7);
      const pix = size === 3 ? i/2 : .5;
      [0,1].forEach(j=>{
        s+='<rect x="'+(389+28*j)+'" y="'+(y-13)+'" width="26" height="26" rx="4" fill="'+tone(pix)+'"/>';
      });
      s+=t(529,y+5,truth[i],'large-tag');
    });
    $('#camera-svg').innerHTML = s;
    $('#camera-svg').setAttribute('aria-label', names[size-1]);
    ['priv','joint','gap'].forEach((id,i)=>put(id,fmt(i===2 ? risks[1]-risks[0] : risks[i])));
    put('camera-caption',names[size-1]);
    $$('[data-s]').forEach(b=>b.setAttribute('aria-pressed', String(Number(b.dataset.s)===size)));
  };
  $$('[data-s]').forEach(b=>b.addEventListener('click',()=>save(+b.dataset.s)));
  save(2);

  const h = .75 * Math.log2(3) - .5, tie = h/(h+.6);
  const losses = w => [.4*w, Math.min(w, .4*w + (1-w)*h)];
  function weight(w) {
    const x = a=>45+498*a, y = b=>207-b*286;
    const [individual,joint] = losses(w), gap = joint-individual;
    let s = '';
    [0,.2,.4,.6].forEach(v=>{s+=seg(x(0),y(v),x(1),y(v))+t(33,y(v)+5,text(v),'','end');});
    [0,.25,.5,.75,1].forEach(v=>{s+=t(x(v),235,text(v*100)+'%');});
    s+=path('M45 207L'+x(tie)+' '+y(tie)+'L543 '+y(.4)+'Z','none',0,'#fae9dd');
    s+=seg(45,207,x(tie),y(tie),rust,3)+seg(x(tie),y(tie),543,y(.4),rust,3);
    s+=seg(45,207,543,y(.4),blue,3);
    s+=t(x(.74),y(.65),'Shared','large-tag rust')+t(x(.68),y(.15),'Separate','large-tag blue');
    s+=seg(x(w),20,x(w),207,'#899ba3',1,'4 4')+seg(x(w),y(joint),x(w),y(individual),ink,2.5);
    s+=dot(x(w),y(individual),6,blue)+dot(x(w),y(joint),6,rust);
    $('#weight-svg').innerHTML = s;
    const chosen = Math.abs(w-tie)<1e-8 ? 'The two best codes tie.' : w<tie ? 'Save whether the lights match.' : 'Single out the brightest or the dimmest scene.';
    put('weight-val',(w*100).toFixed(1)+'%');
    put('weight-caption',chosen+' Shared loss '+joint.toFixed(3)+', separate loss '+individual.toFixed(3)+'. The sharing cost is '+gap.toFixed(3)+'.');
  }
  $('#weight').addEventListener('input',e=>weight(+e.target.value));
  $('#tie').addEventListener('click',()=>{ $('#weight').value=tie; weight(tie); });
  weight(+$('#weight').value);

  const permutations = a => a.length ? a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(tail=>[x,...tail])) : [[]];
  const layouts = permutations([0,1,2,3]);
  // Flatten a layout into M_(i,l),(j,k). From a strictly positive vector
  // the power method has a nonzero component in a top eigenspace of M M^T.
  function error(order,transpose) {
    const entries = order.map((id,cell)=>{
      let i = id%2, j = Math.floor(id/2);
      if(transpose) [i,j] = [j,i];
      return [2*i + cell%2, 2*j + Math.floor(cell/2)];
    });
    let v=[.5,.5,.5,.5], energy;
    for(let it=0;it<20;it++) {
      const u=[0,0,0,0], next=[0,0,0,0];
      entries.forEach(([a,b])=>u[b]+=v[a]);
      entries.forEach(([a,b])=>next[a]+=u[b]);
      const norm = Math.hypot(...next);
      energy = next.reduce((s,t,i)=>s+t*v[i],0);
      v = next.map(t=>t/norm);
    }
    return 1-energy/4;
  }
  const cases = layouts.map(order=>[error(order,false),error(order,true)]);
  let current=0, selected=null;
  function show() {
    const order=layouts[current], [a,b]=cases[current];
    ['a','b'].forEach((side,n)=>{
      const grid = $('#table-'+side);
      order.forEach((id,i)=>{
        const x=(n?Math.floor(id/2):id%2)+1, y=(n?id%2:Math.floor(id/2))+1;
        const btn=grid.children[i];
        btn.innerHTML='<span>x<sub>'+x+'</sub></span><span>y<sub>'+y+'</sub></span>';
        btn.setAttribute('aria-pressed',String(i===selected));
        btn.setAttribute('aria-label',(n?'Transpose':'Table')+', row '+(1+Math.floor(i/2))+', column '+(1+i%2)+', x '+x+' times y '+y);
      });
      put('loss-'+side,fmt(cases[current][n]));
    });
    put('order','Layout '+(current+1)+' of '+layouts.length);
    const mean=(a+b)/2;
    const tip = selected!==null ? 'Choose a second position to make the swap, or tap the first to cancel.' :
      mean<.5 ? 'One reader gets an exact fit. This is one of the eight best layouts.' :
      'Neither reader gets an exact fit. See if you can put one x index in each column.';
    put('puzzle-caption','Mean loss '+mean.toFixed(3)+'. '+tip);
  }
  function move(to) {
    current=(to+layouts.length)%layouts.length; selected=null; show();
  }
  $$('.grid2').forEach(g=>{
    for(let i=0;i<4;i++){
      const btn=document.createElement('button');
      btn.type='button';
      btn.addEventListener('click',()=>{
        if(selected===null){selected=i;show();return;}
        const order=layouts[current].slice();
        [order[selected],order[i]]=[order[i],order[selected]];
        move(layouts.findIndex(x=>x.every((v,n)=>order[n]===v)));
      });
      g.appendChild(btn);
    }
  });
  $('#back').onclick=()=>move(current-1);
  $('#next').onclick=()=>move(current+1);
  $('#restore').onclick=()=>move(0);
  show();

  const alpha=$('#alpha'),omega=$('#omega');
  function frontier() {
    const a=+alpha.value,w=+omega.value, q=Math.max(0,a-1)**2 + w*w;
    const x=z=>55+230*z, y=z=>282-211*z;
    const arc='M55 '+y(1)+'H285 A230 211 0 0 1 515 282';
    let s='<rect x="55" y="'+y(1.2)+'" width="483" height="'+(211*1.2)+'" fill="#e5f2ef"/>';
    s+=path(arc+'H55Z','none',0,'#fbebdf');
    [0,.2,.4,.6,.8,1,1.2].forEach(v=>{s+=seg(55,y(v),538,y(v),'#ced9d7',.75)+t(42,y(v)+5,text(v),'','end');});
    [0,.5,1,1.5,2].forEach(v=>{s+=seg(x(v),y(0),x(v),y(1.2),'#ced9d7',.75)+t(x(v),308,text(v));});
    s+=t(14,18,'ω','large-tag')+t(550,308,'α','large-tag');
    s+=path(arc,ink,2.7);
    s+=t(198,172,'Loss → ½','large-tag rust')+t(450,58,'Exact fit','large-tag blue');
    s+=seg(x(a),y(w),x(a),282,ink,1.35,'4 4')+seg(55,y(w),x(a),y(w),ink,1.35,'4 4');
    const on=Math.abs(q-1)<1e-10;
    s+=dot(x(a),y(w),8.2,on?ink:q<1?rust:blue,'white',2.5);
    $('#width-svg').innerHTML=s;
    put('alpha-val',fmt(a));put('omega-val',fmt(w));
    const verdict = on ? 'On the curve. Exact recovery is possible with suitable widths at these exponents.' :
      q<1 ? 'Inside the curve. The optimal mean loss tends to ½ as the grid grows.' :
      'Outside the curve. Suitable widths can recover both tables exactly.';
    put('width-caption',fmt(Math.max(a-1,0))+'² + '+fmt(w)+'² = '+text4(q)+'. '+verdict);
  }
  function text4(v){return String(Number(v.toFixed(4)));}
  alpha.oninput=omega.oninput=frontier;
  $$('[data-exps]').forEach(btn=>btn.onclick=()=>{
    [alpha.value,omega.value]=btn.dataset.exps.split(',');
    frontier();
  });
  frontier();

  const links = $$('#outline a');
  function track() {
    const now=links.filter(a=>$(a.hash).getBoundingClientRect().top <= window.innerHeight*.3);
    const end=window.innerHeight+window.scrollY >= document.documentElement.scrollHeight-4;
    const cur = end ? links.at(-1) : now.at(-1) || links[0];
    links.forEach(a=>{
      if (a===cur) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let waiting=false;
  window.addEventListener('scroll',()=>{
    if(!waiting){waiting=true;requestAnimationFrame(()=>{track();waiting=false;});}
  },{passive:true});
  window.addEventListener('resize',track);
  window.addEventListener('load',track);
  track();
  $('#copy').onclick=async ()=>{
    const bib=$('#bib');
    try{await navigator.clipboard.writeText(bib.textContent);put('copy','Copied');}
    catch {
      const range = document.createRange();
      range.selectNodeContents(bib);
      const sel=window.getSelection();
      sel.removeAllRanges();sel.addRange(range);
      put('copy','Text selected · copy to clipboard');
    }
    setTimeout(()=>put('copy','Copy BibTeX'),2500);
  };
})();
