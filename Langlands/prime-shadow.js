/* The characteristic roots of Frobenius, pictured on a real plane.
   The extra coordinate records progress, not another arithmetic dimension.
   At a complete turn the area is det(M). All intermediate frames interpolate. */
const PrimeShadow=(()=>{
  const {cos,sin,PI,sqrt}=Math;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const palette=[
    {ink:'#1046b9',line:'#2166df',rgb:'41,114,246'},
    {ink:'#b33319',line:'#d74726',rgb:'243,90,45'},
    {ink:'#006e61',line:'#008673',rgb:'2,164,138'}
  ];
  const cache=new Map();
  function data(p){
    if(!cache.has(p))cache.set(p,Object.entries(Models.curves).map(([key,curve],i)=>{
      const d=Models.orbit(key,p),x=d.a/2,y=sqrt(p-x*x);
      return {...d,key,letter:curve.letter,eq:curve.eq,x,y,paint:palette[i]}
    }));
    return cache.get(p)
  }
  // The two columns represent multiplication by x + i y in the complex plane.
  function frame(d,t){
    const angle=d.theta*t,side=d.p**(t/2);
    const x=t===1?d.x:side*cos(angle),y=t===1?d.y:side*sin(angle);
    const xy=(u,v)=>[x*u-y*v,y*u+x*v];
    return {x,y,angle,side,area:x*x+y*y,xy,
      square:[xy(-.5,-.5),xy(.5,-.5),xy(.5,.5),xy(-.5,.5)]}
  }

  const cameras={
    space:{yaw:-.23,pitch:.59,stack:0},
    top:{yaw:0,pitch:PI/2,stack:0},
    overlay:{yaw:0,pitch:PI/2,stack:1}
  };
  function fresh(view='space'){
    return {view,...cameras[view],t:1,clock:9.3,move:null}
  }
  function turn(f,view,instant=false){
    f.view=view;
    f.move=null;
    if(instant){Object.assign(f,cameras[view]);return}
    // Use the shorter arc even after several full mouse revolutions.
    const a=f.yaw-cameras[view].yaw;
    f.move={time:0,yaw:cameras[view].yaw+Math.atan2(sin(a),cos(a)),pitch:f.pitch,stack:f.stack}
  }
  function drag(f,yaw,pitch){
    f.move=null;f.view='space';f.stack=0;f.yaw=yaw;
    f.pitch=Math.max(.20,Math.min(PI/2,pitch))
  }
  function seek(f,t){
    f.t=clamp(t);
    f.clock=f.t===1?9.9:.65+6*Math.acos(1-2*f.t)/PI
  }
  function advance(f,dt,running){
    if(f.move){
      const m=f.move,end=cameras[f.view];
      m.time+=dt;
      const k=smooth(m.time/.7);
      for(const key of ['yaw','pitch','stack'])f[key]=mix(m[key],end[key],k);
      if(k===1){f.move=null;Object.assign(f,end)}
    }
    if(!running)return;
    f.clock=(f.clock+dt)%12.4;
    const t=f.clock;
    f.t=t<=.65?0:t<6.65?(1-cos(PI*(t-.65)/6))/2:t<=10.95?1:1-smooth((t-10.95)/1.45)
  }
  function controls(f,primes,p){
    const views=[['space',tr('立体','3D')],['top',tr('俯视','Top')],['overlay',tr('叠放','Overlay')]];
    const label=tr('切换观察角度','View the squares');
    const camera='<div role="group" aria-label="'+label+'" class="switch shadowCameras">'+
      views.map(([k,v])=>'<button data-camera="'+k+'" aria-pressed="'+(k===f.view)+'">'+v+'</button>').join('')+'</div>';
    const pick='<label class="select shadowPrime"><span class="math">p =</span><select id="shadowPrime" aria-label="'+tr('三条曲线共用的素数','Prime for all three curves')+'">'+
      primes.map(n=>'<option value="'+n+'" '+(n===p?'selected':'')+'>'+n+'</option>').join('')+'</select>'+icon('next')+'</label>';
    const scrub='<button data-position="0">'+tr('起点','Start')+'</button><input type="range" min="0" max="1000" value="'+Math.round(f.t*1000)+'" step="1" id="shadowSeek" aria-label="'+tr('正方形从起点到一圈后的变化','From the unit square to one full lap')+'"><button data-position="1">'+tr('一圈后','One lap')+'</button>';
    return '<div class="controls-line shadowTime">'+scrub+'</div><div class="controls-line shadowViews">'+camera+pick+'</div>'
  }
  function updateTime(f,p){
    const el=$('#shadowSeek');if(!el)return;
    const value=Math.round(f.t*1000);
    if(+el.value!==value){el.value=value;track(el)}
    const n=Math.pow(p,f.t);
    el.setAttribute('aria-valuetext',num(100*f.t,1)+'%'+tr('，当前面积 ',', area ')+num(n,2))
  }
  function description(f,p){
    const rows=data(p),unique=new Set(rows.map(d=>d.a)).size;
    const formula=tr('面积 ','Area ')+'1 → √'+p+' × √'+p+' = <b>'+p+'</b>';
    const equal=unique===1?tr('这里转角也完全相同。换成 p = 5，看看三种不同的方向。','Here all angles agree too. Try p = 5 to see three directions.'):
       unique===2?tr('这里有两个箭头重合。切到「叠放」找一找，再试 p = 5。','Two arrows coincide. Pick Overlay to find them, then try p = 5.'):
       tr('只看面积 '+p+'，就分不出三种转角。试试把三个正方形叠放。','The area '+p+' alone loses the three angles. Try Overlay to compare the squares.');
    const small=f.view==='overlay'?tr('三个正方形共用一个外接圆。对角线一样长，所以面积相同。','All corners lie on one circle. Equal diagonals mean equal areas for squares.'):
      f.view==='top'?tr('虚线小方框是起点。看箭头转了多少，再比较三张正方形的大小。','The dashed square marks the start. Follow the arrows, then compare the sizes.'):equal;
    return {title:tr('整数是<br>几何的影子吗？','Three squares,<br> one area'),
      label:tr('素数闭轨 · 三维演示','Prime orbits · 3D'),
      summary:tr('固定素数 '+p+'。三条曲线的点数决定各自的转角。绕完一圈，三个单位正方形的边长都变成 √'+p+'。','Fix the prime '+p+'. Each curve’s point count sets the turn. After one lap, all three unit squares have side √'+p+'.'),
      pair:[formula,small],
      alt:tr('三条曲线，一圈后','After one lap, ')+rows.map(d=>d.letter+' '+num(d.degrees,1)+'°').join(', ')+
        tr('，面积都是 '+p+'。方向键转动，空格暂停，Home 重置视角。',', all areas are '+p+'. Arrows rotate, Space pauses and Home resets the view.')}
  }

  function notes(p){
    const rows=data(p),a=rows[0];
    const body=rows.map(d=>'<tr><th scope="row">'+d.letter+'</th><td>'+d.N+'</td><td>'+fmt(d.a)+'</td><td>'+num(d.degrees,1)+'°</td><td>'+p+'</td></tr>').join('');
    const table='<div class="shadowTable"><table><thead><tr><th>'+tr('曲线','Curve')+'</th><th>N</th><th>a<sub>p</sub></th><th>θ</th><th>'+tr('面积','Area')+'</th></tr></thead><tbody>'+body+'</tbody></table></div>';
    return [
      [tr('怎样看出面积一样？','How can you tell the areas agree?'),
       tr('点「一圈后」，再点「叠放」。同一个圆穿过所有顶点，所以三个正方形的对角线相等。每个正方形的面积都是对角线长度的平方除以二。','Select One lap and then Overlay. One circle passes through all the corners, so the diagonals are equal. A square’s area is half its diagonal squared.')],
      [tr('先数点，再找角度','From counts to angles'),
       tr('浏览器在模 '+p+' 下逐一检查三条曲线的解，把无穷远点也计入 N。记 aₚ = p + 1 − N。以 A 为例，aₚ = '+p+' + 1 − '+a.N+' = '+fmt(a.a)+'。再由 cos θ = aₚ / (2√p) 算得 θ ≈ '+num(a.degrees,1)+'°。','The browser counts solutions modulo '+p+' and includes the point at infinity in N. Write aₚ = p + 1 − N. For A this gives '+p+' + 1 − '+a.N+' = '+fmt(a.a)+'. Using cos θ = aₚ / (2√p) gives θ ≈ '+num(a.degrees,1)+'°.')+'</p>'+table+'<p>'+
       tr('试试 p = 31。B 和 C 的点数相同，连转角也分不出这两条曲线。','Try 31. Curves B and C have the same count, so even the angle cannot distinguish them.')],
      [tr('面积为什么恰好是素数？','Why does the area equal the prime?'),
       tr('在这些好素数处，Frobenius 的特征多项式是 T² − aₚT + p。两个根互为共轭，乘积为 p，所以各自的长度都是 √p。选虚部为正的根 α = √p eⁱᶿ，在复平面上做乘法 z ↦ αz。两个垂直方向都放大 √p 倍，旋转保持面积，所以面积放大 p 倍。','At these primes of good reduction the characteristic polynomial of Frobenius is T² − aₚT + p. Its conjugate roots have product p, so each has absolute value √p. Multiply z in the complex plane by the upper root α = √p eⁱᶿ. Rotation preserves area and both perpendicular directions scale by √p, so the area scales by p.')],
      [tr('用矩阵核对','Check the matrix'),
       tr('把 α 写成 x + iy。正方形的两条单位边变成 (x, y) 和 (−y, x)。行列式 x² + y² 给出面积，迹 2x 记下转角的信息。在 p = 5 处，曲线 A 给出 α = −1 + 2i，面积为 (−1)² + 2² = 5。','Write α = x + iy. The unit edge vectors become (x, y) and (−y, x). The determinant x² + y² gives area and the trace 2x carries angle information. At 5, curve A gives α = −1 + 2i. The area is (−1)² + 2² = 5.')],
      [tr('“影子”是什么意思？','What does “shadow” mean?'),
       tr('从一个二维变换只取行列式，许多不同的变换就留下同一个数。图中的“影子”指这种信息的取舍。我们用实平面上的旋转和缩放表示特征值，原来的 Frobenius 作用在算术对象上。高度只是演示进度 t。中途用 pᵗ 表示面积、tθ 表示转角，只有整圈对应这里的算术读数。','Keeping just the determinant gives one number for many different transformations. This loss of information is the “shadow”. A real plane models the eigenvalues of the arithmetic Frobenius map. Height is animation progress t. The area pᵗ and angle tθ interpolate between endpoints. Only complete laps give the arithmetic readings here.')],
      [tr('怎样操作？','Using the model'),
       tr('拖动图形旋转视角，用滑杆同时控制三条曲线。点「立体」重置视角，点「俯视」正看方形。键盘聚焦图形后用方向键旋转、空格暂停或继续、Home 键重置。','Drag to rotate and scrub to move all three examples together. Select 3D to reset the camera or Top to look straight down. Focus the figure to rotate with the arrow keys, pause or play with Space and reset with Home.')]
    ]
  }
  function citation(){
    return '<p class="orbit-link">'+cite('https://math.mit.edu/classes/18.783/2023/LectureNotes7.pdf#page=1',tr('MIT · 点数与 Frobenius 的迹 ↗','MIT · Point counts and the Frobenius trace ↗'))+'</p>'
  }

  // Orthographic cameras give each copy exactly the same scale at every
  // depth. In particular, moving upwards cannot by itself enlarge a face.
  function draw(f,p,g){
    const {c,path,line,dot,caption,formula,mobile}=g;
    const rows=data(p),t=f.t,az=f.yaw,el=f.pitch,stack=f.stack;
    const cy=cos(az),sy=sin(az),cp=cos(el),sp=sin(el);
    const flat=smooth((el-.86)/.65),ink='#102b54',gray='#486488';
    const mid=229,h=224,unit=(153+10*flat+61*stack)/sqrt(p);
    const solo=1-smooth(stack/.95);
    const xs=[128,380,632],alpha=(col,u)=>'rgba('+col.rgb+','+u+')';
    const colors=rows.map(d=>d.paint),ghost='#7492bb';
    const project=(cx,x,y,z)=>[cx+unit*(x*cy-y*sy),mid-unit*(y*cy+x*sy)*sp+h*(.5-z)*cp];
    const centers=xs.map(x=>mix(x,380,stack));
    const at=(cx,fr,z,u,v)=>project(cx,...fr.xy(u,v),z);
    const face=(cx,fr,z)=>fr.square.map(q=>project(cx,...q,z));
    const pts=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
    function layer(a,fn){
      if(a<.001)return;
      c.save();c.globalAlpha*=a;fn();c.restore()
    }
    function softSpot(x,y,w,b,col,amount){
      c.save();c.translate(x,y);c.scale(w,b);
      const grad=c.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,alpha(col,amount));grad.addColorStop(1,alpha(col,0));
      dot(0,0,1,grad);c.restore()
    }
    function arrowTip(a,b,col,width,tip){
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),vx=cos(angle)*tip,vy=sin(angle)*tip;
      line(...a,b[0]-.52*vx,b[1]-.52*vy,'#ffffffef',width+3);
      line(...a,b[0]-.52*vx,b[1]-.52*vy,col,width);
      const cap=[b,[b[0]-vx+.52*vy,b[1]-vy-.52*vx],[b[0]-.79*vx,b[1]-.79*vy],[b[0]-vx-.52*vy,b[1]-vy+.52*vx]];
      path(cap,'#ffffffef',2,[],true,col);
      path(cap,col,.9,[],true,col)
    }
    function floor(cx,col){
      const center=project(cx,0,0,0),r=(112+stack*58)/unit;
      const ring=pts(92,k=>project(cx,r*cos(2*PI*k),r*sin(2*PI*k),0));
      softSpot(...center,122,122*sp,col,.09);
      path(ring,'#97afce8a',1.4,[],true,'#ffffff54');
      const count=Math.floor(2*r);
      for(let i=-count;i<=count;i++){
        const v=i/2,b=sqrt(r*r-v*v);
        const stroke=i?'#adc3dd7a':'#6484acaa';
        line(...project(cx,v,-b,0),...project(cx,v,b,0),stroke,i?.86:1.4);
        line(...project(cx,-b,v,0),...project(cx,b,v,0),stroke,i?.86:1.4)
      }
    }
    // Parametrise the actual swept surface of each edge. Far side panels
    // are drawn first within thin horizontal strips. Silhouettes mark the
    // four corner paths. They share the same transform as the face.
    function sweep(cx,d,col){
      if(t<.01)return;
      const count=Math.ceil(32*t);
      let fr=frame(d,0),lo=face(cx,fr,0);
      const curves=lo.map(q=>[q]);
      for(let j=1;j<=count;j++){
        const z=j/count*t;
        fr=frame(d,z);
        const hi=face(cx,fr,z);
        const parts=[];
        for(let i=0;i<4;i++){
          const k=(i+1)%4,phase=az+fr.angle+(i-1)*PI/2;
          const depth=sin(phase),light=(.55+.45*cos(phase-2.55))*(.5+z*.5);
          parts.push({q:[lo[i],lo[k],hi[k],hi[i]],depth,light});
          curves[i].push(hi[i])
        }
        parts.sort((a,b)=>b.depth-a.depth);
        for(const part of parts){
          const a=.026+.096*part.light+(part.depth<0?.028:0);
          path(part.q,alpha(col,.019),.55,[],true,alpha(col,a))
        }
        lo=hi
      }
      for(let z=.125;z<t-.025;z+=.125)
        path(face(cx,frame(d,z),z),alpha(col,.34),1.0,[],true);
      for(const route of curves){
        path(route,'#ffffffb8',3.6);
        path(route,alpha(col,.74),1.9)
      }
      // A fifth trajectory follows the tip of the marked direction.
      const trace=pts(count,k=>at(cx,frame(d,k*t),k*t,.5,0));
      path(trace,alpha(col,.18),8);
      path(trace,col.ink,2.3,[4,5]);
      for(const v of [.25,.5,.75]){
        if(v<t-.035)dot(...at(cx,frame(d,v),v,.5,0),3.1,col.ink,'white',1.3)
      }
    }
    function disc(cx,d,F,col){
      const center=project(cx,0,0,t);
      const radius=F.side*unit*.5;
      const top=face(cx,F,t);
      const start=frame(d,0);
      layer(solo,()=>{
        const bottom=face(cx,start,0);
        const origin=project(cx,0,0,0);
        // The faint target keeps the endpoint in sight during the ascent.
        layer((1-flat)*(1-smooth(t)),()=>{
          const end=frame(d,1);
          path(face(cx,end,1),alpha(col,.43),1.9,[5,6],true,alpha(col,.046));
          const trail=pts(36,k=>{const z=t+(1-t)*k;return at(cx,frame(d,z),z,.5,0)});
          path(trail,alpha(col,.5),1.7,[4,6]);
          line(...project(cx,0,0,1),...at(cx,end,1,.5,0),alpha(col,.49),2);
          dot(...at(cx,end,1,.5,0),4,col.line)
        });
        path(bottom,ghost,2,[4,3],true,'#dee9f6c7');
        layer(1-flat,()=>{
          dot(...origin,3.4,ink);line(...origin,...at(cx,start,0,.5,0),ink,2);
          line(...origin,...center,'#577798b3',1.5,[3,5]);
          sweep(cx,d,col)
        });
        if(flat<.97&&t>.06){
          const lip=top.map(([x,y])=>[x,y+5*(1-flat)]);
          path(lip,alpha(col,.55),2,[],true,alpha(col,.17))
        }
      });
      // One disc for each circle circumscribing the current square.
      const ring=pts(96,k=>project(cx,F.side*Math.SQRT1_2*cos(2*PI*k),F.side*Math.SQRT1_2*sin(2*PI*k),t));
      if(stack<.99||d===rows[0]){
        layer(.35+flat*.61,()=>path(ring,stack>.6?'#6d86a7':alpha(col,.67),1.6,stack>.6?[]:[4,5]))
      }
      const grad=c.createLinearGradient(cx-radius,center[1]-radius*sp,cx+radius,center[1]+radius*sp);
      grad.addColorStop(0,alpha(col,.44*solo+.09));
      grad.addColorStop(.55,alpha(col,.12*solo+.045));
      grad.addColorStop(1,alpha(col,.47*solo+.085));
      path(top,null,0,[],true,grad);
      layer(solo,()=>{
        for(const j of [-.25,0,.25]){
          line(...at(cx,F,t,-.5,j),...at(cx,F,t,.5,j),alpha(col,.40),1.2);
          line(...at(cx,F,t,j,-.5),...at(cx,F,t,j,.5),alpha(col,.40),1.2)
        }
        layer(flat,()=>path(face(cx,start,t),'#536e94',2,[5,4],true,'#ffffff69'));
        line(...center,...project(cx,F.side*.65,0,t),gray,1.9,[4.5,4.5]);
        if(F.angle>.006){
          const r=F.side*.32;
          const arc=pts(48,k=>project(cx,r*cos(F.angle*k),r*sin(F.angle*k),t));
          path(arc,col.ink,2.3);
          path([center,...arc],null,0,[],true,alpha(col,.19))
        }
      });
      const dashed=stack>.7?d===rows[1]?[11,5]:d===rows[2]?[3,4]:[]:[];
      path(top,col.line,3.4,dashed,true);
      for(const q of top)dot(...q,4.2,'white',col.ink,2.1);
    }
    const frames=rows.map(d=>frame(d,t));
    rows.forEach((d,i)=>{
      const cx=centers[i];
      layer(solo,()=>floor(cx,d.paint));
      disc(cx,d,frames[i],d.paint)
    });
    if(stack>.02){
      layer(stack,()=>{
        const ctr=project(380,0,0,t);
        line(...ctr,...project(380,frames[0].side*.72,0,t),gray,2,[5,5])
      })
    }
    rows.forEach((d,i)=>{
      const cx=centers[i],F=frames[i],col=d.paint;
      const origin=project(cx,0,0,t);
      const same=rows.slice(i+1).filter(r=>d.a===r.a).length;
      const tip=at(cx,F,t,.5-.1*same*stack,0);
      const length=Math.hypot(tip[0]-origin[0],tip[1]-origin[1]);
      const mark=at(cx,F,t,.50,0);
      softSpot(...mark,18,18,col,.45);
      arrowTip(origin,tip,col.ink,mobile?5:4.2,Math.min(14,length*.4));
      dot(...origin,4.6,ink,'white',1.6);
    });
    // One unit of the lower ribbon always has the same width across curves.
    // The integer at the endpoint is read from |det| and never screen area.
    rows.forEach((d,i)=>{
      const F=frames[i],col=d.paint,x=xs[i];
      const angle=num(F.angle*180/PI,1)+'°';
      caption(d.letter,x-74,30,col.ink,'center',25,750);
      formula(angle,x+13,30,mobile?34:31,col.ink,'center',600);
      const w=166,dy=410,dh=22;
      c.save();c.translate(x-w/2,dy-dh/2);
      const n=F.area;
      c.fillStyle='#dfe7f3';c.fillRect(0,0,w,dh);
      const paint=c.createLinearGradient(0,0,0,dh);
      paint.addColorStop(0,alpha(col,.7));paint.addColorStop(1,col.line);
      c.fillStyle=paint;c.fillRect(0,0,w*clamp(n/p),dh);
      for(let j=1;j<p;j++)line(j*w/p,0,j*w/p,dh,'#ffffff',p<13?2.7:1.4);
      c.restore();
      const amount=num(n,2).replace(/\.00$/,'');
      caption(tr('面积 ','Area ')+amount,x,455,col.ink,'center',mobile?29:24,680)
    });
    caption(f.view==='space'?tr('拖动旋转 · 色条每格表示面积 1','Drag to rotate · One block per unit of area'):
      f.view==='top'?tr('虚线方框是起点 · 箭头标出方向','Dashed square at start · Arrows track turns'):
      tr('同一个外接圆 · 同样长的对角线','One circle · Equal diagonals'),380,501,gray,'center',18,540)
  }
  return {data,frame,draw,fresh,seek,turn,drag,advance,updateTime,description,controls,notes,citation}
})();
