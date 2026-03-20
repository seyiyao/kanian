// src/tenant/models/user-rotation.model.js

const PasswordHistory = {};

// 🔄 Passwort wurde geändert (Rotation zurücksetzen)
PasswordHistory.setPasswordChanged = async (pgClient, userId) => {
  await pgClient.query(`
    UPDATE users 
    SET must_change_pw = FALSE, last_pw_change = CURRENT_TIMESTAMP 
    WHERE id = $1
  `, [userId]);
};

// 🔄 Passwort muss geändert werden
PasswordHistory.setMustChangePassword = async (pgClient, userId) => {
  await pgClient.query(`
    UPDATE users 
    SET must_change_pw = TRUE 
    WHERE id = $1
  `, [userId]);
};

// 🔁 Rotation prüfen (älter als 90 Tage?)
PasswordHistory.needsRotation = async (pgClient, userId) => {
  const res = await pgClient.query(`
    SELECT last_pw_change 
    FROM users 
    WHERE id = $1
  `, [userId]);

  const lastChange = res.rows[0]?.last_pw_change;
  if (!lastChange) {
    return { needsRotation: false, daysSince: 0 };
  }

  const diffMs = new Date() - new Date(lastChange);
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return { needsRotation: diffDays > 90, daysSince: diffDays };
};

// 🔍 Letzte Hashes (für Wiederverwendungsprüfung)
PasswordHistory.getRecentHashes = async (pgClient, userId, limit = 3) => {
  const res = await pgClient.query(`
    SELECT hash 
    FROM password_history 
    WHERE user_id = $1 
    ORDER BY created_at DESC 
    LIMIT $2
  `, [userId, limit]);
  return res.rows;
};

// ✅ Neuen Hash in Verlauf speichern
PasswordHistory.log = async (pgClient, userId, hash, changedBy, ip, userAgent = null) => {
  await pgClient.query(`
    INSERT INTO password_history (user_id, hash, changed_by, ip_address, user_agent)
    VALUES ($1, $2, $3, $4, $5)
  `, [userId, hash, changedBy, ip, userAgent]);
};

// ✅ Alte Hashes löschen (nur `keep` behalten)
PasswordHistory.deleteOldHashes = async (pgClient, userId, keep = 3) => {
  await pgClient.query(`
    DELETE FROM password_history 
    WHERE id NOT IN (
      SELECT id FROM password_history 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    ) AND user_id = $1
  `, [userId, keep]);
};

module.exports = PasswordHistory;
