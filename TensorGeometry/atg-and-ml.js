'use strict';
(() => {
  const lab = document.querySelector('.compare-lab');
  const code = lab.querySelector('#symbol-row').cells;
  const color = lab.querySelector('#color-row').cells;
  const symbols = ['A', 'B', 'C', 'D'];
  const notes = {
    2: 'With two symbols, the encoder preserves the digit and loses both red labels.',
    3: 'The third symbol separates the red 7 from the blue 7. Only the red 2 is misclassified.',
    4: 'Four symbols encode all four label pairs. Sharing now costs zero.'
  };

  function update() {
    const d = Number(lab.querySelector('[name=size]:checked').value);
    const s = Number(lab.querySelector('[name=distance]:checked').value);
    const price = s * Math.log2(d);
    const shown = Number(price.toFixed(3));
    const sign = Number.isInteger(price) ? '=' : '≈';

    lab.dataset.distance = s;
    lab.querySelector('#wire-distance').textContent = 's = ' + s;
    lab.querySelector('#index-set').textContent = 'j ∈ {' + symbols.slice(0,d).join(', ') + '}';
    lab.querySelector('#wire-total').textContent = (sign === '=' ? '' : '≈ ') + shown;

    // Columns are blue 7, blue 2, red 7, red 2. Unassigned red inputs
    // share a code with the same digit in blue, so only the color can be wrong.
    let errors = 0;
    for (let i = 0; i < symbols.length; i++) {
      const j = i < d ? i : i - 2;
      const wrong = j !== i;
      code[i+1].textContent = symbols[j];
      color[i+1].textContent = j < 2 ? 'Blue' : 'Red';
      color[i+1].classList.toggle('miss',wrong);
      if (wrong) {
        const mark = document.createElement('b');
        mark.textContent = '×';
        color[i+1].append(mark);
        errors++;
      }
    }
    lab.querySelector('#shared-total').textContent = errors;
    lab.querySelector('#cost-total').textContent = errors / 8;
    lab.querySelector('#summary-stats').textContent = 'd = ' + d + ' · s = ' + s + ' · H ' + sign + ' ' + shown + ' · Γ = ' + errors / 8;
    lab.querySelector('#example-note').textContent = notes[d];
  }
  lab.addEventListener('change', update);
  // Restore radio state on navigation back to the experiment.
  window.addEventListener('pageshow', update);
  update();
})();
