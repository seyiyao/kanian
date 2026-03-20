// 📁 src/utils/ticketnummer.util.js

/**
 * Generiert eine deterministische Ticketnummer
 * Format: T-YYYYMMDD-SEQ
 * Enterprise-safe (Sequence basiert)
 */
async function generiereTicketnummer(pgClient) {
  const { rows } = await pgClient.query(
    'SELECT nextval(\'ticket_nr_seq\') AS seq'
  );

  const seq = rows[0].seq;

  const jetzt = new Date();

  const datum =
    jetzt.getFullYear().toString() +
    (jetzt.getMonth() + 1).toString().padStart(2, '0') +
    jetzt.getDate().toString().padStart(2, '0');

  const nummer = seq.toString().padStart(3, '0');

  return `T-${datum}-${nummer}`;
}

module.exports = { generiereTicketnummer };