// src/tenant/middleware/jwt-auth.middleware.js

const jwt = require('jsonwebtoken');

/**
 * Middleware: JWT-basierte Authentifizierung für geschützte API-Endpunkte.
 *
 * - Überspringt Login- & öffentliche Routen automatisch
 * - Prüft Bearer-Token im Header
 * - Verifiziert Token mit process.env.JWT_SECRET
 * - Setzt decoded User-Daten in req.user
 */
exports.authenticateJWT = (req, res, next) => {
  try {
    // 🧩 Wichtig: URL aus dem Request holen
    const url = req.originalUrl || req.path;

    const publicPaths = [
      '/api/auth/login',
      '/auth/login',
      '/api/auth/register',
      '/auth/register',
      '/api/auth/forgot-password',
      '/auth/forgot-password',
      '/api/auth/reset-password',
      '/auth/reset-password'
    ];

    // 🔧 Robuster Check
    if (publicPaths.some(path => url.includes(path))) {
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ success: false, message: 'Fehlender Bearer-Token' });
    }

    const token = authHeader.split(' ')[1];
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        const msg =
          err.name === 'TokenExpiredError'
            ? 'Token abgelaufen'
            : 'Token ungültig';
        return res.status(403).json({ success: false, message: msg });
      }

      // ✅ Tenant- und User-Kontext direkt anhängen
      req.apiUser = { id: decoded.id, email: decoded.email };
      req.mandant_id = decoded.tenant_id || req.mandant_id;

      next();
    });
  } catch (err) {
    console.error('[JWT-Auth] Fehler:', err);
    res
      .status(500)
      .json({ success: false, message: 'Authentifizierungsfehler' });
  }
};
