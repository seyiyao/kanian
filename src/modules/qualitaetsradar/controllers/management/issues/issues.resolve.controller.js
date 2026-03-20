'use strict';

module.exports = async (req, res) => {

  const user = req.tenantUser;
  const tenant_id = user.tenant_id;

  const { id } = req.params;

  await req.pgClient.query(`
    UPDATE frage_issues
    SET status = 'resolved',
        resolved_at = NOW()
    WHERE id = $1
      AND tenant_id = $2
  `, [id, tenant_id]);

  req.flash('success', '✅ Problem als gelöst markiert');

  res.redirect('/qualitaetsradar/management/issues');};