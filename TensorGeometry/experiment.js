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
  // Compare a single message with two separately optimized messages.
  // The number of possible values is a limit per message, never a sum.
  let shared=true, alphabet;
  const lights=[[1,1],[1,0],[0,1],[0,0]];
  const tone = v=>v===.5?'#b9c1c4':v===1/3?'#8296a2':v?'#ffc06a':'#253f53';
  const saved=[ [0,0,0,0], [1,0,0,1], [2,1,1,0] ];
  const heights=[ [121], [164,78], [190,121,52] ];
  // Decode by taking conditional means. For these optimal codes the pixel
  // means are affine in the message even with three different values.
  const scenes=lights.map(([a,b])=>[4*a+2*b-3,2*a+4*b-3]);
  const energy=scenes.flat().reduce((s,x)=>s+x*x,0);
  function evaluate(imageCodes,answerCodes){
    let picture=0,answer=0;
    const rows=scenes.map((pixels,j)=>{
      const image=imageCodes[j], reply=answerCodes[j];
      const images=scenes.filter((_,k)=>imageCodes[k]===image);
      const replies=lights.filter((_,k)=>answerCodes[k]===reply);
      const avg=pixels.map((_,k)=>images.reduce((s,v)=>s+v[k],0)/images.length);
      const prob=replies.filter(([a,b])=>a===b).length/replies.length;
      const correct=lights[j][0]===lights[j][1]?prob:1-prob;
      picture+=pixels.reduce((s,x,k)=>s+(x-avg[k])**2,0)/energy;
      answer-=Math.log2(correct)/lights.length;
      return {image,reply,level:50+12.5*avg[0],verdict:prob===1?'Yes':prob===0?'No':'50%'};
    });
    return {rows,picture,answer,loss:(picture+answer)/2};
  }
  let sample=0;
  const lampsFor=j=>'<span class="light-pair" aria-hidden="true">'+
    lights[j].map(v=>'<i class="'+(v?'lit':'')+'"></i>').join('')+'</span>';
  const lightNames=lights.map(row=>row.map(v=>v?'bright':'dim').join(', '));
  const inputs=lights.map((_,j)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.setAttribute('aria-label',lightNames[j]);
    btn.innerHTML=lampsFor(j);
    btn.onclick=()=>{sample=j;compareCameras();};
    $('#pair-scenes').append(btn);
    return btn;
  });
  function wire(split) {
    const line='M50 0V30',fork='M50 0C50 18 25 9 25 30 M50 0C50 18 75 9 75 30';
    return '<svg class="wire" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="'+
      (split==='fork'?fork:split==='two'?'M25 0V30 M75 0V30':line)+'"/></svg>';
  }
  function drawRoute(selector,model,common) {
    const card=$(selector);
    const row=model.rows[sample];
    const imageRule=['Fixed','Both bright?','Bright count'][alphabet-1];
    const answerRule=alphabet===1?'Fixed':'Equal?';
    const node=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
    const message=common?node(alphabet===2?answerRule:imageRule,row.image):
      node(imageRule,row.image)+node(answerRule,row.reply);
    card.querySelector('.trace').innerHTML=
      '<div class="lamp-case" role="img" aria-label="'+lightNames[sample]+'">'+lampsFor(sample)+'</div>'+
      wire(common?'one':'fork')+'<div class="sent">'+message+'</div>'+wire(common?'fork':'two')+
      '<div class="decoded"><div><span>Image</span><div class="preview-pixels" role="img" aria-label="Both pixels at '+row.level+'% brightness" style="--level:'+row.level+'%"><i></i><i></i></div></div>'+
      '<div><span>Equal?</span><b>'+row.verdict+'</b></div></div>'+
      '<div class="errors"><span>Loss '+fmt(model.picture)+'</span><span>Loss '+fmt(model.answer)+'</span></div>';
    card.querySelector('.terms').textContent='('+fmt(model.picture)+' + '+fmt(model.answer)+') / 2';
    card.querySelector('.average strong').textContent=fmt(model.loss);
  }
  function compareCameras(){
    const values=saved[alphabet-1];
    const separate=evaluate(alphabet===2?[1,0,0,0]:values,saved[Math.min(alphabet-1,1)]);
    const joint=evaluate(values,values);
    inputs.forEach((button,j)=>button.setAttribute('aria-pressed',String(sample===j)));
    drawRoute('.camera .private',separate,false);
    drawRoute('.camera .joint',joint,true);
    const gap=joint.loss-separate.loss;
    $('#difference').firstChild.nodeValue=fmt(joint.loss)+' − '+fmt(separate.loss)+' = ';
    put('gap',fmt(gap));
    put('allowance',[
      'Every message is 0. There is no way to tell scenes apart.',
      'Each message is one bit, either 0 or 1. Try moving from 2 to 3 values.',
      'Each message can now be 0, 1 or 2. That’s enough to count the bright lights.'
    ][alphabet-1]);
    put('code-meaning',[
      'The fixed 0 carries no information.',
      'For each question, 1 means yes and 0 means no.',
      'The shared message counts bright lights. A count of 1 means the two lights differ.'
    ][alphabet-1]);
    put('why-gap',[
      'Both setups guess gray and give a 50% chance of equal brightness. They do equally badly.',
      'Sharing keeps the answer perfect but raises image error from 0.40 to 1.00. The two tasks count equally, so the extra loss is 0.60 / 2 = 0.30.',
      'The count gives the best image and the right answer. With 0 or 2 bright lights the answer is yes. With 1 it’s no. Both setups still lose 0.05, so sharing adds nothing.'
    ][alphabet-1]);
  }
  function save(size) {
    alphabet=size;
    const i=size-1, mid=heights[i], groups=saved[i];
    const truth=[['50%'],['No','Yes'],['Yes','No','Yes']][i];
    const note=(shared ? [
      'One possible value conveys nothing. One reader sees gray and the other gives a 50% chance of a match.',
      'One message replaces two, each limited to two values. Bright and dim pairs now share a code. The picture turns gray, but the answer stays correct.',
      'Counting bright lights lets both readers do as well as they could separately. The picture still loses which light was on.'
    ] : [
      'Even with a message each, one possible value tells the readers nothing.',
      'One message singles out the brightest scene. The other records whether the lights match. The picture improves and the answer stays perfect.',
      'One message counts the bright lights. The other records a match. Sharing the count would work just as well.'
    ])[i];
    const lamps=shared?70:285;
    const imageCodes=(!shared && size===2)?[1,0,0,0]:groups;
    const answerCodes=shared?groups:saved[Math.min(i,1)];
    const labels=shared?truth:size===1?['50%']:['No','Yes'];
    const pixels=shared?(size===3?[0,.5,1]:size===2?[.5,.5]:[.5]):
      (size===3?[0,.5,1]:size===2?[1/3,1]:[.5]);

    let s=t(lamps,20,'Lights');
    lights.forEach((pair,j)=>{
      s+='<rect class="lamp-row" data-light-row="'+j+'" x="'+(lamps-40)+'" y="'+(31+j*46)+'" width="80" height="42" rx="21" fill="#f0f6f7" stroke="'+blue+'" stroke-width="1.8"/>';
      pair.forEach((v,k)=>{
        const x=lamps-17+34*k,y=52+j*46;
        s+=dot(x,y,13,tone(v),v?'#e4a854':'#253f53',1);
        if(v) s+=dot(x-4,y-4,4,'#ffdf9f','none');
      });
    });
    const record=(pos,dir,codes,ys)=>{
      const start=lamps+dir*38, end=pos-dir*21;
      codes.forEach((index,j)=>{
        const y=52+j*46, v=ys[index];
        s+=path('M'+start+' '+y+'C'+(start+dir*46)+' '+y+' '+(end-dir*37)+' '+v+' '+end+' '+v,
          ys.length>1 && index!==1?'#bf5d39':blue,2.3,'none','opacity=".78"');
      });
      ys.forEach((y,j)=>{
        s+=dot(pos,y,19,ys.length>1 && j!==1?rust:blue,'none')+t(pos,y+6.5,String(j),'code');
      });
    };
    const arrow=(start,end,y)=>{
      const step=end>start?-6:6;
      s+=seg(start,y,end,y,'#99adb0',1.8)+path('M'+(end+step)+' '+(y-5)+'l'+(-step)+' 5 '+step+' 5','#849ca2',1.8);
    };
    const picture=(x,y,v)=>{
      for(const delta of [-27,1]){
        s+='<rect x="'+(x+delta)+'" y="'+(y-13)+'" width="26" height="26" rx="4" fill="'+tone(v)+'"/>';
      }
    };
    if(shared) {
      s+=t(252,20,'One message')+t(416,20,'Picture')+t(529,20,'Match?');
      record(252,1,groups,mid);
      mid.forEach((y,j)=>{
        arrow(274,373,y);picture(416,y,pixels[j]);
        s+=t(529,y+5,truth[j],'large-tag');
      });
    } else {
      s+=t(44,20,'Picture')+t(146,20,'Code 1')+t(424,20,'Code 2')+t(526,20,'Match?');
      record(146,-1,imageCodes,mid);
      mid.forEach((y,j)=>{
        arrow(124,81,y);
        picture(44,y,pixels[j]);
      });
      const a=Math.min(i,1);
      record(424,1,answerCodes,heights[a]);
      heights[a].forEach((y,j)=>{
        arrow(446,487,y);
        s+=t(526,y+5,labels[j],'large-tag');
      });
    }
    $('#camera-svg').innerHTML=s;
    $('#camera-svg').setAttribute('aria-label',note);
    $('.camera').dataset.mode=shared?'shared':'separate';
    // One source of truth for the optical illustration and Figure 1.
    const rows=lights.map(([top,bottom],j)=>({
      top,bottom,image:imageCodes[j],answer:answerCodes[j],
      pixel:pixels[imageCodes[j]],verdict:labels[answerCodes[j]]
    }));
    document.dispatchEvent(new CustomEvent('tg-camera',{detail:{shared,rows}}));
    compareCameras();
    put('camera-caption',note);
    $$('[data-s]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.s)===size));
    $$('[data-mode-choice]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.modeChoice==='shared')===shared));
  }
  $$('[data-s]').forEach(b=>b.onclick=()=>save(+b.dataset.s));
  $$('[data-mode-choice]').forEach(b=>b.onclick=()=>{shared=b.dataset.modeChoice==='shared';save(alphabet);});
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

  // A field is a pair of bits. The cost is for the explicit split recipe.
  const names = ['A','B','C'], fields = 'abce', tiny = ['₁','₂'];
  const bit = id => fields[Math.floor(id/2)] + tiny[id%2];
  const wanted = task => [0, 1, 2*task+2, 2*task+3];
  let bits, picked=-1, priorRow=[];
  const slots = Array.from({length:8},(_,i)=>{
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.addEventListener('click',()=>{
      if(picked === i) picked=-1;
      else if(picked === -1 || (picked<4)===(i<4)) picked=i;
      else {
        [bits[picked],bits[i]]=[bits[i],bits[picked]];
        picked=-1;
      }
      renderBits();
    });
    $(i<4 ? '#rowbits' : '#colbits').append(btn);
    return btn;
  });
  function renderBits() {
    const row = bits.slice(0,4);
    slots.forEach((btn,i)=>{
      const id=bits[i];
      btn.classList.toggle('partner',picked!==-1 && (picked<4)!==(i<4));
      btn.textContent=bit(id);
      btn.dataset.field=fields[Math.floor(id/2)];
      btn.setAttribute('aria-pressed',picked===i);
      btn.setAttribute('aria-label',(i<4?'Row bit ':'Column bit ')+fields[Math.floor(id/2)]+' '+(id%2+1));
    });
    put('bit-hint',picked===-1 ? 'Pick two bits on opposite lines to swap them.' :
        bit(bits[picked])+' selected. Pick any outlined bit to swap.');
    const counts = names.map((_,i)=>wanted(i).filter(b=>row.includes(b)).length);
    const fits = names.filter((_,i)=>counts[i]<=1).join('');
    $$('[data-pair]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.pair===fits));
    const changed=id=>priorRow.length>0 && row.includes(id)!==priorRow.includes(id);
    const moved=(n,i)=>priorRow.length>0 && wanted(i).filter(b=>priorRow.includes(b)).length!==n;
    $('#bit-bills').innerHTML=counts.map((n,i)=>
      '<div class="bill-row"><b>'+names[i]+'</b><div class="bill-bits">'+
      wanted(i).map(id=>'<span class="'+(row.includes(id)?'cross':'placed')+(changed(id)?' updated':'')+'">'+bit(id)+'</span>').join('')+
      '</div><div class="bill-amount '+(n<=1?'fits':'over')+(moved(n,i)?' updated':'')+'"><span>'+4**n+'</span> '+(n<=1?'fits':'over')+'</div></div>').join('');
    priorRow=row;
    put('bit-counts',counts.join(' + ')+' = '+counts.reduce((a,b)=>a+b)+' crossings. The budget allows 3.');
    put('bits-caption',fits.length===2 ? 'Readers '+fits[0]+' and '+fits[1]+' fit. '+names.find(x=>!fits.includes(x))+
       ' exceeds the limit. One hatched bit needs 4 products. Two need 16.' :
       (fits.length===1?'Only '+fits+' fits. ':'No reader fits. ')+
       'Each hatched bit multiplies the cost by four. Move both a bits into the column to help all three.');
    if(fits.length<2 && !row.some(x=>x<2)) {
      put('bits-caption','Only '+fits+' fits. Give a second reader one of its private bits back in the column.');
    }
  }
  function fitPair(pair) {
    const omitted = names.findIndex(x=>!pair.includes(x));
    const row = [2,4,6,2*omitted+3];
    bits = row.concat([0,1,3,5,7].filter(i=>!row.includes(i)));
    picked=-1;
    renderBits();
  }
  $$('[data-pair]').forEach(btn=>btn.onclick=()=>fitPair(btn.dataset.pair));
  $('#bits-reset').onclick=()=>fitPair('AB');
  fitPair('AB');

  // The row begins with (b_1,c_1,e_1). Its last prefix bit nominates A
  // or B. The shared layout can instead omit C on any of the eight strips.
  let schedule=255;
  const gridEl=$('#switch-grid');
  const strips=Array.from({length:8},(_,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='strip';
    btn.addEventListener('click',()=>{schedule^=1<<i;renderSwitch();});
    gridEl.append(btn);
    return btn;
  });
  function renderSwitch(){
    const loss=[0,0,0];
    strips.forEach((btn,i)=>{
      const omit = schedule&(1<<i) ? 2 : i%2;
      loss[omit]++;
      const label=i.toString(2).padStart(3,'0');
      btn.setAttribute('aria-label','Strip '+label.split('').join(' ')+'. Skips '+names[omit]+'. Switch to skipping '+names[omit===2?i%2:2]+'.');
      btn.dataset.skip=names[omit];
      btn.innerHTML='<span>'+label+'</span>'+names.map((_,j)=>
        '<b aria-hidden="true" class="'+(j===omit?'missed':'kept')+'">'+(j===omit?'×':'✓')+'</b>').join('');
    });
    $$('[data-schedule]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.schedule)===schedule));
    names.forEach((name,j)=>{
      const key=name.toLowerCase();
      put('miss-'+key,loss[j]+'/8');
      const bar=$('#bar-'+key);
      bar.style.width=(12.5*loss[j])+'%';
      bar.classList.toggle('beyond',loss[j]>3);
    });
    const worst=Math.max(...loss);
    put('worst',worst+'/8');
    const note=worst===3 ? 'Balanced. Eight skips among three readers force someone to miss at least three. Nobody misses more.' :
      worst===8 ? 'A and B get every strip. C gets none. Switch a few strips to give C a turn.' :
      'The hardest hit '+(loss.filter(x=>x===worst).length===1?'reader misses ':'readers each miss ')+worst+
      ' strips. Can you get the worst loss down to 3/8?';
    put('switch-caption',note);
  }
  $$('[data-schedule]').forEach(btn=>btn.onclick=()=>{schedule=Number(btn.dataset.schedule);renderSwitch();});
  renderSwitch();

  function signValue(){
    const prob=Number($('#confidence').value), h=(prob-50)/50;
    const gains=[h*h,Math.max(0,2*h-1)];
    const percentage=v=>Number((v*100).toFixed(2))+'%';
    const xx=p=>68+464*p, yy=a=>206-180*a;
    let graph='';
    [0,.5,1].forEach(v=>{
      graph+=seg(xx(0),yy(v),xx(1),yy(v))+t(56,yy(v)+5,percentage(v),'','end');
      graph+=t(xx(v),232,percentage(.5+.5*v));
    });
    function curve(fn) {
      return Array.from({length:101},(_,i)=>(i===0?'M':'L')+xx(i/100)+' '+yy(fn(i/100))).join(' ');
    }
    graph+=seg(xx(h),yy(0),xx(h),yy(1),ink,1,'4 5');
    graph+=path(curve(x=>x*x),blue,3.2);
    graph+=path(curve(x=>Math.max(0,2*x-1)),rust,2.6,'none','stroke-dasharray="8 5"');
    graph+=dot(xx(h),yy(gains[0]),7,blue)+dot(xx(h),yy(gains[1]),4.8,rust);
    graph+=t(85,48,'Error saved','large-tag','start');
    $('#sign-svg').innerHTML=graph;
    $('#sign-svg').setAttribute('aria-label','At '+prob+'% confidence real predictions save '+percentage(gains[0])+', integer predictions save '+percentage(gains[1])+'.');
    put('sign-probability',prob+'%');put('real-gain',percentage(gains[0]));put('int-gain',percentage(gains[1]));
    put('sign-caption',prob===50?'A fair guess saves nothing. Both readers predict zero.':
        prob===100?'The sign is known. Both readers recover every product.':
        'The real reader uses '+h.toFixed(2)+'. '+(prob<75?'The integer reader still does best by predicting zero.':
         prob===75?'For the integer reader, zero and one tie.':'The integer reader rounds up to one.'));
  }
  $$('[data-chance]').forEach(btn=>btn.onclick=()=>{
    $('#confidence').value=btn.dataset.chance;
    signValue();
  });
  $('#confidence').oninput=signValue;
  $('#sign-reset').onclick=()=>{$('#confidence').value=90;signValue();};
  signValue();

  // Pointer and keyboard input use the same native sliders. On phones a
  // vertical swipe still scrolls the page, and a tap chooses both widths.
  function direct(svg, setValues) {
    let down=null;
    const pick = e => {
      const m=svg.getScreenCTM();
      if (!m) return;
      const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
      setValues(pt.x,pt.y);
    };
    svg.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button!==0) return;
      down={x:e.clientX, y:e.clientY, id:e.pointerId};
      svg.setPointerCapture(e.pointerId);
      if (e.pointerType==='mouse') pick(e);
    });
    svg.addEventListener('pointermove',e=>{
      if (e.pointerId!==down?.id) return;
      if (e.pointerType!=='mouse' && Math.abs(e.clientX-down.x)<6) return;
      pick(e);
    });
    svg.addEventListener('pointerup',e=>{
      if(e.pointerId===down?.id) pick(e);
      down=null;
    });
    svg.addEventListener('lostpointercapture',()=>{down=null;});
  }
  direct($('#weight-svg'),x=>{
    const w=$('#weight');
    w.value=(x-45)/498;
    weight(Number(w.value));
  });
  direct($('#width-svg'),(x,y)=>{
    alpha.value=(x-55)/230;
    omega.value=(282-y)/211;
    frontier();
  });
  direct($('#sign-svg'),x=>{
    $('#confidence').value=50+50*(x-68)/464;
    signValue();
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

  // A direct link to the proof guide should expose the proof steps.
  function followProofLink(){
    if(location.hash==='#allocation') $('#allocation').open=true;
    if(/^#(T[1-8]|TG|GST|papers)$/.test(location.hash) && !$('#directory').open){
      $('#directory').open=true;
      $(location.hash).scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange',followProofLink);
  followProofLink();
  const links = $$('#outline a');
  const menu=$('#jump');
  links.forEach(a=>menu.add(new Option(a.textContent,a.hash)));
  menu.onchange=()=>{
    const target=$(menu.value);
    if(!target)return;
    if(location.hash===menu.value) target.scrollIntoView({block:'start'});
    else location.hash=menu.value;
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  };
  $('#pocket-nav').hidden=false;
  function track() {
    const now=links.filter(a=>$(a.hash).getBoundingClientRect().top <= window.innerHeight*.3);
    const end=window.innerHeight+window.scrollY >= document.documentElement.scrollHeight-4;
    const cur = end ? links.at(-1) : now.at(-1) || links[0];
    if(document.activeElement!==menu)menu.value=cur.hash;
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
