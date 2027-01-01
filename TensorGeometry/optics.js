(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const surface=$('#light-trace'), ctx=surface?.getContext('2d');
  if(!ctx) return;
  const stage=$('.optics'), poster=$('.hero-art'), controls=$('.light-control');
  const play=$('#trace-play'), answer=$('#light-answer');
  // The home illustration follows the three pairs of predictions in the lab.
  // The camera exercise keeps the original four light scenes and its own code.
  const digits=Boolean(document.getElementById('digits'));
  const count=digits?3:4;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  // Glass coordinates. Curves follow the filament bundles in the poster.
  const W=1706,H=922, period=2860;
  // Keep the light in motion at its original speed. Hold the completed
  // picture just before the fade, only during automatic playback.
  const holdAt=period*.92, holdMs=1250;
  function sceneTime() {
    if(manual || elapsed<=holdAt) return elapsed;
    return Math.max(holdAt,elapsed-holdMs);
  }
  const amber=[251,160,35], cyan=[23,217,239], dark=[21,53,77], white=[255,255,249];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const fade=(x,l,r)=>{const t=clamp((x-l)/(r-l));return t*t*(3-2*t);};
  const rgba=(c,a=1)=>'rgba('+c.join(',')+','+clamp(a)+')';
  let model=null, scene=0, running=false, elapsed=0;
  let tick=0,previous=0,ready=false,visible=false,done=false,started=false,manual=false;
  const inputs=[], traces=new Map();
  function path(d) {
    // Sample once by arc length. A pulse travels smoothly across joins.
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d',d);
    const l=p.getTotalLength();
    return Array.from({length:221},(_,j)=>{const q=p.getPointAtLength(l*j/220);return [q.x,q.y];});
  }
  function routes(one) {
    if(traces.has(one)) return traces.get(one);
    const a=one?'788,466':'780,407', b=one?'788,466':'800,526';
    const wires=[
      path('M164 305 C278 291 342 384 462 411 S665 413 '+a),
      path('M162 565 C265 631 351 522 462 494 S678 500 '+b),
      path('M'+a+' C943 437 943 389 1021 389 S1234 310 1364 279'),
      path('M'+b+' C888 484 1020 578 1145 589 S1318 601 1390 649'),
      path('M'+b+' C888 484 1020 578 1145 589 S1400 479 1507 648')
    ];
    traces.set(one,wires);return wires;
  }
  function ball(x,y,r,c,a=1) {
    if(a<=0 || r<=0)return;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=rgba(c,a);ctx.fill();
  }
  function glow(x,y,r,c,a) {
    if(a<=0 || r<=0)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,rgba(white,a));
    g.addColorStop(.17,rgba(c,.9*a));g.addColorStop(.48,rgba(c,.31*a));g.addColorStop(1,rgba(c,0));
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function streak(points,u,color,lit=1) {
    if(u<=0 || u>=1.27) return;
    const head=Math.min(220,Math.round(220*u));
    const light=clamp((1.27-u)/.27)*lit;
    ctx.lineCap='round';
    for(const [length,thickness,c,alpha] of [[68,26,color,.43],[47,11,color,.96],[31,5,white,.98]]){
      const from=Math.max(0,Math.round(220*u-length));
      if (from>=head)continue;
      const g=ctx.createLinearGradient(...points[from],...points[head]);
      g.addColorStop(0,rgba(c,0));g.addColorStop(1,rgba(c,alpha*light));
      ctx.beginPath();ctx.moveTo(...points[from]);
      for(let j=from+1;j<=head;j++)ctx.lineTo(...points[j]);
      ctx.lineWidth=thickness;ctx.strokeStyle=g;ctx.stroke();
    }
    if(u<1.03){
      const [x,y]=points[head];glow(x,y,62,color,.92*light);
      ball(x,y,10.2,white,light);
      for(let j=1;j<5;j++){
        const p=head-j*7;
        if(p>=0)ball(points[p][0],points[p][1]+Math.sin(j*12+u*20)*8,5-j*.7,white,light*(1-j/6));
      }
    }
  }
  function source(x,y,lit,color,t) {
    const p=Math.sin(Math.PI*clamp(t/.27));
    if(lit) {
      glow(x,y,75+p*61,color,.68+.29*p);
      ball(x,y,11+p*9,white,.85);
    } else {
      const g=ctx.createRadialGradient(x-14,y-17,3,x,y,49);
      g.addColorStop(0,'#537482');g.addColorStop(.75,'#132e45');g.addColorStop(1,'#445769');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,48,0,Math.PI*2);ctx.fill();
      ball(x-13,y-17,7,white,.55);
    }
  }
  function token(x,y,code,color,t) {
    const amount=fade(t,.295,.375)*(1-fade(t,.595,.72));
    if(amount<=0) return;
    ctx.save();ctx.globalAlpha=amount;
    glow(x,y,132,color,.92);
    const r=43+5*Math.sin(Math.PI*fade(t,.34,.56));
    ball(x,y,r,white);ball(x,y,r-4,dark,.98);
    ctx.font='650 52px Details, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#fff';ctx.fillText(String(code),x,y+2);ctx.restore();
  }
  // Seven rows of bitmap ink on the original glass mosaic.
  const glyphs={
    7:['00000000','01111110','00000110','00001100','00011000','00110000','00110000','00000000'],
    2:['00000000','00111100','01100110','00000110','00011100','00110000','01111110','00000000']
  };
  function picture(pixel,t) {
    const tint=pixel===1?[255,197,94]:pixel===0?[34,60,78]:pixel===.5?[179,193,200]:[123,146,162];
    // Preserve the perspective and the thin glass seams across the 8x8 face.
    const point=(x,y)=>[1368+28.35*x-.24*y,182-6.5*x+28.65*y];
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
      const age=t-.68-.014*i-.003*Math.abs(j-3.5);
      if(age<=0) continue;
      const k=fade(age,0,.065);
      ctx.beginPath();ctx.moveTo(...point(i+.04,j+.04));
      ctx.lineTo(...point(i+.96,j+.04));ctx.lineTo(...point(i+.96,j+.96));
      ctx.lineTo(...point(i+.04,j+.96));ctx.closePath();
      const tile=digits?(glyphs[pixel][j][i]==='0'?[21,74,95]:[255,240,183]):tint;
      ctx.fillStyle=rgba(tile,.93*k);ctx.fill();
      ctx.fillStyle=rgba(white,.66*Math.sin(Math.PI*k));ctx.fill();
    }
    const u=fade(t,.7,.85);
    if(pixel===1)glow(1480,277,193,amber,.44*u);
  }
  function lens(x,y,color,value,t) {
    const k=fade(t,.77,.86);
    ball(x,y,36,dark,.75*(1-k*value));
    glow(x,y,102,color,k*value);
    ball(x,y,27,color,k*value*.76);ball(x-5,y-7,11,white,.79*k*value);
  }
  // Project the moving cross-section of the optical cube using its eight
  // glass corners. Each boundary briefly picks up a reflection as it passes.
  const near=[[463,223],[1026,266],[1024,793],[463,706]];
  const far=[[653,58],[1164,101],[1156,578],[648,538]];
  function pane(t,one,q) {
    const u=(t-.235)/.444;
    if(u<=0||u>=1)return;
    const f=clamp((u-.05)/.9), strength=Math.sin(Math.PI*u)**1.4;
    const mix=(a,b,c)=>[a[0]+(b[0]-a[0])*c,a[1]+(b[1]-a[1])*c];
    const A=mix(near[0],near[1],f),B=mix(far[0],far[1],f);
    const C=mix(far[3],far[2],f),D=mix(near[3],near[2],f);
    const tint=one?(q.image?amber:cyan):white;
    ctx.save();ctx.globalCompositeOperation='screen';
    const sheet=ctx.createLinearGradient(...A,...D);
    sheet.addColorStop(0,rgba(amber,.16*strength));
    sheet.addColorStop(.46,rgba(tint,.34*strength));
    sheet.addColorStop(1,rgba(cyan,.14*strength));
    ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.lineTo(...C);ctx.lineTo(...D);
    ctx.closePath();ctx.fillStyle=sheet;ctx.fill();ctx.lineWidth=4;
    ctx.strokeStyle=rgba(tint,.72*strength);ctx.stroke();
    for(let i=1;i<=2;i++){
      const x=mix(A,D,i/3),y=mix(B,C,i/3);
      ctx.beginPath();ctx.moveTo(...x);ctx.lineTo(...y);
      ctx.strokeStyle=rgba(white,.63*strength);ctx.lineWidth=2;ctx.stroke();
      glow(...x,48,i===1?amber:cyan,.83*strength);
    }
    glow(...A,77,amber,.94*strength);glow(...D,74,cyan,.94*strength);
    ctx.restore();
  }
  function draw() {
    if(!ready || !model)return;
    ctx.clearRect(0,0,W,H);
    if(!started)return;
    const q=model.rows[scene],p=routes(model.shared);
    const t=clamp(sceneTime()/period);
    const litA=digits?Number(q.verdict==='Red'):q.verdict==='Yes'?1:q.verdict==='No'?0:.5;
    const red=digits?[250,73,51]:amber,blue=digits?[28,156,254]:cyan;
    ctx.save();
    if(!manual)ctx.globalAlpha=fade(t,0,.04)*(1-fade(t,.936,1));
    source(164,305,q.top,amber,t);source(163,565,q.bottom,cyan,t);
    streak(p[0],(t-.03)/.302,amber,q.top?1:.38);
    streak(p[1],(t-.03)/.302,cyan,q.bottom?1:.38);
    pane(t,model.shared,q);
    if(model.shared){
      glow(788,466,110+210*fade(t,.29,.53),amber,.62*Math.sin(Math.PI*fade(t,.27,.66)));
      token(788,466,q.image,amber,t);
    }else{
      token(780,407,q.image,amber,t);token(800,526,q.answer,cyan,t);
    }
    streak(p[2],(t-.484)/.236,amber);
    streak(p[3],(t-.484)/.304,digits?red:cyan,litA);
    streak(p[4],(t-.484)/.304,blue,1-litA);
    picture(q.pixel,t);lens(1391,649,red,litA,t);lens(1509,649,blue,1-litA,t);
    ctx.restore();
  }
  function fit() {
    const w=Math.max(1,Math.min(W,Math.round(poster.clientWidth*Math.max(1.5,devicePixelRatio))));
    if(!poster.clientWidth)return;
    surface.width=w;surface.height=Math.round(w*H/W);
    ctx.setTransform(surface.width/W,0,0,surface.height/H,0,0);
    ready=true;draw();
  }
  function announce() {
    const row=model.rows[scene];
    if(digits){
      const t=sceneTime()/period;
      const feedback=started?(t<.30?'Input · '+row.label:t<.78?'Encoder '+row.image:'Output · '+row.verdict+' '+row.pixel):'Three images';
      if(answer.textContent!==feedback)answer.textContent=feedback;
      return;
    }
    const color=row.pixel===1?'Bright':row.pixel===0?'Dark':row.pixel===.5?'Gray':'Dim';
    const shown=started;
    const coding=model.shared?'Code '+row.image:'Codes '+row.image+' & '+row.answer;
    const t=sceneTime()/period;
    const feedback=shown?(t<.30?'Reading…':t<.78?coding:color+' · '+row.verdict):'Four scenes';
    if(answer.textContent!==feedback)answer.textContent=feedback;
  }
  function sync() {
    const move=reduce.matches?'Next':running?'Pause':done?'Loop':started?'Resume':'Play';
    play.textContent=move;
    play.dataset.state=move.toLowerCase();
    const subject=digits?'test image':'light scene';
    play.setAttribute('aria-label',move==='Next'?'Show the next '+subject:move+' the '+subject+'s');
    inputs.forEach((btn,j)=>{
      const current=started && j===scene;
      btn.setAttribute('aria-pressed',current);
      document.querySelector('[data-light-row="'+j+'"]')?.classList.toggle('current',current);
    });
    announce();
  }
  function frame(ms) {
    tick=0;
    if(!visible || document.hidden || !running){previous=0;return;}
    const dt=previous?Math.min(68,ms-previous):0;
    if(previous && dt<1000/64){tick=requestAnimationFrame(frame);return;}
    previous=ms;
    const previousTime=sceneTime();
    elapsed+=dt;
    const duration=manual?period:period+holdMs;
    if(elapsed>=duration){
      if(manual){done=true;running=false;elapsed=period;}
      else{scene=(scene+1)%count;elapsed-=duration;}
      sync();
    }
    if(sceneTime()!==previousTime){draw();announce();}
    if(running)tick=requestAnimationFrame(frame);
  }
  function schedule() {
    cancelAnimationFrame(tick);previous=0;tick=0;
    if(running && visible && !document.hidden)tick=requestAnimationFrame(frame);
  }
  function begin(j,one) {
    scene=j;started=true;manual=one;done=reduce.matches;
    elapsed=done?period:0;running=!done;
    sync();draw();schedule();
  }
  function view() {
    if (visible && !started && !document.hidden && ready && poster.complete && !reduce.matches) begin(0,false);
    else schedule();
  }
  play.addEventListener('click',()=>{
    if(reduce.matches)begin(started?(scene+1)%count:0,true);
    else if(done||!started)begin(0,false);
    else{running=!running;sync();schedule();}
  });
  document.addEventListener(digits?'tg-model':'tg-camera',event=>{
    const initial=!model;
    model=event.detail;
    if(!initial){
      // A budget change never releases an explicit pause. A running loop
      // repeats the current scene once under the new code, then continues.
      if(!started){sync();draw();return;}
      if(!running || digits){sync();draw();return;}
      begin(started?scene:0,manual||reduce.matches);return;
    }
    for(let j=0;j<count;j++){
      const btn=document.createElement('button'),r=model.rows[j];
      btn.type='button';
      if(digits){
        btn.setAttribute('aria-label','Show '+r.label);
        btn.className=r.bottom?'blue-ink':'red-ink';
        btn.textContent=r.top?'7':'2';
      }else{
        btn.setAttribute('aria-label','First light '+(r.top?'on':'off')+', second light '+(r.bottom?'on':'off'));
        btn.innerHTML=[r.top,r.bottom].map(v=>'<i class="'+(v?'bright':'')+'"></i>').join('');
      }
      btn.addEventListener('click',()=>begin(j,true));inputs.push(btn);$('.scenes').append(btn);
    }
    controls.hidden=false;fit();sync();
    new ResizeObserver(()=>{fit();view();}).observe(poster);
    new IntersectionObserver(([r])=>{visible=r.isIntersecting;view();},{threshold:.12}).observe(stage);
    document.addEventListener('visibilitychange',view);
    poster.addEventListener('load',()=>{fit();view();});
    reduce.addEventListener('change',()=>{
      if(reduce.matches){manual=true;running=false;done=true;elapsed=period;}
      sync();draw();schedule();
    });
  });
})();
