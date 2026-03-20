'use strict';

const corePool = require('@core/database/corePool');

/**
 * 🎨 Theme-Middleware
 * Einheitliches Kanian-Branding – kein mandantenspezifisches Logo.
 * (Verhindert Layout-Fehler durch fehlende Theme-Spalten)
 */

async function themeMiddleware(req, res, next) {

  try {

    /* ─────────────────────────────────────────────
       Default Branding
    ───────────────────────────────────────────── */

    res.locals.theme = 'light';
    res.locals.themeClass = 'light-mode';

    res.locals.primaryColor = '#0058e2';
    res.locals.secondaryColor = '#ffffff';
    res.locals.accentColor = '#00bcd4';

    res.locals.logoUrl = '/logo/kanian-logo.png';

    /* ─────────────────────────────────────────────
       Optional: Theme aus Core-DB laden
    ───────────────────────────────────────────── */

    const slug = req.tenantSlug || req.session?.tenant;

    if (slug) {

      try {

        const result = await corePool.query(
          `
          SELECT theme
          FROM tenants
          WHERE slug = $1
          LIMIT 1
          `,
          [slug]
        );

        if (
          result.rows.length > 0 &&
          result.rows[0].theme
        ) {

          res.locals.theme =
            result.rows[0].theme;

          res.locals.themeClass =
            result.rows[0].theme === 'dark'
              ? 'dark-mode'
              : 'light-mode';

        }

      } catch {

        // Ignorieren (z.B. Spalte existiert noch nicht)

      }

    }

  } catch (err) {

    console.warn(
      '[theme.middleware] Fehler:',
      err.message
    );

  }

  next();

}

module.exports = themeMiddleware;