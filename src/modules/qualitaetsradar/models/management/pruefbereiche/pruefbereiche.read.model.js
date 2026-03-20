module.exports = {
    getAllPruefbereiche,
    getActivePruefbereiche,
    getPruefbereicheByTheme,
    getPruefbereicheByFrage,
    searchPruefbereiche,
    findByTitel,
    findByTitelIgnoreCase,
    getById,
    searchPruefbereichePaginated,
    getPruefbereicheByThemePaginated
  };
  
  async function searchPruefbereichePaginated(
    pgClient,
    mandant_id,
    { search = '', onlyActive = false, sort = 'titel', limit, offset }
  ) {
  
    const conditions = ['mandant_id = $1'];
    const params = [mandant_id];
    let idx = 2;
  
    if (onlyActive) {
      conditions.push('aktiv = true');
    }
  
    if (search) {
      conditions.push(`titel ILIKE $${idx++}`);
      params.push(`%${search}%`);
    }
  
    const whereClause = conditions.join(' AND ');
  
    const orderBy =
      sort === 'status'
        ? 'aktiv DESC, titel ASC'
        : 'titel ASC';
  
    const countRes = await pgClient.query(
      `
      SELECT COUNT(*)::int AS total
      FROM begehungen_pruefbereiche
      WHERE ${whereClause}
      `,
      params
    );
  
    const totalCount = countRes.rows[0].total;
  
    const dataRes = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${idx++}
      OFFSET $${idx}
      `,
      [...params, limit, offset]
    );
  
    return {
      rows: dataRes.rows,
      totalCount
    };
  }

  async function getPruefbereicheByThemePaginated(
    pgClient,
    mandant_id,
    theme,
    { limit, offset }
  ) {
  
    const countRes = await pgClient.query(
      `
      SELECT COUNT(*)::int AS total
      FROM begehungen_pruefbereiche
      WHERE mandant_id = $1
        AND theme = $2
        AND aktiv = true
      `,
      [mandant_id, theme]
    );
  
    const totalCount = countRes.rows[0].total;
  
    const dataRes = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE mandant_id = $1
        AND theme = $2
        AND aktiv = true
      ORDER BY titel ASC
      LIMIT $3
      OFFSET $4
      `,
      [mandant_id, theme, limit, offset]
    );
  
    return {
      rows: dataRes.rows,
      totalCount
    };
  }

  // ==========================
  // 📁 Prüfbereich-Verwaltung
  // ==========================
  async function getAllPruefbereiche(pgClient, mandant_id, { begehungen } = {}) {
    // 🔐 Experten dürfen hier NIE rein
    if (begehungen?.role === 'expert') {
      throw new Error('❌ Experten dürfen keine globalen Prüfbereiche laden.');
    }
  
    const res = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE mandant_id = $1
      ORDER BY titel ASC
      `,
      [mandant_id]
    );
    return res.rows;
  }
  
  async function getActivePruefbereiche(pgClient, mandant_id, { begehungen } = {}) {
    // 🔐 Experten dürfen KEINE globalen aktiven Prüfbereiche sehen
    if (begehungen?.role === 'expert') {
      throw new Error('❌ Experten dürfen keine globalen Prüfbereiche laden.');
    }
  
    const res = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE mandant_id = $1
        AND aktiv = true
      ORDER BY titel ASC
      `,
      [mandant_id]
    );
    return res.rows;
  }
  
  // ==========================
  // 🔐 Fachliche Einschränkung (Experten)
  // ==========================
  async function getPruefbereicheByTheme(pgClient, mandant_id, theme) {
    const res = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE mandant_id = $1
        AND theme = $2
        AND aktiv = true
      ORDER BY titel ASC
      `,
      [mandant_id, theme]
    );
  
    return res.rows;
  }

  async function getPruefbereicheByFrage(
    pgClient,
    {
      tenant_id,
      frage_id,
      onlyActive = true,
      onlyTheme = null
    }
  ) {
    const conditions = [
      'fpb.frage_id = $1',
      'f.mandant_id = $2'   // ✅ FIX HIER
    ];
  
    const params = [frage_id, tenant_id];
    let idx = 3;
  
    if (onlyActive) {
      conditions.push('pb.aktiv = true');
    }
  
    if (onlyTheme) {
      conditions.push(`pb.theme = $${idx++}`);
      params.push(onlyTheme);
    }
  
    const res = await pgClient.query(
      `
      SELECT pb.uuid, pb.theme, pb.titel, pb.aktiv::boolean
      FROM begehungen_fragen_pruefbereiche fpb
      JOIN begehungen_pruefbereiche pb
        ON pb.uuid = fpb.pruefbereich_id
      JOIN begehungen_fragen f
        ON f.uuid = fpb.frage_id
      WHERE ${conditions.join(' AND ')}
      `,
      params
    );
  
    return res.rows;
  }
  
  // ==========================
  // 📁 Suche / Helper
  // ==========================
  async function searchPruefbereiche(
    pgClient,
    mandant_id,
    { search = '', onlyActive = false, sort = 'titel', begehungen } = {}
  ) {
    if (begehungen?.role === 'expert') {
      throw new Error('❌ Experten dürfen keine globale Prüfbereich-Suche nutzen.');
    }
  
    const conditions = ['mandant_id = $1'];
    const params = [mandant_id];
    let idx = 2;
  
    if (onlyActive) conditions.push('aktiv = true');
    if (search) {
      conditions.push(`titel ILIKE $${idx++}`);
      params.push(`%${search}%`);
    }
  
    const orderBy =
      sort === 'status'
        ? 'aktiv DESC, titel ASC'
        : 'titel ASC';
  
    const res = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE ${conditions.join(' AND ')}
      ORDER BY ${orderBy}
      `,
      params
    );
  
    return res.rows;
  }
  
  async function findByTitel(pgClient, mandant_id, titel) {
    const res = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE mandant_id = $1
        AND titel = $2
      LIMIT 1
      `,
      [mandant_id, titel]
    );
    return res.rows[0] || null;
  }
  
  async function findByTitelIgnoreCase(pgClient, mandant_id, titel) {
    const res = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE mandant_id = $1
        AND LOWER(titel) = LOWER($2)
      LIMIT 1
      `,
      [mandant_id, titel.trim()]
    );
    return res.rows[0] || null;
  }
  
  async function getById(pgClient, mandant_id, uuid) {
    const res = await pgClient.query(
      `
      SELECT uuid, theme, titel, aktiv::boolean
      FROM begehungen_pruefbereiche
      WHERE uuid = $1
        AND mandant_id = $2
      LIMIT 1
      `,
      [uuid, mandant_id]
    );
  
    return res.rows[0] || null;
  }
  