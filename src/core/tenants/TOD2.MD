## 🧩 **Schritt 1: Token-Signatur (HMAC / JWT)**

### 🎯 Ziel

Setup-Einladungen sind kryptographisch signiert, prüfbar und ablaufgesichert.
→ Keine unsicheren Plain-Tokens mehr.

### 📁 Betroffene Dateien

```
src/core/admin/setup-token/utils/setup-invite.util.js
src/core/admin/setup-token/audit/setup-audit.service.js
migrations/2025-Phase3-setup_invite_logs.sql
```

### 🔧 Maßnahmen

* Nutze `jsonwebtoken` oder `crypto.createHmac` für HMAC-Signatur.
* Füge in der DB-Tabelle `setup_invite_logs` Spalte hinzu:

  ```sql
  ALTER TABLE setup_invite_logs ADD COLUMN IF NOT EXISTS valid BOOLEAN DEFAULT true;
  ```
* Utility-Funktion:

  ```js
  const jwt = require('jsonwebtoken');
  const SECRET = process.env.SETUP_TOKEN_SECRET;

  function generateSetupToken(payload) {
    return jwt.sign(payload, SECRET, { expiresIn: '24h' });
  }

  function verifySetupToken(token) {
    try {
      return jwt.verify(token, SECRET);
    } catch {
      return null;
    }
  }
  ```
* Bei jeder Token-Validierung → Audit-Log über `setup-audit.service.js`.

### ✅ Ergebnis

Signierte, zeitlich limitierte Tokens, prüfbar & revisionssicher.

---

## 🧩 **Schritt 2: Rate-Limit für Setup-Zugriffe**

### 🎯 Ziel

Brute-Force- oder Replay-Angriffe gegen Setup-Links verhindern.

### 📁 Betroffene Dateien

```
src/tenant/middleware/rate-limit.middleware.js (neu)
src/core/admin/setup-token/controllers/setup-token.controller.js
```

### 🔧 Maßnahmen

* Middleware:

  ```js
  // src/tenant/middleware/rate-limit.middleware.js
  const rateLimit = require('express-rate-limit');

  const setupLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 Minuten
    max: 10,
    message: 'Zu viele Setup-Versuche, bitte später erneut versuchen.',
  });

  module.exports = { setupLimiter };
  ```
* In Controller oder Route einbinden:

  ```js
  const { setupLimiter } = require('../../../middleware/rate-limit.middleware');
  router.post('/setup/verify', setupLimiter, setupTokenCtrl.verifyToken);
  ```

### ✅ Ergebnis

Automatischer Schutz gegen Token-Spam.

---

## 🧩 **Schritt 3: Onboarding-Wizard (3 Steps)**

### 🎯 Ziel

Geführte Einrichtung nach Token-Verifizierung.
Flow:
1️⃣ `/setup?token` → Verify
2️⃣ `/onboarding/account` → User + Passwort
3️⃣ `/onboarding/org` → Organisation
4️⃣ `/onboarding/finish` → Tenant aktiviert

### 📁 Betroffene Dateien

```
src/core/admin/onboarding/controllers/onboarding.controller.js
src/core/admin/onboarding/routes/onboarding.routes.js (neu)
src/core/admin/onboarding/views/onboarding.ejs
src/core/admin/setup-token/controllers/setup-token.controller.js
```

### 🔧 Maßnahmen

* Neuer Controller:

  ```js
  exports.showStep = (req, res) => {
    const step = req.params.step || 'account';
    res.render('onboarding', { step, title: '🚀 Onboarding Wizard' });
  };

  exports.completeSetup = async (req, res) => {
    await corePool.query(
      `UPDATE tenants SET is_active=true, updated_at=NOW() WHERE id=$1`,
      [req.session.tenantId]
    );
    res.render('onboarding', { step: 'finish', done: true });
  };
  ```
* Route:

  ```js
  const express = require('express');
  const router = express.Router();
  const onboardingCtrl = require('../controllers/onboarding.controller');

  router.get('/:step?', onboardingCtrl.showStep);
  router.post('/complete', onboardingCtrl.completeSetup);
  module.exports = router;
  ```
* View (`onboarding.ejs`):
  Multi-Step-Form mit Fortschrittsanzeige (Account → Org → Fertig).

### ✅ Ergebnis

Geführter Setup-Wizard, automatisches Aktivieren nach Abschluss.

---

## 🧩 **Schritt 4: Setup-Token-Center (UI & Filter)**

### 🎯 Ziel

Admins können Einladungen durchsuchen, filtern und ihren Status einsehen.

### 📁 Betroffene Dateien

```
src/core/admin/setup-token/views/setup-token-center.ejs
src/core/admin/setup-token/controllers/setup-token.controller.js
```

### 🔧 Maßnahmen

* Im Controller Filter-Parameter (`?status=valid|expired`) akzeptieren.
* In View:

  ```ejs
  <form method="GET" class="d-flex mb-3">
    <input name="q" class="form-control me-2" placeholder="Suchen…">
    <select name="status" class="form-select me-2">
      <option value="">Alle</option>
      <option value="valid">✅ Gültig</option>
      <option value="expired">⏰ Abgelaufen</option>
    </select>
    <button class="btn btn-primary">Filtern</button>
  </form>
  ```
* Farbige Badges in der Liste:
  `valid` → grün, `expired` → rot, `used` → grau.

### ✅ Ergebnis

Benutzerfreundliches Token-Dashboard mit Filter, Suchfeld & Pagination.

---

## 🧩 **Schritt 5: Notifications (E-Mail / Slack)**

### 🎯 Ziel

Bei jeder Einladung oder Abschluss eine Nachricht an Admin.

### 📁 Betroffene Dateien

```
src/core/utils/notify-admin.util.js (neu)
src/core/admin/setup-token/controllers/setup-token.controller.js
```

### 🔧 Maßnahmen

* Utility:

  ```js
  const nodemailer = require('nodemailer');
  const axios = require('axios');

  async function notifyAdmin({ subject, message }) {
    // Mail
    const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS } });
    await transporter.sendMail({ from: process.env.MAIL_USER, to: process.env.ADMIN_MAIL, subject, text: message });

    // Slack optional
    if (process.env.SLACK_WEBHOOK_URL) {
      await axios.post(process.env.SLACK_WEBHOOK_URL, { text: message });
    }
  }

  module.exports = { notifyAdmin };
  ```
* Im `setup-token.controller.js` nach Token-Erstellung:

  ```js
  await notifyAdmin({ subject: '🧩 Neuer Setup-Token', message: `Token erstellt für Tenant ${tenantSlug}` });
  ```

### ✅ Ergebnis

Admins werden bei Setup-Einladungen und Abschluss automatisch informiert.

---

## 📊 **Gesamt-Ergebnis Phase 3**

| Bereich         | Funktion                            |
| --------------- | ----------------------------------- |
| 🔐 Token        | Signiert & zeitlich limitiert       |
| 🚦 Security     | Rate-Limit + Audit-Trails           |
| 🧭 Wizard       | Geführtes Onboarding in 3 Schritten |
| 🖥 UI           | Filterbares Token-Center            |
| 📣 Notification | Admin-Mail + Slack-Alert            |
| ✅ Tenant-Status | Automatisch aktiv nach Abschluss    |

---

Möchtest du, dass ich dir als Nächstes **Schritt 1 (Token-Signatur)** komplett als lauffähige Datei (`setup-invite.util.js`) ausschreibe – inklusive JWT-Erzeugung, Ablauf-Prüfung und Audit-Log-Eintrag?
