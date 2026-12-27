(() => {
  'use strict';
  const root = document.querySelector('#map');
  const graph = root.querySelector('.network');
  const wires = graph.querySelector('.wires');
  const note = root.querySelector('#map-note');
  const reset = root.querySelector('.reset-map');
  const buttons = Object.fromEntries([...graph.querySelectorAll('[data-node]')].map(b=>[b.dataset.node,b]));
  const pdf = 'paper-v6.pdf#page=';
  const bibliography = [...document.querySelectorAll('.related a')];
  const study = (id,role,description,section,page,more) => {
    const paper = bibliography.find(a=>a.pathname.endsWith('/'+id));
    return {role,title:paper.textContent,description,
      links:[['Open companion',paper.href],[section,pdf+page]],more};
  };
  // References [13] to [18] are numbered as in the v6 bibliography.
  const info = {
    overview:{
      role:'Reading the map',title:'One criterion, two test cases',
      description:'Both examples belong to Grand RH. The real quadratic character also belongs to Unitary Weil. The critical-line estimate remains open in both cases.',
      links:[['Read the criterion',pdf+51],['See the open estimate','#problem']],
      more:['induction','How the goals relate']
    },
    compression:study('2612.05500v3','[13] · Related method',
      'One chosen projection can keep a signed sum. Bounding every projection at once can replace its terms by absolute values. Section 5.3 compares this loss with the effect of changing prime weights in the unified paper.',
      'Comparison · p. 21',21,['unified','See the unified paper']),
    frobenius:study('2612.04954v4','[14] · Related method',
      'The one-value case of Theorem B counts how long two sections agree modulo successive powers of a prime. The unified paper proves the elementary identity directly for its norm inputs. It does not require the full Frobenius construction.',
      'Local identity · p. 26',26,['compression','Compare projections']),
    factors:study('2612.05488v2','[15] · Related method',
      'Theorem A detects zeros from the negative part of a convolution over ideals with a short factor. The unified paper asks a related question for marked intersections. Squaring the cofactor lets the new sum retain the zeros.',
      'Earlier tests · p. 21',21,['quartics','Compare quartic norms']),
    quartics:study('2612.06013v4','[16] · Result used',
      'Corollary 8.3 uses the transfer from Theorem A of this paper to recover the known block estimate for an imaginary extension. The unified paper also treats a real extension, where a logarithmic singularity changes the argument.',
      'Corollary 8.3 · p. 30',30,['density','Vary the character power']),
    density:study('2612.06059v2','[17] · Result with an extra hypothesis',
      'Proposition 13.1 combines Theorem A on zero density with the half-plane assumption (H) for longer intervals. The first power can remain exceptional. The four main theorems of the unified paper do not assume (H).',
      'Proposition 13.1 · p. 41',41,['three','Compare adjacent samples']),
    three:study('2612.06685v2','[18] · Result used',
      'Theorem B supplies the growth rate of the adjacent samples in Theorem 3. Proposition 2.1 also excludes real zeros to the right of ½ for the chosen real quadratic character. This lets Theorem 2 use the other sign in that case.',
      'Theorem 3 · p. 20',20,['hecke','See the real quadratic case']),
    unified:{
      role:'Unified paper · v6',title:'Arithmetic tensor geometry and arithmetic intersections',
      description:'Two rank-three kernels give the two weights on odd determinants. Only the square retains the zero exponent. Theorem 4 uses smaller Hecke indices to fit one vector for every window length and shift. A separate fit uses fewer directions at one length.',
      links:[['Two weights · Prop. 2.3',pdf+7],['Two fits · Theorem 4',pdf+56],['All four results','#results'],['Work through the example','#framework']]
    },
    maass:{
      role:'Test case · Grand RH',title:'One level-one Hecke–Maass form',
      description:'At window length ⌊X³⁄⁴⌋, suppose the unshifted pair sum stays below the bound in §19 on a sequence of complete blocks. For the common fit, X^(5/6 + o(1)) would rule out zeros to the right of 11/12. For the sparse fit, X^(0.98 + o(1)) would give 0.99. Both bounds remain open.',
      links:[['The two forms',pdf+1],['Open estimate · §19',pdf+62],['Critical-line test','#problem']],more:['grand','See Grand RH']
    },
    hecke:{
      role:'Test case · Both problems',title:'Two descriptions of one L-function',
      description:'The angular character ξ of ℚ(√2) is a one-dimensional unitary Weil character and an automorphic GL(1) example. Induction gives a level-eight dihedral GL(2) form over ℚ with the same L-function. Under hypothesis (H), the sparse fit in Theorem 4 eventually selects no directions here. The critical-line problem remains open.',
      links:[['Character and induction',pdf+2],['Signed criterion',pdf+51],['Why the sparse fit vanishes',pdf+63]],more:['weil','See Unitary Weil']
    },
    grand:{
      role:'Open problem · Automorphic forms',title:'Grand Riemann hypothesis',
      description:'The conjecture covers standard cuspidal L-functions on GL(n) over every number field. Both test cases occur on GL(2) over ℚ.',
      links:[['Forms in scope',pdf+2],['Open estimate','#problem']],more:['induction','Why this would imply the Weil case']
    },
    weil:{
      role:'Open problem · Weil representations',title:'Unitary Weil L-functions',
      description:'The target covers finite-dimensional unitary Weil representations over all number fields. The real quadratic example is one-dimensional and has infinite order.',
      links:[['Real quadratic example',pdf+1],['All-height criterion',pdf+51]],more:['induction','Trace the link from Grand RH']
    },
    induction:{
      role:'Conditional implication · GL(1)',title:'If Grand RH holds, the Weil case follows',
      description:'Grand RH includes unitary Hecke characters over every number field. Induction writes a unitary Weil L-function as a product of such L-functions with integer exponents, possibly negative. Inside the strip, zeros and poles could then occur only on the critical line. This argument gives no converse for general GL(n).',
      links:[['Induction formula · Liu, pp. 559–560','https://hexagonmath.org/pdf/2612.04836v3#page=559']],more:['hecke','See the shared case']
    }
  };

  const sources = ['compression','frobenius','factors','quartics','density','three'];
  let current='overview';
  const narrow = matchMedia('(max-width: 850px)');
  const box = el => {
    const b=el.getBoundingClientRect(), parent=graph.getBoundingClientRect();
    return {l:b.left-parent.left, r:b.right-parent.left, t:b.top-parent.top, b:b.bottom-parent.top,
      x:b.left-parent.left+b.width/2, y:b.top-parent.top+b.height/2, w:b.width,h:b.height};
  };
  const marker = (id,fill) => '<marker id="'+id+'" viewBox="0 0 9 8" refX="8.5" refY="4" markerWidth="9" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><polygon points="0,0 9,4 0,8" fill="'+fill+'"/></marker>';
  const curve = ([x,y],[u,v],vertical=false) => vertical ?
    'M'+x+' '+y+' C'+x+' '+(y+v)/2+' '+u+' '+(y+v)/2+' '+u+' '+v :
    'M'+x+' '+y+' C'+(x+u)/2+' '+y+' '+(x+u)/2+' '+v+' '+u+' '+v;
  function render(){
    const mobile=narrow.matches;
    const pos=Object.fromEntries(Object.entries(buttons).map(([key,btn])=>[key,box(btn)]));
    const {unified:hub,maass,hecke,grand,weil}=pos;
    const full=current==='overview';
    const active=new Set([current]);
    let svg='<defs>'+marker('input-arrow','#214bbf')+marker('if-arrow','#77449c')+'</defs>';
    const edge=(from,to,kind,path,show=false)=>{
      const selected=from===current || to===current || show;
      if(selected){active.add(from);active.add(to)}
      const state=full?'':selected?' highlight':' faint';
      const end=kind==='use'?'input-arrow':kind==='if-grand'?'if-arrow':'';
      svg+='<path class="'+kind+state+'" d="'+path+'"'+(end?' marker-end="url(#'+end+')"':'')+'/>';
    };
    // The narrow layout routes each group through its own half of the centre gutter.
    sources.forEach((id,i)=>{
      const item=pos[id];
      let path;
      if(mobile){
        const dir=i<3?-1:1;
        const start=dir<0?item.r:item.l;
        const lane=hub.x+dir*(i%3+.5)*(pos.quartics.l-pos.compression.r)/6;
        const target=hub.x+dir*(i%3+.55)*hub.w/6.7;
        const bend=hub.t-12-5*(i%3);
        path='M'+start+' '+item.y+' H'+lane+' V'+(bend-9)+
          ' Q'+lane+' '+bend+' '+(lane+target)/2+' '+bend+
          ' Q'+target+' '+bend+' '+target+' '+(hub.t-1);
      }else path=curve([item.r,item.y],[hub.l-1,hub.y+(i-2.5)*hub.h/7]);
      edge(id,'unified',i<3?'method':'use',path);
    });
    for(const [id,dir] of [['maass',-1],['hecke',1]]){
      const c=pos[id];
      const path=mobile?curve([hub.x+dir*hub.w*.24,hub.b],[c.x,c.t-1],true):
        curve([hub.r,hub.y+dir*hub.h*.22],[c.l-1,c.y]);
      edge('unified',id,'use',path,current==='grand'||(current==='weil' && id==='hecke'));
    }
    for(const [id,target] of [['maass','grand'],['hecke','grand'],['hecke','weil']]){
      const c=pos[id],g=pos[target];
      const offset=target==='grand'?(id==='hecke'?1:-1):0;
      const path=mobile?curve([c.x-(id==='hecke'&&offset?c.w*.27:0),c.b],[g.x+offset*g.w*.15,g.t],true):
        curve([c.r,c.y-(id==='hecke'&&offset?c.h*.24:0)],[g.l,g.y+offset*g.h*.16]);
      edge(id,target,'is-case',path);
    }
    const y=pos.induction.y;
    const passage=mobile?
      'M'+grand.x+' '+grand.b+' V'+(y-10)+' q0 10 10 10 H'+(weil.x-10)+' q10 0 10 -10 V'+(weil.b+1):
      'M'+grand.x+' '+grand.b+' V'+(weil.t-1);
    edge('grand','weil','if-grand',passage,current==='induction');
    if(current==='grand'||current==='weil')active.add('induction');
    wires.innerHTML=svg;
    for(const [id,button] of Object.entries(buttons)){
      button.classList.toggle('subdued',!full&&!active.has(id));
      button.classList.toggle('linked',!full&&active.has(id)&&id!==current);
      button.setAttribute('aria-pressed',String(id===current));
    }
  }

  const scrollOptions={block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'};
  function choose(id,fromClick=false){
    current=id;
    const data=info[id];
    reset.setAttribute('aria-pressed',String(id==='overview'));
    for(const btn of root.querySelectorAll('[data-route]')){
      btn.setAttribute('aria-pressed',String(id===btn.dataset.route));
    }
    note.innerHTML='<div><div class="tag">'+data.role+'</div><h3>'+data.title+'</h3></div>'+
      '<div><p>'+data.description+'</p><div class="map-links"></div></div>';
    const links=note.querySelector('.map-links');
    for(const [name,url] of data.links){
      const a=document.createElement('a');
      a.className='text-link';a.href=url;a.textContent=name;
      if(!url.startsWith('#'))a.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#out"/></svg>');
      links.append(a);
    }
    if(data.more){
      const jump=document.createElement('button');
      jump.type='button';jump.textContent=data.more[1]+' →';
      jump.addEventListener('click',()=>{
        buttons[data.more[0]].focus({preventScroll:true});
        choose(data.more[0],true);
      });
      links.append(jump);
    }
    if(id!=='overview'){
      const back=document.createElement('button');
      back.type='button';
      back.className='map-back';
      back.textContent='Back to map ↑';
      back.addEventListener('click',()=>{
        buttons[id].focus({preventScroll:true});
        graph.scrollIntoView(scrollOptions);
      });
      links.append(back);
    }
    render();
    if(fromClick){
      history.replaceState(null,'',id==='overview'?'#map':'#map/'+id);
      if(id==='overview')root.scrollIntoView(scrollOptions);
      else if(note.getBoundingClientRect().bottom>innerHeight-10 || note.getBoundingClientRect().top<80)note.scrollIntoView({block:'end',behavior:scrollOptions.behavior});
    }
  }
  for(const [id,b] of Object.entries(buttons)){
    b.type='button';
    b.setAttribute('aria-controls','map-note');
    b.title=info[id].title;
    b.addEventListener('click',()=>choose(id===current?'overview':id,true));
  }
  reset.addEventListener('click',()=>choose('overview',true));
  for(const btn of root.querySelectorAll('[data-route]')){
    btn.addEventListener('click',()=>choose(btn.dataset.route,true));
  }
  function readLink(){
    const hash=location.hash;
    if(hash==='#map')choose('overview');
    if(hash.startsWith('#map/')){
      const id=hash.slice(5);
      if(Object.hasOwn(buttons,id)){
        choose(id);
        requestAnimationFrame(()=>{
          if(root.offsetHeight+80<innerHeight) root.scrollIntoView({block:'start',behavior:'instant'});
          else note.scrollIntoView({block:'end',behavior:'instant'});
        });
      }
    }
  }
  document.documentElement.classList.add('map-live');
  choose('overview');
  addEventListener('hashchange',readLink);
  addEventListener('DOMContentLoaded',readLink);
  const observer=new ResizeObserver(render);
  observer.observe(graph);
  document.fonts.ready.then(render);
})();
