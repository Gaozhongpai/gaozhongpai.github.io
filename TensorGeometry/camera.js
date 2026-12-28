'use strict';
(() => {
  const { $, $$, blue, rust, ink, t, path, dot, seg, put, fmt, text, direct } = TGFigure;

  // Section 9. With c = 1/2, the three optimal codes at equal task weights
  // are a constant, agreement, and the number of bright lights.
  // Compare a single message with two separately optimized messages.
  // The number of possible values is a limit per message, never a sum.
  let shared=true, alphabet;
  const lights=[[1,1],[1,0],[0,1],[0,0]];
  const tone = v=>v===.5?'#b9c1c4':v===1/3?'#8296a2':v?'#ffc06a':'#253f53';
  const saved=[ [0,0,0,0], [1,0,0,1], [2,1,1,0] ];
  const heights=[ [121], [164,78], [190,121,52] ];
  // Decode by taking conditional means. For these optimal codes the pixel
  // means are affine in the message even with three different values.
  const scenes=lights.map(([a,b])=>[4*a+2*b-3,2*a+4*b-3]);
  const energy=scenes.flat().reduce((s,x)=>s+x*x,0);
  function evaluate(imageCodes,answerCodes){
    let picture=0,answer=0;
    const rows=scenes.map((pixels,j)=>{
      const image=imageCodes[j], reply=answerCodes[j];
      const images=scenes.filter((_,k)=>imageCodes[k]===image);
      const replies=lights.filter((_,k)=>answerCodes[k]===reply);
      const avg=pixels.map((_,k)=>images.reduce((s,v)=>s+v[k],0)/images.length);
      const prob=replies.filter(([a,b])=>a===b).length/replies.length;
      const correct=lights[j][0]===lights[j][1]?prob:1-prob;
      picture+=pixels.reduce((s,x,k)=>s+(x-avg[k])**2,0)/energy;
      answer-=Math.log2(correct)/lights.length;
      return {image,reply,level:50+12.5*avg[0],verdict:prob===1?'Yes':prob===0?'No':'50%'};
    });
    return {rows,picture,answer,loss:(picture+answer)/2};
  }
  let sample=0;
  const lampsFor=j=>'<span class="light-pair" aria-hidden="true">'+
    lights[j].map(v=>'<i class="'+(v?'lit':'')+'"></i>').join('')+'</span>';
  const lightNames=lights.map(row=>row.map(v=>v?'bright':'dim').join(', '));
  const inputs=lights.map((_,j)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.setAttribute('aria-label',lightNames[j]);
    btn.innerHTML=lampsFor(j);
    btn.onclick=()=>{sample=j;compareCameras();};
    $('#pair-scenes').append(btn);
    return btn;
  });
  function wire(split) {
    const line='M50 0V30',fork='M50 0C50 18 25 9 25 30 M50 0C50 18 75 9 75 30';
    return '<svg class="wire" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="'+
      (split==='fork'?fork:split==='two'?'M25 0V30 M75 0V30':line)+'"/></svg>';
  }
  function drawRoute(selector,model,common) {
    const card=$(selector);
    const row=model.rows[sample];
    const imageRule=['Fixed','Both bright?','Bright count'][alphabet-1];
    const answerRule=alphabet===1?'Fixed':'Equal?';
    const node=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
    const message=common?node(alphabet===2?answerRule:imageRule,row.image):
      node(imageRule,row.image)+node(answerRule,row.reply);
    card.querySelector('.trace').innerHTML=
      '<div class="lamp-case" role="img" aria-label="'+lightNames[sample]+'">'+lampsFor(sample)+'</div>'+
      wire(common?'one':'fork')+'<div class="sent">'+message+'</div>'+wire(common?'fork':'two')+
      '<div class="decoded"><div><span>Image</span><div class="preview-pixels" role="img" aria-label="Both pixels at '+row.level+'% brightness" style="--level:'+row.level+'%"><i></i><i></i></div></div>'+
      '<div><span>Equal?</span><b>'+row.verdict+'</b></div></div>'+
      '<div class="errors"><span>Loss '+fmt(model.picture)+'</span><span>Loss '+fmt(model.answer)+'</span></div>';
    card.querySelector('.terms').textContent='('+fmt(model.picture)+' + '+fmt(model.answer)+') / 2';
    card.querySelector('.average strong').textContent=fmt(model.loss);
  }
  function compareCameras(){
    const values=saved[alphabet-1];
    const separate=evaluate(alphabet===2?[1,0,0,0]:values,saved[Math.min(alphabet-1,1)]);
    const joint=evaluate(values,values);
    inputs.forEach((button,j)=>button.setAttribute('aria-pressed',String(sample===j)));
    drawRoute('.camera .private',separate,false);
    drawRoute('.camera .joint',joint,true);
    const gap=joint.loss-separate.loss;
    $('#difference').firstChild.nodeValue=fmt(joint.loss)+' − '+fmt(separate.loss)+' = ';
    put('gap',fmt(gap));
    put('allowance',[
      'Every message is 0. There is no way to tell scenes apart.',
      'Each message is one bit, either 0 or 1. Try moving from 2 to 3 values.',
      'Each message can now be 0, 1 or 2. That’s enough to count the bright lights.'
    ][alphabet-1]);
    put('code-meaning',[
      'The fixed 0 carries no information.',
      'For each question, 1 means yes and 0 means no.',
      'The shared message counts bright lights. A count of 1 means the two lights differ.'
    ][alphabet-1]);
    put('why-gap',[
      'Both setups guess gray and give a 50% chance of equal brightness. They do equally badly.',
      'Sharing keeps the answer perfect but raises image error from 0.40 to 1.00. The two tasks count equally, so the extra loss is 0.60 / 2 = 0.30.',
      'The count gives the best image and the right answer. With 0 or 2 bright lights the answer is yes. With 1 it’s no. Both setups still lose 0.05, so sharing adds nothing.'
    ][alphabet-1]);
  }
  function save(size) {
    alphabet=size;
    const i=size-1, mid=heights[i], groups=saved[i];
    const truth=[['50%'],['No','Yes'],['Yes','No','Yes']][i];
    const note=(shared ? [
      'One possible value conveys nothing. One reader sees gray and the other gives a 50% chance of a match.',
      'One message replaces two, each limited to two values. Bright and dim pairs now share a code. The picture turns gray, but the answer stays correct.',
      'Counting bright lights lets both readers do as well as they could separately. The picture still loses which light was on.'
    ] : [
      'Even with a message each, one possible value tells the readers nothing.',
      'One message singles out the brightest scene. The other records whether the lights match. The picture improves and the answer stays perfect.',
      'One message counts the bright lights. The other records a match. Sharing the count would work just as well.'
    ])[i];
    const lamps=shared?70:285;
    const imageCodes=(!shared && size===2)?[1,0,0,0]:groups;
    const answerCodes=shared?groups:saved[Math.min(i,1)];
    const labels=shared?truth:size===1?['50%']:['No','Yes'];
    const pixels=shared?(size===3?[0,.5,1]:size===2?[.5,.5]:[.5]):
      (size===3?[0,.5,1]:size===2?[1/3,1]:[.5]);

    let s=t(lamps,20,'Lights');
    lights.forEach((pair,j)=>{
      s+='<rect class="lamp-row" data-light-row="'+j+'" x="'+(lamps-40)+'" y="'+(31+j*46)+'" width="80" height="42" rx="21" fill="#f0f6f7" stroke="'+blue+'" stroke-width="1.8"/>';
      pair.forEach((v,k)=>{
        const x=lamps-17+34*k,y=52+j*46;
        s+=dot(x,y,13,tone(v),v?'#e4a854':'#253f53',1);
        if(v) s+=dot(x-4,y-4,4,'#ffdf9f','none');
      });
    });
    const record=(pos,dir,codes,ys)=>{
      const start=lamps+dir*38, end=pos-dir*21;
      codes.forEach((index,j)=>{
        const y=52+j*46, v=ys[index];
        s+=path('M'+start+' '+y+'C'+(start+dir*46)+' '+y+' '+(end-dir*37)+' '+v+' '+end+' '+v,
          ys.length>1 && index!==1?'#bf5d39':blue,2.3,'none','opacity=".78"');
      });
      ys.forEach((y,j)=>{
        s+=dot(pos,y,19,ys.length>1 && j!==1?rust:blue,'none')+t(pos,y+6.5,String(j),'code');
      });
    };
    const arrow=(start,end,y)=>{
      const step=end>start?-6:6;
      s+=seg(start,y,end,y,'#99adb0',1.8)+path('M'+(end+step)+' '+(y-5)+'l'+(-step)+' 5 '+step+' 5','#849ca2',1.8);
    };
    const picture=(x,y,v)=>{
      for(const delta of [-27,1]){
        s+='<rect x="'+(x+delta)+'" y="'+(y-13)+'" width="26" height="26" rx="4" fill="'+tone(v)+'"/>';
      }
    };
    if(shared) {
      s+=t(252,20,'One message')+t(416,20,'Picture')+t(529,20,'Match?');
      record(252,1,groups,mid);
      mid.forEach((y,j)=>{
        arrow(274,373,y);picture(416,y,pixels[j]);
        s+=t(529,y+5,truth[j],'large-tag');
      });
    } else {
      s+=t(44,20,'Picture')+t(146,20,'Code 1')+t(424,20,'Code 2')+t(526,20,'Match?');
      record(146,-1,imageCodes,mid);
      mid.forEach((y,j)=>{
        arrow(124,81,y);
        picture(44,y,pixels[j]);
      });
      const a=Math.min(i,1);
      record(424,1,answerCodes,heights[a]);
      heights[a].forEach((y,j)=>{
        arrow(446,487,y);
        s+=t(526,y+5,labels[j],'large-tag');
      });
    }
    $('#camera-svg').innerHTML=s;
    $('#camera-svg').setAttribute('aria-label',note);
    $('.camera').dataset.mode=shared?'shared':'separate';
    // One source of truth for the optical illustration and Figure 1.
    const rows=lights.map(([top,bottom],j)=>({
      top,bottom,image:imageCodes[j],answer:answerCodes[j],
      pixel:pixels[imageCodes[j]],verdict:labels[answerCodes[j]]
    }));
    document.dispatchEvent(new CustomEvent('tg-camera',{detail:{shared,rows}}));
    compareCameras();
    put('camera-caption',note);
    $$('[data-s]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.s)===size));
    $$('[data-mode-choice]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.modeChoice==='shared')===shared));
  }
  $$('[data-s]').forEach(b=>b.onclick=()=>save(+b.dataset.s));
  $$('[data-mode-choice]').forEach(b=>b.onclick=()=>{shared=b.dataset.modeChoice==='shared';save(alphabet);});
  save(2);

  const h = .75 * Math.log2(3) - .5, tie = h/(h+.6);
  const losses = w => [.4*w, Math.min(w, .4*w + (1-w)*h)];
  function weight(w) {
    const x = a=>45+498*a, y = b=>207-b*286;
    const [individual,joint] = losses(w), gap = joint-individual;
    let s = '';
    [0,.2,.4,.6].forEach(v=>{s+=seg(x(0),y(v),x(1),y(v))+t(33,y(v)+5,text(v),'','end');});
    [0,.25,.5,.75,1].forEach(v=>{s+=t(x(v),235,text(v*100)+'%');});
    s+=path('M45 207L'+x(tie)+' '+y(tie)+'L543 '+y(.4)+'Z','none',0,'#fae9dd');
    s+=seg(45,207,x(tie),y(tie),rust,3)+seg(x(tie),y(tie),543,y(.4),rust,3);
    s+=seg(45,207,543,y(.4),blue,3);
    s+=t(x(.74),y(.65),'Shared','large-tag rust')+t(x(.68),y(.15),'Separate','large-tag blue');
    s+=seg(x(w),20,x(w),207,'#899ba3',1,'4 4')+seg(x(w),y(joint),x(w),y(individual),ink,2.5);
    s+=dot(x(w),y(individual),6,blue)+dot(x(w),y(joint),6,rust);
    $('#weight-svg').innerHTML = s;
    const chosen = Math.abs(w-tie)<1e-8 ? 'The two best codes tie.' : w<tie ? 'Save whether the lights match.' : 'Single out the brightest or the dimmest scene.';
    put('weight-val',(w*100).toFixed(1)+'%');
    put('weight-caption',chosen+' Shared loss '+joint.toFixed(3)+', separate loss '+individual.toFixed(3)+'. The sharing cost is '+gap.toFixed(3)+'.');
  }
  $('#weight').addEventListener('input',e=>weight(+e.target.value));
  $('#tie').addEventListener('click',()=>{ $('#weight').value=tie; weight(tie); });
  weight(+$('#weight').value);

  direct($('#weight-svg'),x=>{
    const w=$('#weight');
    w.value=(x-45)/498;
    weight(Number(w.value));
  });
})();
