'use strict';

/**
 * Gibt den effektiven Tenant-Slug zurück.
 *
 * Wichtig:
 * - Tenant wird ausschließlich über detectTenant.middleware bestimmt
 * - Diese Funktion liest nur den bereits gesetzten Wert
 * - Keine eigene Tenant-Erkennung
 */

function getEffectiveTenantSlug(req) {

  if (!req) return null;

  const slug = req.tenantSlug || null;

  if (!slug) {
    console.debug('[tenant.utils] Kein Tenant im Request gesetzt.');
    return null;
  }

  return String(slug).trim().toLowerCase();

}

module.exports = { getEffectiveTenantSlug };