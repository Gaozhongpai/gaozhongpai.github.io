// The two figures share one playback policy. Only a visible figure advances.
function heroMotion({stage, motion, project, paint, spin, rotate, reset, describe, onSelect}) {
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=preference.matches;
  let playing=!reduced, flat=false, progress=0, hold=0;
  let dirty=true;
  let manual=false, resume=false, visible=false, drag=null, frame=0, last=0;

  function schedule() {
    if (visible && !document.hidden && !frame) frame=requestAnimationFrame(tick);
  }
  function request() {
    dirty=true;
    schedule();
  }
  function sync() {
    motion.classList.toggle('paused',!playing);
    motion.title=playing?'Pause animation':'Play animation';
    motion.setAttribute('aria-label',motion.title);
    stage.classList.toggle('plane',flat);
    stage.setAttribute('aria-label',describe(flat));
    stage.setAttribute('title',flat?'':'Drag to rotate');
    request();
  }
  function tick(now) {
    frame=0;
    if (!visible || document.hidden) return;
    const dt=last ? Math.min((now-last)/1000,.08) : 0;
    last=now;
    const goal=Number(flat);
    const changed=dirty || progress!==goal || !flat;
    if (progress!==goal && (playing || manual)) {
      progress=reduced?goal:Math.min(1,Math.max(0,progress+(flat?1:-1)*dt/1.35));
      if (progress===goal) manual=false;
    } else if (playing) {
      if (!flat) spin(dt);
      hold+=dt;
      if (hold>=(flat?3.4:7.5)) {
        flat=!flat;
        hold=0;
        sync();
      }
    }
    if (changed) paint(progress*progress*(3-2*progress));
    dirty=false;
    if (playing || manual) schedule();
    else last=0;
  }
  function select(target,instant=false) {
    // A requested projection stays put for reading. Returning restores playback.
    if (target) {
      if (!flat || playing) resume=playing;
      playing=false;
    } else if (flat) {
      playing=playing || resume;
    }
    flat=target;
    hold=0;
    if (instant || reduced) progress=Number(flat);
    manual=progress!==Number(flat);
    sync();
    if (!manual) paint(progress);
  }
  function toggle() {
    playing=!playing;
    resume=playing;
    manual=false;
    if (playing && flat && onSelect) onSelect(false);
    sync();
  }
  motion.addEventListener('click',toggle);
  project.addEventListener('click',()=>{
    select(!flat);
    if (onSelect) onSelect(flat);
  });
  function turn(x,y) {
    playing=resume=false;
    manual=progress>0;
    hold=0;
    rotate(x,y);
    sync();
  }
  stage.addEventListener('pointerdown',e=>{
    if (flat || !e.isPrimary || e.button!==0) return;
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  stage.addEventListener('pointermove',e=>{
    if (!drag || drag.id!==e.pointerId) return;
    turn((e.clientX-drag.x)/stage.clientWidth,(e.clientY-drag.y)/stage.clientHeight);
    drag.x=e.clientX;
    drag.y=e.clientY;
  });
  stage.addEventListener('lostpointercapture',()=>{drag=null;});
  stage.addEventListener('keydown',e=>{
    if (e.key===' ') toggle();
    else if (e.key==='Home') {
      reset();
      select(false,true);
      if (onSelect) onSelect(false);
    } else {
      if (flat) return;
      switch(e.key) {
        case 'ArrowLeft': turn(-.035,0); break;
        case 'ArrowRight': turn(.035,0); break;
        case 'ArrowUp': turn(0,-.05); break;
        case 'ArrowDown': turn(0,.05); break;
        default: return;
      }
    }
    e.preventDefault();
  });
  preference.addEventListener('change',event=>{
    reduced=event.matches;
    if (reduced) {
      playing=resume=false;
      select(flat,true);
    } else sync();
  });
  document.addEventListener('visibilitychange',()=>{last=0;request();});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    last=0;
    request();
  }).observe(stage);
  sync();
  // Resizing a canvas clears its pixels even while playback is paused.
  function redraw() { paint(progress*progress*(3-2*progress)); }
  return {select,request,redraw};
}
