// 📁 test-faketoken.js
require('dotenv').config();
const { verifySetupToken } = require('./src/core/admin/setup-token/utils/setup-invite.util');
const jwt = require('jsonwebtoken');

// ⚙️ Fake-Token absichtlich mit falschem Secret
const fakeToken = jwt.sign(
  { tenant: 'demo', ts: Date.now() },
  'falscher_secret',
  { expiresIn: '1h' }
);

(async () => {
  console.log('🧪 Test: Fake Setup Token prüfen...');
  const result = await verifySetupToken(fakeToken, '127.0.0.1', 'node-test');
  console.log('🔍 Ergebnis verifySetupToken(fakeToken):', result);
  process.exit(0);
})();
