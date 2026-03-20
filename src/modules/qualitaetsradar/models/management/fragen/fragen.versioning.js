async function getFrageVersionen(pgClient, uuid, mandant_id) {
  const res = await pgClient.query(
    `
    SELECT v.*
    FROM begehungen_fragen_versionen v
    JOIN begehungen_fragen f ON f.uuid = v.frage_uuid
    WHERE v.frage_uuid = $1
      AND f.mandant_id = $2
    ORDER BY v.version_nr DESC
    `,
    [uuid, mandant_id]
  );

  return res.rows;
}


module.exports = {
  getFrageVersionen
};
 