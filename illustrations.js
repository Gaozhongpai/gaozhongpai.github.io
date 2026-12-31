// Three views on the same grid. Draw once at print resolution, without an animation loop.
(() => {
  const {sin, cos, PI, exp} = Math;
  const blue = '#124ec6', orange = '#ea551e', teal = '#008c9c';
  const tau = 2 * PI;
  document.querySelectorAll('.guides canvas').forEach((canvas, index) => {
    const c = canvas.getContext('2d');
    c.scale(2, 2);
    c.lineJoin = c.lineCap = 'round';
    function stroke(color, width, dash = []) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.setLineDash(dash);
      c.stroke();
    }
    function line(points, color, width = 1, dash) {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      stroke(color, width, dash);
    }
    function dot(x,y,color,r=4) {
      c.beginPath();
      c.arc(x,y,r,0,tau);
      c.fillStyle=color;
      c.fill();
      stroke('#fff',1.6);
    }
    function path(n, point) {
      return Array.from({length:n+1}, (_,i) => point(i/n));
    }
    function torus() {
      const rot=-.43, tilt=.55;
      function project(u,v) {
        const d=103+40*cos(v);
        const x=d*cos(u), y=-d*sin(u)*sin(tilt)-40*sin(v)*cos(tilt);
        return [200+x*cos(rot)-y*sin(rot),125+x*sin(rot)+y*cos(rot),
          -d*sin(u)*cos(tilt)+40*sin(v)*sin(tilt)];
      }
      line([[18,208],[382,42]],'#a9c4eb',.9,[5,5]);
      const faces=[];
      const n=84,m=40;
      const grid=path(n,u=>path(m,v=>project(u*tau,v*tau)));
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const a=grid[i][j],b=grid[i+1][j],d=grid[i][j+1];
        const v=(j+.5)*tau/m,u=(i+.5)*tau/n;
        const shade=cos(v)*sin(u)*cos(tilt)-sin(v)*sin(tilt);
        if(shade>0)continue;
        faces.push({a,b,d,e:grid[i+1][j+1],i,j,shade});
      }
      faces.sort((f,g)=>f.a[2]-g.a[2]);
      for(const {a,b,d,e,i,j,shade} of faces){
        const l=95-6*shade-5*cos(j*tau/m)-3*sin(j*tau/m);
        line([a,b,e,d,a], 'hsl(217 100% '+Math.min(l,99)+'%)',1);
        c.fillStyle=c.strokeStyle;c.fill();
        line([a,b,e,d,a],'#437ad6ad',.55);
        if(j===7)line([d,e],blue,2.25);
        if(i===73)line([b,e],orange,2.25);
      }
      dot(...grid[59][8].slice(0,2),blue,5.1);
      dot(...grid[74][4].slice(0,2),orange,5.1);
    }
    function waves(){
      const surface=(u,v)=>{
        const x=2*u-1, t=2*v-1;
        const h=sin(5*x+.9*t)*exp(-1.7*x*x-1.55*t*t);
        return [200+144*x-43*t,126+54*t-91*h];
      };
      for(let j=0;j<=36;j++){
        const row=path(90,u=>surface(u,j/36));
        if(j>0){
          const prev=path(90,u=>surface(u,(j-1)/36));
          c.beginPath();
          for(const p of [...row,...prev.reverse()])c.lineTo(...p);
          c.fillStyle='rgba(224,232,255,.68)';c.fill();
          for(let i=0;i<=90;i+=2)line([row[i],prev[90-i]],'#4a60caaa',.64);
        }
        line(row,j===18?'#423bc4':'#344cd6bb',j===18?1.7:.73);
      }
      line([[200,13],[200,237]],orange,1.55);
      for(const y of [38,81,125,169,212])dot(200,y,orange,4);
    }
    function sharing(){
      const grad=c.createLinearGradient(26,125,374,125);
      for(const [pos,ink] of [[0,teal],[.4,'#1074aa'],[.56,'#0b95a6'],[.74,'#ffad0e'],[1,'#e85a14']])grad.addColorStop(pos,ink);
      function stream(side,top){
        for(let j=-9;j<=9;j++){
          const y=125+top*60;
          c.beginPath();c.moveTo(200,125+j*.88);
          c.bezierCurveTo(200+side*87,125+top*(5+j*3.6),200+side*94,y-top*j*3.2,200+side*177,y);
          stroke(grad,j===0?2:.72);
        }
        dot(200+side*177,y,side===1?'#ee8312':teal,5);
      }
      const point=(x,y,z)=>[200+68*x-36*y,125+14*x+24*y-73*z];
      function face(start,u,v,color){
        const at=(s,t)=>point(...start.map((x,i)=>x+u[i]*s+v[i]*t));
        const shape=[at(0,0),at(0,1),at(1,1),at(1,0),at(0,0)];
        line(shape,'#17658b',1.2);
        c.fillStyle=color;c.fill();
        for(let i=1;i<5;i++){
          line([at(i/5,0),at(i/5,1)],'#126b8ebf',.85);
          line([at(0,i/5),at(1,i/5)],'#126b8ebf',.85);
        }
      }
      const x=[2,0,0],y=[0,2,0],z=[0,0,2];
      face([-1,-1,-1],y,z,'#c7efef96');
      face([-1,-1,-1],x,z,'#dbf5fc');
      face([-1,-1,-1],x,y,'#52b5d162');
      for(const side of [-1,1])for(const top of [-1,1])stream(side,top);
      face([-1,-1,1],x,y,'#bef7f8a3');
      face([-1,1,-1],x,z,'#0cbec532');
      face([1,-1,-1],y,z,'#fbd77140');
      dot(200,125,blue,5);
    }
    for(const [x,y] of [[35,30],[366,216]]){
      line([[x-4,y],[x+4,y]],'#91afd3');
      line([[x,y-4],[x,y+4]],'#91afd3');
    }
    [torus,waves,sharing][index]();
  });
})();
