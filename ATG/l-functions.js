// The two languages share a single graph and the same source for each result.
(() => {
 'use strict';
 const revision='9924a353b78b2920c20fdf585ae0e302d6206451';
 const gln='https://github.com/constantterm/gln/blob/'+revision+'/';
 const theorem=lines=>gln+'Results/Main.lean#L'+lines;
 const definition=lines=>gln+'Challenge.lean#L'+lines;
 const standard=[definition('22044-L22065'),'Standard L-functions in Lean','Lean 中的标准 L 函数'];
 const poles=[definition('21805-L21812'),'Norm characters and poles','范数特征与极点'];
 const paper='paper-v8.pdf#page=';
 const theorem917=['https://raw.githubusercontent.com/openai/math/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/The-Birch-and-Swinnerton-Dyer-conjecture-for-abelian-varieties-over-number-fields-December-25-2026/paper.pdf#page=78','OpenAI · Theorem 9.17','OpenAI · 定理 9.17'];
 const families = {
   grand: {
     track:2, state:'external', label:['Standard GL(n)','标准 GL(n)'], scope:['All number fields','所有数域'],
     claim:['For every unitary cuspidal representation of GL(n) over a number field, all zeros of its pole-cleared completed standard L-function lie on Re(s) = ½. This includes non-algebraic representations.',
       '对任意数域上 GL(n) 的酉尖点表示，标准完成 L 函数消去极点后的全部零点都在 Re(s) = ½ 上。范围包括非代数型表示。'],
     note:['Standard L-functions control each form. The pair theorem controls mixed prime sums. The paper uses both to measure the cost of changing a sign.',
       '标准 L 函数给出单个形式的估计，配对定理给出混合素数和的估计。论文据此计算改变符号所需的最小误差。'],
     refs:[[theorem('132-L139'),'Standard and pair theorems','标准与配对定理'],standard],
     study:[[paper+79,'Paper · A fixed family of forms','论文 · 固定多个形式']]
   },
   regular: {
     track:2, state:'cited', label:['Regular algebraic, polarizable','正则代数且可极化'], scope:['Theorem 9.17','定理 9.17'],
     claim:['OpenAI’s Theorem 9.17 treats regular algebraic, polarizable cuspidal representations over a totally real or CM field. In unitary normalization, the completed standard and pair L-functions have zeros only on Re(s) = ½.',
       'OpenAI 定理 9.17 适用于全实域或 CM 域上正则代数且可极化的尖点表示。在酉归一化下，标准 L 函数及同一底域上两份此类表示的 Rankin–Selberg L 函数完成后，零点都在 Re(s) = ½ 上。'],
     refs:[theorem917]
   },
   maass: {
     track:2, state:'case', label:['Maass forms','Maass 形式'], scope:['GL(2)','GL(2)'],
     claim:['The level-one weight-zero Hecke–Maass cusp eigenforms in the paper have entire completed L-functions with all zeros on Re(s) = ½. Either parity is allowed.',
       'Grand RH 涵盖一级、权零的 Hecke–Maass 尖点本征形式，奇偶两种情形都适用。完成 L 函数没有极点，所有零点都在 Re(s) = ½ 上。'],
     note:['For weight-zero Maass newforms over ℚ at any level, the exact Laplace eigenvalue 1/4 singles out the irreducible even two-dimensional Artin case.','在 ℚ 上任意级的权零 Maass 新形式中，拉普拉斯本征值恰为 1/4 时对应偶的二维不可约 Artin 表示。'],
     refs:[[theorem('152-L155'),'The eigenvalue 1/4 case','本征值 1/4 的情形'],[definition('24986-L25016'),'Hecke normalization','Hecke 归一化']],
     study:[[paper+2,'Paper · Theorem 1','论文 · 定理 1'],['#family','Cost across many forms','多个形式的共同代价']]
   },
   elliptic: {"track": 3, "state": "cited", "label": ["Elliptic curves over ℚ", "ℚ 上椭圆曲线"], "claim": ["For every elliptic curve over ℚ, the nontrivial zeros lie on Re s = 1 in arithmetic coordinates. Shifting the argument by 1/2 puts the line at 1/2.", "所有有理椭圆曲线的非平凡零点都在算术直线 Re s = 1 上。酉归一化后，临界线为 1/2。"], "source": "https://github.com/openai/math/blob/82134501e62799757b9ca899d24403885c3dd1bf/lean/docs/386.md#scope"},
   cmcurve: {"track": 3, "state": "cited", "label": ["CM curves", "CM 曲线"], "claim": ["An elliptic curve over ℚ with complex multiplication belongs to both families. Its normalized L-function comes from a Hecke character of an imaginary quadratic field, or equivalently from the induced Weil representation.", "有理 CM 椭圆曲线是两边的共同子族，临界线结论由有理椭圆曲线 RH 给出。对酉化 CM 特征 ψ，L(E, s + 1/2) = L_K(s, ψ) = Lℚ(s, Ind ψ)。"], "source": "https://github.com/openai/math/blob/82134501e62799757b9ca899d24403885c3dd1bf/preprints/The-Riemann-hypothesis-for-elliptic-curves-over-Q-and-their-symmetric-powers-December-19-2026/build/main.tex#L47101-L47106"},
   weil: {
     track:1, state:'derived', label:['Unitary Weil','酉 Weil 表示'],
     claim:['For a continuous finite-dimensional unitary representation of the Weil group of a number field, Brauer induction gives a quotient of products of unitary Hecke L-functions over extensions. By GL(1), zeros and poles in 0 < Re s < 1 can occur only on Re(s) = ½.',
       '对数域的连续有限维酉 Weil 表示，Brauer 诱导把 L 函数写成若干有限扩域上酉 Hecke L 函数乘积的商。由 GL(1) 情形，开带 0 < Re s < 1 内的零点和极点只能在 Re(s) = ½ 上。'],
     note:['Negative exponents can occur. This argument alone does not give holomorphy. Finite-image representations also have the stronger Artin correspondence.',
       '诱导公式中可出现负指数。仅凭这一步不能推出全纯性。有限像情形还可以用更强的 Artin 对应。'],
     refs:[standard,['https://hexagonmath.org/pdf/2612.04836v3#page=559','Liu · induction and pole orders','Liu · 诱导与极点阶数']]
   },
   symmetric: {"track": 3, "state": "cited", "label": ["Symmetric powers", "高次对称幂"], "claim": ["For the mth symmetric power of an elliptic curve over ℚ, write u = s − m/2. Nontrivial zeros lie on Re u = 1/2. For CM curves with 4 dividing m, the completed function has simple poles at u = 0 and 1.", "令 u = s − m/2。非平凡零点在 Re u = 1/2 上。对 CM 曲线，当 4 整除 m 时，完成函数在 u = 0 和 1 处有单极点。"], "source": "https://github.com/openai/math/blob/82134501e62799757b9ca899d24403885c3dd1bf/preprints/The-Riemann-hypothesis-for-elliptic-curves-over-Q-and-their-symmetric-powers-December-19-2026/build/main.tex#L303-L325"},
   hecke: {
     track:1, state:'case', label:['Hecke characters','Hecke 特征'], scope:['GL(1)','GL(1)'],
     claim:['Unitary Hecke characters over every number field give the GL(1) case. All zeros of the pole-cleared completion lie on Re(s) = ½. For the norm power |·|⁻ⁱᵗ, the poles to clear are at it and 1 + it.',
       '任意数域上的酉 Hecke 特征给出 GL(1) 情形。完成 L 函数消去极点后，零点都在 Re(s) = ½ 上。范数幂 |·|⁻ⁱᵗ 需消去 it 和 1 + it 处的极点。'],
     refs:[[definition('1634-L1651'),'Hecke characters on GL(1)','GL(1) 上的 Hecke 特征'],standard,poles]
   },
   artin: {
     track:1, state:'external', label:['Strong Artin','强 Artin'], scope:['Finite image','有限像'],
     claim:['A continuous finite-dimensional complex Galois representation of a number field corresponds to an automorphic system of Artin type. Irreducible representations correspond to cusp forms.',
       '数域的有限维连续复 Galois 表示对应 Artin 型自守系统。不可约表示对应尖点表示。'],
     note:['Each nontrivial irreducible Artin L-function is entire and its nontrivial zeros lie on Re(s) = ½. In general, the dimension of the invariant subspace gives the pole order at 1.',
       '每个非平凡不可约 Artin L 函数都是整函数，非平凡零点都在 Re(s) = ½ 上。一般表示在 1 处的极点阶数等于不变子空间的维数。'],
     refs:[[theorem('139-L144'),'Artin correspondence','Artin 对应'],[theorem('208-L209'),'The converse','逆向对应'],[definition('22680-L22714'),'Local matching','局部匹配']]
   },
   cm: {"track": 1, "state": "cited", "label": ["CM characters", "CM 角特征"], "claim": ["Goel’s Theorem 4.2 covers unitary Hecke characters of imaginary quadratic fields, including the angular characters λ₄ₖ over ℚ(i).", "Goel 定理 4.2 覆盖虚二次域上的酉 Hecke 特征，包括 ℚ(i) 上的 λ₄ₖ。"], "source": "https://hexagonmath.org/2612.05101v1"},
   radial: {
     track:1, state:'case', label:['Real quadratic','实二次域'], scope:['Hecke characters','Hecke 特征'],
     claim:['Unitary characters of a real quadratic field belong to GL(1). Opposite nonzero frequencies at the two real places exclude a pure norm power, so its poles do not occur.',
       '实二次域上的酉特征属于 GL(1)。两个实位若有相反的非零频率，就排除了纯范数幂，因而没有相应的极点。'],
     note:['The paper uses ℚ(√2) for an explicit example. Its angular character induces a level-eight dihedral form over ℚ. The stability laws also apply to families of level-one forms alone.',
       '论文用 ℚ(√2) 做具体计算。其角特征诱导出 ℚ 上的八级二面体型形式。稳定性定律也适用于完全由一级形式组成的族。'],
     refs:[standard,poles],
     study:[[paper+1,'Paper · Worked example','论文 · 计算实例'],[paper+79,'General family · Corollary 19.6','一般族 · 推论 19.6']]
   },
   finite: {"track": 1, "state": "cited", "label": ["Finite-order Hecke", "有限阶 Hecke"], "claim": ["These L-functions are holomorphic in the open critical strip. Every zero there lies on Re(s) = ½.", "在 0 < Re s < 1 内全纯，所有零点均满足 Re(s) = ½。"], "source": "https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/lean/ComparatorChallenges/HeckeArtin.lean#L66-L69"},
   grh: {"track": 1, "state": "cited", "label": ["Dirichlet L", "Dirichlet L 函数"], "claim": ["For every Dirichlet character, all zeros in the open critical strip lie on Re(s) = ½.", "所有 Dirichlet L 函数在开临界带内的零点均在临界线上。"], "source": "https://math.mit.edu/~drew/grh/"},
   erh: {"track": 1, "state": "cited", "label": ["Dedekind ζ", "Dedekind ζ 函数"], "claim": ["Dedekind ζ_K is the GL(1) L-function of the trivial character over K itself. Its zeros in the open critical strip lie on Re(s) = ½.", "Dedekind ζ_K 来自数域 K 本身的 GL(1) 平凡特征。若 ζ_K(s) = 0 且 0 < Re s < 1，则 Re(s) = ½。"], "source": "https://math.mit.edu/~drew/erh/"},
   rh: {"track": 1, "state": "cited", "label": ["Riemann ζ", "黎曼 ζ 函数"], "claim": ["Every nontrivial zero of the Riemann zeta function lies on Re(s) = ½.", "黎曼 ζ 函数的每个非平凡零点都在 Re(s) = ½ 上。"], "source": "https://leanprover-community.github.io/blog/posts/riemann-hypothesis/"},
   holomorphy: {"track": 1, "state": "cited", "label": ["Completed Artin", "Artin 完成函数"], "claim": ["Let a be the multiplicity of the trivial representation. Multiplying the completed function by [s(s−1)]ᵃ gives an entire function, nonzero at 0 and 1, with all zeros on the critical line.", "设 a 是表示中平凡成分的重数。完成函数乘以 [s(s−1)]ᵃ 后是整函数，在 0 和 1 均非零，零点全在临界线。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-holomorphy-and-positive-interpolation-December-25-2026/build/main.tex#L142-L152", "scope": ["Endpoints", "端点与零点"]},
   rs: {
     track:2, state:'external', label:['Rankin–Selberg','Rankin–Selberg'], scope:['Pairs','配对'],
     claim:['Take two isobaric sums of unitary cuspidal representations over one number field. The pair theorem puts every zero of the pole-cleared Rankin–Selberg completion on Re(s) = ½. A zero at the center is possible.',
       '在同一数域上取两个由酉尖点表示组成的等压和。由配对定理，Rankin–Selberg 完成 L 函数消去极点后的零点都在 Re(s) = ½ 上。中心点仍可能是零点。'],
     note:['Pairing with the trivial GL(1) character gives the standard case. At level one, the main term in the mixed prime sum occurs only when the Hecke eigensystems agree.',
       '配对的一方取 GL(1) 平凡特征就得到标准情形。对不同的一级本征系统，混合素数和没有主项。同一形式与自身配对则有主项。'],
     refs:[[theorem('132-L139'),'Standard and pair theorems','标准与配对定理'],[definition('21635-L21643'),'Pair parameters and poles','配对参数与极点']],
     study:[[paper+66,'Paper · Mixed primes','论文 · 混合素数估计'],['#joint','Try the joint test','两种形式的联合检验']]
   },
   conjugate: {"track": 2, "state": "cited", "label": ["Conjugate forms", "共轭本征形式"], "claim": ["For the weight-two eigenforms in the theorem, applying an algebraic conjugation to the coefficients preserves the order of vanishing at the center.", "对定理中的权 2 尖点本征形式，系数取代数共轭后，解析秩不变。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/ConjugateEigenformRanks.lean", "scope": ["Rank", "解析秩"]},
   abelian: {
     track:3, state:'external', label:['Abelian varieties','阿贝尔簇'], scope:['Re s = 1','Re s = 1'],
     claim:['For any abelian variety over a number field, all zeros of the completed Hasse–Weil L-function lie on Re s = 1 in arithmetic normalization.',
       '对任意数域上的阿贝尔簇，算术归一化下的 Hasse–Weil 完成 L 函数的所有零点都在 Re s = 1 上。'],
     note:['OpenAI’s Family 387 separately gives nonvanishing for Re s > 1 and the BSD formula for the order and leading term at s = 1.','另据 OpenAI 第 387 组结果，Re s > 1 时无零点，s = 1 处的消失阶数等于秩，首项系数由 BSD 公式给出。'],
     refs:[[theorem('211-L215'),'Abelian varieties in Lean','Lean 中的阿贝尔簇'],[definition('29356-L29361'),'Hasse–Weil completion','Hasse–Weil 完成函数'],['https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/docs/387.md#scope','OpenAI · BSD scope','OpenAI · BSD 的适用范围']]
   },
   twist: {"track": 3, "state": "cited", "label": ["Artin twists", "Artin 扭曲"], "claim": ["For an irreducible Artin twist, the order of vanishing at 1 equals the multiplicity of that representation in the complexified group of points over the extension.", "对不可约 Artin 扭曲，在 s = 1 的消失阶数等于相应表示在扩域后有理点群复化中的重数。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/lean/ComparatorChallenges/EquivariantBSDRank.lean", "scope": ["Order", "中心阶"]},
   leading: {"track": 3, "state": "cited", "label": ["Leading terms", "扭曲首项"], "claim": ["The theorem gives the absolute value of the leading coefficient of the twist. For a rational-valued character, BSD over intermediate fields determines the coefficient itself.", "论文给出首项系数的绝对值。若特征标取有理值，可由中间域的 BSD 公式确定系数本身。"], "source": "https://github.com/openai/math/blob/0364b3e06d1c3b91010358658966a9ae79491f15/preprints/Artin-twists-and-the-equivariant-Birch-and-Swinnerton-Dyer-conjecture-December-25-2026/README.md", "scope": ["Magnitude", "绝对值"]},
   ramanujan: {
     track:2, state:'external', label:['Ramanujan','拉马努金'], scope:['All places','所有赋值处'],
     claim:['Unitary cuspidal representations of GL(n) over number fields are tempered at every place. At unramified primes their normalized Satake parameters have modulus one.',
       '数域上 GL(n) 的酉尖点表示在所有赋值处都温和。未分歧素处的归一化 Satake 参数模长为 1。'],
     note:['For weight-zero Maass cusp forms this gives Selberg’s Laplace eigenvalue bound λ ≥ 1/4. The Selberg class is a separate axiomatic question.',
       '对权零 Maass 尖点形式，这给出 Selberg 的拉普拉斯本征值下界 λ ≥ 1/4。Selberg 公理类的零点问题另有范围。'],
     refs:[[theorem('127-L130'),'Ramanujan and Selberg','拉马努金与 Selberg'],[definition('8661-L8667'),'Local conditions','局部条件']]
   },
   transfer: {
     track:2, state:'external', label:['Base change','基变换'], scope:['Induction','自守诱导'],
     claim:['For any finite extension E/F of number fields, restriction gives base change of rank n. In the other direction, induction multiplies the rank by [E : F].',
       '对任意有限数域扩张 E/F，参数限制给出保持秩 n 的基变换。反向的自守诱导把秩乘以扩张次数 [E : F]。'],
     note:['The transfers are isobaric and preserve unitarity. Cuspidality requires additional conditions.',
       '对应的等压传递保持酉性。要保持尖点性还需额外条件。'],
     refs:[[theorem('139-L144'),'Transfers over number fields','数域间的传递'],[definition('22922-L22958'),'Restriction and induction','限制与诱导']]
   },
   reciprocity: {
     track:2, state:'external', label:['Langlands','朗兰兹'], scope:['ℓ-adic reciprocity','ℓ 进互反'],
     claim:['After choosing an identification of the algebraic closure of ℚℓ with ℂ, semisimple geometric ℓ-adic representations correspond to L-algebraic isobaric GL(n) systems. No regularity condition is needed.',
       '固定 ℚℓ 的代数闭包与 ℂ 的同构后，半单的几何 ℓ 进表示对应 L-代数型的 GL(n) 等压自守系统。无需正则性条件。'],
     note:['Irreducible representations correspond to cuspidal ones. At unramified places the parameters match geometric Frobenius. Local compatibility extends to ramified places.',
       '不可约表示对应尖点表示。未分歧处的参数匹配几何 Frobenius，在分歧处也有相应的局部相容性。'],
     refs:[[theorem('174-L176'),'Galois to automorphic','从 Galois 到自守'],[theorem('190-L196'),'Local and global compatibility','局部与整体相容性'],[definition('23711-L23730'),'Geometric hypotheses','几何表示的条件']]
   },
   satotate: {
     track:2, state:'external', label:['Sato–Tate','佐藤–泰特'], scope:['Joint law','联合分布'],
     claim:['For finitely many automorphic systems over the same number field, remove the continuous norm twist from each constituent. The joint prime classes then equidistribute for Haar probability on the common compact image.',
       '在同一数域上取有限多个自守系统，逐个消去各成分的连续范数扭转。归一化后的素处共轭类按联合紧像上的 Haar 概率测度等分布。'],
     note:['The joint image can be smaller than the product. Corollary 19.5 uses the actual joint law to describe the effect of a fixed cap on each change.',
       '联合像可能小于直积。推论 19.5 使用实际联合分布，描述每个素数的误差上限固定时能得到的区间变化。'],
     refs:[[theorem('178-L188'),'Joint equidistribution','联合等分布'],[definition('33234-L33240'),'The joint law','联合分布的定义']],
     study:[[paper+75,'Paper · Corollary 19.5','论文 · 推论 19.5'],['#profiles','Common errors on intervals','区间上的共同误差']]
   },
   proper: {
     track:3, state:'external', label:['Hasse–Weil','Hasse–Weil'], scope:['Smooth proper','光滑真簇'],
     claim:['For a smooth proper variety of pure dimension over a number field, the semisimplification of Hⁱ matches an isobaric sum, possibly with several cuspidal factors. All zeros of the pole-cleared completion lie on Re(s) = (i + 1)/2.',
       '数域上的纯维光滑真簇，每阶上同调 Hⁱ 的半单化对应一个等压和，可以含多个尖点因子。完成函数消去极点后的零点都在 Re(s) = (i + 1)/2 上。'],
     note:['For H¹ this is Re s = 1. Replacing s by s + i/2 moves the line to 1/2 for each degree. The alternating product mixes these degrees.',
       '例如 H¹ 的临界线是 Re s = 1。每阶分别把 s 换成 s + i/2 后，临界线都移到 1/2。交错乘积包含多个不同阶。'],
     refs:[[theorem('223-L232'),'Smooth proper varieties','光滑真簇'],[definition('26724-L26734'),'Degree by degree','逐阶上同调'],[definition('24158-L24161'),'Weight normalization','权重归一化']]
   },
   motive: {
     track:3, state:'external', label:['Pure motives','纯动机'], scope:['Weight w','权重 w'],
     claim:['The theorem treats motives over number fields defined by algebraic projectors on smooth projective cohomology and Tate twists. For each weight w, all zeros of the pole-cleared completion lie on Re s = (w + 1)/2.',
       '定理适用于由光滑射影簇上同调的代数投影算子和 Tate 扭曲定义的数域上动机。每个权 w 分量的完成 L 函数消去极点后，所有零点都在 Re s = (w + 1)/2 上。'],
     refs:[[theorem('223-L228'),'Smooth proper varieties in Lean','Lean 中的光滑固有簇'],[definition('26418-L26433'),'Weight components','按权分解'],[definition('24391-L24399'),'Motivic L-function','动机 L 函数'],[definition('19580-L19584'),'Zeros by weight','权与零点']]
   },
   curve: {"track": 4, "state": "cited", "label": ["Curve ζ", "曲线 ζ"], "claim": ["Write T = q⁻ˢ. For a smooth projective geometrically connected curve over a finite field, every root of the zeta numerator has absolute value q⁻¹ᐟ². This is the line Re(s) = ½.", "写 T = q⁻ˢ。曲线 ζ 函数分子的根都满足 |T| = q⁻¹ᐟ²，恰好对应 Re(s) = ½。"], "source": "https://www.numdam.org/item/PMIHES_1980__52__137_0/"},
   sheaf: {"track": 4, "state": "cited", "label": ["Pure sheaves", "纯层与权重"], "claim": ["On a smooth projective curve over a finite field, a pure lisse sheaf of weight w has first cohomology of weight w + 1. The corresponding determinant has its zeros on Re s = (w + 1)/2.", "在有限域上的光滑射影曲线上，权为 w 的纯光滑层，其一阶上同调纯重 w + 1。因此相应行列式的根在算术直线 Re s = (w + 1)/2。"], "source": "https://www.numdam.org/item/PMIHES_1980__52__137_0/", "scope": ["Weights", "权重"]},
   functionfield: {"track": 4, "state": "cited", "label": ["Function field GL(r)", "函数域 GL(r)"], "claim": ["Over global function fields, the nontrivial zeros of standard unitary cuspidal L-functions lie on the critical line.", "在整体函数域上，标准酉尖点 L 函数的非平凡零点都在临界线上。"], "source": "https://www.laurentlafforgue.org/math/fulltext.pdf#page=159"},
   selberg: {
     track:5, state:'outside', label:['Selberg class','Selberg 类'],
     claim:['The theorem gives Selberg-class examples for specific Euler products. RH for an arbitrary Dirichlet series satisfying the Selberg axioms lies outside its scope.',
       '定理给出了特定 Euler 乘积对应的 Selberg 类实例，不能据此推出满足 Selberg 公理的任意 Dirichlet 级数都满足 RH。'],
     refs:[[definition('24175-L24181'),'Euler products in Lean','Lean 中的 Euler 乘积'],['https://annals.math.princeton.edu/wp-content/uploads/annals-v173-n3-p04-p.pdf','The Selberg axioms','Selberg 公理']]
   }
 };
 const relations = [
   ["hecke","weil","imply",["Extend by Brauer induction","经 Brauer 诱导推广到"],["Induce from GL(1)","由 GL(1) 诱导得到"]],
   ["maass","artin","context",["The eigenvalue 1/4 case","本征值 1/4 的情形"],["Even two-dimensional case","偶二维情形"]],
   ["rs","ramanujan","context",["Size of local roots","局部根的大小"],["Zeros of the pair","配对的零点"]],
   ["maass","ramanujan","context",["Selberg eigenvalue bound","Selberg 本征值界"],["GL(2) example","GL(2) 例子"]],
   ["ramanujan","selberg","context",["Distinct Selberg question","另一个 Selberg 问题"],["Selberg eigenvalue theorem","Selberg 本征值定理"]],
   ["ramanujan","satotate","context",["Distribution of local data","局部数据的分布"],["Local bounds","局部界"]],
   ["artin","reciprocity","context",["Finite-image case","有限像情形"],["Finite-image case","有限像情形"]],
   ["transfer","reciprocity","context",["Global correspondence","整体对应"],["Change the base field","改变底域"]],
   ["transfer","weil","context",["Compare Brauer induction","对照 Brauer 诱导"],["Compare automorphic induction","对照自守诱导"]],
   ["transfer","radial","context",["Induce from a quadratic field","从二次域诱导"],["Induce to GL(2)","诱导到 GL(2)"]],
   ["proper","reciprocity","context",["Cohomology gives Galois data","上同调给出 Galois 数据"],["Apply to cohomology","应用于上同调"]],
   ["proper","motive","context",["Projectors in the projective case","射影情形下取投影"],["Whole cohomological degree","整阶上同调"]],
   ["proper","abelian","context",["Example in degree one","一阶上同调实例"],["Other degrees","其他阶数"]],
   ["grand", "selberg", "context", ["Compare axioms", "按公理另行分类"], ["Check the axioms case by case", "需逐个核对公理"]],
   ["grand", "rs", "context", ["Allow a second factor", "允许另一个因子"], ["Take the trivial partner", "一方取平凡特征"]],
   ["grand","artin","correspondence",["Via strong Artin","经强 Artin 对应"],["Automorphic realization","自守实现"]],
   ["grand","proper","correspondence",["Realize each degree by factors","按阶实现为标准因子"],["Normalize and factor","移位归一化后分解"]],
   ["grand","reciprocity","context",["L-algebraic systems","L-代数型系统"],["Unitary normalization","酉归一化"]],
   ["regular", "grand", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["regular", "rs", "operation", ["Pair two such forms", "对两份符合条件的表示作配对"], ["Subfamily in Theorem 9.17", "定理 9.17 的子族"]],
   ["regular", "conjugate", "context", ["Weight-two case", "权 2 的中心阶另有结论"], ["Compare the weight-two case", "权 2 情形对照"]],
   ["regular", "maass", "context", ["Outside Theorem 9.17", "超出定理 9.17 的例子"], ["Narrower Theorem 9.17", "定理 9.17 的适用范围"]],
   ["maass", "grand", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["maass", "radial", "context", ["Compare a dihedral form", "对照二面体型形式"], ["Compare the level-one forms", "对照一级形式"]],
   ["elliptic", "regular", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["elliptic", "symmetric", "operation", ["Take symmetric powers", "取高次对称幂"], ["Start with a curve", "原曲线"]],
   ["elliptic", "abelian", "inclusion", ["Dimension one over ℚ", "维数一，底域为 ℚ"], ["Specialize to dimension one over ℚ", "取维数一且底域为 ℚ"]],
   ["cmcurve", "elliptic", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["cmcurve", "weil", "up", ["Special case of", "属于"], ["Includes", "直接特例"]],
   ["cmcurve", "cm", "operation", ["Comes from a character", "来自虚二次域的 Hecke 特征"], ["Some induce CM curves", "部分特征诱导出 CM 曲线"]],
   ["weil", "radial", "context", ["One-dimensional examples", "一维实例"], ["Also a Weil character", "也是 Weil 特征"]],
   ["weil", "holomorphy", "context", ["Finite image only", "仅限有限像的结论"], ["Allow infinite image", "一般酉表示可有无穷像"]],
   ["symmetric", "cm", "operation", ["Decompose in the CM case", "CM 情形可分解出角特征"], ["From some CM decompositions", "部分情形来自 CM 分解"]],
   ["hecke","erh","context",["Trivial character over a field","数域上的平凡特征"],["Trivial Hecke character","平凡 Hecke 特征"]],
   ["hecke","grh","context",["Finite order over ℚ","ℚ 上的有限阶情形"],["Finite order over ℚ","ℚ 上的有限阶情形"]],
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
   ["motive", "regular", "context", ["Compare automorphic weights", "对照自守表示的权"], ["Compare motivic weights", "对照动机的权"]],
   ["motive", "curve", "context", ["Weights over finite fields", "对照有限域上的权"], ["Weights over number fields", "对照数域上的权"]],
   ["curve", "sheaf", "context", ["Use the constant sheaf", "分子来自常值层的一阶上同调"], ["Constant sheaf example", "常值层的例子"]],
   ["curve", "erh", "context", ["Number field analogue", "数域上的 ζ 函数"], ["Function field analogue", "函数域上的 ζ 函数"]],
   ["sheaf", "functionfield", "context", ["Compare local factors via Langlands", "朗兰兹对应下比较局部因子"], ["Compare local factors via Langlands", "朗兰兹对应下比较局部因子"]],
   ["functionfield", "grand", "context", ["Number field analogue", "数域上的对应问题"], ["Function field analogue", "函数域上的对照"]]
 ];
 const $=id=>document.getElementById(id);
 const chart=$('lf-chart'), card=$('lf-card'), detail=$('lf-detail');
 const index=$('lf-view').querySelector('.lf-index');
 const narrow=matchMedia('(max-width:840px)');
 const tracks=[['Overview','概览'],['Arithmetic','算术表示'],['Automorphic','自守表示'],['Geometry','算术几何'],['Function fields','函数域'],['Axioms','公理类']];
 // Each branch classifies examples. Only the arrow from GL(1) to
 // the unitary Weil conclusion represents a deduction about zeros.
 const groups=[
   [],
   [
     ['Characters and representations','特征与表示',['hecke','weil','artin','holomorphy']],
     ['Inside GL(1)','GL(1) 中的例子',['rh','grh','erh','finite','cm','radial']]
   ],
   [
     ['Zeros on the critical line','临界线上的零点',['grand','rs','maass','regular']],
     ['Local data and transfer','局部数据与传递',['ramanujan','satotate','transfer','reciprocity','conjugate']]
   ],
   [
     ['Cohomology and weights','上同调与权重',['proper','motive','abelian','elliptic','cmcurve','symmetric']],
     ['At the central point','中心点处',['twist','leading']]
   ],
   [['Over a finite field','有限域上的几何',['curve','sheaf','functionfield']]],
   [['The axiomatic boundary','公理的适用边界',['selberg']]]
 ];
 const defaults=['grand','hecke','grand','proper','curve','selberg'];
 const buttons=new Map();
 let selected='grand', track=0, lang=0, all=false;
 const say=(en,zh)=>lang?zh:en;
 function elem(tag,text='',cls){
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   if(text)node.textContent=cls==='lf-claim'||cls==='lf-note'?text.replaceAll('L-function','L‑function'):text;
   return node
 }
 function button(click,cls){
   const b=elem('button','',cls);
   b.type='button';
   b.onclick=click;
   return b
 }
 function badge(id){
   const f=families[id];
   if(f.scope)return f.scope[lang];
   if(f.state==='external')return say('Theorem','定理');
   if(f.state==='derived')return say('By induction','诱导推论');
   if(f.state==='outside')return say('Outside scope','全类未涵盖');
   return say('Critical line','临界线')
 }
 function link([href,en,zh]){
   const a=elem('a',say(en,zh)+(href.startsWith('#')?' →':' ↗'));
   a.href=href;
   return a
 }
 function route(id){
   const prefix=lang?'zh/':document.documentElement.lang.startsWith('zh')?'en/':'';
   return '#l-functions/'+prefix+id
 }
 function entry(id,summary,cls=''){
   const f=families[id], b=button(()=>choose(id,true),'lf-node '+cls);
   b.id='lf-'+id;
   b.dataset.state=f.state;
   b.dataset.track=f.track;
   b.setAttribute('aria-controls','lf-card');
   b.append(elem('strong',f.label[lang]),elem('span',summary||badge(id),'lf-status'));
   buttons.set(id,b);
   return b
 }
 function overview(){
   const pair=elem('div','','lf-theorems');
   pair.append(entry('grand',say('All ranks · Re s = ½','所有秩 · Re s = ½')),
     entry('rs',say('Pairs · Re s = ½','配对 · Re s = ½')));
   const derived=elem('div','','lf-derived');
   derived.append(elem('span',say('GL(1) + Brauer induction','GL(1) + Brauer 诱导')),
     entry('weil',say('Zeros and poles in the strip · ½','带内零点和极点 · ½')));
   const root=elem('h4',say('Where standard GL(n) factors occur','哪些对象给出标准 GL(n) 因子'),'lf-root');
   const tree=elem('div','','lf-tree');
   const branch=(title,items)=>{
     const g=elem('div','','lf-branch');
     g.append(elem('div',title,'lf-kind'),...items);
     return g
   };
   tree.append(branch(say('Special cases','直接特例'),[entry('hecke'),entry('maass')]),
     branch(say('Via correspondence','经自守对应'),[entry('artin'),entry('proper',say('Cohomological degree i','按上同调阶数'))]));
   const examples=elem('div','','lf-examples');
   examples.append(elem('span',say('GL(1) over ℚ or K','ℚ 或 K 上的 GL(1)')),...['rh','grh','erh'].map(id=>entry(id,'','lf-compact')));
   chart.append(pair,derived,root,tree,examples)
 }
 function showGroup([en,zh,keys]){
   const list=elem('div','','lf-list');
   list.append(...keys.map(key=>entry(key)));
   chart.append(elem('h4',say(en,zh),'lf-kind'),list)
 }
 function render(){
   buttons.clear();
   chart.replaceChildren();
   [...index.children].forEach((b,i)=>{
     b.setAttribute('aria-pressed',String(!all&&i===track));
     b.textContent=tracks[i][lang]
   });
   $('lf-show').setAttribute('aria-pressed',String(all));
   const count=Object.keys(families).length;
   $('lf-show').textContent=all?say('Back to overview','返回概览'):say('All '+count+' entries','全部 '+count+' 项');
   $('lf-key').textContent=all?say('All families','全部家族'):track?tracks[track][lang]:
     say('Grand RH · Number fields','Grand RH · 数域');
   if(all)groups.flat().forEach(showGroup);
   else if(track)groups[track].forEach(showGroup);
   else overview();
   if(track===5&&!all)chart.append(elem('p',say('The Selberg class is defined by axioms on Dirichlet series. Selberg’s eigenvalue bound concerns the spectrum of the Laplacian.','Selberg 类由 Dirichlet 级数公理定义，Selberg 本征值界讨论的是拉普拉斯算子的谱。'),'lf-note'));
   if(track===4&&!all)chart.append(elem('p',say('These results concern curves over finite fields. The number-field theorems have different hypotheses.','这一支讨论有限域上的曲线。数域上的定理另有假设。'),'lf-note'))
 }
 function open(id){
   selected=id;
   if(!buttons.has(id)){
     track=families[id].track;
     all=false;
     render()
   }
   const r=families[id],near=new Set();
   card.dataset.state=r.state;
   card.dataset.track=r.track;
   const heading=elem('h3',r.label[lang]);
   heading.id='lf-heading';
   const refs=elem('div','','lf-refs');
   for(const ref of r.refs||[[r.source,'View source','查看原文']])refs.append(link(ref));
   if(r.study)refs.append(...r.study.map(link));
   const related=elem('div','','lf-related');
   related.append(elem('h4',say('Connections','直接关系')));
   for(const [from,to,,forward,back] of relations){
     if(id!==from&&id!==to)continue;
     const f=id===from, key=f?to:from, other=families[key];
     near.add(key);
     const a=elem('a');
     a.href=route(key);
     a.dataset.track=other.track;
     a.append(elem('span',(f?forward:back)[lang]),elem('strong',other.label[lang]));
     a.onclick=event=>{
       if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
       event.preventDefault();
       choose(key,true);
       detail.focus({preventScroll:true})
     };
     related.append(a)
   }
   // Prioritize the selected family's direct specializations and deductions.
   const links=[...related.querySelectorAll('a')];
   const priority={grand:['hecke','maass','rs'],hecke:['grand','weil','erh'],maass:['grand','artin','ramanujan'],artin:['grand','weil','maass'],proper:['grand','abelian','reciprocity']};
   const order=priority[id]||[];
   const rank=a=>{const i=order.indexOf(a.hash.split('/').pop());return i<0?order.length:i};
   links.sort((a,b)=>rank(a)-rank(b));
   const limit=3;
   related.append(...links.slice(0,limit));
   if(links.length>limit){
     const more=elem('details','','lf-more');
     more.append(elem('summary',say('More connections','更多关系')+' ('+(links.length-limit)+')'),...links.slice(limit));
     related.append(more)
   }
   const note=r.note?[elem('p',r.note[lang],'lf-note')]:[];
   card.replaceChildren(elem('span',tracks[r.track][lang],'lf-track-label'),elem('span',id==='grand'?say('External theorem','外部定理'):badge(id),'lf-status'),
     heading,elem('p',r.claim[lang],'lf-claim'),...note,refs,related);
   if(id==='proper'){
     const claim=card.querySelector('.lf-claim');
     const [first,second]=claim.textContent.split('Hⁱ');
     if(second!==undefined){
       const degree=elem('sup','');
       degree.append(elem('i','i'));
       claim.replaceChildren(first+'H',degree,second);
     }
   }
   $('lf-status').textContent=r.label[lang];
   detail.scrollTop=0;
   for(const [key,b] of buttons){
     b.setAttribute('aria-pressed',String(key===id));
     b.classList.toggle('lf-neighbor',near.has(key))
   }
 }
 function choose(id,scroll=false){
   open(id);
   history.replaceState(history.state,'',route(id));
   if(!scroll)return;
   if(narrow.matches){
     detail.focus({preventScroll:true});
     detail.scrollIntoView({block:'start'})
   }else buttons.get(id).scrollIntoView({block:'nearest'})
 }
 tracks.forEach((name,i)=>{
   const go=button(()=>{
     all=false;track=i;
     render();
     choose(defaults[i])
   });
   go.dataset.track=i;
   go.setAttribute('aria-controls','lf-chart lf-card');
   index.append(go)
 });
 $('lf-show').onclick=()=>{
   all=!all;
   track=0;
   render();
   choose(buttons.has(selected)?selected:'grand')
 };
 function translate(){
   $('l-functions').lang=say('en','zh');
   $('lf-lang').lang=say('zh','en');
   $('lf-lang').textContent=say('本节中文','English');
   $('lf-step').lastChild.nodeValue=say(' Reference',' 参考');
   $('lf-title').textContent=say('L-function families','L 函数关系图');
   $('lf-intro').textContent=say('Select a family to see the hypotheses, sources and connections.','选择一个家族，查看适用条件、定理出处和直接关系。');
   index.setAttribute('aria-label',say('Explore by family','按家族查看'));
   const source=link(['https://github.com/constantterm/gln/tree/'+revision,'constantterm/gln','constantterm/gln']);
   document.querySelector('.lf-caption').replaceChildren(source,document.createTextNode('   ·   '),
     link(['#external','Use in the paper','在论文中的作用']));
   $('lf-back').textContent=say('Back to the selected family ↑','回到所选家族 ↑');
   render();
   open(selected)
 }
 $('lf-back').onclick=()=>{
   const b=buttons.get(selected);
   b.focus({preventScroll:true});
   b.scrollIntoView({block:'center'})
 };
 addEventListener('guide:language', e => {
   lang=Number(e.detail.zh);
   translate();
   if (!e.detail.initial && location.hash.startsWith('#l-functions/')) history.replaceState(history.state,'',route(selected));
 });
 $('lf-lang').onclick=()=>{
   lang=1-lang;
   translate();
   history.replaceState(history.state,'',route(selected))
 };
 function readLink({detail:{scroll}}){
   if(location.hash==='#l-functions'){
     all=false;track=0;selected='grand';translate();return
   }
   const m=location.hash.match(/^#l-functions\/(?:(zh|en)\/)?([a-z]+)$/);
   if(!m||!Object.hasOwn(families,m[2]))return;
   lang=Number(m[1]?m[1]==='zh':document.documentElement.lang.startsWith('zh'));
   selected=m[2];
   all=false;track=0;
   translate();
   if(scroll)requestAnimationFrame(()=>{
     const anchor=narrow.matches&&selected!=='grand'?detail:$('l-functions');
     anchor.scrollIntoView({block:'start',behavior:'instant'})
   })
 }
 $('lf-view').hidden=$('lf-lang').hidden=false;
 translate();
 addEventListener('guide:visit',readLink);
})();
