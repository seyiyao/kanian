const model = require('@tasks-models/tickets.model');
const escapeHtml = require('escape-html');

module.exports = async (req, res) => {
  const filters = {
    status: req.query.status || null,
    assignee_id: req.query.assignee_id || null,
    urgency: req.query.urgency || null,
    due_from: req.query.due_from || null,
    due_to: req.query.due_to || null,
    tags: req.query.tags
      ? req.query.tags.split(',').map(t => escapeHtml(t.trim()))
      : [],
    query: req.query.q || null
  };

  const tickets = await model.searchAdvanced(
    req.pgClient,
    req.tenant_id,
    filters
  );

  res.render('pages/search/tasks-search', {
    tickets,
    query: req.query
  });
};
