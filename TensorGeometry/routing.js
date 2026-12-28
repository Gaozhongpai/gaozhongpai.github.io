'use strict';
(() => {
  const { $, $$, blue, rust, ink, grid, t, path, dot, seg, put, fmt, text, direct } = TGFigure;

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
        btn.setAttribute('aria-label','x'+x+'y'+y+', '+(n?'transpose':'table')+', row '+(1+Math.floor(i/2))+', column '+(1+i%2));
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
    geometry();
    const a=+alpha.value,w=+omega.value, q=Math.max(0,a-1)**2 + w*w;
    const x=z=>55+230*z, y=z=>282-211*z;
    const quarter=' A230 211 0 0 1 '+x(2)+' '+y(0);
    const arc='M55 '+y(1)+'H'+x(1)+quarter;
    let s='<rect x="55" y="'+y(1.2)+'" width="483" height="'+(211*1.2)+'" fill="#e5f2ef"/>';
    s+=path(arc+'H55Z','none',0,'#fbebdf');
    // Closing the quarter-ellipse along its chord selects α + ω ≥ 2.
    // Texture marks a change of proof inside the same half-loss region.
    s+='<defs><pattern id="geometric-proof" width="9" height="9" patternUnits="userSpaceOnUse">'+
      path('M-1 8L1 10M-1 -1L10 10M8 -1L10 1','#bb7953',1.45)+'</pattern></defs>';
    s+=path('M'+x(1)+' '+y(1)+quarter+'Z','none',0,'url(#geometric-proof)');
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
    $$('[data-exps]').forEach(btn=>{
      const [pa,pw]=btn.dataset.exps.split(',').map(Number);
      btn.setAttribute('aria-pressed',a===pa && w===pw);
    });
    const verdict = on ? 'On the curve. Exact recovery is possible with suitable widths at these exponents.' :
      q<1 ? 'Inside the curve. The optimal mean loss tends to ½ as the grid grows.' :
      'Outside the curve. Suitable widths can recover both tables exactly.';
    // Compare hundredths exactly at the edge of the rank argument.
    const simple = Math.round(a*100) + Math.round(w*100) < 200;
    const method = !on && q<1
      ? (simple?'Rank and counting suffice here.':'The loss bound uses hypothesis (G).')
      : (simple?'A full set of d products suffices.':'The general construction uses geometric Lemma V in (G).');
    put('width-verdict',fmt(Math.max(a-1,0))+'² + '+fmt(w)+'² = '+text4(q)+'. '+verdict);
    put('width-reason','α + ω = '+fmt(a+w)+(simple?' < 2. ':' ≥ 2. ')+method);
  }
  function text4(v){return String(Number(v.toFixed(4)));}
  alpha.oninput=omega.oninput=frontier;
  $$('[data-exps]').forEach(btn=>btn.onclick=()=>{
    [alpha.value,omega.value]=btn.dataset.exps.split(',');
    frontier();
  });
  frontier();

  direct($('#width-svg'),(x,y)=>{
    alpha.value=(x-55)/230;
    omega.value=(282-y)/211;
    frontier();
  });

  // Figure 4, §E.6. The same six terminals are used by both diagrams.
  // Positions and costs use a displacement of 0.10 of the unit radius.
  function drawSites(id,vertical,c,s) {
    const r=103,step=r/10;
    const nodes=vertical?[[0,-step],[0,step]]:[[-step,0],[step,0]];
    const sites=[[-r,0,'i₀, j₀'],[r,0,'k₀, l₀'],
      [-r*c,-r*s,'i₁'],[r*c,-r*s,'l₁'],[-r*c,r*s,'j₁'],[r*c,r*s,'k₁']];
    const stroke=(from,to,cls)=>'<line class="'+cls+'" x1="'+from[0]+'" y1="'+from[1]+'" x2="'+to[0]+'" y2="'+to[1]+'"/>';
    let svg='<g transform="translate(160 135)"><circle class="rim" r="'+r+'"/>';
    svg+=stroke([-r,0],[r,0],'axis')+stroke([0,0],sites[3],'axis');
    sites.forEach((site,j)=>{
      if(vertical&&j<2) {
        for(const node of nodes)svg+=stroke(site,node,'strand');
      }else{
        const target=vertical?Number(j>=4):j%2;
        svg+=stroke(site,nodes[target],j<2?'strand double':'strand');
      }
    });
    svg+=stroke(...nodes,'bridge');
    if (s>.12) {
      svg+='<path d="M37 0 A37 37 0 0 0 '+(37*c)+' '+(-37*s)+'" class="angle-arc"/>';
    }
    for (const [x,y] of nodes) svg+=dot(x,y,5.6,'#ffbf70','#102c3e',1.8);
    sites.forEach(([x,y,label],j)=>{
      svg+=dot(x,y,5.5,'#75e3ef','#102c3e',1.8);
      const dx=j<2?Math.sign(x)*30:Math.sign(x)*11,dy=j<2?5:Math.sign(y)*17+5;
      svg+=t(x+dx,y+dy,label,'digit');
    });
    $('#'+id).innerHTML=svg+'</g>';
  }
  function angleWindow(a,w) {
    const left=Math.asin(Math.min(1,w))*180/Math.PI;
    const right=Math.acos(Math.min(1,Math.max(0,a-1)))*180/Math.PI;
    return {left,right,possible:Math.max(a-1,0)**2+w*w<1-1e-10};
  }
  function geometry() {
    const a=+alpha.value,w=+omega.value,theta=+$('#angle').value;
    const c=Math.cos(theta*Math.PI/180),s=Math.sin(theta*Math.PI/180);
    const da=a-1-c, db=w-s;
    const lowers=x=>x < -1e-10;
    const describe=(id,x)=>{
      const label=Math.abs(x)<1e-10?'Flat':lowers(x)?'Falls':'Rises';
      const v=Math.abs(x)<.0005?Math.abs(x).toPrecision(2):Math.abs(x).toFixed(3);
      $('#'+id).dataset.lower=String(lowers(x));
      put(id,label+'  '+(label==='Flat'?'0':(lowers(x)?'−':'+')+v));
    };
    drawSites('pattern-route',false,c,s);
    drawSites('product-route',true,c,s);
    describe('pattern-change',da);describe('product-change',db);
    put('angle-value',text4(theta)+'°');
    $('#pattern-width').value=a;$('#product-width').value=w;
    put('pattern-value',fmt(a));put('product-value',fmt(w));
    const {left,right,possible}=angleWindow(a,w);
    const ok=lowers(da)&&lowers(db);
    const radius=Math.max(0,a-1)**2+w*w;
    const edge=Math.abs(radius-1)<1e-10;
    $('#angle-fit').disabled=!possible;
    $('#angle-result').dataset.lower=String(ok);
    put('angle-status',ok?'Both costs fall at the same angle.':!possible?
      'No angle lowers both costs.':lowers(da)?'Increase the angle to help the product route.':'Decrease the angle to help the pattern route.');
    const range=possible?'Both fall for angles strictly between '+Number(left.toFixed(3))+'° and '+Number(right.toFixed(3))+'° (endpoints rounded).':
      edge?'The two widths sit on the boundary.':'The two widths lie outside the curve.';
    put('angle-note',range+' The width test gives '+text4(radius)+(edge?' = 1.':possible?' < 1.':' > 1.'));
    // Eq. (25) for L0 = L1 = 1000, x = y = 0.10, log2 d = 2000.
    const ca=4000*(.9+Math.sqrt(1.01-.2*c))+400*a;
    const cb=4000*(Math.sqrt(1.01)+Math.sqrt(1.01-.2*s))+400*w;
    const sigma=Math.min(6,4*Math.sqrt(2-2*c)+2*c);
    const bound=Math.max(ca,cb)+sigma;
    const saving=8000-bound;
    put('pattern-cost',fmt(ca));put('product-cost',fmt(cb));put('join-cost',fmt(sigma));
    put('combined-cost',fmt(bound));put('route-saving',Math.abs(saving)<.005?saving.toPrecision(2):fmt(saving));
    // Round up when displaying a number on the right of a proved inequality.
    put('terminal-bound','× '+fmt(Math.ceil(100*bound)/100));
    put('step-note',saving>0?'The bound beats the central placement even after paying for the sum.':
      ok?'The initial slopes are negative, but this finite step and the cost of combining the routes use up the saving.':
      'This placement gives no saving over the center. The comparison is an upper bound on wire cost.');
  }
  $('#angle').oninput=geometry;
  $('#pattern-width').oninput=e=>{alpha.value=e.target.value;frontier();};
  $('#product-width').oninput=e=>{omega.value=e.target.value;frontier();};
  $('#angle-left').onclick=()=>{$('#angle').value=30;geometry();};
  $('#angle-right').onclick=()=>{$('#angle').value=75;geometry();};
  $('#angle-fit').onclick=()=>{
    const {left,right}=angleWindow(+alpha.value,+omega.value);
    $('#angle').value=(left+right)/2;geometry();
  };
  $('#geo-reset').onclick=()=>{alpha.value=1.5;omega.value=.7;$('#angle').value=55;frontier();};
  $('#geo-edge').onclick=()=>{alpha.value=1.6;omega.value=.8;$('#angle').value=Math.atan2(.8,.6)*180/Math.PI;frontier();};
  for(const id of ['#pattern-route','#product-route']) {
    direct($(id),(x,y)=>{
      if(Math.hypot(x-160,y-135)<20)return;
      $('#angle').value=Math.atan2(Math.abs(y-135),Math.abs(x-160))*180/Math.PI;
      geometry();
    });
  }
})();
