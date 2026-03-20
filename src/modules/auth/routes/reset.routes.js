'use strict';

const express = require('express');
const router = express.Router();

const { loginRateLimiter } = require('../middleware/loginAttempt.middleware');
const { validateRequest } = require('@shared/middleware/validation.middleware');
const { validateLogin, validatePasswordChange } = require('../validators/auth.validator');
const { isTenantAuthenticated } = require('@tenant/middleware/tenant-auth.middleware');

const loginCtrl = require('../controllers/auth.login.controller');
const logoutCtrl = require('../controllers/auth.logout.controller');
const passwordCtrl = require('../controllers/auth.password.controller');
const viewCtrl = require('../controllers/auth.view.controller');

/* ─────────────────────────────────────────────
LOGIN
──────────────────────────────────────────── */

router.get(
'/auth/login',
viewCtrl.showLoginForm
);

router.post(
'/auth/login',
loginRateLimiter,
...validateLogin,
validateRequest,
loginCtrl.login
);

/* Legacy Alias */
router.post(
'/login',
loginRateLimiter,
...validateLogin,
validateRequest,
loginCtrl.login
);

/* ─────────────────────────────────────────────
LOGOUT
──────────────────────────────────────────── */

router.post(
'/logout',
logoutCtrl.logout
);

/* Tab Logout (Browser Tab schließen) */

router.post(
'/auth/tab-logout',
(req, res) => {

```
try {

  req.session?.destroy(() => {});

  return res.sendStatus(204);

} catch (err) {

  console.error('Tab Logout Fehler:', err);
  return res.sendStatus(204);

}
```

}
);

/* ─────────────────────────────────────────────
FORCE PASSWORD
──────────────────────────────────────────── */

router.get(
'/force-password',
isTenantAuthenticated,
passwordCtrl.forcePasswordForm
);

router.post(
'/force-password',
isTenantAuthenticated,
...validatePasswordChange,
validateRequest,
passwordCtrl.forcePasswordChange
);

module.exports = router;
