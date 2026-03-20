const { isUUID } = require('@utils/type.utils');

function buildConditions({ mandant_id, fromDate, toDate, kategorie }) {
  const conditions = ['s.mandant_id = $1'];
  const params = [mandant_id];
  let i = 2;

  if (fromDate instanceof Date && !isNaN(fromDate)) {
    conditions.push(`s.durchfuehrung >= $${i++}`);
    params.push(fromDate);
  }

  if (toDate instanceof Date && !isNaN(toDate)) {
    conditions.push(`s.durchfuehrung <= $${i++}`);
    params.push(toDate);
  }

  if (kategorie !== undefined && kategorie !== null) {
    const kat = String(kategorie).trim();

    if (kat === '') {
      // nothing
    } else if (isUUID(kat)) {
        conditions.push(`s.pruefbereich_id = $${i++}`);      params.push(kat);
    } else {
      conditions.push('1 = 0');
    }
  }

  return { conditions, params };
}

module.exports = buildConditions;