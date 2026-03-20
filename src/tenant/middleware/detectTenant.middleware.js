'use strict';

const corePool = require('@core/database/corePool');

/* ─────────────────────────────────────────────
   Tenant aus Core-DB laden
──────────────────────────────────────────── */

async function getTenantBySlug(slug) {
  const { rows } = await corePool.query(
    'SELECT id FROM tenants WHERE slug = $1 LIMIT 1',
    [slug]
  );

  return rows[0] || null;
}

/* ─────────────────────────────────────────────
   Middleware
──────────────────────────────────────────── */

module.exports = async (req, res, next) => {

  try {

    const url = (req.originalUrl || '').toLowerCase();
    const host = (req.hostname || '').toLowerCase();

    /* =============================================================
       🧱 SYSTEM-ROUTEN (kein Tenant nötig)
    ============================================================= */
    const SYSTEM_ROUTES = [
      '/core',
      '/debug/core',
      '/core-admin',
      '/core-auth',
      '/metrics',
      '/analytics',
      '/integrations',
      '/ping',
      '/health'
    ];

    if (SYSTEM_ROUTES.some(r => url.startsWith(r))) {

      console.debug(
        `[detectTenant] ⏭️ System-Route – übersprungen: ${url}`
      );

      return next();
    }

    /* =============================================================
       🔍 Tenant-Slug aus Hostname
    ============================================================= */

    const slugFromHost = host.split('.')[0];

    let slug = null;

    if (process.env.NODE_ENV === 'production') {

      slug = slugFromHost;

    } else {

      const allowHeader =
        process.env.ALLOW_TENANT_HEADER === 'true';

      const slugFromHeader =
        allowHeader
          ? req.headers['x-tenant-id']
          : null;

      slug = slugFromHeader || slugFromHost;

    }

    console.debug(`[detectTenant] 🔍 Slug erkannt: ${slug}`);

    /* =============================================================
       ⚙️ DEV-Fallback
    ============================================================= */

    const isLocalHost =
      !slug ||
      slug === 'localhost' ||
      slug === '127' ||
      slug === '::1';

    if (
      process.env.NODE_ENV !== 'production' &&
      isLocalHost &&
      process.env.DEV_TENANT_FALLBACK
    ) {

      slug = process.env.DEV_TENANT_FALLBACK.toLowerCase();

      console.warn(
        `[detectTenant] ⚠️ DEV-Fallback → ${slug}`
      );

    }

    /* =============================================================
       🚫 Kein Tenant
    ============================================================= */

    if (!slug || slug === 'localhost') {

      console.warn(
        '[detectTenant] ❌ Kein gültiger Tenant-Slug erkannt.'
      );

      return next();

    }

    req.tenantSlug = slug;

    console.debug(
      `[detectTenant] 🏷️ Tenant erkannt: ${slug}`
    );

    /* =============================================================
       🔗 Tenant-ID laden
    ============================================================= */

    try {

      const tenantInfo =
        await getTenantBySlug(slug);

      if (tenantInfo?.id) {

        req.tenant_id = tenantInfo.id;

        console.debug(
          `[detectTenant] 🔗 Tenant-ID: ${tenantInfo.id}`
        );

      } else {

        console.warn(
          `[detectTenant] ⚠️ Tenant "${slug}" existiert nicht`
        );

      }

    } catch (err) {

      console.error(
        '[detectTenant] ❌ Fehler beim Laden der Tenant-ID:',
        err.message
      );

    }

    next();

  } catch (err) {

    console.error(
      '[detectTenant] ❌ Unerwarteter Fehler:',
      err.message
    );

    next(err);

  }

};