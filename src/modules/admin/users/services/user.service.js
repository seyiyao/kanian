// src/modules/admin/users/services/user.service.js

const bcrypt = require('bcrypt');
const User = require('@tenant/models/user-admin.model');
const Role = require('@tenant/models/role.model');
const PasswordHistory = require('@tenant/models/user-rotation.model');
const { audit } = require('@utils/audit/audit.helper');
const { notifyAdmin } = require('../../../../utils/emailer');

const MODULE = 'AdminUsers';
const EVENT_TYPE = 'ADMIN_USER_ACTION';

const userService = {

  async getAllWithRoles(pgClient, tenantId) {
    return User.getAllWithRoles(pgClient, tenantId);
  },

  async getAll(pgClient, tenantId) {
    return User.getAll(pgClient, tenantId);
  },

  async getRoles(pgClient) {
    return Role.getAll(pgClient);
  },

  async createUser(pgClient, userData, roles, actor, ip) {

    const hash = await bcrypt.hash(userData.password, 10);

    const user = {
      ...userData,
      password: hash,
      must_change_pw: true
    };

    const userId = await User.create(pgClient, user);

    for (const roleId of roles) {
      await Role.assignRoleToUser(pgClient, userId, roleId);
    }

    await audit(
      actor,
      actor?.mandant_id,
      actor?.tenantSlug,
      'USER_CREATE',
      `👤 Benutzer erstellt: ${user.email}`,
      {
        event_type: EVENT_TYPE,
        ip,
        metadata: { createdUserId: userId }
      },
      null,
      MODULE
    );

    return userId;
  },

  async changeRole(pgClient, userId, newRoleId, actor, ip) {

    await Role.clearRolesForUser(pgClient, userId);
    await Role.assignRoleToUser(pgClient, userId, newRoleId);

    await audit(
      actor,
      actor?.mandant_id,
      actor?.tenantSlug,
      'USER_ROLE_CHANGE',
      `🔄 Rolle geändert: Nutzer ${userId} → ${newRoleId}`,
      {
        event_type: EVENT_TYPE,
        ip,
        metadata: { userId, newRoleId }
      },
      null,
      MODULE
    );
  },

  async pseudonymizeUser(pgClient, userId, actor, ip) {

    await User.pseudonymize(pgClient, userId);

    await audit(
      actor,
      actor?.mandant_id,
      actor?.tenantSlug,
      'USER_SOFT_DELETE',
      `🗑️ Benutzer soft-deleted: ID ${userId}`,
      {
        event_type: EVENT_TYPE,
        ip,
        metadata: { userId }
      },
      null,
      MODULE
    );
  },

  async resetPassword(pgClient, userId, actor, ip, userAgent) {

    const newPassword = generateStartPassword();
    const hash = await bcrypt.hash(newPassword, 10);

    await User.updatePassword(pgClient, userId, hash);
    await User.setMustChangePassword(pgClient, userId);
    await PasswordHistory.log(userId, hash, actor.id, ip, userAgent);

    await audit(
      actor,
      actor?.mandant_id,
      actor?.tenantSlug,
      'USER_PASSWORD_RESET',
      `🔐 Passwort zurückgesetzt für Benutzer-ID ${userId}`,
      {
        event_type: EVENT_TYPE,
        ip,
        metadata: { userId }
      },
      null,
      MODULE
    );

    return newPassword;
  },

  async deleteUserAPI(pgClient, userId, actor, ip) {

    const user = await User.findById(pgClient, userId);
    if (!user) throw new Error('Benutzer nicht gefunden.');

    await User.pseudonymize(pgClient, userId);

    await notifyAdmin(
      '🗑️ Nutzer gelöscht',
      `Admin ${actor.email} löschte ${user.email}`
    );

    await audit(
      actor,
      actor?.mandant_id,
      actor?.tenantSlug,
      'USER_DELETE_API',
      `REST-Delete: ${user.email}`,
      {
        event_type: EVENT_TYPE,
        ip,
        metadata: { userId }
      },
      null,
      MODULE
    );
  }
};

function generateStartPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return Array.from({ length: 10 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join('');
}

module.exports = userService;