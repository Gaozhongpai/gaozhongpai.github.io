/* Three Weierstrass models and two ways to obtain their local data.
   No API or precomputed results are needed to run the experiments. */
const Models = (() => {
  const curves = {
    book: {letter:'A',title:'入门算例', conductor:32, example:5, label:'32.a3', eta:[4,8], eq:'y² = x³ − x',
      coefficients:[0,0,-1,0], lmf:'32/a/3'},
    eleven: {letter:'B',title:'对照算例', conductor:11, example:31, label:'11.a2', eta:[1,11], eq:'y² + y = x³ − x² − 10x − 20',
      coefficients:[1,-1,-10,-20], lmf:'11/a/2'},
    quanta: {letter:'C',title:'Quanta', conductor:124912, example:31, label:'124912.c1', eq:'y² = x³ + x + 17',
      coefficients:[0,0,1,17], lmf:'124912/c/1'}
  };
  // Use the same equation for the complex chart and both finite fields.
  for(const E of Object.values(curves)){
    const [c,h,i,k]=E.coefficients;
    E.lhs=y=>y*y+c*y;
    E.rhs=x=>((x+h)*x+i)*x+k;
  }
  const mod = (x,p) => (x%p+p)%p;
  const memo = new Map();
  function count(key,p) {
    const k=key+'/'+p;
    if (memo.has(k)) return memo.get(k);
    const out=solutions(curves[key],p);
    memo.set(k,out);
    return out;
  }
  function solutions(curve,p) {
    const points=[], columns=[];
    const ys=Array.from({length:p},()=>[]);
    for(let y=0;y<p;y++) ys[mod(curve.lhs(y),p)].push(y);
    for(let x=0;x<p;x++){
      const rhs=mod(curve.rhs(x),p);
      columns.push({rhs,ys:ys[rhs]});
      for (const y of ys[rhs]) points.push([x,y]);
    }
    // Each projective curve has one further rational point at infinity.
    return {p,points,columns,N:points.length+1,a:p-points.length};
  }
  function orbit(key,p) {
    const {a,N}=count(key,p);
    const theta=Math.acos(a/(2*Math.sqrt(p)));
    return {p,a,N,theta,degrees:theta*180/Math.PI,period:Math.log(p),
      twice:a*a-2*p,sym2:a*a-p};
  }
  // Fix both global objects before reading any of the primes.
  function linked(key,selected,other=false){
    const curve=curves[key],form=other?curves[key==='book'?'eleven':'book']:curve;
    const primes=[5,13,31];
    if(!primes.includes(selected))primes[1]=selected;
    const rows=primes.map(p=>{
      const {a,N}=count(key,p);
      return {p,N,a,b:form.a[p],period:Math.log(p)};
    });
    return {curve,form,rows};
  }
  // Elapsed seconds are illustrative. One prime return takes 2.65 log p
  // seconds on screen. Sym² doubles the angle, never the elapsed time.
  function orbitFrame(o,mode,seconds,still=false,guided=false){
    const laps=mode==='twice'?2:1, speed=mode==='sym2'?2:1;
    const period=2.65*o.period, run=period*laps;
    const t=guided?seconds:seconds%(run+2);
    const step=still?laps:Math.min(laps,t/period);
    return {laps,step,angle:step*speed*o.theta,final:laps*speed*o.theta,
            lap:Math.min(laps,Math.floor(step)+1),square:mode==='sym2'};
  }
  // Count over a quadratic extension for the small odd good primes in the
  // guide. Encode x+y*t as x+p*y with t^2=d. This uses no Frobenius traces.
  function extension(key,p){
    const cache='quad/'+key+'/'+p;
    if(memo.has(cache))return memo.get(cache);
    const q=p*p, squares=new Set();
    for(let j=0;j<p;j++)squares.add(j*j%p);
    let d=2;while(squares.has(d))d++;
    const idx=(a,b)=>mod(a,p)+p*mod(b,p);
    // Coefficients of y^2 + c*y = x^3 + h*x^2 + i*x + k
    const [c,h,i,k]=curves[key].coefficients;
    const left=new Uint16Array(q),right=[];
    for(let u=0;u<p;u++)for(let v=0;v<p;v++){
      const m=u*u+d*v*v,n=2*u*v;
      left[idx(m+c*u,n+c*v)]++;
      right.push(idx(u*m+d*v*n+h*m+i*u+k,u*n+v*m+h*n+i*v))
    }
    const out={q,d,N:right.reduce((s,j)=>s+left[j],1)};
    memo.set(cache,out);return out
  }
  function series(key,n) {
    const curve=curves[key], a=Array(n+1).fill(0);
    a[1]=1;
    if (curve.eta) {
      // Multiply truncated polynomials in descending order for each factor.
      for (const s of curve.eta) for(let j=s;j<n;j+=s)
        for (let t=0;t<2;t++) for(let d=n;d>j;d--) a[d]-=a[d-j];
    } else {
      // Build the Quanta example from local Euler factors. At 2 the
      // reduction is additive. Bad odd primes 37 and 211 are above n=31.
      for (let i=2;i<=n;i++){
        let p=2;
        while(i%p!==0)p++;
        const A = p===2?0:count(key,p).a;
        a[i]=A*a[i/p]-(curve.conductor%p!==0 && i%(p*p)===0 ? p*a[i/p/p] : 0);
      }
    }
    return a;
  }
  for(const k of Object.keys(curves)) curves[k].a=series(k,31);
  function hecke(q) {
    const paths=(q+1)**2, unique=q*(q+1);
    return {paths,unique,total:unique+1,common:q+1};
  }
  return {curves,count,solutions,series,hecke,mod,orbit,orbitFrame,linked,extension};
})();
if(typeof module !== 'undefined')module.exports=Models;
