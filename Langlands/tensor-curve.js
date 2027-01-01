/* The diagram uses the point count of E at p. Its angles do not come from the period. */
const TensorCurve = (() => {
 const root='https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/preprints/The-arithmetic-tensor-curve-December-30-2026/';
 const title=()=>tr('算术张量曲线','The arithmetic tensor curve');
 const sources=()=>[
   [root+'guide/guide.tex#L88-L111',tr('导读 · 标记位置与周期','Guide · Marked positions and periods')],
   [root+'guide/guide.tex#L215-L260',tr('构造 · 运动群与局部比较','Construction · Motions and local comparison')],
   [root+'guide/guide.tex#L591-L621',tr('运动群的结构与局部化','Structure and localization of the group of motions')],
   [root+'VIII/paper.tex#L206-L246',tr('第八篇 · 局部与全局互反','Part VIII · Local and global reciprocity')],
   [root+'guide/guide.tex#L900-L912',tr('导读 · 一般线性群的函子性','Guide · Functoriality for GLₙ')],
   [root+'guide/guide.tex#L1137-L1147',tr('一个应用 · 综合算术上同调','An application of synthetic arithmetic cohomology')]
 ];
 const link=()=>'<button type="button" class="details" data-panel="atc">'+tr('算术张量曲线 · 两圈和对称平方','Tensor curve · Two laps vs. symmetric square')+'</button>';

 function dial(square){
   const ray=color=>`<g class="tensor-ray"><path d="M0 0H72" stroke="${color}" stroke-width="2.5"/><circle cx="72" r="5" fill="${color}"/></g>`;
   return `<svg viewBox="-101 -94 202 188" aria-hidden="true">
    <circle r="72" fill="white" stroke="#9db4d7" stroke-width="1.5"/>
    <path d="M-81 0H81 M0 -81V81" stroke="#cdd9e8" stroke-dasharray="3 3"/>
    ${ray('var(--blue)')}${ray('#397cdf')}
    ${square?'<path d="M0 0H72" stroke="var(--red)" stroke-width="2.5"/><circle cx="72" r="5" fill="var(--red)"/><text x="66" y="-12" fill="var(--red)">1</text>':''}
    <text x="-71" y="-12" fill="var(--blue)" visibility="hidden" class="multiplicity">×2</text>
    <circle r="3" fill="var(--ink)"/>
   </svg>`;
 }

 function open(el){
   let key=s.curve,p=s.p,mode=s.i===3&&s.orbit===6?2:s.i===3&&s.orbit===1?0:1;
   let running=!motion.matches,elapsed=0,last=0,request=0,atEnd=false,paint;
   const labels=[tr('一圈','One lap'),tr('两圈','Two laps'),tr('对称平方','Symmetric square')];
   const choices=(id,label,items)=>`<div role="group" aria-label="${label}" class="quickChoice">${items.map(([k,name])=>`<button type="button" data-${id}="${k}">${name}</button>`).join('')}</div>`;
   el.innerHTML=`<p>${tr('在 ℚ 的算术张量曲线上，每个素数 p 标记一条周期为 log p 的闭轨，无穷处是固定点。固定 p，再换一条椭圆曲线 E。周期不变，为什么转角会变？','On the arithmetic tensor curve for ℚ, each prime p marks a closed orbit of period log p. The place at infinity stays fixed. Keep p and change the elliptic curve E. Why can the angle change while the period stays the same?')}</p>
   <div class="tensor-lab">
    <div class="tensor-inputs">
     ${choices('model',tr('椭圆曲线','Elliptic curve'),Object.entries(Models.curves).map(([k,v])=>[k,v.letter]))}
     ${choices('prime',tr('好素数','Good prime'),[...new Set([...primeMenu,p])].sort((a,b)=>a-b).map(q=>[q,q]))}
    </div>
    <p class="tensor-count"></p>
    ${choices('op',tr('选择运算','Operation'),labels.map((v,i)=>[i,v]))}
    <div class="tensor-result" aria-live="polite" aria-atomic="true"></div>
    <div class="tensor-playback">
      <button type="button" data-run></button>
      <button type="button" data-replay>${icon('reset')}${tr('重播','Replay')}</button>
      <span class="lap-progress" aria-hidden="true"></span>
    </div>
   </div>
   <p>${tr('数点给出迹 aₚ。两个根 α、β 的和是 aₚ，积是 p。绕两圈只把两个根分别平方。对称平方只绕一圈，却多了中间项 αβ，所以迹恰好多 p。','Counting points gives the trace aₚ. The two roots α and β add to aₚ and multiply to p. Two laps square each root. The symmetric square takes just one lap but includes the extra product αβ, so its trace is larger by exactly p.')}</p>
   <div class="glossary tensor-notes">
    <details><summary>${tr('为什么时间是对数？','Why logarithmic time?')}</summary>
     <p>${tr('走两圈，时间加倍。对应的数从 5 变成 5²。对数把这两件事连了起来。','Two laps double the time, while the arithmetic label goes from 5 to 5². A logarithm makes those rules agree.')}</p>
     <p class="math">log 25 = log 5 + log 5 ≈ 3.219</p>
     <p>${tr('先看有限域上的直觉。若取五次方交换两个点，每步用时 log 5，两步后才回到原点。OpenAI 的导读从这个例子背后的规律出发。在有理数的算术张量曲线上，标记素数对应的闭轨周期是 log p。这个周期本身并不能告诉我们曲线上有几个点。','Over a finite field, suppose the fifth-power map swaps two points. Give each step time log 5. The return takes two steps. OpenAI’s guide uses this picture to motivate the number field construction. Over the rationals each marked prime orbit has period log p. Its period alone does not determine the point count.')}</p>
    </details>
    <details><summary>${tr('这个圆画的是什么？','What does the circle show?')}</summary><p>${tr('蓝点标出两个根的方向。一圈时除以 √p，两圈或取对称平方时除以 p，所有点就都落在单位圆上。橙点是 αβ/p = 1。两个蓝点重合时仍算两次。动画只演示方向，数学读数取自完整的回归。','Blue dots show the directions of the roots or their squares. Divide the roots by √p and the products by p to put them on the unit circle. The orange dot is αβ/p = 1. Coincident blue dots still count twice. The motion is illustrative. Only the completed return gives the reading.')}</p></details>
    <details><summary>${tr('两条曲线有什么区别？','Why are there two curves?')}</summary><p>${tr('椭圆曲线 E 给出要数的点。OpenAI 的算术张量曲线把所有素数处的数据放在一个带时间流的空间里。这里的曲线比通常的代数曲线更抽象，数学上用保留对称信息的商叠来描述。标记位置的闭轨实现了 Deninger 图景的一部分。Scholze 图中的管面与这个构造的局部关系仍待证明。','The elliptic curve E supplies the points we count. OpenAI’s arithmetic tensor curve organizes data at all primes in one space with a time flow. This is more abstract than an ordinary algebraic curve. It is a quotient stack, a space that remembers symmetries. The marked orbits realize part of Deninger’s picture. A local comparison with the Fargues–Fontaine geometry in Scholze’s sketch remains open.')}</p></details>
    <details><summary>${tr('张量和上同调各做什么？','Where do tensors and cohomology enter?')}</summary><p>${tr('构造从渐近张量几何出发。先选定一套衡量张量代价的规则，用它约束各处的取值，再把相容的取值组织成曲线。综合算术上同调在论文中还有另一项用途。例如导读用它借助 Selmer 群的维数给出秩的上界。','The construction starts with asymptotic tensor geometry. A rule for measuring the cost of a tensor constrains evaluations at different places. Compatible evaluations help build the curve. Synthetic arithmetic cohomology also has a distinct use in the papers. In one application it bounds a rank in terms of the dimension of a Selmer group.')}</p></details>
    <details><summary>${tr('从一次回归到全局互反','From one return to global reciprocity')}</summary>
     <p>${tr('椭圆曲线的例子来自模性定理。系列论文第八篇研究更一般的对应。比较时要统一尺度。比如素数 5 处，我们数点得到 −2，把两根缩到单位圆后，迹就是 −2/√5。','Our elliptic curve example uses the modularity theorem. Part VIII studies a more general correspondence. Match the scales first. At 5 our count gives −2. Scaling both roots to the unit circle gives trace −2/√5.')}</p>
     <p>${tr('对数域 F，有限处 v 的周期是 log N(v)。运动群 Z<sub>F</sub> = ℝ × K<sub>F</sub> 同时记录时间和紧群给出的对称性。紧群 K<sub>F</sub> 映满绝对伽罗瓦群。一个表示把运动变成矩阵。闭轨回归给出共轭类，换基不会改变迹。','For a number field F the period at a finite place v is log N(v). The group of motions Z<sub>F</sub> = ℝ × K<sub>F</sub> records time and a compact group of symmetries. The compact group K<sub>F</sub> maps onto the absolute Galois group. A representation turns motions into matrices. A return gives a conjugacy class, so the trace is independent of basis.')}</p>
     <p>${tr('第八篇的互反定理将 Z<sub>F</sub> 的 n 维不可约酉表示与 GLₙ(𝔸<sub>F</sub>) 的酉尖点自守表示按同构类一一配对。正向回归 g 提升算术 Frobenius。在非分歧处，系数 V<sub>π</sub> 在 g 上与对偶参数在 g⁻¹ 上有相同的特征值。','Part VIII pairs irreducible n-dimensional unitary representations of Z<sub>F</sub> with unitary cuspidal automorphic representations of GLₙ(𝔸<sub>F</sub>), up to isomorphism. A positive return g lifts arithmetic Frobenius. At an unramified place the coefficient V<sub>π</sub> at g and its dual parameter at g⁻¹ have the same eigenvalues.')}</p>
     <p>${tr('对称平方是另一步。Gelbart 和 Jacquet 的提升把各处的三元组拼成一个 GL₃ 自守表示。第八篇给出更一般的 GLₙ 转移。转移后参数不可约，当且仅当所得表示仍为尖点表示。曲线 A 有复乘，对称平方会分解。','Taking the symmetric square is a separate step. The Gelbart–Jacquet lift realizes the triples together on GL₃. Part VIII gives a more general transfer for general linear groups. The result is cuspidal exactly when the new parameter is irreducible. Curve A has complex multiplication, so its symmetric square decomposes.')}</p>
    </details>
   </div>
   <section class="references"><h3>OpenAI · The arithmetic tensor curve</h3>${sources().map(a=>cite(...a)).join('')}</section>`;
   const lab=el.querySelector('.tensor-lab');
   const play=lab.querySelector('[data-run]'),progress=lab.querySelector('.lap-progress');
   function tick(now){
     request=0;
     if(!lab.isConnected||!dlg.open||!running)return;
     if(last)elapsed+=Math.min(.25,(now-last)/1000);
     last=now;
     paint();
     request=requestAnimationFrame(tick);
   }
   function setPlaying(on){
     if(on&&atEnd)elapsed=0;
     running=on;last=0;
     play.innerHTML=icon(on?'pause':'play')+(on?tr('暂停','Pause'):tr('播放','Play'));
     cancelAnimationFrame(request);
     if(on)request=requestAnimationFrame(tick);
   }
   function render(){
     const o=Models.orbit(key,p),{N,a,degrees,period,twice,sym2}=o;
     const trace=[a,twice,sym2][mode],laps=mode===1?2:1;
     const formula=['α + β = aₚ','α² + β² = aₚ² − 2p','α² + αβ + β² = aₚ² − p'][mode];
     const scale=mode===0?Math.sqrt(p):p;
     for(const [id,value] of Object.entries({model:key,prime:p,op:mode})){
       for(const b of lab.querySelectorAll('[data-'+id+']'))b.setAttribute('aria-pressed',b.dataset[id]===String(value));
     }
     lab.querySelector('.tensor-count').textContent=Models.curves[key].eq+'   ·   aₚ = '+p+' + 1 − '+N+' = '+num(a)+'   ·   θ ≈ '+num(degrees,1)+'°';
     lab.querySelector('.tensor-result').innerHTML=`${dial(mode===2)}
       <div><small>${labels[mode]} · t = ${laps===2?'2 ':''}log ${p} ≈ ${num(laps*period,3)}</small>
       <strong>${formula} = ${num(trace)}</strong>
       <span>${tr('归一化迹','Normalized trace')} ≈ ${num(trace/scale,3)}</span>
       <small>${tr('两圈与对称平方的迹分别为 ','Two laps and Sym² give ')}${num(twice)}${tr(' 和 ',' and ')}${num(sym2)}${tr('。','.')}</small></div>`;
     const rays=lab.querySelectorAll('.tensor-ray'),count=lab.querySelector('.multiplicity');
     const operation=['one','twice','sym2'][mode];
     elapsed=running?0:2.65*period*laps;
     paint=()=>{
       const {angle,step}=Models.orbitFrame(o,operation,elapsed);
       atEnd=step===laps;
       const deg=angle*180/Math.PI;
       rays[0].setAttribute('transform','rotate('+(-deg)+')');
       rays[1].setAttribute('transform','rotate('+deg+')');
       count.setAttribute('visibility',a===0&&step===laps&&mode!==0?'visible':'hidden');
       progress.textContent=tr('圈数 ','Laps ')+num(step,2)+' / '+laps;
     };
     paint();
   }
   lab.addEventListener('click',e=>{
     const b=e.target.closest('button');
     if(!b)return;
     if(b.hasAttribute('data-run')){setPlaying(!running);return}
     if(b.hasAttribute('data-replay')){elapsed=0;paint();setPlaying(true);return}
     if(b.dataset.model)key=b.dataset.model;
     if(b.dataset.prime)p=+b.dataset.prime;
     if(b.dataset.op!=null)mode=+b.dataset.op;
     render();
   });
   render();setPlaying(running);
 }
 return {title,sources,link,open};
})();
