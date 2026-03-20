#!/usr/bin/env node
require('dotenv').config();
const corePool = require('@core/database/corePool'); // ✅ zentrale DB

async function listInvites() {
  const res = await corePool.query(`
    SELECT id, tenant, token, created_at, expires_at, used, used_count, max_registrations
    FROM setup_invites
    ORDER BY created_at DESC
  `);
  console.log('\n🗂️ Aktive Setup-Tokens:\n');
  for (const row of res.rows) {
    const status = row.used
      ? '❌ verwendet'
      : new Date(row.expires_at) < new Date()
        ? '⏰ abgelaufen'
        : '✅ aktiv';

    console.log(`🆔  ${row.id}`);
    console.log(`🔐 Token:     ${row.token}`);
    console.log(`🏢 Mandant:   ${row.tenant}`);
    console.log(`📅 Erstellt:  ${row.created_at}`);
    console.log(`⏳ Gültig bis: ${row.expires_at}`);
    console.log(`🔄 Verwendet: ${row.used_count}/${row.max_registrations || 1}`);
    console.log(`📌 Status:    ${status}`);
    console.log('---------------------------');
  }
}

async function cleanupInvites() {
  const res = await corePool.query(`
    DELETE FROM setup_invites
    WHERE used = true OR expires_at < NOW()
  `);
  console.log(`🧹 ${res.rowCount} Tokens wurden bereinigt.`);
}

async function invalidateInvite(token) {
  const res = await corePool.query(`
    UPDATE setup_invites
    SET used = true
    WHERE token = $1
    RETURNING *
  `, [token]);

  if (res.rowCount === 0) {
    console.log('❌ Kein Token gefunden mit diesem Wert.');
  } else {
    console.log(`🛑 Token manuell deaktiviert:\n🔐 ${token}`);
  }
}

// CLI Dispatcher
(async () => {
  const [, , command, arg] = process.argv;

  switch (command) {
    case 'list':
      await listInvites();
      break;

    case 'cleanup':
      await cleanupInvites();
      break;

    case 'invalidate':
      if (!arg) {
        console.error('❌ Bitte ein Token als Argument übergeben.');
        process.exit(1);
      }
      await invalidateInvite(arg);
      break;

    default:
      console.log(`❓ Unbekannter Befehl: ${command}`);
      console.log(`\nVerfügbare Befehle:
  🔹 list                → Zeigt alle Tokens
  🔹 cleanup             → Entfernt abgelaufene/verwendete Tokens
  🔹 invalidate <token>  → Markiert Token als verwendet
`);
      process.exit(1);
  }

  await corePool.end();
})();
