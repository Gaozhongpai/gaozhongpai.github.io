/* The map is conceptual. Individual sources are linked with the distinction
   between a theorem, a calculation and a physical prediction left intact. */
function worlds(){return [
 {name:tr('数论','Number theory'),math:'Nₚ = p + 1 − aₚ',
    title:tr('一条曲线能留下多少线索？','How much does one prime tell us?'),
    desc:tr('把一条方程放入不同的余数世界，每个素数都给出一个点数。从一个点数出发，你可以猜测曲线的来源。换个素数，猜测可能就被推翻。','Solve an equation in different worlds of remainders. The number of points gives a clue to the curve. A second prime can rule out a match that the first prime suggested.'),
    links:[1,2,3],extra:'compare'},
 {name:tr('调和分析','Harmonic analysis'),math:'Tₚ f = aₚ f',
    title:tr('为什么一串波能记下点数？','How does a wave remember the points?'),
    desc:tr('把一个周期函数写成许多频率的和。模形式还满足额外的变换规律。曲线的模性保证，同一个权二新形式在每个好素数处都给出正确的系数。','A periodic function is a sum of frequencies. A modular form obeys extra symmetries. Modularity supplies one weight-two newform whose coefficients match the curve at every good prime.'),
    links:[2,3,4]},
 {name:tr('代数几何','Algebraic geometry'),math:'ℋ<sub>x</sub>(ℱ) ≃ ℒ<sub>x</sub> ⊗ ℱ',
    title:tr('把一个数换成随位置变化的空间','What if an eigenvalue could move?'),
    desc:tr('在有限域曲线上，可以借助 Frobenius 取迹，把层的关系读成函数的关系。到了复曲线，标记点可以沿路移动。要保留每一点的向量空间和它们之间的搬运规则。','On curves over finite fields, Frobenius traces can turn a relation between sheaves into one between functions. Over the complex numbers the marked point moves. Keep the vector spaces and the rules for moving between them.'),
    links:[5,8,9]},
 {name:tr('量子场论','Quantum fields'),math:'Wilson ↔ ’t Hooft',
    title:tr('两条线怎样解释同一个条件？','How do two lines explain one equation?'),
    desc:tr('纯 Yang–Mills 的格点环帮助理解平行移动。Kapustin 与 Witten 则研究扭曲的超对称理论。S 对偶把一边的电探针与另一边的磁缺陷联系起来。','A lattice loop in pure Yang–Mills theory illustrates transport. Kapustin and Witten study a twisted supersymmetric theory. S-duality relates the electric probe of one theory to the magnetic defect of its dual.'),
    links:[6,7,8,10],extra:'gap'}
]}
const extraLessons=()=>[
 [tr('先想一个矩阵','Start with a matrix'),tr('若 A 把非零向量 v 送到 3v，v 就是特征向量，3 是特征值。接下来把矩阵换成算子，把向量换成函数，最后换成能在不同区域粘合的数据。','If A sends a nonzero v to 3v, the vector v is an eigenvector and 3 its eigenvalue. We will replace the matrix by an operator and the vector first by a function, then by local data that fit together.')],
 [tr('只试一列','Check a single column'),tr('在曲线 A 上令 x = 2。右边是 8 − 2 = 6，除以 5 余 1。左边 1² 和 4² 都余 1，所以这列有两个蓝点。五列分别有 1、1、2、2、1 个解。','Use x = 2 on curve A. The right side is 8 − 2 = 6, leaving remainder 1 modulo 5. Both 1² and 4² leave 1, so there are two dots in the column. The five columns contain 1, 1, 2, 2 and 1 dots.')],
 [tr('亲手展开到第五项','Compute just five terms'),tr('曲线 A 的模形式为 η(4z)² η(8z)²。算到 q⁵，只有 q(1 − q⁴)² 起作用，系数正好是 −2。曲线 B 用 η(z)² η(11z)²。视频中的曲线 C 则从点数按递推关系重建系数。图中蓝波取 |q| = 0.9，红波只保留选中的那一项。','Curve A uses η(4z)²η(8z)². Up to q⁵ we need only q(1 − q⁴)². The coefficient is −2. Curve B uses η(z)²η(11z)². For curve C the series is reconstructed from counts. The blue wave uses |q| = 0.9 and the red wave isolates the selected term.')],
 [tr('从负二算出一个角度','Turn −2 into an angle'),tr('曲线 A 在模 5 时有 8 个点，迹为 −2。所以 cos θ₅ = −2/(2√5)，θ₅ 约为 116.6°。切换曲线而保留 p = 5，周期 log 5 保持不变，但角度会变。','At 5 curve A has 8 points and trace −2. Thus cos θ₅ = −2/(2√5), giving θ₅ ≈ 116.6°. Change the curve and keep p = 5. The period log 5 stays the same while the angle changes.')],
 [tr('只需要二次方程','Just a quadratic'),tr('在曲线 A 的模 5 例子中，u² + 2u + 5 = 0 的两个根是 −1 ± 2i。两根之和为 −2，乘积为 5。把两根的平方和乘积加起来，得到 4 − 5 = −1。','For curve A at 5, the roots of u² + 2u + 5 = 0 are −1 ± 2i. Their sum is −2 and their product 5. The sum of their squares and their product is 4 − 5 = −1.')],
 [tr('先走两圈','Walk both loops'),tr('一个复数乘以 i 会转 90°，乘以 −1 会转 180°。从 1 出发，蓝红各走一圈，结果是 −i。这里一维复向量的搬运只取决于路径在固定端点下怎样绕行。','Multiplying a complex number by i rotates it through 90°. Multiplying by −1 adds 180°. Starting at 1 and completing each loop once gives −i. Deforming the path while fixing the ends does not change this transport.')],
 [tr('把长度除以格距','Divide length by grid spacing'),tr('红环每边长 1，格距为 1/4 时，每边走 4 步。走完四边共 16 步。如果每一段都对应一个矩阵，按顺序相乘就要用 16 个矩阵。','Take a red side of length 1. At spacing 1/4 it takes four steps to cross, so the whole path takes sixteen. Assign a matrix to each step and the transport uses a product of sixteen matrices.')],
 [tr('迹为零，矩阵还可逆吗？','Can a zero-trace matrix be invertible?'),tr('看对角矩阵 diag(i, −i)。两项相加等于零，两项相乘等于 1。前者是迹，后者是行列式。你可以在图中把相位拖到 90° 验证。','Take the diagonal matrix diag(i, −i). The sum of its entries on the diagonal is zero. Their product is 1. The first is the trace, the second the determinant. Set the phase to 90° to check.')],
 [tr('什么方向能留下来？','Which directions survive?'),tr('取 Φ = diag(2, 1)。方向 (1,1) 被送到 (2,1)，偏离了原来的直线。两条坐标轴却各自保持不变。这正是学过的特征向量问题。','Use Φ = diag(2, 1). It sends (1, 1) to (2, 1), off the initial line. Each coordinate axis stays put. This is exactly the eigenvector problem from linear algebra.')],
 [tr('为什么是四条直线？','Why four lines?'),tr('把坐标限制为 0、1、2，并在模 3 下计算。九个向量里有八个非零，每条过原点的直线占两个。8 ÷ 2 = 4，正好是三种斜率加一条竖线。','Use coordinates 0, 1 and 2 modulo 3. Eight of the nine vectors are nonzero, and each line through zero accounts for two. Eight divided by two gives four lines, one for each slope and the vertical.')],
 [tr('读懂右边的张量积','Read the tensor product'),tr('选一组基 e₁、e₂，把纤维拆成两条直线的直和 ℒₓ = ℂe₁ ⊕ ℂe₂。张量积对直和有分配律。选定 e₁ 后，ℂe₁ ⊗ ℱ 给出一份 ℱ，另一条直线也给出一份。换基会混合这两份。把绕圈矩阵由 diag(i, −i) 换成单位矩阵，迹从 0 变成 2，副本仍是两份。','Choose a basis and split the fiber into lines, ℒₓ = ℂe₁ ⊕ ℂe₂. Tensoring distributes over direct sums. With e₁ chosen, ℂe₁ ⊗ ℱ gives one copy of ℱ. The second line gives another. Changing basis mixes the copies. Replace diag(i, −i) by the identity. The trace changes from 0 to 2, but the two copies remain.')]
];
function miniJump(j,txt){return '<button class="outline" data-jump="'+j+'">'+(txt||scenes()[j].tab)+'</button>'}
function drawAtlas(){
 const centers=[[167,90],[573,90],[167,302],[573,302]];
 let svg='<svg class="islands" aria-hidden="true" viewBox="0 0 740 392" xmlns="http://www.w3.org/2000/svg">';
 const t=Math.PI*2;
 centers.forEach(([X,Y],j)=>{
   svg+='<g class="land land-'+j+'">';
   for(let i=0;i<9;i++){
     const r=1-i*.091;
     let p=[];
     for(let k=0;k<150;k++){
       let u=t*k/150,d=1+.083*Math.sin(3*u+j*2.2)+.073*Math.sin(5*u+j*.9)+.044*Math.cos(u*8+i*.14+j);
       let x=X+(r-.09)*143*d*Math.cos(u)+Math.sin(i*.43+.6*j)*4;
       let y=Y+(r-.09)*78*d*Math.sin(u)+8*Math.sin(u*2+j);
       p.push(x.toFixed(1)+','+y.toFixed(1));
     }
     svg+='<polygon points="'+p.join(' ')+'"/>';
   }
   svg+='</g>'
 });
 svg+='<g fill="none" stroke="#788fb2" stroke-dasharray="4 6" stroke-width="1.7"><path d="M302 90 Q370 38 440 90 M290 291 Q370 355 450 291 M168 165 Q126 201 165 235 M573 165 Q615 201 573 235"/>';
 centers.forEach(([x,y],j)=>{
   svg+='<path class="connection conn-'+j+'" d="M370 196 Q'+(x<370?301:439)+' 196 '+(x<370?x+67:x-67)+' '+(y<196?y+26:y-26)+'"/>'
 });
 return svg+'</g></svg>'+worlds().map((o,j)=>'<button class="place loc'+j+'" data-map="'+j+'" aria-pressed="false">'+o.name+'</button>').join('')+'<button data-panel="eigen" class="center" aria-label="'+tr('Hecke，特征值的三种读法','Hecke, three eigenvalue equations')+'">Hecke</button>'
}
function showWorld(j){
 const world=worlds()[j];$('#atlas').dataset.area=j;
 $$('[data-map]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.map===j)));
 $('#mapcopy').innerHTML='<h3>'+world.title+'</h3><p>'+world.desc+'</p><div class="mathline">'+world.math+'</div><div class="jumps">'+world.links.map(k=>k===6?miniJump(6,tr('三维规范场','3D gauge field')):miniJump(k)).join('')+(world.extra==='gap'?'<button class="details" data-ym-gap>'+tr('杨–米尔斯质量间隙','Yang–Mills mass gap')+'</button>':world.extra==='compare'?'<button class="details" data-panel="compare">'+tr('比较两条曲线','Compare curves')+'</button>':'')+'</div>'
}
function comparison(p){
 const keys=['eleven','quanta'],data=keys.map(key=>Models.count(key,p)),same=data[0].a===data[1].a;
 const grid=(v,key)=>{
   const dx=218/(p-1),r=p===31?3.6:p===5?7:5;
   let circles='',lines='';
   for(let k=0;k<p;k++){
     const x=(19+dx*k).toFixed(2);
     lines+='<path d="M'+x+' 15v226M15 '+x+'h226" stroke="#dce5f4" stroke-width="1.1"/>'
   }
   for(const [x,y] of v.points)circles+='<circle cx="'+(19+x*dx).toFixed(2)+'" cy="'+(237-y*dx).toFixed(2)+'" r="'+r+'"/>'
   return '<section class="smallGrid"><h3>'+curveName(key)+'</h3><div class="eqName">'+Models.curves[key].eq+'</div><svg viewBox="0 0 256 256" role="img" aria-label="'+v.points.length+tr(' 个平面解',' affine points')+'">'+lines+circles+'</svg><div class="mathline">a<sub>'+p+'</sub> = '+p+' − '+v.points.length+' = <strong>'+fmt(v.a)+'</strong></div><button class="details" data-suggest="'+key+'" data-prime="'+p+'">'+tr('逐列查看','Inspect columns')+'</button></section>'
 };
 $('#compare-content').innerHTML='<div class="quickChoice"><span>p = </span>'+[31,5,7,13,17].map(k=>'<button aria-pressed="'+(p===k)+'" data-compare="'+k+'">'+k+'</button>').join('')+'</div><div class="pairGraphs">'+data.map((d,j)=>grid(d,keys[j])).join('')+'</div><p aria-live="polite" class="conclusion">'+
   (same?tr('都是 24 个平面解，加上无穷远点都是 25 个点。两条曲线在 31 处给出相同的迹。换成 5 试试。','Both have 24 affine solutions and one point at infinity. The traces agree at 31. Now switch to 5.'):tr('两边的点数不同。这一个素数就足以区分这两条候选曲线。','The point counts differ. This one prime can distinguish the two candidates.'))+'</p>';
}
function questions(){return [
 {q:tr('曲线 B 在模 13 时连无穷远点共有 10 个点。对应的模形式是 f。T₁₃f 等于什么？','Curve B has 10 points modulo 13, including infinity. If f is its modular form, what is T₁₃f?'),options:['10f','4f','−2f'],ans:1,why:tr('特征值是 13 + 1 − 10 = 4。所以 T₁₃f = 4f。','The eigenvalue is 13 + 1 − 10 = 4, so T₁₃f = 4f.'),back:2},
 {q:tr('二维纤维绕圈后给出 diag(i, −i)，迹为零。选好基后，几何 Hecke 作用在对应的非零特征层 ℱ 上得到什么？','A two-dimensional fiber returns with matrix diag(i, −i), of trace zero. After choosing a basis, what does geometric Hecke give on its nonzero eigensheaf ℱ?'),options:['0','ℱ','ℱ ⊕ ℱ'],ans:2,why:tr('零是矩阵的迹。即使换成单位矩阵，迹变成 2，纤维仍是二维。每个基向量对应一份 ℱ。','Zero is the trace. For the identity the trace becomes 2, yet the fiber still has two dimensions. Each basis vector gives one copy of ℱ.'),back:10},
 {q:tr('固定曲线上的点 x。从丛 B 出发做所有允许的修改，Hecke 操作要收集什么？','Fix x on the curve and make all allowed modifications of a bundle B. What does the Hecke operation collect?'),options:[tr('各个 ℱ(B′)','Data ℱ(B′)'),tr('附近各点的坐标','Nearby coordinates'),tr('一次绕圈的迹','A loop trace')],ans:0,why:tr('x 规定在哪里修改。沿每种修改去取得到的丛 B′ 上的数据，再把数据收回到起点 B。','The point x specifies where to modify B. For each modification, take the sheaf data at the resulting B′ and gather them back at B.'),back:8}
]}
// Revisiting a diagram or translating a question should not erase an attempt.
const attempts=new Map();
function answer(b){
 const j=Number(b.dataset.test),question=questions()[j],group=b.closest('.quiz-item');
 attempts.set(j,Number(b.dataset.option));
 const good=Number(b.dataset.option)===question.ans;
 group.querySelectorAll('button[data-test]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
 group.dataset.result=good?'good':'bad';
 group.querySelector('.answer').innerHTML='<strong>'+(good?tr('答对了。','Correct. '):tr('再想想。','Try once more. '))+'</strong>'+question.why;
 const score=$$('.quiz-item[data-result="good"]').length;
 $('#score').textContent=score+' / 3'+(score===3?tr('　全部答对','  ·  All correct'):'')
}
function quiz(){
 return questions().map((q,j)=>'<section class="quiz-item"><h3>'+q.q+'</h3><div class="quickChoice">'+q.options.map((a,k)=>'<button data-test="'+j+'" data-option="'+k+'" aria-pressed="false">'+a+'</button>').join('')+'<button class="details" data-revisit="'+q.back+'">'+tr('看图','Revisit')+'</button></div><p class="answer" aria-live="polite"></p></section>').join('')+'<div class="jumps"><span id="score" role="status">0 / 3</span>'+'<button class="details" id="retryQuiz">'+tr('重做','Try again')+'</button>'+miniJump(0,tr('回到序幕','Back to start'))+'</div><section class="lesson"><h3>'+tr('合上页面，自己讲一遍','Close the page and explain')+'</h3><p>'+tr('为什么一个迹可能丢掉信息？从函数换到层，特征方程里什么保留下来，什么换成了向量空间？','What can a trace forget? When a function becomes a sheaf, what survives in the eigenvalue equation and what becomes a vector space?')+'</p></section>'
}


function cite(url,title){return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+'</a>'}
function refs(){
 const kw='https://arxiv.org/pdf/hep-th/0604151v3#page=', lmf='https://www.lmfdb.org/',yt='https://www.youtube.com/watch?v=_bJeKUosqoY&t=';
 const kwLink=(page,t)=>[kw+page,'Kapustin & Witten · '+t+' · p. '+page];
 const block=(heading,...rows)=>'<section class="references"><h3>'+heading+'</h3>'+rows.map(a=>cite(...a)).join('')+'</section>';
 return block(tr('两部导览片','Two visual introductions'),
   [yt+'8s','Quanta Magazine · '+tr('从数学地图出发','A map of mathematics')+' · 00:08'],
   [yt+'490s','Quanta Magazine · '+tr('模 31 的点数','Counting modulo 31')+' · 08:10'],
   [yt+'631s','Quanta Magazine · '+tr('费马大定理','Fermat’s last theorem')+' · 10:31'],
   ['https://x.com/petergostev/status/2137940720379920646','Peter Gostev · '+tr('从模形式读回点数','From coefficients back to points')])+
 block('OpenAI · '+TensorCurve.title(),...TensorCurve.sources())+
 block(tr('算术与自守形式','Arithmetic and automorphic forms'),
   ['https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=7','Scholze · '+tr('素数与闭轨，第 7–10 页','Primes and closed orbits, pp. 7–10')],
   ['https://math.uchicago.edu/~may/REU2016/REUPapers/Zimmerman.pdf#page=20','Zimmerman · '+tr('有限域扩张上的点数，第 20 页','Point counts over extensions, p. 20')],
   [lmf+'EllipticCurve/Q/32/a/3','LMFDB · 32.a3 · y² = x³ − x'],
   [lmf+'ModularForm/GL2/Q/holomorphic/32/2/a/a/','LMFDB · 32.2.a.a · η(4z)² η(8z)²'],
   [lmf+'EllipticCurve/Q/11/a/2','LMFDB · 11.a2 · y² + y = x³ − x² − 10x − 20'],
   [lmf+'ModularForm/GL2/Q/holomorphic/11/2/a/a/','LMFDB · 11.2.a.a · η(z)² η(11z)²'],
   [lmf+'EllipticCurve/Q/124912/c/1','LMFDB · 124912.c1 · y² = x³ + x + 17'],
   ['https://math.stanford.edu/~conrad/papers/tswfinal.pdf#page=1','Breuil, Conrad, Diamond & Taylor · '+tr('模性定理 A','Modularity, Theorem A')],
   ['https://www.numdam.org/article/ASENS_1978_4_11_4_471_0.pdf#page=3','Gelbart & Jacquet · '+tr('对称平方提升','The symmetric square lift')],
   ['https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Challenge.lean#L4389-L4402','constantterm/gln · '+tr('数域互反的陈述','Statement of number field reciprocity')])+
 block(tr('几何与物理','Geometry and physics'),
   kwLink(81,tr('复联络','Complex connection')),kwLink(122,tr('Wilson 线与点膜','Wilson lines and point branes')),
   kwLink(130,tr('磁缺陷','Magnetic defects')),kwLink(182,tr('保持 Higgs 场','Preserving the Higgs field')),
   ['https://arxiv.org/pdf/hep-th/0512172#page=45','Frenkel · '+tr('Hecke 作用','Hecke operators')+' · p. 45'],
   ['https://arxiv.org/pdf/hep-lat/0312036#page=5','Bloch et al. · '+tr('SU(2) 格点作用量 · 式 (8)–(9)','SU(2) lattice action · Eqs. (8)–(9)')],
   ['https://arxiv.org/abs/2409.09856',tr('几何朗兰兹证明 V · 特征零','Proof of geometric Langlands V · characteristic zero')],
   ['https://raw.githubusercontent.com/yang-mills-group/YM/319ecd5274241200b27bb5b143a59133fd670ea6/docs/assessment-1.pdf#page=5',tr('OpenAI 纯 Yang–Mills 构造的工作组报告 · 第 5–8、13 页','Working group on OpenAI’s Yang–Mills construction · pp. 5–8, 13')],
   ['https://raw.githubusercontent.com/yang-mills-group/submissions/923ac56b962c3981c9068f0b47ef47eb6ae3e9d7/docs/assessments/november-4-assessment.pdf',tr('杨–米尔斯工作组 · 11 月补充评估','Yang–Mills working group · November supplement')])+
 block(tr('继续探索','Explore further'),
   ['../ATG/',tr('算术张量几何 · 怎样从有限观测恢复 Hecke 数据？','Arithmetic Tensor Geometry · Recovering Hecke data')],
   ['../',tr('互动数学导读首页','Interactive mathematics home')])
}
function basics(){
 const terms=[
  ['特征值与本征值','Eigenvalue','如果非零向量 v 经过矩阵 A 变成 λv，就说 v 是特征向量，λ 是本征值，也叫特征值。把 v 换成函数 f，就能问一个操作是否只让 f 多了一个倍数。','If a nonzero v becomes λv under A, then v is an eigenvector and λ its eigenvalue. Replace v with a function f and ask whether an operation simply scales f.'],
  ['有限域与好素数','Finite fields and good primes','模素数 p 计算时，只有 p 个不同的余数，非零数都能做除法。若椭圆曲线约化后依然光滑，这里就称 p 是好素数。页面可选的 p 对三条曲线都是好素数。','Modulo a prime p there are p remainders and every nonzero one has an inverse. A prime is good for our curve when the reduced curve is smooth. The prime selectors here only offer primes good for all three curves.'],
  ['迹与 Frobenius','Trace and Frobenius','矩阵的迹是对角元之和，换基不会改变它。Frobenius 在特征 p 下将坐标取 p 次方。它在曲线附带的二维数据上的迹等于 p + 1 减去点数。','Trace adds diagonal entries and survives a change of basis. Frobenius raises coordinates to their pth powers in characteristic p. On the two-dimensional data attached to the curve its trace equals p + 1 minus the point count.'],
  ['模形式与 Hecke 算子','Modular forms and Hecke operators','模形式是满足特定对称性的全纯函数，可以展开成许多频率。一个 Hecke 操作把若干变换后的函数按规则加起来。在这里，归一化特征形式的第 p 个系数恰好就是 Hecke 本征值。','A modular form is a holomorphic function with special symmetries. A Hecke operator adds transformed functions with specified weights. For a normalized eigenform here, coefficient p is exactly the Hecke eigenvalue.'],
  ['丛、纤维和局部系统','Bundles, fibers and local systems','在曲线上每一点安放一个向量空间，称为那一点的纤维。向量丛在小区域里看起来像一排相同的空间。局部系统还规定沿路搬运向量的方式，路径固定端点连续变形时结果不变。','A bundle puts a vector space, the fiber, at each point and looks like a product locally. A local system lets us transport vectors along paths. The result stays fixed under continuous deformations with the endpoints held still.'],
  ['场与联络','Fields and connections','场可以先理解为各点上的数据。联络规定怎样比较相邻位置的向量。沿细分的路径连续比较，就得到一个平行移动矩阵。一般联络的搬运可能依赖整条路径。','Think of a field as data at each point. A connection tells us how to compare vectors nearby. Successive comparisons along a path give a parallel transport matrix. For a general connection it can depend on the full path.'],
  ['层和张量积','Sheaves and tensor products','层说明局部数据怎样限制到更小区域，以及怎样把重叠处相配的数据粘在一起。把层与二维空间取张量积，选基后看起来像两份层。','A sheaf tells us how data restrict to smaller regions and how compatible pieces glue together. Tensoring a sheaf with a two-dimensional vector space looks like two copies after we choose a basis.'],
  ['对偶与严格证明','Duality and proof','扭曲的超对称场论给出了电、磁线算子相配的物理图景。几何朗兰兹的数学证明另有论证。纯杨–米尔斯的严格构造和数域互反分别解决不同的问题。','Twisted supersymmetric field theory predicts matching electric and magnetic lines. The proof of geometric Langlands has an independent mathematical argument. Constructing pure Yang–Mills theory and proving number field reciprocity address different questions.']
 ];
 return terms.map(t=>'<details><summary>'+tr(t[0],t[1])+'</summary><p>'+tr(t[2],t[3])+'</p></details>').join('')
}
// A local calculation for the curve and prime currently on screen.
// At the odd good primes in the menu, one 2-adic representation suffices.
function linkedNotes(){
 const {curve,form,rows}=Models.linked(s.curve,s.p,s.otherForm);
 const {p,N,a,b}=rows.find(row=>row.p===s.p);
 const lines=[
   [tr('先看素数 ','Start at p = ')+p,
    tr('曲线 '+curve.letter+' 在模 '+p+' 时有 '+N+' 个点，已计入无穷远点。蓝色数字是 Frobenius 的迹，'+p+' + 1 − '+N+' = '+fmt(a)+'。棕色数字是模形式 '+form.letter+' 的第 '+p+' 个系数，为 '+fmt(b)+'。',
       'Curve '+curve.letter+' has '+N+' points modulo '+p+', including the point at infinity. The blue number is the Frobenius trace, '+p+' + 1 − '+N+' = '+fmt(a)+'. The brown number is coefficient '+p+' of form '+form.letter+', which is '+fmt(b)+'.')],
   [tr('三个素数怎样联系起来？','What links the three primes?'),
    tr('固定椭圆曲线 E。它的所有 2 的幂次扭点给出一个二维伽罗瓦表示 ρ。每个奇好素数 p 给出一个 Frobenius 共轭类。把这些不同的输入交给同一个 ρ，就得到各自的矩阵。换基可能改变矩阵，但迹不变。每条轨道只走一圈。若绕两圈，就要改读矩阵平方的迹。各条轨道的周期是 log p。',
       'Fix an elliptic curve E. Its points of order a power of 2 give a single two-dimensional Galois representation ρ. Each odd prime of good reduction supplies a Frobenius conjugacy class. Applying the same ρ at each prime gives matrices whose traces do not depend on a choice of basis. Each orbit stops after one lap. A second lap would give the trace of the squared matrix. The period is log p.')],
   [tr('互反定理在这里说了什么？','What does reciprocity say here?'),
    tr('模性定理为 ℚ 上的 E 配上一个归一化的权二新形式 f。每个好素数 p 对应一个 Hecke 算子，它满足 Tₚ f = aₚ(f) f。对这里的所有奇好素数，都有 tr ρ(Frobₚ) = aₚ(f)。换了 p，仍用同一个 f。这是朗兰兹互反在椭圆曲线上的例子。',
       'The modularity theorem pairs E over ℚ with one normalized weight-two newform f. For each good prime p, the Hecke operator satisfies Tₚ f = aₚ(f) f. At every odd good prime, tr ρ(Frobₚ) = aₚ(f). We change p and keep f. This is an elliptic-curve example of Langlands reciprocity.')],
   [tr('只看一个素数会怎样？','Can one prime fool us?'),
    tr('选曲线 C 和素数 17，再换成模形式 A。在 17 处两边都是 2，在 5 处却是 2 和 −2。只要一处不合就能排除这对对象。三处都吻合只能举例，所有好素数处的结论来自模性定理。',
       'Choose curve C and prime 17, then try form A. Both readings are 2 at 17. At 5 they are 2 and −2. One disagreement rules out the pair. Three agreements illustrate the theorem. Modularity gives the result for all good primes.')],
   [tr('哪些数字是分开算的？','Which calculations are independent?'),
    tr('曲线一侧直接数点。模形式 A、B 一侧分别展开 η(4z)²η(8z)² 和 η(z)²η(11z)²。模形式 C 的系数由点数递推，只用来说明对应。闭轨和光点演示读数的顺序，连线不表示素数之间有额外的算术关系。',
       'We count points directly. For forms A and B we separately expand η(4z)²η(8z)² and η(z)²η(11z)². For form C the coefficients come from the point counts, so the comparison is illustrative. The lines show which readings to compare. They encode no extra arithmetic relation between primes.')]
 ];
 return lines;
}

function reciprocityNotes(){
  const {p,curve}=s,E=Models.curves[curve],{points,N,a}=Models.count(curve,p);
  const b=E.a[p], sub=n=>'<sub>'+n+'</sub>', T='T'+sub(p), F='F'+sub(p);
  const lesson=(heading,body,extra='')=>'<section class="lesson"><h3>'+heading+'</h3><p>'+body+'</p>'+extra+'</section>';
  const listed=points.map(([x,y])=>'('+x+', '+y+')').join('  ');
  let html='<section class="worked matchWork"><h3>'+curveName(curve)+'　·　p = '+p+'</h3><p>'+
    tr('把 0 到 '+(p-1)+' 的余数两两代入 '+E.eq+'，得到 '+points.length+' 个平面解。加上无穷远点，N = '+N+'。',
       'Test each pair of residues from 0 to '+(p-1)+' in '+E.eq+'. There are '+points.length+' affine solutions. Include the point at infinity to get N = '+N+'.')+
    '</p><div class="matchCalc">Tr('+F+') = '+p+' + 1 − '+N+' = <b class="blue">'+fmt(a)+'</b></div>'+
    '<details><summary>'+tr('展开所有解','See every solution')+'</summary><p class="matchPoints">'+listed+'　∞</p></details></section>';
  // Display the selected term even when its coefficient vanishes.
  let expansion='f = q';
  for(let n=2;n<=p;n++){
    const v=E.a[n];
    if(!v&&n!==p)continue;
    const term=(v<0?'−':'+')+'&nbsp;'+(Math.abs(v)===1?'':Math.abs(v))+'q<sup>'+n+'</sup>';
    expansion+=' '+(n===p?'<b class="red">'+term+'</b>':term)
  }
  const product=E.eta?.map(m=>'η('+(m===1?'':m)+'z)²').join(' ');
  const source='https://www.lmfdb.org/ModularForm/GL2/Q/holomorphic/'+E.conductor+'/2/a/a/';
  const origin=E.eta?tr('把 '+cite(source,product)+' 展开成 q 的幂级数，不需要点数。','Expand '+cite(source,product)+' in powers of q without using point counts. '):
    tr('曲线 C 的级数由点数和 Euler 因子递推得到。选 A 或 B 可独立核对。','C uses point counts and Euler factors to build this series. Choose A or B for an independent check. ');
  html+='<section class="worked matchWork matchSeries"><h3>'+tr('模形式的第 '+p+' 个系数','Coefficient '+p+' of the modular form')+'</h3><p>'+origin+
    tr('红色项的系数是 '+fmt(b)+'。','The coefficient of the red term is '+fmt(b)+'.')+'</p><div class="matchCalc">'+expansion+' + ⋯</div></section>';
  html+=lesson(tr('这个系数为什么是特征值？','Why is that the eigenvalue?'),
    tr('归一化后，f 的一次项是 q。Hecke 算子把第 '+p+' 项的系数移到一次项。比较 '+T+'f = λf 两边的 q 系数，左边是 a'+sub(p)+'，右边是 λ × 1，所以 λ = '+fmt(b)+'。',
       'The normalized form f starts with q. The Hecke operator puts coefficient '+p+' in the first position. Compare the coefficients of q in '+T+'f = λf. On the left we get a'+sub(p)+', on the right λ × 1. Thus λ = '+fmt(b)+'.'));
  if(E.eta){
    // The first six terms of T_p f need the input through q^(6p).
    const coeff=Models.series(curve,p*6),indices=[1,2,3,4,5,6];
    const transformed=indices.map(n=>coeff[n*p]+(n%p===0?p*coeff[n/p]:0));
    const scaled=indices.map(n=>a*coeff[n]);
    const row=(label,values)=>'<tr><th scope="row">'+label+'</th>'+values.map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>';
    const proof='https://ocw.mit.edu/courses/18-783-elliptic-curves-spring-2021/e5bb504df8307e211aa207c016e97025_MIT18_783S21_notes24.pdf#page=6';
    html+=lesson(tr('用六项核对这个倍数','Check the multiplier on six terms'),
      tr('把上面的级数展开到 q<sup>'+(p*6)+'</sup>。对这里的权二形式，'+cite(proof,'Hecke 公式')+' 给出第 n 项系数 a<sub>pn</sub> + p a<sub>n/p</sub>。下标不是整数时按零算。把它与上面数出的迹乘 a<sub>n</sub> 逐项对照。',
         'Extend the series through q<sup>'+(p*6)+'</sup>. For our weight-two forms the '+cite(proof,'Hecke formula')+' gives a<sub>pn</sub> + p a<sub>n/p</sub> at index n, with a nonintegral index contributing zero. Compare this with the point-count trace times a<sub>n</sub>.'),
      '<table class="matchTable"><thead><tr><th scope="col">n</th>'+indices.map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead><tbody>'+
        row('f',coeff.slice(1,7))+row(T+'f',transformed)+row('Tr('+F+') f',scaled)+'</tbody></table>'+
      '<p>'+tr('这张表只核对前六项。对所有好素数和所有项都成立的结论来自模性定理和本征形式的性质。','The table checks only six terms. Modularity and the eigenform property give the identity for all good primes and all coefficients.')+'</p>');
  }
  html+=lesson(tr('两幅立体图怎样读？','Reading the two 3D views'),
    tr('左图取复数 x，把方程解出的两个 y 值画在上方。三个坐标是 x 的实部、虚部和 y 的实部，按画面平移和缩放。深蓝线标出实数解。投影可能让不同的点重叠。旁边的方格独立地在模 '+p+' 下数点。','On the left, solve for the two y values above a complex x. The three coordinates are the real and imaginary parts of x and the real part of y, centered and scaled to fit. Dark blue marks the real locus. Distinct points can overlap in projection. The grid counts solutions separately modulo '+p+'.')+
    '</p><p>'+tr('右图以 q 的实部和虚部为底，在 |q| ≤ 0.9 的圆盘上画出前 31 项之和的实部。点「展开波形」，沿圆周走一圈，把沿途的高度依次画成蓝线。橙线只画傅里叶展开的第 '+p+' 项。','On the right, the horizontal coordinates are the real and imaginary parts of q. Height shows the real part of the first 31 terms on |q| ≤ 0.9. Choose “3D + waves” to trace the height along the rim in blue. Orange isolates term '+p+' of the Fourier expansion.')+
    '</p><p>'+tr('沿圆周取 q = 0.9 e<sup>iθ</sup>，第 p 项的实部是 a<sub>p</sub> · 0.9<sup>p</sup> cos(pθ)。立柱直接标出系数 a<sub>p</sub>。换素数时，曲线、模形式和蓝线都不变。','On the rim, q = 0.9 e<sup>iθ</sup>, so the real part of term p is a<sub>p</sub> · 0.9<sup>p</sup> cos(pθ). The bar gives the coefficient a<sub>p</sub> itself. Changing the prime leaves the curve, the form and the blue wave fixed.'));
  return html
}
function panel(kind){
 if(s.playing||s.gapRun)halt();
 dlg.dataset.mode=kind;
 const data={
   atc:['OpenAI · Langlands',TensorCurve.title()],
   eigen:['Eigenvectors',tr('特征值的三种读法','One equation, three settings')],
   routes:['Joint measurements',tr('两次测量，能拼在一起吗？','What can two measurements reveal?')],
   map:['Langlands Atlas',tr('四个领域，一条线索','Four fields, one idea')],
   quiz:['Quick check',tr('三道题，看懂了多少？','Three questions')],
   inverse:['Quantitative inverse Langlands',tr('多少个读数才够？','How many readings are enough?')],
   product:['Chinese remainder theorem',tr('把几个素数乘起来','When primes multiply')],
   volume:['Four dimensions',tr('一个 16，两种几何','Two geometries, one 16')],
   notes:inLinked()?['Langlands reciprocity',tr('同一个表示怎样读出不同素数？','One representation at many primes')]:s.i===2?[slide.en,tr('迹与特征值怎样吻合？','How does the trace match the eigenvalue?')]:
     inRecovery()?['Frobenius · tr',tr('从素数的影子找回曲线','Recovering a curve from traces')]:inShadow()?['Frobenius · det',tr('整数怎样成为几何的影子？','How can geometry leave a number?')]:s.i===6&&s.ym==='field'?['Yang–Mills · SU(2)',tr('从一条边到质量间隙','From a single link to a mass gap')]:[slide.en,slide.note],
   verify:['Two laps',tr('转角能预测点数吗？','Can the angle predict a count?')],
   curves:['Elliptic curves',tr('三条曲线，怎样选？','Which curve should I choose?')],
   angles:['Frobenius angles',tr('同一素数，三条曲线','One prime, three curves')],
   compare:['Local data',tr('一个素数能认出曲线吗？','Does one prime identify a curve?')],
   book:['Further reading',tr('阅读资料','Reading room')]
 };
 if(!data[kind])return;
 $('#drawer-tag').textContent=data[kind][0];$('#drawer-title').textContent=data[kind][1];
 const el=$('#inside');
 if(kind==='atc'){
   TensorCurve.open(el);
 }else if(kind==='eigen'){
   el.innerHTML='<div id="algebra"></div>';eigenDiagram();
 }else if(kind==='routes'){
   el.innerHTML=routes();traceTest(1)
 }else if(kind==='map'){
   el.innerHTML='<div id="atlas">'+drawAtlas()+'</div><section id="mapcopy" aria-live="polite"></section><div class="foottools">'+TensorCurve.link()+'<button data-panel="routes">'+icon('map')+tr('五条算术路线','Five research routes')+'</button><button data-panel="book">'+icon('book')+tr('术语与资料','Glossary and sources')+'</button><button data-panel="quiz">'+icon('check')+tr('三题自测','Quick quiz')+'</button></div>';
   showWorld(s.i<=1?0:s.i<=4?1:s.i===5||s.i===9?2:3);
 }else if(kind==='inverse'){
   el.innerHTML=PrimeRecovery.research(inRecovery()?s.recovery:PrimeRecovery.fresh('first',true))
 }else if(kind==='product'||kind==='volume'){
   PrimeProducts.open(el,kind)
 }else if(kind==='notes'){
   el.innerHTML=(s.i===2?reciprocityNotes():'')+(inLinked()?linkedNotes():inRecovery()?PrimeRecovery.notes(s.recovery):inShadow()?PrimeShadow.notes(s.p):s.i===6?YangMills.notes():s.i===2?slide.detail:[extraLessons()[s.i],...slide.detail]).map(([title,desc],i)=>'<section class="'+(i||s.i===2?'lesson':'worked')+'"><h3>'+title+'</h3><p>'+desc+'</p></section>').join('')+(inRecovery()?PrimeRecovery.links():inShadow()?PrimeShadow.citation()+'<div class="jumps"><button class="details" data-record="first">'+tr('反过来找曲线','Recover the curve')+'</button><button class="details" data-panel="volume">'+tr('四维的 16','16 in four dimensions')+'</button></div>':s.i===6?YangMills.citation():inLinked()?'<p class="orbit-link">'+cite('https://math.mit.edu/classes/18.783/2025/LectureNotes24.pdf#page=13',tr('Sutherland · 椭圆曲线的模性 ↗','Sutherland · Modularity of elliptic curves ↗'))+'</p>':s.i===3?'<p class="orbit-link">'+cite('https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=9',tr('对照 Scholze 第 9 页的原图 ↗','See Scholze’s illustration on page 9 ↗'))+'</p>':'')+'<div class="foottools"><button data-panel="book">'+icon('book')+tr('术语与原文','Glossary and sources')+'</button><button data-panel="eigen">'+tr('特征值','Eigenvalues')+'</button>'+(s.i<10?miniJump(s.i+1,tr('下一幕','Next scene')):'<button class="outline" data-panel="quiz">'+tr('三题自测','Quick quiz')+'</button>')+'</div>';
   if(s.i>=2&&s.i<=5&&!inShadow()&&!inRecovery()){
     el.querySelector('.worked,.lesson')?.insertAdjacentHTML('afterend','<div class="jumps">'+TensorCurve.link()+'</div>');
   }
 }else if(kind==='curves'){
   el.innerHTML=whichCurve()
 }else if(kind==='verify'){
   el.innerHTML=twoLaps()
 }else if(kind==='angles'){
   el.innerHTML='<div id="angles"></div>';angles(s.p);
 }else if(kind==='compare'){
   el.innerHTML='<div id="compare-content"></div>';
   comparison(31)
 }else if(kind==='quiz'){
   el.innerHTML=quiz();
   for(const [j,k] of attempts)answer(el.querySelector('[data-test="'+j+'"][data-option="'+k+'"]'));
 }
 else{
   el.innerHTML='<p class="intro">'+tr('从矩阵的特征值开始，只需要微积分、复数和线性代数。每一幕的「看推导」都附有一个能手算的例子。','Basic calculus, complex numbers and linear algebra are enough to start. Each “How it works” opens with a calculation you can do by hand.')+'</p><div class="jumps">'+'<button class="outline" data-panel="eigen">'+tr('特征值','Eigenvalues')+'</button><button class="outline" data-panel="map">'+tr('数学地图','Open map')+'</button>'+TensorCurve.link()+'<button class="details" data-panel="routes">'+tr('五条算术路线','Research routes')+'</button><button class="details" data-panel="quiz">'+tr('三题自测','Quick quiz')+'</button></div><h3 class="section-head">'+tr('随手查词','Glossary')+'</h3><div class="glossary">'+basics()+'</div>'+refs()+'<section class="references"><h3>'+tr('下载导览录音','Download the audio tour')+'</h3><a href="./audio/tour-zh.mp3?rev=linked1" download>普通话 · MP3 · 08:00</a><a href="./audio/tour-en.mp3?rev=linked1" download>English · MP3 · 08:00</a></section><p class="credits">'+tr('左右方向键切换章节，K 键播放或暂停。点 1× 可调速，点扬声器可以静音。普通话和英语旁白由 ElevenLabs 合成。','Use the arrow keys to change scenes and K to play or pause. Change speed with 1× and mute with the speaker. Mandarin and English narration generated with ElevenLabs.')+'</p>'
 }
 if(!dlg.open)dlg.showModal();url();$('#close').focus({preventScroll:true});dlg.scrollTop=0;el.scrollTop=0;
}


function traceTest(sign){
 const area=$('#product');
 area.innerHTML='<div class="matrix-pair"><span>A = diag(1, −1)</span><span>B = diag('+(sign>0?'1, −1':'−1, 1')+')</span></div>'+
 '<div class="quickChoice"><button data-sign="1" aria-pressed="'+(sign>0)+'">B = A</button><button data-sign="-1" aria-pressed="'+(sign<0)+'">B = −A</button></div>'+
 '<div class="matrix-pair result" role="status"><span>tr A = tr B = 0</span><strong class="'+(sign===1?'blue':'red')+'">tr(AB) = '+(sign===1?'2':'−2')+'</strong></div>';
}
function routes(){
 const row=(title,body,link,anchor)=>'<details><summary>'+title+'</summary><p>'+body+'</p><p>'+cite(link,anchor)+'</p></details>';
 return '<p>'+tr('假设 A 和 B 作用在同一个二维空间里。切换 B 的符号，先分别求迹，再把矩阵相乘后求迹。','Let A and B act on the same two-dimensional space. Switch the sign of B. Compare the two separate traces with the trace of the product.')+'</p><div id="product"></div><p>'+
 tr('同一个基下，AB 是 I 或 −I。若允许两边各自换基，仅把 B 的坐标交换就能使结果反号。因此跨位置的联合测量必须先说明两个空间如何识别。','In a common basis the product is I or −I. If we can change the bases independently, swapping the coordinates for B alone flips the answer. A joint measurement across places first needs a rule identifying the spaces.')+
 '</p><h3 class="section-head">'+tr('五条路线分别提供什么？','What does each route contribute?')+'</h3><div class="glossary">'+
 row('Scholze · '+tr('多点修改','Several modifications'),tr('在有限域曲线上，shtuka 允许在标记点修改丛，并把末端和一开始的 Frobenius 拉回联系起来。多点共用一个对象。怎样把这套几何搬到整数上，是讲义提出的研究方向。','On a curve over a finite field, a shtuka combines modifications at marked points with a closing condition using Frobenius pullback. All legs belong to one object. The notes ask how to realize such geometry over the integers.'),'https://people.mpim-bonn.mpg.de/scholze/Jugendtraum.pdf#page=19','Jugendtraum · Def. 2.5')+
 row('constantterm/gln · '+tr('数域互反','Number fields'),tr('同一个全局表示要在各个好素数处给出相配的参数。上面两条不同曲线在 31 处碰巧相同，说明为什么只核对一个素数远远不够。','One global representation must deliver matching parameters at every good prime. Two different curves agreeing at 31 illustrate how little a single match guarantees.'),'https://github.com/constantterm/gln/blob/9924a353b78b2920c20fdf585ae0e302d6206451/Challenge.lean#L4389-L4402','Challenge.lean · '+tr('互反命题','Reciprocity'))+
 row('OpenAI ATG · '+tr('共同截面与算术张量曲线','Common sections and the arithmetic tensor curve'),tr('给两个位置施加限制，先限制哪边、再沿哪边取截面，都要核实比较的是同一个对象。这样才能对同一个度数给出上下界。算术张量曲线把各处的读数放进同一个带时间流的空间。','Restrict in one direction and take sections in the other. After reversing the construction, one must compare the same object to bound a single degree from both sides. The arithmetic tensor curve organizes readings at all places in one space with a time flow.'),'https://github.com/openai/math/blob/82134501e62799757b9ca899d24403885c3dd1bf/preprints/The-Riemann-hypothesis-for-elliptic-curves-over-Q-and-their-symmetric-powers-December-19-2026/build/main.tex#L45809-L45868','OpenAI · '+tr('椭圆曲线与对称幂','Elliptic curves and symmetric powers'))+
 row('Le Blanc · '+tr('格与映射链','Lattices and maps'),tr('把一串整数格之间的映射保存在带分次的对象中，能读回每个映射。若只知道每个核的大小，丢掉的是哪些方向互相对应。','An encoding in a graded object can retain the maps along a chain of lattices. Keeping only the kernel sizes loses information about which directions correspond.'),'https://hexagonmath.org/pdf/2612.03516v1#page=25','Le Blanc · Thm. 10.4')+
 row('Gao · '+tr('恢复与稳定性','Recovery and stability'),tr('已知一批受误差影响的读数，还能判断目标量的符号吗？算术相交的研究比较两件事，恢复误差有多大，改变符号至少需要多大的扰动。','Can imperfect observations determine the sign of a quantity? The arithmetic intersection approach compares a recovery error with the smallest perturbation capable of flipping the sign.'),'../ATG/#map',tr('算术张量几何研究图','Arithmetic Tensor Geometry map'))+
 '</div><section class="lesson"><h3>'+tr('从多处回到一处','A local example')+'</h3><p>'+tr('Shurui Liu 的例子在同一个地方让同一参数取多个值。用交换映射 τ，能把上面的乘积迹写成 tr((A ⊗ B)τ)。这个恒等式不提供不同素数之间的天然换基。','In Shurui Liu’s local setting, several values belong to one parameter at a single place. With the swap map τ the trace of the product equals tr((A ⊗ B)τ). The identity alone supplies no common basis across different primes.')+' '+cite('https://srliu.com/math_papers/categorical_local_langlands.pdf#page=132','§8.1 · pp. 132–133')+'</p></section><div class="foottools"><button data-panel="map">'+icon('map')+tr('数学地图','Map')+'</button><button data-panel="compare">'+tr('比较两条曲线','Compare curves')+'</button><button data-record="first">'+tr('从影子重建','Recover a curve')+'</button></div>'
}


/* Three increasingly rich meanings of “acting by a scalar”.  The vertical
   entries share a layout so the replacement of a scalar is easy to see. */
function eigenDiagram(mode=0,ex=0,focus=false) {
 const layer=$('#algebra');
 const parts=[
   {name:tr('矩阵','Matrix'),op:'A',arg:'v',mult:ex===0?'3':ex===1?'−2':'?',join:'',
    row:['v = (1, 0)','v = (0, 1)','v = (1, 1)'],
    read:tr('取 A = diag(3, −2)。第一坐标乘 3，第二坐标乘 −2。','Take A = diag(3, −2). Multiply the first coordinate by 3 and the second by −2.'),
    base:tr('换一个向量','Choose a vector'),back:2},
   {name:tr('函数','Function'),op:'T<sub>'+(ex===0?'5':'13')+'</sub>',arg:'f',mult:ex===0?'−2':'6',join:'',
    row:['p = 5','p = 13'],read:tr('模形式 f 是这里的特征向量。算子 Tₚ 随素数变化，作用后始终回到同一个函数 f 的倍数。','A modular form f plays the role of an eigenvector. Changing the prime changes the Hecke operator Tₚ. The result remains a multiple of the same function f.'),
    base:tr('选择一个素数','Choose a prime'),back:2},
   {name:tr('层','Sheaf'),op:'ℋ<sub>x</sub>',arg:'ℱ',mult:'ℒ<sub>x</sub>',join:' ⊗ ',
    row:[tr('一维纤维','One dimension'),tr('二维纤维','Two dimensions')],read:tr('在曲线上固定一个点 x。把所有允许的修改合并后，特征层保留下来，连同一个向量空间。改变 x 时还要记得怎样在纤维之间搬运。','Fix x on a curve. Gather the allowed modifications. The eigensheaf returns together with a vector space. As x moves, keep the transport between fibers.'),
    base:tr('选择纤维维数','Choose the fiber dimension'),back:10}
 ];
 let P=parts[mode];
 const tabs=parts.map((obj,k)=>'<button data-eigen="'+k+'" aria-pressed="'+(k===mode)+'">'+obj.name+'</button>').join('');
 const opts=P.row.map((v,j)=>'<button data-example="'+j+'" data-layer="'+mode+'" aria-pressed="'+(ex===j)+'">'+v+'</button>').join('');
 let visual='',detail='';
 if(mode===0){
   const [x,y]=[[1,0],[0,1],[1,1]][ex];
   const vector=(u,v,k,col)=>{
     const X=227+u*65,Y=128-v*46,dir=Math.atan2(Y-128,X-227);
     return '<path d="M227 128 '+X+' '+Y+'" stroke="'+col+'" stroke-width="4"/><path d="M0 0 -13 6 -13 -6Z" fill="'+col+'" transform="translate('+X+' '+Y+') rotate('+dir*180/Math.PI+')"/><text x="'+(X-(u===3?8:-20))+'" y="'+(Y+(k==='v'?-12:22))+'" fill="'+col+'">'+k+'</text>'
   };
   visual='<svg class="vectors" role="img" aria-label="v = ('+x+', '+y+'), Av = ('+3*x+', '+(-2*y)+')" viewBox="0 0 454 270"><g stroke="#cbdbf0">'+Array.from({length:7},(_,j)=>'<path d="M'+(32+65*j)+' 18v222"/>').join('')+Array.from({length:5},(_,j)=>'<path d="M12 '+(36+46*j)+'h430"/>').join('')+'</g><path d="M227 14v230M8 128h438" stroke="#8ca1b9" stroke-width="1.6"/>'+vector(3*x,-2*y,'Av','#1953b6')+vector(x,y,'v','#cb4222')+'<circle cx="227" cy="128" r="4" fill="#1e3659"/></svg>';
   detail=[tr('同一方向，长度变为三倍。特征值是 3。','Same direction, three times as long. The eigenvalue is 3.'),tr('方向翻转，长度变为两倍。特征值是 −2。','The vector reverses and doubles in length. Its eigenvalue is −2.'),tr('Av = (3, −2)，无法写成 (1, 1) 的倍数。一般的向量未必是特征向量。','Av = (3, −2). No scalar takes (1, 1) to this vector. Most vectors are not eigenvectors.')][ex];
 }else if(mode===1){
   const p=ex===0?5:13,m=Models.count('book',p);
   visual='<div class="example-result"><span>y² = x³ − x</span><span>'+tr('总点数','Points including infinity')+' &nbsp; '+m.N+'</span><strong>a<sub>'+p+'</sub> = '+p+' + 1 − '+m.N+' = '+fmt(m.a)+'</strong></div>';
   detail=tr('同一条曲线的不同点数，决定同一个 f 在不同算子下的特征值。','Different counts on the same curve determine eigenvalues of the same f for different operators.');
 }else{
   visual='<div class="example-result"><span>dim ℒ<sub>x</sub> = '+(ex+1)+'</span><strong>ℒ<sub>x</sub> ⊗ ℱ ≃ ℱ'+(ex?' ⊕ ℱ':'')+'</strong></div>';
   detail=tr('在一个点选定基后，'+(ex?'二维纤维给出两份特征层。改变基会把两份混合起来。':'一维纤维给出一份特征层。沿回路移动后，基向量仍可能转过一个相位。'),'After choosing a basis at one point, '+(ex?'a two-dimensional fiber gives two copies. Another basis mixes them.':'a one-dimensional fiber gives one copy. Around a loop the basis vector can still return with a phase.'));
 }
 const main=mode===0&&ex===2?'Av ≠ λv &nbsp; '+tr('对所有 λ','for every λ'):
   P.op+(mode===2?'('+P.arg+')':(' '+P.arg))+(mode===2?' ≃ ':' = ')+'<strong>'+P.mult+'</strong>'+P.join+' '+P.arg;
 layer.innerHTML='<div class="quickChoice">'+tabs+'</div><div class="first-equation">'+main+'</div><p>'+P.read+'</p>'+visual+'<div class="quickChoice options" role="group" aria-label="'+P.base+'">'+opts+'</div><p class="eigen-note" aria-live="polite">'+detail+'</p><div class="foottools"><button data-panel="map">'+icon('map')+tr('数学地图','Map')+'</button>'+(mode<2?'<button class="outline" data-eigen="'+(mode+1)+'">'+(mode===0?tr('换成函数','Use a function'):tr('换成层','Use a sheaf'))+'</button>':miniJump(10))+'</div>';
 if(focus)layer.querySelector(focus+'[aria-pressed="true"]')?.focus({preventScroll:true});
}


/* Same period for all three curves. The return angles use the actual counts. */
function angles(p,focus=false){
 const data=Object.entries(Models.curves).map(([key,curve])=>({key,curve,...Models.orbit(key,p)}));
 const same=data.find((d,j)=>data.some((b,k)=>k<j&&d.a===b.a));
 const cards=data.map(({key,curve,a,N,theta,degrees})=>{
   const x=60+46*Math.cos(theta),y=60-46*Math.sin(theta);
   const arc=[60+22*Math.cos(theta),60-22*Math.sin(theta)].join(' ');
   return `<button class="dial" data-follow="${key}" data-prime="${p}" title="${curve.eq}">
     <span>${curveName(key)}</span>
     <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="46" fill="#f5f9ff" stroke="#7996c4"/>
      <path d="M5 60h110M60 5v110" stroke="#97aecf"/>
      <path d="M82 60A22 22 0 0 0 ${arc}" fill="none" stroke="currentColor" stroke-width="1.5"/>
      <path d="M60 60L${x} ${y}" stroke="currentColor" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="4" fill="currentColor"/>
      <circle cx="60" cy="60" r="2.8" fill="#183962"/>
     </svg>
     <strong>${num(degrees,1)}°</strong>
     <span>N = ${N}</span>
     <span>a<sub>${p}</sub> = ${fmt(a)}</span>
   </button>`;
 }).join('');
 const ps=[...new Set([...primeMenu,p])].sort((a,b)=>a-b);
 const lead=tr('三条曲线共用同一个周期 ','All three curves share the same period of ')+
   '<span class="math">log '+p+' ≈ '+num(Math.log(p),2)+'</span>'+tr('。每条曲线的点数 N 决定转角。','. The count N on each curve determines its turn.');
 const comment=same?tr('有两条曲线在这里读数相同。试试 p = 5。','Two curves agree at this prime. Try p = 5.'):
   tr('这次，三个转角互不相同。换成 p = 31，看看哪两个会重合。','The three turns differ. At p = 31, which two coincide?');
 const div=$('#angles');
 div.innerHTML='<div class="quickChoice"><span>p =</span>'+ps.map(k=>'<button data-angular="'+k+'" aria-pressed="'+(p===k)+'">'+k+'</button>').join('')+'</div>'+
   '<div aria-live="polite"><p>'+lead+'</p><div class="dials">'+cards+'</div><p class="conclusion">'+comment+'</p></div>'+
   '<section class="lesson"><h3>'+tr('用计算器核对','Check on a calculator')+'</h3><p>'+tr('先算 aₚ = p + 1 − N，再算 θ = arccos(aₚ / (2√p))。角度取 0° 到 180°。点选表盘，回到对应的闭轨。','Compute aₚ = p + 1 − N, then θ = arccos(aₚ / (2√p)). Choose angles between 0° and 180°. Select a dial to follow that orbit.')+'</p></section>'+
   '<div class="foottools"><button data-shadow-prime="'+p+'">'+tr('看三维影子','See the 3D shadow')+'</button><button data-record="first">'+tr('反过来重建','Recover a curve')+'</button><button data-panel="compare">'+tr('核对两条曲线的点数','Check two point counts')+'</button><button data-panel="notes">'+tr('看推导','How it works')+'</button></div>';
 if(focus)div.querySelector('[data-angular][aria-pressed=true]')?.focus({preventScroll:true})
}

function twoLaps(){
 const {p,twice,N,a}=Models.orbit(s.curve,s.p),q=p*p;
 const field='𝔽<sub>'+q+'</sub>';
 return '<p>'+tr('曲线 ','The curve ')+activeCurve().eq+tr(' 在模 '+p+' 时有 '+N+' 个点，给出 aₚ = '+fmt(a)+'。绕两圈，两个根的转角都加倍，长度从 √p 变成 p。',' has '+N+' points modulo '+p+', so aₚ = '+fmt(a)+'. After two laps both angles double and the length of each root grows from √p to p.')+'</p>'+
   '<section class="worked"><h3>'+tr('从第一圈预测第二圈','Predict the second lap from the first')+'</h3>'+
   '<div class="mathline">α² + β² = '+safe(a)+'² − 2 × '+p+' = '+fmt(twice)+'</div>'+
   '<div class="mathline">#E('+field+') = '+q+' + 1 − '+safe(twice)+' = <b>'+(q+1-twice)+'</b></div></section>'+
   '<section class="lesson"><h3>'+tr('换一种方法检验','Check it by enumeration')+'</h3><p>'+tr('在 '+q+' 元域中逐个代入坐标，把无穷远点也计入。这个计算只用方程和有限域的运算。','Test coordinates in the field with '+q+' elements and include the point at infinity. This calculation uses only the equation and finite-field arithmetic.')+'</p></section>'+
   '<div id="verifyOutput" aria-live="polite"><button class="primary" data-lap-check>'+icon('check')+tr('枚举所有解','Count the solutions')+'</button></div>'+
   '<div class="foottools"><button data-panel="angles">'+tr('比较转角','Compare angles')+'</button>'+cite('https://math.uchicago.edu/~may/REU2016/REUPapers/Zimmerman.pdf#page=20',tr('点数公式的推导 ↗','Point-count formula ↗'))+'</div>'
}
function verifyLaps(){
 const {N,q,d}=Models.extension(s.curve,s.p),ok=q+1-Models.orbit(s.curve,s.p).twice===N;
 const output=$('#verifyOutput');
 output.innerHTML='<div tabindex="-1" class="conclusion"><strong>'+tr('直接数点','Direct count')+' &nbsp; '+(N-1)+' + 1 = '+N+' &nbsp; '+(ok?tr('与预测一致','Matches'):tr('需核对','Check result'))+'</strong></div>'+
   '<p>'+tr('把每个数写成 u + vt，其中 u、v 都按模 '+s.p+' 运算，并规定 t² = '+d+'。因为 '+d+' 在模 '+s.p+' 时没有平方根，这给出恰好 '+q+' 个域元素。它和模 '+q+' 的整数环有不同的乘法。','Write an element as u + vt, computing u and v modulo '+s.p+' and setting t² = '+d+'. Since '+d+' has no square root modulo '+s.p+', this gives a field with '+q+' elements. Its multiplication differs from integer arithmetic modulo '+q+'.')+'</p>';
 output.firstChild.focus({preventScroll:true})
}

function whichCurve(){
 const why={
  book:tr('先从它开始。只要算立方、做减法，就能得到方程右边。','Start here. Cube the input, then subtract the input itself.'),
  eleven:tr('用它和 C 做对照。两条曲线在模 31 时各有 25 个点。','Compare it with C. Both have 25 points modulo 31.'),
  quanta:tr('来自 Quanta Magazine 的影片。改用模 5，C 有 4 个点，B 有 5 个。','From the Quanta Magazine film. At 5, C has four points while B has five.')
 };
 const cards=Object.entries(Models.curves).map(([key,c])=>
    '<section class="curveRow"><div><h3>'+curveName(key)+' · '+curveUse(key)+'</h3><div class="curveEq">'+c.eq+'</div><p>'+why[key]+'</p></div>'+
    '<div class="curveRowTools"><button class="outline" data-select-curve="'+key+'">'+tr('用曲线 ','Select ')+c.letter+'</button>'+
    cite('https://www.lmfdb.org/EllipticCurve/Q/'+c.lmf,'LMFDB '+c.label+' ↗')+'</div></section>'
 ).join('');
 return '<p>'+tr('左边选方程，右边选素数 p。换曲线时 p 保持不变，便于比较。','Choose an equation on the left and a prime p on the right. Switching curves keeps p fixed.')+'</p>'+cards+
   '<details><summary>'+tr('导子 32、11 和 124912 是什么？','What do the conductors 32, 11 and 124912 mean?')+'</summary><p>'+
   tr('导子是附在整条曲线上的整数。它的素因子标出曲线取模后会退化的素数，指数还记录退化的信息。A 的导子是 32，只有素因子 2。B 的导子是 11。C 的导子是 124912，素因子为 2、37 和 211。菜单里的 p 都避开了这几处。',
      'The conductor is an integer attached to the curve. Its prime factors are exactly the primes of bad reduction. Their exponents record more about the degeneration. A has conductor 32 with only the prime factor 2. B has conductor 11. The factors of C’s conductor 124912 are 2, 37 and 211. All primes in our menu avoid these.')+'</p></details>'
}
