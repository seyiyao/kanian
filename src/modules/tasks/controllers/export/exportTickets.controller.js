const { isUUID } = require('@utils/type.utils');
const { ALLOWED_STATUS } = require('@tasks-constants/ticket-status');
const { exportTickets } =
  require('@tasks-services/export/ticket.export.service');

module.exports = async (req, res) => {
  try {
    const tenant_id = req.tenant_id;
    const tenantSlug = req.tenantSlug;

    if (!isUUID(tenant_id)) {
      throw new Error('Ungültige Tenant-ID');
    }

    const statusMap = {
      offen: 'open',
      in_bearbeitung: 'in_progress',
      bereit_zur_pruefung: 'ready_for_review',
      geprueft: 'verified',
      erledigt: 'closed'
    };

    const filters = {
      status: req.query.status
        ? statusMap[req.query.status] ||
          (ALLOWED_STATUS.includes(req.query.status)
            ? req.query.status
            : null)
        : null,
      urgency: req.query.urgency || null,
      team_id: req.query.team || null,
      assignee_id: req.query.assignee || null,
      due_from: req.query.due_from || null,
      due_to: req.query.due_to || null,
      query: req.query.q || null
    };

    const format = req.query.format || 'csv';

    const filePath = await exportTickets({
      pgClient: req.pgClient,
      tenant_id,
      tenantSlug,
      user: req.session.tenantUser,
      filters,
      format
    });

    return res.download(filePath);
  } catch (err) {
    req.flash('error', `❌ ${err.message}`);
    return res.redirect('/tasks');
  }
};
