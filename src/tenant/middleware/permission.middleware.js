'use strict';

const { hasPermission } = require('@utils/rbac/permissions.helper');

/**
 * 🔒 RBAC Middleware
 * Prüft ausschließlich DB-Permissions.
 */
function requirePermission(requiredPermission) {

  return (req, res, next) => {

    const user = req.tenantUser;

    console.log('────────────────────────────────');
    console.log('RBAC CHECK');
    console.log('Route:', req.originalUrl);
    console.log('Required Permission:', requiredPermission);

    if (!user) {
      console.log('❌ Kein tenantUser in Request');

      return res.status(403).render('error', {
        title: 'Zugriff verweigert',
        errorMessage: '🚫 Nicht eingeloggt.',
        errorCode: 403
      });
    }

    console.log('User ID:', user.id);
    console.log('System Role:', user.system_role);
    console.log('Begehungen Role:', user?.begehungen?.role);

    if (!Array.isArray(user.permissions)) {
      console.log('❌ user.permissions ist kein Array:', user.permissions);

      return res.status(403).render('error', {
        title: 'Zugriff verweigert',
        errorMessage: '🚫 Permissions fehlen.',
        errorCode: 403
      });
    }

    console.log('User Permissions:', user.permissions);

// 🔵 Begehungen Speziallogik (ENTERPRISE OVERRIDE)
if (requiredPermission?.startsWith('begehungen.')) {

  // QMB darf alles
  if (user?.begehungen?.role === 'qmb') {
    console.log('🟢 QMB Override → erlaubt');
    return next();
  }

  // Expert darf auch bearbeiten (IMPORT etc.)
  if (
    user?.begehungen?.role === 'expert' &&
    [
      'begehungen.read',
      'begehungen.export',
      'begehungen.execute',
      'begehungen.edit'
    ].includes(requiredPermission)
  ) {
    console.log('🟢 Expert Override → erlaubt');
    return next();
  }

}

// 👉 ERST DANACH Standard-RBAC
const allowed = hasPermission(user, requiredPermission);
    console.log('Permission Result:', allowed);

    if (allowed) {
      console.log('✅ RBAC erlaubt Zugriff');
      console.log('────────────────────────────────');
      return next();
    }

    console.log('❌ RBAC BLOCKIERT Zugriff');
    console.log('────────────────────────────────');

    return res.status(403).render('error', {
      title: 'Zugriff verweigert',
      errorMessage: '🚫 Keine Berechtigung.',
      errorCode: 403
    });

  };

}

/**
 * 💡 EJS Permission Helper
 */
function injectHasPermission(req, res, next) {

  const user = req.tenantUser;

  res.locals.hasPermission = (key) => {

    if (!user) return false;

    return (
      Array.isArray(user.permissions) &&
      hasPermission(user, key)
    );

  };

  next();

}

module.exports = {
  requirePermission,
  injectHasPermission
};