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
    result.textContent = name + (wrong === 0 ? ' gets all 6 answers right.' :
      ' gets ' + wrong + ' of 6 answers wrong.');
    result.dataset.best = String(wrong === (group === 'A' ? 0 : 2));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && predictions.animate) {
      predictions.animate([{ opacity: .48 }, { opacity: 1 }], { duration: 180 });
    }
  }

  function changeCase(next) {
    group = next;
    cases.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === group)));
    choices.forEach((button, i) => {
      const misses = colorMisses[group][i], total = i + misses;
      const [name, digit, color, sum] = button.children;
      name.textContent = group + (i + 1);
      digit.textContent = i;
      color.textContent = misses;
      sum.textContent = total + ' / 6';
      button.setAttribute('aria-label', name.textContent + ', digit errors ' + i +
        ', color errors ' + misses + ', total ' + total + ' of 6');
      button.classList.toggle('is-best', total === (group === 'A' ? 0 : 2));
    });
    const isA = group === 'A';
    lab.querySelector('#lineup-note').textContent = isA
      ? 'A1 wins both tasks. What happens if a different model wins on color?'
      : 'B1 reads all the digits. B3 gets every color. The best single model still misses two answers.';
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

  const options = document.querySelectorAll('[data-frame]');
  options.forEach(button => button.addEventListener('click', () => {
    const frame = Number(button.dataset.frame);
    options.forEach(node => node.setAttribute('aria-pressed', String(button === node)));
    ['first-answer', 'second-answer'].forEach((id, i) => {
      const target = document.getElementById(id);
      const seen = frame === 0 || frame === i + 1;
      target.textContent = seen ? 'Seen · 0% error' : 'Guess · 50% error';
      target.classList.toggle('guess', !seen);
    });
    document.getElementById('frame-price').textContent = frame ? '25%' : '0%';
  }));
})();

document.getElementById('copy-gst').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const citation = document.getElementById('bib-gst');
  try {
    await navigator.clipboard.writeText(citation.textContent);
    button.textContent = 'Copied';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(citation);
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = 'Text selected · copy to clipboard';
  }
  setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 2500);
});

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
      ? 'Rank the four models separately on each task. Count errors out of three.'
      : 'Each dot is one model. Lower and farther left is better.';
  }));
})();
