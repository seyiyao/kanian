const crypto = require('crypto');

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

exports.createToken = async (pgClient, {
  mandant_id,
  pruefbereich_id,
  expires_at,
  created_by = null
}) => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const token_hash = hashToken(rawToken);

  const res = await pgClient.query(`
    INSERT INTO begehungen_public_tokens
      (mandant_id, pruefbereich_id, token_hash, expires_at, created_by)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING uuid
  `, [
    mandant_id,
    pruefbereich_id,
    token_hash,
    expires_at,
    created_by
  ]);

  return {
    uuid: res.rows[0].uuid,
    token: rawToken
  };
};

exports.getValidToken = async (pgClient, rawToken) => {
  const token_hash = hashToken(rawToken);

  const res = await pgClient.query(`
    SELECT *
    FROM begehungen_public_tokens
    WHERE token_hash = $1
      AND used_at IS NULL
      AND expires_at > now()
    LIMIT 1
  `, [token_hash]);

  return res.rows[0] || null;
};

exports.invalidateToken = async (pgClient, uuid) => {
  await pgClient.query(`
    UPDATE begehungen_public_tokens
    SET used_at = now()
    WHERE uuid = $1
  `, [uuid]);
};
