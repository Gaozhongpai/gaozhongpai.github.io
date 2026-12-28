// All four inputs are equally likely. A binary message has at most two
// occupied groups, so an affine decoder can interpolate both centroids.
(() => {
  document.querySelector('[href="#scoring"]').onclick=()=>document.getElementById('scoring').open=true;
  const lab = document.querySelector('#challenge');
  const get = id => document.getElementById(id);
  const scenes = [[1,1],[1,0],[0,1],[0,0]];
  // Pixel deviations in eighths, in the same order as the hero scenes.
  const pixels = scenes.map(([a,b]) => [4*a+2*b-3,2*a+4*b-3]);
  const energy = pixels.flat().reduce((s,x) => s+x*x,0);
  const entropy = p => p===0 || p===1 ? 0 : -p*Math.log2(p)-(1-p)*Math.log2(1-p);
  const start = '1100';
  let bits = start;
  let selected=0;
  const vertical=matchMedia('(max-width:700px)');
  const sceneNames=scenes.map(row=>row.map(on=>on?'Bright':'Dim').join(' · '));
  const cameras=scenes.map((row,i)=>{
    const camera=document.createElement('button');
    camera.type='button';
    camera.innerHTML='<span class="bulbs" aria-hidden="true">'+row.map(on =>
      '<i class="'+(on ? 'on':'')+'"></i>').join('')+'</span><span>'+sceneNames[i]+'</span>';
    camera.onclick=()=>{
      selected=i;
      transmit(losses().groups);
      clearLink();
    };
    get('scene-inputs').append(camera);
    return camera;
  });
  const inputs=scenes.map((_,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.innerHTML='<b></b>';
    button.onclick=()=>{
      selected=i;
      update(bits.slice(0,i)+(1-Number(bits[i]))+bits.slice(i+1));
    };
    get('bit-inputs').append(button);
    return button;
  });
  function clearLink() {
    get('share-code').textContent='Copy link';
    get('manual-link').hidden=true;
  }
  // One actual transmission. The other inputs are alternative scenes.
  function connect() {
    const svg=get('connections');
    const point=(x,y)=>vertical.matches?y+' '+x:x+' '+y;
    svg.setAttribute('viewBox','0 0 100 100');
    const curves=(y,z,x,end)=>{
      const mid=(x+end)/2;
      return 'M'+point(x,y)+' C'+point(mid,y)+' '+point(mid,z)+' '+point(end,z);
    };
    const path=(d,c)=>'<path class="'+c+'" d="'+d+'" pathLength="1"/>';
    let lines='';
    for (let j=0;j<4;j++) {
      const d=curves(12.5+25*j,50,0,50);
      lines+=j===selected?path(d,'live')+path(d,'flash'):path(d,'idle');
    }
    for(const y of [25,75]){
      const d=curves(50,y,50,100);
      lines+=path(d,'live')+path(d,'flash out');
    }
    svg.innerHTML=lines;
  }
  vertical.addEventListener('change',connect);
  function transmit(groups) {
    cameras.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',String(i===selected));
      inputs[i].classList.toggle('sending',i===selected);
    });
    const bit=bits[selected];
    const group=groups[bit];
    const count=group.ids.length;
    lab.querySelector('.channel').dataset.value=bit;
    get('sent-bit').value=bit;
    connect();
    const patch=lab.querySelector('.tiles');
    const levels=group.mean.map(x=>50+x*12.5);
    patch.querySelectorAll('i').forEach((pixel,k)=>{
      pixel.style.background='hsl(0 0% '+levels[k]+'%)';
    });
    patch.setAttribute('aria-label','Left and right pixel brightness '+levels.map(x=>Math.round(x)+'%').join(' and '));
    get('picture-note').textContent=count===1?'Only one scene sends '+bit+'.':'Average of the '+count+' scenes that send '+bit+'.';
    get('chance').value=Math.round(group.chance*100)+'%';
    get('chance-note').textContent=group.chance===1?'Yes. Both bright or both dim.':
      group.chance===0?'No. One bright and one dim.':
      'Yes in '+group.equal+' of '+count+' possible scenes.';
  }
  function losses() {
    let distortion=0, uncertainty=0;
    const groups = ['0','1'].map(bit => {
      const ids = scenes.map((_,i)=>i).filter(i=>bits[i]===bit);
      if (!ids.length) return null;
      const mean = [0,1].map(k=>ids.reduce((s,i)=>s+pixels[i][k],0)/ids.length);
      const equal = ids.filter(i=>scenes[i][0]===scenes[i][1]).length;
      const chance = equal/ids.length;
      for (const i of ids) for (const k of [0,1]) distortion+=(pixels[i][k]-mean[k])**2;
      uncertainty+=ids.length/4*entropy(chance);
      return {ids, mean, chance, equal};
    });
    return {groups,distortion:distortion/energy,uncertainty};
  }
  function displayLoss(id,n) {
    const out=get(id);
    out.value=n.toFixed(2);
    out.previousElementSibling.firstElementChild.style.transform='scaleX('+n+')';
  }
  function update(value) {
    bits=value;
    const {groups,distortion,uncertainty}=losses();
    const score=(distortion+uncertainty)/2;
    const solved=score===0.5;
    lab.classList.toggle('solved',solved);
    inputs.forEach((button,i)=>{
      const bit=bits[i];
      button.dataset.value=bit;
      button.querySelector('b').textContent=bit;
      button.setAttribute('aria-label',sceneNames[i]+'. Sends '+bit+'. Flip bit');
    });
    transmit(groups);
    displayLoss('distortion',distortion);
    displayLoss('uncertainty',uncertainty);
    get('code-loss').value=score.toFixed(2);
    // Both task weights are 1/2 and the message is always binary here.
    const excess=score-.50;
    get('my-total').textContent=score.toFixed(2);
    get('avoidable').textContent=excess.toFixed(2);
    get('avoidable-bar').style.flexGrow=String(100*excess);
    get('my-note').textContent=solved?
      'You have the best shared bit. Changing the rule cannot lower this loss any further.':
      'A better rule can lower your loss to 0.50. Only the gap between 0.50 and 0.20 is the cost of sharing.';
    get('result-note').textContent=solved?'You found the minimum. The answer is always right, but every picture is gray.':
      !groups.every(Boolean)?'All scenes send the same bit. Your friend learns nothing about the lights.':
      uncertainty===1?'Your bit reveals one light. The other is still a mystery. Try changing which scenes send 1.':
      'Your friend can identify one scene exactly. The other three all look the same to them.';
    get('give-hint').hidden=solved;
    get('reveal').hidden=solved;
    get('compare-code').hidden=!solved;
    clearLink();
  }
  const compare=document.createElement('a');
  compare.id='compare-code';compare.href='#camera';compare.textContent='Compare both setups ↓';
  compare.onclick=()=>{
    document.querySelector('#camera [data-s="2"]').click();
    document.querySelectorAll('#pair-scenes button')[selected].click();
  };
  get('share-code').before(compare);
  get('give-hint').onclick=()=>{
    get('result-note').textContent='Try giving both bright and both dim the same bit. Give the two mixed scenes the other bit.';
  };
  get('restart').onclick=()=>{selected=0;update(start);};
  get('reveal').onclick=()=>{selected=0;update('1001');compare.focus({preventScroll:true});};
  get('share-code').onclick=async()=>{
    const link=new URL(location.href);
    link.search='';link.searchParams.set('bits',bits);
    if(selected)link.searchParams.set('scene',selected);
    link.hash='challenge';
    try {
      await navigator.clipboard.writeText(link.href);
      get('share-code').textContent='Link copied';
    } catch {
      const input=get('manual-link');
      input.hidden=false;input.value=link.href;input.select();
    }
  };
  const params=new URLSearchParams(location.search);
  const preset=params.get('bits');
  if (/^[0-3]$/.test(params.get('scene'))) selected=Number(params.get('scene'));
  update(/^[01]{4}$/.test(preset)?preset:start);
  lab.hidden=false;
})();

// With scripts disabled the map links directly to the paper directory.
(() => {
  const map = document.getElementById('map');
  const papers = {
    T1: ['Can one feature serve two tasks?',
      'For a product of two independent standard normal features, keeping either feature leaves error one. Their normalized sum cuts the error to one half. Sharing raises the question of which rotation serves several targets.',
      './T1.pdf#page=1', 'See the rotation'],
    T2: ['Can two tasks look alike but need different amounts of information?',
      'Two polynomial teachers have identical second-order Gram matrices. To explain three quarters of the variance, one needs just one linear feature. The other needs 26.',
      './T2.pdf#page=1', 'Meet the two teachers'],
    T3: ['Can the wiring alone make prediction harder?',
      'Swap two addresses in a table. The information stays the same, yet one reader may now need more channels to use it.',
      '#layout', 'Swap addresses'],
    T4: ['Can integer corrections save channels?',
      'Without corrections, T4 uses T3’s width bound. With free corrections at the coarsest precision, exact Walsh recovery in dimension 64 still needs at least 63 channels.',
      './T4.pdf#page=5', 'See Theorem 4.2'],
    T5: ['Does a Gaussian distribution guarantee a useful code?',
      'Two codes can follow the same distribution and keep different information. The question is what each task can recover from the code.',
      './T5.pdf#page=1', 'See the arrow example'],
    T6: ['Which upgrade is worth paying for?',
      'Compare what you might lose by choosing the wrong upgrade. The same uncertainty in two loss estimates can lead to different decisions.',
      '#test', 'Plan a capacity test'],
    T7: ['What can a short test tell us about a long training run?',
      'Two targets can agree on the first measurements and diverge later. Change the number of training steps to see how far apart the losses can get.',
      '#steps', 'Change the training time'],
    T8: ['Do two encoders carry the same signal?',
      'If two encoders return (A, B) and (A, C) with independent fair signs, only A is shared. Rotating each output hides the common coordinate but leaves the shared dimension equal to one.',
      './T8.pdf#page=2', 'Read the measurement model']
  };
  const panel = map.querySelector('#paper-preview');
  const nodes = [];
  function select(id) {
    const [question, answer, href, label] = papers[id];
    for (const node of nodes) node.setAttribute('aria-pressed',String(node.value===id));
    map.querySelector('#paper-id').textContent=id;
    map.querySelector('#paper-question').textContent=question;
    map.querySelector('#paper-answer').textContent=answer;
    const related = map.querySelector('#related');
    related.href=href;
    related.textContent=label+' ↗';
    const paper = map.querySelector('#open-paper');
    paper.href='./'+id+'.pdf';
    paper.textContent='Read '+id+' PDF';
    const listing = document.querySelector('#'+id+' .series-files a[href^="https://hexagonmath.org"]');
    const record = map.querySelector('#open-record');
    record.href=listing.href;
    record.textContent='Hexagon ↗';
    panel.hidden=false;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (panel.getBoundingClientRect().bottom>innerHeight) {
      panel.scrollIntoView({block:'nearest',behavior:reduce?'instant':'smooth'});
    }
    if (!reduce) {
      panel.animate([{opacity:0.45, transform:'translateY(5px)'},{opacity:1, transform:'none'}],{duration:180});
    }
  }
  for (const link of map.querySelectorAll('.branches a')) {
    const node = document.createElement('button');
    node.type='button';
    node.value=link.hash.slice(1);
    node.className=link.className;
    node.setAttribute('aria-controls',panel.id);
    node.setAttribute('aria-pressed','false');
    node.append(...link.childNodes);
    node.onclick=()=>select(node.value);
    nodes.push(node);
    link.replaceWith(node);
  }
  map.querySelector('#map-intro').hidden=false;
  map.querySelector('#map-fallback').hidden=true;
})();
