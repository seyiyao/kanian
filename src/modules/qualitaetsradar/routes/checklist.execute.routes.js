const express = require('express');
const router = express.Router();

/* =====================================================
   🧠 CONTROLLERS (FORM)
===================================================== */

const formStartController =
  require('@qualitaetsradar-controllers/form/form.start.controller');

const formRenderController =
  require('@qualitaetsradar-controllers/form/form.render.controller');

const formSubmitController =
  require('@qualitaetsradar-controllers/form/form.submit.controller');

const sessionCreateController =
  require('@qualitaetsradar-controllers/form/form.session.create.controller');

const { validateChecklistSubmission } =
  require('@qualitaetsradar-validators/checklist.validator');

/* =====================================================
   🛡️ MIDDLEWARES
===================================================== */

const { apiLimiter } =
  require('@shared/middleware/rate-limit.middleware');

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

/* =====================================================
   🧱 GUARDS
===================================================== */

const {
  requireBegehungExecute
} = require('../middleware/begehungen.guard');

/* =====================================================
   🔐 BASIS
===================================================== */

router.use(isTenantAuthenticated);
router.use(apiLimiter);

/* =====================================================
   ▶ EXECUTE FLOW
===================================================== */

/* -----------------------------------------
   1️⃣ Startseite anzeigen
------------------------------------------ */

router.get(
  '/form/start',
  requirePermission('begehungen.execute'),
  requireBegehungExecute,
  formStartController.formStart
);

/* -----------------------------------------
   2️⃣ Session erstellen (POST von Start)
------------------------------------------ */

router.post(
  '/form/start',
  requirePermission('begehungen.execute'),
  requireBegehungExecute,
  sessionCreateController.createSession
);

/* -----------------------------------------
   3️⃣ Formular rendern
------------------------------------------ */

router.get(
  '/form/render',
  requirePermission('begehungen.execute'),
  requireBegehungExecute,
  formRenderController.renderFormular
);

router.post(
  '/form/render',
  requirePermission('begehungen.execute'),
  requireBegehungExecute,
  formRenderController.renderFormular
);

/* -----------------------------------------
   4️⃣ Formular speichern
------------------------------------------ */

router.post(
  '/form/submit',
  requirePermission('begehungen.execute'),
  requireBegehungExecute,
  async (req, res, next) => {

    const { error, value } =
      validateChecklistSubmission.validate(
        req.body,
        { abortEarly: false }
      );

    if (error) {
      req.flash(
        'error',
        `❌ Validierungsfehler:\n- ${
          error.details.map(d => d.message).join('\n- ')
        }`
      );

      return res.redirect('/qualitaetsradar/form/start');
    }

    req.body = value;
    next();
  },
  formSubmitController.submitFormular
);

module.exports = router;