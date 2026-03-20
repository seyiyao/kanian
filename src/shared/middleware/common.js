// src/shared/middleware/common.js
'use strict';
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');

function applyCommon(app) {
  app.use(cookieParser());
  app.use(flash());

  // 🛡️ Basis-Sicherheits-Header
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin' },
      crossOriginResourcePolicy: { policy: 'same-origin' },
      referrerPolicy: { policy: 'no-referrer' },
      contentSecurityPolicy: false // EJS & Inline Scripts → deaktiviert
    })
  );
}

module.exports = { applyCommon };
