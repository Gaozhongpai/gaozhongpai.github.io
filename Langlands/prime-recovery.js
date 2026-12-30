/* Recover a member of a specified finite list from its good-prime traces.
   The three coordinates come from actual point counts. The unused prime 5
   is an out-of-sample test and never enters the fit or its separation bound. */
const PrimeRecovery=(()=>{
  const primes=[31,17,19], held=5, origin={yaw:-.82,pitch:.55};
  const {cos,sin,PI,abs,max,min,sqrt}=Math;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=(v,a=0,b=1)=>min(b,max(a,v));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const active=(mask,i)=>!!(mask&(1<<i));
  const axes=['₃₁','₁₇','₁₉'];
  const product=primes.reduce((v,p)=>v*p,1);
  // D agrees with C at the three fitted primes, but not at 5.
  const extra={letter:'D',eq:'y² = x³ + x − '+(product-17),
    lhs:y=>y*y,rhs:x=>x**3+x+17-product};
  const colors=['#164dbc','#b63217','#007468','#7d3db0'];
  const records=['first','second','third','mixed','noisy','wide'];
  const names=()=>[tr('样本一','Sample 1'),tr('样本二','Sample 2'),tr('样本三','Sample 3'),
      tr('拼接读数','Mixed'),tr('带误差','Noisy'),tr('加入曲线 D','Add curve D')];
  const cache=new Map();
  function count(key,p){
    if(key!=='extra')return Models.count(key,p);
    if(!cache.has(p))cache.set(p,Models.solutions(extra,p));
    return cache.get(p)
  }
  const curves=Object.entries({...Models.curves,extra}).map(([key,eq],i)=>({
    key,id:eq.letter,eq:eq.eq,paint:colors[i],model:eq,
    a:primes.map(p=>count(key,p).a),five:count(key,held)
  }));
  function sample(name){
    const [A,B,C]=curves;
    if(name==='mixed')return {source:null,b:[B.a[0],C.a[1],A.a[2]]};
    const source=name==='second'?A:name==='third'?B:C;
    const b=source.a.map((v,i)=>v+(name==='noisy'?(i===2?1:-1):0));
    return {source,b}
  }
  // Exact sup norm on the chosen coordinates. With no trace data all
  // candidates agree on every observed determinant, and all residuals are 0.
  function fit(list,b,mask,eps){
    const selected=primes.map((p,i)=>i).filter(i=>active(mask,i));
    const distance=(u,v)=>max(0,...selected.map(i=>abs(u[i]-v[i])));
    let separation=Infinity;
    const rows=list.map((d,i)=>{
      for(let j=0;j<i;j++)separation=min(separation,distance(d.a,list[j].a));
      const r=distance(d.a,b);
      return {...d,r,ok:r<=eps}
    });
    return {selected,rows,separation,need:min(...rows.map(d=>d.r)),live:rows.filter(d=>d.ok)}
  }
  function result(f){
    const {source,b}=sample(f.record);
    const r=fit(curves.slice(0,f.record==='wide'?4:3),b,f.mask,f.eps);
    // The check compares exact point counts, even when the other readings
    // were perturbed. A spliced reading has no designated test measurement.
    return {...r,b,source,verified:source?r.live.filter(d=>d.five.N===source.five.N):[]}
  }
  const steps=[0,1,3,7,7],starts=[0,3.6,8.2,13,17.8];
  function fresh(record='first',reduced=false){
    if(!records.includes(record))record='first';
    const full=reduced||record!=='first';
    return {record,eps:record==='noisy'?1:0,mask:full?7:1,test:false,
      age:full?3:0,clock:full?13:3.6,previous:0,resume:false,...origin}
  }
  function anchor(f,paused){
    const parts=['recover'];
    if(f.record!=='first')parts.push(f.record);
    if(paused)parts.push('m'+f.mask);
    if(f.eps!==(f.record==='noisy'?1:0))parts.push('e'+f.eps);
    if(paused&&f.test)parts.push('check');
    return parts
  }
  function parse(parts,reduced){
    const rec=parts.find(v=>records.includes(v))||'first',mask=parts.find(v=>/^m[0-7]$/.test(v));
    const eps=parts.find(v=>/^e[0-8]$/.test(v)),check=parts.includes('check')&&rec!=='mixed';
    const fixed=!!(reduced||mask||check||eps||rec!=='first');
    const f=fresh(rec,fixed);
    if(mask)f.mask=+mask.slice(1);
    if(eps)f.eps=+eps.slice(1);
    f.test=check;f.previous=fixed?f.mask:0;f.age=fixed?3:0;
    return {f,fixed}
  }
  function set(f,mask,test=false,instant=false){
    f.previous=f.mask;f.mask=mask;f.test=test&&f.record!=='mixed';f.age=instant?3:0;
  }
  function replay(f,reduced){
    f.clock=0;set(f,0,false,reduced)
  }
  function advance(f,dt,running,reduced=false){
    f.age=min(4,f.age+dt);
    if(!running)return false;
    const period=f.record==='mixed'?19.4:24.6,prev=f.clock;
    f.clock=(prev+dt)%period;
    if(!reduced)f.yaw+=.14*(sin(2*PI*f.clock/period)-sin(2*PI*prev/period));
    let k=0;
    while(k<starts.length-1&&starts[k+1]<=f.clock)k++;
    const check=k===4&&f.record!=='mixed';
    if(f.mask!==steps[k]||f.test!==check){set(f,steps[k],check,reduced);return true}
    return false
  }
  function turn(f,yaw,pitch){f.yaw=yaw;f.pitch=clamp(pitch,-1.3,1.3)}
  function reset(f){Object.assign(f,origin)}
  function controls(f){
    const list=records.map((v,i)=>'<option value="'+v+'" '+(v===f.record?'selected':'')+'>'+names()[i]+'</option>').join('');
    const picks=primes.map((p,i)=>'<button data-measure="'+i+'"><span></span><b></b></button>').join('');
    return '<div class="controls-line probeLine" role="group" aria-label="'+tr('选择要使用的迹','Choose traces to include')+'">'+picks+
      '<button id="checkFive"></button></div>'+
      '<div class="controls-line probeTools"><label class="select"><select id="observation" aria-label="'+tr('更换观测样本或扩大候选范围','Change sample or expand the list')+'">'+list+'</select>'+icon('next')+'</label>'+
      '<label for="tolerance">'+tr('容差','Tolerance')+' <span class="math">ε</span></label><input type="range" min="0" max="8" step="1" value="'+f.eps+'" id="tolerance" aria-label="'+tr('迹的最大允许误差','Maximum permitted trace error')+'"><output for="tolerance" id="epsilon"></output>'+
      '<button class="mini" id="recoverHome" aria-label="'+tr('重置视角','Reset view')+'" title="'+tr('重置视角','Reset view')+'">'+icon('reset')+'</button></div>'
  }
  function update(f,r){
    const on=$('#observation');if(!on)return;
    on.value=f.record;
    $$('[data-measure]').forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(active(f.mask,i)));
      el.querySelector('span').innerHTML=icon('check');
      el.querySelector('b').innerHTML='a<sub>'+primes[i]+'</sub> = '+fmt(r.b[i]);
      el.setAttribute('aria-label',tr('使用素数 '+primes[i]+' 的迹 ','Use trace at '+primes[i]+', ')+fmt(r.b[i]))
    });
    const btn=$('#checkFive');
    btn.textContent=f.test?tr('回到重建','Back to fit'):f.record==='mixed'?tr('换回原值','Unmix'):tr('检验 5','Test at 5');
    btn.setAttribute('aria-pressed',String(f.test));
    $('#tolerance').value=f.eps;track($('#tolerance'));$('#epsilon').value=f.eps;
  }
  const ids=rows=>rows.map(row=>row.id).join(tr('、',', '));
  function description(f){
    const r=result(f),n=r.live.length,k=r.selected.length,only=r.live[0];
    const broad=f.record==='wide',mix=f.record==='mixed',noisy=f.record==='noisy';
    const winner=f.test?r.verified:r.live;
    const status=winner.length?ids(winner)+(winner.length===1?tr(' 是表中唯一解',' alone fits this list'):tr(' 都符合',' fit')):tr('没有候选符合','No match');
    let hint;
    if(!k)hint=tr('只看面积，每条曲线给出的都是 p。选一个素数，加入它的迹。','Area always gives p. Select a prime to include its trace.');
    else if(!n)hint=tr('至少要允许 '+r.need+' 的误差。'+(mix?'去掉任意一个素数，再看交集。':'把容差调到 '+r.need+' 再试。'),'The smallest error is '+r.need+'. '+(mix?'Remove any one prime.':'Try a tolerance of '+r.need+'.'));
    else if(f.eps||noisy)hint=tr('允许每次相差 '+f.eps+'。最佳候选最多相差 '+r.need+'。','Allow an error of '+f.eps+' per trace. The best fit misses by at most '+r.need+'.');
    else if(broad&&k>=2&&r.live.some(d=>d.id==='C'))hint=tr('C 和 D 在这三个素数处给出同样的迹。用 5 检验。','C and D agree at all three primes. Try the check at 5.');
    else if(k===1&&n>1){
      const i=r.selected[0],p=primes[i];
      hint=tr('模 '+p+' 都有 '+(p+1-r.b[i])+' 个点。再加一次测量。','Each has '+(p+1-r.b[i])+' points modulo '+p+'. Add another trace.')
    }else if(mix)hint=tr('这部分读数有解。把三个素数全部选上试试。','This subset fits. Try switching on all three primes.');
    else if(n===1)hint=tr('用预留的素数 5 检验这条曲线的预测。','Test the prediction at 5, a prime held back from the fit.');
    else hint=tr('加一个素数，看还能排除谁。','Select one more prime to narrow the list.');
    let summary=tr('面积只记下素数 p。转角还给出迹 aₚ = p + 1 − 点数。把三个迹当作坐标，每条曲线就是空间里的一点。','Area gives only p. The angle also gives a trace aₚ = p + 1 − point count. Three traces locate each curve as a point in space.');
    if(mix)summary=tr('每个读数都有候选曲线能解释。把它们拼起来，三个平面的交点上还有候选吗？','Each reading fits some curve. Can one of the candidates lie on all three measurement planes at once?');
    else if(noisy)summary=tr('把三个迹各改动 1。把容差从 0 调到 1，看看哪些点落在三个加厚的平面里。','Each trace has been shifted by one. Move the tolerance from 0 to 1 and see which points lie inside all three bands.');
    else if(broad)summary=tr('加一条曲线 D，把 C 的常数项减去 31 × 17 × 19。三个素数都看不出变化。试试第四个素数。','Curve D subtracts 31 × 17 × 19 from the constant term of C. All three primes miss the change. Try a fourth.');
    if(f.test){
      const N=r.source.five.N,a=r.source.five.a;
      summary=n?tr('用候选方程预测点数，再核对预留的读数。两张图来自同一个方程。','Predict a point count from each remaining equation. Compare it with the reading held back at 5. Both plots use the same equation.'):
        tr('当前候选表没有匹配项。这里展示生成样本的方程及其模 5 的点。','No candidate passes the fit. The plots show the source equation and its points at 5.');
      hint=tr('实测 '+N+' 个点，含无穷远点。a₅ = 6 − '+N+' = '+fmt(a)+'。','The check gives '+N+' points including infinity. a₅ = 6 − '+N+' = '+fmt(a)+'.');
    }
    const l=winner.length===1?winner[0]:null;
    const equation='<span class="fitResult"'+(!winner.length?' style="color:#ad361a"':l?' style="color:'+l.paint+'"':'')+'>'+status+'</span>'+
      (l?'<span class="fitFormula">'+l.eq+'</span>':'');
    const details=r.rows.map(d=>d.id+' ('+d.a.map(fmt).join(', ')+')').join('. ');
    return {r,title:f.test?tr('用素数 5<br> 检验预测','A test at<br> prime 5'):tr('从影子<br>找回曲线','Which curve<br> fits the data?'),
      label:tr('定量逆 Langlands · 有限候选','Quantitative inverse Langlands'),summary,pair:[equation,hint],
      alt:status+'. '+hint+' '+tr('选中的素数 ','Selected primes ')+(r.selected.map(i=>primes[i]).join(', ')||tr('无','none'))+'. '+details+
        tr('。方向键旋转，空格播放或暂停，Home 复位。','. Arrows rotate, Space plays or pauses, Home resets.')}
  }


  // The real loci are drawn from the same Weierstrass equations as the counts.
  // With y²+y = f(x) we draw y = -1/2 ± sqrt(f(x)+1/4).
  const bounds=[
    [-1.6,2.25,-2.7,2.7],[2.7,7.1,-12,11],[-4.1,4.1,-8,8],[16,36,-160,160]
  ];
  const loci=new Map();
  function locus(d){
    if(loci.has(d.key))return loci.get(d.key);
    const [x0,x1,y0,y1]=bounds[curves.findIndex(v=>v.id===d.id)],b=d.id==='B'?.5:0;
    const rad=x=>d.model.rhs(x)+b*b;
    const scale=(x,y)=>[(x-x0)/(x1-x0),(y-y0)/(y1-y0)];
    const paths=[];
    for(const sign of [-1,1]){
      let pts=[];
      for(let j=0;j<=640;j++){
        const x=lerp(x0,x1,j/640),v=rad(x),y=sign*sqrt(max(0,v))-b;
        if(v>=0&&y>=y0&&y<=y1)pts.push(scale(x,y));
        else if(pts.length){paths.push(pts);pts=[]}
      }
      if(pts.length)paths.push(pts)
    }
    // At a vertical tangent use the common endpoint, found by bisection.
    for(const pts of paths)for(const edge of [0,pts.length-1]){
      let good=pts[edge][0],bad=good+(edge?1:-1)/640;
      if(rad(lerp(x0,x1,bad))>=0)continue;
      for(let j=0;j<32;j++){
        const mid=(good+bad)/2;
        if(rad(lerp(x0,x1,mid))>=0)good=mid;else bad=mid
      }
      const q=scale(lerp(x0,x1,good),-b);
      if(edge)pts.push(q);else pts.unshift(q)
    }
    const data={paths,origin:scale(0,0)};
    loci.set(d.key,data);return data
  }

  const ink='#122c54',quiet='#4b6181',paper='#fbfcfe',blue='#174cba',red='#ae371e';
  const planes=[
    {rgb:'40,104,224',ink:'#194db4'},{rgb:'225,121,25',ink:'#9e5009'},{rgb:'0,150,140',ink:'#02695f'}
  ];
  const alpha=(i,a)=>'rgba('+planes[i].rgb+','+clamp(a)+')';
  function project(f,x,y,scale){
    const cy=cos(f.yaw),sy=sin(f.yaw),cp=cos(f.pitch),sp=sin(f.pitch);
    return ([a,b,h])=>{
      const side=a*cy+h*sy,depth=-a*sy+h*cy;
      return [x+side*scale,y+scale*(depth*sp-b*cp),depth*cp+b*sp]
    }
  }
  // Two levels per axis, each axis scaled separately. Errors are always
  // computed on the integer traces, never on the projected picture.
  const levels=primes.map((p,i)=>[min(...curves.map(d=>d.a[i])),max(...curves.map(d=>d.a[i]))]);
  const pos=(a,i)=>1.18*(a-levels[i][0])/(levels[i][1]-levels[i][0])-.59;
  const XYZ=(i,v,u,w)=>i===0?[v,u,w]:i===1?[u,v,w]:[u,w,v];
  const face=(i,v,a=1)=>[[-a,-a],[a,-a],[a,a],[-a,a]].map(([u,w])=>XYZ(i,v,u,w));
  const corners=(lo,hi)=>Array.from({length:8},(_,j)=>lo.map((a,i)=>active(j,i)?hi[i]:a));
  const walk=(box,fn)=>{for(let k=0;k<8;k++)for(let i=0;i<3;i++)if(!active(k,i))fn(box[k],box[k|(1<<i)],i)};
  function graph(f,r,g){
    const {path,line,dot,c,caption,mobile}=g;
    const view=project(f,222,254,123),center=r.b.map(pos);
    const entries=r.selected.map(i=>({i,vis:active(f.previous,i)?1:smooth(f.age/.67)}));
    const proj=q=>view(q).slice(0,2);
    const draw3=(a,b,color,w,ds)=>path([proj(a),proj(b)],color,w,ds);
    const box=corners([-1,-1,-1],[1,1,1]);
    const wall=[];
    for(let i=0;i<3;i++){
      const side=view(XYZ(i,1,0,0))[2]>0?-1:1;
      wall.push({i,side,z:view(XYZ(i,side,0,0))[2]})
    }
    for(const {i,side} of wall.sort((a,b)=>a.z-b.z)){
      path(face(i,side).map(proj),'#c4d4ea',1,[],true,'#f1f6fdba');
      for(let j=1;j<6;j++){
        const v=-1+j/3;
        draw3(XYZ(i,side,v,-1),XYZ(i,side,v,1),'#d9e4f2',1);
        draw3(XYZ(i,side,-1,v),XYZ(i,side,1,v),'#d9e4f2',1)
      }
    }
    walk(box,(a,b)=>draw3(a,b,'#a9bfde',1.6));
    const limits=entries.map(({i,vis})=>{
      const lo=clamp(pos(r.b[i]-f.eps,i),-1,1),hi=clamp(pos(r.b[i]+f.eps,i),-1,1);
      return {i,vis,lo,hi,z:view(XYZ(i,center[i],0,0))[2]}
    }).sort((a,b)=>a.z-b.z);
    for(const {i,vis,lo,hi} of limits){
      if(vis===0)continue;
      if(f.eps){
        const a=face(i,lo),b=face(i,hi);
        for(let j=0;j<4;j++){
          const k=(j+1)%4;
          path([a[j],a[k],b[k],b[j]].map(proj),alpha(i,.17*vis),1,[],true,alpha(i,.053*vis))
        }
        for(const side of [a,b])path(side.map(proj),alpha(i,.52*vis),1.8,[6,5],true,alpha(i,.06*vis));
      }
      const coord=center[i],radius=vis;
      const pts=face(i,coord,radius).map(proj);
      const grad=c.createLinearGradient(pts[0][0],pts[0][1],pts[2][0],pts[2][1]);
      grad.addColorStop(0,alpha(i,.30*vis));grad.addColorStop(.55,alpha(i,.115*vis));grad.addColorStop(1,alpha(i,.26*vis));
      path(pts,alpha(i,.89*vis),2.3,[],true,grad);
      for(let j=-3;j<=3;j++){
        const q=j*radius/4;
        draw3(XYZ(i,coord,-radius,q),XYZ(i,coord,radius,q),alpha(i,.26*vis),1.1);
        draw3(XYZ(i,coord,q,-radius),XYZ(i,coord,q,radius),alpha(i,.26*vis),1.1)
      }
    }
    // Exact common line, then point. The nearest empty intersection is
    // deliberately left unoccupied in the mixed-data experiment.
    if(r.selected.length>=2){
      const i=r.selected[0],j=r.selected[1],h=3-i-j;
      const u=center.slice(),v=center.slice();u[h]=-1;v[h]=1;
      const a=min(...entries.slice(0,2).map(t=>t.vis));
      draw3(u,v,'rgba(255,255,255,'+a+')',7);
      draw3(u,v,'rgba(36,65,141,'+a+')',3.3,r.selected.length===3?[7,6]:[]);
    }
    if(r.selected.length===3&&entries.every(t=>t.vis>.4)){
      const [x,y]=proj(center);
      const hit=r.rows.some(d=>d.r===0);
      if(hit)dot(x,y,23,'#1c59be18','#174cbb95',2);
      else{
        const color=r.live.length?'#365c85':red;
        path([[x,y-14],[x+14,y],[x,y+14],[x-14,y]],color,3,[],true,paper);
        if(!r.live.length){line(x-5,y-5,x+5,y+5,color,2.5);line(x-5,y+5,x+5,y-5,color,2.5)}
      }
    }
    // Curves with identical trace triples occupy exactly the same point.
    const points=[];
    for(const d of r.rows){
      const same=points.find(t=>t.d.a.every((x,i)=>x===d.a[i]));
      if(same){same.label+='·'+d.id;continue}
      const xyz=d.a.map(pos),[x,y,z]=view(xyz);
      points.push({d,x,y,z,xyz,label:d.id})
    }
    const occupied=points.map(v=>[v.x,v.y,16]);
    if(r.selected.length===3)occupied.push([...proj(center),20]);
    for(const q of points.sort((a,b)=>a.z-b.z)){
      const {x,y,d,xyz,label}=q,color=d.paint;
      if(!d.ok){
        const near=xyz.map((a,i)=>active(f.mask,i)?center[i]:a);
        const b=proj(near);
        path([[x,y],b],color+'9a',1.8,[5,5]);
        dot(x,y,12,paper,color,2.3);
        line(x-5,y-5,x+5,y+5,color,2.6);line(x-5,y+5,x+5,y-5,color,2.6)
      }else{
        dot(x,y,21+2*cos(f.age*4),color+'28');
        dot(x,y,12,color,'#fff',3.2);
        dot(x-2.6,y-3.5,3.4,'#ffffffaf')
      }
      // Place labels outside the data points, even as the camera turns.
      const a=Math.atan2(y-254,x-222);
      let choice,cost=Infinity;
      for(const radius of [36,52,72])for(let j=0;j<14;j++){
        const b=a+PI/7*(j%2?-(j+1)/2:j/2);
        const u=x+cos(b)*radius,v=y+sin(b)*radius;
        const width=label.length===1?16:31;
        const dist=min(...occupied.map(([l,h,k])=>Math.hypot(u-l,v-h)-k));
        const penalty=(u<width+1||u>434-width||v<69||v>450?1000:0)+max(0,width-dist)*10+j*1.1+radius*.18;
        if(penalty<cost){cost=penalty;choice=[u,v,width]}
      }
      const [u,v,w]=choice;
      if(Math.hypot(x-u,y-v)>45)line(x,y,u,v,color+'88',1.5);
      occupied.push(choice);caption(label,u,v,color,'center',mobile?32:25,700)
    }
    const k=r.selected.length;
    const title=[tr('只有面积','Area only'),tr('一个平面','One plane'),tr('交线','A line'),tr('交点','A point')][k];
    caption(f.eps&&k?tr('误差带的交集','Overlapping bands'):title,218,30,ink,'center',mobile?30:24,650);
    caption(tr('拖动旋转','Drag to rotate'),220,487,quiet,'center',mobile?25:19)
  }
  function mini(d,x,y,w,h,g){
    const m=locus(d),xy=([u,v])=>[x+(u-.5)*w,y+(.5-v)*h],zero=xy(m.origin);
    if(m.origin[0]>=0)g.line(zero[0],y-h/2,zero[0],y+h/2,'#c0cfe2',1.5);
    g.line(x-w/2,zero[1],x+w/2,zero[1],'#c0cfe2',1.5);
    for(const pts of m.paths)g.path(pts.filter((p,i)=>i%5===0||i===pts.length-1).map(xy),d.paint,2.6);
  }
  function table(f,r,g){
    const {line,dot,caption,mobile,c}=g,head=451;
    const col=i=>593+i*64,spacing=r.rows.length===4?79:100,top=r.rows.length===4?157:171;
    const small=mobile?27:21;
    caption(tr('曲线','Curve'),500,33,quiet,'center',small,600);
    for(let i=0;i<3;i++){
      const cx=col(i),on=active(f.mask,i);
      if(on){
        c.fillStyle=alpha(i,.082);c.beginPath();c.roundRect(cx-29,8,58,top+spacing*(r.rows.length-.59),9);c.fill()
      }
      line(cx-21,55,cx+21,55,alpha(i,on?1:.25),on?4:2);
      caption('a'+axes[i],cx,30,on?planes[i].ink:quiet,'center',small+1,650);
      caption(on?fmt(r.b[i]):'–',cx,85,on?planes[i].ink:quiet,'center',small+2,700)
    }
    caption(tr('观测','Data'),500,85,ink,'center',small,600);
    line(head,113,750,113,'#afc4de',1.6);
    for(const [j,d] of r.rows.entries()){
      const y=top+j*spacing;
      if(j)line(head,y-spacing/2,750,y-spacing/2,'#cfdced',1);
      const x=head+13;
      caption(d.id,x,y,d.paint,'center',mobile?30:24,700);
      c.save();if(!d.ok)c.globalAlpha=.54;mini(d,518,y,64,spacing*.59,g);c.restore();
      for(let i=0;i<3;i++){
        const cx=col(i),on=active(f.mask,i),bad=on&&abs(d.a[i]-r.b[i])>f.eps;
        const colr=bad?red:on?ink:'#687b96';
        caption(fmt(d.a[i]),cx,y,colr,'center',small+3,on?650:500);
        if(bad)line(cx-15,y+19,cx+15,y+19,'#d05230',3);
        else if(on)dot(cx,y+20,3.1,'#098573')
      }
    }
    const mark=r.live.length?tr('符合  ','Fits  ')+ids(r.live):tr('无匹配','No match');
    caption(mark,599,487,r.live.length?ink:red,'center',mobile?26:21,650)
  }


  function reveal(f,r,g){
    const {c,path,line,dot,caption,mobile,formula}=g;
    const d=r.source,m=locus(d),a=d.five.a,N=d.five.N;
    const t=smooth(f.age/1.38),grow=smooth((f.age-.68)/.86);
    const pcolor=d.paint;
    const tilt=clamp((f.pitch-origin.pitch)*.17,-.16,.11);
    const drift=.054*sin(f.yaw-origin.yaw);
    function grid(x,y,size,left){
      const q=left?-1:1;
      const map=(u,v)=>[x+size*((u-.5)*.91+(v-.5)*(q*.16+drift)),y+size*((.5-v)*(.83+tilt)+(u-.5)*(.13*q+drift))];
      const poly=[map(0,0),map(0,1),map(1,1),map(1,0)];
      path(poly.map(([x,y])=>[x,y+8]),'#cedbef',2,[],true,'#ddeafb8f');
      const grad=c.createLinearGradient(x-size/2,y+size/2,x+size/2,y-size/2);
      grad.addColorStop(0,'#edf4ff');grad.addColorStop(1,'#fff');
      path(poly,'#9ab4d9',2,[],true,grad);
      for(let i=1;i<10;i++) {
        const a=i/10;
        path([map(a,0),map(a,1)],'#d5e0f0',1.1);path([map(0,a),map(1,a)],'#d5e0f0',1.1)
      }
      return map
    }
    const left=grid(184,236,296,true),right=grid(579,236,296,false);
    const [u,v]=m.origin;
    if(u>=0)path([left(u,0),left(u,1)],'#7291b8',2);
    path([left(0,v),left(1,v)],'#7291b8',2);
    for(const pts of m.paths){
      const coords=pts.map(p=>left(...p));
      path(coords,pcolor+'29',4);
      const len=Math.ceil(t*coords.length);
      if(len>=2){
        path(coords.slice(0,len),pcolor,4.7);
        if(t<1)dot(...coords[len-1],6,pcolor,paper,2)
      }
    }
    const pos=(x,y)=>right(.1+x/5,.1+y/5);
    for(let x=0;x<5;x++)for(let y=0;y<5;y++)dot(...pos(x,y),3.2,'#afc5e1');
    for(let i=0;i<5;i++){
      caption(String(i),...right(.1+i/5,-.09),quiet,'center',18);
      caption(String(i),...right(-.08,.1+i/5),quiet,'center',18)
    }
    const points=d.five.points;
    for(const [i,pt] of points.entries()){
      const progress=clamp((grow*points.length-i)*1.2);
      if(!progress)continue;
      const [x,y]=pos(...pt);
      dot(x,y,16*progress,pcolor+'28');dot(x,y,10*progress,pcolor,paper,2.7)
    }
    caption(tr('曲线 '+d.id+' · 实数','Curve '+d.id+' over ℝ'),185,34,pcolor,'center',mobile?30:24,650);
    caption(tr('同一方程 · 模 5','Same equation mod 5'),569,34,ink,'center',mobile?28:23,650);
    const h=229;
    path([[352,h],[403,h],[392,h-10],[403,h],[392,h+10]],blue,3.1);
    const predicted=r.live.map(q=>q.id+' → '+q.five.N).join(r.live.length>2?'  ':'    ');
    if(r.live.length>2){
      for(const [i,q] of r.live.entries()){
        caption(q.id+' → '+q.five.N,112+(i%2)*143,398+Math.floor(i/2)*37,ink,'center',21,600)
      }
    }else if(r.live.length)caption(predicted,188,427,ink,'center',25,600);
    else caption(tr('无候选','No candidate'),188,427,red,'center',22,600);
    caption(tr('预测点数','Predicted counts'),189,479,quiet,'center',20);
    caption(tr('另加无穷远点','Plus infinity'),582,428,quiet,'center',20);
    formula((N-1)+' + 1 = '+N,580,478,30,pcolor,'center',600)
  }
  function draw(f,g){
    const r=result(f),c=g.c;
    if(f.test){
      const t=smooth(f.age/.54);
      if(t<1){
        c.save();c.globalAlpha=1-t;c.translate(-35*t,0);graph(f,r,g);table(f,r,g);c.restore()
      }
      c.save();c.globalAlpha=t;c.translate(35*(1-t),0);reveal(f,r,g);c.restore()
    }else{graph(f,r,g);table(f,r,g)}
  }


  function receipt(f){
    const r=result(f),td=t=>'<td>'+t+'</td>';
    const th=(t,scope='row')=>'<th scope="'+scope+'">'+t+'</th>';
    const cells=r.rows.map(d=>'<tr>'+th(d.id)+d.a.map((a,i)=>td(!active(f.mask,i)?'<span class="unseen">'+fmt(a)+'</span>':abs(a-r.b[i])>f.eps?'<strong class="red">'+fmt(a)+'</strong>':fmt(a))).join('')+
      td(d.r)+td(d.ok?'✓':'×')+td(f.test?d.five.N:'—')+'</tr>').join('');
    return '<div class="shadowTable fitTable"><table><thead><tr>'+[tr('曲线','Curve'),'a₃₁','a₁₇','a₁₉','r',tr('符合','Fits'),'N₅'].map(t=>th(t,'col')).join('')+'</tr></thead><tbody>'+cells+'</tbody><tfoot><tr>'+th(tr('观测','Data'))+
      r.b.map((a,i)=>td(active(f.mask,i)?fmt(a):'—')).join('')+'<td colspan="2">ε = '+f.eps+'</td>'+td(f.test?r.source.five.N:'—')+'</tr></tfoot></table></div>'
  }
  function notes(f){
    const r=result(f),k=r.selected.length,sel=r.selected.map(i=>primes[i]).join(', ');
    return [
      [tr('一条曲线如何变成一个点？','Why is a curve a point?'),
       tr('把模 p 的点数记作 Nₚ，包括无穷远点。用 aₚ = p + 1 − Nₚ 记录转角，因为 aₚ = 2√p cos θ。例如模 31 有 25 个点，就得到 a₃₁ = 7。把三个读数按 (31, 17, 19) 排成坐标。图中的点代表整条候选曲线，旁边的小图画出方程的实数解。','Count solutions modulo p, including the point at infinity. The trace aₚ = p + 1 − Nₚ records the angle through aₚ = 2√p cos θ. For example, 25 points at 31 give a₃₁ = 7. Use the three readings at (31, 17, 19) as coordinates. A dot represents a whole candidate curve. Its small sketch shows real solutions of its equation.')],
      [tr('现在有哪些候选？','Which candidates survive?'),
       (k?tr('已选素数为 '+sel+'。','The selected primes are '+sel+'. '):tr('目前只知道面积。','Only the areas are known. '))+
       tr('一个精确读数固定一个坐标，得到一个平面。两个读数给出一条直线，三个给出一个交点。只保留落在共同允许范围内的候选。为看清分布，三根轴分别缩放。','One exact reading fixes a coordinate and gives a plane. Two give a line, three give a point. Keep only candidates in the common allowed region. The display scales the axes separately.')+
       '</p>'+receipt(f)+'<p>'+tr('r 是已选读数中最大的绝对误差。红色数字超过容差，灰色列不参与筛选。N₅ 只在检验时揭晓。','The residual r is the largest absolute error among selected readings. Red values exceed tolerance. Grey columns do not count. N₅ is revealed only in the check.')],
      [tr('手算一次交集','Intersect two short lists'),
       tr('三个样本由浏览器分别用 C、A、B 的方程生成。样本一在 31 处给出 7，保留 B、C。在 17 处给出 2，保留 A、C。共同留下 C，即 y² = x³ + x + 17。点「检验 5」，模 5 的解是 '+curves[2].five.points.map(p=>'('+p.join(',')+')').join('、')+' 和无穷远点。把常数项在不同数系中解释，才能从同一条方程得到两张图。','The browser generates samples 1, 2 and 3 from C, A and B respectively. Sample 1 gives 7 at 31, keeping B and C. It gives 2 at 17, keeping A and C. Only C remains, with equation y² = x³ + x + 17. At 5 it gives '+curves[2].five.points.map(p=>'('+p.join(',')+')').join(', ')+' and the point at infinity. Both pictures use the same equation interpreted over different number systems.')],
      [tr('为什么要试曲线 D？','Why expand the list?'),
       tr('把 C 的常数 17 换成 17 − 31 × 17 × 19 = −9996，得到 D。C 与 D 在这三个素数下的方程完全重合，在模 5 时却分别有 4 和 9 个点。有限测量的结论依赖候选范围。检验时，预留的 5 使用精确点数。','Replace 17 by 17 − 31 × 17 × 19 = −9996 to get D. The two equations agree modulo all three primes, yet C has 4 points and D has 9 at 5. A finite identification depends on the list. The held-out test at 5 uses the exact count.')],
      [tr('手动实验','Try it yourself'),
       tr('点带勾的读数可把它移除。换样本、拖动图形或调节容差会暂停演示。选中图形后，方向键旋转，Home 复位，空格暂停或从头播放。','Click a checked reading to remove it. Changing the sample, dragging the diagram or adjusting ε pauses the demo. With the diagram focused, arrows rotate, Home recenters and Space pauses or replays.')]
    ]
  }
  function section(title,body,first=false){
    return '<section class="'+(first?'worked':'lesson')+'"><h3>'+title+'</h3><p>'+body+'</p></section>'
  }
  function launch(k,title){return '<button class="details" data-record="'+k+'">'+title+'</button>'}
  function research(f){
    const r=result(f),delta=r.separation;
    const stability=delta>2*f.eps?tr('任何两条候选都不可能同时符合。','No two candidates can both fit.'):tr('有些观测可能同时符合两条曲线。','Some measurements could fit two curves.');
    return section(tr('从局部数据找一个共同来源','One source for many readings'),
      tr('对有理数上的椭圆曲线，在好素数 p 处，Frobenius 的迹和对应权 2 新形式的 Hecke 系数相同。正向从曲线算出许多个 aₚ。反向先给出有限个带误差的读数 bₚ，问哪些整体对象能同时产生它们。','At a good prime p, the Frobenius trace of an elliptic curve over ℚ equals the Hecke coefficient of its weight-two newform. Going forward, a curve supplies many aₚ. Going backwards, a few noisy bₚ must be explained by one global object.'),true)+
      section(tr('1 · 存在与不相容','1 · Existence and incompatibility'),
        tr('只取选中的素数 S。对候选 E 计算 r(E) = max |aₚ(E) − bₚ|，最大值取遍 S。若没有选择任何迹，规定 r = 0。保留 r ≤ ε 的曲线。当前最小误差是 '+r.need+'。','For the selected primes S, compute r(E) = max |aₚ(E) − bₚ| over S. Set r = 0 when S is empty. Keep candidates with r ≤ ε. The best current error is '+r.need+'.')+
        '</p>'+receipt(f)+'<p>'+tr('试拼接 (7, 2, 0)。任取两个读数，分别能找到 C、B 或 A。三个一起取，A、B、C 的误差是 7、4、8。容差小于 4 时，这三行就给出了不相容的证据。结论只针对这个列表。','Try the mixed triple (7, 2, 0). Every pair fits C, B or A. With all three readings, the errors of A, B and C are 7, 4 and 8. For ε below 4, these rows certify incompatibility within this list.')+'</p><div class="jumps">'+launch('mixed',tr('试拼接读数','Try mixed data'))+'</div><p>')+
      section(tr('2 · 唯一性和抗误差能力','2 · Uniqueness and stability'),
        tr('让每对候选在 S 上比较，把它们最大的迹差记下来。取这些差的最小值 δ。若 δ > 2ε，两条曲线就不可能同时符合，因为它们在每个素数处最多相差 ε + ε。还要有一条符合，才叫唯一。','For every pair of candidates, take the largest trace difference on S. Let δ be the smallest of those distances. Two matches would differ by at most ε + ε at every selected prime. So δ > 2ε rules out a second match. Existence is still required for uniqueness.')+
        '</p><div class="boundLine">δ = '+delta+'　'+(delta>2*f.eps?'&gt;':delta<2*f.eps?'&lt;':'=')+'　2ε = '+(2*f.eps)+'</div><p>'+stability+' '+
        tr('只用 31 和 17，三条原候选的 δ 是 4，再加 19 就是 7。加入 D 后是 0。带误差样本把 C 的三个迹改为 (6, 1, −7)。','For A, B and C, δ is 4 at 31 and 17 together. It rises to 7 with 19. Adding D makes it zero. The noisy example changes C’s triple to (6, 1, −7).')+
        '</p><div class="jumps">'+launch('noisy',tr('加入误差','Try noise'))+launch('wide',tr('扩大候选范围','Add D'))+'</div><p>')+
      section(tr('3 · 到底恢复了什么？','3 · What can be identified?'),
        tr('在这张表里，唯一匹配让我们找回对应方程。放到所有有理椭圆曲线中，即使知道几乎所有好素数处的迹，通常也只能确定 ℚ 上的同源类。两条同源曲线之间有一个保持群结构、核有限的非零代数映射，方程仍可不同。','A unique match here retrieves a listed equation. Among all elliptic curves over ℚ, traces at all but finitely many good primes determine the ℚ-isogeny class. Distinct equations can be related by an isogeny, a nonzero algebraic group map with finite kernel.')+
        ' '+cite('https://math.mit.edu/classes/18.783/2025/LectureNotes24.pdf#page=15',tr('Faltings–Tate 定理 ↗','Faltings–Tate theorem ↗')))+
      section(tr('4 · 我们的定量逆 Langlands 问题','4 · Our quantitative inverse Langlands question'),
        tr('固定底域和次数，限制导子与无穷处参数。在这个族里，要测多少个、多大的素数，容许多大误差，才能确认存在一个全局尖点自守表示，并在同构意义下唯一？若没有，能否给出可核对的反证？Brumley 的有效重数一定理给出了在其假设下从有限局部数据判别表示的界。','Fix the field and degree, and bound the conductor and archimedean parameters. How many primes, how large, and how accurately must we measure to establish existence and identify a cuspidal automorphic representation up to isomorphism? Can failure be certified? Brumley’s effective multiplicity one theorem bounds how much local data can distinguish representations under its hypotheses.')+' '+cite('https://arxiv.org/abs/math/0306052','Brumley ↗'))+
      section(tr('相关工作 · 从几何读数恢复素数权重','Related work · From geometry to prime weights'),
        tr('我们的 CM 论文研究另一种恢复。在固定的一级 Hecke–Maass 形式和能区分它的一对复乘点等假设下，估算输入误差怎样影响恢复出的系数。这里的有限候选实验多问了一步，能否识别未知对象。一般的存在与稳定性问题仍需单独论证。','Our CM paper studies recovery for a fixed level-one Hecke–Maass form with a separating pair of complex multiplication points and additional hypotheses. It bounds how input errors affect recovered coefficients. The finite-list experiment also asks which unknown object fits. General existence and stability need separate arguments.')+
        ' '+cite('https://gaozhongpai.github.io/ATG/#cm-recovery',tr('统一框架 ↗','Our framework ↗'))+' · '+cite('https://hexagonmath.org/2612.10537',tr('CM 论文 ↗','CM paper ↗')))+
      '<div class="foottools"><button data-panel="product">'+tr('把素数乘起来','Multiply primes')+'</button><button data-panel="volume">'+tr('四维的 16','16 in four dimensions')+'</button></div>'
  }
  function links(){
    return '<div class="foottools"><button data-panel="inverse">'+tr('定量逆 Langlands','Quantitative inverse Langlands')+'</button><button data-panel="product">'+tr('多个素数组成一个数','Combining primes')+'</button><button data-panel="volume">'+tr('另一个例子 · 16','Another example · 16')+'</button></div>'
  }
  return {curves,primes,count,fresh,fit,result,advance,replay,set,turn,reset,anchor,parse,draw,controls,update,description,notes,research,links,locus}
})();
