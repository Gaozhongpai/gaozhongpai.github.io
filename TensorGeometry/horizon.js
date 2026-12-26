// Appendix J, one measured moment. At fixed first loss a, the feasible
// second loss ranges from a^n to a^(1/n), n = 2T.
(() => {
  const get = id => document.getElementById(id);
  const slider = get('horizon');
  const xy = (a,b) => [66 + 248*a,266 - 248*b].join(' ');
  function render() {
    const T = Number(slider.value), n = 2*T;
    const curve = Array.from({length: 401}, (_, i) => [i/400, (i/400)**n]);
    const points = curve.concat(curve.slice().reverse().map(([x,y])=>[y,x]));
    get('compatible').setAttribute('d', 'M'+points.map(p=>xy(...p)).join('L')+'Z');
    const m = n**(-1/(n-1)), a = n**(-2*n/(n*n-1));
    const loss = m - m**n, chord = a**(1/n)-a**n;
    get('loss-line').setAttribute('d','M'+xy(m**n,m**n)+'L'+xy(m**n,m));
    get('cost-line').setAttribute('d','M'+xy(a,a**n)+'L'+xy(a,a**(1/n)));
    get('steps-value').value = T;
    get('loss-value').textContent = loss.toFixed(3);
    get('cost-value').textContent = chord.toFixed(3);
    get('run-caption').textContent = 'After '+T+(T===1?' step':' steps')+', the worst expected regret for choosing between two equally priced feature sets is '+(loss/2).toFixed(4)+' with randomization.';
  }
  slider.addEventListener('input', render);
  render();
})();
