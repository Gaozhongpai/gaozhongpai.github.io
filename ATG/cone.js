function coneAnimation(vectors, drawCircle, descriptions, onSelect) {
  const stage=document.querySelector('#hero-geometry');
  const motion=document.querySelector('#cone-motion');
  const project=document.querySelector('#hero-project');
  const {sin,cos,PI,hypot}=Math;
  const tau=2*PI;
  const blue='#214bbf', red='#d84b1e', ink='#182d58';
  const mesh=document.createElementNS(stage.namespaceURI,'g');
  const disk=document.createElementNS(stage.namespaceURI,'g');
  disk.innerHTML=drawCircle();
  const directions=disk.querySelector('.directions');
  const wash=stage.id+'-wash';
  mesh.innerHTML='<defs><linearGradient id="'+wash+'" x1="0" y1="1" x2="1" y2=".2"><stop stop-color="#1647c7" stop-opacity=".36"/><stop offset=".8" stop-color="#5389ff" stop-opacity=".04"/></linearGradient></defs>';
  // Fade only the mesh into the circle grid. Keep one pair of moving marks throughout.
  let layer=mesh;
  function element(tag,attrs) {
    const el=document.createElementNS(stage.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    layer.append(el);
    return el;
  }
  function path(stroke,width,extra={}) {
    return element('path',{fill:'none',stroke,'stroke-width':width,...extra});
  }
  function label(value,color=ink) {
    const el=element('text',{fill:color,'text-anchor':'middle','font-family':'Source, Georgia, serif',
      'font-style':'italic','font-size':21,stroke:'#fafaf7','stroke-width':5,'paint-order':'stroke'});
    el.textContent=value;
    return el;
  }
  const wire=element('g',{});
  layer=wire;
  const shade=path('none',0,{fill:'url(#'+wash+')'});
  const axes=path('#627aa4',1,{'stroke-dasharray':'5 5'});
  const rings=Array.from({length:35},(_,j)=>element('ellipse',{
    fill:'none',stroke:blue,'stroke-width':j===34?1.7:j%6===5?1.05:.74
  }));
  const back=path(blue,.78), front=path(blue,1.05), edges=path(blue,1.4);
  const marks=path(blue,3.6,{'stroke-linecap':'round'});
  const rimMarks=path(blue,5,{'stroke-linecap':'round'});
  layer=mesh;
  const chord=path(red,1.3,{'stroke-dasharray':'6 5'});
  const rays=path(red,1.9);
  const dot=(r,fill)=>element('circle',{r,fill,stroke:'#fafaf7','stroke-width':1.7});
  const apex=dot(4.7,ink), center=dot(3.4,blue);
  const dots=[dot(5.7,red),dot(5.7,red)];
  const names=[label('q(x)',red),label('q(y)',red)];
  const originLabel=label('O'), formula=label('');
  formula.innerHTML=[0,1,2].map((n,i)=>(['',' = ',' + '][i])+'q<tspan font-size="14" dy="5">'+n+'</tspan><tspan dy="-5">²</tspan>').join('');
  const base=Math.acos(123/190);
  let yaw=0, tilt=base, phase=0;

  const pt=([x,y])=>x.toFixed(2)+','+y.toFixed(2);
  const segment=(a,b)=>'M'+pt(a)+'L'+pt(b);
  function place(el,[x,y]) {
    el.setAttribute('cx',x);
    el.setAttribute('cy',y);
  }
  function paint(f) {
    if (f===1) {
      if (stage.lastChild!==disk) {
        stage.replaceChildren(disk);
        directions.removeAttribute('display');
        disk.setAttribute('opacity',1);
      }
      return;
    }
    if (stage.lastChild!==mesh) {
      directions.setAttribute('display','none');
      stage.replaceChildren(mesh);
    }
    // Rotate the cone around q₀, then look down its axis as q/q₀ approaches the unit section.
    const angle=-.15*PI-.35*PI*f;
    const ca=cos(angle), sa=sin(angle);
    const roll=Math.atan2(sin(yaw),cos(yaw))*(1-f);
    const inc=tilt*(1-f);
    let radius=190-16*f, side=radius*cos(inc), axis=310*sin(inc)/sin(base);
    const rx=hypot(radius*sa,side*ca), ry=hypot(radius*ca,side*sa);
    const left=Math.min(0,axis*ca-rx), right=axis*ca+rx;
    const top=axis*sa-ry, bottom=Math.max(0,axis*sa+ry);
    const scale=Math.min(1,474/(right-left),374/(bottom-top));
    const ox=280-scale*(left+right)/2, oy=224-scale*(top+bottom)/2;
    axis*=scale;
    side*=scale;
    radius*=scale;
    const point=(h,x=0,y=0)=>[ox+(axis*h+side*y)*ca-radius*x*sa,
                               oy+(axis*h+side*y)*sa+radius*x*ca];
    const rim=u=>point(1,cos(u),sin(u));
    const start=[ox,oy], end=point(1);
    const fade=Math.min(1,(1-f)*10);
    wire.setAttribute('opacity',fade);
    center.setAttribute('opacity',fade);
    if (fade<1 && !disk.parentNode) stage.prepend(disk);
    if (fade===1 && disk.parentNode) disk.remove();
    disk.setAttribute('opacity',1-fade);
    const deg=angle*180/PI;
    if (side<axis) {
      const tangent=Math.asin(side/axis);
      const a=rim(-tangent), b=rim(PI+tangent);
      shade.setAttribute('d',segment(start,a)+'A'+side+' '+radius+' '+deg+' 1 0 '+pt(b)+'Z');
      edges.setAttribute('d',segment(a,start)+'L'+pt(b));
    } else {
      edges.setAttribute('d','');
      shade.setAttribute('d','M'+pt(rim(0))+'A'+side+' '+radius+' '+deg+' 1 0 '+pt(rim(PI))+
        'A'+side+' '+radius+' '+deg+' 1 0 '+pt(rim(0))+'Z');
    }
    const c=cos(roll), s=sin(roll);
    axes.setAttribute('d',segment(point(-.08),point(1.12))+
      segment(point(1,-c,-s),point(1,c,s))+segment(point(1,s,-c),point(1,-s,c)));
    rings.forEach((el,j)=>{
      // Every positive section of height h travels along its rays to height 1.
      const t=f+(1-f)*Math.min(1,(j+1)/34);
      const p=point(t);
      place(el,p);
      el.setAttribute('rx',side*t);
      el.setAttribute('ry',radius*t);
      el.setAttribute('transform','rotate('+deg+' '+pt(p)+')');
      el.setAttribute('opacity',j===34?1:.56*(1-f));
    });
    let near='', far='', inner='', outer='';
    for (let i=0;i<80;i++) {
      const u=roll+tau*i/80;
      const p=rim(u);
      if (sin(u)*axis < -side) near+=segment(start,p);
      else far+=segment(start,p);
      if (i%5===0) {
        outer+='M'+pt(p)+'h.01';
        for (let j=1;j<4;j++) {
          const t=f+(1-f)*j/4;
          inner+='M'+pt(point(t,t*cos(u),t*sin(u)))+'h.01';
        }
      }
    }
    back.setAttribute('d',far);
    back.setAttribute('opacity',.46-.31*f);
    front.setAttribute('d',near);
    front.setAttribute('opacity',.76-.5*f);
    marks.setAttribute('d',inner);
    marks.setAttribute('opacity',1-f);
    rimMarks.setAttribute('d',outer);
    const tips=vectors.map(([h,x,y])=>{
      const t=(1-f)/125+f/h;
      return point(t*h,t*(x*c-y*s),t*(x*s+y*c));
    });
    chord.setAttribute('d',segment(...tips));
    rays.setAttribute('d',segment(tips[0],start)+'L'+pt(tips[1]));
    place(center,end);
    place(apex,start);
    originLabel.setAttribute('x',ox-13);
    originLabel.setAttribute('y',oy+23);
    originLabel.setAttribute('opacity',1-f);
    tips.forEach(([x,y],i)=>{
      place(dots[i],[x,y]);
      const d=hypot(x-end[0],y-end[1]);
      names[i].setAttribute('x',x+28*(x-end[0])/d);
      names[i].setAttribute('y',y+23*(y-end[1])/d+6);
      names[i].setAttribute('opacity',Math.min(1,4*(1-f)));
    });
    formula.setAttribute('x',118);
    formula.setAttribute('y',52);
    formula.setAttribute('opacity',Math.max(0,1-4*f));
  }
  return heroMotion({
    stage,motion,project,onSelect,paint,
    spin(dt) {
      phase+=dt*tau/7.5;
      yaw+=dt*tau/7.5;
      tilt+=(base+.105*sin(phase)-tilt)*(1-Math.exp(-dt*3));
    },
    rotate(x,y) {
      yaw+=x*tau;
      tilt=Math.max(.55,Math.min(1.25,tilt+y*1.6));
    },
    reset() { yaw=phase=0; tilt=base; },
    describe(flat) {
      document.querySelector('#hero-viewname').textContent=flat?'The unit circle':'The quadratic cone';
      project.querySelector('span').textContent=flat?'Back to cone':'Project to circle';
      return descriptions[Number(flat)];
    }
  });
}
