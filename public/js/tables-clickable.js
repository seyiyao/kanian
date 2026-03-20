document.addEventListener('DOMContentLoaded', () => {

  document.querySelectorAll('.clickable-row').forEach(row => {

    row.style.cursor = 'pointer';
    row.setAttribute('tabindex', '0');

    row.addEventListener('click', (e) => {

      // Interaktive Elemente ignorieren
      if (e.target.closest('a, button, input, select, textarea, form')) {
        return;
      }

      const href = row.dataset.href;
      if (!href) return;

      // Cmd / Ctrl Click → neues Tab
      if (e.metaKey || e.ctrlKey) {
        window.open(href, '_blank');
        return;
      }

      window.location.href = href;
    });

    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const href = row.dataset.href;
        if (href) {
          window.location.href = href;
        }
      }
    });

  });

});
