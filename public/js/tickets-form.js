// 📁 public/js/tickets-form.js
// Vereinfachte Clientseitige Validierung (Quick + Advanced Mode kompatibel)

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form#createTicket');
  if (!form) return;

  const title = form.querySelector('#title');
  const location = form.querySelector('#location');
  const urgency = form.querySelector('#urgency');

  form.addEventListener('submit', e => {
    let valid = true;

    // =====================================================
    // 🟢 TITEL IST IMMER PFLICHT
    // =====================================================

    if (!title.value.trim() || title.value.trim().length < 3) {
      title.classList.add('is-invalid');
      valid = false;
    } else {
      title.classList.remove('is-invalid');
    }

    // =====================================================
    // ⚙️ ADVANCED FELDER NUR VALIDIEREN WENN AUSGEFÜLLT
    // =====================================================

    if (location && location.value.trim()) {
      location.classList.remove('is-invalid');
    }

    if (urgency && urgency.value) {
      urgency.classList.remove('is-invalid');
    }

    if (!valid) {
      e.preventDefault();
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
    }
  });
});
