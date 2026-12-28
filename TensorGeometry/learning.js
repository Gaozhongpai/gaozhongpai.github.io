'use strict';
(() => {
  const { $, $$, blue, rust, ink, t, path, dot, seg, put, direct } = TGFigure;

  function signValue(){
    const prob=Number($('#confidence').value), h=(prob-50)/50;
    const gains=[h*h,Math.max(0,2*h-1)];
    const percentage=v=>Number((v*100).toFixed(2))+'%';
    const xx=p=>68+464*p, yy=a=>206-180*a;
    let graph='';
    [0,.5,1].forEach(v=>{
      graph+=seg(xx(0),yy(v),xx(1),yy(v))+t(56,yy(v)+5,percentage(v),'','end');
      graph+=t(xx(v),232,percentage(.5+.5*v));
    });
    function curve(fn) {
      return Array.from({length:101},(_,i)=>(i===0?'M':'L')+xx(i/100)+' '+yy(fn(i/100))).join(' ');
    }
    graph+=seg(xx(h),yy(0),xx(h),yy(1),ink,1,'4 5');
    graph+=path(curve(x=>x*x),blue,3.2);
    graph+=path(curve(x=>Math.max(0,2*x-1)),rust,2.6,'none','stroke-dasharray="8 5"');
    graph+=dot(xx(h),yy(gains[0]),7,blue)+dot(xx(h),yy(gains[1]),4.8,rust);
    graph+=t(85,48,'Error saved','large-tag','start');
    $('#sign-svg').innerHTML=graph;
    $('#sign-svg').setAttribute('aria-label','At '+prob+'% confidence real predictions save '+percentage(gains[0])+', integer predictions save '+percentage(gains[1])+'.');
    put('sign-probability',prob+'%');put('real-gain',percentage(gains[0]));put('int-gain',percentage(gains[1]));
    put('sign-caption',prob===50?'A fair guess saves nothing. Both readers predict zero.':
        prob===100?'The sign is known. Both readers recover every product.':
        'The real reader uses '+h.toFixed(2)+'. '+(prob<75?'The integer reader still does best by predicting zero.':
         prob===75?'For the integer reader, zero and one tie.':'The integer reader rounds up to one.'));
  }
  $$('[data-chance]').forEach(btn=>btn.onclick=()=>{
    $('#confidence').value=btn.dataset.chance;
    signValue();
  });
  $('#confidence').oninput=signValue;
  $('#sign-reset').onclick=()=>{$('#confidence').value=90;signValue();};
  signValue();

  direct($('#sign-svg'),x=>{
    $('#confidence').value=50+50*(x-68)/464;
    signValue();
  });
})();
