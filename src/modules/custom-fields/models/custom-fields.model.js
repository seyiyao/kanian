// src/modules/custom-fields/models/custom-fields.model.js
module.exports = {
  getAll,
  getByTenant,
  create,
  update,
  remove,
  getValuesForCase,
  saveValues
};

async function getAll(pg, tenantId) {
  const res = await pg.query('SELECT * FROM custom_fields WHERE tenant_id=$1 ORDER BY created_at', [tenantId]);
  return res.rows;
}

async function getByTenant(pg, tenantId) {
  return getAll(pg, tenantId);
}

async function create(pg, tenantId, data) {
  const { name, label, type, required } = data;

  // 🧩 Optionen als Array aufbereiten
  const optionsArray = data.options
    ? data.options.split(',').map(o => o.trim()).filter(Boolean)
    : [];

  const res = await pg.query(
    `INSERT INTO custom_fields (tenant_id, name, label, type, options, required)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [tenantId, name, label, type, optionsArray, required === 'true' || required === true]
  );
  return res.rows[0];
}


async function update(pg, tenantId, id, data) {
  await pg.query(
    `UPDATE custom_fields SET label=$3, type=$4, options=$5, required=$6
     WHERE id=$1 AND tenant_id=$2`,
    [id, tenantId, data.label, data.type, data.options || [], data.required || false]
  );
}

async function remove(pg, tenantId, id) {
  await pg.query('DELETE FROM custom_fields WHERE id=$1 AND tenant_id=$2', [id, tenantId]);
}

async function getValuesForCase(pg, tenantId, caseId) {
  const res = await pg.query(
    `SELECT f.*, v.value
     FROM custom_fields f
     LEFT JOIN custom_field_values v ON f.id=v.field_id AND v.case_id=$2
     WHERE f.tenant_id=$1
     ORDER BY f.created_at`,
    [tenantId, caseId]
  );
  return res.rows;
}

async function saveValues(pg, tenantId, caseId, fields) {
  for (const f of fields) {
    await pg.query(
      `INSERT INTO custom_field_values (tenant_id, case_id, field_id, value)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (tenant_id, case_id, field_id) DO UPDATE SET value=EXCLUDED.value`,
      [tenantId, caseId, f.field_id, f.value]
    );
  }
}
