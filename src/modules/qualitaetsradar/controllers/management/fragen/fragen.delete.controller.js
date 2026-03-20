// src/modules/qualitaetsradar/controllers/management/fragen/fragen.delete.controller.js

const model = require('@qualitaetsradar-models/management/fragen');
const { audit } = require('@utils/audit/audit.helper');
const { flashAndRedirect, flashErrorAndRedirect } = require('@utils/flash');

module.exports = async function deleteFrage(req, res) {
  const mandant_id = req.session?.user?.mandant_id || req.mandant_id;
  const uuid = req.params.uuid;

  const { kategorie, page } = req.body;

  const query = new URLSearchParams({
    kategorie: kategorie || '',
    page: page || ''
  }).toString();

  if (!mandant_id || !uuid) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Ungültige Anfrage.',
      `/qualitaetsradar/management/fragen?${query}`
    );
  }

  try {
    // 🔎 Frage laden
    const frage = await model.getFrageByUUID(
      req.pgClient,
      uuid,
      mandant_id
    );

    if (!frage) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Frage nicht gefunden.',
        `/qualitaetsradar/management/fragen?${query}`
      );
    }

    // 🔐 RBAC-Schutz
    const role = req.session.tenantUser?.begehungen?.role;
    const allowedThemes = req.session.tenantUser?.begehungen?.themes || [];

    if (role === 'expert') {
      for (const pruefbereich of frage.kategorien || []) {
        if (!allowedThemes.includes(pruefbereich.theme)) {
          throw new Error(
            '❌ Keine Berechtigung: Frage gehört zu einem anderen Fach.'
          );
        }
      }
    }

    // ❗ KEIN physisches Löschen mehr
    await req.pgClient.query(
      `
      UPDATE begehungen_fragen
      SET aktiv = false
      WHERE uuid = $1
        AND mandant_id = $2
      `,
      [uuid, mandant_id]
    );

    // 🧾 Audit
    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      'ARCHIVE_FRAGE',
      `Frage "${frage.frage}" archiviert (Soft Delete)`,
      {
        entity: 'frage',
        frage_id: uuid
      },
      req.originalUrl
    );

    return flashAndRedirect(
      req,
      res,
      'success',
      '✅ Frage erfolgreich archiviert.',
      `/qualitaetsradar/management/fragen?${query}`
    );

  } catch (err) {
    console.error('[ARCHIVE_FRAGE] Fehler:', err);

    return flashErrorAndRedirect(
      req,
      res,
      err.message || '❌ Fehler beim Archivieren der Frage.',
      `/qualitaetsradar/management/fragen?${query}`
    );
  }
};