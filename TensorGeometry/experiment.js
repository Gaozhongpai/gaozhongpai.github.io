'use strict';
// Shared by the stand-alone exercises. Each page loads only its own model.
const TGFigure = (() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const blue = '#11607b', rust = '#a54120', ink = '#183950', grid = '#d8e1df';
  const t = (x,y,s,cls='',anchor='middle') =>
    '<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+s+'</text>';
  const path = (d,stroke,width=1.5,fill='none',extras='') =>
    '<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" fill="'+fill+'" '+extras+'/>';
  const dot = (x,y,r,fill,stroke='white',sw=2) =>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
  const seg = (x,y,a,b,c=grid,w=1,dash='') =>
    path('M'+x+' '+y+'L'+a+' '+b,c,w,'none',dash?'stroke-dasharray="'+dash+'"':'');
  const put = (id,s) => { $('#'+id).textContent = s; };
  const fmt = (n) => n.toFixed(2);
  const text = (s) => String(Number(s.toFixed(2)));

  // Pointer and keyboard input use the same native sliders. On phones a
  // vertical swipe still scrolls the page, and a tap chooses both widths.
  function direct(svg, setValues) {
    let down=null;
    const pick = e => {
      const m=svg.getScreenCTM();
      if (!m) return;
      const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
      setValues(pt.x,pt.y);
    };
    svg.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button!==0) return;
      down={x:e.clientX, y:e.clientY, id:e.pointerId};
      svg.setPointerCapture(e.pointerId);
      if (e.pointerType==='mouse') pick(e);
    });
    svg.addEventListener('pointermove',e=>{
      if (e.pointerId!==down?.id) return;
      if (e.pointerType!=='mouse' && Math.abs(e.clientX-down.x)<6) return;
      pick(e);
    });
    svg.addEventListener('pointerup',e=>{
      if(e.pointerId===down?.id) pick(e);
      down=null;
    });
    svg.addEventListener('lostpointercapture',()=>{down=null;});
  }
  return { $, $$, blue, rust, ink, grid, t, path, dot, seg, put, fmt, text, direct };
})();
