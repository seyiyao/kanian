// 📁 src/tenant/middleware/rotation.middleware.js
const { findById } = require('../models/user-auth.model');
const PasswordHistory = require('../models/user-rotation.model');
const { sendPasswordReminder } = require('../../utils/emailer');

async function checkPasswordRotation(req, res, next) {
  try {
    const user = req.session?.tenantUser;    const pgClient = req.pgClient; // ⬅️ Tenant-Client aus tenantDb.middleware

    if (!user || !pgClient) return next();

    // ⛔ Ausnahmen (Admins etc.)
    if (user.permissions?.includes('user.security') || user.permissions?.includes('ALL_MODULES')) {
      return next();
    }

    // 🔄 Rotation prüfen
    const { needsRotation, daysSince } = await PasswordHistory.needsRotation(pgClient, user.id);

    if (needsRotation) {
      const dbUser = await findById(user.id);
      const now = new Date();
      const last = new Date(dbUser.last_pw_reminder || 0);
      const daysSinceLast = (now - last) / (1000 * 60 * 60 * 24);

      // 📧 Max 1 Reminder pro Woche
      if (daysSince > 100 && daysSinceLast > 7) {
        await sendPasswordReminder(dbUser);
        await pgClient.query(
          'UPDATE users SET last_pw_reminder = NOW() WHERE id = $1',
          [user.id]
        );
      }

      // 💬 Warnung als Flash oder Session
      req.session.message = {
        error: '⚠️ Dein Passwort ist älter als 90 Tage. Bitte ändere es bald.'
      };
    }

    next();
  } catch (error) {
    console.error('❌ Fehler in checkPasswordRotation:', error);
    next(); // Weiterleiten, keine Blockade
  }
}

module.exports = { checkPasswordRotation };
