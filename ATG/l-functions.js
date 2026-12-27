// The two languages share a single graph and the same source for each result.
(() => {
 'use strict';
 const families = {
   grand: {"track": 2, "state": "open", "label": ["Grand RH · GL(n)", "Grand RH · 标准自守 GL(n)"], "claim": ["Grand RH asks whether every nontrivial zero of every standard unitary cuspidal L-function lies on Re s = 1/2. Its GL(1) case over all number fields would suffice for the Weil case by induction.", "Grand RH 要求每个标准酉尖点 L 函数的非平凡零点都在 Re s = 1/2 上。GL(1) 包含酉 Hecke 特征，须单独保留纯范数幂的极点。"], "source": "https://hexagonmath.org/pdf/2612.04836v3#page=560"},
   regular: {"track": 2, "state": "proved", "label": ["Regular algebraic, polarizable", "正则代数且可极化"], "claim": ["Theorem 9.17 puts the zeros of the completed standard L-function on the critical line for regular algebraic, polarizable cuspidal representations in unitary normalization. It also covers pairs of such representations over the same field.", "正则代数且可极化的尖点表示，其完成标准 L 函数在酉归一化下的零点均在临界线。同一底域上两份这类表示的 Rankin–Selberg L 函数也满足该结论。"], "source": "https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/The-Birch-and-Swinnerton-Dyer-conjecture-for-abelian-varieties-over-number-fields-December-25-2026/paper.pdf#page=78"},
   maass: {"track": 2, "state": "focus", "label": ["Level-one Maass", "一级 Maass"], "claim": ["Fix a level-one Hecke–Maass cusp form. The first goal is to rule out zeros with Re s > 0.99 at every height. The full goal is Re s = 1/2 for every nontrivial zero. The regular algebraicity hypothesis of Theorem 9.17 fails here.", "固定一个 Hecke–Maass 尖点本征形式，证明其标准 L 函数的每个非平凡零点都满足 Re s = 1/2。它不满足定理 9.17 的正则代数性条件。第一步是证明所有高度上 Re s > 0.99 无零。"], "source": "https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/The-Birch-and-Swinnerton-Dyer-conjecture-for-abelian-varieties-over-number-fields-December-25-2026/paper.pdf#page=78"},
   elliptic: {"track": 3, "state": "proved", "label": ["Elliptic curves over ℚ", "ℚ 上椭圆曲线"], "claim": ["For every elliptic curve over ℚ, the nontrivial zeros lie on Re s = 1 in arithmetic coordinates. Shifting the argument by 1/2 puts the line at 1/2.", "所有有理椭圆曲线的非平凡零点都在算术直线 Re s = 1 上。酉归一化后，临界线为 1/2。"], "source": "https://github.com/openai/math/blob/82134501e62799757b9ca899d24403885c3dd1bf/lean/docs/386.md#scope"},
   cmcurve: {"track": 3, "state": "proved", "label": ["CM curves", "CM 曲线"], "claim": ["An elliptic curve over ℚ with complex multiplication belongs to both families. Its normalized L-function comes from a Hecke character of an imaginary quadratic field, or equivalently from the induced Weil representation.", "有理 CM 椭圆曲线是两边的共同子族，临界线结论由有理椭圆曲线 RH 给出。对酉化 CM 特征 ψ，L(E, s + 1/2) = L_K(s, ψ) = Lℚ(s, Ind ψ)。"], "source": "https://github.com/openai/math/blob/82134501e62799757b9ca899d24403885c3dd1bf/preprints/The-Riemann-hypothesis-for-elliptic-curves-over-Q-and-their-symmetric-powers-December-19-2026/build/main.tex#L47101-L47106"},
   weil: {"track": 1, "state": "bound", "label": ["Unitary Weil", "酉 Weil L 函数"], "claim": ["Under the inputs in §1.2, Liu’s Theorem 1.1 rules out zeros with Re s > 0.847513 at all heights. The critical-line assertion for the whole family remains open.", "在 Liu 第 1.2 节所列输入下，所有高度上 Re s > 0.847513 无零。全族的临界线结论仍待证。"], "source": "https://hexagonmath.org/pdf/2612.04836v3#page=7"},
   symmetric: {"track": 3, "state": "proved", "label": ["Symmetric powers", "高次对称幂"], "claim": ["For the mth symmetric power of an elliptic curve over ℚ, write u = s − m/2. Nontrivial zeros lie on Re u = 1/2. For CM curves with 4 dividing m, the completed function has simple poles at u = 0 and 1.", "令 u = s − m/2。非平凡零点在 Re u = 1/2 上。对 CM 曲线，当 4 整除 m 时，完成函数在 u = 0 和 1 处有单极点。"], "source": "https://github.com/openai/math/blob/82134501e62799757b9ca899d24403885c3dd1bf/preprints/The-Riemann-hypothesis-for-elliptic-curves-over-Q-and-their-symmetric-powers-December-19-2026/build/main.tex#L303-L325"},
   hecke: {"track": 1, "state": "bound", "label": ["Unitary Hecke", "酉 Hecke"], "claim": ["Liu’s bound also applies to these one-dimensional representations under the same assumptions. A pure imaginary power of the norm shifts all zeros vertically. A general infinite-order character can have different frequencies at different real embeddings.", "在 Liu 所列输入下，Re s > 0.847513 无零。有限阶特征乘范数纯虚幂只平移零点的高度。一般无穷型的临界线结论仍待证明。"], "source": "https://hexagonmath.org/pdf/2612.04836v3#page=7"},
   artin: {"track": 1, "state": "proved", "label": ["Finite-image Artin", "有限像 Artin"], "claim": ["In the open strip 0 < Re s < 1, all zeros and poles lie on Re s = 1/2. The completed function has a separate, stronger result.", "在 0 < Re s < 1 内，所有零点和极点均在 Re s = 1/2 上。"], "source": "https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/lean/ComparatorChallenges/HeckeArtin.lean#L102-L108", "scope": ["Zeros & poles", "零极点"]},
   cm: {"track": 1, "state": "proved", "label": ["CM characters", "CM 角特征"], "claim": ["Goel’s Theorem 4.2 covers unitary Hecke characters of imaginary quadratic fields, including the angular characters λ₄ₖ over ℚ(i).", "Goel 定理 4.2 覆盖虚二次域上的酉 Hecke 特征，包括 ℚ(i) 上的 λ₄ₖ。"], "source": "https://hexagonmath.org/2612.05101v1"},
   radial: {"track": 1, "state": "focus", "label": ["ℚ(√2) character ξ", "ℚ(√2) 第一角 ξ"], "claim": ["The first angular character has opposite frequencies at the two real embeddings. No single vertical shift removes both. The goal is to put all its nontrivial zeros on Re s = 1/2.", "要证明这个固定特征 ξ 的所有非平凡零点都在 Re s = 1/2。两个实嵌入给出的频率互为相反数，统一平移无法同时消去它们。"], "source": "https://hexagonmath.org/pdf/2612.04836v3#page=7"},
   finite: {"track": 1, "state": "proved", "label": ["Finite-order Hecke", "有限阶 Hecke"], "claim": ["These L-functions are holomorphic in the open critical strip. Every zero there lies on Re s = 1/2.", "在 0 < Re s < 1 内全纯，所有零点均满足 Re s = 1/2。"], "source": "https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/lean/ComparatorChallenges/HeckeArtin.lean#L66-L69"},
   grh: {"track": 1, "state": "proved", "label": ["Dirichlet L", "Dirichlet L 函数"], "claim": ["For every Dirichlet character, all zeros in the open critical strip lie on Re s = 1/2.", "所有 Dirichlet L 函数在开临界带内的零点均在临界线上。"], "source": "https://math.mit.edu/~drew/grh/"},
   erh: {"track": 1, "state": "proved", "label": ["Dedekind ζ", "Dedekind ζ 函数"], "claim": ["For every number field K, the zeros of ζ_K in the open critical strip lie on Re s = 1/2.", "若 ζ_K(s) = 0 且 0 < Re s < 1，则 Re s = 1/2。"], "source": "https://math.mit.edu/~drew/erh/"},
   rh: {"track": 1, "state": "proved", "label": ["Riemann ζ", "黎曼 ζ 函数"], "claim": ["Every nontrivial zero of the Riemann zeta function lies on Re s = 1/2.", "黎曼 ζ 函数的每个非平凡零点都在 Re s = 1/2 上。"], "source": "https://leanprover-community.github.io/blog/posts/riemann-hypothesis/"},
   holomorphy: {"track": 1, "state": "proved", "label": ["Completed Artin", "Artin 完成函数"], "claim": ["Let a be the multiplicity of the trivial representation. Multiplying the completed function by [s(s−1)]ᵃ gives an entire function, nonzero at 0 and 1, with all zeros on the critical line.", "设 a 是表示中平凡成分的重数。完成函数乘以 [s(s−1)]ᵃ 后是整函数，在 0 和 1 均非零，零点全在临界线。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-holomorphy-and-positive-interpolation-December-25-2026/build/main.tex#L142-L152", "scope": ["Endpoints", "端点与零点"]},
   rs: {"track": 2, "state": "proved", "label": ["Rankin–Selberg", "Rankin–Selberg"], "claim": ["Theorem 9.17 covers pairs of regular algebraic, polarizable cuspidal representations over the same field. All zeros of the completed product lie on Re s = 1/2 in unitary normalization.", "若 π 和 π′ 都是正则代数、可极化的尖点表示，完成的 L(s, π × π′) 在酉归一化下的所有零点都在 Re s = 1/2。"], "source": "https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/The-Birch-and-Swinnerton-Dyer-conjecture-for-abelian-varieties-over-number-fields-December-25-2026/paper.pdf#page=78", "scope": ["Subfamily", "限定子族"]},
   conjugate: {"track": 2, "state": "proved", "label": ["Conjugate forms", "共轭本征形式"], "claim": ["For the weight-two eigenforms in the theorem, applying an algebraic conjugation to the coefficients preserves the order of vanishing at the center.", "对定理中的权 2 尖点本征形式，系数取代数共轭后，解析秩不变。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/ConjugateEigenformRanks.lean", "scope": ["Rank", "解析秩"]},
   abelian: {"track": 3, "state": "proved", "label": ["Abelian varieties", "阿贝尔簇 A/K"], "claim": ["The L-function is zero-free for Re s > 1 and holomorphic near 1. Its order of vanishing there equals the rank of A(K). The strong Birch and Swinnerton-Dyer formula gives the leading coefficient. This leaves the full critical-line question open in general.", "L(A/K,s) 在 Re s > 1 无零，在 1 附近全纯。中心消失阶数等于 A(K) 的秩，首项系数由强 BSD 公式给出。一般情形的临界线结论仍待证明。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/docs/387.md", "scope": ["BSD", "强 BSD"]},
   twist: {"track": 3, "state": "proved", "label": ["Artin twists", "Artin 扭曲"], "claim": ["For an irreducible Artin twist, the order of vanishing at 1 equals the multiplicity of that representation in the complexified group of points over the extension.", "对不可约 Artin 扭曲，在 s = 1 的消失阶数等于相应表示在扩域后有理点群复化中的重数。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/EquivariantBSDRank.lean", "scope": ["Order", "中心阶"]},
   leading: {"track": 3, "state": "proved", "label": ["Leading terms", "扭曲首项"], "claim": ["The theorem gives the absolute value of the leading coefficient of the twist. For a rational-valued character, BSD over intermediate fields determines the coefficient itself.", "论文给出首项系数的绝对值。若特征标取有理值，可由中间域的 BSD 公式确定系数本身。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-twists-and-the-equivariant-Birch-and-Swinnerton-Dyer-conjecture-December-25-2026/README.md", "scope": ["Magnitude", "绝对值"]},
   satotate: {"track": 3, "state": "proved", "label": ["Sato–Tate", "Sato–Tate"], "claim": ["At primes of good reduction, normalized Frobenius conjugacy classes become equidistributed according to Haar measure on the corresponding Sato–Tate group.", "在良约化素处，归一化 Frobenius 的共轭类按相应 Sato–Tate 群的 Haar 测度等分布。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/SatoTate.lean", "scope": ["Distribution", "等分布"]},
   motive: {"track": 3, "state": "open", "label": ["Pure motives", "一般动机"], "claim": ["The first cohomology of an abelian variety gives its Hasse–Weil L-function. For general pure motives, analytic continuation, a functional equation and the critical-line property are conjectural.", "阿贝尔簇的一阶上同调给出 Hasse–Weil L 函数。更一般的纯动机也预期有相应的解析延拓、函数方程和临界线结论。"], "source": "https://people.maths.ox.ac.uk/horawa/math_678.pdf"},
   curve: {"track": 4, "state": "proved", "label": ["Curve ζ", "曲线 ζ"], "claim": ["Write T = q⁻ˢ. For a smooth projective geometrically connected curve over a finite field, every root of the zeta numerator has absolute value q⁻¹ᐟ². This is the line Re s = 1/2.", "写 T = q⁻ˢ。曲线 ζ 函数分子的根都满足 |T| = q⁻¹ᐟ²，恰好对应 Re s = 1/2。"], "source": "https://www.numdam.org/item/PMIHES_1980__52__137_0/"},
   sheaf: {"track": 4, "state": "proved", "label": ["Pure sheaves", "纯层与权重"], "claim": ["On a smooth projective curve over a finite field, a pure lisse sheaf of weight w has first cohomology of weight w + 1. The corresponding determinant has its zeros on Re s = (w + 1)/2.", "在有限域上的光滑射影曲线上，权为 w 的纯光滑层，其一阶上同调纯重 w + 1。因此相应行列式的根在算术直线 Re s = (w + 1)/2。"], "source": "https://www.numdam.org/item/PMIHES_1980__52__137_0/", "scope": ["Weights", "权重"]},
   functionfield: {"track": 4, "state": "proved", "label": ["Function field GL(r)", "函数域 GL(r)"], "claim": ["Over global function fields, the nontrivial zeros of standard unitary cuspidal L-functions lie on the critical line.", "标准酉尖点 L 函数的非平凡零点在临界线上。完整的有限像 Artin L 函数也有相应结论。"], "source": "https://www.laurentlafforgue.org/math/fulltext.pdf#page=159"},
   selberg: {"track": 5, "state": "open", "label": ["Selberg class", "Selberg 类"], "claim": ["This classification uses axioms on Dirichlet series, continuation, functional equations, coefficient growth and Euler products. The Riemann zeta function is one example. RH for the whole class is open.", "从 Dirichlet 级数、解析延拓、函数方程、系数增长和 Euler 乘积等条件出发。黎曼 ζ 是一个例子。全类 RH 仍待证。"], "source": "https://annals.math.princeton.edu/wp-content/uploads/annals-v173-n3-p04-p.pdf"}
 };
 const relations = [
   ["grand", "weil", "imply", ["If Grand RH holds, via GL(1)", "若成立，经 GL(1) 与诱导推出"], ["Would follow by induction from", "可由 Grand RH 经诱导推出"]],
   ["grand", "selberg", "context", ["Compare axioms", "按公理另行分类"], ["Check the axioms case by case", "需逐个核对公理"]],
   ["grand", "rs", "context", ["Pair two inputs", "两两配对另有条件"], ["Compare standard L-functions", "对照标准函数"]],
   ["regular", "grand", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["regular", "rs", "operation", ["Pair two such forms", "对两份符合条件的表示作配对"], ["Conditions on both inputs", "两份输入都要满足这些条件"]],
   ["regular", "conjugate", "context", ["Weight-two case", "权 2 的中心阶另有结论"], ["Compare the weight-two case", "权 2 情形对照"]],
   ["regular", "maass", "context", ["Outside Theorem 9.17", "超出定理 9.17 的例子"], ["Check regular algebraicity", "未满足的代数性条件"]],
   ["maass", "grand", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["maass", "radial", "context", ["Second test of the method", "同一方法的先行检验"], ["Main test of the method", "同一方法的主目标"]],
   ["elliptic", "regular", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["elliptic", "symmetric", "operation", ["Take symmetric powers", "取高次对称幂"], ["Start with a curve", "原曲线"]],
   ["elliptic", "abelian", "inclusion", ["Dimension one over ℚ", "维数一，底域为 ℚ"], ["Specialize to dimension one over ℚ", "取维数一且底域为 ℚ"]],
   ["cmcurve", "elliptic", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["cmcurve", "weil", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["cmcurve", "cm", "operation", ["Comes from a character", "来自虚二次域的 Hecke 特征"], ["Some induce CM curves", "部分特征诱导出 CM 曲线"]],
   ["weil", "grand", "match", ["Conjectural automorphy in higher rank", "高维不可约情形的自守对应仍是猜想"], ["Conjectural automorphy in higher rank", "高维不可约情形的自守对应仍是猜想"]],
   ["weil", "radial", "context", ["Open one-dimensional case", "待证的一维特例"], ["Bound for the larger family", "所属全族的无零界"]],
   ["weil", "holomorphy", "context", ["Finite image only", "仅限有限像的结论"], ["Allow infinite image", "一般酉表示可有无穷像"]],
   ["symmetric", "cm", "operation", ["Decompose in the CM case", "CM 情形可分解出角特征"], ["From some CM decompositions", "部分情形来自 CM 分解"]],
   ["hecke", "weil", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["hecke", "grand", "inclusion", ["Exactly GL(1)", "就是标准自守 GL(1)"], ["Set n = 1", "取 n = 1"]],
   ["artin", "weil", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["artin", "holomorphy", "context", ["Include the endpoints", "补全局部因子后看端点"], ["Check the open strip", "另看开带内零极点位置"]],
   ["artin", "twist", "operation", ["Twist by a representation", "用有限像表示扭曲几何对象"], ["Twisting representation", "用作扭曲的表示"]],
   ["cm", "hecke", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["cm", "radial", "context", ["Compare opposite real frequencies", "对照实二次域的相反频率"], ["Compare imaginary quadratic fields", "对照虚二次域的角特征"]],
   ["radial", "hecke", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["finite", "hecke", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["finite", "artin", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["grh", "finite", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["erh", "finite", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["rh", "grh", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["rh", "erh", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["rh", "selberg", "inclusion", ["Satisfies the axioms", "满足这组公理"], ["Basic example", "最基本的例子"]],
   ["abelian", "motive", "inclusion", ["Take first cohomology", "取一阶上同调"], ["Example from first cohomology", "一阶上同调的例子"]],
   ["abelian", "twist", "operation", ["Twist by a finite representation", "加入有限像 Galois 表示"], ["Untwisted object", "扭曲前的对象"]],
   ["abelian", "satotate", "context", ["Distribution at good primes", "看良素处的分布"], ["Source of the local data", "局部数据的来源"]],
   ["twist", "leading", "context", ["From order to magnitude", "从消失阶到首项大小"], ["Order at the center", "另看中心消失阶"]],
   ["motive", "regular", "context", ["When an automorphic realization exists", "有相应自守实现时可比较"], ["Compare expected properties", "对照动机的预期性质"]],
   ["motive", "curve", "context", ["Compare weights over finite fields", "对照有限域上的权重"], ["Expected weights over number fields", "对照数域上的预期权重"]],
   ["curve", "sheaf", "context", ["Use the constant sheaf", "分子来自常值层的一阶上同调"], ["Constant sheaf example", "常值层的例子"]],
   ["curve", "erh", "context", ["Number field analogue", "数域上的 ζ 函数"], ["Function field analogue", "函数域上的 ζ 函数"]],
   ["sheaf", "functionfield", "context", ["Compare local factors via Langlands", "朗兰兹对应下比较局部因子"], ["Compare local factors via Langlands", "朗兰兹对应下比较局部因子"]],
   ["functionfield", "grand", "context", ["Number field analogue", "数域上的对应问题"], ["Function field analogue", "函数域上的对照"]]
 ];
 const $=id=>document.getElementById(id);
 const chart=$('lf-chart'), paths=$('lf-paths'), card=$('lf-card'), detail=$('lf-detail');
 const index=$('lf-view').querySelector('.lf-index');
 const tracks=[['All','全部'],['Arithmetic','算术表示'],['Automorphic','自守表示'],['Geometry','算术几何'],['Function fields','函数域'],['Axioms','公理化理论']];
 const buttons=new Map(), layout={}, edges=[];
 const narrow=matchMedia('(max-width: 840px)');
 let selected='maass', track=0, lang=0;
 const say=(en,zh)=>lang?zh:en;
 function elem(tag,text,cls){
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   node.textContent=text;
   return node
 }
 function button(onclick){
   const b=elem('button','');
   b.type='button';
   b.onclick=onclick;
   return b
 }
 const rows=[
   ['grand'],['regular','maass'],['elliptic','cmcurve','weil'],
   ['symmetric','hecke','artin'],['cm','radial','finite'],
   ['grh','rh','erh'],['rs','selberg','holomorphy'],
   ['conjugate','abelian','twist'],['motive','satotate','leading'],
   ['curve','sheaf','functionfield']
 ];
 function focusTrack(n){
   track=n;
   [...index.children].forEach((v,i)=>v.setAttribute('aria-pressed',String(i===n)));
   for(const [id,node] of buttons)node.classList.toggle('lf-muted',!!n&&families[id].track!==n);
   for(const e of edges)e.p.classList.toggle('lf-muted',!!n&&families[e.from].track!==n&&families[e.to].track!==n)
 }

 function coreLabel(){
   $('lf-show').textContent=chart.classList.contains('lf-core')?say('Show all 27','显示全部 27 项'):say('Core only','仅看主干')
 }
 function showCore(only){
   chart.classList.toggle('lf-core',only);
   $('lf-show').setAttribute('aria-pressed',String(only));
   coreLabel();
   for(const [id,b] of buttons)b.hidden=only&&layout[id].row>5;
   redraw()
 }
 $('lf-show').onclick=()=>{
   const only=!chart.classList.contains('lf-core');
   focusTrack(0);
   if(only&&layout[selected].row>5)choose('maass',false);
   showCore(only)
 };
 tracks.forEach((name,i)=>{
   const go=button(()=>{
     const key=track===i?0:i;
     if(key)showCore(false);
     focusTrack(key);
     if(key){
       const first=[...buttons.values()].find(b=>Number(b.dataset.track)===key);
       first.scrollIntoView({block:'nearest'})
     }
   });
   go.dataset.track=i;
   if(i)go.append(elem('small','0'+i));
   go.append(elem('span',''));
   index.append(go)
 });
 rows.forEach((ids,row)=>ids.forEach((id,col)=>{
   const r=families[id], b=button(()=>choose(id,true));
   layout[id]={row,col};
   b.id='lf-'+id;
   b.className='lf-node';
   b.dataset.state=r.state;
   b.dataset.track=r.track;
   b.setAttribute('aria-controls','lf-card');
   b.style.gridRow=row+1;
   b.style.gridColumn=id==='grand'?'1 / -1':col+1;
   chart.append(b);
   buttons.set(id,b)
 }));
 // All families are in the same graph. Only selected long links use the
 // outside lanes, so they never need to run through an unrelated node.
 function edge(from,to,kind,forward,back){
   const p=document.createElementNS('http://www.w3.org/2000/svg','path');
   p.dataset.familyPair=from+'-'+to;p.dataset.kind=kind;
   const marker=kind;
   if(kind!=='context')p.setAttribute('marker-end','url(#lf-'+marker+')');
   paths.append(p);edges.push({from,to,kind,forward,back,p})
 }
 relations.forEach(args=>edge(...args));
 const ports={
   'elliptic-symmetric':[.68,.68],'symmetric-cm':[.68,.68],
   'hecke-weil':[.77,.20],'artin-weil':[.68,.68],
   'cm-hecke':[.81,.16],'finite-hecke':[.25,.84],'finite-artin':[.68,.68],
   'grh-finite':[.68,.24],'erh-finite':[.68,.68],
   'abelian-motive':[.25,.69],'abelian-satotate':[.66,.66]
 };
 function step(x,y,u,v){
   if(Math.abs(x-u)<.5)return 'M'+x+' '+y+'V'+v;
   const mid=(v+y)/2,r=Math.min(7,Math.abs(u-x)/2,Math.abs(v-y)/3);
   const dx=r*Math.sign(u-x),dy=r*Math.sign(v-y);
   return 'M'+x+' '+y+'V'+(mid-dy)+'Q'+x+' '+mid+' '+(x+dx)+' '+mid+
     'H'+(u-dx)+'Q'+u+' '+mid+' '+u+' '+(mid+dy)+'V'+v
 }
 function redraw(){
   if(!chart.clientWidth)return;
   const bounds=chart.getBoundingClientRect(),boxes={};
   for(const [id,b] of buttons){
     const box=b.getBoundingClientRect();
     boxes[id]={x:box.left-bounds.left,y:box.top-bounds.top,w:box.width,h:box.height}
   }
   for(const {from,to,kind,p} of edges){
     const a=boxes[from],b=boxes[to],f=layout[from],t=layout[to];
     const pair=from+'-'+to,hot=selected===from||selected===to;
     const special=kind==='match'||kind==='imply';
     const long=!special&&(Math.abs(f.row-t.row)>1||f.row===t.row&&Math.abs(f.col-t.col)>1);
     p.classList.toggle('lf-hot',hot);
     const fork=from==='regular'&&['rs','conjugate'].includes(to)||from==='artin'&&['holomorphy','twist'].includes(to);
     if(!a.w||!b.w||long&&!hot&&!fork){p.removeAttribute('d');continue}
     let d;
     if(special){
       const x=boxes.weil.x+boxes.weil.w*(kind==='match'?.035:.965);
       d=kind==='match'?'M'+x+' '+(a.y-1)+'V'+(b.y+b.h+4):'M'+x+' '+(a.y+a.h+1)+'V'+(b.y-4)
     }else if(pair==='maass-radial'){
       // The two open tests share a method, not an inclusion.
       const x=(a.x+a.w+boxes.weil.x)/2;
       d='M'+(a.x+a.w+2)+' '+(a.y+a.h/2)+'H'+x+'V'+(b.y+b.h/2)+'H'+(b.x+b.w+2)
     }else if(long){
       const right=f.col+t.col>2||f.col+t.col===2&&f.col===1;
       const dir=right?1:-1,margin=fork?(kind==='operation'?8:12):5,lane=right?bounds.width+margin:-margin;
       function lead(box,cell,other){
         if(cell.row===0||cell.col===(right?2:0))
           return [box.x+(right?box.w:0),box.y+box.h/2,0];
         const sign=cell.row<other.row?1:-1;
         return [box.x+box.w*.5,box.y+(sign>0?box.h:0),sign]
       }
       const [x,y,sign]=lead(a,f,t),[u,v,tail]=lead(b,t,f);
       const start=y+sign*4.5,end=v+tail*4.5;
       d='M'+(x+(sign?0:dir))+' '+(y+sign)+'V'+start+'H'+lane+'V'+end+
         'H'+(u+(tail?0:dir*3))+(tail?'V'+(v+tail*3):'')
     }else if(f.row===t.row){
       const dir=Math.sign(b.x-a.x);
       d='M'+((dir>0?a.x+a.w:a.x)+dir)+' '+(a.y+a.h/2)+'H'+((dir>0?b.x:b.x+b.w)-3*dir)
     }else{
       const [outgoing,incoming]=ports[pair]||[.5,.5];
       const dir=Math.sign(t.row-f.row),x=a.x+a.w*outgoing,u=t.row===0?x:b.x+b.w*incoming;
       d=step(x,a.y+(dir>0?a.h:0)+dir,u,b.y+(dir>0?0:b.h)-3*dir)
     }
     p.setAttribute('d',d)
   }
   for(const [id,from,to] of [['lf-power','elliptic','symmetric'],['lf-split','symmetric','cm']]){
     const a=boxes[from],b=boxes[to],label=$(id);
     label.style.left=(a.x+a.w*.68)+'px';
     label.style.top=((a.y+a.h+b.y)/2)+'px'
   }
 }

 function badge(id){
   const r=families[id];
   if(r.state==='bound')return say('Bound 0.847513','无零界 0.847513');
   if(r.state==='proved')return (r.scope?r.scope[lang]+' · ':'')+say('Proved','已证');
   return (id==='maass'?'0.99 · ':id==='radial'?'1/2 · ':'')+say('Open','待证')
 }
 function route(id){return '#l-functions/'+(lang?'zh/':'')+id}
 function open(id){
   selected=id;
   if(buttons.get(id).hidden)showCore(false);
   const r=families[id], near=new Set();
   card.dataset.state=r.state;
   card.dataset.track=r.track;
   const heading=elem('h3',r.label[lang]);
   heading.id='lf-heading';
   const refs=elem('div','','lf-refs');
   const source=elem('a',id==='grand'?say('Induction argument ↗','诱导论证 ↗'):
     id==='maass'?say('Theorem 9.17 ↗','定理 9.17 ↗'):say('View source ↗','查看原文 ↗'));
   source.href=r.source;
   refs.append(source);
   if(r.state==='focus'){
     const test=elem('a',say('See the missing estimate ↓','查看待证估计 ↓'));
     test.href='#problem';
     const map=elem('a',say('Locate in the research map ↑','在研究路线图中查看 ↑'));
     map.href=id==='maass'?'#map/maass':'#map/hecke';
     refs.append(test,map)
   }
   const related=elem('div','','lf-related');
   related.append(elem('h4',say('Connections','直接关系')));
   for(const e of edges){
     if(id!==e.from&&id!==e.to)continue;
     const f=id===e.from, key=f?e.to:e.from, other=families[key];
     near.add(key);
     const a=elem('a','');
     a.href=route(key);
     a.dataset.track=other.track;
     a.append(elem('span',(f?e.forward:e.back)[lang]),elem('strong',other.label[lang]));
     a.onclick=event=>{
       if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
       event.preventDefault();
       choose(key,true);
       detail.focus({preventScroll:true})
     };
     related.append(a)
   }
   card.replaceChildren(elem('span',tracks[r.track][lang],'lf-track-label'),elem('span',badge(id),'lf-status'),
     heading,elem('p',r.claim[lang],'lf-claim'),refs,related);
   detail.scrollTop=0;
   for(const [key,b] of buttons){
     b.setAttribute('aria-pressed',String(key===id));
     b.classList.toggle('lf-neighbor',near.has(key))
   }
   redraw()
 }
 function choose(id,scroll){
   focusTrack(0);
   open(id);
   history.replaceState(history.state,'',route(id));
   if(!scroll)return;
   if(narrow.matches){
     detail.focus({preventScroll:true});
     detail.scrollIntoView({block:'start'})
   }else buttons.get(id).scrollIntoView({block:'nearest'})
 }
 function translate(){
   $('l-functions').lang=say('en','zh');
   $('lf-lang').lang=say('zh','en');
   $('lf-lang').textContent=say('中文','English');
   $('lf-title').textContent=say('L-function families','L 函数关系图');
   $('lf-intro').textContent=say('Select a family to see its scope and sources. Orange marks open questions and partial bounds.','点击节点查看适用条件和原文。橙色标出待证问题和部分无零界。');
   index.setAttribute('aria-label',say('Highlight one family','突出一条主线'));
   [...index.children].forEach((b,i)=>b.lastChild.textContent=tracks[i][lang]);
   document.querySelectorAll('.lf-legend span').forEach((v,i)=>v.textContent=[
     say('Special → general','特例 → 一般族'),say('Construction','变换与构造'),say('Related result','相关结论')][i]);
   document.querySelector('.lf-caption').textContent=say('Each check applies only to the stated result. Select a node to reveal its longer connections. The two arrows between Weil and Grand RH have different hypotheses.','「已证」仅指所列结论。点击节点可显示跨层关系。酉 Weil 与 Grand RH 之间的两个箭头有不同前提。');
   const [up,down]=document.querySelectorAll('.lf-conditional span');
   up.textContent=say('↑ Conjecture','↑ 自守猜想');
   down.textContent=say('↓ If true','↓ 条件推论');
   up.title=say('Automorphy in higher rank is conjectural.','高维不可约情形的自守对应仍是猜想。');
   down.title=say('Grand RH implies the Weil assertion via GL(1) and induction.','Grand RH 通过 GL(1) 与诱导推出酉 Weil 的临界线结论。');
   $('lf-power').textContent=say('Symᵐ','取对称幂');
   $('lf-split').textContent=say('CM split','CM 分解');
   $('lf-back').textContent=say('Back to selected node ↑','回到所选节点 ↑');
   coreLabel();
   for(const [id,b] of buttons){
     const r=families[id];
     b.replaceChildren(elem('strong',r.label[lang]),elem('span',badge(id),'lf-status'));
     b.setAttribute('aria-label',[tracks[r.track][lang],r.label[lang],badge(id)].join(' · '))
   }
 }
 $('lf-back').onclick=()=>{
   const b=buttons.get(selected);
   b.focus({preventScroll:true});
   b.scrollIntoView({block:'center'})
 };
 $('lf-lang').onclick=()=>{
   lang=1-lang;
   translate();
   open(selected);
   history.replaceState(history.state,'',route(selected))
 };
 function readLink(){
   const match=location.hash.match(/^#l-functions\/(zh\/)?([a-z]+)$/);
   if(!match||!buttons.has(match[2]))return;
   lang=match[1]?1:0;
   focusTrack(0);
   translate();
   open(match[2]);
   requestAnimationFrame(()=>{
     const top=selected==='maass'||selected==='grand';
     const node=top?$('l-functions'):narrow.matches?detail:buttons.get(selected);
     node.scrollIntoView({block:top||narrow.matches?'start':'center',behavior:'instant'})
   })
 }
 $('lf-view').hidden=$('lf-lang').hidden=false;
 translate();
 focusTrack(0);
 open(selected);
 new ResizeObserver(redraw).observe(chart);
 addEventListener('hashchange',readLink);
 readLink()
})();
