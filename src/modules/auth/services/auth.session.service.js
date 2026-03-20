'use strict';

const deriveBegehungenRole = require('@utils/rbac/deriveBegehungenRole');

function safeString(v) {
  if (v === null || v === undefined) return null;
  return String(v);
}

function safeArray(v) {
  return Array.isArray(v) ? v : [];
}

/**
 * Build Tenant Session (Enterprise hardened)
 */
async function buildTenantSession({ user, slug, permissions, targetRole }) {

  if (!user || typeof user !== 'object') {
    throw new Error('buildTenantSession: user fehlt/ungültig.');
  }

  if (!slug) {
    throw new Error('buildTenantSession: slug fehlt.');
  }

  // tenant_id kommt aus Tenant-DB (users.tenant_id)
  const tenantId = user.tenant_id || null;

  const sessionUser = {

    id: user.id,

    email: safeString(user.email),
    name: safeString(user.name),

    tenant_id: tenantId,
    tenant_slug: safeString(slug),

    role_id: user.role_id,
    system_role: safeString(user.system_role),

    permissions: safeArray(permissions),

    must_change_pw: !!user.must_change_pw,
    last_pw_change: user.last_pw_change || null,

    targetRole: safeString(targetRole) || 'employee',

    // 🔐 EXPERT THEMES aus Login-Service übernehmen
    expertThemes: safeArray(user.expertThemes),

    // wird gleich berechnet
    begehungen: null,

    is_global_role: false

  };

  /* --------------------------------------------------
     Begehungen Rolle ableiten (RBAC)
  -------------------------------------------------- */

  try {

    sessionUser.begehungen =
      deriveBegehungenRole(sessionUser);

  } catch (err) {

    console.error(
      '⚠️ [session] deriveBegehungenRole failed:',
      err.message
    );

    sessionUser.begehungen = {
      role: 'none',
      themes: []
    };

  }

  return sessionUser;

}

module.exports = {
  buildTenantSession
};