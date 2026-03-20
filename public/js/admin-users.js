
// public/js/admin-users.js
document.addEventListener('DOMContentLoaded', () => {
  
  // 🔒 Globale Confirm-Handler für alle Forms mit data-confirm
document.querySelectorAll('form[data-confirm]').forEach(form => {
  form.addEventListener('submit', (e) => {
    const msg = form.dataset.confirm || 'Wirklich ausführen?';
    if (!confirm(msg)) {
      e.preventDefault();
    }
  });
});
  // 🛡️ CSRF-Token aus Template übernehmen
  const csrfToken = window.CSRF_TOKEN;

  // 🔄 Rollenwechsel
  document.querySelectorAll('.role-select').forEach((select) => {
    select.addEventListener('change', async (e) => {
      const row = e.target.closest('tr');
      const userId = row.dataset.userid;
      const newRole = e.target.value;

      try {
        const res = await fetch('/admin/users/change-role', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-csrf-token': csrfToken
          },
          body: JSON.stringify({ user_id: userId, new_role: newRole })
        });

        const result = await res.json();
        if (result.success) {
          alert('✅ Rolle aktualisiert!');
        } else {
          alert(result.error || '❌ Fehler beim Aktualisieren.');
        }
      } catch (err) {
        console.error(err);
        alert('❌ Netzwerkfehler.');
      }
    });
  });

  // 🗑️ Nutzer löschen
  document.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const row = btn.closest('tr');
      const userId = row.dataset.userid;

      if (!confirm('Nutzer wirklich löschen?')) return;

      try {
        const res = await fetch(`/admin/users/api/${userId}`, {
          method: 'DELETE',
          headers: {
            'x-csrf-token': csrfToken
          }
        });

        const result = await res.json();
        if (result.success) {
          row.remove();
        } else {
          alert(result.error || '❌ Fehler beim Löschen.');
        }
      } catch (err) {
        console.error(err);
        alert('❌ Netzwerkfehler.');
      }
    });
  });
});
