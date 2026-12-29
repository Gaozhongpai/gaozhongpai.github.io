(() => {
  'use strict';
  const figure = document.querySelector('#hero-surface');
  const canvas = figure.querySelector('canvas');
  const ctx = canvas.getContext('2d', {alpha:false});
  if (!ctx || typeof heroMotion!=='function' || typeof ResizeObserver!=='function') return;
  const motion = figure.querySelector('#surface-motion');
  const view = figure.querySelector('#surface-view');
  const key = figure.querySelector('.model-key');
  const {sin,cos,PI} = Math;
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));

  // w = x + it = s − 1/2. The mesh uses a windowed real component.
  // Mark the roots of P itself, not every point where Re P vanishes.
  const cols=88, rows=72, stride=cols+1;
  const mesh=[];
  for (let j=0;j<=rows;j++) {
    const t=2.4*(2*j/rows-1);
    for (let i=0;i<=cols;i++) {
      const x=1.9*(2*i/cols-1);
      const re=x*(x**4 + 5*x*x + 4 - 10*x*x*t*t - 15*t*t + 5*t**4);
      const h=re*Math.exp(-1.8*x*x-.48*t*t);
      mesh.push({x:x*138, y:t*78, z:h*83, u:0, v:0});
    }
  }

  let phase=0, yaw=0, elevation=.49;
  let width=0, height=0;
  let gradient;
  const red='#d84b1e';
  function line(x,y,u,v,color,weight) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.strokeStyle=color;
    ctx.lineWidth=weight;
    ctx.stroke();
  }
  function paint(flat) {
    if (!width) return;
    const a=yaw*(1-flat), b=elevation+(PI/2-elevation)*flat;
    const ca=cos(a), sa=sin(a), sb=sin(b), cb=cos(b);
    let bound=1;
    for (const p of mesh) {
      p.u=p.x*ca-p.y*sa;
      p.v=-(p.x*sa+p.y*ca)*sb-p.z*cb;
      bound=Math.max(bound,Math.abs(p.u)/272,Math.abs(p.v)/196);
    }
    const k=1/bound;
    ctx.setTransform(width/560,0,0,height/420,width/2,height/2);
    ctx.fillStyle='#fafaf7';
    ctx.fillRect(-280,-210,560,420);

    // Reference grid, then two families of curves in the same projection.
    ctx.globalAlpha=.13+.2*flat;
    for (let i=-3;i<=3;i++) {
      if (Math.abs(i)<3) line(-248,i*78,248,i*78,'#8199ca',.65);
      line(i*69,-190,i*69,190,'#8199ca',.65);
    }
    ctx.globalAlpha=1;
    ctx.save();
    ctx.scale(k,k);
    const path=(from,step,count,alpha,weight)=>{
      ctx.beginPath();
      for(let n=0;n<=count;n++) {
        const p=mesh[from+n*step];
        ctx.lineTo(p.u,p.v);
      }
      ctx.lineWidth=weight;
      ctx.globalAlpha=alpha*(1-flat);
      ctx.stroke();
    };
    ctx.strokeStyle=gradient;
    for (let i=0;i<=cols;i++) {
      const fade=1-Math.abs(2*i/cols-1)**2;
      path(i,stride,rows,.045+.27*fade,i%8===0?.98:.58);
    }
    for (let j=0;j<=rows;j++) {
      const fade=1-Math.abs(2*j/rows-1)**2;
      path(j*stride,1,cols,.04+.54*fade,j%6===0?1.15:.72);
    }
    ctx.restore();

    const dx=-sa, dy=-ca*sb, length=Math.hypot(dx,dy);
    const extent=Math.min(202/Math.abs(dy),267/Math.abs(dx),270/length);
    ctx.globalAlpha=1;
    line(-dx*extent,-dy*extent,dx*extent,dy*extent,'#fafaf7',3.4);
    line(-dx*extent,-dy*extent,dx*extent,dy*extent,red,1.45);
    const labels=['½ − 2i','½ − i','½','½ + i','½ + 2i'];
    if (flat>.5) {
      ctx.globalAlpha=(flat-.5)*2;
      line(-254,0,254,0,'#627aaa',1);
      line(-69,-98,-69,190,'#627aaa',1);
      for(const x of [-69,69]) line(x,-4,x,4,'#627aaa',1);
      ctx.fillStyle='#425984';
      ctx.textAlign='right';
      ctx.font='italic 21px Source, Georgia, serif';
      ctx.fillText('Re(s)',258,-12);
      ctx.fillText('Im(s)',-78,-75);
      ctx.textAlign='center';
      ctx.font='20px Source, Georgia, serif';
      ctx.fillText('0',-83,23);
      ctx.fillText('1',69,23);
    }
    for(let t=-2;t<=2;t++) {
      const u=dx*t*78*k,v=dy*t*78*k;
      ctx.globalAlpha=1;
      ctx.beginPath();
      ctx.arc(u,v,4.2+flat,0,2*PI);
      ctx.fillStyle=red;
      ctx.fill();
      ctx.strokeStyle='#fafaf7';
      ctx.lineWidth=1.45;
      ctx.stroke();
      if(flat>.5) {
        ctx.globalAlpha=(flat-.5)*2;
        ctx.fillStyle='#b43c17';
        ctx.font='21px Source, Georgia, serif';
        ctx.textAlign='left';
        ctx.fillText(labels[t+2],u+15,v+(t===0?-10:7));
      }
    }
    ctx.globalAlpha=1;
    key.style.opacity=String(Math.max(0,flat*3-2));
  }

  const animation=heroMotion({
    stage:canvas, motion, project:view, paint,
    spin(dt) {
      phase+=dt*.46;
      const ease=1-Math.exp(-dt*3.5);
      yaw+=(.26*sin(phase)-yaw)*ease;
      elevation+=(.49+.105*sin(phase*2)-elevation)*ease;
    },
    rotate(x,y) {
      yaw=clamp(yaw+3*x,-1.45,1.45);
      elevation=clamp(elevation+2*y,.15,1.5);
    },
    reset() { phase=0; yaw=0; elevation=.49; },
    describe(plane) {
      view.querySelector('span').textContent=plane?'3D surface':'View zeros';
      return plane ? 'Complex plane. The model zeros are ½, ½ ± i and ½ ± 2i.' :
        'Illustrative polynomial surface. Five model zeros lie on the red critical line.';
    }
  });
  function resize(){
    if (!canvas.clientWidth) return;
    const dpr=Math.min(2,Math.max(1.5,devicePixelRatio));
    width=canvas.width=Math.round(canvas.clientWidth*dpr);
    height=canvas.height=Math.round(canvas.clientHeight*dpr);
    ctx.setTransform(width/560,0,0,height/420,width/2,height/2);
    // Keep the blue core and soften the violet crests into the paper.
    gradient=ctx.createRadialGradient(0,0,38,0,0,283);
    gradient.addColorStop(0,'#144ed5');
    gradient.addColorStop(.38,'#2848d2');
    gradient.addColorStop(.64,'rgba(84,53,203,.94)');
    gradient.addColorStop(.85,'rgba(96,64,207,.53)');
    gradient.addColorStop(1,'rgba(96,64,207,0)');
    animation.redraw();
    canvas.classList.add('painted');
  }
  new ResizeObserver(resize).observe(canvas);
  canvas.hidden=false;
  resize();
  figure.querySelector('img').setAttribute('aria-hidden','true');
  figure.querySelector('.surface-actions').hidden=false;
  figure.querySelector('.surface-fallback').hidden=true;
})();
