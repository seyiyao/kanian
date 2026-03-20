document.addEventListener('DOMContentLoaded', () => {
  const select = document.getElementById('antwort_typ_select');
  const werteWrapper = document.getElementById('werte-wrapper');
  if (!select || !werteWrapper) return;

  function toggleWerteInput() {
    const selectedOption = select.options[select.selectedIndex];
    const requiresWerte = selectedOption?.dataset?.requiresWerte === 'true';
    werteWrapper.style.display = requiresWerte ? 'block' : 'none';
  }

  select.addEventListener('change', toggleWerteInput);
  toggleWerteInput();
});
