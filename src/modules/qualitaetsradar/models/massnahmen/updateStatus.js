async function updateStatus(pgClient, massnahme_id, status, mandant_id, ticket = null) {
    let extra = '';
    const params = [massnahme_id, mandant_id, status];
    let i = 4;
  
    if (ticket) {
      if (ticket.id) {
        extra += `, ticket_id = $${i++}, ticket_nr = $${i++}`;
        params.push(ticket.id, ticket.ticket_nr || null);
      }
      if (ticket.massnahme_text) {
        extra += `, massnahme_text = $${i++}`;
        params.push(ticket.massnahme_text);
      }
    }
  
    const res = await pgClient.query(
      `
      UPDATE begehungen_massnahmen
      SET status = $3,
          aktualisiert_am = now(),
          erledigt_am = CASE
            WHEN $3 = 'erledigt' THEN now()
            ELSE erledigt_am
          END
          ${extra}
      WHERE uuid = $1
        AND mandant_id = $2
      RETURNING *
      `,
      params
    );
  
    return res.rows[0];
  }
  
  module.exports = updateStatus;