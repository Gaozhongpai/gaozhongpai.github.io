'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icons={
 play:'<path d="M5.8 3.85q0-1.3 1.2-.55l13 8q1.1.7 0 1.4l-13 8q-1.2.75-1.2-.55z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor" stroke="none"/>',
 full:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
 small:'<path d="M4 8h4V4m12 4h-4V4M4 16h4v4m12-4h-4v4"/>',
 map:'<path d="m3 5 6-2 6 2.5L21 3v16l-6 2-6-2.5L3 21zM9 3v15.5M15 5.5V21"/>',
 book:'<path d="M2 4.7q4.7-2.4 10 .6 5.3-3 10-.6v14.5q-4.7-2.45-10 .45-5.3-2.9-10-.45zM12 5.3v14.35"/>',
 hand:'<path d="M7.7 13.6V4.7a1.45 1.45 0 1 1 2.9 0V11m0-6V3.2a1.45 1.45 0 0 1 2.9 0V11m0-6a1.45 1.45 0 1 1 2.9 0v6.5-4a1.45 1.45 0 0 1 2.9 0V15a7 7 0 0 1-12.5 4.2l-4.2-6a1.5 1.5 0 0 1 2.25-1.9z"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 next:'<path d="m6 9 6 6 6-6"/>',
 more:'<path d="M5 12h14M12 5v14"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.7"/>',
 reset:'<path d="M5 8a8 8 0 1 1-.5 7M5 3v5h5"/>',
 sound:'<path d="M4 9h3l5-5v16l-5-5H4zm11-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 soundOff:'<path d="M3 9h4l5-5v16l-5-5H3zm13 1 5 5m0-5-5 5"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const app=$('#app'),plot=$('#plot'),chapters=$('#chapters'),dlg=$('#drawer'),player=$('#director');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const s={i:0,en:false,curve:'book',p:5,column:2,orbit:1,otherForm:false,shadow:PrimeShadow.fresh(),recovery:PrimeRecovery.fresh(),orbitTime:0,orbitStatic:motion.matches,power:2,loop:'dictionary',offset:0,travel:35,level:2,
  ym:'loops',field:FieldCube.fresh(null,motion.matches),mesh:16,cut:0,mixing:50,threshold:20,delay:20,gapRun:false,
  angle:60,boundary:0,higgs:0,latitude:65,paths:2,q:3,dual:'both',
  tilt:.595,roll:-.355,spin:0,clock:0,rotating:!motion.matches,playing:false,
  matchView:'pair',timed:false,voice:true,rate:1,at:0,cue:-1,done:false};
let gapStep=0,slide=story[0],lastDraw=0,lastTime=0,frame=0,drawing=true,drag=null;
const tr=(zh,en)=>s.en?en:zh;
const inRecovery=()=>s.i===3&&s.orbit===5;
const inLinked=()=>s.i===3&&s.orbit===3;
const linkedCue=3;
const linkedStart=()=>story[3].start+story[3].cues[linkedCue][0];
// Prime 31 is always the longest of the three displayed orbits.
const linkedSpeed=guided=>guided?1.85:2.65;
const linkedEnd=guided=>Math.log(31)*linkedSpeed(guided)+1.35;
const inDial=()=>s.i===3&&[1,2,6].includes(s.orbit);
const inShadow=()=>s.i===3&&s.orbit===4;
const inCube=()=>s.i===6&&s.ym==='field';
const scenes=()=>s.en&&typeof storyEN!=='undefined'?story.map((v,j)=>({...v,...storyEN[j]})):story;
const num=(v,n=0)=>(Math.abs(v)<.5/(10**n)?0:v).toFixed(n).replace('-','−');
const fmt=v=>String(v).replace(/-/g,'−');
const safe=v=>v<0?'('+fmt(v)+')':String(v);
const time=x=>[Math.floor(x/60),Math.floor(x%60)].map(j=>('0'+j).slice(-2)).join(':');
const inRange=(x,a,b)=>Math.min(b,Math.max(a,x));
const mkLabel=(el,label)=>{el.setAttribute('aria-label',label);el.title=label};
const primeMenu=[5,7,13,17,31],allowedPrimes=[3,5,7,13,17,19,23,29,31];
const cyc=t=>Math.round(100*(t-Math.floor(t)));
const activeCurve=()=>Models.curves[s.curve];
const curveName=key=>tr('曲线 ','Curve ')+Models.curves[key].letter;
const curveUse=key=>({book:tr('入门算例','First example'),eleven:tr('对照算例','Comparison'),quanta:tr('Quanta 视频','Quanta video')})[key];
const read=()=>Models.count(s.curve,s.p);
const resetView=()=>Object.assign(s,{tilt:.595,roll:-.355,spin:0,clock:0,rotating:!motion.matches});
function motif(j){
 const line=(x,y,a,b)=>'<path d="M'+x+' '+y+' '+a+' '+b+'"/>';
 const dot=(x,y,r=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="currentColor" stroke="none"/>';
 const ring=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
 const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 let m;
 switch(j){
  case 0:m='<g transform="rotate(-20 32 22)">'+rep(4,i=>'<ellipse cx="32" cy="22" rx="'+(27-i*3.7)+'" ry="'+(14-i*3.8)+'"/>')+rep(4,i=>'<ellipse cx="'+(12+i*13.3)+'" cy="22" rx="5" ry="'+(i===0||i===3?9:13)+'"/>')+'</g>';break;
  case 1:m=rep(25,i=>dot(12+i%5*10,5+Math.floor(i/5)*8.5,[2,6,8,10,14,17,23].includes(i)?2.55:.82));break;
  case 2:m=line(5,23,59,23)+[4,-9,-6,12,5,8,-11,0,-6,-4,7].map((k,i)=>line(7+5*i,23,7+5*i,23-k*1.3)+dot(7+5*i,23-k*1.3,1.55)).join('');break;
  case 3:m='<g transform="rotate(-23 32 22)"><ellipse cx="22" cy="20" rx="16" ry="10"/><ellipse cx="42" cy="24" rx="16" ry="10"/></g>'+dot(12,20,2.7)+dot(50,15,2.7);break;
  case 4:m=ring(32,22,17)+line(9,22,55,22)+line(32,2,32,42)+'<path d="M24 7 32 22 24 37"/>'+dot(24,7,2.55)+dot(24,37,2.55)+dot(49,22,2.55);break;
  case 5:m='<path d="M6 34C17 40 27 24 27 17s-9-10-10-2 15 17 25 10S56 9 56 9"/>'+line(11,33,10,16)+line(32,26,38,9)+line(47,21,59,18)+dot(11,33)+dot(32,26)+dot(47,21);break;
  case 6:m=rep(5,i=>line(5+i*6.75,22+i*4.4,32+i*6.75,4.4+i*4.4)+line(5+i*6.75,22-i*4.4,32+i*6.75,39.6-i*4.4));break;
  case 7:m='<ellipse cx="32" cy="22" rx="26" ry="13" transform="rotate(-23 32 22)"/><path d="m14 37-3-7 6-2"/>'+dot(51,10,3.2);break;
  case 8:m=ring(32,22,16)+'<ellipse cx="32" cy="22" rx="16" ry="5"/><ellipse cx="32" cy="22" rx="6.8" ry="16"/>'+line(32,1,32,43)+dot(32,6,2.7)+dot(32,38,2.7);break;
  case 9:m=dot(8,22,2.6)+rep(3,i=>line(8,22,30,7+15*i)+dot(30,7+15*i,2.5)+rep(2,k=>line(30,7+15*i,54,4+7.2*(i*2+k))+dot(54,4+7.2*(i*2+k),1.95)));break;
  case 10:m='<path d="M32 22C9-16-9 50 22 33 33 28 39 6 50 10 73 21 45 48 32 22Z"/>'+dot(32,22,2.5);break;
 }
 return '<svg viewBox="0 0 64 44" fill="none" stroke="currentColor" stroke-width="1.48" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+m+'</svg>'
}
function localize(){
  document.documentElement.lang=tr('zh-Hans','en');
  document.title=tr('从素数到量子场 · 朗兰兹图谱','From primes to quantum fields · Langlands Atlas');
  $('.brand').innerHTML='<img src="./mark.svg" width="44" height="44" alt="">'+tr('朗兰兹图谱','Langlands Atlas');
  $('.brand').href=s.en?'#en/start':'#start';
  $('.brand').setAttribute('aria-label',tr('朗兰兹图谱，回到序幕','Langlands Atlas, return to the opening'));
  $('#map-label').textContent=tr('数学地图','Map');
  $('#book-label').textContent=tr('阅读资料','Reading');
  $('#language').textContent=tr('EN','中文');$('#language').lang=tr('en','zh-Hans');
  mkLabel($('#language'),tr('Read in English','切换到中文'));
  mkLabel($('#close'),tr('关闭窗口','Close window'));
  mkLabel($('#rate'),tr('播放速度','Playback speed'));
  mkLabel($('#seek'),tr('导览时间','Guide timeline'));
  $('#seek').max=duration;$('#totalTime').textContent=time(duration);
  $('#previous').textContent=tr('上一幕','Previous');
  $('.mast nav').setAttribute('aria-label',tr('学习工具','Study tools'));
  player.setAttribute('aria-label',tr('导览播放器','Guided tour'));
  chapters.setAttribute('aria-label',tr('选择章节','Choose a chapter'));
  chapters.innerHTML=scenes().map((v,j)=>'<button class="chapter" data-jump="'+j+'" aria-label="'+v.tab+' · '+time(v.start)+'">'+motif(j)+'<span class="node"></span><span>'+v.tab+'</span></button>').join('');
  fullButton();
}
function switcher(name,options,label,digit=false){
  return '<div class="switch'+(digit?' digits':'')+'" role="group" aria-label="'+label+'">'+options.map(v=>{
    const [key,text]=Array.isArray(v)?v:[v,v];return '<button data-control="'+name+'" data-value="'+key+'" aria-pressed="'+(s[name]===key)+'">'+text+'</button>'
  }).join('')+'</div>';
}
const range=(key,min,max,label)=>'<input type="range" id="range-'+key+'" data-slider="'+key+'" min="'+min+'" max="'+max+'" value="'+s[key]+'" step="1" aria-label="'+label+'">';
const wrap=x=>'<div class="controls-line">'+x+'</div>';
function controlMarkup(){
 const t=tr;
 if(s.i===0&&s.timed&&s.cue>=0&&s.cue<3)return wrap('<button class="details" data-panel="eigen">'+icon('more')+t('试试其他向量','Try another vector')+'</button>');
 if(s.i===0)return '<span class="hint">'+icon('hand')+t('拖动环面旋转','Drag to rotate')+'</span><button class="mini" id="motion"></button><button class="mini" id="reset" aria-label="'+t('重置视角','Reset view')+'" title="'+t('重置视角','Reset view')+'">'+icon('reset')+'</button><button class="mini" data-panel="notes" aria-haspopup="dialog" title="'+t('为什么是环面？','Why a torus?')+'" aria-label="'+t('为什么是环面？','Why a torus?')+'">'+icon('book')+'</button>';
 if(s.i>=1&&s.i<=4){
   const primes=[...new Set([...primeMenu,s.p])].sort((a,b)=>a-b);
   const choose='<label class="select curveChoice"><span aria-hidden="true">'+curveName(s.curve)+'</span><select id="curvePick" aria-label="'+t('选择曲线','Choose a curve')+'">'+Object.entries(Models.curves).map(([k,v])=>'<option value="'+k+'" '+(s.curve===k?'selected':'')+'>'+curveName(k)+' · '+curveUse(k)+'</option>').join('')+'</select>'+icon('next')+'</label>';
   const meta='<button class="whichCurve" data-panel="curves" aria-haspopup="dialog" title="'+t('这三条曲线是什么？','Which curve is which?')+'"><span>'+curveUse(s.curve)+'</span><span class="math">'+activeCurve().eq+'</span><b aria-hidden="true">?</b></button>';
   if(Reciprocity.active())return Reciprocity.toolbar(choose);
   const picker=inDial()||inLinked()
     ?switcher('curve',Object.entries(Models.curves).map(([key,c])=>[key,c.letter]),t('椭圆曲线','Elliptic curve'),true)
     :choose;
   const inputs=picker+'<span class="math">p =</span>'+switcher('p',primes,t('素数','Prime'),true);
   if(s.i===3){
     const opts=[[1,t('一圈','<span class="lapWord">One lap</span><span class="lapNum">1 lap</span>')],[2,t('两圈','<span class="lapWord">Two laps</span><span class="lapNum">2 laps</span>')],[6,t('对称平方','<span class="orbitFull">Symmetric square</span><span class="orbitShort">Sym²</span>')],[3,t('多素数','Linked<span class="orbitSuffix"> orbits</span>')],[4,t('<span class="orbitSuffix">三维</span>影子','<span class="orbitSuffix">3D </span>Shadow')],[5,t('重建','Recover')]];
     const toggle='<button class="mini" id="orbit-toggle"></button>';
     const replay='<button class="mini" id="orbit-replay" aria-label="'+t('重播闭轨','Replay orbit')+'" title="'+t('重播闭轨','Replay orbit')+'">'+icon('reset')+'</button>';
     const nav=wrap(switcher('orbit',opts,t('闭轨图','Orbit view'))+(inShadow()||inRecovery()?toggle:''));
     if(!inShadow()&&!inRecovery()){
       const playback='<span class="orbit-playback">'+toggle+replay+'</span>';
       return nav+wrap(inputs+playback)+meta
     }
     if(inRecovery())return nav+PrimeRecovery.controls(s.recovery);
     return nav+PrimeShadow.controls(s.shadow,primes,s.p)
   }
   let tools=wrap(inputs);
   if(s.i===4)tools=wrap(switcher('power',[[1,t('原来的两个数','Original pair')],[2,t('对称平方','Symmetric square')]],t('参数变换','Transform')))+tools;
   return tools+meta
 }
 if(s.i===5){
   const choices=switcher('loop',[['dictionary',t('对应表','Analogy')],['a',t('蓝圈','Blue')],['b',t('红圈','Red')],['glue',t('拼接','Glue')],['space',t('两个空间','Spaces')]],t('类比与搬运','Analogy and transport'));
   if(s.loop==='glue')return wrap(choices)+wrap(switcher('offset',[[0,t('重叠处吻合','Match')],[1,t('右段上移 1','Shift up by 1')]],t('比较两个函数','Compare the sections')));
   return wrap(choices)+(['a','b'].includes(s.loop)?wrap(switcher('travel',[[100,t('一圈','One lap')],[200,t('两圈','Two laps')]],t('圈数','Laps'))+range('travel',0,200,t('沿回路走零到两圈','Travel zero to two laps'))+'<span class="value" id="slider-display"></span>'):'')
 }
 if(s.i===6)return YangMills.controls();
 if(s.i===7)return wrap(switcher('boundary',[[0,t('闭路取迹','Trace')],[1,t('边界作用','Boundary')],[2,t('小方格','Plaquette')]],t('观测方式','Observable'))+'<span class="math">θ</span>'+range('angle',0,180,t('相位角度','Phase angle')));
 if(s.i===8){
   const choices=switcher('higgs',[[0,t('任意方向','Any line')],[1,t('特征线','Eigenlines')],[2,t('丛与层','Bundles')]],t('修改与收集','Modification and collection'));
   return wrap(choices)+(s.higgs===2?'':wrap(s.higgs?switcher('latitude',[[0,'e₁'],[180,'e₂']],t('特征线','Eigenline')):range('latitude',0,180,t('球面极角','Polar angle'))))
 }
 if(s.i===9)return wrap('<span class="math">q =</span>'+switcher('q',[2,3,5],t('有限域大小','Field size'),true)+switcher('paths',[[1,t('一步','Once')],[2,t('两步','Twice')],[3,t('看重合','Shared')],[4,t('求和','Sum')]],t('修改次数','Path view')));
 if(s.i===10)return wrap(switcher('dual',[['elec',t('电侧','Electric')],['mag',t('磁侧','Magnetic')],['both',t('对偶','Both')],['result',t('两份副本','Copies')]],t('对偶两侧','Duality')));
}
function transportTime(){
 const chapter=story[5],cue={dictionary:0,glue:5,space:6,a:1,b:2}[s.loop];
 s.at=chapter.start+chapter.cues[cue][0];updateTime()
}
function transportValue(){
 const a=s.loop==='a',turn=s.travel/100;
 if(turn===0)return ['v ↦ <b>v</b>',tr('滑动观察。走完一圈时，位置和向量都会复原吗？','Follow the path. Will the point and the vector both return?')];
 if(turn===1)return a?['v ↦ <b>i v</b>',tr('沿蓝圈走了一周。点回到起点，向量转过 90°。','After one blue lap the point is back. The vector turned 90°.')]:['v ↦ <b>−v</b>',tr('点已经回来，向量却反向了。再走一圈呢？','The point is back. The vector is reversed. Try one more lap.')];
 if(turn===2)return a?['v ↦ i² v = <b>−v</b>',tr('蓝圈走两周，向量反向。需要四周才能复原。','Two blue laps reverse the vector. Four restore it.')]:['v ↦ (−1)² v = <b>v</b>',tr('红圈走两周，点和向量都回到了原样。','Two red laps restore both the point and the vector.')];
 const angle=num(turn*(a?90:180),1);
 return ['θ = <b>'+angle+'°</b>',tr('途中显示匀速转动，走完整圈时比较方向。','The animation turns at a steady rate. Compare directions after full laps.')];
}
function readout(){
 const {p,a,N,degrees,twice,sym2}=Models.orbit(s.curve,s.p),b=activeCurve().a[p],H=Models.hecke(s.q),T=tr,
 ap='a<sub>'+p+'</sub>';
 const z=2*Math.cos(s.angle*Math.PI/180);
 const intro=s.i===0&&s.timed&&s.cue>=0&&s.cue<3;
 const helpers=[intro?['Av = <b>−2</b> v',T('先用一个简单矩阵。换成函数，能找到这样的倍数吗？','A first example. Can a function also come back scaled by a number?')]:null,
  [ap+' = '+p+' + 1 − '+N+' = <b>'+fmt(a)+'</b>',s.timed&&s.cue<3?T('点按图中任一列，检查对应的解。','Select a column to inspect its solutions.'):T('右下矩阵的两项红色数字相加，等于迹。','The two red diagonal entries add up to the trace.')],
  ['T<sub>'+p+'</sub> f = <b>'+fmt(b)+'</b> f',s.curve==='quanta'?T('这里用点数递推展开系数。','These coefficients are reconstructed from counts.'):T('就像 Av = λv。这里第 '+p+' 个波的系数 '+fmt(b)+' 就是特征值。','As in Av = λv, the multiplier is an eigenvalue. Wave '+p+' has coefficient '+fmt(b)+'.')],
  [s.orbit===2?'Tr(F<sub>'+p+'</sub>²) = <b>'+fmt(twice)+'</b>':ap+' = 2√'+p+' cos θ = <b>'+fmt(a)+'</b>',s.orbit===2?T('在 '+p*p+' 元域上，预测有 '+(p*p+1-twice)+' 个点。','This predicts '+(p*p+1-twice)+' points over the field with '+p*p+' elements.'):T('共 '+N+' 个点，转角约 '+num(degrees,1)+'°。',N+' points give a turn of about '+num(degrees,1)+'°.')],
  [s.power===1?'α + β = <b>'+fmt(a)+'</b>':safe(a)+'² − '+p+' = <b>'+fmt(sym2)+'</b>',s.power===1?T('还原长度后，两数的乘积是 '+p+'。','At full scale, the product is '+p+'.'):T('两圈得 '+fmt(twice)+'。对称平方多出 αβ = '+p+'。','Two laps give '+fmt(twice)+'. The symmetric square adds αβ = '+p+'.')],
  s.loop==='glue'?(s.offset?['f(0) = 1　<b>g(0) = 2</b>',T('同一个输入有两个值，不能拼成函数。','One input gives two values, so the pieces cannot glue.')]:
    ['f = g　<b>−1 &lt; x &lt; 1</b>',T('在整个重叠区比较。试试把右边那段上移。','Check the whole overlap. Now shift the right graph up.')]):
  s.loop==='space'&&s.timed?['x ∈ X　<b>B ↦ ℱ(B)</b>',T('一个点 x 和一整个丛 B 是两种不同的对象。','Distinguish a point x from a whole bundle B.')]:
  s.loop==='space'?['x ∈ X  ·  <b>B → B′</b>',T('x 指定在哪里改。层 ℱ 在丛的参数空间上。','The point x tells us where to modify. The sheaf ℱ lives on the space of bundles.')]:s.loop==='dictionary'?['a<sub>p</sub>  ↔  <b>ℒ<sub>x</sub></b>',T('曲线上的点扮演素数。蓝圈和红圈用来搬运向量。','Points play the role of primes. Loops carry vectors.')]:transportValue(),
  s.i===6?YangMills.page():null,
  s.boundary===2?['1 − ½ Tr U = <b>'+num(1-z/2,3)+'</b>',s.angle===0?T('θ = 0° 时，U 是单位矩阵。这里斜率为零，取最小值。','At 0°, U is the identity. The slope is zero at this minimum.'):s.angle===180?T('θ = 180° 时，U 是负单位矩阵。斜率也为零，却是最大值。','At 180°, U is minus the identity. The slope is zero here too, at the maximum.'):T('把角度拖到两端。两端曲线都变平，哪个是最低点？','Slide to both ends. The graph flattens at each. Which is the minimum?')]:s.boundary===1?['<b>dim ℒ<sub>x</sub> = 2</b>',T('在这类边界上，保留完整的向量空间。','At this boundary the full vector space survives.')]:
    ['Tr U = 2 cos θ = <b>'+num(z,2)+'</b>',s.angle===90?T('曲线 A 在 31 处也有这两个方向，i 和 −i。相加为零。','Curve A at 31 has these same normalized directions. The sum of i and −i is zero.'):T('试试 90°，此时矩阵仍可逆。','Try 90°. The matrix is still invertible.')],
  s.higgs===2?['ℱ(B′) → <b>ℋ<sub>x</sub>(ℱ)(B)</b>',T('图中只画了三种修改。下一幕试着把数据相加。','Three modifications are shown. Try summing data in the next scene.')]:[s.higgs?'v ∈ <b>'+(s.latitude===0?'ℂ e₁':'ℂ e₂')+'</b>':'𝒪² + <b>𝒪 z⁻¹v</b>',s.higgs?T('把第一个坐标翻倍，只有两条坐标轴保持不变。','Doubling the first coordinate preserves only the two axes.'):T('z 是局部坐标，v 指定允许极点的方向。','z is a local coordinate and v sets the pole direction.')],
  s.paths===4?['(T²f)(Λ) = '+H.unique+' + '+H.common+' × 2 = <b>'+(H.unique+2*H.common)+'</b>',T('这是新函数在起点的值。要找特征值，还需比较各点上新旧函数的倍数。','This is one output value. An eigenvalue would have to scale the whole function.')]:s.paths===1?['#ℙ¹(𝔽<sub>'+s.q+'</sub>) = <b>'+H.common+'</b>',T('坐标模 '+s.q+'。路径条数按普通整数算。','Coordinates are modulo '+s.q+'. Count paths with ordinary integers.')]:
    [H.common+' × '+H.common+' = <b>'+H.paths+'</b>　'+T('终点 ','Endpoints ')+H.total,T('蓝色各计一次，红色要计 '+H.common+' 次。','Count each blue end once and the red end '+H.common+' times.')],
  s.dual==='result'?['ℋ<sub>x</sub>(ℱ) ≃ <b>ℱ ⊕ ℱ</b>',T('这里选了二维纤维的一组基。换基会混合两份副本。','Choose a basis in the two-dimensional fiber. A new basis mixes the copies.')]:s.dual==='mag'?['ℋ<sub>x</sub>(ℱ)',T('把所有允许的修改合在一起。','Gather every permitted modification.')]:s.dual==='elec'?['<b>ℒ<sub>x</sub></b> ⊗ ℬ',T('边界条件和这个点的整个纤维组合起来。','Pair the boundary condition with the full fiber at this point.')]:
    ['ℋ<sub>x</sub>(ℱ) ≃ <b>ℒ<sub>x</sub></b> ⊗ ℱ',T('层 ℱ 保留下来。原来乘一个数，现在与纤维作张量积。','The sheaf ℱ returns. In place of multiplying by a number, we tensor with the fiber.')]
 ];
 if(s.i===5){
   const glue=s.loop==='glue';
   $('#title').innerHTML=glue?T('两段函数，<br>能拼起来吗？','Can we join<br>the two graphs?'):slide.title;
   $('#overline').textContent=glue?T('层的例子 · 连续函数','Sheaves · Continuous functions'):slide.en;
   $('#summary').innerHTML=glue?T('蓝、红两段都是连续函数。它们在整个重叠区吻合时，才能拼成唯一的连续函数。','The two pieces form a single continuous function exactly when they agree everywhere on the overlap.'):s.loop==='dictionary'?slide.text:s.loop==='space'&&s.timed?T('上面是曲线，蓝色短线表示各处的向量空间。把它们沿曲线拼起来得到丛 B。下面是丛的参数空间，层 ℱ 放在这里。','The short lines stand for vector spaces along the curve. Together they form a bundle B. The sheaf ℱ lives on the space of bundles below.'):s.loop==='space'?T('上图是一条曲线。把各点的向量空间沿它拼起来，得到一个丛 B。下图每个点代表一个丛。只在 x 处做修改，可以从 B 走到不同的 B′。','The top picture is a curve. Fitting vector spaces together along it gives a bundle B. Below, each dot represents a bundle. Changing B at x alone leads to different bundles B′.'):T('环面上每个点都带一条复直线。局部系统规定沿蓝圈搬运一周乘 i，沿红圈乘 −1。试着让同一向量走两圈。','Attach a complex line at each point of a torus. This local system multiplies by i on a blue lap and by −1 on a red lap. Try two laps.');
 }
 if(s.i===7)$('#summary').innerHTML=s.boundary===1?T('在超对称理论中，让电荷沿时间画出一条线。当它移到这类边界时，整个二维纤维都参与运算。','In a supersymmetric theory a charge traces a line through time. At this kind of boundary, the operation uses the full two-dimensional fiber.'):s.boundary===2?T('沿一个小方格依次乘四个 SU(2) 矩阵，得到 U。它的两个特征值转角相反。取迹、除以二，再用一减去它，就得到单个方格的 Wilson 项。','Multiply the four SU(2) matrices around one square to get U. Its two eigenvalues have opposite angles. Subtract half the trace from one to get the Wilson term for this square.'):slide.text;
 if(s.i===8)$('#summary').innerHTML=s.higgs===2?T('回到丛的参数空间。每次修改给出一个丛 B′。层 ℱ 在每个 B′ 上都有数据。把它们收集起来，就得到 Hecke 操作在起点 B 的结果。','Return to the space of bundles. Each modification gives a bundle B′ with data from the sheaf ℱ. Gathering those data gives the Hecke result at B.'):slide.text;
 const shared=inLinked()?Models.linked(s.curve,p,s.otherForm):null;
 const model=inRecovery()?PrimeRecovery.description(s.recovery):inShadow()?PrimeShadow.description(s.shadow,s.p):null;
 if(s.i===3){
   const title=model?model.title:shared?T('三个素数，<br>同一个表示','Three primes,<br>one representation'):s.orbit===2?T('绕两圈，<br>转角翻倍','Two laps,<br>twice the angle'):s.orbit===6?T('对称平方，<br>只绕一圈','Symmetric square<br>in one lap'):slide.title;
   const tag=model?model.label:shared?T('朗兰兹互反 · 椭圆曲线','Langlands reciprocity'):slide.en;
   const summary=model?model.summary:shared
     ?s.otherForm
       ?T('保留曲线 '+shared.curve.letter+'，换成模形式 '+shared.form.letter+'。只要有一处不相等，这两个对象就不对应。','Keep curve '+shared.curve.letter+' and try form '+shared.form.letter+'. One disagreement at a good prime rules out this pairing.')
       :T('每条轨道走一圈就停。蓝色数字来自同一套矩阵规则，棕色数字来自同一个函数。换了素数，两边还相等吗？','Each orbit stops after one lap. One rule gives the blue matrix traces. One function gives the brown coefficients. Do they still match as the prime changes?')
     :s.orbit===2
       ?T('左边的点绕两圈，右边的蓝点从 ±θ 继续转到 ±2θ。试试<button type="button" data-panel="atc">对称平方</button>，看看多出哪一项。','The dot on the left makes two laps. The blue dots pass ±θ and finish at ±2θ. Compare this with the <button type="button" data-panel="atc">symmetric square</button>.')
     :s.orbit===6
       ?T('只绕一圈，两个蓝点就转到了 ±2θ。橙点固定在 1，表示归一化后的乘积 <button type="button" data-panel="atc">αβ/p</button>。','The blue dots reach ±2θ in just one lap. The orange dot stays at 1 because the normalized product <button type="button" data-panel="atc">αβ/p</button> is always 1.')
       :slide.text;
   if($('#title').innerHTML!==title)$('#title').innerHTML=title;
   if($('#overline').textContent!==tag)$('#overline').textContent=tag;
   if($('#summary').innerHTML!==summary)$('#summary').innerHTML=summary;
   if(inRecovery())PrimeRecovery.update(s.recovery,model.r);
   if(inShadow()){
     PrimeShadow.updateTime(s.shadow,s.p);
     $$('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',String(s.shadow.view===b.dataset.camera)))
   }
 }
 let pair=model?model.pair:helpers[s.i];
 if(shared){
   const row=shared.rows.find(r=>r.p===p);
   const matches=shared.rows.filter(r=>r.a===r.b).length;
   const note=shared.form.eta
     ?T('数点与 η 乘积分别计算。','Point counts and η-products are independent calculations.')
     :T('C 的系数由点数递推，未独立核对。','Form C uses the point counts directly.');
   pair=[p+' + 1 − '+N+' = <b>'+fmt(a)+'</b> '+(a===row.b?'=':'≠')+' a<sub>'+p+'</sub>(f<sub>'+shared.form.letter+'</sub>)',
     T('吻合 '+matches+'/3。',matches+' of 3 agree. ')+note];
 }
 if(s.i===3&&s.orbit===6)pair=[
   'Tr(Sym² F<sub>'+p+'</sub>) = <b>'+fmt(sym2)+'</b>',
   T('两圈的迹是 '+fmt(twice)+'。加上 αβ = '+p+'，得到 '+fmt(sym2)+'。','Two laps give '+fmt(twice)+'. Adding αβ = '+p+' gives '+fmt(sym2)+'.')];
 if(s.i===3&&s.orbit===1&&s.timed&&s.cue>=2)pair=[
   'Tr(F<sub>5</sub>) = <b>−2</b>　T<sub>5</sub> f = <b>−2</b> f',
   T('F₅ 的两个特征值是 −1 ± 2i。相加才得到 −2。','The eigenvalues of F₅ are −1 ± 2i. Their sum is −2.')];
 if(pair)$('#equation').innerHTML=pair[0]+' <small>'+pair[1]+'</small>';
 else $('#equation').innerHTML='';
 if(s.i===3){
    const more=$('#actions button:nth-child(2)');
    more.dataset.panel=inRecovery()?'inverse':s.orbit===2?'verify':'angles';
    more.hidden=!!shared;
    const swap=$('#swap-form');
    swap.hidden=!shared||s.timed;
    if(shared){
      const next=Models.linked(s.curve,p,!s.otherForm).form.letter;
      swap.textContent=s.otherForm?T('恢复模形式 '+next,'Restore form '+next):T('换成模形式 '+next,'Try form '+next);
    }
    const math=$('#actions [data-panel=product]');
    if(math)math.hidden=s.timed;
    more.innerHTML=inRecovery()?icon('more')+T('定量逆问题','Inverse problem'):icon(s.orbit===2?'check':'more')+(s.orbit===2?T('直接数点','Check the count'):T('比较转角','Compare angles'));
 }
 if(s.i===3&&$('#orbit-toggle')){const bt=$('#orbit-toggle');bt.innerHTML=icon(s.orbitStatic?'play':'pause');mkLabel(bt,inRecovery()?(s.orbitStatic?(s.recovery.resume?T('继续重建','Resume recovery'):T('从头播放重建','Replay recovery')):T('暂停重建','Pause recovery')):model?(s.orbitStatic?T('播放三维变化','Play the transformation'):T('暂停三维变化','Pause the transformation')):s.orbitStatic?T('播放闭轨','Animate orbits'):T('暂停闭轨','Pause orbits'))}
 if($('#slider-display')){
    const value=num(s.travel/100,2)+T(' 圈',s.travel===100?' lap':' laps');
    $('#slider-display').textContent=value;
    $('#range-travel').setAttribute('aria-valuetext',value);
    $$('[data-control=travel]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.value===s.travel)))
 }
 if(s.i===0){
   const button=$('#motion');
   if(button){button.innerHTML=icon(s.rotating?'pause':'play');mkLabel(button,s.rotating?T('暂停转动','Pause rotation'):T('继续转动','Resume rotation'))}
 }
 const alt=[
   intro?T('矩阵把向量 v 变成负二倍的 v。','The matrix sends v to negative two times v.'):T('椭圆曲线的复点构成环面。蓝色与红色曲线代表两条基本回路。用方向键旋转，空格暂停。','A torus with two basic cycles. Use the arrow keys to rotate and Space to pause.'),
   T('方程','Equation ')+activeCurve().eq+T('，模 ',' modulo ')+p+T('。总点数 ',' has ')+N+T('。当前列 x = ',' points including infinity. At x = ')+s.column+', y = '+(read().columns[s.column]?.ys.join(', ')||'∅'),
   T('傅里叶系数','Fourier coefficients')+' 1–31. a('+p+') = '+b,
   shared?T('伽罗瓦表示 ','Galois representation ')+shared.curve.letter+T(' 与模形式 ',' and modular form ')+shared.form.letter+'. '+shared.rows.map(r=>'p = '+r.p+', '+fmt(r.a)+(r.a===r.b?' = ':' ≠ ')+fmt(r.b)).join('. '):
   T('算术张量曲线上的闭轨，周期是 ','Prime orbit on the arithmetic tensor curve. Period ')+num(Math.log(p),2)+'. '+curveName(s.curve)+'. '+$('#equation').textContent+(s.orbit===2?T('对称平方的迹为 ',' Symmetric square trace ')+fmt(sym2):''),
   T('单位圆上的参数方向。','Directions on the unit circle. '),
   s.loop==='glue'?$('#summary').textContent+' '+$('#equation').textContent:s.loop==='space'?$('#summary').textContent:s.loop==='dictionary'?slide.text:T('沿回路移动，已走完 ','Loop completed ')+num(s.travel/100,2)+T(' 圈',' laps'),
   s.i===6?[$('#title').textContent,$('#summary').textContent,$('#equation').textContent].join(' '):'',
   T('相位','Phase ')+s.angle+'°, Tr U = '+num(z,2)+(s.boundary===2?', 1 − cos θ = '+num(1-z/2,3):''),
   s.higgs===2?$('#summary').textContent:T('射影直线上的极角','Polar angle on the projective line ')+s.latitude+'°',
   s.paths===1?H.common+T(' 条路径',' paths'):H.paths+T(' 条路径，',' paths, ')+H.total+T(' 个终点',' distinct ends'),
   T('Wilson 作用与磁修改经 S 对偶对应。','S-duality relates the Wilson action and magnetic modification.')
 ];
 if(inCube()){
   const f=s.field,which=f.selected<0?'':T(' 第 '+(f.selected+1)+' 条边',' Link '+(f.selected+1))+(f.mask&(1<<f.selected)?T('亮。',' on.'):T('暗。',' off.'));
   alt[6]+=which+T(' 方向键转动，[ 和 ] 选边，空格切换。',' Arrows rotate. Brackets select links. Space toggles the selected link.');
 }
 if(model)alt[3]=model.alt;
 if(Reciprocity.active())alt[2]=Reciprocity.render();
 plot.setAttribute('aria-label',alt[s.i]);drawing=true;
}
function track(el){el.style.setProperty('--progress',100*(Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))+'%')}
function controls(){
 Reciprocity.mount();
 $('#controls').innerHTML=controlMarkup();
 $$('#controls input').forEach(track);
 plot.className=s.i===0&&!(s.timed&&s.cue>=0&&s.cue<3)?'drag':s.i===1||s.i===2||(s.i===3&&s.orbit===3)||(s.i===8&&s.higgs!==2)?'selectable':'';
 app.classList.toggle('isCube',inCube());
 app.classList.toggle('isShadow',inShadow());
 app.classList.toggle('isRecovery',inRecovery());
 if(inShadow()||inRecovery()||Reciprocity.active())plot.className='drag';
 if(s.i===6&&s.ym==='gap')plot.className='scrub';
 if(inCube())plot.className='cube';
 plot.tabIndex=s.i<=2||(s.i===3&&s.orbit===3)||inShadow()||inRecovery()||inCube()?0:-1;
 readout()
}
function scene(switchPage=true){
 slide=scenes()[s.i];app.dataset.scene=String(s.i);
 $('#title').innerHTML=slide.title;$('#overline').textContent=slide.en;
 $('#summary').innerHTML=slide.text;
 $('#actions').innerHTML=s.i===0?'<button class="primary" id="watch">'+icon('play')+(s.voice?tr('有声导览','Play with audio'):tr('播放导览','Play tour'))+'<span>'+time(duration)+'</span></button><button class="outline" id="explore">'+tr('逐幕探索','Explore')+'</button>':
  '<button class="details" data-panel="notes" aria-haspopup="dialog">'+icon('book')+tr('看推导','How it works')+'</button>'+
  (s.i===3?'<button class="details" data-panel="angles" aria-haspopup="dialog">'+icon('more')+tr('比较转角','Compare angles')+'</button>':[1,2].includes(s.i)?'<button class="details" data-panel="compare">'+icon('more')+tr('对比 B 和 C','Compare B and C')+'</button>':s.i===10?'<button class="details" data-panel="quiz">'+icon('check')+tr('三题自测','Quick quiz')+'</button>':[4,5,7].includes(s.i)?'<button class="details" data-panel="eigen">'+icon('more')+tr('特征值','Eigenvalues')+'</button>':'');
 if(s.i===3)$('#actions').insertAdjacentHTML('beforeend','<button class="details" id="swap-form" hidden></button><button class="details" data-panel="product" aria-haspopup="dialog" hidden>'+tr('素数相乘','<span class="productPrefix">Prime </span>Products')+'</button>');
 if(s.i===0&&s.timed)$('#watch').hidden=true;
 if(s.i===6)$('#actions').insertAdjacentHTML('beforeend','<button class="details" id="gap-link">'+icon('more')+tr('质量间隙','Mass gap')+'</button>');
 controls();
 $$('.chapter').forEach((b,j)=>{b.classList.toggle('done',j<s.i);if(j===s.i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 const b=chapters.children[s.i];chapters.scrollLeft=b.offsetLeft-(chapters.offsetWidth-b.offsetWidth)/2;
 if(switchPage){
   if(!motion.matches){$('.stage').classList.remove('enter');void app.offsetWidth;$('.stage').classList.add('enter')}
   $('#status').textContent=slide.tab+' · '+$('#title').innerText.replace('\n',' ');
 }
 player.hidden=s.i===0&&!s.timed;$('.subtitles').hidden=!s.timed;app.classList.toggle('guided',s.timed);
 if(s.i===0&&s.timed)$('#actions').hidden=true;else $('#actions').hidden=false;
 $('#next').textContent=s.i===10?tr('自测','Quiz'):tr('下一幕','Next');
 $('#previous').disabled=s.i===0;
 playbackButtons();Figures.resize(plot);Figures.draw(s);drawing=false;loop();
}
function url(update=true){
 let arr=[story[s.i].id];if(s.en)arr.unshift('en');
 if(s.i>=1&&s.i<=4&&!inRecovery()&&!(s.curve==='book'&&s.p===5))arr.push(s.curve,String(s.p));
 if(s.i===2&&s.matchView==='waves')arr.push('waves');
 if(inLinked()&&s.otherForm)arr.push('other');
 if(inRecovery())arr.push(...PrimeRecovery.anchor(s.recovery,s.orbitStatic));
 else if(inShadow()){
    arr.push('shadow');
    if(s.shadow.view!=='space')arr.push(s.shadow.view);
    if(s.orbitStatic&&!s.timed)arr.push('t'+Math.round(s.shadow.t*1000))
 }else if(s.i===3&&s.orbit>1)arr.push(s.orbit===6?'sym2':s.orbit===2?'twice':'all');
 if(s.i===5&&s.loop!=='dictionary'){
    arr.push(s.loop);
    if(s.loop==='glue'&&s.offset)arr.push('shift');
    if(['a','b'].includes(s.loop)&&s.travel===200)arr.push('twice')
 }
 if(s.i===6&&s.ym!=='loops'){
   arr.push(s.ym);
   if(s.ym==='field'&&FieldCube.anchor(s.field))arr.push(FieldCube.anchor(s.field));
   if(s.ym==='gap'&&(s.threshold!==20||s.delay!==20))arr.push(String(s.threshold/20),String(s.delay/10));
 }
 if(s.i===7&&s.boundary===2)arr.push('plaquette',String(s.angle));
 if(s.i===8&&s.higgs===2)arr.push('bundles');
 if(s.i===9&&s.paths===4)arr.push('sum');
 if(s.i===10&&s.dual==='result')arr.push('copies');
 if(dlg.open){
   if(s.i===0)arr.pop();
   arr.push(...PrimeProducts.anchor(dlg.dataset.mode),dlg.dataset.mode)
 }
 const hash='#'+arr.join('/');
 if(dlg.open)dlg.dataset.openHash=hash;
 if(location.hash!==hash){if(update)history.replaceState(null,'',hash);else history.pushState(null,'',hash)}
}
function locationState(){
 let a=location.hash.slice(1).split('/');
 s.en=!a[0]||a[0]==='en';if(s.en||a[0]==='zh')a.shift();
 const name=['map','atc','eigen','notes','book','quiz','routes','compare','curves','angles','verify','inverse','product','volume'].includes(a[a.length-1])?a.pop():null;
 PrimeProducts.restore(name==='product'||name==='volume'?a:[]);
 const idx=story.findIndex(k=>k.id===a[0]);
 s.i=Math.max(0,idx);s.at=story[s.i].start;s.cue=-1;s.done=false;
 if(s.i===2)s.matchView=a.includes('waves')?'waves':'pair';
 if(s.i===3){
    const view=a[a.length-1];
    s.orbit=a.includes('recover')?5:a.includes('shadow')?4:view==='twice'?2:view==='sym2'?6:view==='all'?3:1;s.orbitTime=0;s.orbitStatic=motion.matches;
    s.otherForm=inLinked()&&a.includes('other');
    if(inLinked())s.at=linkedStart();
    if(inRecovery()){
      const parsed=PrimeRecovery.parse(a,motion.matches);s.recovery=parsed.f;s.orbitStatic=parsed.fixed
    }else if(inShadow()){
      s.shadow=PrimeShadow.fresh(a.includes('overlay')?'overlay':a.includes('top')?'top':'space');
      if(/^t\d{1,4}$/.test(view)){s.orbitStatic=true;PrimeShadow.seek(s.shadow,+view.slice(1)/1000)}
    }
 }
 if([1,2,3,4].includes(s.i))setModel(Object.hasOwn(Models.curves,a[1])?a[1]:'book',allowedPrimes.includes(+a[2])?+a[2]:null);
 if(s.i===5){s.loop=['a','b','space','glue'].includes(a[1])?a[1]:'dictionary';s.offset=Number(a[2]==='shift');s.travel=a[2]==='twice'?200:100;transportTime()}
 if(s.i===6){
   s.ym=YangMills.views.includes(a[1])?a[1]:'loops';
   if(s.ym==='field')s.field=FieldCube.fresh(a[2],motion.matches);
   s.threshold=Number.isFinite(+a[2])?inRange(Math.round(20*Number(a[2])),0,30):20;
   s.delay=Number.isFinite(+a[3])?inRange(Math.round(10*Number(a[3])),0,80):20;
 }
 if(s.i===7){s.boundary=a[1]==='plaquette'?2:0;s.angle=/^\d{1,3}$/.test(a[2]||'')?Math.min(180,Number(a[2])):60}
 if(s.i===8)s.higgs=a[1]==='bundles'?2:0;
 if(s.i===9)s.paths=a[1]==='sum'?4:2;
 if(s.i===10)s.dual=a[1]==='copies'?'result':'both';
 if((name==='verify'||name==='angles')&&s.i!==3)return null;
 if(name==='verify')s.orbit=2;
 return name;
}
function setModel(key,p=null){
 s.curve=key;s.p=p||Models.curves[key].example;s.column=Math.floor(s.p/2);
}
function jump(j,save=true){
 if(j<0||j>=story.length)return;
 if(dlg.open)dlg.close();halt(true);s.done=false;
 s.i=j;s.at=story[j].start;s.cue=-1;
 if(s.i===2)s.matchView='pair';
 if(s.i===5||s.i===0){resetView();s.travel=60;s.loop='dictionary'}
 if(s.i===6){s.ym='field';s.field=FieldCube.fresh(null,motion.matches)}
 if(s.i===7){s.boundary=0;s.angle=60}
 if(s.i===8){s.higgs=0;s.latitude=65}
 if(s.i===3){s.orbit=1;s.otherForm=false;s.orbitTime=0;s.orbitStatic=motion.matches}
 if(save)url(false);
 scene();window.scrollTo({top:0,behavior:'instant'})
}
function change(k,v,keep=false){
 if(k==='matchView'&&Reciprocity.active()){
   Reciprocity.setView(v);url();readout();refresh();return
 }
 halt(true);
 if(s.i===2&&!keep)Reciprocity.cancelCycle();
 if(k==='curve'){
   setModel(v,s.p)
 }else{
   s[k]=v;
   if(k==='p')s.column=Math.floor(v/2);
   if(k==='higgs')s.latitude=v?0:65;
   if(k==='loop'){s.travel=100;s.offset=0;transportTime()}
   if(k==='ym'&&v==='field'&&s.field.run)s.field=FieldCube.fresh(null,motion.matches);
 }
 if(s.i===3){
   // Changing E changes the return angle, never the prime's clock.
   if(k==='orbit'||k==='curve')s.otherForm=false;
   if(inLinked()&&['orbit','curve','p'].includes(k)){s.orbitTime=0;s.orbitStatic=motion.matches}
   if(k==='orbit'&&inDial())s.orbitStatic=motion.matches;
   if(k==='orbit'){
     s.at=inLinked()?linkedStart():story[3].start;
     updateTime()
   }
   if(k!=='curve'&&k!=='otherForm'&&!(k==='p'&&inLinked()))s.orbitTime=0;
   if(k==='orbit'&&v===5){s.recovery=PrimeRecovery.fresh('first',motion.matches);s.orbitStatic=motion.matches}
   if(k==='orbit'&&v===4){s.shadow=PrimeShadow.fresh();s.orbitStatic=motion.matches}
   if(k==='p'&&inShadow())PrimeShadow.seek(s.shadow,1)
 }
 if(s.i>0&&!keep)url();
 if(!keep&&['higgs','p','curve','loop','ym','orbit'].includes(k)){
   controls();
   if(k==='curve')$('#controls [data-control=curve][aria-pressed=true],#curvePick')?.focus({preventScroll:true});
   if(k==='p')$('#controls [data-control=p][aria-pressed=true],#shadowPrime')?.focus({preventScroll:true});
   if(k==='orbit')$('#controls [data-control=orbit][aria-pressed=true]')?.focus({preventScroll:true});
   if(k==='ym')$('#controls [data-control=ym][aria-pressed=true]')?.focus({preventScroll:true});
   if(k==='higgs')$('#controls [data-control=higgs][aria-pressed=true]')?.focus({preventScroll:true});
   if(k==='loop')$('#controls [data-control=loop][aria-pressed=true]')?.focus({preventScroll:true});
   if(k==='curve')$('#curvePick')?.focus({preventScroll:true})
 }else{
   $$('button[data-control]').forEach(el=>el.setAttribute('aria-pressed',String(s[el.dataset.control])===el.dataset.value?'true':'false'));
   $$('input[data-slider]').forEach(el=>{el.value=s[el.dataset.slider];track(el)});readout()
 }
 if(!keep)$('#status').textContent=plot.getAttribute('aria-label')+(s.i===3?'':' '+$('#equation').textContent);
 drawing=true
}


/* A single film clock drives captions, highlights and the scrubbable controls.
   Manual exploration freezes the guide while keeping the chosen example. */
// The selected recording is the clock. No network request is made until
// playback is requested. A stalled or missing track must not stop a lesson.
const recordings=new Map();
const voiceAPI='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?window.speechSynthesis:null;
let narration=null,localVoice=null;
function updateVoice(){
 const button=$('#voice');
 button.innerHTML=icon(s.voice?'sound':'soundOff');
 button.setAttribute('aria-pressed',String(s.voice));
 mkLabel(button,s.voice?tr('关闭旁白','Mute narration'):tr('开启旁白','Enable narration'));
}
function quiet(){
 if(narration){
   const a=narration.audio;
   narration=null;
   a.onloadedmetadata=a.onerror=a.onended=a.onplaying=a.onwaiting=null;
   a.pause()
 }
 if(localVoice){voiceAPI.cancel();localVoice=null}
 player.removeAttribute('aria-busy')
}
function speakLocal(){
 if(!localVoice||!s.playing||!s.voice||s.cue<0)return;
 voiceAPI.cancel();
 const unit=new SpeechSynthesisUtterance(slide.cues[s.cue][1]);
 unit.lang=localVoice.lang;unit.voice=localVoice;unit.rate=s.rate*(s.en?1.06:1.01);
 voiceAPI.speak(unit)
}
function syncNarration(){
 quiet();
 if(!s.playing||!s.voice)return;
 const lang=s.en?'en':'zh';
 let a=recordings.get(lang);
 if(!a){
   a=new Audio();a.preload='none';
   a.src='./audio/tour-'+lang+'.mp3?rev=tour11a';
   recordings.set(lang,a)
 }
 a.defaultPlaybackRate=a.playbackRate=s.rate;
 // An abandoned play() may settle after a fast seek or a language switch.
 const run=narration={audio:a,at:s.at,lastMove:performance.now()};
 function unavailable(){
   if(narration!==run)return;
   quiet();recordings.delete(lang);
   if(a.src.startsWith('blob:'))URL.revokeObjectURL(a.src);
   const pat=s.en?/^en\b/i:/^(zh[-_]?(CN|Hans|SG)|cmn)/i;
   localVoice=voiceAPI?.getVoices().find(v=>v.localService!==false&&pat.test(v.lang));
   if(localVoice){
     $('#status').textContent=tr('录音未载入，改用本机语音。','Using the local voice while recorded audio is unavailable.');
     speakLocal()
   }else{
     s.voice=false;updateVoice();
     $('#status').textContent=tr('录音未载入。点扬声器重试。','Audio unavailable. Tap the speaker to retry.')
   }
 }
 run.fail=unavailable;
 a.onerror=unavailable;
 a.onended=()=>{if(narration===run)film(duration)};
 a.onwaiting=()=>player.setAttribute('aria-busy','true');
 a.onplaying=()=>player.removeAttribute('aria-busy');
 player.setAttribute('aria-busy','true');
 // A simple local HTTP server may serve the MP3 without byte ranges. In
 // that case seeking silently resets to zero. Buffer just that recording.
 function seek(){
   if(narration!==run)return false;
   const ranges=a.seekable;
   if(run.at>0&&/^https?:/.test(a.src)&&(!ranges.length||ranges.end(ranges.length-1)<run.at)){
     run.buffering=true;a.pause();
     fetch(a.src).then(response=>{
       if(!response.ok)throw Error('Recording unavailable');
       return response.blob()
     }).then(blob=>{
       if(narration!==run)return;
       a.src=URL.createObjectURL(blob);run.buffering=false;
       a.play().catch(unavailable)
     }).catch(unavailable);
     return false
   }
   a.currentTime=run.at;
   return true
 }
 a.onloadedmetadata=seek;
 if(a.readyState<1||seek())a.play().catch(()=>{if(!run.buffering)unavailable()})
}
function filmTime(now,dt){
 if(!narration)return s.at+dt*s.rate;
 const a=narration.audio;
 if(a.ended)return duration;
 if(!a.seeking&&a.readyState>=2&&a.currentTime>s.at){
   narration.lastMove=now;
   return a.currentTime
 }
 if(now-narration.lastMove>12000)narration.fail();
 return s.at
}

function playbackButtons(){
 let b=$('#play');
 b.innerHTML=icon(s.playing?'pause':s.done?'reset':'play');mkLabel(b,s.playing?tr('暂停导览','Pause tour'):s.done?tr('重播导览','Replay tour'):tr('播放导览','Play tour'));
 updateVoice();updateTime()
}
function updateTime(){
 $('#currentTime').textContent=time(s.at);
 const el=$('#seek');el.value=s.at;el.setAttribute('aria-valuetext',time(s.at));track(el);
}
function halt(explore=false){
 if(s.gapRun){s.gapRun=false;if(s.i===6)readout()}
 quiet();s.playing=false;
 if(Reciprocity.active())Reciprocity.pause(explore);
 if(explore){
   s.timed=false;app.classList.remove('guided');$('.subtitles').hidden=true;player.hidden=s.i===0;
   if(s.i===6&&!$('[data-control=ym]'))controls();
   if(s.i===0){$('#actions').hidden=false;$('#watch').hidden=false;if(!$('#motion'))controls()}
 }
 playbackButtons()
}
function cueFor(delta){
 let k=0;
 while(k+1<slide.cues.length&&slide.cues[k+1][0]<=delta)k++;
 return k
}
function sample(delta,refresh){
 const part=s.cue,curve=s.curve,p=s.p;
 const steps=(v,lo,hi)=>inRange((v-lo)/(hi-lo),0,1);
 const was=[s.orbitStatic,s.orbit,s.power,s.level,s.angle,s.loop,s.travel,s.boundary,s.latitude,s.paths,s.higgs,s.dual,s.column,s.q].join();
 if(s.i===1){
   setModel('book',5);s.column=part===1?2:part===0?0:4
 }
 if(s.i===2){
   // The tour and both manual views share a single stage. The fourth
   // explanation still uses p = 5. Only the next comparison changes p.
   setModel('book',part<4?5:13);
   if(s.curve!==curve||s.p!==p){controls();url()}
   if(refresh){Reciprocity.narrate();drawing=true}
   return
 }
 if(s.i===3){
   // Narration refers to curve A, even if the visitor just tried a mismatch.
   setModel('book',5);
   s.otherForm=false;s.orbit=part<linkedCue?1:3;
   s.orbitTime=motion.matches?0:inLinked()?s.at-linkedStart():Math.min(delta,2.65*Math.log(5));
   s.orbitStatic=motion.matches||(inLinked()&&s.orbitTime>=linkedEnd(true));
   drawing=true
 }
 if(s.i===4){setModel('book',5);s.power=part===0?1:2}
 if(s.i===5){
   s.loop=['dictionary','a','b','dictionary','dictionary','glue','space','space'][part];
   if(s.loop==='glue'){s.offset=0;drawing=true}
   if(s.loop==='a'||s.loop==='b'){
     const from=slide.cues[part][0],to=slide.cues[part+1][0];
     s.travel=motion.matches?100:Math.round(100*steps(delta,from+(part===1?2.8:.4),to-1.5))
   }
 }
 if(s.i===6){
   s.ym=part===0?'loops':'field';s.level=2;
   if(part>0){
     if(refresh)s.field=FieldCube.fresh(null,true);
     const mask=FieldCube.guideMask(part,delta);
     if(s.field.mask!==mask){
       s.field.mask=mask;
       if(!refresh){readout();url()}
     }
     if(!motion.matches){
       s.field.clock=delta;
       s.field.yaw=-.63+.24*Math.sin(.34*delta);
       s.field.pitch=.41+.095*Math.sin(.47*delta);
       drawing=true
     }
   }
 }
 if(s.i===7){s.angle=delta<15?Math.round(30+60*steps(delta,2,15)):90;s.boundary=+(part>=4)}
 if(s.i===8){s.higgs=part<3?0:part===3?1:2;s.latitude=s.higgs?(delta<30?0:180):Math.round(35+100*steps(delta,3,24))}
 if(s.i===9){s.paths=[1,2,3,3,4][part];s.q=3}
 if(s.i===10)s.dual=['both','mag','elec','result','both','both'][part];
 if(refresh||s.curve!==curve||s.p!==p){controls();url()}
 else if(was!==[s.orbitStatic,s.orbit,s.power,s.level,s.angle,s.loop,s.travel,s.boundary,s.latitude,s.paths,s.higgs,s.dual,s.column,s.q].join()){
   $$('button[data-control]').forEach(el=>el.setAttribute('aria-pressed',String(s[el.dataset.control])===el.dataset.value?'true':'false'));
   $$('input[data-slider]').forEach(el=>{el.value=s[el.dataset.slider];track(el)});readout()
 }
}
function film(at,restart=false){
 s.gapRun=false;
 s.at=inRange(at,0,duration);s.timed=true;if(!app.classList.contains('guided'))app.classList.add('guided');
 let i=story.length-1;while(i&&s.at<story[i].start)i--;
 const enter=i!==s.i;
 if(enter||restart){
   if(i===5)resetView();if(i===3)s.orbitStatic=motion.matches;
   s.i=i;s.cue=-1;slide=scenes()[i];
   if(enter){
     if(i===2)s.matchView='pair';
     scene();url()
   }
 }
 const delta=s.at-slide.start,prev=s.cue;
 s.cue=cueFor(delta);
 if(s.cue!==prev){
   $('#subtitle').textContent=slide.cues[s.cue][1];speakLocal();
 }
 sample(delta,s.cue!==prev||restart);updateTime();
 if(s.at>=duration){s.done=true;halt(false)}
}
function play(){
 if(s.playing){halt();return}
 const past=s.timed;
 if(s.done||s.at>=duration){s.at=0;s.done=false}
 s.playing=true;s.timed=true;
 if(s.i===0||s.at===0)$('#actions').hidden=true;
 if(!past)window.scrollTo({top:0,behavior:'instant'});
 player.hidden=false;$('.subtitles').hidden=false;
 if(!motion.matches)s.rotating=true;
 film(s.at,true);playbackButtons();syncNarration();
 if(!past&&s.i===0)$('#play').focus({preventScroll:true});
 loop()
}
function animate(now){
 frame=0;
 const dt=lastTime?Math.min(.25,(now-lastTime)/1000):0;lastTime=now;
 if(document.hidden||dlg.open)return;
 if(s.playing)film(filmTime(now,dt));
 if(s.gapRun&&s.i===6&&s.ym==='gap'){
   gapStep+=dt*10;
   const v=Math.min(80,Math.floor(gapStep));
   if(v!==s.delay){
     s.delay=v;
     const el=$('#range-delay');el.value=v;track(el);
     if(v===80){s.gapRun=false;url()}
     readout()
   }
 }
 const orbital=s.i===3&&!s.orbitStatic&&!s.timed;
 const transitioning=inRecovery()&&!s.recovery.resume&&s.recovery.age<2;
 const cameraMoving=inShadow()&&s.shadow.move!==null;
 if(inShadow()&&(orbital||cameraMoving)){
   PrimeShadow.advance(s.shadow,dt,orbital);
   PrimeShadow.updateTime(s.shadow,s.p);
   drawing=true
 }else if(inRecovery()&&(orbital||transitioning)){
   if(PrimeRecovery.advance(s.recovery,dt,orbital,motion.matches))readout();
   drawing=true
 }else if(orbital){
   s.orbitTime+=dt;
   if(inLinked()&&s.orbitTime>=linkedEnd()){s.orbitStatic=true;readout()}
 }
 const cycling=inCube()&&!s.timed&&s.field.run;
 if(cycling&&FieldCube.advance(s.field,dt))readout();
 const paired=Reciprocity.advance(dt);
 const looping=paired||orbital||cameraMoving||transitioning||cycling||(!motion.matches||s.i===0&&s.rotating)&&(
     (s.i===0&&s.rotating&&!drag)||(s.i===5&&s.loop==='space')||(s.i===6&&s.ym==='loops')||[7,8,9,10].includes(s.i));
 if(looping){
   s.clock+=dt;
   if(s.i===0)s.spin+=dt*.112;
 }
 if((looping||drawing)&&(now-lastDraw>=1000/(s.i===0||s.i===5||inCube()||paired?30:45)||!looping)){
   Figures.draw(s);drawing=false;lastDraw=now
 }
 if(s.playing||s.gapRun||looping||drawing||Reciprocity.cycling())loop()
}
function loop(){if(!frame)frame=requestAnimationFrame(animate)}
function refresh(){drawing=true;loop()}
function fullButton(){
 const b=$('#full');const f=!!document.fullscreenElement;
 b.hidden=!document.fullscreenEnabled;
 b.innerHTML=icon(f?'small':'full');mkLabel(b,f?tr('退出全屏','Exit full screen'):tr('进入全屏','Full screen'))
}
function chooseLocation(){
 if(dlg.open)dlg.close();halt(true);const open=locationState();localize();scene();if(open)panel(open);refresh()
}
function toggleLanguage(){
 quiet();s.en=!s.en;url();localize();scene(false);
 if(s.timed&&s.cue>=0)$('#subtitle').textContent=slide.cues[s.cue][1];
 if(s.playing)syncNarration();refresh()
}
function step(n){
 if(s.i===10&&n===1){panel('quiz');return}
 const next=s.i+n;
 if(next<0||next>=story.length)return;
 if(s.playing){film(story[next].start,true);syncNarration()}else jump(next);
}
function rotateStop(){
 if(s.playing||s.timed)halt(true);
 s.rotating=false;readout();refresh()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a.brand');if(!b||b.disabled)return;
 if(b.matches('a.brand')){e.preventDefault();jump(0);return}
 const d=b.dataset;
 if(d.jump!=null){jump(+d.jump);return}
 if(d.productChoice!=null||d.volumeChoice!=null){PrimeProducts.choose(b);return}
 if(d.record){
    if(dlg.open)dlg.close();
    if(s.i!==3)jump(3);
    if(!inRecovery())change('orbit',5);
    s.recovery=PrimeRecovery.fresh(d.record,true);updateRecovery();return
 }
 if(d.measure!=null||b.id==='checkFive'||b.id==='recoverHome'){
    const f=s.recovery;
    if(b.id==='recoverHome')PrimeRecovery.reset(f);
    else if(d.measure!=null)PrimeRecovery.set(f,f.mask^(1<<Number(d.measure)),false,motion.matches);
    else if(f.record==='mixed')s.recovery=PrimeRecovery.fresh('first',true);
    else PrimeRecovery.set(f,f.mask,!f.test,motion.matches);
    updateRecovery();return
 }
 if(d.shadowPrime!=null){
    if(dlg.open)dlg.close();
    if(s.i!==3)jump(3);
    setModel(s.curve,+d.shadowPrime);change('orbit',4);refresh();return
 }
 if(d.camera||d.position!=null){
    halt(true);
    if(d.camera){
      if(!s.orbitStatic)PrimeShadow.seek(s.shadow,1);
      PrimeShadow.turn(s.shadow,d.camera,motion.matches)
    }else PrimeShadow.seek(s.shadow,+d.position);
    s.orbitStatic=true;readout();url();refresh();return
 }
 if(d.flux){chooseFlux(FieldCube.examples[d.flux]);return}
 if(b.id==='cube-play'){halt(true);FieldCube.play(s.field);updateCube();return}
 if(b.id==='cube-reset'){halt(true);FieldCube.view(s.field);updateCube();return}
 if(d.ymGap!=null){jump(6);change('ym','gap');refresh();return}
 if(d.revisit!=null){
   if(+d.revisit===2)setModel('eleven',13);
   if(+d.revisit===10)s.dual='result';
   jump(+d.revisit);
   if(+d.revisit===8){change('higgs',2);refresh()}
   return
 }
 if(b.id==='ym-play'){
   s.gapRun=!s.gapRun;
   if(s.gapRun&&s.delay===80){s.delay=0;$('#range-delay').value=0;track($('#range-delay'))}
   gapStep=s.delay;url();readout();refresh();return
 }
 if(b.id==='gap-link'){change('ym',s.ym==='gap'?'loops':'gap');refresh();return}
 if(d.panel){panel(d.panel);return}
 if(['match-cycle','match-turn','match-reset'].includes(b.id)){Reciprocity.command(b.id);return}
 if(d.eigen!=null){eigenDiagram(+d.eigen,0,'[data-eigen]');return}
 if(d.example!=null){eigenDiagram(+d.layer,+d.example,'[data-example]');return}
 if(d.control){const val=Number.isNaN(+d.value)?d.value:+d.value;change(d.control,val);refresh();return}
 if(d.map!=null){showWorld(+d.map);return}
 if(d.sign!=null){traceTest(+d.sign);$('#product [aria-pressed=true]').focus({preventScroll:true});return}
 if(b.id==='retryQuiz'){attempts.clear();panel('quiz');$('#inside [data-test]').focus();return}
 if(d.test!=null){answer(b);return}
 if(d.selectCurve!=null){const k=d.selectCurve;dlg.close();if(s.i>=1&&s.i<=4){change('curve',k);refresh()}else{setModel(k,s.p);jump(1)}return}
 if(d.lapCheck!=null){verifyLaps();return}
 if(d.angular!=null){change('p',+d.angular);angles(+d.angular,true);return}
 if(d.follow!=null){setModel(d.follow,Number(d.prime));jump(3);return}
 if(d.compare!=null){comparison(+d.compare);$('#compare-content [data-compare="'+d.compare+'"]').focus({preventScroll:true});return}
 if(d.suggest!=null){setModel(d.suggest,Number(d.prime));jump(1);return}
 switch(b.id){
 case 'close':dlg.close();break;
 case 'language':toggleLanguage();break;
 case 'watch':case 'play':play();break;
 case 'explore':jump(1);break;
 case 'previous':step(-1);break;
 case 'next':step(1);break;
 case 'voice':s.voice=!s.voice;updateVoice();syncNarration();break;
 case 'swap-form':change('otherForm',!s.otherForm);break;
 case 'orbit-replay':
   halt(true);s.orbitTime=0;s.orbitStatic=false;readout();break;
 case 'orbit-toggle':{
   if(inLinked()&&s.timed)s.orbitTime*=linkedSpeed(false)/linkedSpeed(true);
   if(inLinked()&&s.orbitTime>=linkedEnd()){s.orbitTime=0;s.orbitStatic=true}
   const fixed=s.orbitStatic;halt(true);s.orbitStatic=!fixed;
   if(inRecovery()){
     if(!s.orbitStatic&&!s.recovery.resume)PrimeRecovery.replay(s.recovery,motion.matches);
     s.recovery.resume=s.orbitStatic;
     url()
   }else if(inShadow()){
     if(!s.orbitStatic&&s.shadow.t===1)PrimeShadow.seek(s.shadow,0);
     url()
   }
   readout();break;
 }
 case 'reset':resetView();readout();break;
 case 'motion':if(s.rotating)rotateStop();else{s.rotating=true;readout()}break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{b.hidden=true});break;
 }
 refresh()
});
$('#controls').addEventListener('change',e=>{
 if(e.target.dataset.slider||e.target.id==='shadowSeek')url();
 if(e.target.id==='shadowPrime'){change('p',+e.target.value);refresh()}
 if(e.target.id==='observation'){
   s.recovery=PrimeRecovery.fresh(e.target.value,true);updateRecovery();return
 }
 if(e.target.id==='curvePick'){change('curve',e.target.value);refresh()}
});
$('#controls').addEventListener('input',e=>{
 if(e.target.id==='tolerance'){
   s.recovery.eps=Number(e.target.value);s.recovery.test=false;updateRecovery();return
 }
 if(e.target.id==='shadowSeek'){
   if(s.timed)halt(true);
   s.orbitStatic=true;PrimeShadow.seek(s.shadow,+e.target.value/1000);readout();refresh();return
 }
 const k=e.target.dataset.slider;if(!k)return;change(k,+e.target.value,true);refresh()
});
$('#rate').addEventListener('change',e=>{
 s.rate=Number(e.target.value);
 if(narration)narration.audio.defaultPlaybackRate=narration.audio.playbackRate=s.rate
});
let resumeSeek=false;
$('#seek').addEventListener('input',e=>{
 resumeSeek=resumeSeek||s.playing;
 const at=+e.target.value;halt();s.done=false;
 if(s.i===0)$('#actions').hidden=true;
 $('.subtitles').hidden=false;film(at,true);playbackButtons();refresh()
});
$('#seek').addEventListener('change',()=>{
 if(resumeSeek&&!s.done&&!s.playing&&s.timed&&!document.hidden&&!dlg.open)play();
 resumeSeek=false
});
$('#seek').addEventListener('pointercancel',()=>{resumeSeek=false});
function updateRecovery(announce=true){
 halt(true);s.orbitStatic=true;s.recovery.resume=false;readout();url();refresh();
 if(announce)$('#status').textContent=$('#equation').innerText
}
function updateCube(announce=true){
 readout();url();refresh();
 if(announce)$('#status').textContent=s.field.selected>=0?plot.getAttribute('aria-label'):$('#equation').textContent
}
function chooseFlux(mask){
 halt(true);FieldCube.set(s.field,mask);updateCube()
}
function cubeView(yaw,pitch){
 const f=s.field;f.run=false;f.yaw=yaw;f.pitch=inRange(pitch,-1.38,1.38);f.hover=-1;
 refresh()
}
plot.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 if(Reciprocity.active()){Reciprocity.startDrag(e);return}
 if(inRecovery()){
   const f=s.recovery;
   drag={recover:true,id:e.pointerId,x:e.clientX,y:e.clientY,yaw:f.yaw,pitch:f.pitch};
   plot.setPointerCapture(e.pointerId);updateRecovery(false);return
 }
 if(inShadow()){
   if(s.timed)halt(true);
   const f=s.shadow;
   drag={shadow:true,id:e.pointerId,x:e.clientX,y:e.clientY,yaw:f.yaw,pitch:f.pitch};
   plot.setPointerCapture(e.pointerId);return
 }
 if(inCube()){
   const [x,y]=Figures.screenPoint(e);
   const f=s.field;
   const edge=FieldCube.hit(f,x,y,e.pointerType!=='mouse'),level=FieldCube.levelAt(x,y);
   drag={cube:true,id:e.pointerId,x:e.clientX,y:e.clientY,yaw:f.yaw,pitch:f.pitch,edge,level};
   plot.setPointerCapture(e.pointerId);
   halt(true);f.run=false;f.hover=-1;
   updateCube(false);return
 }
 if(s.i===6&&s.ym==='gap'){
   const point=Figures.gapPointer(e);
   if(!point)return;
   drag={id:e.pointerId,key:point.key,x:e.clientX,y:e.clientY};
   plot.setPointerCapture(e.pointerId);
   return
 }
 if(s.i!==0||!$('#motion'))return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,spin:s.spin,tilt:s.tilt};
 plot.setPointerCapture(e.pointerId);rotateStop()
});
plot.addEventListener('pointermove',e=>{
 if(Reciprocity.active()){Reciprocity.pointer(e);return}
 if(inCube()&&!drag&&!s.timed&&e.pointerType==='mouse'&&!s.field.run){
   const [x,y]=Figures.screenPoint(e);
   const hover=FieldCube.hit(s.field,x,y);
   plot.classList.toggle('onLink',hover>=0||FieldCube.levelAt(x,y)!==undefined);
   if(hover!==s.field.hover){s.field.hover=hover;refresh()}
 }
 if(drag&&drag.id===e.pointerId){
   if(drag.recover){
     if(!inRecovery())return;
     PrimeRecovery.turn(s.recovery,drag.yaw+(e.clientX-drag.x)*.011,drag.pitch+(e.clientY-drag.y)*.009);
     refresh();return
   }
   if(drag.shadow){
     if(!inShadow())return;
     const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(!drag.moved&&Math.hypot(dx,dy)<4)return;
     PrimeShadow.drag(s.shadow,drag.yaw+dx*.012,drag.pitch-dy*.009);
     if(!drag.moved){drag.moved=true;readout();url()}
     refresh();return
   }
   if(drag.cube){
     if(!inCube())return;
     const x=e.clientX-drag.x,y=e.clientY-drag.y;
     if(!drag.moved&&Math.hypot(x,y)<5)return;
     drag.moved=true;cubeView(drag.yaw+x*.012,drag.pitch+y*.009);
     return
   }
   if(drag.key){
     if(s.i!==6||s.ym!=='gap')return;
     // Leave vertical touch scrolling to the browser, move only on horizontal intent.
     const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
     if(!drag.moved&&e.pointerType==='touch'&&(dx<4||dx<dy))return;
     drag.moved=true;
     const {key,value}=Figures.gapPointer(e,drag.key);
     if(s[key]!==value||s.gapRun){change(key,value,true);refresh()}
     return
   }
   s.spin=drag.spin+(e.clientX-drag.x)*.012;s.tilt=inRange(drag.tilt+(e.clientY-drag.y)*.010,-1.48,1.48);refresh()
 }
});
plot.addEventListener('pointerleave',()=>{
 if(Reciprocity.active())Reciprocity.clearHover();
 if(inCube()){s.field.hover=-1;plot.classList.remove('onLink');refresh()}
});
function endDrag(e){
 if(Reciprocity.active()){Reciprocity.release(e);return}
 if(!drag||drag.id!==e.pointerId)return;
 const last=drag;drag=null;
 if(last.shadow||last.recover)return;
 if(last.cube&&inCube()){
   if(!last.moved&&e.type==='pointerup'){
     if(last.edge>=0)chooseFlux(s.field.mask^(1<<last.edge));
     else if(last.level!==undefined)chooseFlux(FieldCube.examples[FieldCube.forLevel(last.level)])
   }
   return
 }
 if(last.key&&s.i===6&&s.ym==='gap'){
   if(e.type==='pointerup'){
     const {key,value}=Figures.gapPointer(e,last.key);
     change(key,value,true);refresh()
   }
   if(last.moved||e.type==='pointerup')url()
 }
}
for(const ev of ['pointercancel','pointerup','lostpointercapture'])plot.addEventListener(ev,endDrag);
plot.addEventListener('click',e=>{
 if(Reciprocity.active())return;
 if(s.i===1||(s.i===3&&s.orbit===3)){
   const k=Figures.hit(e);if(k!==null){change(s.i===1?'column':'p',k);refresh()}
 }else if(s.i===8&&s.higgs!==2){
   const [x,y]=Figures.screenPoint(e);if(Math.hypot(x-289,y-258)<208){
     change('latitude',s.higgs?(y<258?0:180):Math.round(180*Math.acos(inRange((258-y)/190,-1,1))/Math.PI));refresh()
   }
 }
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||dlg.open||e.target.matches('input,select,textarea'))return;
 const primeKey=Reciprocity.active()&&e.target.matches('#controls [data-control=p]');
 if((e.target===plot||primeKey)&&([1,2].includes(s.i)||s.i===3&&s.orbit===3)&&['ArrowLeft','ArrowRight'].includes(e.key)){
   const shift=e.key==='ArrowLeft'?-1:1;e.preventDefault();
   if(s.i===1)change('column',(s.column+shift+s.p)%s.p);
   else change('p',allowedPrimes[(allowedPrimes.indexOf(s.p)+shift+allowedPrimes.length)%allowedPrimes.length]);
   if(Reciprocity.active()&&!primeKey)plot.focus({preventScroll:true});
   refresh();return
 }
 if(e.target===plot){
   if(Reciprocity.active()&&Reciprocity.key(e.key)){e.preventDefault();return}
   if(inRecovery()&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' '].includes(e.key)){
     e.preventDefault();
     if(e.key===' '){$('#orbit-toggle').click();return}
     const f=s.recovery;
     if(e.key==='Home')PrimeRecovery.reset(f);
     else PrimeRecovery.turn(f,f.yaw+(e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0),f.pitch+(e.key==='ArrowUp'?-.105:e.key==='ArrowDown'?.105:0));
     updateRecovery(false);return
   }
   if(inShadow()&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' '].includes(e.key)){
     e.preventDefault();
     if(e.key===' '){$('#orbit-toggle').click();return}
     if(s.timed)halt(true);
     const f=s.shadow;
     if(e.key==='Home')PrimeShadow.turn(f,'space',motion.matches);
     else PrimeShadow.drag(f,f.yaw+(e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0),f.pitch+(e.key==='ArrowUp'?.105:e.key==='ArrowDown'?-.105:0));
     readout();url();refresh();return
   }
   if(inCube()&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','[',']',' ','Enter'].includes(e.key)){
     e.preventDefault();halt(true);const f=s.field;f.run=false;f.hover=-1;
     if(e.key==='Home')FieldCube.view(f);
     else if(e.key==='['||e.key===']'){
       f.selected=f.selected<0?(e.key==='['?11:0):(f.selected+(e.key==='['?11:1))%12;
     }else if(e.key===' '||e.key==='Enter'){
       if(f.selected<0)f.selected=0;
       f.mask^=1<<f.selected;f.elapsed=0;
     }else cubeView(f.yaw+(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0),f.pitch+(e.key==='ArrowUp'?-.12:e.key==='ArrowDown'?.12:0));
     updateCube();return
   }
   if(s.i===0&&$('#motion')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Home'].includes(e.key)){
     e.preventDefault();
     if(e.key==='Home'){resetView();readout()}
     else if(e.key===' '){$('#motion').click()}
     else {rotateStop();s.spin+=(e.key==='ArrowLeft'?-.18:e.key==='ArrowRight'?.18:0);s.tilt=inRange(s.tilt+(e.key==='ArrowUp'?-.11:e.key==='ArrowDown'?.11:0),-1.48,1.48)}
     refresh();return
   }
 }
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);refresh()}
 if((e.key===' '&&!e.target.matches('button,a'))||e.key.toLowerCase()==='k'){e.preventDefault();play()}
});
window.addEventListener('hashchange',chooseLocation);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(s.playing)halt()}else{lastTime=0;refresh()}});
document.addEventListener('fullscreenchange',fullButton);
motion.addEventListener('change',()=>{s.rotating=!motion.matches;s.orbitStatic=motion.matches;if(motion.matches)s.field.run=false;readout();refresh()});
window.addEventListener('pagehide',()=>{if(s.playing)halt()});
new ResizeObserver(()=>{Figures.resize(plot);refresh()}).observe(plot);
document.fonts.ready.then(()=>{Reciprocity.invalidate();refresh()});
// A dialog's close event can arrive after the reader has followed a new link.
dlg.addEventListener('close',()=>{
 if(!dlg.open&&location.hash===dlg.dataset.openHash)url();
 lastTime=0;refresh()
});
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
const initialPanel=locationState();localize();scene(false);if(initialPanel)panel(initialPanel);loop();
