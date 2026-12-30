/* Optional reading path for the fixed-volume, infinite-volume and
   reconstruction theorems. The numerical examples below are elementary
   models of the logic, never samples of the Yang–Mills measure. */
const YangMills = (() => {
  const views=['loops','limit','volume','phases','gap','field'];
  const source='https://raw.githubusercontent.com/yang-mills-group/YM/319ecd5274241200b27bb5b143a59133fd670ea6/docs/assessment-1.pdf';
  const pages=[5,6,7,8,13];
  const current=()=>views.indexOf(s.ym);
  function controls(){
    const opts=views.slice(0,-1).map((key,i)=>[key,tr(['格点','连续','体积','分相','质量隙'][i],['Grid','Limit','Volume','Phases','Gap'][i])]);
    opts.unshift(['field',tr('三维','3D')]);
    const nav=s.timed?'':wrap(switcher('ym',opts,tr('纯杨–米尔斯构造','Pure Yang–Mills construction')));
    let line;
    switch(s.ym){
      case 'field':return nav+FieldCube.controls(s.field);
      case 'limit':
        line='<span class="math">L / a</span>'+switcher('mesh',[8,16,32,64],tr('每边的格子数','Cells per side'),true);break;
      case 'volume':
        line=switcher('cut',[[0,tr('全部','All')],[1,'2k'],[2,'4k'],[3,'4k + 2']],tr('选取体积编号','Select volume indices'));break;
      case 'phases':
        line='<span class="math">p</span>'+range('mixing',0,100,tr('选择蓝色相的概率','Probability of the blue phase'))+'<span id="ym-value"></span>';break;
      case 'gap':
        line='<label class="labSlider"><span>Δ</span>'+range('threshold',0,30,tr('假设的能谱间隙 Δ','Illustrative gap Δ'))+'<output for="range-threshold" id="ym-delta"></output></label>'+
          '<label class="labSlider"><span>t</span>'+range('delay',0,80,tr('欧氏时间 t','Euclidean time t'))+'<output for="range-delay" id="ym-time"></output></label><button class="mini" id="ym-play"></button>';break;
      default:
        line='<span>'+tr('格距','Spacing')+'</span>'+switcher('level',[1,2,3,4].map(n=>[n,'L / '+2**n]),tr('格距','Spacing'));
    }
    return nav+wrap(line)
  }
  // Two smooth test functions with disjoint support, shown on a 2D slice.
  const bump=(x,y,center)=>{
    const u=((x-center)**2+(y-.5)**2)/(.18**2);
    return u>=1?0:Math.exp(-u/(1-u))
  };
  function sampleSize(n){
    let count=0;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(bump(i/n,j/n,.25)>0)count++;
    return count
  }
  const keep=(j,k)=>[true,j%2===0,j%4===0,j%4===2][k];
  function correlation(delta,t){return Math.exp(-delta*t)/(1+t)}
  function page(){
    const p=s.mixing/100,t=s.delay/10,d=s.threshold/20;
    const step=current();
    const display=C=>C<0.0001?C.toExponential(2).replace('e-','×10<sup>−')+'</sup>':num(C,5);
    const info=[
      {title:slide.title,summary:slide.text,
       value:'4L / a = <b>'+4*2**s.level+'</b>',
       small:tr('红环的边长 L 不变。格距 a = L / '+2**s.level+'。','The red side stays at L. Spacing a = L / '+2**s.level+'.')},
      {title:tr('格点越来越密，<br>测量什么？','A finer grid,<br>the same probes'),
       summary:tr('盒子大小固定。两座小峰表示测量位置和权重。格距缩小时，测量区域保持不变。OpenAI 构造中趋于极限的是经过重整化、按区域加权的关联函数。',
         'Refine the grid inside a fixed box. The two regions stay put. The quantities that converge are weighted correlations of renormalized fields.'),
       value:'a = L / <b>'+s.mesh+'</b>',
       small:tr('二维示意。每座峰内有 '+sampleSize(s.mesh)+' 个格点。高度表示权重。','Each bump covers '+sampleSize(s.mesh)+' sites on this 2D slice. Height shows weight.')},
      {title:tr('扩大体积，<br>一起选子列','Bigger boxes,<br>one subsequence'),
       summary:tr('连续极限取好后，再让盒子变大。定理找到一列盒子，让所有关联函数一起收敛。试着给下面两行演示数列选同一批列。',
         'Now enlarge the box. All correlations must converge on one subsequence. Try choosing the same columns for both rows.'),
       value:['n = 1, 2, 3, …','n = 2k','n = 4k','n = 4k + 2'][s.cut],
       small:[tr('两行都在摆动。先试试偶数列 2k。','Both rows oscillate. Try the even columns 2k.'),
         tr('上行固定为 +1，下行仍在变。','The top row settles at +1. The bottom still alternates.'),
         tr('两行都为 +1。再试 4k + 2，看极限会不会变。','Both rows stay at +1. Compare with 4k + 2.'),
         tr('上行 +1，下行 −1。存在共同子列，仍不能推断极限唯一。','Top +1, bottom −1. A common subsequence need not imply a unique limit.')][s.cut]},
      {title:tr('先分清相，<br>再重建理论','Separate phases,<br>then reconstruct'),
       summary:tr('试想整片区域一起朝上或朝下。混合两种状态，远处的读数也会相关。构造把混合极限分成纯相，再由各相的欧氏关联重建实时间量子理论。',
         'All arrows point up or all point down. Mixing the two can correlate distant sites. Each pure phase gives a real-time theory by reconstruction.'),
       value:'4p(1 − p) = <b>'+num(4*p*(1-p),3)+'</b>',
       small:tr('玩具模型的协方差。试试把蓝色比例 p 拖到两端。','Toy covariance. Move p to either end.')},
      {title:tr('真空之上，<br>有质量间隙吗？','Is there a gap<br>above the vacuum?'),
       summary:tr('真空与所有激发之间，有一道正的能量门槛吗？拖动上图蓝点改变示例中的门槛 Δ，再在下图滑动，比较同一欧氏时间 t 的关联。',
         'Is there a positive energy gap between the vacuum and all excitations? Drag the blue dot above to set Δ. Slide across the lower graph to compare correlations at Euclidean time t.'),
       value:'<span class="blue">C<sub>Δ</sub> = '+display(correlation(d,t))+'</span>　<span class="red">C<sub>0</sub> = '+display(correlation(0,t))+'</span>',
       small:d===0?tr('无隙时两条曲线重合，仍会衰减。OpenAI 的构造未证明正质量隙。','At Δ = 0 both curves still decay. The OpenAI construction does not prove a positive gap.'):
         tr('蓝线多一个因子 exp(−Δt)。OpenAI 的构造未证明正质量隙。','Blue gains a factor exp(−Δt). The OpenAI construction does not prove a positive gap.')}
    ][step]||FieldCube.page(s.field);
    const link=$('#gap-link');if(link&&link.dataset.ymPage!==s.ym){link.dataset.ymPage=s.ym;link.innerHTML=icon('more')+(s.ym==='gap'?tr('回到格点','Back to grid'):s.ym==='field'?tr('对照衰减曲线','Compare decay'):tr('质量间隙','Mass gap'))}
    if($('#title').innerHTML!==info.title)$('#title').innerHTML=info.title;
    if($('#summary').textContent!==info.summary)$('#summary').textContent=info.summary;
    $('#overline').textContent=['Pure Yang–Mills','OpenAI · Continuum limit','OpenAI · Infinite volume','OpenAI · Reconstruction','Yang–Mills · Mass gap',tr('杨–米尔斯 · SU(2) 单格模型','Yang–Mills · SU(2) cube')][step];
    if($('#ym-delta')){
      const play=$('#ym-play');
      play.innerHTML=icon(s.gapRun?'pause':s.delay===80?'reset':'play');
      mkLabel(play,s.gapRun?tr('暂停时间演示','Pause time'):tr('演示时间变化','Animate time'));
      const gap=num(d,2),delay=num(t,1);
      $('#ym-delta').textContent=gap;$('#ym-time').textContent=delay;
      $('#range-threshold').setAttribute('aria-valuetext',gap);
      $('#range-delay').setAttribute('aria-valuetext',delay);
    }
    if($('#ym-value')){
      const v=num(p,2);
      $('#ym-value').textContent=v;
      $('#controls input').setAttribute('aria-valuetext',v)
    }
    return [info.value,info.small]
  }
  function notes(){
    const entries=[
      [tr('为什么先画一个格子？','Why begin with one square?'),
       tr('每条有向边上放一个矩阵，反向时用逆矩阵。按顺序绕小方格相乘得到 U。对于 SU(2)，这个方格进入 Wilson 作用量的方式是 1 − Tr(U)/2 再乘耦合系数。改到下一幕，选「小方格」就能改变两条特征值的转角。','Assign a matrix to every directed edge and its inverse to the reverse. Their ordered product around a square is U. For SU(2) the Wilson action uses 1 − Tr(U)/2 times a coupling factor. In the next scene choose “Plaquette” to change the two eigenvalue angles.')],
      [tr('定理 4.1 · 固定物理体积','Theorem 4.1 · Fixed physical volume'),
       tr('在四维周期盒中，选定一列趋于零的格距，并调整耦合与局域量的组合系数。这种调整叫重整化。两个局域量的乘积要先按场的概率分布取平均，再用光滑的检验函数对位置加权求和。图中用两个分离的小峰避免位置重合，显示的是权重。定理对更一般的联合检验函数和任意有限个插入也成立。','On a four-dimensional periodic box the construction selects spacings tending to zero and adjusts couplings and combinations of local observables. This is renormalization. For two insertions, average their product over configurations, then sum over positions with smooth weights. The two bumps show weights with disjoint supports to avoid coincident insertions. The theorem also treats joint test functions and any finite number of insertions.')],
      [tr('定理 5.1 · 共用一条子列','Theorem 5.1 · One subsequence for all'),
       tr('演示数列是 uₙ = (−1)ⁿ 和 vₙ = (−1)<sup>⌊n/2⌋</sup>。只选偶数就能让 uₙ 不动，但 vₙ 仍交替。每隔四列选一次，才看清两行能同时稳定。定理用紧性保证一条子列对所有局域关联同时有效。演示里的 4k 不是理论给出的体积序列，也不能据此断定实际极限不唯一。','Here uₙ alternates every step and vₙ changes sign every two steps. The even indices stabilize uₙ alone. Taking every fourth index stabilizes both. Compactness in the theorem yields one subsequence for all local correlations. The illustration does not prescribe the physical sequence or establish nonuniqueness.')],
      [tr('定理 6.1 · 从欧氏关联到实时间','Theorem 6.1 · From Euclidean correlations to real time'),
       tr('把所有箭头同时取 +1 的概率设为 p，否则全部取 −1。任意两处读数之积恒为 1，单点平均为 2p − 1。因此协方差是 1 − (2p − 1)²。真正的分解可能涉及很多相。每一相具有远距离因子化等性质，再由 Osterwalder–Schrader 重建得到带真空、能量非负的 Wightman 理论。能量非负仍允许激发能量任意接近零。','All arrows equal +1 with probability p and −1 otherwise. Two readings always multiply to 1, and each has mean 2p − 1. Their covariance is 1 − (2p − 1)². The actual phase decomposition can involve many phases. Within each, correlations factor at large separation. Osterwalder–Schrader reconstruction gives a Wightman theory with a vacuum and nonnegative energies. Excitation energies could still approach zero.')],
      [tr('拖动 Δ，能看到什么？','What changes with Δ?'),
       tr('先去掉真空贡献。这里 t 是欧氏时间（虚时间），能量 E 的分量按 exp(−Et) 衰减。实时间里相应的因子 exp(−iEt) 只会振荡。红色示例在 E ≥ 0 上的权重密度为 exp(−E)。蓝色把整份密度向右移 Δ。于是 C₀(t) = 1/(1+t)，C<sub>Δ</sub>(t) = exp(−Δt)/(1+t)。这是两个能精确积分的教学模型。','Remove the vacuum contribution. In Euclidean (imaginary) time t, energy E contributes exp(−Et). The corresponding factor exp(−iEt) in real time oscillates. The red example has density exp(−E) for E ≥ 0. Blue shifts this density to the right by Δ. Integrating gives C₀(t) = 1/(1+t) and C<sub>Δ</sub>(t) = exp(−Δt)/(1+t). Both are exactly solvable examples.')]
    ];
    const problem=[tr('千禧年问题的两个要求','Two requirements of the Millennium Problem'),
      tr('对于每一个紧单规范群，在四维时空中严格构造非平凡的量子杨–米尔斯理论，还要证明存在 Δ > 0，使哈密顿量在 (0, Δ) 中没有任何能谱。这个下界须对整个理论有效。某个观测量可能看不见低能态，单凭它快速衰减还不够。','For each compact simple gauge group, construct a nontrivial quantum Yang–Mills theory in four dimensions with the required axioms and prove that the Hamiltonian has no spectrum in (0, Δ) for some Δ > 0. The bound must hold for the entire theory. A single observable may miss low-energy states.')];
    const scope=[tr('工作组对 OpenAI 构造的评估','Assessment of the OpenAI construction'),
      tr('工作组 2026 年 11 月的报告讨论从格点局域场到连续量子场论的构造。无限体积极限只沿子列取得，极限唯一性和正质量间隙没有由该构造给出。下面的演示数列、箭头与谱密度是为讲解概念选择的例子。','The November 2026 assessment describes the construction of a continuum quantum field theory from local lattice observables. Its infinite-volume limit is subsequential. The construction does not establish uniqueness of that limit or a positive mass gap. The sequences, arrows and spectral densities here illustrate the concepts.')];
    if(s.ym==='field')return [...FieldCube.notes(),problem];
    return [entries[current()],problem,scope,...entries.filter((v,i)=>i!==current()),...slide.detail.slice(1)]
  }
  function citation(){
    if(s.ym==='field')return '<p class="orbit-link">'+
      cite('https://openstax.org/books/university-physics-volume-3/pages/5-9-relativistic-energy',tr('静止能量 · 大学物理 §5.9 ↗','Rest energy · University Physics §5.9 ↗'))+'<br>'+
      cite('https://arxiv.org/pdf/1503.02312#page=20',tr('格点电场与电通量 · 式（65）–（70）↗','Electric flux and energy · Eqs. (65)–(70) ↗'))+'<br>'+
      cite('https://www.claymath.org/wp-content/uploads/2022/06/yangmills.pdf#page=6',tr('Clay 问题原文 · 第 6 页 ↗','Clay problem statement · p. 6 ↗'))+'</p>';
    const page=pages[current()];
    return '<p class="orbit-link">'+cite('https://www.claymath.org/wp-content/uploads/2022/06/yangmills.pdf#page=6',tr('Clay 问题原文 · 第 6 页 ↗','Clay problem statement · p. 6 ↗'))+'<br>'+cite(source+'#page='+page,tr('对照工作组原报告 · 第 '+page+' 页 ↗','Working group report · p. '+page+' ↗'))+'</p>'
  }
  return {views,controls,page,notes,citation,bump,keep,correlation}
})();
