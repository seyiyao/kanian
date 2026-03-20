document.addEventListener('DOMContentLoaded', () => {
  const forms = document.querySelectorAll('form.needs-validation, form.m-0');

  forms.forEach(form => {
    const inputs = form.querySelectorAll('input[type="number"]');
    const saveBtn = form.querySelector('button[type="submit"], button');

    // Live-Validierung
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        const value = input.value.trim();
        if (value === '' || Number(value) < 0) {
          input.classList.add('is-invalid');
          input.classList.remove('is-valid');
        } else {
          input.classList.remove('is-invalid');
          input.classList.add('is-valid');
        }
      });
    });

    // 🔄 Speichern-Animation
    form.addEventListener('submit', e => {
      let valid = true;
      inputs.forEach(input => {
        const value = input.value.trim();
        if (value === '' || Number(value) < 0) {
          input.classList.add('is-invalid');
          valid = false;
        }
      });

      if (!valid) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // Animation starten
      if (saveBtn) {
        saveBtn.disabled = true;
        const originalHtml = saveBtn.innerHTML;
        saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span> Speichern...';

        // Nur Demo-UI-Feedback – nach 1,5 s grün checken
        setTimeout(() => {
          saveBtn.innerHTML = '<i class="bi bi-check-circle-fill me-1"></i> Gespeichert!';
          saveBtn.classList.remove('btn-primary');
          saveBtn.classList.add('btn-success');

          setTimeout(() => {
            saveBtn.innerHTML = originalHtml;
            saveBtn.classList.remove('btn-success');
            saveBtn.classList.add('btn-primary');
            saveBtn.disabled = false;
          }, 2000);
        }, 1500);
      }
    });
  });
});
