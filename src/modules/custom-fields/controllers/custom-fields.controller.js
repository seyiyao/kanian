// src/modules/custom-fields/controllers/custom-fields.controller.js
const model = require('../models/custom-fields.model');

exports.builder = async (req, res) => {
  const fields = await model.getAll(req.pgClient, req.session.tenantUser.tenant_id);
  res.render('custom-field-builder', { fields, csrfToken: req.csrfToken() });
};

exports.create = async (req, res) => {
  try {
    const data = req.body;
    await model.create(req.pgClient, req.session.tenantUser.tenant_id, data);
    res.redirect('/admin/custom-fields');
  } catch (err) {
    console.error('❌ [CustomField Create]', err);
    res.status(500).send('Fehler beim Erstellen');
  }
};
