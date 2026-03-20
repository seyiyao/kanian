'use strict';

const begehungenModels = require('@qualitaetsradar-models');

module.exports = async function getMassnahmenSummary(
  pgClient,
  tenantId,
  user
) {
  const b = user?.begehungen;
  const role = user?.targetRole;

  /* =====================================================
   * 🔒 KEIN ZUGRIFF
   * ===================================================== */
  if (!user || !b || b.role === 'none') {
    return zeroResult();
  }

  /* =====================================================
   * 🛡 SYSTEM ADMIN → Tenant-weit
   * ===================================================== */
  if (
    user.system_role === 'admin' ||
    user.system_role === 'superadmin'
  ) {
    return aggregateTenantWide(pgClient, tenantId);
  }

  /* =====================================================
   * 🔵 GOVERNANCE PERMISSION → Tenant-weit
   * ===================================================== */
  if (user.permissions?.includes('begehungen.governance')) {
    return aggregateTenantWide(pgClient, tenantId);
  }

  /* =====================================================
   * 🟢 QMB → Tenant-weit
   * ===================================================== */
  if (b.role === 'qmb') {
    return aggregateTenantWide(pgClient, tenantId);
  }

  /* =====================================================
   * 🟡 EXPERT → NUR EIGENE THEMES
   * ===================================================== */
  if (b.role === 'expert') {

    if (!Array.isArray(b.themes) || b.themes.length === 0) {
      return zeroResult();
    }

    const result =
      await begehungenModels.massnahmen.getMassnahmenStatsByThemes(
        pgClient,
        tenantId,
        b.themes
      );

    return normalize(result);
  }

  /* =====================================================
   * 🔵 MANAGEMENT → Tenant-weit (Read-only)
   * ===================================================== */
  if (role === 'management') {
    return aggregateTenantWide(pgClient, tenantId);
  }

  return zeroResult();
};


/* =====================================================
 * 🔧 HELPER: Tenant-wide Aggregation
 * ===================================================== */

async function aggregateTenantWide(pgClient, tenantId) {

  const result =
    await begehungenModels.massnahmen.getMassnahmenStats(
      pgClient,
      tenantId
    );

  return normalize(result);
}


/* =====================================================
 * 🔧 HELPER: Defensive Normalisierung
 * ===================================================== */

function normalize(result) {

  const open = Number(result?.open) || 0;
  const overdue = Number(result?.overdue) || 0;
  const approved = Number(result?.done) || 0;

  const totalActive = open;
  const totalWithClosed = totalActive + approved;

  const completionRate =
    totalWithClosed > 0
      ? Math.round((approved / totalWithClosed) * 100)
      : 0;

  return {
    open,
    overdue,
    approved,
    totalActive,
    completionRate
  };
}


/* =====================================================
 * 🔧 HELPER: Zero Object
 * ===================================================== */

function zeroResult() {
  return {
    open: 0,
    overdue: 0,
    approved: 0,
    totalActive: 0,
    completionRate: 0
  };
}