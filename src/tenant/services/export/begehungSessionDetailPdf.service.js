const { mapAnswer } = require('@utils/translate.util');
const { renderPdf } = require('@utils/export/exportPdf.util');
// --------------------------------------------------
// 📄 PDF einer einzelnen Session (Detail)
// --------------------------------------------------
exports.exportSessionDetailPdf = async (
  session,
  antworten,
  tenantSlug = 'defaultTenant'
) => {

  // 🔐 Sicherheits-Helfer
  const escape = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  function normalizeAnswer(value) {
    if (!value) return null;

    if (typeof value === 'string' && value.trim().startsWith('[')) {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }

    return value;
  }

  const html = `
  <html lang="de">
  <head>
    <meta charset="UTF-8">
    <style>
      body { font-family: Arial, sans-serif; margin: 40px; color: #111; }
      h1 { color: #004080; margin-bottom: 20px; }
      .meta { margin-bottom: 20px; }
      .meta p { margin: 4px 0; }
      .frage { font-weight: 600; margin-top: 18px; }
      .antwort { margin: 6px 0; }
      .kommentar { color: #555; font-size: 12px; margin-bottom: 12px; }
      hr { margin: 25px 0; }
    </style>
  </head>
  <body>

    <h1>Begehung vom ${escape(
      new Date(session.durchfuehrung).toLocaleDateString('de-DE')
    )}</h1>

    <div class="meta">
      <p><strong>Prüfbereich:</strong> ${escape(session.pruefbereich_titel || '—')}</p>
      <p><strong>Durchführer:</strong> ${escape(session.durchfuehrender_name || '—')}</p>
    </div>

    <hr />

    <h2>Antworten</h2>

    ${(antworten || [])
      .map((a) => {
        const normalized = normalizeAnswer(a.antwort);
        const translated = mapAnswer(normalized) || '—';

        return `
        <div class="frage">
          ${escape(a.frage || '—')}
        </div>

        <div class="antwort">
          ${escape(translated)}
        </div>

        ${
          a.kommentar
            ? `<div class="kommentar">Kommentar: ${escape(a.kommentar)}</div>`
            : ''
        }
      `;
      })
      .join('')}

  </body>
  </html>
  `;

  return await renderPdf({
    html,
    filename: `begehung-${session.uuid}.pdf`,
    tenantSlug,
    landscape: false
  });
};