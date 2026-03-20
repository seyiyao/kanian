// src/tenant/models/user-security.model.js

const UserSecurity = {};

// 🔄 Passwort wurde geändert (Pflicht zurücksetzen)
UserSecurity.setPasswordChanged = async (pgClient, userId) => {
  await pgClient.query(`
    UPDATE users
    SET must_change_pw = FALSE, last_pw_change = CURRENT_TIMESTAMP
WHERE id = $1
  `, [userId]);
};

// 🔁 Passwort muss geändert werden
UserSecurity.setMustChangePassword = async (pgClient, userId) => {
  await pgClient.query(`
    UPDATE users
    SET must_change_pw = TRUE
WHERE id = $1
  `, [userId]);
};

// 🔁 Rotation prüfen (älter als 90 Tage?)
UserSecurity.needsRotation = async (pgClient, userId) => {
  const res = await pgClient.query(`
    SELECT last_pw_change
    FROM users
WHERE id = $1
  `, [userId]);

  const lastChange = res.rows[0]?.last_pw_change;
  if (!lastChange) return { needsRotation: false, daysSince: 0 };

  const diffMs = new Date() - new Date(lastChange);
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return { needsRotation: diffDays > 90, daysSince: diffDays };
};

module.exports = UserSecurity;
