// All four inputs are equally likely. A binary message has at most two
// occupied groups, so an affine decoder can interpolate both centroids.
(() => {
  const startLink=document.querySelector('.start');
  startLink.href='#challenge';
  startLink.firstChild.textContent='Try the challenge ';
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
  const inputs = scenes.map((row,i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<span class="bulbs" aria-hidden="true">'+row.map(on =>
      '<i class="'+(on ? 'on':'')+'"></i>').join('')+'</span><b></b>';
    button.addEventListener('click', () => {
      update(bits.slice(0,i)+(1-Number(bits[i]))+bits.slice(i+1));
    });
    get('bit-inputs').append(button);
    return button;
  });
  function losses() {
    let distortion=0, uncertainty=0;
    const groups = ['0','1'].map(bit => {
      const ids = scenes.map((_,i)=>i).filter(i=>bits[i]===bit);
      if (!ids.length) return null;
      const mean = [0,1].map(k=>ids.reduce((s,i)=>s+pixels[i][k],0)/ids.length);
      const chance = ids.filter(i=>scenes[i][0]===scenes[i][1]).length/ids.length;
      for (const i of ids) for (const k of [0,1]) distortion+=(pixels[i][k]-mean[k])**2;
      uncertainty+=ids.length/4*entropy(chance);
      return {mean, chance};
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
    let paths='';
    inputs.forEach((button,i)=>{
      const bit=bits[i];
      button.dataset.value=bit;
      button.querySelector('b').textContent=bit;
      button.setAttribute('aria-label',scenes[i].map(x=>x?'Bright':'Dim').join(', ')+'. Bit '+bit+'. Flip bit');
      const y=25+50*i, end=bit==='0'?50:150;
      const d='M0 '+y+' C94 '+y+' 106 '+end+' 200 '+end;
      paths+='<g data-value="'+bit+'"><path d="'+d+'"/><path class="flash" pathLength="1" d="'+d+'"/></g>';
    });
    get('connections').innerHTML=paths;
    lab.querySelectorAll('.decoder').forEach((row,i)=>{
      const group=groups[i];
      row.classList.toggle('unused',!group);
      row.querySelectorAll('i').forEach((pixel,k)=>{
        pixel.style.background=group?'hsl(204 7% '+(50+group.mean[k]*12.5)+'%)':'transparent';
      });
      const patch=row.querySelector('.tiles');
      patch.setAttribute('role','img');
      patch.setAttribute('aria-label',group?'Pixel intensities '+group.mean.map(x=>Math.round(50+x*12.5)+'%').join(', '):'Unused code');
      row.querySelector('output').value=group?Math.round(group.chance*100)+'%':'—';
    });
    displayLoss('distortion',distortion);
    displayLoss('uncertainty',uncertainty);
    get('code-loss').value=score.toFixed(2);
    get('result-note').textContent=solved?'You found the minimum. Perfect matches, but both pictures are gray.':
      !groups.every(Boolean)?'All scenes send the same bit. Neither reader learns anything.':
      uncertainty===1?'You saved one light. Whether the lights match is still a coin toss.':
      'One scene has its own code. The other three share a picture and a match probability.';
    get('give-hint').hidden=solved;
    get('reveal').hidden=solved;
    get('compare-code').hidden=!solved;
    get('share-code').textContent='Copy link';
    get('manual-link').hidden=true;
  }
  const compare=document.createElement('a');
  compare.id='compare-code';compare.href='#camera';compare.textContent='Try separate codes ↓';
  compare.onclick=()=>{
    document.querySelector('#camera [data-s="2"]').click();
    document.querySelector('#camera [data-mode-choice="separate"]').click();
  };
  get('share-code').before(compare);
  get('give-hint').onclick=()=>{
    get('result-note').textContent='Try giving both bright and both dim the same bit. Give the two mixed scenes the other bit.';
  };
  get('restart').onclick=()=>update(start);
  get('reveal').onclick=()=>{update('1001');compare.focus({preventScroll:true});};
  get('share-code').onclick=async()=>{
    const link=new URL(location.href);
    link.search='';link.searchParams.set('bits',bits);link.hash='challenge';
    try {
      await navigator.clipboard.writeText(link.href);
      get('share-code').textContent='Link copied';
    } catch {
      const input=get('manual-link');
      input.hidden=false;input.value=link.href;input.select();
    }
  };
  const preset=new URLSearchParams(location.search).get('bits');
  update(/^[01]{4}$/.test(preset)?preset:start);
  lab.hidden=false;
})();

// With scripts disabled the map links directly to the paper directory.
(() => {
  const map = document.getElementById('map');
  const papers = {
    T1: ['Which detail should a shared code keep?',
      'In the camera example, the answer changes abruptly when the picture gets just over 53% of the weight.',
      '#weights', 'Change the weight'],
    T2: ['Can two tasks look alike but need different amounts of information?',
      'Yes. Even when every interaction up to a given order agrees, a higher-order interaction can change how many measurements a task needs.',
      '#challenge', 'Explore the two lights'],
    T3: ['Can the wiring alone make prediction harder?',
      'Swap two addresses in a table. The information stays the same, yet one reader may now need more channels to use it.',
      '#layout', 'Swap addresses'],
    T4: ['Can integer corrections save channels?',
      'Without corrections, T4 uses T3’s width bound. With free corrections at the coarsest precision, exact Walsh recovery in dimension 64 still needs at least 63 channels.',
      './T4.pdf#page=5', 'See Theorem 4.2'],
    T5: ['Does a Gaussian distribution guarantee a useful code?',
      'Two codes can follow the same distribution and keep different information. The question is what each task can recover from the code.',
      '#series', 'Browse related papers'],
    T6: ['Which upgrade is worth paying for?',
      'Compare what you might lose by choosing the wrong upgrade. The same uncertainty in two loss estimates can lead to different decisions.',
      '#test', 'Plan a capacity test'],
    T7: ['What can a short test tell us about a long training run?',
      'Two targets can agree on the first measurements and diverge later. Change the number of training steps to see how far apart the losses can get.',
      '#steps', 'Change the training time']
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
