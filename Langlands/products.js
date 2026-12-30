/* Coprime, good reduction only. A dot is an ordered tuple of local
   projective points. The diagram orders them by index, not by distance. */
const PrimeProducts=(()=>{
  const factors=[17,31,5,7],paint=['#184fbf','#bd4c16','#008574','#7549ae'];
  const mul=xs=>xs.reduce((n,v)=>n*v,1);
  const sel=(what,k,txt,chosen)=>'<button data-'+what+'-choice="'+k+'" aria-pressed="'+chosen+'">'+txt+'</button>';
  let d;
  function points(key,p){
    const v=Models.count(key,p);
    return [...v.points.map(([x,y])=>[x,y,1]),[0,1,0]]
  }
  // Assemble the three homogeneous coordinates separately. This includes
  // tuples that are infinite at one prime and affine at another.
  function join(primes,local){
    const triple=[0,0,0];
    let modulus=1;
    primes.forEach((p,i)=>{
      for(let j=0;j<3;j++){
        const digit=local[i][j];
        while(triple[j]%p!==digit)triple[j]+=modulus
      }
      modulus*=p
    });
    return triple
  }
  function product(key,dim,pos){
    const primes=factors.slice(0,dim);
    const sizes=primes.map(p=>Models.count(key,p).N),traces=primes.map(p=>Models.count(key,p).a);
    const local=primes.map((p,i)=>points(key,p)[pos[i]]);
    const triple=join(primes,local);
    return {primes,sizes,traces,triple,local,N:mul(sizes),a:mul(traces),n:mul(primes)}
  }
  function init(key='quanta',dim=2){
    return {key,dim,wide:false,progress:1,countView:false,frame:0,running:false,pos:factors.map((p,i)=>Math.floor(Models.count(key,p).N*[.61,.38,.45,.28][i]))}
  }
  function coordinate(pt){
    return pt[2]===0?'∞':pt[2]===1?'('+pt[0]+', '+pt[1]+')':'['+pt.join(' : ')+']'
  }
  function draw(t){
    const canvas=$('#tuplePlot');if(!canvas)return;
    const c=canvas.getContext('2d'),[rows,columns,depth=1,slices]=t.sizes;
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,620,316);
    const [r,col,h,j]=d.pos,z=d.dim===2?0:h;
    const zscale=depth===1?0:113/(depth-1);
    const projected=(a,b,k)=>depth===1?
      [78+464*b/(columns-1),257-211*a/(rows-1)]:
      [76+320*b/(columns-1)+145*a/(rows-1),221+56*b/(columns-1)-63*a/(rows-1)-zscale*k];
    const path=(pts,color,width=1,fill)=>{
      c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(q=>c.lineTo(...q));
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}c.strokeStyle=color;c.lineWidth=width;c.stroke()
    };
    const dot=(pt,r,col)=>{c.beginPath();c.arc(...pt,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
    const label=(str,x,y,color,align='center')=>{
      c.font='600 21px DM,"PingFang SC",sans-serif';c.textAlign=align;c.textBaseline='middle';
      c.lineWidth=6;c.strokeStyle='#fbfdff';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
    };
    for(let k=0;k<depth;k++){
      const face=[projected(0,0,k),projected(rows-1,0,k),projected(rows-1,columns-1,k),projected(0,columns-1,k)];
      path(face,k===z?'#6d9bd5':'#c6d6e7',1.3,k===z?'#e2effe93':'#f2f7fd4f');
      for(let a=0;a<rows;a++)for(let b=0;b<columns;b++){
        const pt=projected(a,b,k);
        const on=k===z&&(a===r||b===col);
        const color=on?paint[a===r?0:1]:k===z?'#6799cf':k>z?'#85a5c980':'#7295bc8c';
        dot(pt,depth===1?on?4.45:3.15:k===z?2.3:1.65,color)
      }
    }
    const v=projected(r,col,z);
    for(const [a,b,i] of [[r,0,0],[0,col,1]])path([projected(a,b,z),v],paint[i],2.4);
    if(depth>1){
      path([projected(r,col,0),projected(r,col,depth-1)],paint[2],1.8);
      for(let k=0;k<depth;k++)dot(projected(r,col,k),3.4,paint[2]);
      label('p = 5',577,119,paint[2]);
      label((z+1)+' / '+depth,577,145,paint[2]);
      if(slices){
        // A visible stack selector for a fourth index that cannot be
        // represented by another spatial axis in the same view.
        for(let h=0;h<slices;h++){
          const a=43+31*h;
          path([[a,11],[a+24,16],[a+15,31],[a-9,26]],paint[3],1.6,h===j?paint[3]:'#f5f1fb')
        }
        label('p = 7   ·   '+(j+1)+' / '+slices,483,22,paint[3])
      }
    }
    dot(v,10,'white');dot(v,7,'#152b52');dot(v,3,'#fff');
    label('p = 17',40,depth===1?288:192,paint[0]);
    label('p = 31',depth===1?307:240,depth===1?288:285,paint[1]);
    if(depth===1){
      label((r+1)+'/'+rows,70,projected(r,0,0)[1],paint[0],'right');
      label((col+1)+'/'+columns,v[0],21,paint[1]);
    }
    canvas.setAttribute('aria-label',tr('每个点代表一组选择。','Each dot is a tuple. ')+t.sizes.join(' × ')+' = '+t.N+
      (slices?tr('。当前第 '+(j+1)+' 片。',' Slice '+(j+1)+'.'):''))
  }
  function renderTuple(){
    const t=product(d.key,d.dim,d.pos);
    t.local.forEach((q,i)=>{
      const el=$('#spot'+i),output=$('#mark'+i);
      output.textContent=coordinate(q);
      el.setAttribute('aria-valuetext',tr('第 '+(d.pos[i]+1)+' 个，共 '+t.sizes[i]+' 个。','Point '+(d.pos[i]+1)+' of '+t.sizes[i]+'. ')+coordinate(q));
      track(el)
    });
    const text=coordinate(t.triple);
    $('#glued').textContent=text+'  mod '+t.n;
    $('#gluedNote').textContent=t.triple[2]===1?tr('把这个点的两个坐标分别除以各素数，余数就是上面的局部坐标。','Reduce both coordinates modulo each prime to recover the local choices above.'):
      t.triple[2]===0?tr('每一处都选择了无穷远点。','Every local choice is the point at infinity.'):
      tr('部分素数选到了无穷远点。用射影坐标 [X : Y : Z] 分别取余，Z 在各处是 0 或 1。','Some factors are at infinity. Reduce the projective coordinates [X : Y : Z] separately. Each local Z is 0 or 1.');
    draw(t)
  }

  // Orthogonal summands are displayed side by side at one common scale.
  // This is a real block-diagonal model of the local characteristic roots.
  function blocks(ctx,width,height,key,dim,t,lang=tr){
    const list=factors.slice(0,dim).map(p=>PrimeShadow.data(p).find(x=>x.key===key));
    const w=width/dim,r=Math.min(w*.414,height*.304),scale=r/Math.sqrt(31/2);
    const font=Math.min(w*.138,height*.089);
    const label=(a,x,y,color,size,weight=600)=>{
      ctx.fillStyle=color;ctx.font=weight+' '+size+'px DM,"PingFang SC",Arial,sans-serif';
      ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(a,x,y)
    };
    const stroke=(a,b,color,size=1)=>{
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke()
    };
    const values=[];
    for(const [i,v] of list.entries()){
      const cx=(i+.5)*w,cy=height*.501;
      const map=([x,y])=>[cx+scale*x,cy-scale*y];
      const {square,angle,area,side}=PrimeShadow.frame(v,t),color=paint[i];
      values.push(area);
      const frame=square.map(map),radius=scale*side/Math.SQRT2;
      ctx.save();
      for(let j=-3;j<=3;j++){
        const x=j*scale;
        stroke([cx+x,cy-r],[cx+x,cy+r],'#e2eaf6',1);stroke([cx-r,cy+x],[cx+r,cy+x],'#e2eaf6',1)
      }
      stroke([cx-r,cy],[cx+r,cy],'#adbfdb',1.3);
      stroke([cx,cy-r],[cx,cy+r],'#adbfdb',1.3);
      ctx.beginPath();ctx.arc(cx,cy,radius,0,2*Math.PI);ctx.strokeStyle=color+'66';ctx.setLineDash([4,5]);ctx.stroke();
      ctx.lineWidth=1.5;ctx.strokeStyle='#4f6f9e';ctx.setLineDash([4,3]);ctx.strokeRect(cx-scale/2,cy-scale/2,scale,scale);
      ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(...frame[0]);
      frame.slice(1).forEach(q=>ctx.lineTo(...q));ctx.closePath();
      const gradient=ctx.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
      gradient.addColorStop(0,color+'88');gradient.addColorStop(.65,color+'2b');gradient.addColorStop(1,color+'6c');
      ctx.fillStyle=gradient;ctx.fill();ctx.lineWidth=2.3;ctx.strokeStyle=color;ctx.stroke();
      const length=scale*side/2;
      ctx.translate(cx,cy);ctx.rotate(-angle);
      stroke([0,0],[length,0],color,3.2);
      const size=Math.min(10,length*.53);
      ctx.beginPath();ctx.moveTo(length+1,0);ctx.lineTo(length-size,size*.57);ctx.lineTo(length-size,-size*.57);ctx.closePath();ctx.fillStyle=color;ctx.fill();
      ctx.restore();
      label('p = '+v.p,cx,font*.74,color,font);
      label(num(angle*180/Math.PI,1)+'°',cx,height*.865,color,font);
      label(lang('面积 ','Area ')+(t===1||t===0?Math.round(area):num(area,2)),cx,height-font*.55,'#384d69',font*.91,500);
      if(i)label('×',cx-w/2,cy,'#6882a6',font*1.1);
    }
    return mul(values)
  }
  function showBlocks(t){
    const canvas=$('#blockPlot');if(!canvas)return;
    const ctx=canvas.getContext('2d'),h=t.primes.length===2?320:t.primes.length===3?292:238;
    if(canvas.height!==h*2)canvas.height=h*2;else ctx.clearRect(0,0,620,h);
    ctx.setTransform(2,0,0,2,0,0);
    const value=blocks(ctx,620,h,d.key,d.dim,d.progress);
    const r=$('#blockTime');r.value=Math.round(d.progress*1000);track(r);
    const total=d.progress===0?'1':d.progress===1?String(t.n):num(value,2);
    const txt=tr((2*d.dim)+' 维体积 × '+total,(2*d.dim)+'D volume × '+total);
    $('#blockValue').textContent=txt;r.setAttribute('aria-valuetext',txt);
    canvas.setAttribute('aria-label',txt+'. '+t.primes.map(p=>'p = '+p+'  '+num(Models.orbit(d.key,p).degrees*d.progress,1)+'°').join(', '));
  }
  function playBlocks(t,run){
    const canvas=$('#blockPlot');if(!canvas)return;
    cancelAnimationFrame(d.frame);
    const button=$('#blockPlay');
    button.innerHTML=icon(run?'pause':'play');
    mkLabel(button,run?tr('暂停旋转','Pause turns'):tr('播放旋转','Play turns'));
    d.running=run;showBlocks(t);
    if(!run)return;
    let prev=0,clock=d.progress===1?6.08:1+5*Math.acos(1-2*d.progress)/Math.PI;
    function tick(now){
      if(!canvas.isConnected||!dlg.open||!d.running||document.hidden){if(canvas.isConnected&&dlg.open)playBlocks(t,false);return}
      const delta=prev?Math.min(.1,(now-prev)/1000):0;
      if(delta>=1/36||!prev){
        clock=(clock+delta)%10.4;prev=now;
        d.progress=clock<1?0:clock<6?(1-Math.cos((clock-1)*Math.PI/5))/2:clock<9?1:(1+Math.cos((clock-9)*Math.PI/1.4))/2;
        showBlocks(t)
      }
      d.frame=requestAnimationFrame(tick)
    }
    d.frame=requestAnimationFrame(tick)
  }
  function volumeProduct(t){
    const h=2*d.dim,ps=t.primes.join(' × ');
    return '<div class="blockScene"><canvas width="1240" id="blockPlot" role="img"></canvas>'+
      '<div class="controls-line"><button class="mini" id="blockPlay"></button><input type="range" min="0" max="1000" step="1" id="blockTime" aria-label="'+tr('各平面的旋转进度','Progress in every plane')+'"><button class="details" data-product-choice="end">'+tr('一圈后','One lap')+'</button></div>'+
      '<div id="blockValue"></div></div>'+
      '<p>'+tr('把 '+d.dim+' 张平面想成彼此独立的坐标方向。每张平面有两个方向，合起来是 '+h+' 维。绕完一圈，'+h+' 维体积放大 '+ps+' = '+t.n+' 倍。换一条曲线，有些转角会变，体积倍数保持不变。','Imagine '+d.dim+' independent coordinate planes, each with two directions. Together they have '+h+' dimensions. After one lap the volume factor is '+ps+' = '+t.n+'. Switch curves. Some angles change, while the volume factor stays fixed.')+'</p>'+
      '<section class="lesson"><h3>'+tr('为什么是乘法？','Why multiply?')+'</h3><p>'+
      tr('在每张平面里，边长放大 √p 倍，再转过由该曲线决定的角度。把这些矩阵沿对角线排成一个大矩阵，行列式就是各块行列式之积。这个实矩阵用来展示几何，素数 p 处的两根来自 T² − aₚT + p。图中间的角度和面积是动画插值。','In each plane the map scales lengths by √p and turns through the curve’s angle. Place the matrices on the diagonal of one larger matrix. Its determinant is the product of the block determinants. Each real block models the roots of T² − aₚT + p. Intermediate angles and areas interpolate the animation.')+
      '</p></section><section class="lesson"><h3>'+tr('同一个 n，三种问题','Three questions about one n')+'</h3><p>'+
      tr('体积倍数只留下 n。切到「点数」，可以把每个素数处的点配对，也可以把各处的迹相乘。迹的乘积给出 aₙ。上面这个分块矩阵本身的迹是各块迹的和。','The volume factor retains only n. Switch to Points to combine local points and multiply local traces. The product of traces gives aₙ. The trace of this block matrix itself is the sum of the traces.')+'</p></section>'+
      '<section class="lesson"><h3>'+tr('如果同一素数出现两次？','What if a prime repeats?')+'</h3><p>'+
      tr('例如 425 = 5² × 17。在 5 的平面转两圈，在 17 的平面转一圈。体积倍数为 5² × 17，闭轨模型的总时长为 2 log 5 + log 17 = log 425。一般地，在每个好素数 p 的平面走 e 次，就为行列式贡献 pᵉ。这个分块图是把各处信息并列起来的一种选择。','Take 425 = 5² × 17. Go twice around the plane for 5 and once around the plane for 17. The volume factor is 5² × 17 and the sum of the model orbit lengths is 2 log 5 + log 17 = log 425. More generally, e turns at a good prime p contribute pᵉ to the determinant. This block construction is one way to assemble the local data.')+'</p></section>'
  }
  function anchor(kind){
    if(kind==='volume')return d?.wide?['one']:[];
    if(kind!=='product'||!d)return [];
    const parts=[];
    if(d.key!=='quanta')parts.push('k'+Models.curves[d.key].letter);
    if(d.dim!==2)parts.push('f'+d.dim);
    if(d.countView){
      parts.push('points');
      const baseline=init(d.key).pos;
      if(d.pos.some((n,i)=>i<d.dim&&n!==baseline[i]))parts.push('q'+d.pos.slice(0,d.dim).join('-'))
    }
    return parts
  }
  function restore(a){
    let key=a.includes('kA')?'book':a.includes('kB')?'eleven':'quanta';
    d=init(key,a.includes('f4')?4:a.includes('f3')?3:2);
    d.countView=a.includes('points');d.wide=a.includes('one');
    const values=a.find(k=>/^q\d{1,2}(-\d{1,2}){1,3}$/.test(k));
    if(values)values.slice(1).split('-').forEach((v,i)=>{if(i<d.dim&&+v<Models.count(key,factors[i]).N)d.pos[i]=+v})
  }


  function renderProduct(){
    const {key,dim,pos}=d,t=product(key,dim,pos);
    $('#drawer-tag').textContent=d.countView?'Chinese remainder theorem':'Block determinants';
    const title=tr('选择曲线','Choose a curve'),howMany=tr('选择素数个数','Number of primes');
    const group=(label,inner)=>'<div role="group" aria-label="'+label+'" class="switch">'+inner+'</div>';
    const choices=group(title,Object.entries(Models.curves).map(([k,o])=>sel('product',k,o.letter,k===key)).join(''))+
      group(howMany,[2,3,4].map(v=>sel('product',v,v+tr(' 个素数',' primes'),v===dim)).join(''));
    const note=dim===2?tr('每行选一个模 17 的点，每列选一个模 31 的点。交点标记这一对。','Each row picks a point at 17 and each column one at 31. The dot marks this pair.'):
      dim===3?tr('每个模 5 的点对应一层。上下对齐的点共享模 17 和模 31 的读数。','One layer per point at 5. Vertically aligned dots share their choices at 17 and 31.'):
      tr('每个模 7 的点对应一张三维切片。拖动 7 的滑杆查看 '+t.sizes[3]+' 张切片，每张有 '+mul(t.sizes.slice(0,3))+' 个点。','The fourth slider selects one of '+t.sizes[3]+' slices at 7. Each contains '+mul(t.sizes.slice(0,3))+' dots in three dimensions.');
    const sliders=t.primes.map((p,i)=>'<label class="localPoint" style="--prime:'+paint[i]+'"><b>p = '+p+'</b><input aria-label="'+tr('模 '+p+' 的点','Point modulo '+p)+'" id="spot'+i+'" type="range" data-place="'+i+'" min="0" max="'+(t.sizes[i]-1)+'" step="1" value="'+pos[i]+'"><output id="mark'+i+'" for="spot'+i+'"></output></label>').join('');
    const val=(label,factors,total)=>'<div><span>'+label+'</span><strong>'+factors.join(' × ')+' = '+fmt(total)+'</strong></div>';
    const tabs=group(tr('组合方式','Product view'),sel('product','blocks',tr('体积','Volume'),!d.countView)+sel('product','points',tr('点数','Points'),d.countView));
    const curve=Models.curves[key];
    $('#tupleLab').innerHTML='<div class="productChoice">'+choices+'</div><div class="productContext">'+tabs+'<div class="productEq">'+curve.letter+'　'+curve.eq+'</div></div>'+
      '<div class="tupleStats">'+val(tr('模数','Modulus'),t.primes,t.n)+val(tr('点数','Points'),t.sizes,t.N)+val(tr('Hecke 系数','Hecke'),t.traces.map(a=>a<0?'('+fmt(a)+')':fmt(a)),t.a)+'</div>'+
      (!d.countView?volumeProduct(t):'<canvas width="1240" height="632" id="tuplePlot" role="img"></canvas><p>'+note+'</p><div class="tupleSliders">'+sliders+'</div>'+
      '<div class="tupleResult" role="status"><b id="glued"></b><p id="gluedNote"></p></div>'+
      '<section class="lesson"><h3>'+tr('为什么点数可以相乘？','Why do the counts multiply?')+'</h3><p>'+
      tr('中国剩余定理把模 '+t.n+' 的计算拆成 '+dim+' 个独立部分。对这条曲线，每个素数下各选一个点，恰好拼出一个模 '+t.n+' 的点。点阵的方向只用来排列选择。把滑杆推到最右端，还能选无穷远点。','The Chinese remainder theorem splits arithmetic modulo '+t.n+' into '+dim+' independent parts. One point at each prime determines exactly one point modulo '+t.n+'. Grid directions index the choices. Move a slider to its right end to select infinity.')+
      '</p></section><section class="lesson"><h3>'+tr('两种乘法，两个答案','Two different products')+'</h3><p>'+
      tr('每个好素数处都有 aₚ = p + 1 − Nₚ。对于这些互异素数的乘积 n，射影点数 Nₙ 相乘，对应新形式的 Hecke 系数 aₙ 也相乘。这里 n + 1 − Nₙ = '+fmt(t.n+1-t.N)+'，而 aₙ = '+fmt(t.a)+'。只留乘积会忘掉各个因子，尤其当一个迹为 0 时。','At a good prime, aₚ = p + 1 − Nₚ. For a product n of these distinct primes, the projective point counts multiply. So do the newform’s Hecke coefficients. Here n + 1 − Nₙ = '+fmt(t.n+1-t.N)+' whereas aₙ = '+fmt(t.a)+'. A product can hide its factors, especially when one trace vanishes.')+
      '</p></section><section class="lesson"><h3>'+tr('为什么要求素数互不相同？','Why distinct primes?')+'</h3><p>'+
      tr('模 p² 时，不能把两个模 p 的点任意配对。模 p² 的环与有 p² 个元素的有限域也不同。这里的拼接只在互素的因子之间进行。','Two copies of p do not give independent choices modulo p². The ring of integers modulo p² also differs from the field with p² elements. Here we combine only coprime factors.')+' '+
      cite('https://stacks.math.columbia.edu/tag/00DT',tr('中国剩余定理 ↗','Chinese remainder theorem ↗'))+' · '+cite('https://math.mit.edu/classes/18.783/2025/LectureNotes24.pdf',tr('椭圆曲线与新形式 ↗','Curves and newforms ↗'))+'</p></section>');
    if(!d.countView){
      playBlocks(t,d.running&&!motion.matches);
      $('#blockPlay').onclick=()=>playBlocks(t,!d.running);
      $('#tupleLab').oninput=e=>{if(e.target.id==='blockTime'){d.progress=+e.target.value/1000;playBlocks(t,false)}};
      return
    }
    renderTuple();
    $('#tupleLab').oninput=e=>{if(e.target.dataset.place===undefined)return;d.pos[+e.target.dataset.place]=+e.target.value;renderTuple();url()}
  }
  function volumeDiagram(wide){
    const mult=wide?[16,1,1,1]:[2,2,2,2],m=mult[0]*mult[1],n=mult[2]*mult[3];
    function square(h,x,color){
      const w=167,y=40;
      let svg='<g><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" fill="#f4f8ff" stroke="#afc3e2" stroke-width="2"/>';
      const a=mult[h],b=mult[h+1];
      for(let j=1;j<a;j++)svg+='<path d="M'+(x+j*w/a)+' '+y+'v'+w+'" stroke="#cbd9ec"/>';
      for(let j=1;j<b;j++)svg+='<path d="M'+x+' '+(y+j*w/b)+'h'+w+'" stroke="#cbd9ec"/>';
      for(let j=0;j<a;j++)for(let k=0;k<b;k++)svg+='<circle cx="'+(x+(j+.5)*w/a)+'" cy="'+(y+(k+.5)*w/b)+'" r="'+(a===16?4:7)+'" fill="'+color+'"/>';
      return svg+'<text x="'+(x+w/2)+'" y="24">'+(h?'(x₃, x₄)':'(x₁, x₂)')+'</text><text x="'+(x+w/2)+'" y="237" fill="'+color+'">'+(a*b)+'</text></g>'
    }
    const title=tr('前两个方向有 '+m+' 种选择，后两个方向有 '+n+' 种。','The first two coordinates give '+m+' choices and the last two give '+n+'.');
    return '<svg class="volumeSquares" role="img" aria-label="'+title+'" viewBox="0 0 460 248" text-anchor="middle" fill="#183054">'+square(0,27,paint[0])+square(2,266,paint[2])+'<text x="230" y="130">×</text></svg>'+
      '<p>'+title+' '+tr('共有 ','Together, ')+m+' × '+n+' = 16'+tr(' 个原像。',' preimages.')+'</p>'
  }
  function renderVolume(wide){
    $('#volumeLab').innerHTML='<div class="quickChoice">'+sel('volume','even','2 × 2 × 2 × 2',!wide)+sel('volume','one','16 × 1 × 1 × 1',wide)+'</div>'+
      volumeDiagram(wide)+
      '<section class="lesson"><h3>'+tr('这两幅方图怎样表示四维？','How can two squares describe four dimensions?')+'</h3><p>'+
      tr('四维环面的每个坐标都按 1 取余。左图画前两个坐标，右图画后两个。每边各选一个点，合起来才是一个四维点。我们要找所有会被送到 (½, ½, ½, ½) 的点。','Take four coordinates modulo 1. Choose one point from each square to specify a point on a four-dimensional torus. We want all points mapping to (½, ½, ½, ½).')+
      '</p></section><section class="lesson"><h3>'+tr('同一个数丢掉了什么？','What did 16 forget?')+'</h3><p>'+
      tr('将坐标乘 m 再取小数部分。要得到 ½，原坐标可以是 (j + ½)/m，其中 j 从 0 到 m − 1。四个方向都乘 2，或只把第一个方向乘 16，局部四维体积都放大 16 倍，原像也都有 16 个。只知道行列式就分不清这些方向。','Multiply a coordinate by m and take its fractional part. To get ½, start at (j + ½)/m for any j from 0 to m − 1. Doubling every coordinate or multiplying only the first by 16 gives the same local volume factor and 16 preimages. The determinant forgets how the stretching was distributed.')+'</p></section>'
  }
  function open(el,kind){
    const vol=kind==='volume';
    el.innerHTML='<div id="'+(vol?'volumeLab':'tupleLab')+'"></div><div class="foottools"><button data-panel="'+(vol?'product':'volume')+'">'+(vol?tr('看素数组合','Combine primes'):tr('四维的 16','16 in four dimensions'))+'</button><button data-record="first">'+tr('从影子重建','Recover a curve')+'</button><button data-panel="inverse">'+tr('定量逆问题','Inverse problem')+'</button></div>';
    if(!d)d=init();
    if(vol)renderVolume(d.wide);
    else{d.running=!motion.matches&&!d.countView;renderProduct()}
  }
  function choose(btn){
    const choice=btn.dataset.productChoice;
    if(choice){
      cancelAnimationFrame(d.frame);d.running=false;d.progress=1;
      if(choice==='points'||choice==='blocks'){
        d.countView=choice==='points';d.running=!d.countView&&!motion.matches
      }else if(Object.hasOwn(Models.curves,choice)){
        const {dim,countView,wide}=d;d={...init(choice,dim),countView,wide}
      }else if(choice==='end'){playBlocks(product(d.key,d.dim,d.pos),false);return}
      else d.dim=+choice;
      renderProduct();url();
      $('#tupleLab [data-product-choice="'+choice+'"]').focus({preventScroll:true})
    }else{
      const wide=btn.dataset.volumeChoice==='one';
      d.wide=wide;renderVolume(wide);url();$('#volumeLab [aria-pressed=true]').focus({preventScroll:true})
    }
  }
  return {open,choose,product,join,points,anchor,restore,blocks}
})();
