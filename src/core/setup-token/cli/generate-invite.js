// 📁 src/core/admin/setup-token/cli/generate-invite.js

require('dotenv').config();
const crypto = require('crypto');
const qrcode = require('qrcode');
const corePool = require('@core/database/corePool'); // ✅ zentrale DB

/**
 * 🎟️ Setup-Invite erzeugen und in der zentralen CORE-DB speichern
 */
async function generateInvite(tenant) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h gültig

  try {
    await corePool.query(
      'INSERT INTO setup_invites (tenant, token, expires_at) VALUES ($1, $2, $3)',
      [tenant, token, expiresAt]
    );

    const url = `${process.env.BASE_URL || 'http://localhost:3000'}/setup?token=${token}`;
    console.log(`✅ Invite erstellt für Mandant "${tenant}":`);
    console.log(`➡️  ${url}`);

    // 📱 Optional: QR-Code im Terminal anzeigen
    qrcode.toString(url, { type: 'terminal' }, (err, qr) => {
      if (!err) {
        console.log('\n📱 QR-Code für Setup-Link:\n');
        console.log(qr);
      }
    });
  } catch (err) {
    console.error('❌ Fehler beim Erstellen des Setup-Invites:', err.message);
  } finally {
    await corePool.end();
  }
}

// 🟢 CLI-Aufruf: z.B. `node src/core/admin/setup-token/cli/generate-invite.js demo`
const tenant = process.argv[2] || 'demo';
generateInvite(tenant);
