'use strict';

const User = require('@tenant/models/user-admin.model');
const audit = require('@utils/audit/audit.helper');


// ======================================================
// DELETE DRAWER
// ======================================================

exports.getDeleteDrawer = async (req, res) => {

  const { id } = req.params;

  try {

    const target = await User.findActiveByIdAndTenant(
      req.pgClient,
      id,
      req.session.tenantUser.tenant_id
    );

    if (!target) {
      return res.status(404).send('Benutzer nicht gefunden');
    }

    res.render(
      'partials/user-delete-drawer',
      {
        layout: false,
        target,
        csrfToken: req.csrfToken()
      }
    );

  } catch (err) {

    console.error('Delete drawer error:', err);

    res.status(500).send('Fehler beim Laden');

  }

};


// ======================================================
// DELETE USER
// ======================================================

exports.deleteUser = async (req, res) => {

  const { user_id } = req.body;

  try {

    if (user_id === req.session.tenantUser.id) {

      req.session.message = {
        type: 'error',
        text: 'Eigene Benutzer-ID darf nicht gelöscht werden'
      };

      return req.session.save(() => res.redirect('/admin/users'));

    }

    await User.pseudonymize(
      req.pgClient,
      user_id
    );

    await audit(
      req.session.tenantUser,
      req.session.tenantUser.tenant_id,
      req.tenantSlug,
      `User deleted ${user_id}`,
      '',
      { ip: req.ip }
    );

    req.session.message = {
      type: 'success',
      text: 'Benutzer deaktiviert'
    };

  } catch (err) {

    console.error('Delete user error:', err);

    req.session.message = {
      type: 'error',
      text: 'Fehler beim Löschen'
    };

  }

  req.session.save(() => res.redirect('/admin/users'));

};