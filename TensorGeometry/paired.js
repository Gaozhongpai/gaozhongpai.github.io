/* Display data for the synthetic experiments. No training data or network access. */
(() => {
  'use strict';
  if (!document.getElementById('paired')) return;
  // Each row has (low, estimate, high) at the two nested sample sizes.
  // Intervals are rounded outward. Trials are matched across the two settings.
  const pcData = [
    [0.027143, 0.15192599, 0.196816, 0.094781, 0.15439882, 0.177375],
    [0.022865, 0.14707971, 0.192231, 0.092406, 0.15181373, 0.17481],
    [0.02277, 0.14641737, 0.191464, 0.091281, 0.15099275, 0.174096],
    [0.029802, 0.15396585, 0.198526, 0.089418, 0.14902717, 0.172178],
    [0.038226, 0.1621174, 0.206288, 0.095562, 0.15531465, 0.178318],
    [0.028935, 0.15312173, 0.197817, 0.093632, 0.15298084, 0.1759],
    [0.023724, 0.14787693, 0.19299, 0.093564, 0.15308982, 0.176095],
    [0.033638, 0.15792131, 0.202436, 0.097271, 0.15658851, 0.179332],
    [0.022081, 0.14693897, 0.192328, 0.090401, 0.15025338, 0.173449],
    [0.023341, 0.14762157, 0.192765, 0.09224, 0.1516043, 0.174598],
    [0.022588, 0.14724638, 0.192515, 0.0955, 0.1550683, 0.178022],
    [0.026464, 0.1511109, 0.196138, 0.092205, 0.15190879, 0.175026],
    [0.02885, 0.15321119, 0.197949, 0.092424, 0.15170989, 0.174683],
    [0.018016, 0.14278608, 0.188366, 0.08795, 0.14765531, 0.170911],
    [0.035291, 0.15982071, 0.204198, 0.09312, 0.15260272, 0.175622],
    [0.025686, 0.1502452, 0.195357, 0.088633, 0.14811927, 0.17125],
    [0.028616, 0.1541465, 0.199047, 0.095668, 0.15523094, 0.178124],
    [0.023837, 0.14848245, 0.193595, 0.090256, 0.15005444, 0.173275],
    [0.018845, 0.14252251, 0.187719, 0.090288, 0.14969405, 0.172752],
    [0.029454, 0.15371202, 0.198528, 0.092913, 0.15247326, 0.175464],
    [0.03046, 0.15501107, 0.19989, 0.094349, 0.15387202, 0.176839],
    [0.027558, 0.15156544, 0.196377, 0.08977, 0.14921587, 0.172306],
    [0.01912, 0.14302036, 0.188353, 0.090789, 0.15042194, 0.173562],
    [0.031262, 0.15622213, 0.200961, 0.095722, 0.15556955, 0.178577],
    [0.030791, 0.15552724, 0.200277, 0.092018, 0.15166922, 0.174785],
    [0.030923, 0.15417487, 0.198457, 0.093968, 0.15360276, 0.176603],
    [0.027284, 0.15148569, 0.196354, 0.089133, 0.1485419, 0.171672],
    [0.027849, 0.15225385, 0.197, 0.092872, 0.15227241, 0.175256],
    [0.016976, 0.14208617, 0.188023, 0.089367, 0.14891716, 0.172115],
    [0.025677, 0.14994808, 0.194913, 0.090642, 0.15043892, 0.173644],
    [0.02875, 0.1521377, 0.196846, 0.08983, 0.14931108, 0.172406],
    [0.020122, 0.14399618, 0.189227, 0.092946, 0.15244189, 0.175416]
  ];

  // Fixed, spectral, combined scores, then the signs of the two certified gains.
  // Signs come from the joint confidence calculation, not the rounded scores.
  const pcRuns = [
    [0.322183772, 0.43560001, 0.322176505, -1, 1],
    [0.322169816, 0.435597171, 0.32218054, -1, -1],
    [0.322171546, 0.435599579, 0.322169898, -1, 1],
    [0.32218222, 0.322170673, 0.322175746, 1, 1],
    [0.322177349, 0.4354411, 0.322172474, -1, 1],
    [0.322173776, 0.435588929, 0.322173523, -1, 0],
    [0.322170719, 0.322175769, 0.322172134, -1, -1],
    [0.322188884, 0.435563123, 0.322176335, -1, 1],
    [0.322171385, 0.433638, 0.322176548, -1, -1],
    [0.32216997, 0.435384327, 0.322171777, -1, -1],
    [0.322171958, 0.435595859, 0.322170736, -1, 1],
    [0.322176035, 0.434879289, 0.32217097, -1, 1]
  ];
  const $ = id => document.getElementById(id);
  const buttonSet = selector => Array.from(document.querySelectorAll('#paired ' + selector));
  const renderChoice = (nodes, ix) => nodes.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === ix)));
  const median = a => {
    const b = a.slice().sort((x, y) => x - y);
    return (b[15] + b[16]) / 2;
  };

  // A single illustrative clip. Changes here never alter population averages.
  const groups = buttonSet('[data-triple]');
  function renderSigns() {
    const products = groups.map(group => {
      let product = 1;
      Array.from(group.querySelectorAll('button')).forEach((btn, i) => {
        const up = btn.textContent === '+';
        btn.setAttribute('aria-label', 'Group ' + group.dataset.triple + ', change ' + (i + 1) +
          (up ? ' brighter' : ' darker') + '. Flip sign.');
        btn.classList.toggle('pc-negative', !up);
        if (!up) product *= -1;
      });
      group.querySelector('strong').textContent = product > 0 ? '+1' : '−1';
      return product;
    });
    $('pc-b').textContent = products[1] === 1 ? '+1' : '−1';
    $('pc-match').textContent = products[0] === products[1] ? 'Yes' : 'No';
  }
  buttonSet('[data-triple] button').forEach(btn => btn.addEventListener('click', () => {
    btn.textContent = btn.textContent === '+' ? '−' : '+';
    renderSigns();
  }));
  renderSigns();

  const samples = buttonSet('[data-pairs]');
  const truth = 2013561 / 13281250;
  const ymax = .22;
  const height = v => (100 * v / ymax) + '%';
  const strips = pcData.map(() => {
    const bar = document.createElement('i');
    bar.append(document.createElement('span'));
    $('pc-bars').append(bar);
    return bar;
  });
  $('pc-chart').style.setProperty('--price-level', height(truth));
  function renderSamples(ix) {
    renderChoice(samples, ix);
    const values = pcData.map(r => r.slice(3 * ix, 3 * ix + 3));
    values.forEach(([lo, point, hi], i) => {
      const bar = strips[i];
      bar.style.bottom = height(lo);
      bar.style.height = height(hi - lo);
      bar.firstChild.style.bottom = (100 * (point - lo) / (hi - lo)) + '%';
    });
    const estimate = median(values.map(r => r[1])).toFixed(5);
    const width = median(values.map(r => r[2] - r[0])).toFixed(4);
    $('pc-estimate').textContent = estimate;
    $('pc-span').textContent = width;
    $('pc-chart').setAttribute('aria-label', '32 individual intervals for the cost at ' + samples[ix].textContent +
      ' pairs. All contain the true cost of 0.1516 and exclude zero. Median width ' + width + '.');
  }
  samples.forEach((btn, i) => btn.addEventListener('click', () => renderSamples(i)));
  renderSamples(0);

  const recipes = buttonSet('[data-recipe]');
  let arm = 2;
  let selected = 5;
  const mean = k => pcRuns.reduce((acc, r) => acc + r[k], 0) / pcRuns.length;
  const label = sign => sign > 0 ? 'Better' : sign < 0 ? 'Worse' : 'Unclear';
  const flags = () => pcRuns.map(row => row[2 + arm]);
  const runs = pcRuns.map((row, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.append(document.createElement('span'), document.createElement('b'));
    btn.firstChild.textContent = String(i + 1).padStart(2, '0');
    btn.addEventListener('click', () => {
      selected = i;
      renderRun();
    });
    $('pc-runs').append(btn);
    return btn;
  });
  function renderRun() {
    renderChoice(runs, selected);
    const r = pcRuns[selected];
    const sign = r[2 + arm];
    const name = arm === 2 ? 'Combined' : 'Spectral only';
    const gain = r[0] - r[arm];
    $('pc-selection').textContent = 'Run ' + (selected + 1) + ' · ' + label(sign) + ' from samples';
    $('pc-observed').textContent = 'Fixed ' + r[0].toFixed(8) + '  /  ' + name + ' ' + r[arm].toFixed(8);
    $('pc-explain').textContent = 'The simulator gives ' + (gain > 0 ? 'a reduction of ' : 'an increase of ') +
      Math.abs(gain).toFixed(8) + '. ' + (sign === 0
        ? 'The sample still allows both orderings. Either training rule could win.'
        : 'The sample supports the same ordering across the full confidence region.');
  }
  function renderRecipe(i) {
    arm = Number(recipes[i].dataset.recipe);
    renderChoice(recipes, i);
    const results = flags();
    const wins = results.filter(s => s === 1).length;
    const losses = results.filter(s => s === -1).length;
    const open = results.length - wins - losses;
    $('pc-rival').textContent = arm === 2 ? 'Combined mean' : 'Spectral mean';
    $('pc-anchor').textContent = mean(0).toFixed(8);
    $('pc-alt').textContent = mean(arm).toFixed(8);
    $('pc-gap').textContent = (mean(arm) - 0.5676 ** 2).toFixed(8);
    $('pc-verdict').textContent = wins + ' better · ' + losses + ' worse · ' + open + ' unclear';
    runs.forEach((btn, n) => {
      const s = results[n];
      btn.dataset.verdict = label(s).toLowerCase();
      btn.lastChild.textContent = s === 1 ? '✓' : s === -1 ? '×' : '?';
      btn.setAttribute('aria-label', 'Run ' + btn.firstChild.textContent + '. ' + label(s) + ' compared with fixed.');
    });
    $('pc-conclusion').textContent = arm === 2
      ? 'The fixed head was already close to the best possible two-number code. Adding the spectral term reduced the mean score by just ' + (mean(0) - mean(2)).toFixed(7) + '.'
      : 'Dropping the fixed head raised the mean score by ' + (mean(1) - mean(0)).toFixed(5) + '. The spectral term alone won just once, in run 4.';
    renderRun();
  }
  recipes.forEach((btn, i) => btn.addEventListener('click', () => renderRecipe(i)));
  renderRecipe(0);
})();
