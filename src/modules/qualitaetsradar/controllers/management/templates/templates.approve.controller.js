'use strict';

const templatesModel = require('../../models/templates.write.model');

module.exports = async (req, res) => {

  const pgClient = req.pgClient;

  await pgClient.query('BEGIN');

  try {

    const { id } = req.params;
    const { lock_version } = req.body;

    const user = req.tenantUser;
    const tenant_id = user.tenant_id;

    // 🔎 EXISTING LADEN
    const existing = await templatesModel.getById(
      pgClient,
      id,
      tenant_id
    );

    if (!existing || existing.status !== 'draft') {
      throw new Error('❌ Template nicht freigabefähig');
    }

    // 🔥 APPROVE
    const approved = await templatesModel.approveTemplate(
      pgClient,
      id,
      tenant_id,
      user.id,
      lock_version
    );

    if (!approved) {
      throw new Error('⚠️ Template wurde zwischenzeitlich geändert');
    }

    await pgClient.query('COMMIT');

    res.redirect('/qualitaetsradar/management/templates');

  } catch (err) {

    await pgClient.query('ROLLBACK');

    console.error('[TEMPLATE APPROVE]', err);

    res.status(400).render('error', {
      title: 'Fehler',
      errorMessage: err.message
    });
  }
};