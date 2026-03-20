document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form[action="/checklists/hygiene/submit"]'); // ➡️ Richtige URL
  if (!form) return;

  form.addEventListener('submit', (e) => {
    const statuses = form.querySelectorAll('select[name="status"]');
    let validCount = 0;

    statuses.forEach((sel) => {
      if (sel.value && sel.value !== '') validCount++;
    });

    if (validCount === 0) {
      e.preventDefault();
      alert('⚠️ Bitte mindestens einen Punkt bewerten, bevor du speicherst.');
    }
  });
});
