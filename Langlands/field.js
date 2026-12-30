/* A single spatial cube. Each link carries j=0 or j=1/2. At a trivalent
   vertex the SU(2) invariant subspace has dimension one for even parity
   and zero for odd parity. Energies are in units of the fundamental link.
   Animation switches examples. It does not integrate field equations. */
const FieldCube=(()=>{
  const vertices=Array.from({length:8},(_,v)=>[v&1?1:-1,v&2?1:-1,v&4?-1:1]);
  const edges=[];
  for(let bit=1;bit<=4;bit*=2)for(let v=0;v<8;v++)if(!(v&bit))edges.push([v,v|bit]);
  const bitFor=(u,v)=>1<<edges.findIndex(([a,b])=>a===Math.min(u,v)&&b===Math.max(u,v));
  const chain=(...vs)=>vs.slice(1).reduce((m,v,i)=>m^bitFor(vs[i],v),0);
  const examples={
    vacuum:0, link:chain(0,1), square:chain(0,1,3,2,0),
    fold:chain(0,1,3,7,6,2,0),
    pair:chain(0,1,3,2,0)|chain(4,5,7,6,4)
  };
  const names=Object.keys(examples);
  function measure(mask){
    let count=0;
    const degrees=Array(8).fill(0);
    for(const [i,[a,b]] of edges.entries()){
      if(!(mask&(1<<i)))continue;
      count++;degrees[a]++;degrees[b]++
    }
    const odd=degrees.filter(n=>n%2).length;
    return {degrees,count,odd,energy:odd?null:count}
  }
  const spectrum=new Map();
  for(let m=0;m<1<<edges.length;m++){
    const e=measure(m).energy;
    if(e!==null)spectrum.set(e,(spectrum.get(e)||0)+1);
  }
  const levels=[...spectrum.keys()].sort((x,y)=>x-y),gap=levels[1];
  const stages=['vacuum','link','square','fold'];
  const sequence=[examples.vacuum,examples.link,chain(0,1,3),chain(0,1,3,2),examples.square,examples.fold];
  const seconds=[5.4,4.3,1.35,1.35,8,6.2];
  const guideMask=(part,delta)=>part===2?sequence[delta<19.3?1:delta<20.65?2:3]:examples[stages[part-1]];
  const selected=f=>(f.mask===sequence[2]||f.mask===sequence[3])?'link':nameOf(f);
  function view(f){f.yaw=-.63;f.pitch=.41;f.hover=-1;f.selected=-1}
  function fresh(hash,reduce=false){
    const key=names.includes(hash)?hash:null;
    const custom=/^e[0-9a-f]{3}$/.test(hash||'');
    const mask=key?examples[key]:custom?parseInt(hash.slice(1),16):examples.square;
    const f={mask,run:!reduce&&!key&&!custom,clock:0,elapsed:0};
    view(f);return f
  }
  const nameOf=f=>names.find(k=>examples[k]===f.mask);
  const anchor=f=>f.run?'':nameOf(f)||'e'+f.mask.toString(16).padStart(3,'0');
  function set(f,mask){
    f.mask=mask;f.run=false;f.elapsed=0;f.hover=-1;f.selected=-1
  }
  function play(f){
    f.run=!f.run;f.hover=-1;f.selected=-1;
    if(f.run&&!sequence.includes(f.mask)){f.mask=examples.vacuum;f.elapsed=0}
  }
  function advance(f,dt){
    if(!f.run)return false;
    // Pendulum camera keeps the first square visible. All energy
    // indicators switch discretely. No marker travels through the gap.
    f.yaw+=.25*(Math.sin(.34*(f.clock+dt))-Math.sin(.34*f.clock));
    f.pitch+=.095*(Math.sin(.47*(f.clock+dt))-Math.sin(.47*f.clock));
    f.clock+=dt;f.elapsed+=dt;
    const i=sequence.indexOf(f.mask);
    if(f.elapsed<seconds[i])return false;
    f.elapsed-=seconds[i];f.mask=sequence[(i+1)%sequence.length];
    return true
  }
  function controls(f){
    const titles=tr(['真空','开口','四边环','六边环'],['Vacuum','Open','4 links','6 links']);
    const group='<div class="switch cubeChoices" role="group" aria-label="'+tr('比较四种构型','Compare four configurations')+'">'+stages.map((k,i)=>
      '<button data-flux="'+k+'" aria-pressed="'+(selected(f)===k)+'">'+titles[i]+'</button>').join('')+'</div>';
    return '<div class="controls-line cubeTools">'+group+'<button class="mini" id="cube-play"></button><button class="mini" id="cube-reset" aria-label="'+tr('重置立方体视角','Reset cube view')+'" title="'+tr('重置视角','Reset view')+'">'+icon('reset')+'</button></div>'
  }
  function page(f){
    const {count:n,odd,energy}=measure(f.mask);
    const t=tr;
    const blurb=t('只保留规范场的电场能，每条亮边记 1 份。这里没有外加电荷，每个顶点只能接 0 或 2 条亮边。','Each lit link costs one unit of electric energy. With no external charges, each corner of this cube must meet zero or two lit links.');
    let title,value,small;
    if(odd){
      title=t('为什么不能<br>留下开口？','Why must a<br>loop close?');
      value='<span class="cubeError">'+t(n+' 条亮边 · '+odd+' 个红点',n+(n===1?' link':' links')+' · '+odd+' red corners')+'</span>';
      small=n===1?t('两端各缺一条边。再点亮三条边，试着围成正方形。','Each end needs a partner. Light three more links to close a square.'):t('红点接了奇数条亮边，这个组合不允许。试着让所有红点消失。','Red corners have an odd number of lit links. Clear all red marks to make an allowed state.');
    }else if(energy===0){
      title=t('真空里，<br>还有场吗？','What is left<br>in the vacuum?');
      value=t('真空','Vacuum')+'　E = <b>0</b>';
      small=t('场仍在。这里每条边的电通量都为零，整个系统处在最低能量。','The field is still there. All links carry zero electric flux in this ground state.')
    }else{
      title=energy===gap?t('从真空到<br>最低激发','The first<br>excitation'):t('能量升高，<br>间隙变大吗？','More energy,<br>a larger gap?');
      value='E = <b>'+energy+'</b>　'+t('间隙','Gap')+' Δ = <b>'+gap+'</b>';
      small=energy===gap?t('最短闭环要四条边。这个模型在 0 和 4 之间没有能级，空白就是间隙。','A loop needs at least four links. The empty interval from 0 to 4 is this model’s gap.'):
        t('现在有 '+n+' 条亮边。最短的环仍只要 4 份能量，所以间隙不变。','These '+n+' links cost more, but the shortest loop still costs four. The gap stays the same.')
    }
    const run=$('#cube-play');
    if(run){
      run.innerHTML=icon(f.run?'pause':'play');
      mkLabel(run,f.run?t('暂停三维演示','Pause 3D sequence'):t('循环播放四种构型','Play all four examples'));
      $$('[data-flux]').forEach(b=>b.setAttribute('aria-pressed',String(selected(f)===b.dataset.flux)))
    }
    return {title,summary:blurb,value,small}
  }
  function notes(){
    const count=levels.reduce((v,e)=>v+spectrum.get(e),0);
    return [
      [tr('动手找最小的激发','Build the smallest excitation'),
       tr('选「真空」，在立方体上任选一条边。两端会亮红。继续点边，直到围成一个正方形。此时每个角都接零条或两条亮边，红点消失，能量从零变成四。选「六边环」，看一条环怎样跨过两个面。拖动可旋转。键盘聚焦图形后，用方向键旋转，用 [ 和 ] 选边，空格切换。','Select Vacuum and tap any link. Both ends turn red. Complete a square so each corner meets zero or two lit links. The red marks clear and the energy reads four. Select 6 links to see a loop across two faces. Drag to rotate. With the figure focused, use the arrow keys to rotate, [ and ] to select a link, and Space to toggle it.')],
      [tr('为什么叫「质量」间隙？','Why call it a mass gap?'),
       tr('真空是最低能量的状态，把它的能量记作零。相对论中，质量为 m 的粒子静止时能量是 mc²。取 c = 1，质量与静止能量就用同一单位。数学上要问的是，能否找到 Δ &gt; 0，使真空以上、Δ 以下完全没有能谱。即使没有孤立的第一个粒子，这个问题也有意义。立方体只演示能量的间隔，图中的 4 是模型单位。','The vacuum is a state of lowest energy. Set its energy to zero. A particle of mass m at rest has energy mc². In units with c = 1, mass and rest energy share a scale. The precise question is whether an interval (0, Δ) with Δ &gt; 0 is free of spectrum. This makes sense even without an isolated first particle. The cube illustrates this separation in its own units.')],
      [tr('为什么要闭合？','Why must the links close?'),
       tr('这个例子只留 SU(2) 格点规范场的电场能，每条边只允许自旋 j = 0 或 ½。亮边表示 j = ½。没有外加电荷时，高斯定律要求每个顶点的状态在局部规范变换下不变。一个或三个半整数自旋无法合成零自旋，两个可以。立方体每个角只有三条边，所以只允许零条或两条亮边。','This example keeps the electric term of an SU(2) lattice gauge theory. A link has spin j = 0 or ½. Lit links carry ½. In the absence of external charges, Gauss’s law requires a locally invariant state at each vertex. One or three spins of ½ cannot combine to spin zero. Two can. With three links at a corner, the allowed counts are zero and two.')],
      [tr('怎样从数边算出间隙？','How does counting give a gap?'),
       tr('电场能为 H<sub>E</sub> = κ ∑ j(j + 1)，其中 κ &gt; 0。一条亮边贡献 ¾κ，把它记作 1 个单位。任何非空的允许图形都由闭环组成。沿同一条边原路返回无法点亮两次，立方体也没有三角形，所以最短的环恰有四条边。这个模型的间隙为 4 个单位，即 3κ。','The electric Hamiltonian is H<sub>E</sub> = κ ∑ j(j + 1), with κ &gt; 0. A lit link contributes ¾κ. Call that one unit. Every nonempty allowed configuration consists of loops. A link cannot be occupied twice and the cube has no triangles. Its shortest loop has exactly four links. The gap in this model is four units, or 3κ.')],
      [tr('把所有可能都检查一遍','Check every possibility'),
       tr('12 条边各有两种选择，共 2¹² = 4096 种。程序逐一检查八个顶点，有 '+count+' 种合格。能量为 ','With two choices on each of 12 links, there are 2¹² = 4096 configurations. Checking every corner leaves '+count+' allowed configurations. For energies ')+levels.join(', ')+tr(' 的构型数依次为 ',' the counts are ')+levels.map(e=>spectrum.get(e)).join(', ')+tr('。点右侧能量尺的 8，看看两个独立的方环。',' respectively. Tap 8 on the scale to see two separate squares.')],
      [tr('平均能量可以落在空白里吗？','Can the average fall inside the gap?'),
       tr('可以。假设一半的测量读到 0，另一半读到 4，平均值是 2。每次实际读到的仍然是 0 或 4。间隙限制的是能谱，因此有正间隙的系统仍然可以有很小的平均能量。','Yes. If half the measurements give 0 and half give 4, the average is 2. No individual reading is 2. A gap constrains the spectrum. The average can be arbitrarily small if most measurements give zero.')],
      [tr('这和千禧年问题还差什么？','What remains for Yang–Mills?'),
       tr('这里冻结了磁场项，只看一个格子和两种边状态。轮播逐一展示不同构型，亮纹帮助沿环读图。真实真空可以有量子涨落。完整问题要求构造四维连续量子理论，并证明整个物理能谱在真空之上留有统一的正间隙。格距趋零、体积增大、恢复磁场项后，上面的数边算法不再给出这个结论。','This single cube omits the magnetic term and restricts link spins. Animation compares configurations. The moving highlights simply trace a path. A physical vacuum can have quantum fluctuations. The full problem requires a four-dimensional continuum theory and a positive gap above the vacuum for its entire physical spectrum. The count here gives no such bound when the magnetic term returns and we remove the lattice and volume cutoffs.')],
      [tr('再看两条衰减曲线','Compare two decay curves'),
       tr('点「质量隙」切到另一对连续谱示例，调节 Δ。它们有自己的能量单位，和立方体的离散能级分开计算。即使没有间隙，关联也可能衰减到零。','Choose Gap to explore two separate examples with continuous spectra and adjustable Δ. Their units are independent of the discrete cube. Correlations can tend to zero even with no gap.')]
    ]
  }

  // Perspective projection of eight fixed vertices. The glow strands live
  // in the two directions perpendicular to each link in model coordinates.
  const x0=238,y0=238;
  function project(f){
    const cy=Math.cos(f.yaw),sy=Math.sin(f.yaw),cp=Math.cos(f.pitch),sp=Math.sin(f.pitch);
    return (x,y,z)=>{
      const u=x*cy+z*sy,v=z*cy-x*sy,depth=y*sp+v*cp;
      const p=7.8/(7.8-depth);
      return {x:x0+113*p*u,y:y0+113*p*(v*sp-y*cp),depth,p}
    }
  }
  function hit(f,X,Y,wide=false){
    const screen=project(f),pts=vertices.map(u=>screen(...u));
    let score=Infinity,pick=-1;
    edges.forEach(([i,j],k)=>{
      const a=pts[i],b=pts[j],dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;
      if(L<10)return;
      const u=((X-a.x)*dx+(Y-a.y)*dy)/L;
      if(u<.045||u>.955)return;
      const dist=Math.hypot(X-a.x-dx*u,Y-a.y-dy*u);
      // At crossings prefer the nearer of two equally close links.
      const cost=dist-1.4*(a.depth+u*(b.depth-a.depth));
      if(dist<(wide?32:17)&&cost<score){score=cost;pick=k}
    });
    return pick
  }
  const energyY=e=>429-43*e;
  const levelAt=(x,y)=>x>=505&&x<752?levels.find(e=>Math.abs(energyY(e)-y)<28):undefined;
  const forLevel=e=>({0:'vacuum',4:'square',6:'fold',8:'pair'})[e];
  function draw(f,g){
    const {c,path,line,dot,caption,formula,mobile}=g;
    const {degrees,odd,energy}=measure(f.mask),t=f.clock,screen=project(f);
    const pts=vertices.map(v=>screen(...v));
    const ink='#142e54',blue='#1052cc',red='#c63821',ochre='#a14a12',muted='#455f84';
    const glow=(x,y,r,col,a=.21,b=.07)=>{
      const grad=c.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,'rgba('+col+','+a+')');grad.addColorStop(.48,'rgba('+col+','+b+')');grad.addColorStop(1,'rgba('+col+',0)');
      dot(x,y,r,grad)
    };
    function ball(p,n){
      const lit=degrees[n]>0,err=degrees[n]%2;
      const r=(err?13.5:lit?10.2:6.9)*p.p*(mobile?1.22:1);
      const {x,y}=p;
      const color=err?red:lit?blue:ink;
      if(lit)glow(x,y,r*3.6,err?'238,65,26':'0,117,253',.34,.10);
      if(err)dot(x,y,r*(1.64+.14*Math.sin(t*3)),null,'#e3402980',2.5);
      dot(x,y,r+1.6,'#ffffffea');
      const m=c.createRadialGradient(x-.34*r,y-.42*r,.01,x,y,r);
      m.addColorStop(0,err?'#ffb179':lit?'#ddffff':'#effbff');
      m.addColorStop(.26,err?'#ff6947':lit?'#38aeff':'#b8d3f8');
      m.addColorStop(.72,err?'#ea452a':lit?'#145be1':'#759adb');
      m.addColorStop(1,err?'#a82311':lit?'#072fa4':'#5075af');
      dot(x,y,r,m,color,1.2);
      if(err)for(const k of [-1,1])line(x-r*.36,y+k*r*.36,x+r*.36,y-k*r*.36,'white',r*.2)
    }
    function strand(k,a,b){
      const [i,j]=edges[k],A=vertices[i],B=vertices[j];
      const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);
      if(L<1)return;
      const p=(a.p+b.p)*.5,nx=-dy/L,ny=dx/L;
      const lit=(f.mask&(1<<k))!==0;
      const hover=f.hover===k||f.selected===k;
      const band=(r,colors)=>{
        const m=c.createLinearGradient(a.x-nx*r,a.y-ny*r,a.x+nx*r,a.y+ny*r);
        colors.forEach((v,l)=>m.addColorStop(l/(colors.length-1),v));
        line(a.x,a.y,b.x,b.y,m,r*2)
      };
      if(hover)line(a.x,a.y,b.x,b.y,'#1368d52e',34*p);
      if(!lit){
        const near=p>=1;
        line(a.x,a.y,b.x,b.y,'#ffffffb8',7*p);
        band((mobile?3.55:2.8)*p,near?['#6087be','#d3e7ff','#82a7dd','#4c75b1']:['#93b0d7','#e8f4ff','#b6ceed','#8cadd1']);
        if(!near)line(a.x,a.y,b.x,b.y,'#ebf5fcac',1.6,[6,6])
      }else{
        const err=odd!==0;
        const r=(mobile?11.6:9.3)*p;
        const light=err?'#fc5314':'#0876fd';
        const dark=err?'#b83e0c':'#113da4';
        // Four superposed bands give each beam a bright core and soft falloff.
        band(r*2.55,[light+'00',light+'19',light+'47',light+'19',light+'00']);
        band(r,[dark+'38',light+'a0',light+'fc',dark+'b0',dark+'48']);
        band(.58*r,[dark,light,err?'#ffd58c':'#49ceff',light,dark]);
        const dir=i^j,u=dir===1?1:dir===2?2:0,v=(u+1)%3;
        for(let m=0;m<7;m++){
          const spiral=[];
          for(let h=0;h<=44;h++){
            const z=h/44;
            const radius=(.044+.049*Math.sin(Math.PI*z))*(m%3===0?1.2:.77);
            const arg=2*Math.PI*(m/7+z*(m%2?1.2:-1.2))+t*(m%2?1.62:-1.19);
            const w=[A[0]+(B[0]-A[0])*z,A[1]+(B[1]-A[1])*z,A[2]+(B[2]-A[2])*z];
            w[u]+=radius*Math.cos(arg);w[v]+=radius*Math.sin(arg);
            const d=screen(...w);spiral.push([d.x,d.y])
          }
          path(spiral,m%2?(err?'#fff7c5b8':'#d3fbffef'):dark+'ab',p*(m%2?1.15:.93))
        }
        line(a.x,a.y,b.x,b.y,err?'#fff4bfca':'#ceffffcf',2.35*p);
        // The highlights help the eye follow links. They carry no energy label.
        for(const direction of [-1,1]){
          const u=(1+direction*.78*Math.sin(t*2.05+k*1.67))*.5;
          const x=a.x+dx*u,y=a.y+dy*u;
          glow(x,y,16*p,'255,255,255',.83,.16);
          dot(x,y,2.35*p,'white')
        }
      }
      if(hover){
        const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5;
        dot(x,y,14,'#fff',ink,2.5);line(x-6,y,x+6,y,ink,2.25);
        if(!lit)line(x,y-6,x,y+6,ink,2.25)
      }
    }
    c.save();
    c.translate(x0,430);c.scale(1,.15);
    glow(0,0,210,'42,95,192',.15,.07);c.restore();
    for(const i of [0,1,2]){
      const a=1<<((i+1)%3),b=1<<((i+2)%3);
      for(const o of [0,1<<i]){
        const face=[o,o+a,o+a+b,o+b].map(j=>pts[j]);
        const boundary=chain(o,o+a,o+a+b,o+b,o);
        const bright=(f.mask&boundary)===boundary;
        const m=c.createLinearGradient(face[0].x,face[0].y,face[2].x,face[2].y);
        m.addColorStop(0,bright?'#319eff24':'#c3ddf823');m.addColorStop(1,bright?'#b4eeff34':'#8fbaff0f');
        path(face.map(p=>[p.x,p.y]),null,0,[],true,m)
      }
    }
    const order=[];
    pts.forEach((p,i)=>order.push({z:p.depth+.84,paint:()=>ball(p,i)}));
    edges.forEach(([i,j],k)=>order.push({z:(pts[i].depth+pts[j].depth)*.5,paint:()=>strand(k,pts[i],pts[j])}));
    order.sort((a,b)=>a.z-b.z).forEach(p=>p.paint());
    // Distinct eigenvalues only. A configuration with unpaired ends has
    // no marker on this scale, even if its unconstrained cost is small.
    line(477,27,477,464,'#a9bfdd9c',1.6,[4,6]);
    const x=554,right=732,bottom=energyY(0),top=energyY(gap);
    caption(tr('能量','Energy')+'  E',620,32,ink,'center',23,650);
    c.fillStyle='#fff0daa1';c.fillRect(x,top,right-x,bottom-top);
    for(const v of levels){
      const y=energyY(v),match=v===energy;
      const col=match?blue:muted;
      line(x,y,right,y,match?blue:'#819dbf',match?3:1.8,match?[]:[5,5]);
      caption(String(v),x-25,y,col,'center',25,match?700:520);
      if(match){
        glow(x,y,29,'8,116,255',.37,.09);dot(x,y,9,blue,'white',2.4)
      }else dot(x,y,4,'#8ba3c2');
    }
    caption(tr('真空','Vacuum'),660,bottom+26,energy===0?blue:muted,'center',20,600);
    caption(tr('最低激发','First excited'),643,top-25,energy===gap?blue:muted,'center',19,600);
    const y=(top+bottom)/2;
    for(const sign of [-1,1]){
      const Y=sign===-1?top+8:bottom-8;
      const X=x+28;
      line(X,y-sign*2,X,Y,ochre,1.9);
      path([[X-5,Y-sign*9],[X,Y],[X+5,Y-sign*9]],ochre,2,[],true,ochre)
    }
    caption(tr('质量隙','Gap'),659,y-19,ochre,'center',21,600);
    formula('Δ = '+gap,659,y+17,29,ochre);
    if(odd){
      caption(tr('无读数','No level'),647,127,red,'center',20,640)
    }
    caption(tr('拖动旋转 · 点边开关电通量','Drag to rotate · Tap a link to toggle'),x0,485,muted,'center',19,500)
  }
  return {vertices,edges,examples,measure,levels,spectrum,gap,fresh,view,set,play,anchor,advance,guideMask,controls,page,notes,draw,hit,levelAt,forLevel}
})();
