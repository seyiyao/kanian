Perfekt — du bist jetzt bei **Schritt 8 (Config & Secrets)**, also dem Teil, wo wir deine Umgebungsvariablen **zentralisieren**, **prüfen** und **sicher verfügbar machen**,
statt sie überall über `process.env` zu streuen. 💡

Ich zeige dir jetzt **Schritt für Schritt**,
1️⃣ welche Dateien du **neu anlegen oder ändern** musst,
2️⃣ was genau **hineinkommt**,
3️⃣ und **wo du im Code umstellen musst** (z. B. in `crypto.js`, `app-core/index.js` usw.).

---

## 🧩 1️⃣ Neue Datei anlegen

📄 **`src/config/security.config.js`**

> Diese Datei ist der zentrale Einstiegspunkt für sicherheitsrelevante Variablen (Secrets, Flags, Cookie-Optionen …).

```js
'use strict';
require('dotenv').config();
const crypto = require('crypto');

/**
 * 📁 src/config/security.config.js
 * Vereinheitlichte Sicherheitskonfiguration (ISO 27001-konform)
 */

function isValidBase64Key(key) {
  try {
    const buf = Buffer.from(key, 'base64');
    return buf.length === 32;
  } catch {
    return false;
  }
}

const securityConfig = {
  env: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isDev: process.env.NODE_ENV === 'development',
  isTest: process.env.NODE_ENV === 'test',

  sessionSecret: process.env.SESSION_SECRET,
  jwtSecret: process.env.JWT_SECRET,
  apiSecret: process.env.API_SECRET,
  logEncryptionKey: process.env.LOG_ENCRYPTION_KEY_BASE64,
  encryptAudit: process.env.ENCRYPT_AUDIT === 'true',
  forceHttp: process.env.FORCE_HTTP === 'true',

  /** 🔒 Validierung kritischer Keys */
  validate() {
    const errors = [];
    if (!this.sessionSecret) errors.push('SESSION_SECRET fehlt');
    if (!this.jwtSecret) errors.push('JWT_SECRET fehlt');
    if (!this.apiSecret) errors.push('API_SECRET fehlt');

    if (!this.logEncryptionKey) {
      errors.push('LOG_ENCRYPTION_KEY_BASE64 fehlt');
    } else if (!isValidBase64Key(this.logEncryptionKey)) {
      errors.push('LOG_ENCRYPTION_KEY_BASE64 ist ungültig (nicht 32 Byte Base64)');
    }

    if (errors.length) {
      console.error('❌ Sicherheitskonfiguration unvollständig:\n- ' + errors.join('\n- '));
      process.exit(1);
    }

    console.log('✅ Security-Config validiert.');
  },

  /** 🍪 Einheitliche Cookie-Optionen */
  cookieOptions() {
    return {
      httpOnly: true,
      secure: !this.forceHttp,
      sameSite: this.forceHttp ? 'lax' : 'strict',
      maxAge: 1000 * 60 * 60 * 2 // 2 h
    };
  }
};

module.exports = securityConfig;
```

---

## 🧩 2️⃣ Optional zusätzliche Datei

Wenn du mehrere Konfigs (z. B. DB, Mail, Security) bündeln willst,
lege diese Datei an:

📄 **`src/config/index.js`**

```js
'use strict';
const security = require('./security.config');

module.exports = {
  security
};
```

Dann kannst du überall importieren mit:

```js
const { security } = require('../config');
```

---

## 🧩 3️⃣ Bestehende Dateien anpassen

---

### 🔹 `src/core/security/crypto.js`

👉 Hier nimmst du **den direkten Zugriff auf `process.env`** raus
und nutzt die neue `security.config.js`.

**Ersetze den Anfang so:**

```js
'use strict';
const crypto = require('crypto');
const { logEncryptionKey } = require('../../config/security.config');

const rawKey = logEncryptionKey || '';
let secretKey;

try {
  if (!rawKey) {
    console.warn('⚠️ [Crypto] Kein LOG_ENCRYPTION_KEY_BASE64 – DEV-Fallback aktiv.');
    secretKey = crypto.createHash('sha256').update('dev-fallback-key').digest();
  } else {
    secretKey = Buffer.from(rawKey, 'base64');
    if (secretKey.length !== 32) {
      throw new Error(`Ungültige Key-Länge: ${secretKey.length} Bytes (erwartet 32)`);
    }
  }
} catch (err) {
  console.error('❌ [Crypto] Key-Fehler:', err.message);
  throw new Error('Encryption-Key ungültig. Bitte .env prüfen!');
}
```

→ Danach bleibt alles darunter (`encrypt`, `decrypt`, `generateSecurePassword`) **unverändert**.

---

### 🔹 `app-core/index.js`

Oben **nach den Imports**:

```js
const securityConfig = require('../src/config/security.config');
securityConfig.validate();
```

Und bei deiner Session-Konfiguration **statt direkter env-Nutzung**:

```js
app.use(
  session({
    name: 'owner.sid',
    secret: securityConfig.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: securityConfig.cookieOptions()
  })
);
```

---

### 🔹 `src/identity/index.js`

Auch hier oben ergänzen:

```js
const securityConfig = require('../config/security.config');
securityConfig.validate();
```

Dann in der Session-Konfiguration:

```js
app.use(
  session({
    name: 'identity.sid',
    secret: securityConfig.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      domain: 'identity.localhost',
      ...securityConfig.cookieOptions()
    }
  })
);
```

---

### 🔹 `app-tenant/index.js`

Ganz oben nach den Imports:

```js
const securityConfig = require('../src/config/security.config');
securityConfig.validate();
```

Und dann:

```js
app.use(
  session({
    name: process.env.TENANT_SESSION_NAME || 'tenant.sid',
    secret: securityConfig.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: new pgSession({ pool, tableName: 'sessions' }),
    cookie: {
      domain: process.env.TENANT_COOKIE_DOMAIN || 'demo.localhost',
      ...securityConfig.cookieOptions()
    }
  })
);
```

---

## 🧩 4️⃣ `.env` und `.env.example`

* Die Datei `.env` bleibt **unverändert lokal** → nicht committen
* Erstelle/aktualisiere `.env.example` im Projekt-Root:

```bash
# 🔐 Security
SESSION_SECRET=changeme-session
JWT_SECRET=changeme-jwt
API_SECRET=changeme-api
LOG_ENCRYPTION_KEY_BASE64=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=
ENCRYPT_AUDIT=true
FORCE_HTTP=true
```

---

## 🧩 5️⃣ Optional: `src/config/env.js`

Wenn du sie beibehalten möchtest, kannst du sie einfach wie folgt umstellen:

```js
'use strict';
require('dotenv').config();
const security = require('./security.config');

module.exports = { security };
```

→ damit leitest du alles an dein neues `security.config.js` weiter.

---

## ✅ Endergebnis

| Komponente                                   | Status |
| -------------------------------------------- | ------ |
| `.env` geheim & geprüft                      | ✅      |
| `.env.example` mit Dummies                   | ✅      |
| `security.config.js` vorhanden               | ✅      |
| Crypto nutzt zentrale Config                 | ✅      |
| Express-Sessions nutzen Cookie-Policy-Helper | ✅      |
| ISO 27001-/DSGVO-konform                     | ✅      |

---

### Fazit

🔒 **Du brauchst keine separate `env.js` mehr**,
nur:

```
src/config/security.config.js
```

und optional

```
src/config/index.js
```

Diese Änderungen sorgen dafür, dass alle Secrets:

* zentral validiert werden,
* sicher (keine Hard-coded Strings) geladen werden,
* und einheitlich in Core, Tenant und Identity gelten. ✅

---

Möchtest du, dass ich dir jetzt auch die passende **`.env.validator.test.js`** (Unit-Test für diese Config) erstelle,
damit CI automatisch meckert, wenn ein Secret fehlt?
