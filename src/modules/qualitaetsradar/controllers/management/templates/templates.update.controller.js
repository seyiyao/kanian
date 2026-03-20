const model = require('@qualitaetsradar-models/management/templates');
const {
  freezeFragenForTemplate
} = require('@qualitaetsradar-models/management/templates/templates.freezeFragen.model');

const { audit } = require('@utils/audit/audit.helper');
const ACTIONS = require('@utils/audit/audit.actions');

const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect
} = require('@utils/flash');

module.exports = async function templatesUpdateController(req, res) {

  const tenant_id = req.mandant_id || req.session?.user?.mandant_id;
  const user = req.session?.tenantUser;  const { role } = user?.begehungen || {};
  const { id } = req.params;

  if (!tenant_id) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Mandant nicht gefunden.',
      '/qualitaetsradar/management/templates'
    );
  }

  if (role !== 'qmb') {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Nur QMB darf Templates freigeben.',
      '/qualitaetsradar/management/templates'
    );
  }

  try {

    await req.pgClient.query('BEGIN');

    // 🔒 1️⃣ Sicherheitsprüfung – Template darf keine aktiven Fragen enthalten
    const existing = await model.getTemplateById(
      req.pgClient,
      tenant_id,
      id
    );
    
    if (!existing || existing.status !== 'draft') {
      await req.pgClient.query('ROLLBACK');
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Template nicht freigabefähig.',
        '/qualitaetsradar/management/templates'
      );
    }

    // 🔎 Vorher-Zustand für Audit
    const { rows: beforeTemplate } = await req.pgClient.query(
      `SELECT id, theme, status, version
       FROM begehung_templates
       WHERE id = $1 AND tenant_id = $2`,
      [id, tenant_id]
    );

    if (!beforeTemplate.length) {
      await req.pgClient.query('ROLLBACK');
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Template nicht gefunden.',
        '/qualitaetsradar/management/templates'
      );
    }

    // 🔄 2️⃣ Altes aktives Template archivieren
    await req.pgClient.query(
      `
      UPDATE begehung_templates
      SET status = 'archived'
      WHERE tenant_id = $1
        AND theme = (
          SELECT theme
          FROM begehung_templates
          WHERE id = $2
        )
        AND status = 'active'
      `,
      [tenant_id, id]
    );

    // ✅ 3️⃣ Template aktivieren
    const approved = await model.approveTemplate(
      req.pgClient,
      id,
      tenant_id,
      user.id,
      req.body.lock_version
    );

    if (!approved) {
      await req.pgClient.query('ROLLBACK');
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Template nicht freigabefähig.',
        '/qualitaetsradar/management/templates'
      );
    }

    // ❄️ 4️⃣ Fragen einfrieren (Insert-only!)
    const result = await freezeFragenForTemplate(
      req.pgClient,
      approved,
      tenant_id,
      user.id
    );

    // 🧾 Audit (ISO-konform mit before/after)
    await audit(
      user,
      tenant_id,
      req.tenantSlug,
      ACTIONS.CASE_REVIEW_APPROVED.key,
      'Template freigegeben & Fragen versioniert',
      {
        event_type: ACTIONS.CASE_REVIEW_APPROVED.category,
        entity: 'begehung_template',
        metadata: {
          template_id: approved.id,
          template_version: approved.version,
          inserted: result.inserted,
          skipped: result.skipped
        }
      },
      req.originalUrl,
      'Qualitaetsradar'
    );

    await req.pgClient.query('COMMIT');

    return flashSuccessAndRedirect(
      req,
      res,
      `✅ Template freigegeben. ${result.inserted} neue Fragen übernommen, ${result.skipped} bereits vorhanden.`,
      '/qualitaetsradar/management/templates'
    );

  } catch (err) {

    await req.pgClient.query('ROLLBACK');
    console.error('[approveTemplate] ❌ Fehler:', err);

    return flashErrorAndRedirect(
      req,
      res,
      err.message || '❌ Fehler bei der Template-Freigabe.',
      '/qualitaetsradar/management/templates'
    );
  }
};