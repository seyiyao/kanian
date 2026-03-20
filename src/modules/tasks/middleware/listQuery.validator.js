// 📁 src/modules/tasks/middleware/listQuery.validator.js

const { VALID_STATUSES } = require('../constants/ticket-status');

module.exports = function validateListQuery(req, res, next) {
  const { status } = req.query;

  if (status && !VALID_STATUSES.includes(status)) {
    console.warn('⚠️ Invalid status query removed:', status);
    delete req.query.status;
  }

  next();
};
