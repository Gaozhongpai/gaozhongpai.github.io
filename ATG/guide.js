(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const blue = '#214bbf', orange = '#d84b1e', ink = '#182d58';
  const PI = Math.PI, TAU = 2 * PI;
  const pt = v => v.map(n => +n.toFixed(2)).join(',');
  const line = (a,b,c,w=1,extra='') =>
    '<path d="M'+pt(a)+'L'+pt(b)+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
  const dot = (p,r,c,s='none',sw=1.5) =>
    '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
  const text = (p,str,c=ink,size=20,anchor='middle') =>
    '<text x="'+p[0]+'" y="'+p[1]+'" text-anchor="'+anchor+'" fill="'+c+'" font-family="Source, Georgia, serif" font-style="italic" font-size="'+size+'" stroke="#fafaf7" stroke-width="5" paint-order="stroke">'+str+'</text>';
  const ellipse = (c,rx,ry,color,w,extra='') =>
    '<ellipse cx="'+c[0]+'" cy="'+c[1]+'" rx="'+rx+'" ry="'+ry+'" transform="rotate(-27 '+pt(c)+')" stroke="'+color+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
  const dash = 'stroke-dasharray="5 5"';
  const pairs = [[11,1],[2,11]];
  function q([a,b]) { return [a*a+b*b,a*a-b*b,2*a*b]; }
  const Q = pairs.map(q);
  // Oblique projection. The axial and radial scales are independent.
  const [dx,dy] = [Math.cos(PI*.15),-Math.sin(PI*.15)];
  const origin = [69,367], axis = 310, r = 190, side = 123;
  const point = (t,a=0,b=0) => [
    origin[0]+(axis*t+side*b)*dx-r*a*dy,
    origin[1]+(axis*t+side*b)*dy+r*a*dx
  ];
  const rim = (t,u) => point(t,t*Math.cos(u),t*Math.sin(u));
  function drawCone(wash) {
    let s='<defs><linearGradient id="'+wash+'" x1="0" y1="1" x2="1" y2=".2"><stop stop-color="#1647c7" stop-opacity=".36"/><stop offset=".8" stop-color="#5389ff" stop-opacity=".04"/></linearGradient></defs>';
    const top = point(1), axisTip = point(1.53);
    const tangent = Math.asin(side / axis);
    const a = rim(1,-tangent), b = rim(1,PI+tangent);
    s += '<path d="M'+pt(origin)+'L'+pt(a)+'A123 190 -27 1 0 '+pt(b)+'Z" fill="url(#'+wash+')"/>';
    s += line(point(-.12),axisTip,'#58719e',1.05,dash);
    s += line(point(1,-1.17),point(1,1.17),'#6c83a6',1,dash);
    s += line(point(1,0,-1.49),point(1,0,1.43),'#8495b0',1,dash);
    for (let j=1;j<=34;j++) {
      const t = j / 34;
      s+=ellipse(point(t),side*t,r*t,blue, j%6===0?1.05:.74,'opacity=".58"');
    }
    for(let i=0;i<80;i++){
      const u=TAU*i/80;
      const far = Math.sin(u)>-side/axis;
      s+=line(origin,rim(1,u),blue,far?.79:1.04,'opacity="'+(far?.46:.79)+'"');
    }
    s+=line(origin,a,blue,1.45)+line(origin,b,blue,1.45);
    s+=ellipse(top,side,r,blue,1.7);
    for (let j=1;j<=4;j++){
      for (let i=0;i<16;i++) {
        s+=dot(rim(j/4,TAU*i/16),j===4?2.5:1.7,'#1645b3');
      }
    }
    const [x,y] = Q.map(v=>point(...v.map(n=>n/125)));
    s+=line(x,y,orange,1.25,'stroke-dasharray="6 5"');
    s+=line(origin,x,orange,1.82)+line(origin,y,orange,1.82);
    s+=dot(top,3.5,blue,'#fafaf7')+dot(origin,4.8,ink,'#fafaf7');
    s+=dot(x,5.6,orange,'white',1.8)+dot(y,5.6,orange,'white',1.8);
    s+=text([origin[0]-13,origin[1]+23],'O');
    s+=text([axisTip[0]+6,axisTip[1]-9],'q₀');
    s+=text([x[0]+28,x[1]+7],'q(x)',orange,21);
    s+=text([y[0]-14,y[1]-16],'q(y)',orange,21);
    s+=text([148,71], [0,1,2].map((n,i)=>(['',' = ',' + '][i])+'q<tspan font-size="14" dy="5">'+n+'</tspan><tspan dy="-5">²</tspan>').join(''),ink,21);
    return s;
  }
  function drawCircle() {
    const c=[280,224], radius=174;
    const project = (a,b,t=1) => [c[0]+radius*a*t,c[1]-radius*b*t];
    let s = dot(c,radius,'#edf3ff',blue,1.7);
    for(let k=1;k<5;k++) s+=dot(c,radius*k/5,'none','#bdcef2',.8);
    for(let i=0;i<48;i++){
      const u=i/48*TAU;
      const p = project(Math.cos(u),Math.sin(u));
      s+=line(c,p,'#9fb7e6',.8)+dot(p, i%3===0?2.9:1.3,blue);
    }
    s+=line([52,224],[505,224],ink,1,dash)+line([280,15],[280,427],ink,1,dash);
    const [x,y] = Q.map(([h,a,b])=>project(a/h,b/h));
    s+='<g class="directions">';
    s+=line(x,y,orange,1.25,dash)+line(c,x,orange,1.8)+line(c,y,orange,1.8);
    s+=dot(c,4,ink)+dot(x,5.7,orange,'white')+dot(y,5.7,orange,'white');
    s+='</g>';
    s+=text([x[0]+38,x[1]-11],'q(x) / 122',orange,19);
    s+=text([y[0]-37,y[1]-14],'q(y) / 125',orange,19);
    s+=text([507,248],'q₁ / q₀',ink,19)+text([322,28],'q₂ / q₀',ink,19);
    return s;
  }
  // Keep the detailed derivation independent from the animated hero.
  const detail=$('#geometry');
  let detailFlat=false;
  const descriptions=[
    'The vectors (11, 1) and (2, 11) mapped to the cone q₀² = q₁² + q₂².',
    'Directions normalized by q₀. The circle contains (120/122,22/122) and (−117/125,44/125).'
  ];
  detail.innerHTML=drawCone(detail.id+'-wash');
  $('#project').addEventListener('click',()=>{
    detailFlat=!detailFlat;
    detail.innerHTML=detailFlat ? drawCircle() : drawCone(detail.id+'-wash');
    detail.setAttribute('aria-label',descriptions[Number(detailFlat)]);
    $('#viewname').textContent=detailFlat ? 'The unit circle' : 'The quadratic cone';
    $('#project span').textContent=detailFlat ? 'Back to cone' : 'Project to circle';
  });

  $('#project').removeAttribute('data-js');
  // Keep the static surface and the other experiments usable if motion is unavailable.
  if (typeof heroMotion==='function' && typeof coneAnimation==='function') {
    try {
      const animatedCone=coneAnimation(Q,drawCircle,descriptions,flat=>setLink(flat?'circle':'cone'));
      const choices=$$('[data-hero]');
      function showHero(view) {
        const surface=view==='grand-rh';
        if(!surface) animatedCone.select(view==='circle',true);
        $('#hero-surface').hidden=!surface;
        $('#hero-cone').hidden=surface;
        choices.forEach(button=>button.setAttribute('aria-pressed',
          button.dataset.hero===(surface ? 'grand-rh' : 'cone')));
      }
      function setLink(view) {
        history.replaceState(history.state,'',location.pathname+location.search+
          '#'+view);
      }
      choices.forEach(button=>button.addEventListener('click',()=>{
        showHero(button.dataset.hero);
        setLink(button.dataset.hero);
        $('.hero-visual').scrollIntoView({block:'nearest',behavior:'instant'});
      }));
      addEventListener('guide:visit',({detail:{hash,scroll}})=>{
        const view=hash.slice(1);
        if (!['grand-rh','cone','circle'].includes(view))return;
        showHero(view);
        if(scroll) $('.hero-visual').scrollIntoView({block:'center',behavior:'instant'});
      });
      showHero(location.hash==='#grand-rh'?'grand-rh':location.hash==='#circle'?'circle':'cone');
      $('.hero-switch').removeAttribute('data-js');
    } catch(error) {
      $('#hero-surface').hidden=false;
      $('#hero-cone').hidden=true;
      console.warn('Opening illustration unavailable',error);
    }
  }

  function lattice(el,vectors){
    const A = vectors[0], B = vectors[1];
    const map=([x,y])=>[27+x*8.55,170-y*8.55];
    const o=map([0,0]), a=map(A), b=map(B), d=map([A[0]+B[0],A[1]+B[1]]);
    let s='';
    for(let i=0;i<=18;i++)for(let j=0;j<=17;j++)
      s+=dot(map([i,j]),.94,'#c6d1e4');
    s+=line(o,map([18,0]),'#93a1ba')+line(o,map([0,17]),'#93a1ba');
    s+='<polygon points="'+[o,a,d,b].map(pt).join(' ')+'" fill="#285ce6" fill-opacity=".13" stroke="'+blue+'" stroke-width="1.2"/>';
    s+=line(o,a,blue,2.2)+line(o,b,blue,2.2);
    s+=dot(o,3,ink)+dot(a,3.5,orange,'white',.9)+dot(b,3.5,orange,'white',.9)+dot(d,2.4,blue);
    s+=text([a[0]+4,a[1]+17],'('+A.join(', ')+')',ink,15,'start');
    s+=text([b[0]+9,b[1]-6],'('+B.join(', ')+')',ink,15,'start');
    el.innerHTML=s;
  }
  lattice($('#large'),pairs);
  lattice($('#small'),[[1,0],[1,17]]);
  const nav = $('#nav'), menu = $('.menu'), links = $$('#nav a');
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('expanded',open);
  }
  menu.addEventListener('click',()=>{
    const open=!nav.classList.contains('expanded');
    toggleMenu(open);
    if(open) links[0].focus({preventScroll:true});
  });
  document.addEventListener('focusin',e=>{
    if(!nav.contains(e.target) && !menu.contains(e.target))toggleMenu(false);
  });
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('expanded')) {toggleMenu(false);menu.focus()}
  });
  const sections = links.map(a=>$(a.hash));
  function track() {
    const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let active = -1;
    sections.forEach((s,i)=>{if(end||s.getBoundingClientRect().top<=118)active=i});
    links.forEach((a,i)=>{
      if(i===active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll',track,{passive:true});
  addEventListener('resize',()=>{toggleMenu(false);track()});
  track();
  let timer;
  $('#copier').addEventListener('click',async()=>{
    const label=$('#copier span'), cite=$('#citation');
    try{
      await navigator.clipboard.writeText(cite.textContent);
      label.textContent='Copied';
    }catch{
      const r=document.createRange();
      r.selectNodeContents(cite);
      const sel=window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      label.textContent='Citation selected. Copy manually.';
    }
    clearTimeout(timer);
    timer=setTimeout(()=>{label.textContent='Copy BibTeX'},3500);
  });
  $('#copier').removeAttribute('data-js');
  document.documentElement.classList.add('ready');
})();
