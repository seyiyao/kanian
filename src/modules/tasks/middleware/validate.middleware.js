// 📁 src/modules/tasks/middleware/validate.middleware.js

module.exports.validateBody = schema => {
  return async (req, res, next) => {
    console.log('────────────────────────────────────');
    console.log('🧪 [VALIDATE BODY MIDDLEWARE]');
    console.log('➡️  URL:', req.originalUrl);
    console.log('➡️  METHOD:', req.method);
    console.log('➡️  RAW BODY:', req.body);
    console.log('➡️  HEADERS.accept:', req.headers.accept);
    console.log('➡️  XHR:', req.xhr);
    console.log('────────────────────────────────────');

    try {
      const value = await schema.validateAsync(req.body, {
        abortEarly: false,
        stripUnknown: true
      });

      console.log('🟢 [VALIDATION OK]');
      console.log('➡️  VALIDATED BODY:', value);
      console.log('────────────────────────────────────');

      // 🔥 WICHTIG: validierte Daten zurückschreiben
      req.body = value;

      return next();
    } catch (err) {
      console.error('🔴 [VALIDATION FAILED]');
      console.error('➡️  MESSAGE:', err.message);
      console.error('➡️  DETAILS:', err.details);
      console.error('➡️  ORIGINAL BODY:', req.body);
      console.error('────────────────────────────────────');

      // API / Fetch
      if (req.headers.accept?.includes('application/json') || req.xhr) {
        return res.status(400).json({
          error: err.details?.map(e => e.message).join(', ') || err.message
        });
      }

      // Klassisches Formular
      req.flash(
        'error',
        err.details?.map(e => e.message).join('<br>') || err.message
      );
      return res.redirect('back');
    }
  };
};
