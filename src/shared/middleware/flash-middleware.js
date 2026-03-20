// src/tenant/middleware/flash-middleware.js
module.exports = (req, res, next) => {
  if (!req.flash) {
    console.warn('⚠️ req.flash ist nicht definiert!');
    return next();
  }

  console.log('🔎 Flash-Middleware START');
  console.log('   Session.flash (roh):', req.session?.flash);

  const types = ['success', 'error', 'info', 'warning'];

  types.forEach(type => {
    // Nachrichten aus connect-flash holen (konsumiert sie!)
    const msgs = req.flash(type);

    // Debug-Ausgabe
    if (msgs.length > 0) {
      console.log(`   ✅ Gefunden: [${type}]`, msgs);
    } else {
      console.log(`   ❌ Keine Nachrichten für [${type}]`);
    }

    // In res.locals speichern
    res.locals[`${type}Messages`] = Array.isArray(msgs) ? msgs : [];
  });

  console.log('   res.locals nach Verarbeitung:', {
    success: res.locals.successMessages,
    error: res.locals.errorMessages,
    info: res.locals.infoMessages,
    warning: res.locals.warningMessages
  });
  console.log('🔎 Flash-Middleware ENDE');

  next();
};
