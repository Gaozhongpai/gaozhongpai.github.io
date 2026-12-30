/* Local data in the modularity theorem. Heights come from two complex
   functions. The finite grid and the coefficients are computed separately. */
const Reciprocity = (() => {
  const tau=2*Math.PI, {cos,sin,sqrt,abs,min,max,hypot}=Math;
  const blue='#154ebf', ink='#142e55', rust='#b74022', coral='#d54a24';
  const state={key:'',clock:0,age:0,yaw:0,tilt:0,moving:true,cycle:false,elapsed:0,
    drag:null,layout:null,hover:null,unroll:0,legend:'',pinned:false,preview:false};
  const geometry=new Map();
  const eq=n=>String(n).replace('-','−');
  const clamp=(n,a,b)=>min(b,max(a,n));
  const smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
  const active=()=>s.i===2;
  const cycling=()=>active()&&state.cycle&&!s.timed;
  const cameraOn=()=>active()&&state.moving&&!motion.matches&&(!s.timed||s.playing||state.preview);
  // A supplementary trace unfolds below the surface. It never replaces the
  // curve, the modular form, or the comparison. The tour follows the audio.
  const followAudio=()=>s.timed&&!state.pinned&&s.matchView==='pair';
  const reveal=()=>followAudio()?clamp((s.at-story[2].start-21.9)/1.65,0,1):Number(s.matchView==='waves');
  const reset=()=>{state.yaw=0;state.tilt=0;state.clock=0;state.hover=null;state.moving=true};
  const move=(yaw,tilt)=>{
    state.moving=false;state.yaw=yaw;state.tilt=clamp(tilt,-.39,.8)
  };

  // Over x = u + iv the two solutions are -c/2 ± sqrt(P(x) + c²/4).
  // Show the two heights relative to -c/2. On v=0 the real points
  // are exactly the part where P(u) + c²/4 is nonnegative.
  function curveChart(key){
    const E=Models.curves[key],[c,h,i]=E.coefficients;
    const [left,right,span]=({book:[-1.54,1.62,1.15],eleven:[-6.4,8.4,5.4],quanta:[-4.4,3.4,2.85]})[key];
    const x=u=>left+(right-left)*(u+1)/2;
    const realAt=u=>E.rhs(u)+c*c/4;
    function height(u,v){
      const re=realAt(u)-(3*u+h)*v*v;
      const im=v*(3*u*u-v*v+2*h*u+i);
      return sqrt(max(0,(hypot(re,im)+re)*.5))
    }
    const mesh=makeMesh(36,24,[1,-1],(a,b,sign)=>{
      const u=a*2-1,v=b*2-1;
      return [u,.73*v,sign*height(x(u),span*v)]
    });
    const real=[];
    // Include the real branch points, even when the mesh misses them.
    let run=[],prev=realAt(left);
    for(let j=0;j<=400;j++){
      const t=j/200-1,d=realAt(x(t));
      if((d>=0)!==(prev>=0)){
        let a=t-.005,b=t;
        for(let m=0;m<40;m++){
          const mid=(a+b)*.5;
          if((realAt(x(mid))>=0)===(d>=0))b=mid;else a=mid
        }
        run.push([(a+b)/2,0,0]);
        if(d<0){real.push(run);run=[]}
      }
      if(d>=0)run.push([t,0,sqrt(d)]);
      prev=d
    }
    if(run.length)real.push(run);
    mesh.lines=real.flatMap(branch=>[1,-1].map(sign=>branch.map(([u,v,z])=>[u,v,sign*z*mesh.unit])));
    return mesh
  }

  // The disk is |q| <= .9. Its rim is the wave in the Fourier view.
  function formChart(key){
    const a=Models.curves[key].a;
    const sample=(u,v)=>{
      const t=tau*u,r=.9*v,x=r*cos(t),y=r*sin(t);
      let re=0,im=0;
      for(let j=31;j>=1;j--){
        const next=x*re-y*im+a[j];im=y*re+x*im;re=next;
      }
      return [v*cos(t),v*sin(t),x*re-y*im];
    };
    const mesh=makeMesh(112,19,[1],sample);
    // Use the very same samples for the edge and the unrolled graph.
    // The nth term has real part a_n (0.9)^n cos(n theta).
    const rim=Array.from({length:481},(_,i)=>{
      const v=sample(i/480,1);v[2]*=mesh.unit;return v
    });
    mesh.lines=[rim];
    mesh.peak=max(...rim.map(v=>abs(v[2])));
    return mesh
  }
  function makeMesh(nx,ny,sheets,sample){
    const rows=[],vertices=[],faces=[];
    let peak=0;
    for(const side of sheets){
      for(let j=0;j<=ny;j++){
        const row=[],prior=rows[rows.length-1];
        for(let i=0;i<=nx;i++){
          const v=sample(i/nx,j/ny,side);
          v.screen=[0,0,0];peak=max(peak,abs(v[2]));vertices.push(v);row.push(v);
          if(i&&j)faces.push({a:prior[i-1],b:prior[i],c:v,d:row[i-1],rib:nx<60||i%4===0,side})
        }
        rows.push(row)
      }
    }
    const unit=.82/peak;
    for(const p of vertices)p[2]*=unit;
    for(const f of faces){
      const {a,b,c,d}=f;
      const dx=b[0]-d[0],dy=b[1]-d[1],dz=b[2]-d[2];
      const ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2];
      const X=dy*ez-dz*ey,Y=dz*ex-dx*ez,Z=dx*ey-dy*ex;
      const norm=hypot(X,Y,Z)||1;
      const light=abs(-.43*X+.32*Y+.82*Z)/norm;
      f.shade=clamp(Math.round(14*(1-light)+4+5*abs(a[2])),0,23)
    }
    return {vertices,faces,unit}
  }
  const palette=(hue,opacity)=>Array.from({length:24},(_,n)=>
    'hsla('+hue+','+(84-n*.55)+'%,'+(98-n*1.85)+'%,'+opacity+')');
  const blues=palette(217,.58),reds=palette(16,.88);
  function surface(c,mesh,box,left,t){
    const yaw=(left?-.49:.46)+state.yaw+.24*sin(t*.49);
    const tilt=(left ? .48 : .54)+state.tilt+.052*cos(t*.64);
    const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt);
    const project=(p,out)=>{
      const x=p[0]*cy-p[1]*sy,depth=p[0]*sy+p[1]*cy;
      const y=depth*st-p[2]*ct,z=depth*ct+p[2]*st,perspective=1/(1-z*.095);
      out[0]=x*perspective;out[1]=y*perspective;out[2]=z;
      return out
    };
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
    for(const v of mesh.vertices){
      const [x,y]=project(v,v.screen);
      xmin=min(xmin,x);xmax=max(xmax,x);ymin=min(ymin,y);ymax=max(ymax,y)
    }
    const size=min(box.w*.94/(xmax-xmin),box.h*.92/(ymax-ymin));
    const cx=box.x+box.w/2-(xmax+xmin)*size/2,cy0=box.y+box.h/2-(ymax+ymin)*size/2;
    c.save();c.translate(cx,cy0);
    c.scale(size,size);
    for(const f of mesh.faces)f.depth=f.a.screen[2]+f.b.screen[2]+f.c.screen[2]+f.d.screen[2];
    mesh.faces.sort((a,b)=>a.depth-b.depth);
    const colors=left?blues:reds;
    c.lineWidth=(box.w<220 ? .54 : .72)/size;
    for(const f of mesh.faces){
      const a=f.a.screen,b=f.b.screen,d=f.d.screen,e=f.c.screen;
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineTo(d[0],d[1]);c.closePath();
      c.fillStyle=colors[f.shade];c.fill();
      c.strokeStyle=left?(f.side>0?'#245bc280':'#385ea86b'):f.rib?'#c64b257e':'#b756372a';
      c.stroke()
    }
    // Highlight the real locus on the left and the outer circle on the right.
    for(const line of mesh.lines){
      c.beginPath();
      for(const v of line){
        const pt=project(v,[0,0,0]);c.lineTo(pt[0],pt[1])
      }
      c.strokeStyle='#ffffffe0';c.lineWidth=(left?4:2.7)/size;c.stroke();
      c.strokeStyle=left?blue:rust;c.lineWidth=(left?2.45:1.65)/size;c.stroke()
    }
    const route=mesh.lines[0];
    const rate=left ? .5-.5*cos(t*.85+1) : (.62+t*.085)%1;
    const k=rate*(route.length-1),j=Math.floor(k),a=route[j],b=route[min(j+1,route.length-1)];
    const pt=project(a.map((x,i)=>x+(b[i]-x)*(k-j)),[0,0,0]);
    c.restore();
    bead(c,cx+pt[0]*size,cy0+pt[1]*size,left?blue:coral,box.w<240?3.8:5);
    return {project,cx,cy:cy0,size,rate}
  }

  function formView(c,mesh,box,a,p,t){
    const u=smooth(state.unroll);
    const height=box.h*(1-.42*u);
    const view=surface(c,mesh,{...box,h:height},false,t);
    if(!u)return;
    const rim=mesh.lines[0],n=rim.length-1;
    const x=box.x+box.w*.055,y=box.y+box.h*.792,w=box.w*.89;
    const scale=box.h*.162/mesh.peak;
    const amp=mesh.unit*a[p]*.9**p;
    const compact=box.h<135||box.w<190;
    function tracePoint(i){
      const v=rim[i],px=x+w*i/n,py=y-scale*v[2];
      if(u===1)return [px,py];
      const start=view.project(v,[0,0,0]);
      return [px*u+(1-u)*(view.cx+view.size*start[0]),py*u+(1-u)*(view.cy+view.size*start[1])]
    }
    c.save();
    c.globalAlpha=smooth((u-.38)/.62);
    segment(c,x,y,x+w,y,'#9aacc9');
    for(let i=0;i<=4;i++)segment(c,x+w*i/4,y-3,x+w*i/4,y+3,'#93a6c1');
    c.beginPath();
    for(let j=0;j<=n;j++)c.lineTo(x+w*j/n,y-scale*amp*cos(tau*p*j/n));
    c.lineWidth=compact?1.4:1.9;c.strokeStyle=coral;c.stroke();
    c.globalAlpha=u;
    c.beginPath();
    for(let j=0;j<=n;j++)c.lineTo(...tracePoint(j));
    c.lineWidth=compact?1.55:2.1;c.strokeStyle=blue;c.stroke();
    const k=view.rate*n,j=Math.floor(k),v=tracePoint(j),z=tracePoint(min(j+1,n));
    bead(c,v[0]+(z[0]-v[0])*(k-j),v[1]+(z[1]-v[1])*(k-j),blue,compact?2.5:4);
    c.restore()
  }
  function bead(c,x,y,color,r){
    c.beginPath();c.arc(x,y,r*1.96,0,tau);c.fillStyle=color+'21';c.fill();
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
    c.lineWidth=1.45;c.strokeStyle='#fff';c.stroke()
  }

  function segment(c,x,y,u,v,color,weight=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=weight;c.stroke()
  }
  function number(c,value,x,y,col,size=13){
    c.font='550 '+size+'px DM,sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(value,x,y);
  }
  function grid(c,box,data,t,anim){
    const {p,points}=data;
    const compact=box.h<95;
    const d=min(box.w*.765,box.h-(compact?15:29),box.h*.73,177),dx=d/(p-1);
    const x0=box.x+(box.w-d)/2,y0=box.y+(box.h+d)/2-(compact?0:6);
    const col=state.hover?.column;
    const high=col!==undefined?col:anim?min(p-1,Math.floor(t*p)):null;
    const small=d<100,size=small?11.5:13;
    if(high!==null){
      c.fillStyle='#1550b913';
      const width=min(29,dx*.86);
      c.fillRect(x0+high*dx-width/2,y0-d-6,width,d+12);
    }
    for(let j=0;j<p;j++){
      const col=j===0?'#7799c5':p>20?'#dce6f4':'#c9daef';
      segment(c,x0+j*dx,y0-d-4,x0+j*dx,y0+4,col);
      segment(c,x0-4,y0-j*dx,x0+d+4,y0-j*dx,col);
    }
    for(const [i,j] of points){
      const x=x0+dx*i,y=y0-dx*j;
      const r=clamp(.29*dx,1.5,small?4:6);
      const factor=anim ? .26+.74*smooth((t*(p+1)-i)/1.3) : 1;
      if(high===i)bead(c,x,y,blue,r*factor);
      else{
        c.beginPath();c.arc(x,y,r*factor,0,tau);
        c.fillStyle=blue;c.fill();
        if(r>=3){c.lineWidth=1.2;c.strokeStyle='#fff';c.stroke()}
      }
    }
    if(!compact)for(const i of [0,p-1]){
      number(c,i,x0+i*dx,y0+15,ink,size);
      if(i>0)number(c,i,x0-14,y0-d,ink,size)
    }
    if(!compact&&col!==undefined&&min(col,p-1-col)*dx>18)number(c,col,x0+col*dx,y0+15,blue,size);
    box.start=x0;box.step=dx;
  }
  function spectrum(c,box,a,p,t,anim){
    const compact=box.h<95;
    const width=box.w*.86,dx=width/30,base=box.y+box.h/2-(compact?0:8);
    const b=box.x+(box.w-width)/2;
    const radius=min(width*.41,box.h*.34,90),unit=radius/max(...a.map(abs));
    const high=state.hover?.freq||p;
    const sx=b+(p-1)*dx;
    c.fillStyle='#d8562017';c.fillRect(sx-dx*.78,base-radius-3,dx*1.56,radius*2+6);
    segment(c,b-4,base,b+width+4,base,'#889ab5',1.3);
    for(let j=1;j<=31;j++){
      const x=b+(j-1)*dx,active=j===p,col=active?coral:j===high?ink:'#b86b55';
      const y=base-unit*a[j]*(anim&&active?smooth(t*1.45):1);
      if(active||j===high){
        c.setLineDash([2,4]);segment(c,x,base-radius-4,x,base+radius+5,active?coral:ink,1);c.setLineDash([])
      }
      segment(c,x,base,x,y,col,active?3.6:clamp(dx*.28,1.4,2.5));
      if(active||j===high)bead(c,x,y,col,box.w<170?3.9:5.35);
      else{
        c.beginPath();c.arc(x,y,a[j]?min(dx*.39,2.95):min(dx*.29,1.6),0,tau);
        c.fillStyle=a[j]?col:'#caadab';c.fill()
      }
    }
    if(!compact)for(const j of new Set([1,31,p])){
      if(j===p||abs(j-p)*dx>=19)number(c,j,b+(j-1)*dx,base+radius+18,j===p?rust:ink,box.w<158?11.5:13)
    }
    if(high!==p){
      const x=clamp(b+(high-1)*dx,box.x+34,box.x+box.w-34);
      const y=base+(a[high]>0?1:-1)*radius*.76;
      c.fillStyle=ink;c.beginPath();c.roundRect(x-32,y-11,64,22,5);c.fill();
      number(c,'a'+subscript(high)+' = '+eq(a[high]),x,y,'#fff',12)
    }
    box.start=b;box.step=dx;
  }
  function boxes(){
    if(!state.layout){
      const base=plot.getBoundingClientRect();
      const parts={};
      for(const el of document.querySelectorAll('#floating [data-box]')){
        const r=el.getBoundingClientRect();
        parts[el.dataset.box]={x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height};
      }
      state.layout=parts;
    }
    return state.layout
  }
  function draw(c){
    const {curve,dots,bars,form}=boxes();
    if(!curve||curve.w<=0||dots.w<=0)return;
    if(!geometry.has(s.curve))geometry.set(s.curve,{E:curveChart(s.curve),f:formChart(s.curve)});
    const {E,f}=geometry.get(s.curve),{clock,age}=state;
    const data=Models.count(s.curve,s.p),a=Models.curves[s.curve].a;
    const t=smooth(age/.78);
    surface(c,E,curve,true,clock);
    formView(c,f,form,a,s.p,clock);
    grid(c,dots,data,t,age<.78);
    spectrum(c,bars,a,s.p,t,age<.78)
  }
  function inspect(ev){
    const box=plot.getBoundingClientRect(),x=ev.clientX-box.left,y=ev.clientY-box.top;
    const {dots,bars}=boxes();
    const inside=b=>b&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
    if(inside(dots)&&dots.step)return {column:clamp(Math.round((x-dots.start)/dots.step),0,s.p-1)};
    if(inside(bars)&&bars.step)return {freq:clamp(Math.round((x-bars.start)/bars.step)+1,1,31)};
    return null;
  }
  function captions(){
    if(!active())return;
    const {p}=s, count=Models.count(s.curve,p);
    const left=$('#match-count'),right=$('#match-coeff');
    if(!left||!right)return;
    const i=state.hover?.column;
    const ys=i===undefined?null:count.columns[i].ys;
    left.textContent=ys?'x = '+i+'  ·  '+(ys.length?'y = '+ys.join(', '):tr('无解','no points')):
      tr(count.points.length+' + 1 = '+count.N+' 个点',count.points.length+' + 1 = '+count.N+' points');
    const q='q<sup>'+p+'</sup>';
    right.innerHTML=tr(q+' 的系数','Coeff. of '+q)+' = <b>'+eq(Models.curves[s.curve].a[p])+'</b>'
  }
  function legend(){
    const open=state.unroll>=.5;
    const key=[s.en,s.p,open].join('/');
    if(state.legend===key)return;
    const label=$('#match-form');
    if(!label)return;
    label.innerHTML=open?
      '<span class="onCurve">'+tr('合成波','Sum')+'</span> · <span class="onForm">'+tr('第 '+s.p+' 项','Term '+s.p)+'</span>':
      tr('模形式实部 · 前 31 项','Real part · first 31 terms');
    const view=followAudio()?(open?'waves':'pair'):s.matchView;
    for(const b of $$('.matchSwitcher button'))b.setAttribute('aria-pressed',String(b.dataset.value===view));
    state.legend=key
  }
  function setView(view){
    // A manual choice during narration lasts for this visit. Keep the
    // audio clock running while the chart opens or closes.
    s.matchView=view;state.pinned=s.timed;state.legend=''
  }
  function pause(explore){
    state.preview=false;
    if(explore&&s.timed){
      if(followAudio())s.matchView=state.unroll>=.5?'waves':'pair';
      state.pinned=false;state.legend=''
    }
    buttons()
  }
  function narrate(){
    state.cycle=false;
    $('#floating').dataset.focus=['curve','dots','form','bars','result','both'][s.cue]||'';
    if(followAudio())state.unroll=motion.matches?Math.round(reveal()):reveal();
    legend();buttons()
  }
  function hover(where){
    if(state.hover?.column===where?.column&&state.hover?.freq===where?.freq)return;
    state.hover=where;captions();refresh()
  }

  function switchView(){
    return '<span class="switch matchSwitcher" role="group" aria-label="'+tr('互反性的两种视图','Reciprocity views')+'">'+
      ['pair','waves'].map((k,j)=>'<button data-control="matchView" data-value="'+k+'" aria-pressed="'+(s.matchView===k)+'">'+
        (j?tr('展开波形','3D + waves'):tr('三维对照','3D match'))+'</button>').join('')+'</span>';
  }
  function toolbar(choose){
    return '<div class="matchTools">'+choose+
      '<span class="matchPrimes"><span class="math">p =</span>'+switcher('p',allowedPrimes,tr('好素数','Good prime'),true)+'</span>'+
      '<button type="button" id="match-cycle" class="matchAuto"></button>'+
      '<span class="matchCamera"><span class="hint">'+icon('hand')+tr('拖动旋转','Drag to rotate')+'</span>'+
      '<button type="button" class="mini" id="match-turn"></button>'+
      '<button type="button" class="mini" id="match-reset" aria-label="'+tr('复位视角','Reset view')+'" title="'+tr('复位视角','Reset view')+'">'+icon('reset')+'</button></span></div>';
  }
  function buttons(){
    const auto=$('#match-cycle'),turn=$('#match-turn');
    if(!auto||!turn)return;
    auto.setAttribute('aria-pressed',String(cycling()));
    auto.innerHTML=icon(cycling()?'pause':'play')+tr(cycling()?'停止切换':'轮换素数',cycling()?'Stop cycle':'Cycle primes');
    turn.hidden=motion.matches;
    turn.innerHTML=icon(cameraOn()?'pause':'play');
    mkLabel(turn,cameraOn()?tr('暂停自动旋转','Pause rotation'):tr('继续自动旋转','Resume rotation'));
  }
  const subscript=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  function firstTerms(a){
    let text='q';
    for(let j=2;j<=9;j++){
      if(a[j])text+=(a[j]<0?' − ':' + ')+(abs(a[j])===1?'':abs(a[j]))+'q'+String(j).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
    }
    return text+' + …'
  }
  function data(){
    const {curve,p}=s,E=Models.curves[curve],count=Models.count(curve,p);
    const a=count.a,b=E.a[p],N=count.N;
    const formula=E.eta?E.eta.map(m=>'η('+(m===1?'':m)+'z)²').join(' '):firstTerms(E.a);
    return {p,E,a,b,N,formula}
  }
  function render(){
    const {p,E,a,b,N,formula}=data(),frob=tr('Frobenius 的迹','Frobenius trace'),hecke=tr('Hecke 特征值','Hecke eigenvalue');
    const key=s.curve+'/'+p,changed=state.key!==key||state.lang!==s.en;
    if(!state.key||motion.matches)state.unroll=Math.round(reveal());
    if(state.key!==key){state.hover=null;state.elapsed=0;state.age=motion.matches?1:0}
    if(changed){state.key=key;state.lang=s.en;state.legend=''}
    state.layout=null;
    const caption=!E.eta?
      tr('C 的系数由点数重建。选 A 或 B 可独立核对。','C uses point counts for both sides. Try A or B for an independent check.'):
      s.matchView==='waves'?
      tr('沿橙色曲面的圆周走一圈。蓝线画出沿途的高度，橙线只画第 '+p+' 项。','Follow the rim of the orange surface. Blue traces its height. Orange isolates term '+p+'.'):
      tr('固定曲线和模形式，换一个素数 p。左边数点求迹，右边读出第 p 项系数。','Keep the curve and form fixed. Change p to compare the trace with the coefficient of qᵖ.');
    $('#title').textContent=tr('同一个数，从两边出现','One number, two viewpoints');
    $('#summary').textContent=caption;
    const heading=(side,title,formula)=>'<div class="matchHead '+side+'"><strong>'+title+'</strong><span>'+formula+'</span></div>';
    const box=(name,label)=>'<div class="matchPart part-'+name+'"><div data-box="'+name+'"></div><span id="match-'+name+'">'+label+'</span></div>';
    const verdict=a===b?'=':'≠';
    if(changed)$('#floating').innerHTML=
      heading('onCurve',tr('椭圆曲线','Elliptic curve'),E.eq)+heading('onForm',tr('模形式','Modular form'),formula)+
      box('curve',tr('复曲线的三维投影','Complex curve in 3D'))+
      box('dots','<span id="match-count"></span>')+
      box('bars','<span id="match-coeff"></span>')+
      box('form','')+
      '<div class="matchAxis"><span><i>p</i> = '+p+'</span></div>'+
      '<div class="matchResult">'+
        '<div class="onCurve"><strong>'+frob+'</strong><span><span class="traceMark">Tr(F<sub>'+p+'</sub>) = </span>'+p+' + 1 − '+N+'</span></div>'+
        '<div class="matchPair"><b class="onCurve">'+eq(a)+'</b><span>'+verdict+'</span><b class="onForm">'+eq(b)+'</b></div>'+
        '<div class="onForm"><strong>'+hecke+'</strong><span>T<sub>'+p+'</sub> f = '+eq(b)+' f</span></div>'+
      '</div>';
    captions();legend();buttons();
    if(s.timed)narrate();
    return tr('素数 '+p+'，曲线 '+E.letter+' 共 '+N+' 点。Frobenius 的迹 '+eq(a)+'，Hecke 特征值 '+eq(b)+'。用左右键切换素数，上下键转动画面。',
      'Prime '+p+'. Curve '+E.letter+' has '+N+' points. Frobenius trace '+eq(a)+', Hecke eigenvalue '+eq(b)+'. Left and right change primes. Up and down tilt the view.')+' '+caption;
  }

  function mount(){
    // The manual hint and the narration occupy the same space. Keep the
    // whole stage stationary on Play, pause and prime changes.
    const summary=$('#summary');
    if(active()&&summary.parentNode!==player)player.prepend(summary);
    if(!active()&&summary.parentNode===player)$('#equation').before(summary);
    app.classList.toggle('match3D',active());
    state.layout=null;state.hover=null;
    if(!active()){
      if(state.key)$('#floating').replaceChildren();
      state.key='';state.drag=null;state.cycle=false;state.pinned=false;state.preview=false;delete $('#floating').dataset.focus
    }
    if(active()){
      const existing=$('#actions .matchSwitcher');
      if(!existing)$('#actions').insertAdjacentHTML('afterbegin',switchView());
      else for(const button of existing.children)button.setAttribute('aria-pressed',String(s.matchView===button.dataset.value));
    }
    if(s.timed)state.cycle=false;
  }
  function cancelCycle(){
    if(state.cycle){state.cycle=false;buttons()}
  }
  function advance(dt){
    if(!active())return false;
    if(cameraOn())state.clock+=dt;
    const target=reveal(),before=state.unroll;
    if(motion.matches)state.unroll=Math.round(target);
    else if(followAudio())state.unroll=target;
    else state.unroll=clamp(target,before-dt*1.16,before+dt*1.16);
    if(before!==state.unroll){
      legend();
      drawing=true
    }
    state.age=min(1,state.age+dt);
    if(cycling()){
      state.elapsed+=dt;
      if(state.elapsed>=4.6){
        const next=allowedPrimes[(allowedPrimes.indexOf(s.p)+1)%allowedPrimes.length];
        change('p',next,true);
        url()
      }
    }
    return cameraOn()||state.age<1||(!motion.matches&&state.unroll!==target)
  }
  function command(name){
    if(name==='match-cycle'){halt(true);state.cycle=!state.cycle;state.elapsed=0}
    if(name==='match-turn'){state.moving=!cameraOn();state.preview=state.moving}
    if(name==='match-reset'){reset();captions()}
    buttons();refresh()
  }
  function startDrag(e){
    state.drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:state.yaw,tilt:state.tilt};
    plot.setPointerCapture(e.pointerId);
  }
  function pointer(e){
    const from=state.drag;
    if(!from){if(e.pointerType==='mouse'&&!s.timed)hover(inspect(e));return}
    if(e.pointerId!==from.id)return;
    const dx=e.clientX-from.x,dy=e.clientY-from.y;
    if(!from.moved){
      if(hypot(dx,dy)<4)return;
      from.moved=true;hover(null);
    }
    move(from.yaw+dx*.011,from.tilt+dy*.009);
    if(!from.updated){buttons();from.updated=true}
    refresh()
  }
  function release(e){
    const drag=state.drag;
    if(!drag||e.pointerId!==drag.id)return;
    state.drag=null;
    if(!drag.moved&&e.type==='pointerup'&&active()){
      const hit=inspect(e);
      if(hit?.freq&&allowedPrimes.includes(hit.freq)){
        change('p',hit.freq);refresh()
      }else if(!s.timed)hover(hit)
    }
  }
  function key(k){
    if(k==='Home')reset();
    else if(k==='ArrowUp'||k==='ArrowDown')move(state.yaw,state.tilt+(k==='ArrowUp' ? .13 : -.13));
    else if(k===' '){command('match-turn');return true}
    else return false;
    buttons();refresh();return true
  }
  return {active,render,toolbar,mount,narrate,setView,pause,advance,cycling,cancelCycle,draw,command,startDrag,pointer,release,key,
    clearHover:()=>hover(null),invalidate:()=>state.layout=null};
})();
