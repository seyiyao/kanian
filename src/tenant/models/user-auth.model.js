// src/tenant/models/user-auth.model.js
// Alle Funktionen erwarten einen pgClient als Parameter

const UserAuth = {};

// 🔍 Benutzer per E-Mail
UserAuth.findByEmail = async (pgClient, email) => {
  const res = await pgClient.query('SELECT * FROM users WHERE email = $1', [email]);
  return res.rows[0] || null;
};

// 🔍 Benutzer per ID
UserAuth.findById = async (pgClient, id) => {
  const res = await pgClient.query('SELECT * FROM users WHERE id = $1', [id]);
  return res.rows[0] || null;
};

// 🔐 Passwort aktualisieren (per ID)
UserAuth.updatePassword = async (pgClient, id, hash) => {
  const res = await pgClient.query(
    'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    [hash, id]
  );
  return res.rowCount > 0;
};

// 🔐 Passwort aktualisieren (per E-Mail)
UserAuth.updatePasswordByEmail = async (pgClient, email, hash) => {
  const res = await pgClient.query(
    'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE email = $2',
    [hash, email]
  );
  return res.rowCount > 0;
};

// 📅 Letzter Login
UserAuth.updateLastLogin = async (pgClient, id) => {
  const res = await pgClient.query(
    'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
    [id]
  );
  return res.rowCount > 0;
};

// 🔄 Passwort wurde geändert
UserAuth.setPasswordChanged = async (pgClient, id) => {
  const res = await pgClient.query(
    'UPDATE users SET must_change_pw = false, last_pw_change = CURRENT_TIMESTAMP WHERE id = $1',
    [id]
  );
  return res.rowCount > 0;
};

// 🧑‍💼 Benutzerprofil aktualisieren
UserAuth.updateUser = async (pgClient, id, { name, email }) => {
  const res = await pgClient.query(
    'UPDATE users SET name = $1, email = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
    [name, email, id]
  );
  return res.rowCount > 0;
};

module.exports = UserAuth;
