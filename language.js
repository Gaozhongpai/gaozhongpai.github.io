// Localize an existing guide in place. In particular, do not replace the DOM
// of a running experiment, its controls, mathematical notation or citations.
(() => {
  const root = document.documentElement;
  const atg = !!document.getElementById('l-functions');
  const mast = document.querySelector('.mast');
  const button = document.createElement('button');
  button.className = 'site-language';
  button.type = 'button';
  if (atg) mast.querySelector('.menu').before(button);
  else mast.querySelector('nav').append(button);

  const localLinks = [...document.querySelectorAll('a[href^="./"]')]
    .filter(a=>a.pathname.endsWith('/') || a.pathname.endsWith('.html'))
    .map(element=>({element,path:element.getAttribute('href')}));
  const skip = 'script,style,noscript,pre,code,#l-functions,#guide-links,.guide-toggle,.site-language,.guide-short';
  const attributes = ['aria-label','aria-valuetext','alt','title'];
  const originals = new WeakMap();
  const normalize = s => s.trim().replace(/\s+/g,' ');
  // Numerical readouts change continuously as the reader moves a slider.
  const rules = [
    [/^The real reader uses ([\d.]+)\. The integer reader still does best by predicting zero\.$/,'实数读取器使用 $1。整数读取器仍以预测 0 为最佳。'],
    [/^The real reader uses ([\d.]+)\. The integer reader rounds up to one\.$/,'实数读取器使用 $1。整数读取器向上取整为 1。'],
    [/^([AB]\d) gets all 6 answers right\.$/,'$1 的 6 个回答全部正确。'],
    [/^([AB]\d) misses (\d) of 6\. Tied for best in ([AB])\.$/,'$1 在 6 个回答中错了 $2 个，并列 $3 组最佳。'],
    [/^([AB]\d) misses (\d) of 6\. Best in ([AB]) misses (\d)\.$/,'$1 在 6 个回答中错了 $2 个。$3 组最佳模型错了 $4 个。'],
    [/^(Blue|Red|\d+), (in)?correct$/,(_,v,bad)=>(guideChinese[v]||v)+'，'+(bad?'错误':'正确')],
    [/^With squared cofactors, the exponent tracks β\. 2β − 1 = (.+)\.$/,'用余因子的平方加权，指数随 β 变化。2β − 1 = $1。'],
    [/^([\d.]+)( on the critical line)?, exponent (.+)$/,(_,b,line,e)=>b+(line?' 在临界线上':'')+'，指数 '+e],
    [/^(.+λ\(.+) \(omitted\)$/,'$1（已略去）'],
    [/^The first window covers (.+) through (.+) and sums to (.+)\. The next covers (.+) through (.+) and sums to (.+)\. The incoming integer (.+) has weight zero\.$/,'前一窗口从 $1 到 $2，和为 $3。后一窗口从 $4 到 $5，和为 $6。新进入的整数 $7 权重为零。'],
    [/^(.+), least signed value (.+), cost (.+) times the cost for one direction$/,'$1，带符号的最小值为 $2，代价是单个方向的 $3 倍'],
    [/^The ratio of the two leading kernel eigenvalues is (.+)\. The selected eigenvalues are (.+) and (.+)\. Both coordinate tests are zero\. The least signed value is (.+)\.$/,'核的前两个特征值之比为 $1。选中的特征值是 $2 和 $3。两个坐标方向的检验值均为零。带符号的最小值为 $4。'],
    [/^Run (\d+) · (Better|Worse|Unclear) from samples$/,(_,n,x)=>'第 '+n+' 次 · 样本判断'+verdict[x]],
    [/^Run (\d+)\. (Better|Worse|Unclear) compared with fixed\.$/,(_,n,x)=>'第 '+n+' 次。与固定方案相比'+verdict[x]],
    [/^Fixed ([\d.]+) \/ Combined (.+)$/,'固定 $1 / 联合 $2'],
    [/^Fixed ([\d.]+) \/ Spectral only (.+)$/,'固定 $1 / 仅用谱项 $2'],
    [/^The simulator gives (a reduction|an increase) of ([\d.]+)\. The sample (.+)$/,(_,dir,x,claim)=>'模拟结果'+(dir==='a reduction'?'减少':'增加')+x+'。'+(claim.startsWith('still')?'样本与两种排序都相容，两种训练规则都可能胜出。':'整个置信区域内，样本都支持相同的排序。')],
    [/^32 individual intervals for the cost at (.+) pairs\..*Median width (.+)\.$/,'$1 对样本的 32 个代价区间均包含真值 0.1516，且不含零。区间宽度中位数为 $2。'],
    [/^After (\d+) steps?, the worst expected regret .* is ([\d.]+) with randomization\.$/,'经过 $1 步，在两组同价特征之间随机选择时，最坏情况下的期望遗憾为 $2。'],
    [/^At (.+) confidence real predictions save (.+), integer predictions save (.+)\.$/,'置信度为 $1 时，实数预测节省 $2，整数预测节省 $3。'],
    [/^Layout (\d+) of (\d+)$/,'布局 $1 / $2'],
    [/^Mean loss ([\d.]+)\. Choose a second.*/,'平均损失 $1。再选一个位置进行交换，或再次点击第一个位置取消。'],
    [/^Mean loss ([\d.]+)\. One reader.*/,'平均损失 $1。一个读取器完全拟合。这是八种最优布局之一。'],
    [/^Mean loss ([\d.]+)\. Neither reader.*/,'平均损失 $1。两个读取器都不能完全拟合。试着让每列恰好有一个 x 指标。'],
    [/^(x\dy\d), (table|transpose), row (\d), column (\d)$/,(_,term,side,i,j)=>term+'，'+(side==='table'?'原表':'转置表')+'，第 '+i+' 行第 '+j+' 列'],
    [/^(.+² = [\d.]+)\. On the curve\..*/,'$1。在边界上，选择合适的宽度可以精确恢复。'],
    [/^(.+² = [\d.]+)\. Inside the curve\..*/,'$1。在曲线内，随着网格增大，最优平均损失趋于 ½。'],
    [/^(.+² = [\d.]+)\. Outside the curve\..*/,'$1。在曲线外，合适的宽度可以精确恢复两张表。'],
    [/^(α \+ ω = .+)\. Rank and counting.*/,'$1。只需用秩和计数。'],
    [/^(α \+ ω = .+)\. The loss bound.*/,'$1。损失界用到假设 (G)。'],
    [/^(α \+ ω = .+)\. A full set.*/,'$1。用齐 d 个乘积即可。'],
    [/^(α \+ ω = .+)\. The general construction.*/,'$1。一般构造用到 (G) 中的几何引理 V。'],
    [/^Falls (.+)$/,'下降 $1'], [/^Rises (.+)$/,'上升 $1'],
    [/^Both fall for angles strictly between (.+) and (.+) \(endpoints rounded\)\. The width test gives (.+)\.$/,'角度严格介于 $1 和 $2 之间时两者都下降（端点已四舍五入）。宽度检验给出 $3。'],
    [/^The two widths sit on the boundary\. The width test gives (.+)\.$/,'两个宽度恰在边界上。宽度检验给出 $1。'],
    [/^The two widths lie outside the curve\. The width test gives (.+)\.$/,'两个宽度落在曲线外。宽度检验给出 $1。'],
    [/^Average of the (\d+) scenes that send (\d)\.$/,'发送 $2 的 $1 个场景的平均值。'],
    [/^Only one scene sends (\d)\.$/,'只有一个场景发送 $1。'],
    [/^Yes in (\d) of (\d) possible scenes\.$/,'$2 种可能场景中有 $1 种亮度相同。'],
    [/^Left and right pixel brightness (.+) and (.+)$/,'左右像素亮度分别为 $1 和 $2'],
    [/^(.*)\. Shared loss (.+), separate loss (.+)\. The sharing cost is (.+)\.$/,(_,s,a,b,g)=>(s.startsWith('Save')?'记录两盏灯的亮度是否一致。':s.startsWith('Single')?'单独标记最亮或最暗的场景。':'两种最佳编码打平。')+'共享损失 '+a+'，独立损失 '+b+'。共享代价为 '+g+'。'],
    [/^(.+) selected\. Pick any outlined bit to swap\.$/,'已选 $1。选择任一带边框的比特交换。'],
    [/^(.+) crossings\. The budget allows 3\.$/,'$1 次跨越。预算允许 3 次。'],
    [/^Only (.) fits\. Give a second.*/,'只有 $1 符合。把另一个读取器的一个私有比特放回列中。'],
    [/^Only (.) fits\. Each hatched.*/,'只有 $1 符合。每个斜线比特让代价乘以四。把两个 a 比特移到列中。'],
    [/^No reader fits\. Each hatched.*/,'没有读取器符合。每个斜线比特让代价乘以四。把两个 a 比特移到列中。'],
    [/^The hardest hit .*? (\d+) strips\..*/,'损失最大的读取器错过了 $1 条。能把最大损失降到 3/8 吗？'],
    [/^Strip (.+)\. Skips (.)\. Switch to skipping (.)\.$/,'第 $1 条跳过 $2。点击改为跳过 $3。']
  ];
  const verdict = {Better:'更好', Worse:'更差', Unclear:'尚不确定'};
  function translate(raw) {
    const key = normalize(raw);
    if (!/[a-z]{2}/i.test(key)) return raw;
    let copy = Object.hasOwn(guideChinese,key) ? guideChinese[key] : null;
    if (!copy) {
      const rule = rules.find(([pattern]) => pattern.test(key));
      if (!rule) return raw;
      copy = key.replace(...rule);
    }
    return raw.replace(raw.trim(), () => copy);
  }

  function update(node, attr) {
    const text = attr ? node.getAttribute(attr) : node.data;
    if (!text) return;
    const before = originals.get(node)?.[attr];
    if (before && text === before.zh) return;
    const copy = translate(text);
    const zh = !attr && node.parentElement?.closest('.headline h1') ? copy.trim() : copy;
    if (!before && zh === text) return;
    if (!originals.has(node)) originals.set(node, {});
    originals.get(node)[attr] = {en:text, zh};
    if (attr) node.setAttribute(attr, zh);
    else node.data = zh;
  }
  function visit(node, zh) {
    if (node.nodeType !== 1 && node.nodeType !== 3) return;
    if ((node.nodeType === 1 ? node : node.parentElement)?.closest(skip)) return;
    if (!zh) {
      for (const [attr,copy] of Object.entries(originals.get(node)||{})) {
        if (attr) node.setAttribute(attr,copy.en);
        else node.data = copy.en;
      }
      originals.delete(node);
    } else if (node.nodeType === 3) update(node,'');
    else for (const attr of attributes) if (node.hasAttribute(attr)) update(node,attr);
    for (const child of node.childNodes) visit(child,zh);
  }
  // Scope live translation to text and accessibility labels, never plot coordinates.
  const observer = new MutationObserver(changes => {
    for (const change of changes) {
      if (!change.target.isConnected) continue;
      if (change.type === 'childList') {
        for (const node of change.addedNodes) if (node.isConnected) visit(node,true);
      } else if (change.type === 'characterData') visit(change.target,true);
      else if (!change.target.closest(skip)) update(change.target,change.attributeName);
    }
  });
  function setLanguage(zh, initial = false) {
    observer.disconnect();
    root.lang = zh ? 'zh-Hans' : 'en';
    button.lang = zh ? 'en' : 'zh-Hans';
    button.textContent = zh ? 'EN' : '中文';
    button.title = zh ? 'Read in English' : '切换到中文';
    button.setAttribute('aria-label',button.title);
    visit(document.querySelector('title'),zh);
    visit(document.body,zh);
    for (const link of localLinks) {
      if (window.tgPageHref) link.element.href = window.tgPageHref(link.path, zh);
      else if (zh) link.element.search = '?lang=zh';
      else link.element.setAttribute('href',link.path);
    }
    dispatchEvent(new CustomEvent('guide:language',{detail:{zh, initial}}));
    if (zh) observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:attributes});
  }
  function switchLanguage(zh) {
    const url = new URL(location.href);
    if (zh) url.searchParams.set('lang','zh');
    else url.searchParams.delete('lang');
    history.replaceState(history.state,'',url);
    setLanguage(zh);
  }
  button.addEventListener('click',()=>switchLanguage(!root.lang.startsWith('zh')));
  const initialZh = new URLSearchParams(location.search).get('lang')==='zh';
  if (!window.tgPageHref) {
    setLanguage(initialZh,true);
    return;
  }

  // Direct links keep their own language. When traversing this tab's history,
  // retain the language the reader last saw, even if a page was frozen.
  const key = 'TensorGeometry.language';
  function remembered(zh) {
    try {
      const saved = sessionStorage.getItem(key);
      return saved === null ? zh : saved === 'zh';
    } catch { return zh; }
  }
  addEventListener('guide:language', ({detail}) => {
    try { sessionStorage.setItem(key, detail.zh ? 'zh' : 'en'); } catch {}
  });
  addEventListener('pageshow', e => {
    const zh = root.lang.startsWith('zh');
    if (e.persisted && remembered(zh) !== zh) switchLanguage(!zh);
  });
  const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  if (back && remembered(initialZh) !== initialZh) switchLanguage(!initialZh);
  else setLanguage(initialZh,true);
})();
