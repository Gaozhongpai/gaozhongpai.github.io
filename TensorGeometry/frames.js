'use strict';
(() => {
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
    document.querySelectorAll('[data-card]').forEach((card,i) => {
      card.dataset.kept = String(frame === 0 || frame === i + 1);
    });
    document.getElementById('frame-price').textContent = frame ? '25%' : '0%';
  }));
})();
