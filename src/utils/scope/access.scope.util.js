'use strict';

/**
 * =====================================================
 *  CENTRAL ACCESS SCOPE ENGINE
 * =====================================================
 *
 * EINZIGE Stelle im System,
 * an der Rollen zu Scopes gemappt werden dürfen.
 *
 * Domains:
 *  - Tasks
 *  - Governance
 *
 * Jeder Scope MUSS validiert werden.
 */

const VALID_TYPES = ['none', 'own', 'teams', 'tenant', 'themes'];

/* =====================================================
   INTERNAL VALIDATION
===================================================== */

function validateScope(result, domain) {

  if (!result || typeof result !== 'object') {
    throw new Error(`[Scope:${domain}] Invalid scope result`);
  }

  if (!VALID_TYPES.includes(result.type)) {
    throw new Error(
      `[Scope:${domain}] Invalid scope type: ${result.type}`
    );
  }

  // Themes müssen Array sein
  if (result.type === 'themes') {
    if (!Array.isArray(result.themes)) {
      throw new Error(
        `[Scope:${domain}] Themes scope requires themes array`
      );
    }
  }

  return result;
}

/* =====================================================
   TASK DOMAIN SCOPE
===================================================== */

function getTaskScope(user) {

  let result;

  if (!user) {
    result = { type: 'none' };
  }

  else if (
    user.system_role === 'admin' ||
    user.system_role === 'superadmin'
  ) {
    // System-Admins dürfen keine Tenant-Module sehen
    result = { type: 'none' };
  }

  else if (
    user.targetRole === 'management' ||
    user.targetRole === 'qm'
  ) {
    result = { type: 'tenant' };
  }

  else if (user.targetRole === 'lead') {
    result = { type: 'teams' };
  }

  else if (user.targetRole === 'expert') {
    // Expert bleibt primär in persönlicher Verantwortung
    result = { type: 'own' };
  }
  
  else if (user.targetRole === 'employee') {
    result = { type: 'own' };
  }

  else {
    result = { type: 'own' };
  }

  return validateScope(result, 'TASK');
}

/* =====================================================
   GOVERNANCE DOMAIN SCOPE
===================================================== */

function getGovernanceScope(user) {

  let result;

  if (!user) {
    result = { type: 'none' };
  }

  else if (
    user.system_role === 'admin' ||
    user.system_role === 'superadmin'
  ) {
    result = { type: 'tenant' };
  }

  else if (
    user.permissions?.includes('begehungen.governance')
  ) {
    result = { type: 'tenant' };
  }

  else if (user.begehungen?.role === 'qmb') {
    result = { type: 'tenant' };
  }

  else if (user.targetRole === 'management') {
    result = { type: 'tenant' };
  }

  else if (user.begehungen?.role === 'expert') {

    const themes =
      Array.isArray(user.begehungen.themes)
        ? user.begehungen.themes
        : [];

    result = {
      type: 'themes',
      themes
    };
  }

  else if (user.targetRole === 'lead') {
    result = { type: 'teams' };
  }

  else {
    result = { type: 'own' };
  }

  return validateScope(result, 'GOVERNANCE');
}

module.exports = {
  getTaskScope,
  getGovernanceScope
};