'use strict';

const bcrypt = require('bcrypt');
const User = require('@tenant/models/user-admin.model');
const Role = require('@tenant/models/role.model');
const audit = require('@utils/audit/audit.helper');
const { resolveTargetRole } = require('@utils/rbac/role-resolver');

// ======================================================
// CREATE USER
// ======================================================

exports.createUser = async (req, res) => {

  const { name, email, role_id } = req.body;

  try {

    const tenantUser = req.session?.tenantUser;

    if (!tenantUser?.tenant_id) {
      throw new Error('Tenant Kontext fehlt');
    }

    const tenantId = tenantUser.tenant_id;

    const role = await Role.getById(
      req.pgClient,
      role_id
    );

    // 🔒 Nur Positionsrollen erlaubt
    if (!role || role.is_global === true) {
      throw new Error('Ungültige Positionsrolle');
    }

    const passwordPlain = generateStartPassword();

    const exists = await User.existsByEmail(
      req.pgClient,
      email,
      tenantId
    );

    if (exists) {

      return showFormWithMessage(
        req,
        res,
        'error',
        '❌ Diese E-Mail-Adresse existiert bereits.'
      );

    }

    const hash = await bcrypt.hash(passwordPlain, 10);

    const systemRole = resolveTargetRole(role.name);

    await User.create(req.pgClient, {
      name,
      email,
      password: hash,
      must_change_pw: true,
      tenant_id: tenantId,
      role_id,
      system_role: systemRole
    });;

    await audit(
      tenantUser,
      tenantId,
      tenantUser.tenant_slug,
      'USER_CREATED',
      `Benutzer erstellt: ${email}`,
      {
        event_type: 'USER_ADMIN',
        ip: req.ip,
        metadata: {
          user_email: email,
          role: role.name
        }
      },
      req.originalUrl,
      'AdminUsers'
    );

    req.session.message = {
      type: 'success',
      text:
        `✅ Benutzer <strong>${name}</strong> erstellt.<br>` +
        `🔐 Passwort: <code>${passwordPlain}</code>`
    };

  } catch (err) {

    console.error('Create user error:', err);

    return showFormWithMessage(
      req,
      res,
      'error',
      '❌ Benutzer konnte nicht erstellt werden.'
    );

  }

  req.session.save(() => res.redirect('/admin/users'));

};


// ======================================================
// FORM HELPER
// ======================================================

async function showFormWithMessage(req, res, type, text) {

  try {

    const roles = await Role.getPositions(
      req.pgClient,
      req.session.tenantUser.tenant_id
    );

    res.render('admin-user-new', {
      layout: 'admin-layout',
      user: req.session.tenantUser,
      roles,
      message: { type, text }
    });

  } catch (err) {

    console.error('Form reload error:', err);

    res.status(500).send('Fehler beim Laden der Rollen.');

  }

}


// ======================================================
// PASSWORD GENERATOR
// ======================================================

function generateStartPassword() {

  const chars =
    'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

  return Array.from({ length: 10 }, () =>
    chars.charAt(
      Math.floor(Math.random() * chars.length)
    )
  ).join('');

}


// ======================================================
// DRAWER CREATE USER
// ======================================================

exports.getCreateUserDrawer = async (req, res) => {

  try {

    const tenantUser = req.session?.tenantUser;

    if (!tenantUser?.tenant_id) {
      return res.status(403).send('Tenant Kontext fehlt');
    }

    const roles = await Role.getPositions(
      req.pgClient,
      tenantUser.tenant_id
    );

    res.render(
      'partials/user-create-drawer',
      {
        layout: false,
        roles,
        csrfToken: req.csrfToken()
      }
    );

  } catch (err) {

    console.error('Create drawer error:', err);

    res.status(500).send('Fehler beim Laden');

  }

};