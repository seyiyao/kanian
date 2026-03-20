const tenantModel = require('../models/tenants.model');
const { logAudit } = require('@infrastructure/audit/audit-client');
const { provisionTenant } = require('../services/provisioning.service');

// Schemas importieren
const {
  createTenantSchema,
  updateTenantSchema,
  toggleTenantSchema
} = require('../validators/tenants.validators');

const PAGE_SIZE = 20;

// 🔍 Tenant-Liste
exports.listTenants = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || 1, 10), 1);
    const offset = (page - 1) * PAGE_SIZE;

    const tenants = await tenantModel.getAll(PAGE_SIZE, offset);
    const totalTenants = await tenantModel.countAll();
    const totalPages = Math.ceil(totalTenants / PAGE_SIZE);

    await logAudit({
      user: req.session.tenantUser,
      tenantSlug: req.session?.user?.tenantSlug || null,
      action: '📋 Tenant-Liste geladen',
      module: 'Tenants',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { page, totalTenants }
    });

    res.render('tenants-dashboard', {
      layout: 'core-layout',
      title: '🏢 Tenants verwalten',
      tenants,
      currentPage: page,
      totalPages,
      success: req.flash('success'),
      error: req.flash('error'),
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    console.error('❌ Fehler bei listTenants:', err);
    req.flash('error', 'Fehler beim Laden der Tenants.');
    res.redirect('back');
  }
};

// ➕ Tenant anlegen
exports.createTenant = async (req, res) => {
  try {
    // 1️⃣ Tenant speichern
    const created = await tenantModel.create(req.body);

    // 2️⃣ Provisioning starten
    await provisionTenant({
      tenantId: created.id,
      name: created.name,
      contact_email: created.contact_email,
      slug: created.slug
    });

    await logAudit({
      user: req.session.tenantUser,
      tenantSlug: created.slug,
      action: '➕ Tenant erstellt & provisioniert',
      module: 'Tenants',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { tenantId: created.id, name: created.name }
    });

    req.flash('success', `✅ Tenant "${created.name}" erfolgreich erstellt & provisioniert.`);
    res.redirect('/core-admin/tenants');
  } catch (err) {
    console.error('❌ Fehler bei createTenant:', err);
    req.flash('error', 'Fehler beim Erstellen/Provisionieren des Tenants.');
    res.redirect('back');
  }
};


// ✏️ Tenant bearbeiten
exports.updateTenant = async (req, res) => {
  try {
    await tenantModel.update(req.body);

    await logAudit({
      user: req.session.tenantUser,
      tenantSlug: req.session?.user?.tenantSlug || null,
      action: '✏️ Tenant aktualisiert',
      module: 'Tenants',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { tenantId: req.body.id, name: req.body.name }
    });

    req.flash('success', '✅ Tenant erfolgreich aktualisiert.');
    res.redirect('/core-admin/tenants');
  } catch (err) {
    console.error('❌ Fehler bei updateTenant:', err);
    req.flash('error', 'Fehler beim Aktualisieren des Tenants.');
    res.redirect('back');
  }
};

// 🔄 Tenant aktivieren/deaktivieren
exports.toggleTenant = async (req, res) => {
  try {
    await tenantModel.toggleActive(req.body.id, req.body.isActive ? 1 : 0);

    await logAudit({
      user: req.session.tenantUser,
      tenantSlug: req.session?.user?.tenantSlug || null,
      action: req.body.isActive ? '♻️ Tenant aktiviert' : '🚫 Tenant deaktiviert',
      module: 'Tenants',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { tenantId: req.body.id, isActive: req.body.isActive }
    });

    req.flash('success', `✅ Tenant wurde ${req.body.isActive ? 'aktiviert' : 'deaktiviert'}.`);
    res.redirect('/core-admin/tenants');
  } catch (err) {
    console.error('❌ Fehler bei toggleTenant:', err);
    req.flash('error', 'Fehler beim Ändern des Tenant-Status.');
    res.redirect('back');
  }
};
