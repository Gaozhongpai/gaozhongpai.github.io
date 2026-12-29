(() => {
  'use strict';
  const root = document.querySelector('#map');
  const graph = root.querySelector('.network');
  const wires = graph.querySelector('.wires');
  const note = root.querySelector('#map-note');
  const reset = root.querySelector('.reset-map');
  const buttons = Object.fromEntries([...graph.querySelectorAll('[data-node]')].map(b=>[b.dataset.node,b]));
  const pdf = 'paper-v8.pdf#page=';
  const external = ['Automorphic input','#external'];
  const bibliography = [...document.querySelectorAll('.related a')];
  const study = (id,role,description,section,page,more) => {
    const paper = bibliography.find(a=>a.pathname.endsWith('/'+id));
    return {role,title:paper.textContent.replace(/^\[\d+\]/,''),description,
      links:[['Open companion',paper.href],[section,pdf+page]],more};
  };
  // The reference numbers follow the v8 bibliography.
  const info = {
    overview:{
      role:'Reading the map',title:'Follow an argument',
      description:'Blue arrows trace a result used in the paper. Dotted lines connect related methods. Select a node to inspect the mathematics and its sources.',
      links:[['Compare weights','#demo'],['See the sign test','#problem']],
      more:['cm','Follow the CM path']
    },
    cm:study('2612.10537v1','[14] · Level-one input',
      'Take two points of complex multiplication (CM) in ℚ(√−7) where the form has different values. Theorem B expresses their joint intersections through binary norm sums with controlled error. Theorem A uses this table to extend a short list of Hecke coefficients.',
      'Corollary 18.6 · p. 63',63,['recovery','Recover the prime weights']),
    recovery:{
      role:'Corollary 18.6 · Level one',title:'From averages to individual weights',
      description:'Theorem 4 fits moving averages. With a signed norm table through <i>X</i><sup>157/40</sup> and the smaller Hecke coefficients, two CM recovery steps give ℓ² error ≪ <i>X</i><sup>−1/16 + o(1)</sup> in the prime weights themselves.',
      links:[['Statement · p. 63',pdf+63],['Two steps · p. 64',pdf+64],['Why precision matters','#stability']],more:['energy','Test for cancellation']
    },
    energy:{
      role:'Theorem 8 · Corollary 19.6',title:'One shared error across many forms',
      description:'Grand RH gives the initial sign. Unitary local parameters bound the change at a single prime. For <i>d</i> distinct level-one forms, the full-window cost ratio for all directions versus one grows as <i>d</i><sup>3/2</sup> after the scale limit. The interval threshold in Theorem 7 uses classical estimates alone.',
      links:[['Sharp threshold',pdf+73],['Many forms · p. 79',pdf+79],['Try the two-form test','#joint']],more:['maass','See the level-one case']
    },
    compression:study('2612.05500v3','[15] · Related method',
      'One chosen projection can keep a signed sum. Bounding every projection at once can replace its terms by absolute values. Section 5.3 compares these two kinds of control.',
      'Comparison · p. 22',22,['unified','See the unified paper']),
    frobenius:study('2612.04954v4','[16] · Related method',
      'The one-value case of Theorem B counts how long two sections agree modulo successive powers of a prime. The unified paper proves the elementary identity directly for its norm inputs. It does not require the full Frobenius construction.',
      'Local identity · p. 27',27,['compression','Compare projections']),
    factors:study('2612.05488v2','[17] · Related method',
      'Theorem A detects zeros from the negative part of a convolution over ideals with a short factor. The unified paper asks a related question for marked intersections. Squaring the cofactor lets the new sum retain the zeros.',
      'Earlier tests · p. 22',22,['quartics','Compare quartic norms']),
    quartics:study('2612.06013v4','[18] · Result used',
      'Corollary 8.3 uses the transfer from Theorem A of this paper to recover the known block estimate for an imaginary extension. The unified paper also treats a real extension, where a logarithmic singularity changes the argument.',
      'Corollary 8.3 · p. 31',31,['density','Vary the character power']),
    density:study('2612.06059v3','[19] · Result with an extra hypothesis',
      'Proposition 13.1 combines Theorem A on zero density with the half-plane assumption (H) for longer intervals. The first power can remain exceptional. This part of the proof uses only the stated half-plane bound. The GL(1) theorem now supplies the critical line for each of these characters.',
      'Proposition 13.1 · p. 42',42,['three','Compare adjacent samples']),
    three:study('2612.06685v2','[20] · Result used',
      'Theorem B supplies the growth rate of the adjacent samples in Theorem 3. Proposition 2.1 also excludes real zeros to the right of ½ for the chosen real quadratic character. This lets Theorem 2 use the other sign in that case.',
      'Theorem 3 · p. 21',21,['hecke','See the real quadratic case']),
    unified:{
      role:'Unified paper · v8',title:'Arithmetic Tensor Geometry and Arithmetic Intersections',
      description:'Squared cofactor weights detect how far zeros extend to the right. At level one, recovery from CM data preserves the sign test. The paper takes Grand RH as input to determine the sign, then asks how much the weights can change before that sign is lost.',
      links:[['Weights · Prop. 2.3',pdf+8],['Sign · Theorem 5',pdf+64],['Joint stability','#joint'],['All results','#results']]
    },
    maass:{
      role:'GL(2) over ℚ · Level one',title:'A Hecke–Maass cusp form of either parity',
      description:'Section 19.2 bounds the ℓ² norm of the moving averages by <i>X</i><sup>1/8</sup> log <i>X</i> up to a constant at length ⌊<i>X</i><sup>3/4</sup>⌋. Even the zero vector meets the <i>X</i><sup>5/12 + o(1)</sup> tolerance in Theorem 4. The CM result controls each weight.',
      links:[external,['Compare recovery errors','#cm-recovery'],['Sign test','#problem']],more:['grand','See Grand RH']
    },
    hecke:{
      role:'GL(1) and GL(2)',title:'Two descriptions of one L-function',
      description:'A unitary Hecke character over a real quadratic field gives a one-dimensional Weil representation. In the worked example, induction gives a dihedral GL(2) form over ℚ with the same L-function. Corollary 19.6 also works with level-one forms alone.',
      links:[['Quadratic example','#l-functions/radial'],['Angular windows · p. 21',pdf+21],['Eight split primes','#signs']],more:['weil','See Unitary Weil']
    },
    grand:{
      role:'External theorem · Automorphic forms',title:'Grand Riemann hypothesis',
      description:'The paper takes Grand RH from constantterm/gln and uses it to determine the sign of the prime sum. For a unitary cuspidal representation of GL(n) over a number field, the zeros of the pole-cleared standard completion lie on Re(<i>s</i>) = ½. Both examples here occur on GL(2) over ℚ.',
      links:[['Standard theorem','#l-functions/grand'],['Pair theorem','#l-functions/rs'],['Sign criterion','#problem']],more:['induction','Pass to the Weil case']
    },
    weil:{
      role:'Consequence · Weil representations',title:'Unitary Weil L-functions',
      description:'Brauer induction expresses the L-function as a quotient of products of unitary Hecke L-functions. In the open strip, zeros and poles can occur only on the critical line. The finite-image case has a separate Artin correspondence.',
      links:[['Weil on the family map','#l-functions/weil'],['Strong Artin','#l-functions/artin']],more:['induction','Trace the induction argument']
    },
    induction:{
      role:'Deduction · GL(1)',title:'From Hecke characters to the Weil case',
      description:'Grand RH includes unitary Hecke characters over every number field. Induction expresses a unitary Weil L-function as a product of their L-functions with integer exponents, some possibly negative. Zeros or poles in the open strip can therefore occur only on the critical line.',
      links:[['Induction formula · Liu, pp. 559–560','https://hexagonmath.org/pdf/2612.04836v3#page=559'],external],more:['hecke','See the shared example']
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
    const {unified:hub,cm,recovery,energy,maass,hecke,grand,weil}=pos;
    const cmPath=['cm','recovery','energy'].includes(current);
    const full=current==='overview';
    const active=new Set([current]), connections=[];
    const relation={
      use:['Feeds into','Uses'],method:['Related to','Related to'],
      'is-case':['Special case of','Includes'],joint:['Tested by','Tests'],
      induction:['Implies by induction','Follows by induction from']
    };
    let svg='<defs>'+marker('input-arrow','#214bbf')+marker('induction-arrow','#77449c')+marker('joint-arrow','#a13a16')+'</defs>';
    const edge=(from,to,kind,path,show=false)=>{
      if(current===from || current===to){
        const reverse=current===to;
        const label=buttons[reverse?from:to].cloneNode(true);
        label.querySelectorAll('small,span:not(.core span)').forEach(n=>n.remove());
        connections.push(relation[kind][+reverse]+' '+label.textContent.trim());
      }
      const selected=from===current || to===current || show;
      if(selected){active.add(from);active.add(to)}
      const state=full?'':selected?' highlight':' faint';
      const end=kind==='use'?'input-arrow':kind==='induction'?'induction-arrow':kind==='joint'?'joint-arrow':'';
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
    // The CM theorem has just one application here, at level one.
    // Orange arrows take the two columns into the joint sign test.
    edge('cm','recovery','use',mobile?
      curve([cm.l,cm.y],[recovery.r+1,recovery.y]):
      curve([cm.r,cm.y],[recovery.l-1,recovery.y]),cmPath);
    edge('unified','recovery','use',mobile?
      curve([hub.x-hub.w*.21,hub.b],[recovery.x,recovery.t-1],true):
      curve([hub.x,hub.t],[recovery.x,recovery.b+1],true),cmPath);
    edge('recovery','maass','use',mobile?
      curve([recovery.x,recovery.b],[maass.x,maass.t-1],true):
      curve([recovery.r,recovery.y],[maass.l-1,maass.y-maass.h*.22]),cmPath);
    edge('maass','energy','joint',curve([maass.r,maass.y-(mobile?0:maass.h*.22)],
      [energy.l-1,energy.y-(mobile?0:energy.h*.16)]),cmPath);
    const lane=maass.r+(energy.l-maass.r)*.61;
    edge('hecke','energy','joint',mobile?
      curve([hecke.x,hecke.t],[energy.x,energy.b+1],true):
      'M'+hecke.r+' '+(hecke.y-hecke.h*.34)+' Q'+lane+' '+(hecke.y-hecke.h*.34)+' '+lane+' '+(hecke.t-10)+
      ' V'+(energy.b+8)+' Q'+lane+' '+(energy.y+energy.h*.19)+' '+(energy.l-1)+' '+(energy.y+energy.h*.19),cmPath);
    for(const [id,dir] of [['maass',-1],['hecke',1]]){
      const c=pos[id];
      let path;
      if(mobile){
        // Use the two outside margins to bypass the CM branch.
        const start=dir<0?hub.l:hub.r, end=dir<0?c.l:c.r;
        const lane=end+dir*(recovery.l*.57);
        path='M'+start+' '+hub.y+' H'+(lane-dir*7)+' q'+(dir*7)+' 0 '+(dir*7)+' 7 V'+(c.y-7)+' q0 7 '+(-dir*7)+' 7 H'+(end+dir);
      }else path=curve([hub.r,hub.y+dir*hub.h*.22],[c.l-1,c.y+(id==='maass'?c.h*.20:0)]);
      edge('unified',id,'use',path,current==='grand'||(current==='weil' && id==='hecke'));
    }
    // Only the signed result takes Grand RH as input. The path threshold is independent.
    edge('grand','energy','use',mobile?
      curve([grand.x+grand.w*.27,grand.t],[energy.x-energy.w*.28,energy.b+1],true):
      curve([grand.x,grand.t],[energy.x,energy.b+1],true));
    edge('maass','grand','is-case',mobile?
      curve([maass.x,maass.b],[grand.x,grand.t],true):
      curve([maass.r,maass.y+maass.h*.2],[grand.l,grand.y-grand.h*.16]));
    edge('hecke','grand','is-case',mobile?
      curve([hecke.l,hecke.y],[grand.r,grand.y]):
      curve([hecke.r,hecke.y-hecke.h*.24],[grand.l,grand.y+grand.h*.16]));
    edge('hecke','weil','is-case',mobile?
      curve([hecke.x,hecke.b],[weil.x,weil.t],true):
      curve([hecke.r,hecke.y],[weil.l,weil.y]));
    const passage=mobile?
      'M'+grand.x+' '+grand.b+' V'+(weil.y-10)+' q0 10 10 10 H'+(weil.l-1):
      'M'+grand.x+' '+grand.b+' V'+(weil.t-1);
    edge('grand','weil','induction',passage,current==='induction');
    if(current==='grand'||current==='weil')active.add('induction');
    wires.innerHTML=svg;
    const edges=note.querySelector('.edge-summary');
    if(edges)edges.textContent=connections.length?connections.join('. ')+'.':'';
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
      btn.setAttribute('aria-pressed',String(id===btn.dataset.route || (btn.dataset.route==='cm' && ['recovery','energy'].includes(id))));
    }
    note.innerHTML='<div><div class="tag">'+data.role+'</div><h3>'+data.title+'</h3></div>'+
      '<div><p>'+data.description+'</p><div class="map-links"></div></div>';
    note.querySelector('p').insertAdjacentHTML('afterend','<span class="sr-only edge-summary"></span>');
    document.getElementById('map-status').textContent=data.title;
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
      history.replaceState(history.state,'',id==='overview'?'#map':'#map/'+id);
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
  function readLink({detail:{hash,scroll}}){
    if(hash==='#map')choose('overview');
    if(hash.startsWith('#map/')){
      const id=hash.slice(5);
      if(Object.hasOwn(buttons,id)){
        choose(id);
        if(scroll)requestAnimationFrame(()=>{
          if(root.offsetHeight+80<innerHeight) root.scrollIntoView({block:'start',behavior:'instant'});
          else note.scrollIntoView({block:'end',behavior:'instant'});
        });
      }
    }
  }
  root.querySelectorAll('[data-js]').forEach(el=>el.removeAttribute('data-js'));
  choose('overview');
  document.documentElement.classList.add('map-live');
  addEventListener('guide:visit',readLink);
  const observer=new ResizeObserver(render);
  observer.observe(graph);
  document.fonts.ready.then(render);
})();
