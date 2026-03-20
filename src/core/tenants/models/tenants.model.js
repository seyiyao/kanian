const corePool = require('@core/database/corePool');

// 🔍 Alle Tenants
exports.getAll = async (limit = 20, offset = 0) => {
  const res = await corePool.query(`
    SELECT id, name, slug, address, contact_email, is_active, 
           db_name, db_user, db_password_enc, created_at
    FROM tenants
    ORDER BY created_at DESC
    LIMIT $1 OFFSET $2
  `, [limit, offset]);
  return res.rows;
};


exports.countAll = async () => {
  const res = await corePool.query('SELECT COUNT(*) AS total FROM tenants');
  return parseInt(res.rows[0].total, 10);
};

exports.getById = async (id) => {
  const res = await corePool.query(`
    SELECT id, name, slug, address, contact_email, is_active, db_name, db_user, created_at
    FROM tenants
    WHERE id = $1
  `, [id]);
  return res.rows[0];
};

// ➕ Tenant erstellen (mit RETURNING!)
exports.create = async ({ name, slug, address, contact_email }) => {
  const res = await corePool.query(`
    INSERT INTO tenants (name, slug, address, contact_email, is_active, created_at)
    VALUES ($1, $2, $3, $4, true, NOW())
    RETURNING id, name, slug, contact_email
  `, [name, slug, address, contact_email]);

  return res.rows[0]; // z.B. { id, name, slug, contact_email }
};

exports.update = async ({ id, name, address, contact_email }) => {
  const res = await corePool.query(`
    UPDATE tenants
    SET name = $1, address = $2, contact_email = $3, updated_at = NOW()
    WHERE id = $4
    RETURNING id, name, slug, contact_email, address
  `, [name, address, contact_email, id]);
  return res.rows[0];
};

exports.toggleActive = async (id, isActive) => {
  const res = await corePool.query(`
    UPDATE tenants
    SET is_active = $1, updated_at = NOW()
    WHERE id = $2
    RETURNING id, is_active
  `, [isActive, id]);
  return res.rows[0];
};

exports.findBySlug = async (pgClient, slug) => {
  const res = await pgClient.query(
    'SELECT id, name, slug, is_active FROM tenants WHERE slug = $1 LIMIT 1',
    [slug]
  );
  return res.rows[0];
};
