// GST, page 2. The encoders differ. Both classifiers stay fixed.
(() => {
  const lab = document.getElementById('digits');
  const inputs = [[7, 'Blue'], [7, 'Red'], [2, 'Blue']];
  const colorMisses = { A: [0, 3, 2, 1], B: [2, 1, 0, 3] };
  const choices = Array.from(lab.querySelectorAll('[data-model]'));
  const cases = Array.from(lab.querySelectorAll('[data-case]'));
  const result = lab.querySelector('#digit-result');
  const predictions = lab.querySelector('#digit-predictions tbody');
  const flip = lab.querySelector('#switch-lineup');
  const best = set => Math.min(...colorMisses[set].map((misses,i) => i + misses));
  let group = 'A', chosen = 0;

  function evaluate(index) {
    const digitErrors = index, colorErrors = colorMisses[group][index];
    return inputs.map(([digit, color], image) => [
      image < digitErrors ? 9 - digit : digit,
      image >= 3 - colorErrors ? (color === 'Blue' ? 'Red' : 'Blue') : color
    ]);
  }

  function show() {
    const answers = evaluate(chosen);
    let wrong = 0;
    const name = group + (chosen + 1);
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === chosen)));
    answers.forEach((pair, i) => pair.forEach((answer, j) => {
      const cell = predictions.rows[j].cells[i+1];
      const hit = answer === inputs[i][j];
      if (!hit) wrong++;
      cell.dataset.hit = String(hit);
      const mark = document.createElement('i');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = hit ? '✓' : '×';
      cell.replaceChildren(String(answer), mark);
      cell.setAttribute('aria-label', answer + (hit ? ', correct' : ', incorrect'));
    }));
    const optimum = best(group);
    result.textContent = name + (wrong === 0 ? ' gets all 6 answers right.' :
      ' misses ' + wrong + ' of 6. ' + (wrong === optimum ? 'Tied for best in ' + group + '.' :
        'Best in ' + group + ' misses ' + optimum + '.'));
    result.dataset.best = String(wrong === optimum);
    const rows = inputs.map(([digit, color], i) => ({
      label:color + ' ' + digit, top:digit===7, bottom:color==='Blue', image:name,
      pixel:answers[i][0], verdict:answers[i][1]
    }));
    document.dispatchEvent(new CustomEvent('tg-model', { detail: { shared:true, rows } }));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && predictions.animate) {
      predictions.animate([{ opacity: .48 }, { opacity: 1 }], { duration: 180 });
    }
  }

  function changeCase(next) {
    if (next !== group) chosen = 0;
    group = next;
    cases.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === group)));
    choices.forEach((button, i) => {
      const misses = colorMisses[group][i], total = i + misses;
      const [name, digit, color, sum] = button.children;
      name.textContent = group + (i + 1);
      digit.textContent = i;
      color.textContent = misses;
      sum.textContent = total + ' / 6';
      // Keep the four visible columns in the accessible reading order.
      for (const [cell, label] of [[digit, 'Digit errors'], [color, 'Color errors'], [sum, 'Total errors']]) {
        const prefix = document.createElement('span');
        prefix.className = 'sr';
        prefix.textContent = ', ' + label + ' ';
        cell.prepend(prefix);
      }
      button.classList.toggle('is-best', total === best(group));
    });
    const isA = group === 'A';
    lab.querySelector('#lineup-note').textContent = isA
      ? 'A1 minimizes both losses. Switch to B to separate the two optima.'
      : 'B1 minimizes digit error. B3 minimizes color error. B2 splits the errors evenly.';
    flip.firstChild.textContent = isA ? 'Try B ' : 'Back to A ';
    show();
  }
  choices.forEach((button, i) => button.addEventListener('click', () => {
    chosen = i;
    show();
  }));
  cases.forEach(button => button.addEventListener('click', () => changeCase(button.dataset.case)));
  flip.addEventListener('click', () => changeCase(group === 'A' ? 'B' : 'A'));
  changeCase(group);

})();

// Ranking each column independently removes the link between the scores.
(() => {
  const reports = document.querySelector('.report-controls');
  const buttons = reports.querySelectorAll('[data-report]');
  reports.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    const blind = button.dataset.report === 'blind';
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('.anonymous-scores').hidden = !blind;
    document.querySelector('.plot-pair').hidden = blind;
    document.querySelector('.pair-note').hidden = blind;
    document.getElementById('plot-caption').textContent = blind
      ? 'Rank the four encoders separately on each task. Count errors out of three.'
      : 'Each point represents one encoder. Rings mark the shared optima.';
  }));
})();
