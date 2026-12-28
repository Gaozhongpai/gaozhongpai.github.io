'use strict';
(() => {
  const { $, $$, grid, put } = TGFigure;

  // A field is a pair of bits. The cost is for the explicit split recipe.
  const names = ['A','B','C'], fields = 'abce', tiny = ['₁','₂'];
  const bit = id => fields[Math.floor(id/2)] + tiny[id%2];
  const wanted = task => [0, 1, 2*task+2, 2*task+3];
  let bits, picked=-1, priorRow=[];
  const slots = Array.from({length:8},(_,i)=>{
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.addEventListener('click',()=>{
      if(picked === i) picked=-1;
      else if(picked === -1 || (picked<4)===(i<4)) picked=i;
      else {
        [bits[picked],bits[i]]=[bits[i],bits[picked]];
        picked=-1;
      }
      renderBits();
    });
    $(i<4 ? '#rowbits' : '#colbits').append(btn);
    return btn;
  });
  function renderBits() {
    const row = bits.slice(0,4);
    slots.forEach((btn,i)=>{
      const id=bits[i];
      btn.classList.toggle('partner',picked!==-1 && (picked<4)!==(i<4));
      btn.textContent=bit(id);
      btn.dataset.field=fields[Math.floor(id/2)];
      btn.setAttribute('aria-pressed',picked===i);
      btn.setAttribute('aria-label',bit(id)+(i<4?', row bit':', column bit'));
    });
    put('bit-hint',picked===-1 ? 'Pick two bits on opposite lines to swap them.' :
        bit(bits[picked])+' selected. Pick any outlined bit to swap.');
    const counts = names.map((_,i)=>wanted(i).filter(b=>row.includes(b)).length);
    const fits = names.filter((_,i)=>counts[i]<=1).join('');
    $$('[data-pair]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.pair===fits));
    const changed=id=>priorRow.length>0 && row.includes(id)!==priorRow.includes(id);
    const moved=(n,i)=>priorRow.length>0 && wanted(i).filter(b=>priorRow.includes(b)).length!==n;
    $('#bit-bills').innerHTML=counts.map((n,i)=>
      '<div class="bill-row"><b>'+names[i]+'</b><div class="bill-bits">'+
      wanted(i).map(id=>'<span class="'+(row.includes(id)?'cross':'placed')+(changed(id)?' updated':'')+'">'+bit(id)+'</span>').join('')+
      '</div><div class="bill-amount '+(n<=1?'fits':'over')+(moved(n,i)?' updated':'')+'"><span>'+4**n+'</span> '+(n<=1?'fits':'over')+'</div></div>').join('');
    priorRow=row;
    put('bit-counts',counts.join(' + ')+' = '+counts.reduce((a,b)=>a+b)+' crossings. The budget allows 3.');
    put('bits-caption',fits.length===2 ? 'Readers '+fits[0]+' and '+fits[1]+' fit. '+names.find(x=>!fits.includes(x))+
       ' exceeds the limit. One hatched bit needs 4 products. Two need 16.' :
       (fits.length===1?'Only '+fits+' fits. ':'No reader fits. ')+
       'Each hatched bit multiplies the cost by four. Move both a bits into the column to help all three.');
    if(fits.length<2 && !row.some(x=>x<2)) {
      put('bits-caption','Only '+fits+' fits. Give a second reader one of its private bits back in the column.');
    }
  }
  function fitPair(pair) {
    const omitted = names.findIndex(x=>!pair.includes(x));
    const row = [2,4,6,2*omitted+3];
    bits = row.concat([0,1,3,5,7].filter(i=>!row.includes(i)));
    picked=-1;
    renderBits();
  }
  $$('[data-pair]').forEach(btn=>btn.onclick=()=>fitPair(btn.dataset.pair));
  $('#bits-reset').onclick=()=>fitPair('AB');
  fitPair('AB');

  // The row begins with (b_1,c_1,e_1). Its last prefix bit nominates A
  // or B. The shared layout can instead omit C on any of the eight strips.
  let schedule=255;
  const gridEl=$('#switch-grid');
  const strips=Array.from({length:8},(_,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='strip';
    btn.addEventListener('click',()=>{schedule^=1<<i;renderSwitch();});
    gridEl.append(btn);
    return btn;
  });
  function renderSwitch(){
    const loss=[0,0,0];
    strips.forEach((btn,i)=>{
      const omit = schedule&(1<<i) ? 2 : i%2;
      loss[omit]++;
      const label=i.toString(2).padStart(3,'0');
      btn.setAttribute('aria-label','Strip '+label+'. Skips '+names[omit]+'. Switch to skipping '+names[omit===2?i%2:2]+'.');
      btn.dataset.skip=names[omit];
      btn.innerHTML='<span>'+label+'</span>'+names.map((_,j)=>
        '<b aria-hidden="true" class="'+(j===omit?'missed':'kept')+'">'+(j===omit?'×':'✓')+'</b>').join('');
    });
    $$('[data-schedule]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.schedule)===schedule));
    names.forEach((name,j)=>{
      const key=name.toLowerCase();
      put('miss-'+key,loss[j]+'/8');
      const bar=$('#bar-'+key);
      bar.style.width=(12.5*loss[j])+'%';
      bar.classList.toggle('beyond',loss[j]>3);
    });
    const worst=Math.max(...loss);
    put('worst',worst+'/8');
    const note=worst===3 ? 'Balanced. Eight skips among three readers force someone to miss at least three. Nobody misses more.' :
      worst===8 ? 'A and B get every strip. C gets none. Switch a few strips to give C a turn.' :
      'The hardest hit '+(loss.filter(x=>x===worst).length===1?'reader misses ':'readers each miss ')+worst+
      ' strips. Can you get the worst loss down to 3/8?';
    put('switch-caption',note);
  }
  $$('[data-schedule]').forEach(btn=>btn.onclick=()=>{schedule=Number(btn.dataset.schedule);renderSwitch();});
  renderSwitch();
})();
