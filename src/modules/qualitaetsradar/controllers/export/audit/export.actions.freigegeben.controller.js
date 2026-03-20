const massnahmenModel =
  require('../../../models/massnahmen');

const begehungExportService =
  require('@tenant/services/begehungExportService');

const translate =
  require('@utils/translate.util');

const { formatDate } =
  require('@utils/date.util');

// 🔒 Guards
function ensurePgClient(req) {
  if (!req.pgClient) throw new Error('req.pgClient missing');
}

function ensureAuthenticated(req) {
  if (!req.tenantUser) throw new Error('not authenticated');
}

// 📤 Export freigegebene Maßnahmen (CSV / PDF)
exports.exportFreigegeben = async (req, res) => {
  try {
    ensureAuthenticated(req);
    ensurePgClient(req);

    const mandant_id =
      req.session?.user?.mandant_id || req.mandant_id;

    // ---------------------------------------
    // 🔎 Query lesen
    // ---------------------------------------
    const { from, to, kategorie } = req.query;

    // ---------------------------------------
    // 🔎 Prüfbereich-Titel auflösen (für Export)
    // ---------------------------------------
    let pruefbereichTitel = null;

    if (kategorie) {
      const result = await req.pgClient.query(
        'SELECT titel FROM kategorien WHERE uuid = $1 LIMIT 1',
        [kategorie]
      );

      if (result.rows.length > 0) {
        pruefbereichTitel = result.rows[0].titel;
      }
    }

    // ---------------------------------------
    // 📥 Maßnahmen laden (OHNE Pagination)
    // ---------------------------------------
    let massnahmen = await massnahmenModel.getAll(
      req.pgClient,
      mandant_id,
      {
        from,
        to,
        kategorie,
        ticket_status: null,
        page: null,
        limit: null,
        export: true
      }
    );

    // 🎫 Nur Maßnahmen mit Ticket
    massnahmen = massnahmen.filter(m => m.ticket_id);

    if (massnahmen.length === 0) {
      req.flash('info', 'Keine freigegebenen Maßnahmen gefunden.');
      return res.redirect(
        '/qualitaetsradar/actions/freigegeben'
      );
    }

    const now = new Date();

    // ---------------------------------------
    // ✅ Normalisierung (einmal zentral)
    // ---------------------------------------
    massnahmen = massnahmen.map(m => {
      const dueDateObj = m.due_date ? new Date(m.due_date) : null;
      const isValidDue =
        dueDateObj && !isNaN(dueDateObj.getTime());
    
      return {
        ...m,
    
        // UI Labels (KEINE Date-Logik im View)
        sitzung_label: formatDate(m.durchfuehrung),
        due_date_label: formatDate(m.due_date),
    
        pruefbereich: m.kategorie_titel || '—',
    
        ticket_status_label: m.ticket_status
          ? translate.mapTicketStatus(m.ticket_status)
          : '—',
    
        overdue:
          Boolean(
            isValidDue &&
            m.ticket_status !== 'closed' &&
            dueDateObj < now
          )
      };
    });

    // ---------------------------------------
    // 📁 Dateiname
    // ---------------------------------------
    const safeDate = new Date().toISOString().slice(0, 10);
    const baseFilename =
      `freigegebene_massnahmen_${safeDate}`;

    // ---------------------------------------
    // 📌 Export Meta (MIT Titel statt UUID)
    // ---------------------------------------
    const exportMeta = {
      exportedAt: new Date(),
      filter: {
        from: from || null,
        to: to || null,
        pruefbereich: pruefbereichTitel || null
      }
    };

    // ---------------------------------------
    // 📄 CSV EXPORT
    // ---------------------------------------
    if (req.params.format === 'csv') {

      const file =
        await begehungExportService.exportMassnahmenCsv(
          massnahmen,
          req.tenantSlug,
          `${baseFilename}.csv`,
          exportMeta
        );

      return res.download(file, `${baseFilename}.csv`);
    }

    // ---------------------------------------
    // 📄 PDF EXPORT
    // ---------------------------------------
    if (req.params.format === 'pdf') {

      const file =
        await begehungExportService.exportMassnahmenPdf(
          massnahmen,
          req.tenantSlug,
          `${baseFilename}.pdf`,
          exportMeta
        );

      return res.download(file, `${baseFilename}.pdf`);
    }

    req.flash('error', 'Unbekanntes Exportformat.');
    return res.redirect(
      '/qualitaetsradar/actions/freigegeben'
    );

  } catch (err) {
    console.error('[exportFreigegeben] ❌', err);
    req.flash('error', 'Fehler beim Export.');
    return res.redirect(
      '/qualitaetsradar/actions/freigegeben'
    );
  }
};