for (const chart of document.querySelectorAll('[data-gr-results]')) {
  const controls = chart.querySelector('[data-gr-controls]');
  const rows = chart.querySelectorAll('[data-gr-group]');
  const buttons = controls.querySelectorAll('[data-gr-select]');
  controls.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const selection = button.dataset.grSelect;
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      for (const row of rows) {
        row.hidden = selection !== 'Both' && row.dataset.grGroup !== selection;
      }
    });
  }
}
