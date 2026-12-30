/* Vector diagrams are drawn in an isotropic 760 × 520 coordinate system.
   All mathematical labels, curves, meshes and individual data points are local. */
const Figures = (() => {
 const pi=Math.PI,tau=pi*2, {sin,cos,sqrt,abs,round,min,max}=Math;
 const B='#124aba',D='#103784',R='#d54925',K='#132a4f',Q='#526780',G='#b0c5df',L='#d2deed',W='#fbfcfe';
 const clamp=(x,a=0,b=1)=>max(a,min(b,x));
 const fmt=x=>String(x).replace('-','−');
 const mix=(a,b,t)=>a+(b-a)*t, ease=x=>{let t=clamp(x);return t*t*(3-2*t)};
 const sans='DM,"PingFang SC","Microsoft YaHei",sans-serif',serif='Serif,"Times New Roman",serif';
 let c,rect,ratio,scale,offX,offY,mobile,canvas,hits=[],labelSize;
 function resize(el){
   canvas=el;rect=el.getBoundingClientRect();
   if(!rect.width || !rect.height)return;
   Reciprocity.invalidate();
   ratio=min(3, max(1.35,window.devicePixelRatio||1));
   const w=round(rect.width*ratio),h=round(rect.height*ratio);
   if(el.width!==w||el.height!==h){el.width=w;el.height=h}
   c=el.getContext('2d');scale=min(rect.width/760,rect.height/520);
   offX=(rect.width-scale*760)/2;offY=(rect.height-scale*520)/2;
   mobile=scale<.70;labelSize=clamp(13.5/scale,17,28);
 }
 function path(pts,col,width=1,dash=[],close=false,fill=null){
   c.beginPath(); c.moveTo(pts[0][0],pts[0][1]);
   for(let j=1;j<pts.length;j++)c.lineTo(pts[j][0],pts[j][1]);
   if(close)c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}
   if(col){c.strokeStyle=col;c.lineWidth=width;if(dash.length)c.setLineDash(dash);c.stroke();if(dash.length)c.setLineDash([])}
 }
 function line(x,y,X,Y,col=G,w=1,d=[]){path([[x,y],[X,Y]],col,w,d)}
 function dot(x,y,r=4,col=B,edge,w=1){c.beginPath();c.arc(x,y,r,0,tau);if(col){c.fillStyle=col;c.fill()} if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
 function halo(x,y,col,r=7){
   dot(x,y,r*2.45,col+'20');dot(x,y,r+1,col,'#fff',2.5);
 }
 function text(t,x,y,size=19,col=K,align='center',font=sans,wt=500,back=false){
   c.save();c.textAlign=align;c.textBaseline='middle';c.font=wt+' '+size+'px '+font;
   if(back){c.lineWidth=6;c.strokeStyle=W;c.strokeText(t,x,y)}
   c.fillStyle=col;c.fillText(t,x,y);c.restore();
 }
 function formula(t,x,y,size=30,col=K,align='center',weight=500){text(t,x,y,max(size,labelSize),col,align,serif,weight,true)}
 function caption(t,x,y,col=Q,align='center',size=17,weight=500){text(t,x,y,max(size,labelSize),col,align,sans,weight,true)}
 function arc(x,y,r,a,b,col,w=1.5,dash=[]){c.beginPath();c.arc(x,y,r,a,b,b<a);c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([])}
 function arrow(x,y,X,Y,col=B,w=2.5,head=11){
   line(x,y,X,Y,col,w);const u=Math.atan2(Y-y,X-x);
   path([[X-head*cos(u+.46),Y-head*sin(u+.46)],[X,Y],[X-head*cos(u-.46),Y-head*sin(u-.46)]],col,w,[],true,col)
 }
 function cubic(p0,p1,p2,p3,t){
   let u=1-t; return [0,1].map(n=>u*u*u*p0[n]+3*u*u*t*p1[n]+3*u*t*t*p2[n]+t*t*t*p3[n])
 }
 function curve(pts,col,w=2,dash=[]){
   c.beginPath();c.moveTo(...pts[0]);c.bezierCurveTo(...pts[1],...pts[2],...pts[3]);c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([])
 }
 function mark(x,y,s=5){line(x-s,y,x+s,y,'#98afd3',1.25);line(x,y-s,x,y+s,'#98afd3',1.25)}
 function axis(X,Y,r){
   line(X-r-20,Y,X+r+20,Y,G,1.3);line(X,Y-r-20,X,Y+r+20,G,1.3);
   for(let j=0;j<48;j++){
     let u=j*tau/48, p=r+((j%4)?4:9);
     line(X+r*cos(u),Y+r*sin(u),X+p*cos(u),Y+p*sin(u),G,j%4?1:1.6)
   }
   dot(X,Y,r,null,'#8eaacf',1.6);dot(X,Y,3,K);
 }
 function screenPoint(event){
   const rect=canvas.getBoundingClientRect();
   return [(event.clientX-rect.left-offX)/scale,(event.clientY-rect.top-offY)/scale];
 }
 function hit(event){
   const [x,y]=screenPoint(event);
   for(const area of hits)if(x>=area.x&&x<=area.X&&y>=area.y&&y<=area.Y)return area.value;
   return null;
 }
 function addHit(x,y,X,Y,value){hits.push({x,y,X,Y,value})}
 const nt=144,mt=64;
 const sins=Array.from({length:mt+1},(_,i)=>sin(i*tau/mt)),coss=Array.from({length:mt+1},(_,i)=>cos(i*tau/mt));
 const shades=Array.from({length:101},(_,i)=>'rgb('+round(249-i*.97)+','+round(252-i*.66)+','+round(255-i*.15)+')');
 /* Orthographic image of a torus, clipped by the sign of the normal.
    Sort visible strips back to front; the two basic cycles use the same camera. */
 function torus(s,t,progress,transport){
   const R0=1.55,r=.619,rot=s.spin, elev=s.tilt, roll=s.roll;
   const se=sin(elev),ce=cos(elev),sr=sin(roll),cr=cos(roll);
   const limit=R0*Math.hypot(sr,se*cr)+r;
   const zoom=transport?124:min(151,222/limit), cx=transport?304:381,cy=transport?259:255;
   const proj=(cu,su,cv,sv)=>{
     let d=R0+r*cv, x=d*cu,y=-d*su*se-r*sv*ce,z=-d*su*ce+r*sv*se;
     return [cx+zoom*(x*cr-y*sr),cy+zoom*(x*sr+y*cr),z,-cv*su*ce+sv*se,cv*cu,sv];
   };
   const uv=(u,v)=>proj(cos(u+rot),sin(u+rot),cos(v),sin(v));
   const a=u=>uv(u,.38*pi), b=v=>uv(-.26*pi,v);
   if(!transport){
     for(const [x,y] of [[61,98],[704,398],[127,429],[604,48]])mark(x,y,5);
     // Two construction lines make the slope of the projection visible.
     line(31,cy-350*sr/cr,728,cy+347*sr/cr,'#b6c9e4',1,[6,7]);
     line(cx+218*sr,cy-218*cr,cx-218*sr,cy+218*cr,'#b6c9e4',1,[6,7])
   }
   const rows=[], faces=[];
   for(let i=0;i<=nt;i++){
     const u=i/nt*tau+rot,cu=cos(u),su=sin(u);
     let v=[];for(let j=0;j<=mt;j++)v.push(proj(cu,su,coss[j],sins[j]));rows.push(v)
   }
   for(let i=0;i<nt;i++){
     let f=rows[i],g=rows[i+1];
     for(let j=0;j<mt;j++){
       let A=f[j],B=g[j],C=g[j+1],D=f[j+1],
        vis=(A[3]+B[3]+C[3]+D[3])*.25;
       if(vis<-.014)continue;
       let dep=(A[2]+C[2])*.5;
       let shadow= 19+39*(1-vis)**2 + A[4]*12 - A[5]*12 - coss[j]*16 - dep*2;
       faces.push([dep,i,j,clamp(round(shadow),0,100)]);
     }
   }
   faces.sort((a,b)=>a[0]-b[0]);
   const meshColor=transport?'rgba(42,85,172,.52)':'rgba(21,69,163,.69)';
   for(const f of faces){
      let i=f[1],j=f[2],a=rows[i][j],b=rows[i+1][j],d=rows[i][j+1],e=rows[i+1][j+1];
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(e[0],e[1]);c.lineTo(d[0],d[1]);c.closePath();
      c.fillStyle=shades[f[3]];c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=1.08;c.stroke();
   }
   // A ray from the surface towards the viewer can meet the tube once
   // more on the other side of the hole. Test a cubic after removing t=0.
   function visible(P){
     const X=((P[0]-cx)*cr+(P[1]-cy)*sr)/zoom,
       Y=(-(P[0]-cx)*sr+(P[1]-cy)*cr)/zoom,Z=P[2];
     if(P[3]<-.001)return false;
     const B=X*X+Y*Y+Z*Z+R0*R0-r*r;
     // F(t)=t * (t³ + 4 Z t² + b t + c).
     const b=4*Z*Z+2*B-4*R0*R0*ce*ce,
           k=4*Z*B-8*R0*R0*ce*(Y*se+Z*ce),det=16*Z*Z-3*b;
     if(det<=0)return true;
     const u=(-4*Z+sqrt(det))/3;
     return u<=0||((u+4*Z)*u+b)*u+k>-.00001;
   }
   function visiblePath(points,ink,thick,hidden=false){
     c.beginPath();let on=false;
     for(let i=0;i<points.length;i++){
       let P=points[i],pass=P[6]??(P[6]=visible(P));
       if(pass===hidden){on=false;continue}
       if(on)c.lineTo(P[0],P[1]);else c.moveTo(P[0],P[1]);on=true
     }
     c.lineWidth=thick;c.strokeStyle=ink;c.stroke();
   }
   for(let i=0;i<nt;i+=2)visiblePath(rows[i],meshColor,i%6===0?1.11:.70);
   for(let j=0;j<mt;j+=2)visiblePath(rows.map(r=>r[j]),meshColor,j%8===0?1.05:.72);
   // Exact silhouette along tangencies of a moving circular section.
   for (const sign of [0,pi]){
     let p=[];
     for(let i=0;i<=360;i++){
       const u=tau*i/360,v=Math.atan2(sin(u+rot)*ce,se)+sign;
       const a=uv(u,v);a[3]=0;p.push(a)
     }
     visiblePath(p,'#1f489a',1.45)
   }
   function cycle(fn,color,main){
     const points=Array.from({length:351},(_,j)=>fn(j*tau/350));
     c.setLineDash([5,6]);visiblePath(points,color+(main?'9e':'45'),main?2.1:1.3,true);c.setLineDash([]);
     if(main)visiblePath(points,'#ffffffdb',6.1);
     visiblePath(points,color+(main?'':'70'),main?3.7:1.9);
     return points
   }
   const A=cycle(a,B,!transport||s.loop==='a'),M=cycle(b,R,!transport||s.loop==='b');
   function traveller(P,color){const v=visible(P);if(v)halo(P[0],P[1],color,7.5);else dot(P[0],P[1],6,W,color,2)}
   if(!transport){
     traveller(a(t*.48-1.7),B);traveller(b(t*.84+.7),R);
     const left=A.reduce((p,u)=>p[0]<u[0]?p:u);
     // Pin the leader to the nearest exterior quadrant, even after a full turn.
     const mid=b(0),side=mid[0]<cx?-1:1,level=mid[1]<cy?-1:1;
     const visibleM=M.filter(P=>P[6]);
     const score=P=>side*P[0]*.82+level*P[1];
     const right=(visibleM.length>0?visibleM:M).reduce((p,u)=>score(p)>score(u)?p:u);
     const Lx=clamp(left[0]-38,36,120),Ly=clamp(left[1]-76,56,400);
     path([[left[0],left[1]],[Lx+8,Ly+8],[Lx-10,Ly+8]],B,1.6);dot(left[0],left[1],3.2,B);
     formula('a',Lx,Ly-15,31,B,'center','italic 500');
     let rx=clamp(right[0]+side*95,38,726),ry=clamp(right[1]+level*76,45,461);
     if(side<0&&Math.abs(rx-Lx)<78&&Math.abs(ry-Ly)<112)ry=clamp(Ly+138,50,466);
     if(ry>416&&rx>490)rx=722;
     path([[right[0],right[1]],[rx-side*13,ry],[rx+side*10,ry]],R,1.6);dot(right[0],right[1],3.2,R);
     formula('b',rx,ry+level*21,33,R,'center','italic 500');
     formula('E(ℂ) ≃ ℂ / Λ',670,474,26,K,'right','italic 500')
   }else{
     let aSide=s.loop==='a', phase=(aSide?.5:1)*pi*progress,
         pos=(aSide?a:b)(tau*progress+(aSide?-.26:.38)*pi);
     const col=aSide?B:R,X=629,Y=246;
     line(pos[0],pos[1],X,Y,col+'80',1.8,[5,6]);halo(pos[0],pos[1],col);
     formula('x',pos[0]+10,pos[1]-22,26,col,'left','italic 500');
     c.save();c.globalAlpha=.99;dot(X,Y,83,W);c.restore();
     caption(tr('纤维中的向量','Fiber vector'),X,Y-127);
     axis(X,Y,64);line(X,Y,X+64,Y,'#9aaccc',2.1,[5,4]);arc(X,Y,28,0,-phase,col,2);
     arrow(X,Y,X+64*cos(phase),Y-64*sin(phase),col,3.6,12);
     formula(round(phase*180/pi)+'°',X,Y+106,31,col);
   }
 }
 function grid(s,t){
   const {p,points,columns}=Models.count(s.curve,s.p),m=Models.curves[s.curve];
   const size=342,dx=size/(p-1),ox=177,oy=425;
   formula(m.eq,381,28,m.eq.length>19?27:31,K);
   for(let j=0;j<p;j++){
     let x=ox+dx*j,y=oy-dx*j;
     line(x,oy-size-13,x,oy+13,L,p>18?.9:1.5);line(ox-13,y,ox+size+13,y,L,p>18?.9:1.5);
     const spacing=p>18?5:p>10?2:1;
     if(j%spacing===0){
       caption(j.toString(),x,oy+37);caption(j.toString(),ox-32,y)
     }
     if(j===s.column) {line(x,oy-size-8,x,oy+8,'#2554b41b',clamp(dx*.72,9,34));line(x,oy-size-11,x,oy+11,B,1.55)}
     addHit(x-dx*.5-1,oy-size-20,x+dx*.5+1,oy+20,j)
   }
   formula('x',ox+size+38,oy,23,Q,'center','italic 500');formula('y',ox,oy-size-23,23,Q,'center','italic 500');
   for(let x=0;x<p;x++)for(let y=0;y<p;y++)dot(ox+x*dx,oy-y*dx,p>18?1.25:2.3,'#becde1');
   for(const [x,y] of points){
     let X=ox+x*dx,Y=oy-y*dx,r=clamp(dx*.30,3.7,8.5);
     if(x===s.column)dot(X,Y,r*1.85,'#1d58ce30');
     dot(X,Y,r,B,W,1.4);
   }
   const X=642;
   caption(tr('平面解','Affine'),X,94);
   formula(points.length,X,135,40,B);
   caption(tr('无穷远点','At infinity'),X,191);
   formula('+ 1',X,229,36,R);
   if(!s.timed||s.cue>=3){
     const trace=p-points.length;
     line(X-64,270,X+64,270,G,1);
     caption('Frobenius',X,304,K);
     for(const side of [-1,1]){
       const x=X+side*67;
       path([[x-side*10,331],[x,331],[x,417],[x-side*10,417]],K,2.4)
     }
     for(const [x,y,n,col] of [[-32,354,0,R],[28,354,-p,Q],[-32,394,1,Q],[28,394,trace,R]]){
       formula(fmt(n),X+x,y,29,col);
     }
     formula('Tr = '+fmt(trace),X,453,28,R)
   }
   let {rhs,ys}=columns[s.column];
   caption('x = '+s.column+'      '+(ys.length?'y = '+ys.join(tr(' 或 ',' or ')):tr('没有解','no solution')),360,500,B,'center',20);
 }
 function fourier(s,t){
   const a=Models.curves[s.curve].a,p=s.p;
   const X=46,Y=339,dx=22,y0=127,z=.90,maxA=max(...a.map(Math.abs));
   const top=Y-107;
   let wave=[],single=[],M=0;
   for(let k=0;k<=500;k++){
      let h=k/500*tau,value=0;
      for(let i=1;i<=31;i++)value+=a[i]*(z**i)*cos(h*i);
      M=max(M,abs(value));wave.push(value);
      single.push(a[p]*(z**p)*cos(p*h))
   }

   caption(tr('模形式的实部 · 前 31 项','Modular form · real part, first 31 terms'),380,28);
   line(X,y0,X+30*dx,y0,L,1.5);
   const lineUp=(w,i)=>[X+30*dx*i/500,y0-70*w/M];
   path(wave.map(lineUp),B,2.7);path(single.map(lineUp),R,1.8);
   let k=round(500*(.5+.48*sin(t*.68-1)));
   const [x,y]=lineUp(wave[k],k);
   line(x,y0,x,y,'#4c73b3',1,[4,5]);dot(x,y,5.2,B,W,2);
   const hscale=95/maxA;
   line(X-16,Y,X+30*dx+16,Y,G,1.4);
   for(let j=1;j<=31;j++){
      let x=X+(j-1)*dx,y=Y-a[j]*hscale;
      const active=j===p,col=active?R:(a[j]===0?'#99abc5':B);
      if(active){
         line(x,top-12,x,Y+110,'#e35b331c',19);line(x,top,x,Y+103,'#d86748',1.1,[4,5])
      }
      line(x,Y,x,y,col,active?4:2);
      dot(x,y,active?7:a[j]===0?2.7:4.1,col,active?W:null,2);
      if(j===p||([1,5,11,17,23,31].includes(j)&&abs(j-p)>1))caption(j,x,472,active?R:Q);
      if([3,5,7,13,17,19,23,29,31].includes(j))addHit(x-11,top,x+11,487,j);
   }
   const sx=X+(p-1)*dx;
   formula('a'+String(p).replace(/\d/g,n=>'₀₁₂₃₄₅₆₇₈₉'[n])+' = '+fmt(a[p]),clamp(sx,120,635),a[p]>0?Y+74:Y-73,29,R);
   caption(tr('傅里叶系数','Fourier coefficients'),380,506)
 }
 function primeOrbits(s,t){
   const {p,theta,period}=Models.orbit(s.curve,s.p);
   if(s.orbit===3){archipelago(s,t);return}
   const laps=s.orbit,oneLap=2.65*period,run=oneLap*laps;
   const step=s.orbitStatic&&s.orbitTime===0?laps:s.timed?clamp(s.orbitTime/oneLap,0,laps):clamp((s.orbitTime%(run+2))/oneLap,0,laps);
   const angle=step*theta,final=theta*laps;
   const X=609,Y=244,r=90;
   const f=u=>{
      const rho=1+.117*cos(u*3+.45)-.059*sin(2*u);
      return [241+185*rho*cos(u)-19*sin(u),248-134*rho*sin(u)-60*cos(u)+6*cos(4*u)];
   };
   const poly=Array.from({length:401},(_,k)=>f(k/400*tau));
   const grad=c.createLinearGradient(0,90,0,418);
   grad.addColorStop(0,'#3461b633');grad.addColorStop(.52,'#7b9bdb28');grad.addColorStop(1,'#19378545');
   path(poly,'#708ec3',35,[],true);path(poly,'#f7faff',32.7,[],true);path(poly,grad,32.3,[],true);
   for(let j=0;j<96;j++){
      const u=j*tau/96, [x,y]=f(u),[a,b]=f(u+.02),d=Math.hypot(a-x,b-y),w=(j%6===0?15:8);
      line(x+(b-y)*w/d,y-(a-x)*w/d,x-(b-y)*w/d,y+(a-x)*w/d,j%6===0?'#7897cb':'#9db7dc',1)
   }
   path(poly,B,2.5,[],true);
   if(step>1)path(poly,'#7d73ae',3.2,[],true);
   let f0=step>1?step-1:step;
   const traced=poly.slice(0,Math.ceil(400*f0));traced.push(f(tau*step));
   if(traced.length>1)path(traced,R,3.3);
   const [x,y]=f(tau*step),base=f(0);
   dot(...base,6,W,B,2.2);
   arrow(x,y,x+56*cos(angle),y-56*sin(angle),R,3.5,12);halo(x,y,K,6.7);
   formula('p = '+p,231,230,42,K,'center','italic 500');
   formula('log '+p+' ≈ '+num(period,2),226,280,25,D);
   caption(tr('闭轨模型','Orbit model'),224,37,K,'center',20);
   caption(laps===1?tr('一圈后','After one lap'):tr('两圈后','After two laps'),X,74,K,'center',20);
   axis(X,Y,r);arc(X,Y,r*.44,0,-angle,R,2.2);
   line(X,Y,X+r*cos(final),Y-r*sin(final),R,2.2,[5,5]);dot(X+r*cos(final),Y-r*sin(final),5,W,R,2);
   arrow(X,Y,X+r*cos(angle),Y-r*sin(angle),R,3.9,12);dot(X,Y,5,K);
   formula((laps===1?'θ':'2θ')+' ≈ '+num(final*180/pi,1)+'°',X,393,29,R);
   const a=Models.count(s.curve,p).a;
   const im=Math.sqrt(4*p-a*a)/2;
   const z=(a?fmt(a/2)+' ':'')+'± '+(Number.isInteger(im)?fmt(im):'√'+(4*p-a*a)+' / 2');
   if(laps===1){
     formula('α, β = '+z+' i',380,452,30,K);
     formula('α + β = '+fmt(a)+'         αβ = '+p,380,496,27,D)
   }else formula('α² + β² = '+fmt(a*a-2*p),380,483,27,K);
 }
 function archipelago(s,t){
   const ps=[5,13,31];if(!ps.includes(s.p))ps[1]=s.p;
   const inks=['#164fc0','#b93447','#087865'];
   // Linked curves are a schematic arrangement. There is no linking invariant
   // computed from zeta or elliptic-curve data in this drawing.
   const wheel=(which,u)=>{
     if(which===0)return [206+126*cos(u)+13*sin(2*u),192+92*sin(u)-29*cos(u)];
     if(which===1)return [381+123*cos(u)*cos(.3)-98*sin(u)*sin(.3)+24*sin(2*u+.6),242+82*sin(u)+40*cos(u)-24*sin(3*u)];
     return [550+118*cos(u)-23*sin(u),297+100*sin(u)-28*cos(u)+10*cos(3*u)]
   };
   const outside=Array.from({length:161},(_,j)=>{
     let u=tau*j/160;return [380+354*cos(u),242+214*sin(u)]});
   path(outside,'#cc8846',1.65,[6,5]);
   for(let step of [18,56,94,135]){
     const p=outside[step]; dot(p[0],p[1],9,'#f6c38880','#bd702a',1);
     line(...p,mix(p[0],380,.066),mix(p[1],242,.066),'#ce8846',1.5)
   }
   const generic=[[58,331],[131,84],[373,69],[632,161]];
   curve(generic,'#a0afc4',9,[2,6]);curve(generic,'#53637a',1.6);
   const dotPos=cubic(...generic,.94-(t*.062)% .9);dot(...dotPos,5,K,W,1.3);
   const paper=['#e1eafb','#f9e0e6','#d5ede8'];
   const ribbon=(j,lo=0,hi=tau)=>{
     const n=Math.ceil((hi-lo)*44),w=ps[j]===s.p?30:23;
     const pts=Array.from({length:n+1},(_,k)=>wheel(j,lo+(hi-lo)*k/n));
     const closed=lo===0&&hi===tau;
     // Drawing the center stroke last keeps the continuous path visible.
     path(pts,W,w+6,[],closed);
     path(pts,inks[j]+'80',w+1.6,[],closed);
     path(pts,paper[j],w,[],closed);
     path(pts,inks[j]+'0a',w*.63,[],closed);
     path(pts,inks[j],ps[j]===s.p?3.5:2.45,[],closed);
     if(closed)for(let k=0;k<n;k+=4){
       const [x,y]=pts[k];addHit(x-18,y-18,x+18,y+18,ps[j])
     }
   };
   // Each outer loop passes over the middle loop once and under it once.
   ribbon(1);ribbon(0);ribbon(2);
   for(const [lo,hi] of [[1.81,2.81],[5.30,6.22]]){
     c.save();const [x,y]=wheel(1,lo===1.81?2.27:5.70);
     c.beginPath();c.arc(x,y,40,0,tau);c.clip();ribbon(1,lo,hi);c.restore()
   }
   const markers=ps.map((p,j)=>{
     const m=wheel(j,t*tau/(2.65*Math.log(p)));
     return [m[0],m[1],inks[j],p===s.p]
   });
   for(let j=0;j<3;j++){
     const col=inks[j];for(let u of [[.62,2.45,4.41],[.24,1.58,3.44],[.3,2.4,4.95]][j]){
       let q=wheel(j,u),p=wheel(j,u+.07);
       const a=Math.atan2(p[1]-q[1],p[0]-q[0]);
       c.save();c.translate(q[0],q[1]);c.rotate(a);c.scale(1,1.25);
       c.beginPath();c.ellipse(0,0,4,ps[j]===s.p?13:9,0,0,tau);c.strokeStyle=col;c.fillStyle=col+'24';c.lineWidth=1.2;c.fill();c.stroke();c.restore()
     }
     const [x,y,colM,high]=markers[j];halo(x,y,colM,high?7:5);
     const [X,Y]=[[190,199],[377,235],[563,293]][j];
     formula('p = '+ps[j],X,Y,high?33:28,col);
     addHit(X-86,Y-60,X+86,Y+60,ps[j])
   }
   caption(tr('一般轨道','Generic orbit'),408,74,Q);
   caption(tr('无穷处','Infinity'),532,443,'#9e541d');
   caption(tr('示意图 · 交叉方式不表示算术关系','Schematic · crossings carry no arithmetic data'),377,498,Q)
 }
 function lift(s,t){
   const {p,a}=Models.count(s.curve,s.p),ang=Math.acos(a/(2*sqrt(p))),X=368,Y=253,r=162;
   const second=s.power===2,rad=second?ang*2:ang;
   const f=θ=>[X+r*cos(θ),Y-r*sin(θ)];
   axis(X,Y,r);if(abs(cos(rad))>.19)formula('i',X+14,Y-r-21,25,Q,'left','italic 500');
   formula('−1',X-r-27,Y+21,22,Q);
   if(second){
     for (const th of [ang,-ang]){
       const k=f(th);line(X,Y,...k,'#8daaef',1.8,[5,5]);dot(...k,5,'#91aeda')
     }
   }
   const isSame=abs(sin(rad))<1e-4;
   for(const i of [1,-1]){
     const k=f(i*rad),col=i>0?B:R;
     if(!isSame||i===1)arrow(X,Y,...k,col,2.8,12);
     if(!isSame){
       const val=(i===1?'u':'v')+(second?'²':'');
       const nearOne=second&&cos(rad)>.68;
       const lx=X+(r+38)*cos(i*rad),ly=Y-(r+34)*sin(i*rad);
       formula(val,lx+(nearOne?10:0),ly,32,col,'center','italic 500');
       arc(X,Y,42+(i>0?0:7),0,-i*rad,col,1.6);
       dot(...k,6.7,col,W,1.6)
     }else{
       dot(...k,i>0?11:6,col,W,1.5)
     }
   }
   if(isSame)formula('u² = v²',X-r-12,Y-32,28,K,'right');
   if(second){arrow(X,Y,X+r,Y,K,2.5,10);dot(X+r,Y,6.5,K,W,1.6);formula('uv',X+r+40,Y,28,K,'center','italic 500')}
   formula('u = α / √p        v = β / √p',380,24,25,D);
   formula(second?'p (u² + uv + v²) = '+fmt(a*a-p):'√p (u + v) = '+fmt(a),380,485,31,D)
 }

 // Two separated smooth test functions. Each height is a weight at a site.
 // They are not quantum field amplitudes or Monte Carlo samples.
 function probes(s){
   const n=s.mesh,project=(x,y,h=0)=>[380+510*(x-.5)-192*(y-.5),298+79*(x-.5)+202*(y-.5)-147*h];
   const grid=(i,j)=>project(i/n,j/n);
   const border=[grid(0,0),grid(n,0),grid(n,n),grid(0,n)];
   caption(tr('固定体积 · 测量两个分开的区域','Fixed volume · two separate regions'),380,34,K,'center',22,620);
   path(border,'#7b94b5',1.8,[],true,'#edf4ff95');
   for(let j=0;j<=n;j++){
     const w=j%(n/8)===0?1.5:1;
     line(...grid(0,j),...grid(n,j),w>1?'#93accd':'#cddcee',w);
     line(...grid(j,0),...grid(j,n),w>1?'#93accd':'#cddcee',w)
   }
   for(const [center,col,fill] of [[.25,B,'#c4d8ff'],[.75,R,'#ffdad1']]){
     const weight=(i,j)=>YangMills.bump(i/n,j/n,center);
     const pos=(i,j)=>project(i/n,j/n,weight(i,j));
     const ring=Array.from({length:100},(_,k)=>project(center+.18*cos(tau*k/100),.5+.18*sin(tau*k/100)));
     path(ring,col,1.8,[5,5],true,fill+'aa');
     for(let j=1;j<=n;j++)for(let i=1;i<=n;i++){
       const strength=weight(i,j)+weight(i-1,j)+weight(i-1,j-1)+weight(i,j-1);
       if(strength<.00001)continue;
       const quad=[pos(i-1,j-1),pos(i,j-1),pos(i,j),pos(i-1,j)];
       path(quad,col+'a8',n>32?.7:1.3,[],true,fill);
       path(quad,null,0,[],true,col+Math.round(15+strength*31).toString(16).padStart(2,'0'));
       if(n<=16&&weight(i,j)>0)dot(...pos(i,j),3.6,col,W,1);
     }
     const [x,y]=project(center,.5,1);
     halo(x,y,col,5);
     formula(center<.5?'A':'B',x,y-26,29,col);
   }
   caption(tr('二维切片 · 峰高是平滑权重','2D slice · height gives the weight'),380,484,Q,'center',18)
 }
 // n indexes boxes rather than lattice sites. A single highlighted
 // subsequence applies to both example rows.
 function volume(s,t){
   caption(tr('盒子放大，观察区域不动','Larger boxes · fixed probes'),380,29,K,'center',22,620);
   for(let i=0;i<4;i++){
     const x=99+i*184,y=130,v=45+i*25;
     c.fillStyle='#dceaff66';c.strokeStyle='#6284ba';c.lineWidth=1.8;
     c.fillRect(x-v/2,y-v/2,v,v);c.strokeRect(x-v/2,y-v/2,v,v);
     for(const j of [-1,1]){const col=j<0?B:R;halo(x+11*j,y+5*j,col,4)}
     if(i<3)arrow(x+v/2+13,y,x+184-(v+25)/2-13,y,G,2,8)
   }
   line(40,217,720,217,G,1.4,[6,7]);
   caption(tr('演示数列 · 两行共选一组列','Example sequences · same columns'),380,254,K,'center',20,600);
   const dx=51;
   for(let i=1;i<=12;i++){
     const x=93+i*dx,pick=YangMills.keep(i,s.cut);
     if(pick&&s.cut!==0){
       c.beginPath();c.roundRect(x-22,285,44,181,12);c.fillStyle='#dae8ffbd';c.fill();
       c.strokeStyle='#89a9e3';c.lineWidth=1.4;c.stroke()
     }
     c.save();c.globalAlpha=pick?1:.25;
     caption(String(i),x,311,Q);
     [i,Math.floor(i/2)].forEach((n,j)=>{
        const y=368+j*64,positive=n%2===0;
        const col=positive?B:R;
        dot(x,y,18,col+'19');
        line(x-8,y,x+8,y,col,3.6);
        if(positive)line(x,y-8,x,y+8,col,3.6)
     });c.restore()
   }
   for(const [j,v] of ['n','uₙ','vₙ'].entries())formula(v,62,[311,368,432][j],28,K);
   caption(tr('蓝色 +1     红色 −1','Blue +1     Red −1'),380,495,Q)
 }
 function phases(s,t){
   const p=s.mixing/100;
   caption(tr('两相模型  ·  每次选整片区域','Two-state model · one choice for all sites'),380,29,K,'center',21,600);
   for(let j=0;j<=1;j++){
     const center=j===0?192:568,base=163,col=j===0?B:R,sgn=j===0?1:-1,wt=j===0?p:1-p;
     c.save();c.globalAlpha=.34+.66*wt;
     c.beginPath();c.roundRect(center-153,67,306,195,15);c.fillStyle=col+'0b';c.fill();c.lineWidth=1.7;c.strokeStyle=col+'80';c.stroke();
     for(let i=0;i<6;i++)for(let k=0;k<3;k++){
        const x=center+(i-2.5)*49,y=base+(k-1)*59;
        const probe=(i===0||i===5)&&k===1;
        if(probe)dot(x,y,23,col+'19',col,1.5);
        arrow(x,y+sgn*14,x,y-sgn*14,col,probe?3.5:2.1,10)
     }
     c.restore();formula((j?'−1':' +1')+'     '+round(wt*100)+'%',center,298,30,col);
   }
   const X=66,w=628,y=350;
   line(X,y,X+w,y,L,15);
   if(p>0)line(X,y,X+w*p,y,B,13);
   if(p<1)line(X+w*p,y,X+w,y,R,13);
   dot(X+w*p,y,11,W,K,2);
   caption(tr('相距再远的两处，读数仍然相同','The two circled sites always agree'),380,414,Q,'center',19);
   formula('1 − (2p − 1)² = '+num(4*p*(1-p),3),380,474,32,D)
 }
 // Unit vacuum marker at E=0. The example excitation density has
 // support [delta,∞), with exact Laplace transform exp(-delta*t)/(1+t).
 // A step in either slider spans the same horizontal distance on the two axes.
 const gapLeft=69,gapRight=699,gapStepWidth=(gapRight-gapLeft)/80;
 function gapPointer(event,key){
   const [x,y]=screenPoint(event);
   const step=round((x-gapLeft)/gapStepWidth);
   if(!key){
     if(y>=43&&y<=202&&step>=-4&&step<=34)key='threshold';
     else if(y>=310&&y<=470&&step>=-4&&step<=84)key='delay';
     else return null
   }
   return {key,value:clamp(step,0,key==='threshold'?30:80)}
 }
 function gap(s,t){
   const d=s.threshold/20,delay=s.delay/10,x0=gapLeft,x1=gapRight,w=x1-x0,base=185;
   const convert=E=>x0+w*E/4,edge=convert(d);
   caption(tr('示例谱 · 高度是权重','Spectral weight'),x0,26,K,'left',21,650);
   caption(tr('激发能量','Energy')+'  E',x1,26,Q,'right');
   if(d>0){
     c.fillStyle='#ffc98732';c.fillRect(x0,65,edge-x0,base-65);
     line(edge,61,edge,base,B,2);
     if(edge-x0>63){
       const z=(edge+x0)*.5;
       arrow(z-15,123,x0+4,123,'#b25715',1.9,8);arrow(z+15,123,edge-4,123,'#b25715',1.9,8);
       formula('Δ',z,124,26,'#944209')
     }
   }
   const p=[];
   for(let i=0;i<=125;i++){
     const energy=d+(4-d)*i/125;
     p.push([convert(energy),base-113*Math.exp(d-energy)]);
   }
   const fill=c.createLinearGradient(edge,0,x1,0);
   fill.addColorStop(0,'#609bf079');fill.addColorStop(1,'#609bf00d');
   path([[edge,base],...p,[x1,base]],null,0,[],true,fill);
   path(p,B,3.1);
   dot(edge,base-113,mobile?11:8,B,W,2.4);
   arrow(x0,base,x1+12,base,K,1.9,9);
   for(let j=1;j<=4;j++){const x=convert(j);line(x,base,x,base+6,Q,1.4);caption(String(j),x,base+26)}
   halo(x0,base,K,7);
   caption(tr('真空 0','Vacuum 0'),x0,base+31,K);
   caption('Δ = '+num(d,2),532,87,B,'center',21,600);
   line(36,252,724,252,G,1.4,[5,5]);
   const X=z=>x0+w*z/8,Y=q=>452-124*q;
   caption(tr('关联随时间衰减','Correlations'),x0,289,K,'left',21,650);
   line(347,289,387,289,B,3.4);caption('CΔ',420,289,B,'center',21,600);
   line(481,289,523,289,R,2.7,[6,5]);caption(tr('无隙 C₀','No gap C₀'),540,289,R,'left',20,600);
   line(x0,Y(1),x0,Y(0),G,1.6);arrow(x0,Y(0),x1+10,Y(0),G,1.7,8);
   caption('1',x0-24,Y(1));caption('0',x0-24,Y(0));
   line(X(delay),Y(0),X(delay),Y(1),G,1.9,[5,4]);
   for(const [i,delta] of [d,0].entries()){
     const col=i?R:B;
     const linepts=Array.from({length:181},(_,k)=>[X(8*k/180),Y(YangMills.correlation(delta,8*k/180))]);
     path(linepts,col,i?2.6:3.5,i?[7,6]:[]);
     const y=Y(YangMills.correlation(delta,delay));
     dot(X(delay),y,i?5.3:8,col,W,1.8)
   }
   for(let j=0;j<=8;j+=2){line(X(j),Y(0),X(j),Y(0)+6,G,1.3);caption(String(j),X(j),485)}
   formula('t',730,476,26,Q,'center','italic 500')
 }

 function lattice(s,t){
   if(s.ym==='limit')return probes(s);
   if(s.ym==='volume')return volume(s,t);
   if(s.ym==='phases')return phases(s,t);
   if(s.ym==='gap')return gap(s,t);
   const n=2**s.level,unit=340/n,dx=.896,dy=.426;
   const f=(i,j)=>[380+(i-j)*unit*dx,243+(i+j-n)*unit*dy];
   const outside=1;
   const corners=[f(0,0),f(n,0),f(n,n),f(0,n)];
   path(corners,null,1,[],true,'#eef4ff9e');
   for(let i=-outside;i<=n+outside;i++){
      path([f(i,-outside*.53),f(i,n+outside*.53)],G,1.4);
      path([f(-outside*.53,i),f(n+outside*.53,i)],G,1.4);
   }
   const k=(n>>1)-1;
   const square=[f(k,k),f(k+1,k),f(k+1,k+1),f(k,k+1)];
   path(square,B,3.6,[],true,'#5d88ed44');
   path(corners,R,3.8,[],true);
   for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
     let border=i===0||j===0||i===n||j===n;
     dot(...f(i,j),border?clamp(33/n,3.1,6):2.1,border?R:'#8da7cf',W,border?1:0)
   }
   function move(P,ph,col){
     const u=ph%4,j=Math.floor(u),p=P[j],q=P[(j+1)%4];
     halo(mix(p[0],q[0],u-j),mix(p[1],q[1],u-j),col,6.2)
   }
   move(corners,t*.71+.57,R);move(square,t*1.16+.61,B);
   caption(tr('固定周长','Fixed perimeter')+'  ·  '+(4*n)+tr(' 条边',' edges'),380,36,R,'center',20);
   caption(tr('最小方格','One plaquette')+tr('  ·  4 条边','  ·  4 edges'),380,474,B,'center',20);
   const p=f(k,k+1);
   path([p,[p[0]-40,p[1]+28],[p[0]-40,423],[365,444]],B,1.4,[5,4]);dot(...p,4.5,B,W,1.5);
 }
 function wilson(s,t){
   const X=226,Y=243,r=151,a=s.angle*pi/180,x=X+cos(a)*r,dy=sin(a)*r;
   const z=2*cos(a),f=(u)=>[X+cos(u)*r,Y-sin(u)*r];
   caption(tr('平行移动后的两个相位','Two phases after transport'),X,33);
   axis(X,Y,r);line(x,Y-dy,x,Y+dy,'#7a99cf',2,[4,6]);
   arc(X,Y,47,0,-a,B,2.1);arc(X,Y,47,0,a,R,2.1);
   arrow(X,Y,x,Y-dy,B,3.4);arrow(X,Y,x,Y+dy,R,3.4);
   dot(x,Y-dy,7.5,B,W,1.7);dot(x,Y+dy,7.5,R,W,1.7);
   if(abs(dy)<16){arc(X,Y,r,0,a||.001,B,2);dot(x,Y,4,B)}
   formula('eⁱᶿ',x+((x>X)?11:-10),Y-dy-26,29,B);
   formula('e⁻ⁱᶿ',x+((x>X)?11:-10),Y+dy+26,29,R);
   const phase=(t%5)/5;
   dot(...f(phase*tau),4.6,B,W,1.2);
   const F=587;
   if(s.boundary===2){
     const ox=461,oy=348,w=253,h=192,u=1-z/2;
     caption(tr('一个方格的 Wilson 项','One Wilson term'),F,62,K,'center',20,650);
     formula('1 − cos θ',F,106,30,D);
     for(let j=0;j<=2;j++){
       const y=oy-j*h/2;
       line(ox,y,ox+w,y,j?L:G,1.4,j?[6,4]:[]);caption(String(j),ox-22,y,Q);
       const u=ox+w*j/2;
       line(u,oy+4,u,oy-h,G,1,[5,6]);caption((90*j)+'°',u,oy+31,Q);
     }
     const graph=Array.from({length:121},(_,k)=>[ox+w*k/120,oy-(1-cos(pi*k/120))*h/2]);
     path(graph,D,3.4);
     const px=ox+w*s.angle/180,py=oy-h*u/2;
     line(px,py,px,oy,R,1.8,[6,4]);
     const d=pi*h*sin(a)/(2*w),len=41/sqrt(1+d*d);
     line(px-len,py+len*d,px+len,py-len*d,R,2.6);
     halo(px,py,R,7);
     formula(num(u,3),F,457,37,D)
   }else if(s.boundary===1){
     caption(tr('边界上的纤维','Fiber at the boundary'),F,94,K);
     for(let i=-3;i<=3;i++){
       line(F-99+i*12,241-42+i*16,F+99+i*12,241+42+i*16,G,1.2);
       line(F-36+i*33,241-48+i*14,F+36+i*33,241+48+i*14,G,1.2)
     }
     arrow(F,241,F+96,282,R,3.4);arrow(F,241,F,136,B,3.4);
     dot(F,241,4,K);formula('ℒₓ',F,365,36,D);
   }else{
     caption(tr('实部相加','Sum of real parts'),F,113);
     line(F-117,246,F+117,246,G,2);
     for(let j=-2;j<=2;j++){line(F+j*58,239,F+j*58,253,G,1.6);caption(fmt(j),F+j*58,277)}
     line(F,233,F+z*58,233,B,4.6);halo(F+z*58,233,R);
     formula(num(z,2),F,340,43,D);
   }
   formula('θ = '+s.angle+'°',X,470,29,K);
 }
 function magnetic(s,t){
   const X=289,Y=258,r=190, tilt=.27, rot=.45+sin(t*.25)*.34;
   const phi=s.latitude*pi/180;
   function surface(u,v){
     const xx=sin(v)*cos(u+rot),yy=sin(v)*sin(u+rot),zz=cos(v);
     return [X+r*xx,Y-r*(zz*cos(tilt)-yy*sin(tilt)),yy*cos(tilt)+zz*sin(tilt)]
   }
   const grad=c.createRadialGradient(X-58,Y-76,r*.06,X-30,Y-46,r*1.4);
   grad.addColorStop(0,'#ffffff');grad.addColorStop(.45,'#ecf3ff');grad.addColorStop(.78,'#c2d7ff');grad.addColorStop(1,'#759ce5');
   dot(X,Y,r,grad,'#618cce',1.5);
   function stroke3(fn,n,highlight=false){
     const pp=Array.from({length:n+1},(_,j)=>fn(j/n));
     for (const front of [false,true]){
       let on=false;c.beginPath();
       for(const p of pp){if(p[2]<0===front){on=false;continue}
         if(on)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);on=true}
       c.strokeStyle=highlight?R:front?(s.higgs?'#90a9d3':'#4973be'):'#adbfde65';
       c.lineWidth=highlight?3.4:front?1.25:1;
       c.setLineDash(front?[]:[3.5,4.6]);c.stroke();c.setLineDash([]);
     }
   }
   for(let i=0;i<22;i++)stroke3(u=>surface(i*tau/22,pi*u),88);
   for(let i=1;i<13;i++)stroke3(u=>surface(tau*u,pi*i/13),112);
   const top=surface(0,0),bot=surface(0,pi);
   line(top[0],top[1],bot[0],bot[1],D,1.8,[6,5]);
   formula('[1 ∶ 0]',X,29,26,K);formula('[0 ∶ 1]',X,491,26,K);
   for (const p of [top,bot])dot(p[0],p[1],6,B,W,1.5);
   const p=surface(0,phi);
   if(!s.higgs){
     stroke3(u=>surface(0,pi*u),88,true);
     stroke3(u=>surface(tau*u,phi),105,true)
   } else{halo(top[0],top[1],B,8);halo(bot[0],bot[1],B,8)}
   halo(p[0],p[1],R,8);path([p,[514,p[1]],[546,228]],R,1.7,[5,5]);
   if(s.higgs)formula('Φ = diag(2, 1)',617,99,29,D);
   caption(s.higgs?tr('不变方向','Invariant lines'):tr('可选方向','All directions'),617,161);
   formula(s.higgs?'{ e₁ , e₂ }':'ℂℙ¹',617,220,39,D);
   caption(s.higgs?tr('只剩两条','Two choices'):tr('整颗球面','A whole sphere'),617,284,K);
 }
 function hecke(s,t){
   const q=s.q,n=q+1, x0=66, x1=s.paths===1?606:303,x2=680,Y=268,steps=s.paths===1?1:2;
   const midY=i=>91+(358*i)/(n-1);
   const endY=(i,j)=>80+(i*q+j+(i>=n/2?1:0))*370/(n*q);
   const center=n%2===0?265:80+((Math.ceil(n/2)*q-.5)*370/(n*q));
   const hot=s.paths===3;
   caption(tr('起点','Start'),x0,29);caption(tr('第一次修改','First modification'),x1,29);
   if(steps===2)caption(tr('终点','End'),x2,29);
   for(let i=0;i<n;i++){
     const y=midY(i),path1=[[x0,Y],[x0+74,Y],[x1-82,y],[x1,y]];
     curve(path1,hot?'#8eaddd':B,2.5);
     if(!hot)dot(...cubic(...path1,(t*.34+.05*i)%1),5.8,B,W,1.7);
     if(steps===1){formula(i===n-1?'[0 ∶ 1]':'[1 ∶ '+i+']',x1+28,y,25,D,'left')}
     else{
       for(let j=0;j<q;j++){
         let by=endY(i,j),f=[[x1,y],[x1+139,y],[x2-130,by],[x2,by]];
         curve(f,hot?'#adc1df':B,1.65);
         dot(x2,by,q===5?4.3:6,hot?'#93accf':B,W,1.2)
       }
     }
   }
   if(steps===2)for(let i=0;i<n;i++){
     const y=midY(i),f=[[x1,y],[x1+147,y],[x2-156,center],[x2,center]];
     curve(f,W,5);curve(f,R,hot?3.1:2.5);dot(...cubic(...f,((t*.39+.15)%1)),5.7,R,W,1.7)
   }
   dot(x0,Y,10,K,W,2);
   for(let i=0;i<n;i++)dot(x1,midY(i),8,B,W,2);
   if(steps===2){halo(x2,center,R,q===5?6:8);formula('×'+n,x2+19,center,26,R,'left')}
   const h=Models.hecke(q);
   caption(s.paths===4?tr('蓝点给 1，红点给 2。每条路径加一次。','Blue = 1, red = 2. Add once per path.'):steps===1?tr('每条直线对应一次修改','One modification for each line'):
     (tr(h.paths+' 条路径',''+h.paths+' paths')+'     ·     '+tr(h.total+' 个终点',h.total+' endpoints')),380,498,K,'center',21)
 }
 function dual(s,t){
   const focus=s.dual,blue=focus==='mag'?'#8cacca':B,red=focus==='elec'?'#c7a097':R;
   const x1=179,x2=580,X=380;
   caption(tr('电侧','Electric'),x1,45,blue,'center',22);caption(tr('磁侧','Magnetic'),x2,45,red,'center',22);
   const el=[];
   for(let k=0;k<=90;k++){let u=tau*k/90;el.push([x1+95*cos(u),163+58*sin(u)-21*cos(u)])}
   path(el,blue,2.8,[],true,'#d6e7ff55');
   for(let i=0;i<8;i++){const [x,y]=el[round(i*90/8)];line(x-8,y+29,x+8,y-29,blue,1.7)}
   const q=el[round(90*((t*.145)%1))];halo(q[0],q[1],blue);
   arrow(q[0],q[1],q[0]+10,q[1]-37,blue,3,9);
   for(let i=-2;i<=2;i++){
     const matrix=[[x2-100,163+i*22],[x2-28,163+i*22],[x2+39,163-i*18],[x2+100,163-i*25]];
     curve(matrix,red,1.75);dot(x2+100,163-i*25,4,red);
   }
   line(x2,87,x2,238,red,3.2);halo(x2,163,red);
   formula('Wilson',x1,273,29,blue);formula('’t Hooft',x2,273,29,red);
   line(282,163,475,163,G,1.6,[5,5]);dot(X,163,32,W,D,1.6);formula('S',X,163,33,D,'center','italic 600');
   if(focus==='both'){
     for(let i of [-1,1])for(let j of [0,.5]){
       const f=(j+t*.28)%1;dot(X+i*(37+53*f),163,3.8,i<0?B:R)
     }
   }
   caption(tr('取出纤维','Take the fiber'),x1,319,blue);
   caption(tr('修改丛','Modify the bundle'),x2,319,red);
   const lines=[[[x1,350],[x1,405],[X,359],[X,410]],[[x2,350],[x2,405],[X,359],[X,410]]];
   lines.forEach((l,j)=>{curve(l,j?red:blue,1.9);dot(...cubic(...l,(t*.31)%1),4,j?red:blue)});
   if(focus==='both')caption(tr('Hecke 特征关系','Hecke eigencondition'),X,457,K,'center',25,600);
   else caption(focus==='mag'?tr('磁荷给出 Hecke 修改的类型','The charge sets the modification type'):tr('每个标记点都带来一个向量空间','A vector space for each marked point'),X,455,K,'center',21)
 }
 // The guide starts with one actual eigenvector and reuses the same colors
 // for what survives (blue) and what is multiplied in (orange).
 function firstVector(s){
   const x=232,y=218,h=78;
   const t=motion.matches?1:ease((s.at-1)/2.8);
   for(let j=0;j<5;j++)line(76+j*h,62,76+j*h,454,L,1.2);
   for(let i=0;i<6;i++)line(76,62+i*h,388,62+i*h,L,1.2);
   line(49,y,411,y,G,1.8);line(x,41,x,462,G,1.8);
   arrow(x,y,x,y-h,B,5,16);
   if(t>.05)arrow(x,y,x,y+2*h*t,R,5,16);
   halo(x,y,K,5);
   formula('v',x+28,y-h-14,38,B,'left','italic 600');
   if(t>.94)formula('Av',x+26,y+2*h+5,38,R,'left','italic 600');
   formula('1',x-24,y-h,23,Q,'right');
   formula('−2',x-24,y+2*h,23,Q,'right');
   caption(tr('同一条直线','The same line'),x,487,K);
   caption(tr('矩阵作用','Matrix action'),565,91,Q);
   formula('A = diag(3, −2)',565,146,33,K);
   formula('v = (0, 1)',565,212,32,B);
   if(t>.94)formula('Av = (0, −2)',565,269,32,R);
   line(429,319,702,319,G,1.3);
   if(s.cue<2)formula('Av = −2v',565,386,43,K);
   else {
      formula('Av = −2v',565,373,32,Q);
      formula('Tf = ? f',565,435,43,D)
   }
 }
 function dictionary(s){
   const rows=[
     [tr('素数','Prime'),'p',tr('曲线上的点','Point on X'),'x'],
     [tr('伽罗瓦表示','Galois representation'),'ρ',tr('局部系统','Local system'),'ℒ'],
     [tr('迹 · Hecke 特征值','Trace · Hecke eigenvalue'),'aₚ',tr('纤维','Fiber'),'ℒₓ'],
     [tr('函数','Function'),'f',tr('层','Sheaf'),'ℱ']
   ];
   caption(tr('算术','Arithmetic'),175,29,K,'center',23,650);
   caption(tr('几何','Geometry'),585,29,K,'center',23,650);
   caption(tr('类比','Analogy'),380,29,Q);
   const stage=s.timed?[0,1,1,2,3][s.cue]:3;
   rows.forEach(([l,a,r,b],i)=>{
     const y=99+i*89,col=[K,D,R,B][i],dim=i>stage;
     c.save();if(dim)c.globalAlpha=.25;
     if(i===stage&&s.timed){
        c.beginPath();c.roundRect(22,y-43,716,85,15);c.fillStyle=col+'0b';c.fill()
     }
     formula(a,i===1?171:175,y-15,36,col);if(i===1)text('E',188,y-5,21,col,'left',serif);
     if(i===2&&mobile&&s.en)text(l,175,y+22,23,Q,'center',sans,550,true);
     else caption(l,175,y+22,Q);
     formula(b,585,y-15,36,col);caption(r,585,y+22,Q);
     line(326,y,434,y,G,1.5,[5,6]);dot(326,y,4,col);dot(434,y,4,col);
     c.restore()
   });
   line(36,423,724,423,G,1.25);
   formula('Tₚ f = aₚ f',175,469,32,D);
   formula('ℋₓ(ℱ) ≃ ℒₓ ⊗ ℱ',566,469,31,D)
 }
 // The continuous-function sheaf is a first gluing example. Its two
 // open intervals overlap on (-1, 1). Neither graph is an eigensheaf.
 function glue(s){
   const X=x=>380+147*x,Y=y=>392-68*y,F=x=>1+x*x/2;
   const left=X(-1),right=X(1),green='#00786d';
   const section=(a,b,shift,col,width=5)=>{
     const pts=Array.from({length:81},(_,j)=>{
       const x=mix(a,b,j/80);
       return [X(x),Y(F(x)+shift)]
     });
     path(pts,col,width)
   };
   const shift=s.offset;
   c.fillStyle=shift?'#fceddf85':'#dcf3edb3';c.fillRect(left,50,right-left,342);
   for(const [y,x1,x2,col,name] of [[63,-2,1,B,'f'],[99,-1,2,R,'g']]){
     line(X(x1),y,X(x2),y,col,4);dot(X(x1),y,6,W,col,3);dot(X(x2),y,6,W,col,3);
     formula(name,X(x1)-23,y,31,col,'right','italic 600')
   }
   for(const y of [1,2,3,4])line(64,Y(y),700,Y(y),L,1.2,[5,6]);
   for(const t of [-1,1])line(X(t),53,X(t),392,G,1.7,[6,6]);
   arrow(60,392,713,392,Q,1.7,9);
   for(let i=-2;i<=2;i++){
     line(X(i),388,X(i),398,Q,1.8);
     formula(fmt(i),X(i),416,24,Q)
   }
   // During the tour the two sections meet on the entire overlap.
   const reveal=s.timed&&!motion.matches?ease((s.at-story[5].start-33)/2.8):1;
   section(-2,-2+3*reveal,0,B);
   section(2-3*reveal,2,shift,R);
   dot(X(-2),Y(F(-2)),6,W,B,3);dot(X(2),Y(F(2)+shift),6,W,R,3);
   if(reveal===1){
     if(!shift)section(-1,1,0,green,6);
     else{
       dot(X(1),Y(F(1)),6,W,B,3);dot(X(-1),Y(F(-1)+1),6,W,R,3);
     }
     line(380,Y(1+shift),380,392,Q,1.8,[4,5]);
     halo(380,Y(1),shift?B:green,7);
     if(shift)halo(380,Y(2),R,7);
     formula('1',409,Y(1),26,shift?B:green,'left');
     if(shift)formula('2',409,Y(2),26,R,'left')
   }
   caption(tr('重叠区','Overlap'),380,155,shift?R:green,'center',24,600);
   caption(shift?tr('在 0 处有两个值，无法拼接','Two values at 0. No single function.'):
     tr('整个重叠区都吻合，可以拼成一个函数','One value at every input. The pieces fit.'),
     380,480,shift?R:green,'center',23,600)
 }


 // This is a schematic correspondence. The lower dots mark example
 // bundles, not points on X or the complete set of allowed modifications.
 function bundleSpace(s){
   const collecting=s.i===8,intro=s.timed&&!collecting;
   const elapsed=s.at-story[5].start-story[5].cues[5][0];
   caption(intro?tr('一整套向量空间构成丛 B','The spaces together form a bundle B'):tr('底曲线 X  ·  在 x 处修改','Base curve X  ·  modify at x'),380,27,D,'center',24,600);
   const spine=[[64,138],[255,10],[508,242],[696,114]];
   const parallel=dy=>spine.map(([x,y])=>[x,y+dy]);
   curve(spine,'#dae7fe',27);curve(parallel(-13),G,1.25);curve(parallel(13),G,1.25);
   curve(spine,B,3.25);
   for(let j=0;j<=10;j++){
     const [x,y]=cubic(...spine,j/10),chosen=j===5;
     if(chosen){line(x-12,y+47,x+12,y-47,R,4.2);halo(x,y,R,8);formula('x',x+38,y-41,36,R,'center','italic 600')}
     else{line(x-7,y+24,x+7,y-24,'#7199dc',1.8);dot(x,y,4,B,W,1)}
   }
   if(intro&&!motion.matches&&elapsed<2.7)return;
   line(30,211,730,211,G,1.2,[5,7]);
   caption(tr('丛的参数空间  ·  一点代表一个丛','Space of bundles  ·  one dot per bundle'),380,241,K,'center',21,600);
   c.beginPath();c.ellipse(380,359,318,85,0,0,tau);
   c.fillStyle='#e7effa70';c.fill();c.strokeStyle='#90afd5';c.lineWidth=1.8;c.stroke();
   for(const [x,y] of [[156,331],[111,365],[225,409],[420,424],[581,356],[604,388],[632,337],[172,393],[321,292]])dot(x,y,4.5,G);
   if(intro){
     halo(260,359,B,9);formula('B',224,359,39,D);
     if(motion.matches||elapsed>5.9){
       arrow(290,359,425,359,R,3,11);
       formula('ℱ(B)',497,359,41,R);
       caption(tr('层 ℱ 在丛 B 处的数据','The data of the sheaf ℱ at B'),380,483,D,'center',23,600)
     }
     return
   }
   const start=[227,359];
   for(const j of [-1,0,1]){
     const end=[j?464:504,359+j*49];
     const [x,y]=end;
     const a=Math.atan2(y-start[1],x-start[0]);
     const u=[start[0]+19*cos(a),start[1]+19*sin(a)],v=[x-19*cos(a),y-19*sin(a)];
     if(collecting)arrow(...v,...u,B,2.1,9);else arrow(...u,...v,R,2.1,9);
     if(!motion.matches){
       const t=(s.clock*.39+(.13*j+1))%1,k=collecting?1-t:t;
       dot(mix(u[0],v[0],k),mix(u[1],v[1],k),5,collecting?B:R,W,1)
     }
     halo(x,y,R,6);
     formula(collecting?'ℱ(B′)':'B′',x+24,y,27,K,'left')
   }
   halo(...start,B,8);
   formula(collecting?'ℋₓ(ℱ)':'B',202,359,29,D,'right');
   caption(collecting?tr('Hecke 把修改后各丛上的数据收回起点','Hecke gathers the data back at B'):
     tr('层 ℱ 在每个丛上都有数据','The sheaf ℱ has data at each bundle'),380,484,D,'center',20,600)
 }

 function copies(){
   caption(tr('每个基向量对应一份 ℱ','One copy of ℱ per basis vector'),380,41,K,'center',22,600);
   const left=155,X=384,right=603,Y=194;
   for(const [x,y,col] of [[left+86,Y-37,B],[left-35,Y-94,R]]){
     arrow(left,Y,x,y,col,3.8,13);formula(col===B?'e₁':'e₂',x+(col===B?22:-18),y-16,30,col)
   }
   halo(left,Y,K,5);formula('ℒₓ',left,250,35,K);
   formula('⊗',301,Y-12,40,Q);
   const object=(x,y,col)=>{
     c.beginPath();c.roundRect(x-40,y-39,80,78,11);
     c.fillStyle=col+'11';c.fill();c.lineWidth=2;c.strokeStyle=col;c.stroke();
     formula('ℱ',x,y,40,col)
   };
   object(X,Y-14,K);
   for(const [i,col] of [[-1,B],[1,R]]){
     curve([[X+41,Y-14],[515,Y-14],[479,Y+i*76],[right-41,Y+i*76]],col,2.4);
     object(right,Y+i*76,col);formula(i===-1?'e₁':'e₂',right+73,Y+i*76,26,col)
   }
   caption(tr('二维纤维','2D fiber'),left,327,Q);
   formula('ℋₓ(ℱ) ≃ ℱ ⊕ ℱ',380,411,44,D);
   caption(tr('换一组基，两份副本会混合。','A change of basis mixes the two copies.'),380,483,Q)
 }

 function draw(s){
   if(!c||!rect?.width)return;
   hits=[];c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
   if(Reciprocity.active()){
     c.save();c.scale(ratio,ratio);c.lineJoin='round';c.lineCap='round';
     Reciprocity.draw(c);c.restore();return
   }
   c.setTransform(scale*ratio,0,0,scale*ratio,offX*ratio,offY*ratio);
   c.lineJoin='round';c.lineCap='round';
   switch(s.i){
     case 0:if(s.timed&&s.cue>=0&&s.cue<3)firstVector(s);else torus(s,s.clock,0,false);break;
     case 1:grid(s,s.clock);break;
     case 2:fourier(s,s.clock);break;
     case 3:
       if(s.orbit===5)PrimeRecovery.draw(s.recovery,{c,path,line,dot,caption,formula,mobile});
       else if(s.orbit===4)PrimeShadow.draw(s.shadow,s.p,{c,path,line,dot,caption,formula,mobile});
       else primeOrbits(s,s.orbitTime);
       break;
     case 4:lift(s,s.clock);break;
     case 5:if(s.loop==='glue')glue(s);else if(s.loop==='space')bundleSpace(s);else if(s.loop==='dictionary')dictionary(s);else torus(s,s.clock,s.travel/100,true);break;
     case 6:
       if(s.ym==='field')FieldCube.draw(s.field,{c,path,line,dot,caption,formula,mobile});
       else lattice(s,s.clock);
       break;
     case 7:wilson(s,s.clock);break;
     case 8:if(s.higgs===2)bundleSpace(s);else magnetic(s,s.clock);break;
     case 9:hecke(s,s.clock);break;
     case 10:if(s.dual==='result')copies();else dual(s,s.clock);break;
   }
 }
 return {resize,draw,hit,screenPoint,gapPointer}
})();
