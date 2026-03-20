'use strict';

module.exports = async (req, res) => {

  const user = req.tenantUser;
  const tenant_id = user.tenant_id;

  const { rows } = await req.pgClient.query(`
    SELECT
      fi.*,
      f.frage AS frage_titel
    FROM frage_issues fi
    JOIN begehungen_fragen f
      ON f.uuid = fi.frage_id
    WHERE fi.tenant_id = $1
      AND fi.assigned_to = $2
    ORDER BY fi.created_at DESC
  `, [tenant_id, user.id]);

  res.render('management/issues/list', {
    issues: rows
  });
};