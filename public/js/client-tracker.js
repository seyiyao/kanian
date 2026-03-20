(function () {
  'use strict';

  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
  const hasUser = !!window.user;

  // ✅ Nur starten, wenn ein eingeloggter User existiert UND ein CSRF-Token vorhanden ist
  if (!hasUser || !csrfToken) return;

  const ENDPOINT = '/frontend/log-client-action';
  const BASE_HEADERS = {
    'Content-Type': 'application/json',
    'x-csrf-token': csrfToken
  };

  function send(action) {
    if (!action) return;

    // bewusst "fire-and-forget": keine await-Kette nötig
    fetch(ENDPOINT, {
      method: 'POST',
      headers: BASE_HEADERS,
      credentials: 'same-origin',   // Session-Cookie mitsenden
      body: JSON.stringify({ action }),
      cache: 'no-store',
      keepalive: true               // hilft bei Navigation/Tab-Schließen
    }).catch(err => {
      // Nur leise loggen – UI nicht stören
      console.error('❌ Fehler beim Senden:', err);
    });
  }

  // 📄 Seitenaufruf
  send(`📄 Seite geladen: ${window.location.pathname}`);

  // 🖱 Generische Klicks
  document.addEventListener('click', (e) => {
    const t = e.target;
    const label =
      t?.innerText?.trim() ||
      t?.value ||
      t?.id ||
      'Unbekannt';
    send(`🖱 Klick auf: ${label}`);
  });

  // 🧭 Einmaliges Scroll-Signal
  let scrollLogged = false;
  window.addEventListener('scroll', () => {
    if (!scrollLogged && window.scrollY > 100) {
      scrollLogged = true;
      send('🧭 Scroll-Interaktion');
    }
  }, { passive: true });

  // 🚨 JS-Fehler
  window.addEventListener('error', (event) => {
    const { message, filename, lineno } = event || {};
    send(`🚨 JS-Fehler: ${message} @ ${filename}:${lineno}`);
  });

  // 🔁 Manueller Hook
  window.logClientAction = function (action) {
    send(action);
  };
})();
