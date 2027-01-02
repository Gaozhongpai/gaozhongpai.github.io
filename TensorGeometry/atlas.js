// Data comes only from the local bilingual catalogue. URL fragments select existing IDs.
(() => {
  'use strict';
  const view = document.getElementById('atlas-view');
  const page = view.parentElement.dataset.page;
  const map = page === 'theory-map', glossary = page === 'concepts';
  const zh = () => document.documentElement.lang.startsWith('zh');
  const t = s => s.split('|')[zh() ? 1 : 0] || s.split('|')[0];
  const rel = atlasRelations, terms = atlasTerms, labs = atlasLabs;
  const topics = {all:'All|全部',sharing:'Sharing|共享表示',geometry:'Geometry|张量几何',learning:'Learning|学习与样本',arithmetic:'Arithmetic|算术约束',motion:'Orbits & zeros|轨道与零点'};
  const kinds = {all:'All links|全部关系',proof:'Proof input|证明依赖',method:'Inspiration|方法启发',analogy:'Analogy|概念类比'};
  const fragment = () => location.hash.slice(1);
  const setHash = id => history.replaceState(null, '', location.pathname+location.search+(id?'#'+id:''));
  const link = (path,label,cls='') => {
    const href = window.tgPageHref('./'+path);
    return '<a class="'+cls+'" href="'+href+'">'+label+'</a>';
  };
  const concept = id => link('concepts.html#'+id, t(terms.find(r=>r[0]===id)[3]));
  const guide = path => link(path, t(path.includes('.pdf')?'Read the paper ↗|论文原文 ↗':'Read the argument ↗|查看论证 ↗'));
  const groups = items => Object.entries(items).map(([id,name])=>
    '<button type="button" class="'+id+'" data-category="'+id+'">'+(map && id!=='all'?'<i aria-hidden="true"></i>':'')+t(name)+'</button>').join('');
  let category='all', query='', active=rel[0][0], opened='';
  function route() {
    const hash=fragment();
    if ((hash==='article'||hash==='top') && view.childElementCount) return;
    category='all'; query='';opened='';
    if (map) active=(rel.find(e=>e[0]===hash)||rel[0])[0];
    else if (glossary && terms.some(e=>e[0]===hash)) opened=hash;
    else if (glossary && hash.startsWith('topic-') && Object.hasOwn(topics,hash.slice(6))) category=hash.slice(6);
    else if (Object.hasOwn(topics,hash)) category=hash;
    render();
    if (opened) requestAnimationFrame(()=>document.getElementById(opened)?.scrollIntoView({block:'start'}));
  }

  function proofPath() {
    const steps=[
      ['VII','Λπ(s) = Λ(Vπ, s)','Match the completed functions using one representation.|同一个表示给出相同的完备函数。','why-one-half.html#grand'],
      ['IV','dim H¹<sub>s</sub> ≥ 1','A zero forces a nonzero mode with the same exponent.|若 s 是零点，就有指数为 s 的非零模态。','why-one-half.html#trace'],
      ['II','2σ = 1','The norm law fixes the real part of that exponent.|长度平方的缩放规律确定实部。','why-one-half.html#zeros']
    ];
    return '<section class="route-strip"><h2>'+t('Follow one zero through Grand RH|跟着一个零点看大黎曼猜想')+'</h2><p>'+
      t('Start with a zero s = σ + it of the target completed L-function. The numbers below refer to the ATC papers. This is the order of the argument, not a chronology.|从目标完备 L 函数的一个零点 s = σ + it 出发。下方编号指 ATC 系列论文，按论证顺序排列。')+'</p><div class="steps">'+steps.map(([n,m,s,p])=>link(p,'<b>ATC '+n+' ↗</b><strong>'+m+'</strong><span>'+t(s)+'</span>')).join('')+'</div><p>'+
      t('The arrows in this chain concern the preprints’ argument only. The return from curve representations to automorphic data is a further question in VIII.|这条链只梳理预印本里的论证。如何从曲线表示反推自守数据，是 VIII 进一步研究的问题。')+'</p><div class="links">'+
      link('one-more-bit.html#product',t('I · RH and ERH|第一篇 · RH 与 ERH'))+link('from-constraints.html#prime-orbits',t('II · Closed orbits|第二篇 · 闭合轨道'))+link('why-one-half.html#reciprocity',t('III · Reciprocity|第三篇 · 互反'))+'</div></section>';
  }

  function diagram() {
    const rows = rel.filter(r=>category==='all'||category===r[1]);
    if (!rows.some(r=>r[0]===active)) active=rows[0][0];
    const chosen=rows.find(r=>r[0]===active);
    // Shared source nodes span consecutive rows. Line endpoints align to the node centers.
    const names = [...new Set(rows.map(r=>r[2]))];
    const pos = name=>rows.reduce((n,r,i)=>n+(r[2]===name?i+.5:0),0)/rows.filter(r=>r[2]===name).length;
    const sources=names.map(name=>'<span class="origin '+(chosen[2]===name?'selected':'')+'" style="top:'+pos(name)*100/rows.length+'%">'+t(name)+'</span>').join('');
    const wires=rows.map(([id,kind,name],i)=>{
      const y=pos(name)*60, end=i*60+30;
      const path='M0 '+y+' C50 '+y+' 50 '+end+' 100 '+end;
      return '<g data-wire="'+id+'" class="'+kind+(id===active?' selected':'')+'"><path d="'+path+'" class="hit"/><path class="wire" d="'+path+'"/>'+
        (kind==='proof'?'<path class="arrow" d="M94 '+(end-5)+' L100 '+end+' L94 '+(end+5)+'"/>':'<circle cx="98" cy="'+end+'" r="2.2"/>')+'</g>';
    }).join('');
    const targets=rows.map(([id,kind,name,label,q])=>'<button data-edge="'+id+'" class="target '+kind+'" aria-label="'+t(name)+' · '+t(kinds[kind])+' · '+t(label)+'" aria-pressed="'+(id===active)+'"><b>'+t(label)+'</b><small>'+t(kinds[kind])+'</small></button>').join('');
    const [id,k,source,target,title,text,path,term]=chosen;
    return '<div class="graph-wrap"><div class="graph"><div class="graph-head"><span>'+t('Starting point|出发点')+'</span><span>'+t('ML papers|相关论文')+'</span></div><div class="graph-body" style="--rows:'+rows.length+'">'+sources+
      '<svg viewBox="0 0 100 '+rows.length*60+'" preserveAspectRatio="none" aria-hidden="true">'+wires+'</svg><div class="targets">'+targets+'</div></div></div>'+
      '<section aria-live="polite" class="explain '+k+'"><div class="relation">'+t(source)+(k==='proof'?' → ':' · ')+t(target)+(id==='tg-width'?t(' · conditional on (G)| · 依赖假设 (G)'):'')+'</div><h2>'+t(title)+'</h2><p>'+t(text)+'</p><div class="links">'+guide(path)+concept(term)+'</div></section></div>';
  }
  function showMap(){
    view.innerHTML='<div class="filters" aria-label="'+t('Type of link|关系类型')+'" role="group">'+groups(kinds)+'</div><p class="caption">'+
      t('Select a line or paper. Only solid arrows mark results used in a proof. Dashed lines mark an idea borrowed from a method. Dots mark a comparison only.|点选连线或论文。只有实线箭头表示证明用到了左侧的结果。虚线表示方法启发，点线只表示概念类比。')+'</p><div id="plot"></div>'+
      '<div class="links map-links">'+link('#map',t('TG, GST and T1–T8|TG、GST 与 T1–T8'))+link('atg-and-ml.html#questions',t('Compare the research questions|对照研究问题'))+link('experiments.html#geometry',t('Try the geometry experiments|试试几何实验'))+'</div>'+proofPath()+
      '<p class="source-note">'+t('This is a reading map of selected links, not an independent verification of the preprints. The ML conclusions do not assume RH. See the original sources linked in each guide.|本图只列出部分关系，未独立核验整套预印本。ML 结论不以 RH 成立为前提。原始文献见各篇导读。')+' <a href="https://arithmetictensorgeometry.org/dependencies">'+t('Further reading · ATG dependencies ↗|延伸阅读 · ATG 定理依赖图 ↗')+'</a></p>';
    draw(!['top','article'].includes(fragment()));
  }
  function draw(syncHash=true){
    const plot=document.getElementById('plot');
    plot.innerHTML=diagram();
    mark();
    if (syncHash && fragment() !== active) setHash(active);
  }

  // The miniatures are topic icons. The linked experiments hold the numerical plots.
  function icon(name){
    const bars=(values,base=45)=>values.map((v,i)=>'<rect x="'+(7+i*14)+'" y="'+(base-Math.max(v,0))+'" width="9" height="'+Math.abs(v)+'" rx="2" fill="'+(i===2?'#bc582a':'currentColor')+'"/>').join('');
    const dot=(x,y,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff" stroke="currentColor" stroke-width="2.5"/>';
    const line=(d,accent=false)=>'<path d="'+d+'" fill="none" stroke="'+(accent?'#bd572a':'currentColor')+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
    const curve=Array.from({length:69},(_,i)=>(i?'L':'M')+(6+i)+' '+(27+Math.sin(i*.31)*(4+i*.23)).toFixed(1)).join(' ');
    const shapes={
      wave:line(curve)+line('M6 27H74',true),bars:bars([12,26,39,19,29]),pulse:bars([4,-11,20,10,-19],28)+line('M4 28H76'),
      rows:[0,1,2,3].map(i=>line('M13 '+(8+i*13)+' L65 '+(8+[2,1,0,3][i]*13),i===1)+dot(13,8+i*13)+dot(65,8+i*13)).join(''),
      triangle:line('M9 46L40 8L71 46Z')+line('M40 8V46',true)+dot(9,46)+dot(40,8)+dot(71,46),
      angle:line('M9 47H72M9 47L46 5')+line('M9 47L64 20M30 47Q30 37 23 32',true)+dot(9,47),
      binary:line('M9 16H31L47 40H70M9 40H31L47 16H70')+dot(9,16)+dot(9,40)+dot(70,40)+dot(70,16),
      decay:line('M6 7Q14 45 72 46')+line('M6 7Q35 13 72 28',true),
      arc:line('M9 6Q68 6 68 46H9Z')+line('M9 46L49 16',true)+dot(49,16),
      digit:line('M8 10H32Q19 25 16 46')+line('M45 18C51 0 83 9 61 29L45 45H73',true),
      orbit:dot(40,28,22)+dot(40,28,12)+line('M40 28L55 12',true)+dot(55,12)
    };
    return '<svg class="mini" viewBox="0 0 80 56" aria-hidden="true">'+shapes[name]+'</svg>';
  }
  const evidence = {
    exact:'Exact calculation|精确计算', bound:'Theoretical bound|理论界',
    conditional:'Depends on assumptions|条件性结论', analogy:'Analogy|方法类比',
    simulation:'Simulation|模拟', example:'Illustration|示意计算'
  };
  function labCard([id,topic,path,key,shape,name,action,kind,result]){
    return '<div class="lab-card" data-lab="'+id+'">'+link(path,'<div class="mini-head">'+icon(shape)+'<span>'+t(topics[topic])+' ↗</span></div><h2>'+t(name)+'</h2><p>'+t(action)+'</p><span class="watch">'+t('Watch · |观察 · ')+t(result)+'</span>','launch')+'<div class="lab-term"><span class="evidence '+kind+'">'+t(evidence[kind])+'</span>'+concept(key)+'</div></div>';
  }
  function termRow([id,topic,symbol,title,hint,def,source]){
    const examples=labs.filter(r=>r[3]===id);
    const paths=rel.filter(r=>r[7]===id);
    const fallback={curve:'orbits',sac:'lattice',grand:'half',reciprocity:'pairs'};
    if (!examples.length && fallback[id]) examples.push(labs.find(r=>r[0]===fallback[id]));
    return '<details id="'+id+'" class="entry" '+(opened===id?'open':'')+'><summary><span class="notation">'+symbol+'</span><span><b>'+t(title)+'</b><small>'+t(hint)+'</small></span></summary><div class="term-body"><p>'+t(def)+'</p><div class="links">'+guide(source)+
      examples.map(l=>link(l[2],t('Try · |实验 · ')+t(l[5]))).join('')+
      paths.map(r=>link('theory-map.html#'+r[0],t(r[2])+' · '+t(r[3]))).join('')+'</div></div></details>';
  }
  function mark(){
    view.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
  }
  function filter(){
    mark();
    const data=glossary?terms:labs;
    const norm=s=>s.toLowerCase().replace(/<[^>]*>/g,'').replaceAll('∗','*').replace(/[\s_·-]/g,'');
    const visible=data.filter(row=>(category==='all'||row[1]===category)&&
      norm(row.join(' ')+(glossary?'':' '+evidence[row[7]])).includes(norm(query)));
    document.getElementById('atlas-count').textContent=visible.length+' / '+data.length;
    document.getElementById('catalog').innerHTML=visible.length?visible.map(glossary?termRow:labCard).join(''):'<button class="reset-search">'+t('No matches. Clear filters|没有匹配项，清除筛选')+'</button>';
  }
  function showList(){
    const prompt=glossary?'Search by name or symbol|搜索概念或符号':'Find an experiment|搜索实验';
    view.innerHTML=(glossary?'<div class="reading-note"><strong>'+t('Three quantities to keep apart|先分清三个量')+'</strong>'+t('E* is the best shared loss. I* allows a separate choice for each task. Their difference Γ uses the same task weights and per-model budget. The geometric price H(T) measures a tensor at specified sites. It has its own units.|E* 是共享最优损失，I* 允许每个任务独立选择。取差值 Γ 时，任务权重与单个模型的预算保持不变。几何价格 H(T) 衡量给定布局下的张量，有自己的计量单位。')+'<div>'+link('#gamma',t('Compare the two minima|比较两种最优损失'))+link('atg-and-ml.html#experiment',t('Compare H and Γ|对照 H 和 Γ'))+'</div></div>':'')+
      '<div class="tools"><div class="filters" role="group" aria-label="'+t('Topics|主题')+'">'+groups(topics)+'</div><input id="lookup" type="search" aria-label="'+t(prompt)+'" placeholder="'+t(prompt)+'"><span id="atlas-count" role="status"></span></div>'+
      (glossary?'<details class="symbol-key"><summary>'+t('Notation across the three essays|三篇博文的记号对照')+'</summary><dl>'+
       [['ρ = β + iγ','In III, s = σ + it. Both pairs encode growth and frequency.|第三篇写 s = σ + it。β 对应 σ，γ 对应 t，分别决定增长与频率。'],
        ['E* · I*','The minimum of the mean and the mean of the minima, respectively, for two equally weighted tasks with attained optima.|两个任务等权且最优值可达时，先取平均再最小化得到 E*，各自最小化再取平均得到 I*。'],
        ['Γ · Δ','Γ measures excess loss. Δ in the probe counts a change in log rank. Δ<sub>dir</sub> in the proof measures directions.|Γ 是多出的损失。分类实验的 Δ 是对数秩增量，证明中的 Δ<sub>dir</sub> 则是方向权重积分。'],
        ['H(T) · H¹','A geometric price versus a cohomology space. In II, H¹ records an obstruction. In III it contains modes.|H(T) 是几何价格。H¹ 是上同调空间，第二篇用它记录障碍，第三篇在其中寻找模态。'],
        ['log₂ · log','Base two for bits. Natural logarithms for return times and arithmetic formulas.|比特用二进制对数，返回时间和算术公式用自然对数。'],
        ['Aₚ · Bᵥ','Aₚ in II is a return matrix. Bᵥ in III denotes target data up to conjugacy at a good finite place.|第二篇 Aₚ 表示返回矩阵，第三篇 Bᵥ 表示好素位上的目标数据，按共轭类理解。']].map(([a,b])=>'<dt>'+a+'</dt><dd>'+t(b)+'</dd>').join('')+'</dl></details>':'')+
      '<div id="catalog" class="'+(glossary?'terms':'gallery')+'"></div>';
    const input=document.getElementById('lookup');
    input.value=query;
    input.oninput=()=>{query=input.value;opened='';setHash(category==='all'?'':(glossary?'topic-':'')+category);filter();};
    filter();
  }
  view.addEventListener('click',event=>{
    const el=event.target.closest('[data-category],[data-edge],[data-wire],.reset-search');
    if (!el)return;
    if (el.dataset.category || el.classList.contains('reset-search')){
      category=el.dataset.category||'all';
      if(map) draw();
      else {query='';opened='';document.getElementById('lookup').value='';setHash(category==='all'?'':(glossary?'topic-':'')+category);filter();}
    }else{
      active=el.dataset.edge||el.dataset.wire;
      draw();
      if(event.detail===0) view.querySelector('[data-edge="'+active+'"]').focus({preventScroll:true});
      else if(matchMedia('(max-width:740px)').matches) view.querySelector('.explain').scrollIntoView({block:'nearest',behavior:'instant'});
    }
  });
  view.addEventListener('toggle',event=>{
    const el=event.target;
    if (!el.classList.contains('entry')||!el.isConnected)return;
    if (el.open){
      opened=el.id;
      setHash(opened);
    }else if (opened===el.id){opened='';setHash(category==='all'?'':(glossary?'topic-':'')+category);}
  },true);
  function render(){if(map) showMap();else showList();}
  window.addEventListener('guide:language',render);
  window.addEventListener('hashchange',route);
  route();
})();
