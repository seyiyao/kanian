// src/tenant/middleware/refreshUserPermissions.js
const Permission = require('../models/permission.model');

/**
 * 🔄 Stellt sicher, dass die Berechtigungen eines Users
 * immer aktuell in der Session & in EJS verfügbar sind.
 */
async function refreshUserPermissions(req, res, next) {
  try {
    if (req.session?.user && req.pgClient) {
      const userId = req.tenantUser.id;

      // Aktuelle Berechtigungen laden
      const keys = await Permission.getByUser(req.pgClient, userId);

      // In Session speichern
      req.session.tenantUser.permissions = keys;

      // In EJS-Templates nutzbar:
      res.locals.hasPermission = (key) => {
        if (req.session.tenantUser?.role === 'superadmin') return true;
        return keys.includes(key);
      };
    } else {
      // Falls kein User -> immer false
      res.locals.hasPermission = () => false;
    }

    next();
  } catch (err) {
    console.error('❌ Fehler bei Berechtigungs-Refresh:', err.message);
    res.locals.hasPermission = () => false;
    next(); // Fallback → Request nicht blockieren
  }
}

module.exports = refreshUserPermissions;
