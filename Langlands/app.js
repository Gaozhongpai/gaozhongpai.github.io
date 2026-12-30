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
const s={i:0,en:false,curve:'book',p:5,column:2,orbit:1,orbitTime:0,orbitStatic:motion.matches,power:2,loop:'a',travel:35,level:2,
  angle:60,boundary:0,higgs:0,latitude:65,paths:2,q:3,dual:'both',
  tilt:.595,roll:-.355,spin:0,clock:0,rotating:!motion.matches,playing:false,
  timed:false,voice:false,at:0,cue:-1,done:false};
let slide=story[0],lastDraw=0,lastTime=0,frame=0,drawing=true,drag=null;
const tr=(zh,en)=>s.en?en:zh;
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
 if(s.i===0)return '<span class="hint">'+icon('hand')+t('拖动环面旋转','Drag to rotate')+'</span><button class="mini" id="motion"></button><button class="mini" id="reset" aria-label="'+t('重置视角','Reset view')+'" title="'+t('重置视角','Reset view')+'">'+icon('reset')+'</button><button class="mini" data-panel="notes" aria-haspopup="dialog" title="'+t('为什么是环面？','Why a torus?')+'" aria-label="'+t('为什么是环面？','Why a torus?')+'">'+icon('book')+'</button>';
 if(s.i>=1&&s.i<=4){
   const primes=[...new Set([...primeMenu,s.p])].sort((a,b)=>a-b);
   const choose='<label class="select"><select id="curvePick" aria-label="'+t('选择曲线','Choose a curve')+'">'+Object.entries(Models.curves).map(([k,v])=>'<option value="'+k+'" '+(s.curve===k?'selected':'')+'>'+({book:t('教程 · 32','Guide · 32'),eleven:t('导子 11','Level 11'),quanta:'Quanta'})[k]+'</option>').join('')+'</select>'+icon('next')+'</label>';
   let tools=wrap(choose+'<span class="math">p =</span>'+switcher('p',primes,t('素数','Prime'),true));
   if(s.i===3)tools=wrap(switcher('orbit',[[1,t('一圈','One lap')],[2,t('两圈','Two laps')],[3,t('多素数','Linked orbits')]],t('闭轨图','Orbit view'))+'<button class="mini" id="orbit-toggle"></button>')+tools;
   if(s.i===4)tools=wrap(switcher('power',[[1,t('原来的两个数','Original pair')],[2,t('对称平方','Symmetric square')]],t('参数变换','Transform')))+tools;
   return tools
 }
 if(s.i===5)return wrap(switcher('loop',[['a',t('蓝色回路','Blue loop')],['b',t('红色回路','Red loop')]],t('路程','Loop'))+range('travel',0,100,t('路程','Distance around loop'))+'<span class="value" id="slider-display"></span>');
 if(s.i===6)return wrap('<span>'+t('格距','Spacing')+'</span>'+switcher('level',[1,2,3,4].map(n=>[n,'L / '+2**n]),t('格距','Spacing')));
 if(s.i===7)return wrap(switcher('boundary',[[0,t('闭路取迹','Trace')],[1,t('边界作用','Boundary')]],t('观测方式','Observable'))+'<span class="math">θ</span>'+range('angle',0,180,t('相位角度','Phase angle')));
 if(s.i===8)return wrap(switcher('higgs',[[0,t('普通丛','Bundle')],[1,t('保持 Higgs 场','Preserve Higgs')]],t('修改条件','Constraint'))+(s.higgs?switcher('latitude',[[0,'e₁'],[180,'e₂']],t('特征线','Eigenline')):range('latitude',0,180,t('球面极角','Polar angle'))));
 if(s.i===9)return wrap('<span class="math">q =</span>'+switcher('q',[2,3,5],t('有限域大小','Field size'),true)+switcher('paths',[[1,t('一步','Once')],[2,t('两步','Twice')],[3,t('看重合','Shared end')]],t('修改次数','Path view')));
 if(s.i===10)return wrap(switcher('dual',[['elec',t('电侧','Electric')],['mag',t('磁侧','Magnetic')],['both',t('对偶','Both sides')]],t('对偶两侧','Duality')));
}
function readout(){
 const {p,a,N,degrees,twice,sym2}=Models.orbit(s.curve,s.p),b=activeCurve().a[p],H=Models.hecke(s.q),T=tr,
 ap='a<sub>'+p+'</sub>';
 const z=2*Math.cos(s.angle*Math.PI/180);
 const helpers=[null,
  [ap+' = '+p+' + 1 − '+N+' = <b>'+fmt(a)+'</b>',T('点按图中任一列，检查对应的解。','Select a column to inspect its solutions.')],
  ['T<sub>'+p+'</sub> f = <b>'+fmt(b)+'</b> f',s.curve==='quanta'?T('这里用点数递推展开系数。','These coefficients are reconstructed from counts.'):T('由 η 乘积独立展开，第 '+p+' 项系数为 '+fmt(b)+'。','An independent eta product gives '+fmt(b)+' at index '+p+'.')],
  [s.orbit===2?'Tr(F<sub>'+p+'</sub>²) = <b>'+fmt(twice)+'</b>':ap+' = 2√'+p+' cos θ = <b>'+fmt(a)+'</b>',s.orbit===2?T('在 '+p*p+' 元域上，预测有 '+(p*p+1-twice)+' 个点。','This predicts '+(p*p+1-twice)+' points over the field with '+p*p+' elements.'):T('共 '+N+' 个点，转角约 '+num(degrees,1)+'°。',N+' points give a turn of about '+num(degrees,1)+'°.')],
  [s.power===1?'α + β = <b>'+fmt(a)+'</b>':safe(a)+'² − '+p+' = <b>'+fmt(sym2)+'</b>',s.power===1?T('还原长度后，两数的乘积是 '+p+'。','At full scale, the product is '+p+'.'):T('还原长度后的迹为 '+ap+'² − '+p+'。','The full trace is '+ap+'² − '+p+'.')],
  ['v ↦ <b>'+(s.loop==='a'?'i v':'−v')+'</b>',s.loop==='a'?T('走完蓝色回路，转过 90°。','One full blue loop turns the vector by 90°.'):T('走完红色回路，转过 180°。','One full red loop turns the vector by 180°.')],
  ['4L / a = <b>'+(4*2**s.level)+'</b>',T('红环每边长 L，格距 a = L / '+2**s.level+'。','Each red side has length L, with a = L / '+2**s.level+'.')],
  s.boundary?['W<sub>V,x</sub>(ℬ<sub>E</sub>) ≃ <b>E(V)<sub>x</sub></b> ⊗ ℬ<sub>E</sub>',T('扭曲的 𝒩 = 4 理论，保留整个纤维。','The twisted N = 4 theory retains the whole fiber.')]:
    ['Tr U = 2 cos θ = <b>'+num(z,2)+'</b>',T('试试 90°，此时矩阵仍可逆。','Try 90°. The matrix is still invertible.')],
  [s.higgs?'v ∈ <b>'+(s.latitude===0?'ℂ e₁':'ℂ e₂')+'</b>':'𝒪² + <b>𝒪 z⁻¹v</b>',s.higgs?T('这里的场有两个不同的特征值。','The field here has two distinct eigenvalues.'):T('z 是局部坐标，v 指定允许极点的方向。','z is a local coordinate and v sets the pole direction.')],
  s.paths===1?['#ℙ¹(𝔽<sub>'+s.q+'</sub>) = <b>'+H.common+'</b>',T('每条直线给出一个选择。','Each line supplies one choice.')]:
    ['T² = T<sub>2,0</sub> + <b>'+H.common+'</b> T<sub>1,1</sub>',T('蓝色各计一次，红色要计 '+H.common+' 次。','Count each blue end once and the red end '+H.common+' times.')],
  s.dual==='mag'?['ℋ<sub>V,x</sub>(ℱ<sub>E</sub>)',T('把所有允许的修改合在一起。','Gather every permitted modification.')]:s.dual==='elec'?['<b>E(V)<sub>x</sub></b> ⊗ ℬ<sub>E</sub>',T('把纤维张量到原来的边界条件上。','Tensor the boundary condition with the fiber.')]:
    ['ℋ<sub>V,x</sub>(ℱ<sub>E</sub>) ≃ <b>E(V)<sub>x</sub></b> ⊗ ℱ<sub>E</sub>',T('作用后仍是原来的层，外加一份纤维。','The same sheaf returns, tensored with the fiber.')]
 ];
 let pair=helpers[s.i];
 if(pair)$('#equation').innerHTML=pair[0]+'<small>'+pair[1]+'</small>';
 else $('#equation').innerHTML='';
 if(s.i===3){
    const more=$('#actions button:nth-child(2)');
    more.dataset.panel=s.orbit===2?'verify':'angles';
    more.innerHTML=icon(s.orbit===2?'check':'more')+(s.orbit===2?T('直接数点','Check the count'):T('比较转角','Compare angles'));
 }
 if(s.i===3&&$('#orbit-toggle')){const bt=$('#orbit-toggle');bt.innerHTML=icon(s.orbitStatic?'play':'pause');mkLabel(bt,s.orbitStatic?T('播放闭轨','Animate orbits'):T('暂停闭轨','Pause orbits'))}
 if($('#slider-display'))$('#slider-display').textContent=s.travel+'%';
 if(s.i===0){
   const button=$('#motion');
   if(button){button.innerHTML=icon(s.rotating?'pause':'play');mkLabel(button,s.rotating?T('暂停转动','Pause rotation'):T('继续转动','Resume rotation'))}
 }
 const alt=[
   T('椭圆曲线的复点构成环面。蓝色与红色曲线代表两条基本回路。用方向键旋转，空格暂停。','A torus with two basic cycles. Use the arrow keys to rotate and Space to pause.'),
   T('方程','Equation ')+activeCurve().eq+T('，模 ',' modulo ')+p+T('。总点数 ',' has ')+N+T('。当前列 x = ',' points including infinity. At x = ')+s.column+', y = '+(read().columns[s.column]?.ys.join(', ')||'∅'),
   T('傅里叶系数','Fourier coefficients')+' 1–31. a('+p+') = '+b,
   T('素数闭轨模型，周期是 ','Prime orbit model. Period ')+num(Math.log(p),2)+'. '+$('#equation').textContent,
   T('单位圆上的参数方向。','Directions on the unit circle. '),
   T('沿回路移动，已走完 ','Loop completed ')+s.travel+'%',
   T('保留周长的格点环穿过的边数为 ','Edges around the fixed perimeter ')+(4*2**s.level),
   T('相位','Phase ')+s.angle+'°, Tr U = '+num(z,2),
   T('射影直线上的极角','Polar angle on the projective line ')+s.latitude+'°',
   s.paths===1?H.common+T(' 条路径',' paths'):H.paths+T(' 条路径，',' paths, ')+H.total+T(' 个终点',' distinct ends'),
   T('Wilson 作用与磁修改经 S 对偶对应。','S-duality relates the Wilson action and magnetic modification.')
 ];
 plot.setAttribute('aria-label',alt[s.i]);drawing=true;
}
function track(el){el.style.setProperty('--progress',100*(Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))+'%')}
function controls(){
 $('#controls').innerHTML=controlMarkup();
 $$('#controls input').forEach(track);
 plot.className=s.i===0?'drag':s.i===1||s.i===2||(s.i===3&&s.orbit===3)||s.i===8?'selectable':'';
 plot.tabIndex=s.i<=2||(s.i===3&&s.orbit===3)?0:-1;
 readout()
}
function scene(switchPage=true){
 slide=scenes()[s.i];app.dataset.scene=String(s.i);
 $('#title').innerHTML=slide.title;$('#overline').textContent=slide.en;
 $('#summary').innerHTML=slide.text;
 $('#actions').innerHTML=s.i===0?'<button class="primary" id="watch">'+icon('play')+tr('播放导览','Play tour')+'<span>'+time(duration)+'</span></button><button class="outline" id="explore">'+tr('逐幕探索','Explore')+'</button>':
  '<button class="details" data-panel="notes" aria-haspopup="dialog">'+icon('book')+tr('看推导','How it works')+'</button>'+
  (s.i===3?'<button class="details" data-panel="angles" aria-haspopup="dialog">'+icon('more')+tr('比较转角','Compare angles')+'</button>':[1,2].includes(s.i)?'<button class="details" data-panel="compare">'+icon('more')+tr('比较两条曲线','Compare curves')+'</button>':s.i===10?'<button class="details" data-panel="quiz">'+icon('check')+tr('三题自测','Quick quiz')+'</button>':[4,5,7].includes(s.i)?'<button class="details" data-panel="eigen">'+icon('more')+tr('本征方程','Eigenvalues')+'</button>':'');
 if(s.i===0&&s.timed)$('#watch').hidden=true;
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
 if(s.i>=1&&s.i<=4&&!(s.curve==='book'&&s.p===5))arr.push(s.curve,String(s.p));
 if(s.i===3&&s.orbit>1)arr.push(s.orbit===2?'twice':'all');
 if(dlg.open){
   if(s.i===0)arr.pop();
   arr.push(dlg.dataset.mode)
 }
 let hash='#'+arr.join('/');
 if(location.hash!==hash){if(update)history.replaceState(null,'',hash);else history.pushState(null,'',hash)}
}
function locationState(){
 let a=location.hash.slice(1).split('/');
 s.en=a[0]==='en';if(s.en||a[0]==='zh')a.shift();
 const name=['map','eigen','notes','book','quiz','routes','compare','angles','verify'].includes(a[a.length-1])?a.pop():null;
 const idx=story.findIndex(k=>k.id===a[0]);
 s.i=Math.max(0,idx);s.at=story[s.i].start;s.cue=-1;s.done=false;
 if(s.i===3){
    const view=a[a.length-1];
    s.orbit=view==='twice'?2:view==='all'?3:1;s.orbitTime=0;s.orbitStatic=motion.matches
 }
 if([1,2,3,4].includes(s.i))setModel(Object.hasOwn(Models.curves,a[1])?a[1]:'book',allowedPrimes.includes(+a[2])?+a[2]:null);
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
 if(s.i===5||s.i===0){resetView();s.travel=60}
 if(s.i===3){s.orbit=1;s.orbitTime=0;s.orbitStatic=motion.matches}
 if(save)url(false);
 scene();window.scrollTo({top:0,behavior:'instant'})
}
function change(k,v,keep=false){
 halt(true);
 if(k==='curve'){
   const p=(s.i===3 || (v!=='book'&&s.curve!=='book'))?s.p:null;setModel(v,p)
 }else{
   s[k]=v;
   if(k==='p')s.column=Math.floor(v/2);
   if(k==='higgs')s.latitude=v?0:65;
   if(k==='loop')s.travel=100;
 }
 if(s.i===3){s.orbitTime=0;if(k==='orbit'){plot.className=v===3?'selectable':'';plot.tabIndex=v===3?0:-1}}
 if(s.i>0&&s.i<=4)url();
 if(!keep&&['higgs','p','curve'].includes(k)){
   controls();if(k==='p')$('#controls [data-control=p][aria-pressed=true]')?.focus({preventScroll:true});
   if(k==='curve')$('#curvePick')?.focus({preventScroll:true})
 }else{
   $$('button[data-control]').forEach(el=>el.setAttribute('aria-pressed',String(s[el.dataset.control])===el.dataset.value?'true':'false'));
   $$('input[data-slider]').forEach(el=>{el.value=s[el.dataset.slider];track(el)});readout()
 }
 if(!keep)$('#status').textContent=plot.getAttribute('aria-label')+' '+$('#equation').textContent;
 drawing=true
}


/* A single film clock drives captions, highlights and the scrubbable controls.
   Manual exploration freezes the guide while keeping the chosen example. */
const voiceAPI='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?window.speechSynthesis:null;
function narrator(){
  if(!voiceAPI)return null;
  const pat=s.en?/^en\b/i:/^(zh[-_]?(CN|Hans|SG)|cmn)/i;
  const voices=voiceAPI.getVoices().filter(v=>pat.test(v.lang)&&v.localService!==false);
  return voices.find(v=>v.default)||voices[0]||null;
}
function updateVoice(){
 const button=$('#voice');button.hidden=!narrator();
 if(button.hidden)s.voice=false;
 button.innerHTML=icon(s.voice?'sound':'soundOff');
 button.setAttribute('aria-pressed',String(s.voice));
 mkLabel(button,s.voice?tr('关闭朗读','Mute narration'):tr('用本机语音朗读字幕','Read captions with a local voice'))
}
function quiet(){if(voiceAPI&&s.voice)voiceAPI.cancel()}
function speak(){
 const local=s.voice&&s.playing&&narrator();
 if(!local)return;
 quiet();let unit=new SpeechSynthesisUtterance(slide.cues[s.cue][1]);
 unit.lang=local.lang;unit.voice=local;unit.rate=s.en?1.06:1.01;
 voiceAPI.speak(unit)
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
 quiet();s.playing=false;
 if(explore){
   s.timed=false;app.classList.remove('guided');$('.subtitles').hidden=true;player.hidden=s.i===0;
   if(s.i===0){$('#actions').hidden=false;$('#watch').hidden=false}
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
 const was=[s.orbit,s.power,s.level,s.angle,s.loop,s.travel,s.boundary,s.latitude,s.paths,s.higgs,s.dual,s.column,s.q].join();
 if(s.i===1){
   s.p=5;s.curve='book';s.column=Math.min(4,Math.floor(steps(delta,6.5,13.5)*5))
 }
 if(s.i===2){
   if(part<2){s.curve='book';s.p=5}
   else{s.curve=part===2?'eleven':'quanta';s.p=part===4?5:31}
   s.column=Math.floor(s.p/2)
 }
 if(s.i===3){s.curve='book';s.p=5;s.orbit=delta<20?1:3;s.orbitTime=motion.matches?0:delta<20?Math.min(delta,2.65*Math.log(5)):delta-20;drawing=true}
 if(s.i===4){s.curve='book';s.p=5;s.power=delta>=7?2:1}
 if(s.i===5){
   s.loop=delta<24?'a':'b';
   s.travel=Math.round(100*(delta<24?steps(delta,3,19):steps(delta,24,30)));
 }
 if(s.i===6)s.level=[1,2,3,4][Math.min(3,part)];
 if(s.i===7){s.angle=delta<16?Math.round(30+60*steps(delta,2,16)):90;s.boundary=+(delta>=23)}
 if(s.i===8){s.higgs=+(delta>=24);s.latitude=s.higgs?(delta<29?0:180):Math.round(35+100*steps(delta,3,24))}
 if(s.i===9){s.paths=delta<8?1:delta<15?2:3;s.q=3}
 if(s.i===10)s.dual=delta<4?'elec':delta<10?'mag':'both';
 if(refresh||s.curve!==curve||s.p!==p){controls();url()}
 else if(was!==[s.orbit,s.power,s.level,s.angle,s.loop,s.travel,s.boundary,s.latitude,s.paths,s.higgs,s.dual,s.column,s.q].join()){
   $$('button[data-control]').forEach(el=>el.setAttribute('aria-pressed',String(s[el.dataset.control])===el.dataset.value?'true':'false'));
   $$('input[data-slider]').forEach(el=>{el.value=s[el.dataset.slider];track(el)});readout()
 }
}
function film(at,restart=false){
 s.at=inRange(at,0,duration);s.timed=true;if(!app.classList.contains('guided'))app.classList.add('guided');
 let i=story.length-1;while(i&&s.at<story[i].start)i--;
 const enter=i!==s.i;
 if(enter||restart){
   if(i===5)resetView();if(i===3)s.orbitStatic=motion.matches;
   s.i=i;s.cue=-1;slide=scenes()[i];
   if(enter){scene();url()}
 }
 const delta=s.at-slide.start,prev=s.cue;
 s.cue=cueFor(delta);
 if(s.cue!==prev){
   $('#subtitle').textContent=slide.cues[s.cue][1];speak();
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
 film(s.at,true);playbackButtons();
 if(!past&&s.i===0)$('#play').focus({preventScroll:true});
 loop()
}
function animate(now){
 frame=0;
 const dt=lastTime?Math.min(.25,(now-lastTime)/1000):0;lastTime=now;
 if(document.hidden||dlg.open)return;
 if(s.playing)film(s.at+dt);
 const orbital=s.i===3&&!s.orbitStatic&&!s.timed;
 if(orbital)s.orbitTime+=dt;
 const looping=orbital||(!motion.matches||s.i===0&&s.rotating)&&(
     (s.i===0&&s.rotating&&!drag)||[2,6,7,8,9,10].includes(s.i));
 if(looping){
   s.clock+=dt;
   if(s.i===0)s.spin+=dt*.112;
 }
 if((looping||drawing)&&(now-lastDraw>=1000/(s.i===0||s.i===5?30:45)||!looping)){
   Figures.draw(s);drawing=false;lastDraw=now
 }
 if(s.playing||looping||drawing)loop()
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
 if(s.playing)speak();refresh()
}
function step(n){
 if(s.i===10&&n===1){panel('quiz');return}
 const next=s.i+n;
 if(next<0||next>=story.length)return;
 if(s.playing){film(story[next].start,true)}else jump(next);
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
 if(d.panel){panel(d.panel);return}
 if(d.eigen!=null){eigenDiagram(+d.eigen,0,'[data-eigen]');return}
 if(d.example!=null){eigenDiagram(+d.layer,+d.example,'[data-example]');return}
 if(d.control){const val=Number.isNaN(+d.value)?d.value:+d.value;change(d.control,val);refresh();return}
 if(d.map!=null){showWorld(+d.map);return}
 if(d.sign!=null){traceTest(+d.sign);$('#product [aria-pressed=true]').focus({preventScroll:true});return}
 if(d.test!=null){answer(b);return}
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
 case 'voice':quiet();s.voice=!s.voice;updateVoice();if(s.playing)speak();else if(s.voice)play();break;
 case 'orbit-toggle':{
   const fixed=s.orbitStatic;halt(true);s.orbitStatic=!fixed;
   readout();break;
 }
 case 'reset':resetView();readout();break;
 case 'motion':if(s.rotating)rotateStop();else{s.rotating=true;readout()}break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{b.hidden=true});break;
 }
 refresh()
});
$('#controls').addEventListener('change',e=>{if(e.target.id==='curvePick'){change('curve',e.target.value);refresh()}});
$('#controls').addEventListener('input',e=>{const k=e.target.dataset.slider;if(!k)return;change(k,+e.target.value,true);refresh()});
$('#seek').addEventListener('input',e=>{
 const at=+e.target.value;halt();s.done=false;
 if(s.i===0)$('#actions').hidden=true;
 $('.subtitles').hidden=false;film(at,true);playbackButtons();refresh()
});
plot.addEventListener('pointerdown',e=>{
 if(e.button!==0||s.i!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,spin:s.spin,tilt:s.tilt};
 plot.setPointerCapture(e.pointerId);rotateStop()
});
plot.addEventListener('pointermove',e=>{
 if(drag&&drag.id===e.pointerId){
   s.spin=drag.spin+(e.clientX-drag.x)*.012;s.tilt=inRange(drag.tilt+(e.clientY-drag.y)*.010,-1.48,1.48);refresh()
 }
});
const endDrag=()=>{drag=null};
for(const ev of ['pointercancel','pointerup','lostpointercapture'])plot.addEventListener(ev,endDrag);
plot.addEventListener('click',e=>{
 if(s.i===1||s.i===2||(s.i===3&&s.orbit===3)){
   const k=Figures.hit(e);if(k!==null){change(s.i===1?'column':'p',k);refresh()}
 }else if(s.i===8){
   const [x,y]=Figures.screenPoint(e);if(Math.hypot(x-289,y-258)<208){
     change('latitude',s.higgs?(y<258?0:180):Math.round(180*Math.acos(inRange((258-y)/190,-1,1))/Math.PI));refresh()
   }
 }
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||dlg.open||e.target.matches('input,select,textarea'))return;
 if(e.target===plot){
   if(s.i===0&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Home'].includes(e.key)){
     e.preventDefault();
     if(e.key==='Home'){resetView();readout()}
     else if(e.key===' '){$('#motion').click()}
     else {rotateStop();s.spin+=(e.key==='ArrowLeft'?-.18:e.key==='ArrowRight'?.18:0);s.tilt=inRange(s.tilt+(e.key==='ArrowUp'?-.11:e.key==='ArrowDown'?.11:0),-1.48,1.48)}
     refresh();return
   }
   if(([1,2].includes(s.i)||s.i===3&&s.orbit===3)&&['ArrowLeft','ArrowRight'].includes(e.key)){
      let step=e.key==='ArrowLeft'?-1:1;e.preventDefault();
      if(s.i===1)change('column',(s.column+step+s.p)%s.p);
      else change('p',allowedPrimes[(allowedPrimes.indexOf(s.p)+step+allowedPrimes.length)%allowedPrimes.length]);
      refresh();return
   }
 }
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);refresh()}
 if((e.key===' '&&!e.target.matches('button,a'))||e.key.toLowerCase()==='k'){e.preventDefault();play()}
});
window.addEventListener('hashchange',chooseLocation);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(s.playing)halt()}else{lastTime=0;refresh()}});
document.addEventListener('fullscreenchange',fullButton);
motion.addEventListener('change',()=>{s.rotating=!motion.matches;s.orbitStatic=motion.matches;readout();refresh()});
voiceAPI?.addEventListener('voiceschanged',updateVoice);
new ResizeObserver(()=>{Figures.resize(plot);refresh()}).observe(plot);
document.fonts.ready.then(refresh);
dlg.addEventListener('close',()=>{if(!dlg.open)url();lastTime=0;refresh()});
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
const initialPanel=locationState();localize();scene(false);if(initialPanel)panel(initialPanel);loop();
