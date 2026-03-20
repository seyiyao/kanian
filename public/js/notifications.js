// ============================================================
// 📢 Kanian Notifications – Final 2025 Stable Version
// ============================================================

(function () {
  'use strict';

  const csrfToken =
    document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

  const BASE_FETCH_OPTS = {
    credentials: 'same-origin', // Session-Cookie mitsenden
    cache: 'no-store'
  };

  function withTimeout(ms = 5000) {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), ms);
    return { controller, clear: () => clearTimeout(t) };
  }

  async function safeFetchJson(url, opts = {}) {
    const { controller, clear } = withTimeout(5000);
    try {
      const res = await fetch(url, { signal: controller.signal, ...BASE_FETCH_OPTS, ...opts });
      clear();
      if (!res.ok) return null;
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) return null;
      return await res.json();
    } catch {
      clear();
      return null;
    }
  }

  /**
   * Aktualisiert den roten Badge (Anzahl ungelesener Benachrichtigungen)
   */
  async function updateNotifBadge() {
    try {
      const json = await safeFetchJson('/notifications');
      if (!json) return;

      const { notifications } = json;
      const badge = document.getElementById('notifBadge');
      if (!badge) return;

      const count = notifications?.length || 0;
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline-block' : 'none';
    } catch (err) {
      console.error('⚠️ Fehler beim Aktualisieren des Notification-Badges:', err);
    }
  }

  /**
   * Lädt Benachrichtigungen in das Dropdown-Menü
   */
  async function loadNotifications() {
    try {
      const json = await safeFetchJson('/notifications');
      const menu = document.getElementById('notifMenu');
      const badge = document.getElementById('notifBadge');
      if (!menu) return;

      if (!json || !Array.isArray(json.notifications)) {
        // Fallback: stilles Leeren/Standardanzeige
        menu.innerHTML = `
          <span class="dropdown__item text-muted">Keine neuen Benachrichtigungen</span>
          <div class="dropdown__divider"></div>
          <a href="/notifications/all" class="dropdown__item text-primary">📜 Verlauf anzeigen</a>
        `;
        if (badge) badge.style.display = 'none';
        return;
      }

      const { notifications } = json;

      // 🔸 Wenn keine neuen Benachrichtigungen vorhanden
      if (!notifications.length) {
        if (badge) badge.style.display = 'none';
        menu.innerHTML = `
          <span class="dropdown__item text-muted">Keine neuen Benachrichtigungen</span>
          <div class="dropdown__divider"></div>
          <a href="/notifications/all" class="dropdown__item text-primary">📜 Verlauf anzeigen</a>
        `;
        return;
      }

      // 🔹 Es gibt neue Benachrichtigungen
      if (badge) {
        badge.style.display = 'inline-block';
        badge.textContent = notifications.length;
      }

      // Benachrichtigungen + Verlauf-Link ins Menü einfügen
      menu.innerHTML =
        notifications
          .map(
            (n) => `
              <a href="${n.link || '#'}" class="dropdown__item notification-item" data-id="${n.id}">
                ${n.message}
              </a>`
          )
          .join('') +
        `
          <div class="dropdown__divider"></div>
          <a href="/notifications/all" class="dropdown__item text-primary">📜 Verlauf anzeigen</a>
        `;

      // 🔔 Klick-Listener: Nachricht als gelesen markieren
      document.querySelectorAll('.notification-item').forEach((el) => {
        el.addEventListener('click', async (ev) => {
          // Wenn kein echter Link vorhanden ist, Navigation unterbinden
          if (!el.getAttribute('href') || el.getAttribute('href') === '#') {
            ev.preventDefault();
          }

          const id = el.dataset.id;
          if (!id) return;

          try {
            await fetch(`/notifications/${encodeURIComponent(id)}/read`, {
              method: 'POST',
              headers: csrfToken ? { 'x-csrf-token': csrfToken } : {},
              ...BASE_FETCH_OPTS
            });
            await updateNotifBadge();
          } catch (err) {
            console.error('❌ Fehler beim Markieren als gelesen:', err);
          }
        });
      });
    } catch (err) {
      console.error('❌ Fehler beim Laden der Benachrichtigungen:', err);
    }
  }

  // ============================================================
  // 🔄 Initialisierung beim Laden der Seite
  // ============================================================
  document.addEventListener('DOMContentLoaded', () => {
    // Sofort beim Start laden
    updateNotifBadge();
    loadNotifications();

    // Alle 2 Minuten Badge aktualisieren
    setInterval(updateNotifBadge, 120000);

    // Dropdown neu laden, wenn Glocke geöffnet wird
    const notifToggle = document.getElementById('notifToggle');
    if (notifToggle) notifToggle.addEventListener('click', loadNotifications);
  });
})();
