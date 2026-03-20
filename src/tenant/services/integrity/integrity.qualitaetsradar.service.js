// 📁 src/tenant/services/integrity/integrity.qualitaetsradar.service.js
// 🔐 Read-Only Integrity Check – Qualitaetsradar
// Keine Mutation. Keine Seiteneffekte.
// ISO/Audit-fähig.

async function runQualitaetsradarIntegrityCheck(pgClient, mandant_id) {
    if (!pgClient) {
      throw new Error('IntegrityCheck: pgClient fehlt');
    }
  
    if (!mandant_id) {
      throw new Error('IntegrityCheck: mandant_id fehlt');
    }
  
    const result = {
      timestamp: new Date().toISOString(),
      mandant_id,
      checks: {
        aktiveDuplikate: [],
        massnahmeOhneTicket: [],
        ticketOhneSource: [],
        ignoreMitAktivemTicket: []
      }
    };
  
    // =====================================================
    // 1️⃣ Aktive Duplikate (sollte durch UNIQUE nicht vorkommen)
    // =====================================================
    const dupRes = await pgClient.query(
      `
      SELECT canonical_hash, COUNT(*) AS cnt
      FROM begehungen_fragen
      WHERE mandant_id = $1
        AND aktiv = true
      GROUP BY canonical_hash
      HAVING COUNT(*) > 1
      `,
      [mandant_id]
    );
  
    result.checks.aktiveDuplikate = dupRes.rows;
  
    // =====================================================
    // 2️⃣ Maßnahme ohne Ticket (falls Ticket-Verknüpfung erwartet)
    // =====================================================
    const massnahmeRes = await pgClient.query(
      `
      SELECT m.uuid
      FROM begehungen_massnahmen m
      LEFT JOIN tickets t
        ON t.source_id = m.uuid
       AND t.source_type = 'massnahme'
      WHERE m.mandant_id = $1
        AND m.aktiv = true
        AND t.id IS NULL
      `,
      [mandant_id]
    );
  
    result.checks.massnahmeOhneTicket = massnahmeRes.rows;
  
    // =====================================================
    // 3️⃣ Ticket ohne source_id (struktureller Fehler)
    // =====================================================
    const ticketRes = await pgClient.query(
      `
      SELECT id
      FROM tickets
      WHERE mandant_id = $1
        AND (source_id IS NULL OR source_type IS NULL)
      `,
      [mandant_id]
    );
  
    result.checks.ticketOhneSource = ticketRes.rows;
  
    // =====================================================
    // 4️⃣ Ignore + aktives Ticket gleichzeitig
    // =====================================================
    const ignoreRes = await pgClient.query(
      `
      SELECT i.frage_id
      FROM begehungen_vorschlag_ignore i
      JOIN tickets t
        ON t.source_id = i.frage_id
       AND t.source_type = 'frage'
      WHERE i.mandant_id = $1
        AND t.status NOT IN ('done','archived','closed')
      `,
      [mandant_id]
    );
  
    result.checks.ignoreMitAktivemTicket = ignoreRes.rows;
  
    // =====================================================
    // Gesamtstatus
    // =====================================================
    result.isHealthy =
      result.checks.aktiveDuplikate.length === 0 &&
      result.checks.massnahmeOhneTicket.length === 0 &&
      result.checks.ticketOhneSource.length === 0 &&
      result.checks.ignoreMitAktivemTicket.length === 0;
  
    return result;
  }
  
  module.exports = {
    runQualitaetsradarIntegrityCheck
  };